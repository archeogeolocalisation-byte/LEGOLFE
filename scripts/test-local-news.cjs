/* eslint-disable @typescript-eslint/no-require-imports */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
require.extensions['.css']=m=>{m.exports=new Proxy({},{get:(_,name)=>name==='__esModule'?false:String(name)});};
const {localFeedSources}=require('../data/localFeedSources.ts'),{parseLocalRss}=require('../lib/localRss.ts'),{localFeedSnapshot}=require('../data/localFeedSnapshot.ts'),{getLocalFeeds}=require('../lib/localFeeds.ts'),{localNews}=require('../data/localNews.ts'),calendar=require('../lib/localNewsCatalog.ts');
const fixtures=new Map(localFeedSources.filter(source=>source.format!=="link").map(source=>[source.url,fs.readFileSync(path.join(__dirname,'fixtures/local-'+source.key+'.xml'),'utf8')]));
(async()=>{
 const parsed=localFeedSources.filter(source=>source.format!=="link").flatMap(source=>parseLocalRss(fixtures.get(source.url),source,'2026-10-23'));
 assert.deepEqual(parsed.filter(item=>localFeedSources.find(source=>source.key===item.sourceKey).publicHeadlines!==false),localFeedSnapshot);assert.equal(parsed.length,81);assert.deepEqual(localFeedSources.filter(s=>s.format!=="link").map(s=>parsed.filter(i=>i.sourceKey===s.key).length),[2,10,2,10,10,10,10,11,5,11]);assert.ok(!parsed.some(i=>i.source.includes('/evenement/')));
 const source=localFeedSources[0],entry=(link,date='Tue, 13 Oct 2026 23:00:00 +0000',title='A &amp; B')=>`<rss><channel><item><title>${title}</title><link>${link}</link><pubDate>${date}</pubDate></item></channel></rss>`;
 assert.equal(parseLocalRss(entry('https://www.golfe-sainttropez.fr/actualite/test/'),source,'2026-10-14')[0].date,'2026-10-14');
 for(const link of ['javascript:alert(1)','https://evil.test/actualite/test/','http://www.golfe-sainttropez.fr/actualite/test/','https://www.golfe-sainttropez.fr:8443/actualite/test/','https://x@www.golfe-sainttropez.fr/actualite/test/','https://www.golfe-sainttropez.fr/evenement/test/'])assert.equal(parseLocalRss(entry(link),source,'2026-10-14').length,0);
 assert.equal(parseLocalRss(entry('https://www.golfe-sainttropez.fr/actualite/test/','invalid'),source).length,0);assert.equal(parseLocalRss(entry('https://www.golfe-sainttropez.fr/actualite/test/','Tue, 13 Oct 2027 00:00:00 GMT'),source,'2026-10-14').length,0);assert.equal(parseLocalRss('<!DOCTYPE rss>'+entry('https://www.golfe-sainttropez.fr/actualite/test/'),source).length,0);assert.equal(parseLocalRss('x'.repeat(2_000_001),source).length,0);
 const realFetch=global.fetch;let count=0;global.fetch=async(url,options)=>{count++;if(options.next){assert.equal(options.next.revalidate,21600);assert.equal(options.redirect,'error');}else assert.equal(options.cache,'no-store');return new Response(fixtures.get(url));};const feeds=await getLocalFeeds("2026-10-23");assert.equal(count,3);assert.equal(feeds.filter(f=>f.mode==="link").length,12);assert.ok(feeds.every(f=>!f.fallback));
 const {illustrationForLocal,mediaForLocal}=require('../lib/localMedia.ts');
 for(const feed of feeds){const image=illustrationForLocal(feed.location);assert.equal(image.credit,'LE GOLFE');assert.ok(fs.existsSync(path.join(__dirname,'../public',image.src)));if(feed.mode==='link')assert.equal(feed.items.length,0);}
 assert.ok(!localFeedSnapshot.some(item=>item.sourceKey==='cogolin-news'||item.sourceKey==='la-mole-news'||item.sourceKey==='croix-valmer-tourisme-news'));assert.ok(mediaForLocal('live-new','La Mole').src.includes('la-mole-illustration'));
 const {fetchSourceCandidates}=require('../lib/editorialIngest.ts');const candidates=await fetchSourceCandidates({...source,type:'news',format:'rss'});assert.equal(candidates.length,2);assert.ok(candidates.every(n=>n.content_type==='news'&&n.summary===null&&n.start_date&&n.raw.rss));for(const restricted of localFeedSources.filter(s=>s.publicHeadlines===false&&s.format!=="link")){const incoming=await fetchSourceCandidates({...restricted,type:'news',format:'rss'});assert.equal(incoming.length,parsed.filter(item=>item.sourceKey===restricted.key).length);assert.ok(incoming.every(c=>c.content_type==='news'&&c.summary===null&&c.raw.requiresReusePermission===true));}
 global.fetch=async()=>new Response('Maintenance',{status:503});assert.ok((await getLocalFeeds("2026-10-23")).every(f=>(f.mode==="link"||f.fallback&&f.items.length)));global.fetch=async()=>new Response('<rss/>');assert.ok((await getLocalFeeds("2026-10-23")).every(f=>f.mode==="link"||f.fallback));global.fetch=async()=>{throw new Error('Offline');};assert.ok((await getLocalFeeds("2026-10-23")).every(f=>f.mode==="link"||f.fallback));global.fetch=realFetch;
 const {recentLocalHeadlines}=require('../lib/localFeeds.ts');
 assert.equal(recentLocalHeadlines(localFeedSnapshot,'2026-10-31','2026-10-23').length,0,'fallback expires after seven days');
 assert.equal(recentLocalHeadlines(localFeedSnapshot,'2026-10-22','2026-10-23').length,0,'future checked snapshots are not used');
 assert.ok(recentLocalHeadlines(localFeedSnapshot,'2026-10-30','2026-10-23').length>0,'seven-day boundary is inclusive');
 assert.equal(recentLocalHeadlines([{...localFeedSnapshot[0],date:'2025-10-01'}],'2026-10-23').length,0,'live headlines older than 90 days are excluded');
 global.fetch=async()=>{throw new Error('Offline');};const expired=await getLocalFeeds('2026-10-31');global.fetch=realFetch;
 assert.ok(expired.filter(f=>f.mode==='rss').every(f=>f.fallback&&!f.items.length),'expired fallback does not masquerade as current news');
 const spip=localFeedSources.find(s=>s.key==='croix-valmer-ville-news');
 assert.equal(parseLocalRss('<rss><item><title>Test</title><link>https://www.lacroixvalmer.fr/Article</link><dc:date>2026-10-18T23:30:00Z</dc:date></item></rss>',spip,'2026-10-23')[0].date,'2026-10-19');
 assert.equal(parseLocalRss('<rss><item><title>Test</title><link>https://www.lacroixvalmer.fr/Article</link><dc:date>2026-02-30T12:00:00Z</dc:date></item></rss>',spip,'2026-10-23').length,0,'invalid ISO calendar dates are rejected');
 const tracked=entry('https://www.golfe-sainttropez.fr/actualite/test/?utm_source=mail#article');
 assert.equal(parseLocalRss(tracked.replace('</channel>',entry('https://www.golfe-sainttropez.fr/actualite/test/').match(/<item>[^]*<\/item>/)[0]+'</channel>'),source,'2026-10-23').length,1);
 const sameUrl='https://www.golfe-sainttropez.fr/actualite/duplicate/';
 const newer=entry(sameUrl,'Wed, 21 Oct 2026 12:00:00 +0000','Newer').match(/<item>[^]*<\/item>/)[0];
 const older=entry(sameUrl+'?utm_source=old','Tue, 20 Oct 2026 12:00:00 +0000','Older').match(/<item>[^]*<\/item>/)[0];
 assert.equal(parseLocalRss('<rss><channel>'+newer+older+'</channel></rss>',source,'2026-10-23')[0].title,'Newer','later XML entries cannot overwrite a newer edition');
 const {editorialSources}=require('../data/agendaSources.ts');
 for(const link of localFeedSources.filter(s=>s.format==='link'))assert.ok(!editorialSources.some(s=>s.key===link.key),'plain municipal links are never parsed as RSS');
 for(const key of ['plan-de-la-tour-news','gassin-news','golfe-tourisme-news']){
  const source=localFeedSources.find(source=>source.key===key);
  assert.ok(source&&editorialSources.some(entry=>entry.key===key&&entry.type==='news'&&entry.format==='rss'));
  assert.equal(source.publicHeadlines,false);assert.equal(feeds.find(feed=>feed.key===key).mode,'link');
 }
 assert.equal(localFeedSources.find(s=>s.key==='gassin-news').url,'https://www.mairie-gassin.fr/fr/actualites/feed/','Use actual news feed, not the generic botanical catalogue');
 assert.ok(!parsed.some(item=>item.sourceKey==='golfe-tourisme-news'&&/\/(evenement|espace-pro)\//.test(item.source)),'Tourism editorial feed excludes agenda and professional notices');
 const additions=['maxime-biodechets-bornes-2026','cogolin-hotel-ville-reouverture-2026','paradis-porsche-bilan-2026','la-mole-conseil-octobre-2026','maxime-programmes-automne-2026','cogolin-plage-creche-2026'];
 for(const id of additions){
  const item=localNews.find(n=>n.id===id);assert.ok(item&&item.titleFr&&item.title&&item.summaryFr&&item.summary&&item.whyFr&&item.why);
  assert.ok(item.source.startsWith('https://')&&item.date<='2026-10-17');
  const image=mediaForLocal(id,item.location);assert.equal(image.kind,'illustration');assert.ok(fs.existsSync(path.join(__dirname,'../public',image.src)));
 }
 assert.equal(localNews.find(n=>n.id==='maxime-biodechets-bornes-2026').date,'2026-10-16','Use the source update date rather than the future bin-move date');
 assert.equal(localNews.find(n=>n.id==='la-mole-conseil-octobre-2026').date,'2026-10-08','Council publication and meeting dates are distinct');
 assert.ok(localNews.find(n=>n.id==='paradis-porsche-bilan-2026').summaryFr.includes('terminé'),'The retrospective must not advertise a past event as upcoming');
 assert.ok(localNews.find(n=>n.id==='cogolin-plage-creche-2026').whyFr.includes('disponibilités actuelles'),'An older childcare announcement must not promise vacancies');
 const news=calendar.mergeLocalNews([],localNews,'2026-10-17');assert.equal(news.length,17);assert.deepEqual(calendar.newsMonths(news),['2026-10','2026-09','2026-08']);assert.equal(calendar.newsForMonth(news,'2026-10').length,10);assert.equal(calendar.newsForMonth(news,'2026-09').length,6);assert.equal(calendar.newsForMonth(news,'2026-13').length,0);assert.equal(calendar.validNewsDate('2026-02-30'),false);assert.equal(calendar.validNewsDate('2028-02-29'),true);
 const replacement={...news[0],id:'approved',summaryFr:'Texte validé'};assert.equal(calendar.mergeLocalNews([replacement],news,'2026-10-17').filter(n=>n.source===replacement.source).length,1);assert.equal(calendar.mergeLocalNews([replacement],news,'2026-10-17')[0].id,'approved');assert.ok(!calendar.mergeLocalNews([{...news[0],date:'2027-01-01'}],[],'2026-10-14').length);
 const sameArticle={...news[0],id:'same-story',date:'2026-10-16',source:news[0].source+'?utm_source=mail#content'};
 assert.equal(calendar.mergeLocalNews([replacement],[...news,sameArticle],'2026-10-23').filter(n=>calendar.canonicalNewsUrl(n.source)===calendar.canonicalNewsUrl(replacement.source)).length,1,'tracking and republication dates do not duplicate an article');
 assert.notEqual(calendar.canonicalNewsUrl('https://example.org/article?id=1'),calendar.canonicalNewsUrl('https://example.org/article?id=2'),'meaningful query parameters stay distinct');
 assert.equal(calendar.mergeLocalNews([{...news[0],source:'https://user:password@example.org/article'}],[],'2026-10-23').length,0);
 const currentNews=calendar.mergeLocalNews([],localNews,'2026-10-23');assert.equal(currentNews.length,20);
 let state=[],index=0;const load=Module._load;Module._load=function(request,parent,...args){if(parent?.filename.endsWith('/LocalNewsGrid.tsx')&&request==='react')return {useState(initial){const key=index++;if(state[key]===undefined)state[key]=initial;return [state[key],value=>state[key]=value];}};if(request==='next/link')return {__esModule:true,default:props=>require('react').createElement('a',props)};if(request.endsWith('/SiteHeader')||request.endsWith('/SiteFooter'))return {__esModule:true,default:()=>null};if(parent?.filename.endsWith('/publicNews.ts')&&request==='./editorialDb')return {getApprovedNews:async()=>[replacement]};if(request==='next/server')return {connection:async()=>{}};if(request==='next/navigation')return {notFound(){throw new Error('NOT_FOUND');}};return load.call(this,request,parent,...args);};
 const Grid=require('../components/LocalNewsGrid.tsx').default,Journal=require('../components/LocalJournal.tsx').default,{renderToStaticMarkup}=require('react-dom/server');
 function nodes(tree,predicate){if(!tree||typeof tree!=='object')return [];const kids=tree.props?.children;return [...(predicate(tree)?[tree]:[]),...(Array.isArray(kids)?kids:[kids]).flatMap(k=>nodes(k,predicate))];}
 function renderGrid(){index=0;return Grid({news,locale:'fr'});}
 let tree=renderGrid();assert.equal(nodes(tree,n=>n.props?.['data-local-news']).length,17);nodes(tree,n=>n.type==='button'&&n.props.children==='À savoir')[0].props.onClick();tree=renderGrid();assert.equal(nodes(tree,n=>n.props?.['data-local-news']).length,4);nodes(tree,n=>n.type==='select')[0].props.onChange({target:{value:'Saint-Tropez'}});tree=renderGrid();assert.equal(nodes(tree,n=>n.props?.['data-local-news']).length,0);assert.match(renderToStaticMarkup(tree),/Aucune nouvelle/);
 for(const locale of ['fr','en']){state=[];index=0;const html=renderToStaticMarkup(Journal({news,locale,feeds,today:'2026-10-17'}));assert.ok(html.includes(`/${locale}/local/archives/2026-10`));assert.ok(html.includes('data-local-news="nartelle-travaux-2026"'));for(const id of additions){const item=news.find(n=>n.id===id);assert.ok(html.includes('data-local-news="'+id+'"'));assert.ok(html.includes(item.source));assert.ok(html.includes((locale==='fr'?item.titleFr:item.title).replaceAll('&','&amp;')));}assert.ok(html.includes('RSS'));assert.ok(!html.includes('feedVisual'));assert.ok(html.includes('feedGrid'));assert.ok(html.includes('Consulter les actualités')||html.includes('Read the news'));assert.ok(!html.includes(parsed.find(i=>i.sourceKey==='cogolin-news').title));state=[];index=0;const archived=renderToStaticMarkup(Journal({news,locale,today:'2026-10-17',month:'2026-09'}));assert.equal((archived.match(/data-local-news=/g)||[]).length,6);assert.ok(!archived.includes('id="local-feeds"'));assert.match(archived,locale==='fr'?/Édition historique/:/Historical edition/);}
 for(const locale of ['fr','en']){state=[];index=0;const html=renderToStaticMarkup(Journal({news:currentNews,locale,feeds:expired,today:'2026-10-31'}));
 for(const id of ['tropez-clocher-restauration-2026','tropez-renaissance-saison-2026','croix-mediatheque-travaux-2026'])assert.ok(html.includes('data-local-news="'+id+'"'));
 for(const s of localFeedSources.filter(s=>s.format==='link'))assert.ok(html.includes(s.sourceUrl));
 assert.ok(html.includes(locale==='fr'?'Flux indisponible':'Feed unavailable'));assert.ok(!html.includes('Sélection conservée'));
 }
 assert.equal(localFeedSources.filter(s=>s.format==='link').length,5);
 process.env.NEXT_PUBLIC_SITE_URL='https://www.legolfe.com';
 const decemberNews=calendar.mergeLocalNews([],localNews,'2026-12-08');
 const localPage=require('../app/[locale]/local/page.tsx');
 for(const locale of ['fr','en']){
  const metadata=await localPage.generateMetadata({params:Promise.resolve({locale})});
  assert.equal(metadata.alternates.canonical,`https://www.legolfe.com/${locale}/local`);
  assert.equal(metadata.alternates.languages[locale==='fr'?'en':'fr'],`https://www.legolfe.com/${locale==='fr'?'en':'fr'}/local`);
  for(const month of [undefined,'2026-12','2026-11']){
   state=[];index=0;
   const html=renderToStaticMarkup(Journal({news:decemberNews,locale,today:'2026-12-08',month}));
   assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
   const markup=html.match(/<script type="application\/ld\+json">([^]*?)<\/script>/);
   assert.ok(markup,'public editions include structured data');
   const schema=JSON.parse(markup[1]),url=`https://www.legolfe.com/${locale}/local${month?`/archives/${month}`:''}`;
   assert.equal(schema['@type'],'CollectionPage');assert.equal(schema.inLanguage,locale);assert.equal(schema.url,url);
   const visibleIds=[...html.matchAll(/data-local-news="([^"]+)"/g)].map(match=>match[1]);
   const entries=schema.mainEntity.itemListElement;
   assert.equal(schema.mainEntity.numberOfItems,visibleIds.length);
   assert.deepEqual(entries.map(entry=>decodeURIComponent(new URL(entry.item.url).hash.slice(1))),visibleIds,'schema follows the visible edition and featured order');
   entries.forEach((entry,i)=>{assert.equal(entry.position,i+1);assert.equal(entry.item.url,`${url}#${encodeURIComponent(visibleIds[i])}`);const item=decemberNews.find(item=>item.id===visibleIds[i]);assert.equal(entry.item.name,locale==='fr'?item.titleFr:item.title);});
   if(!month){assert.ok(html.includes(`href="/${locale}/destinations/cogolin"`));assert.ok(html.includes(`href="/${locale}/destinations/saint-tropez"`));assert.ok(html.includes(`href="/${locale}/local/archives/2026-12"`));}
  }
 }
 state=[];index=0;
 const unsafe={...decemberNews[0],titleFr:'</script><script>alert(1)</script>'};
 const safeHtml=renderToStaticMarkup(Journal({news:[unsafe],locale:'fr',today:'2026-12-08'}));
 assert.ok(!safeHtml.includes(unsafe.titleFr),'HTML cannot escape the JSON-LD script');
 assert.equal(JSON.parse(safeHtml.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1]).mainEntity.itemListElement[0].item.name,unsafe.titleFr);
 const previousVercelEnv=process.env.VERCEL_ENV;process.env.VERCEL_ENV='preview';state=[];index=0;
 assert.ok(!renderToStaticMarkup(Journal({news:decemberNews,locale:'fr',today:'2026-12-08'})).includes('application/ld+json'),'previews do not emit public canonical news URLs');
 assert.equal((await localPage.generateMetadata({params:Promise.resolve({locale:'fr'})})).robots.index,false);
 if(previousVercelEnv===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=previousVercelEnv;
 const archive=require('../app/[locale]/local/archives/[month]/page.tsx');process.env.NEXT_PUBLIC_SITE_URL='https://www.legolfe.com';const meta=await archive.generateMetadata({params:Promise.resolve({locale:'fr',month:'2026-10'})});assert.equal(meta.alternates.canonical,'https://www.legolfe.com/fr/local/archives/2026-10');for(const month of ['2026-13','2026-01','bad'])await assert.rejects(()=>archive.default({params:Promise.resolve({locale:'fr',month})}),/NOT_FOUND/);Module._load=load;
 console.log('Local news: 15 local sources, 3 public RSS feeds, 12 reviewed source links, 14 checked public headlines, own context illustrations, URL/date/XML validation, fallback, moderated RSS import, retained stories, monthly archives, category/place filters, FR/EN rendering, canonical metadata, town links, edition-aligned JSON-LD and script escaping passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
