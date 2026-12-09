/* eslint-disable @typescript-eslint/no-require-imports */
const assert=require('node:assert/strict'),fs=require('node:fs'),Module=require('node:module'),ts=require('typescript'),React=require('react');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
require.extensions['.css']=m=>{m.exports=new Proxy({},{get:(_,key)=>key==='__esModule'?false:String(key)});};
let path='/fr';const load=Module._load;
Module._load=function(request,parent,...args){if(request==='next/navigation'&&parent?.filename.endsWith('/SiteDesign.tsx'))return {usePathname:()=>path};return load.call(this,request,parent,...args);};
const Design=require('../components/SiteDesign.tsx').default;Module._load=load;
const {renderToStaticMarkup}=require('react-dom/server');
const child=React.createElement('main',null,React.createElement('h1',null,'Test'),React.createElement('a',{href:'/fr/saved'},'Saved'));
for(const locale of ['fr','en']){
 for(const rest of ['', 'explore','guides','guides/a-guide','place/a-place','stay','stay/10-km','villa/a-home','local','local/archives/2026-12','whats-on','account','account/password','saved','ask','design/home']){
  for(const trailing of ['', '/']){path=`/${locale}${rest?'/'+rest:''}${trailing}`;const tree=Design({children:child});assert.ok(tree.props.className.includes('pilot'));assert.ok(!tree.props.className.includes('remaining'),path+' must keep its approved palette');assert.equal(tree.props.children,child);}
 }
 for(const rest of ['destinations','destinations/grimaud','destinations/grimaud/restaurants','explore/eat','carte-touristique','member/a-member','event/an-event','whats-on/today','villa/a-home/contact','host','admin','editorial','community/moderation','contact','a-propos']){
  path=`/${locale}/${rest}`;const tree=Design({children:child});assert.ok(tree.props.className.includes('remaining'),path+' receives the shared secondary-page theme');const html=renderToStaticMarkup(tree);assert.equal((html.match(/<main[ >]/g)||[]).length,1);assert.equal((html.match(/<h1[ >]/g)||[]).length,1);assert.ok(html.includes('href="/fr/saved"'));assert.equal(tree.props.children,child);
 }
}
for(path of ['/match','/requests','/owner',null])assert.ok(Design({children:child}).props.className.includes('remaining'));
console.log('PASS: sitewide brand, FR/EN secondary route coverage, approved palette isolation, trailing slashes, legacy routes and unchanged semantic children.');
