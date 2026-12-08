/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS verification script */
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,f);
const {events}=require('../data/events.ts'),{qualityAgendaEvents,isValidAgendaEvent}=require('../lib/agendaQuality.ts');
const fixture={id:'a',title:'Concert de village',start:'2026-11-06',time:'20:00',location:'Gassin',venue:'Place publique',category:'music',summary:'',summaryFr:'',why:'',whyFr:'',source:'https://example.org/calendar'};
assert.equal(isValidAgendaEvent(fixture),true);
assert.equal(qualityAgendaEvents([fixture,{...fixture,id:'b',title:'Concert de village',sourceCheckedAt:'2026-10-15'}]).length,1);
assert.equal(qualityAgendaEvents([fixture,{...fixture,id:'c',start:'2026-11-07'}]).length,2);
assert.equal(qualityAgendaEvents([fixture,{...fixture,id:'d',time:'21:00'}]).length,2);
assert.equal(isValidAgendaEvent({...fixture,start:'2026-02-30'}),false);
assert.equal(isValidAgendaEvent({...fixture,time:'27:00'}),false);
assert.ok(qualityAgendaEvents(events).length>0,'published static events remain');
const client=fs.readFileSync('app/[locale]/whats-on/AgendaClient.tsx','utf8');
assert.ok(client.includes('countWindow(item.key)'));
assert.ok(client.includes('value>=todayIso.slice(0,7)'));
console.log('Agenda date quality, conservative duplicates and quick period counts passed');

const calendar=require('../lib/agendaCalendar.ts');
const repeated={...fixture,sessions:[{start:'2026-11-06',time:'20:00'},{start:'2026-11-13',time:'20:00'}]};
assert.equal(qualityAgendaEvents([repeated,{...repeated,id:'other',sessions:[repeated.sessions[0],{start:'2026-11-20',time:'20:00'}]}]).length,2,'different later sessions survive');
assert.equal(qualityAgendaEvents([repeated,{...repeated,id:'reverse',sessions:[...repeated.sessions].reverse()}]).length,1,'session order does not create duplicates');
assert.equal(qualityAgendaEvents([fixture,{...fixture,id:'long',end:'2026-11-07'}]).length,2,'different durations survive');
assert.equal(qualityAgendaEvents([fixture,{...fixture,id:'town',location:'Ramatuelle'}]).length,2,'same venue name in different towns survives');
const window={from:'2026-11-06',to:'2026-11-06'};
assert.deepEqual(calendar.eventsInWindow([{...fixture,id:'a',time:'21:00'},{...fixture,id:'z',time:'18:00'}],window).map(e=>e.id),['z','a'],'chronological times');
assert.deepEqual(calendar.sessionsInWindow({...fixture,sessions:[{start:fixture.start,time:'21:00'},{start:fixture.start,time:'18:00'}]},window).map(s=>s.time),['18:00','21:00']);
assert.notEqual(calendar.sessionAnchor({start:fixture.start,time:'18:00'}),calendar.sessionAnchor({start:fixture.start,time:'21:00'}),'SEO session anchors are unique');
console.log('Multiple sessions, duration, municipality, chronological order and SEO anchors passed');

const sunday='2026-10-18',quick=calendar.upcomingWindow(calendar.dateWindow('weekend',sunday),sunday);
assert.deepEqual(quick,{from:sunday,to:sunday});
assert.deepEqual(calendar.eventsInWindow([{...fixture,id:'past',start:'2026-10-17'},{...fixture,id:'current',start:sunday}],quick).map(e=>e.id),['current']);
assert.equal(calendar.eventsInWindow([{...fixture,start:'2026-10-01',end:'2026-11-30'}],{from:'2026-11-01',to:'2026-10-31'}).length,0,'Stale month selection never leaks a long event into an invalid window');
assert.equal(isValidAgendaEvent({...fixture,sessions:[{start:fixture.start,endTime:'29:00'}]}),false);
assert.equal(isValidAgendaEvent({...fixture,sessions:[{start:fixture.start,time:'20:00',endTime:'19:00'}]}),false);
assert.equal(isValidAgendaEvent({...fixture,sessions:[{},{}]}),false,'Malformed sessions do not break the catalogue');
assert.equal(isValidAgendaEvent({...fixture,source:'https://user:secret@example.org/event'}),false);
assert.equal(isValidAgendaEvent({...fixture,category:'unknown'}),false);
assert.equal(qualityAgendaEvents([{...fixture,sessions:[{start:fixture.start},{start:fixture.start}]}])[0].sessions.length,1,'Duplicate sessions are removed');
const chosen=qualityAgendaEvents([fixture,{...fixture,id:'better-record',sourceCheckedAt:'2026-10-17'}])[0];assert.equal(chosen.id,fixture.id,'A richer duplicate preserves the existing event URL');
console.log('Upcoming weekend/month windows, invalid schedule rejection, duplicate sessions and stable public URLs passed');

const selection=[{...fixture,id:'exhibition',start:'2026-10-01',end:'2026-11-30'},fixture,{...fixture,id:'editorial',featured:true,start:'2026-10-01',end:'2026-11-30'},{...fixture,id:'expired',start:'2026-11-05'}];
const original=selection.map(e=>e.id);
assert.deepEqual(calendar.featuredEventsInWindow(selection,window).map(e=>e.id),['editorial','a','exhibition']);
assert.deepEqual(selection.map(e=>e.id),original,'selection does not mutate the catalogue');
const {verifiedEventUpdates}=require('../data/agendaVerified.ts');
const {officialAgendaSnapshot}=require('../data/officialAgendaSnapshot.ts');
const {mergeOfficialAgenda}=require('../lib/agendaQuality.ts');
const merged=qualityAgendaEvents(mergeOfficialAgenda(events.map(e=>({...e,...verifiedEventUpdates[e.id]})),officialAgendaSnapshot));
assert.equal(merged.filter(e=>e.source.includes('7951129')).length,1,'official documentary source merges with the editorial card');
assert.ok(merged.some(e=>e.id==='baleines'&&e.sessions.some(s=>s.endTime==='22:00')),'existing public URL and verified times survive');
assert.equal(events.some(e=>e.id==='plan-circuit-decouverte'),false,'undated village discovery is not a scheduled event');
const magic=merged.find(e=>e.id==='magic-show-maxime');
assert.deepEqual(calendar.sessionsInWindow(magic,{from:'2026-10-24',to:'2026-10-24'}).map(s=>s.time),['14:30','21:30']);
console.log('Editorial priority, dated appointments, catalogue source deduplication and verified showtimes passed');

const verifiedDoc=merged.find(e=>e.id==='baleines');
const laterDoc={...officialAgendaSnapshot.find(e=>e.source.includes('7951129')),sourceCheckedAt:'2026-10-24',sessions:[{start:'2026-10-23',time:'21:00'}]};
assert.equal(mergeOfficialAgenda([verifiedDoc],[laterDoc])[0].sessions[0].time,'21:00','newer provider corrections still replace verified dates');
// A status-less provider refresh must not resurrect the verified Pampelonne cancellation.
{
 const {mergeOfficialAgenda}=require('../lib/agendaQuality.ts');
 const {verifiedNewEvents}=require('../data/agendaVerified.ts');
 const cancelled=verifiedNewEvents.find(e=>e.id==='nettoyons-pampelonne-decembre');
 assert.ok(cancelled.cancelled);
 const refreshed=mergeOfficialAgenda([cancelled],[{...cancelled,id:'apidae-7517103',cancelled:undefined,sourceCheckedAt:'2026-12-09'}]);
 assert.equal(qualityAgendaEvents(refreshed).length,0);
}
