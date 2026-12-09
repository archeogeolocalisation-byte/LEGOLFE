/* eslint-disable @typescript-eslint/no-require-imports */
const assert=require('node:assert/strict'),fs=require('node:fs'),Module=require('node:module'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
require.extensions['.css']=m=>{m.exports=new Proxy({},{get:(_,key)=>key==='__esModule'?false:String(key)});};
require.extensions['.webp']=m=>{m.exports={src:'/image.webp',width:1200,height:800};};
let active=0;const touch={current:null},original=Module._load;
Module._load=function(request,parent,...args){if(request==='react'&&parent?.filename.endsWith('/HeroSlider.tsx'))return {useState:()=>[active,value=>{active=value;}],useRef:()=>touch};return original.call(this,request,parent,...args);};
const Slider=require('../app/[locale]/design/home/HeroSlider.tsx').default;Module._load=original;
const nodes=tree=>!tree||typeof tree!=='object'?[]:Array.isArray(tree)?tree.flatMap(nodes):[tree,...nodes(tree.props?.children)];
const slides=['place/pampelonne','guides/example','villa/example'].map((path,i)=>({id:String(i),title:`Feature ${i}`,eyebrow:'LE GOLFE',href:`/fr/${path}`,image:`/image-${i}.webp`,alt:`Photo ${i}`,credit:`Author ${i}`,license:'CC BY 4.0',source:`https://example.com/${i}`}));
for(const locale of ['fr','en']){
 active=0;touch.current=null;
 const render=()=>nodes(Slider({slides,locale}));
 const button=name=>render().find(n=>n.type==='button'&&n.props['aria-label']===name);
 const selected=()=>render().filter(n=>n.type==='article'&&!n.props['aria-hidden']);
 assert.equal(selected().length,1);assert.equal(selected()[0].props['aria-label'],'1 / 3');
 assert.equal(render().filter(n=>n.props?.className==='imageLink'&&n.props.tabIndex===0).length,1,'only the current slide is in the tab order');
 const next=locale==='fr'?'Image suivante':'Next image',previous=locale==='fr'?'Image précédente':'Previous image';
 button(next).props.onClick();assert.equal(active,1);button(previous).props.onClick();button(previous).props.onClick();assert.equal(active,2,'previous wraps around');button(next).props.onClick();assert.equal(active,0,'next wraps around');
 button(`${locale==='fr'?'Afficher':'Show'} Feature 1`).props.onClick();assert.equal(active,1);
 assert.equal(render().find(n=>n.type==='a').props.href,slides[1].source,'attribution follows the visible image');
 let prevented=false;const viewport=()=>render().find(n=>n.props?.className==='viewport');
 viewport().props.onKeyDown({key:'ArrowRight',preventDefault(){prevented=true;}});assert.equal(active,2);assert.ok(prevented);
 viewport().props.onKeyDown({key:'ArrowLeft',preventDefault(){}});assert.equal(active,1);
 viewport().props.onTouchStart({touches:[{clientY:100,clientX:300}]});viewport().props.onTouchEnd({changedTouches:[{clientY:100,clientX:100}]});assert.equal(active,2,'a left swipe advances');
 viewport().props.onTouchStart({touches:[{clientY:100,clientX:100}]});viewport().props.onTouchEnd({changedTouches:[{clientY:100,clientX:300}]});assert.equal(active,1,'a right swipe goes back');
 viewport().props.onTouchStart({touches:[{clientY:100,clientX:100}]});viewport().props.onTouchEnd({changedTouches:[{clientY:100,clientX:115}]});assert.equal(active,1,'short movements do not change images');
 viewport().props.onTouchStart({touches:[{clientY:100,clientX:300}]});viewport().props.onTouchEnd({changedTouches:[{clientY:500,clientX:100}]});assert.equal(active,1,'vertical scrolling does not change the slide');
 viewport().props.onTouchStart({touches:[{clientY:100,clientX:300}]});viewport().props.onTouchCancel();viewport().props.onTouchEnd({changedTouches:[{clientY:100,clientX:100}]});assert.equal(active,1,'cancelled gestures do not navigate');
 assert.ok(render().find(n=>n.props?.['aria-live']==='polite'));
}
const React=require('react');
for(const locale of ['fr','en']){
 active=0;const copy=React.createElement('div',null,React.createElement('h1',null,'LE GOLFE'),React.createElement('a',{href:`/${locale}/explore`},'Explore'));
 const renderHero=()=>nodes(Slider({slides,locale,children:copy}));
 let tree=renderHero();assert.equal(tree.find(n=>n.props?.className==='overlay').props.children,copy);
 assert.equal(tree.filter(n=>n.type==='h1').length,1);
 for(const image of tree.filter(n=>n.props?.src&&n.props.fill))assert.equal(image.props.sizes,'100vw');
 tree.find(n=>n.type==='button'&&n.props['aria-label']===(locale==='fr'?'Image suivante':'Next image')).props.onClick();
 tree=renderHero();assert.equal(active,1);assert.equal(tree.find(n=>n.props?.className==='overlay').props.children,copy,'navigation preserves the introduction and its CTA');
 assert.ok(!nodes(tree.find(n=>n.props?.className==='imageLink')).includes(copy),'intro links are never nested inside a slide link');
}
assert.equal(Slider({slides:[],locale:'fr'}),null);
const {renderToStaticMarkup}=require('react-dom/server'),pilot=require('../app/[locale]/design/home/page.tsx');
global.fetch=()=>{throw new Error('The design preview must not make live API calls');};
(async()=>{for(const locale of ['fr','en']){active=0;const tree=await pilot.default({params:Promise.resolve({locale})}),slider=nodes(tree).find(n=>n.type===Slider);assert.equal(slider.props.slides.length,3);for(const slide of slider.props.slides){assert.ok(slide.image.startsWith('/'));assert.ok(fs.existsSync('public'+slide.image));assert.ok(slide.href.startsWith(`/${locale}/place/`));assert.ok(slide.source.startsWith('https://'));}const html=renderToStaticMarkup(tree);assert.equal((html.match(/<h1[ >]/g)||[]).length,1);for(const name of ['home-place-grid','home-updates','home-guide-grid','home-stay-planning','home-town-grid','home-homes'])assert.ok(html.includes(name));assert.ok(html.includes(`href="/${locale==='fr'?'en':'fr'}/design/home"`));}assert.equal(pilot.metadata.robots.index,false);console.log('PASS: hero slider wraparound, direct selection, keyboard, touch, cancellation, focus, attribution and generic destinations; pilot FR/EN, three existing photos, noindex and zero live API calls.');})().catch(error=>{console.error(error);process.exitCode=1;});
