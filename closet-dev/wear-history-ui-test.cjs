'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const item=(id,person,color,size,mode=1)=>({id,style:1,person,color,size,mode,qty:1});
const records=[item('brian-xl',1,'Black','XL'),item('ashley-l',2,'Rosewood','L'),item('ashley-m',2,'Black','M'),item('wishlist',2,'Tan','S',2)];
const elements=new Map();function el(id){if(!elements.has(id))elements.set(id,{id,open:false,hidden:false,children:[],close(){this.open=false},replaceChildren(){this.children=[]},append(x){this.children.push(x);if(x.id)elements.set(x.id,x)},setAttribute(){}});return elements.get(id)}
let clickHandler,html='',saves=0;
const document={getElementById:id=>elements.get(id)||null,createElement:()=>({replaceChildren(){this.children=[]},children:[],append(x){this.children.push(x)},setAttribute(){}}),body:el('body'),addEventListener:(type,fn)=>{if(type==='click')clickHandler=fn}};
const style={i:1,t:'Camo Hoodie',d:{Black:['black.webp'],Rosewood:['rose.webp']}};
const context=vm.createContext({document,names:['Everyone','Brian','Ashley'],state:{items:structuredClone(records),extra:[]},active:true,catalog13:()=>[style],firstPhoto:(s,c)=>s.d[c]?.[0],placeholder:'placeholder.webp',E:x=>String(x??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;'),$:el,show:s=>{html=s;el('modal').open=true;el('content').onclick=null},save:()=>{saves++},setTimeout:()=>0,clearTimeout:()=>{}});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../cmfrt/wear-history.js'),'utf8'),context);
const W=context.WearHistory;
assert.match(W.button([records[0]]),/wh-quick/);assert.equal(W.button([records[3]]),'');assert.match(W.button(records),/Choose worn garment/);
const quick=ids=>clickHandler({target:{closest:()=>({dataset:{whItems:JSON.stringify(ids)}})},preventDefault(){},stopPropagation(){}});
quick(['ashley-l']);assert(W.isToday('ashley-l'));assert(!W.isToday('brian-xl'));assert.equal(saves,1);assert.match(W.button([records[1]]),/wh-logged/);
quick(['brian-xl','ashley-l','ashley-m']);assert(el('modal').open);assert.match(html,/What did you wear/);assert.match(html,/Ashley · L/);assert.match(html,/Ashley · M/);assert.match(html,/rose.webp/);assert.match(html,/Worn today · Undo/);
el('content').onclick({target:{closest:()=>({dataset:{whChoice:'2'}})}});assert(!el('modal').open);assert(W.isToday('ashley-m'));assert(!W.isToday('brian-xl'));assert.equal(saves,2);
quick(['ashley-l']);assert(!W.isToday('ashley-l'));assert.equal(saves,3);assert(context.state.extra.some(x=>x.item==='ashley-l'&&x.removed));
// Confirm the actual Studio Wear history labels and dates use the new shared records.
const studio=fs.readFileSync(path.join(__dirname,'../cmfrt/studio18.js'),'utf8');
Object.assign(context,{prefs:()=>({collections:[],outfits:[]}),currentCatalog:()=>[style],scopeItems:()=>context.state.items,personName:p=>context.names[p],brandOf:()=> 'Comfrt',photoTag:(s,c)=>'<img src="'+s.d[c]?.[0]+'">',esc:context.E,link:t=>t,button:t=>t,pageTitle:t=>t,unique:a=>[...new Set(a)],count:a=>a.reduce((n,x)=>n+x.qty,0),wearLimit:24});
vm.runInContext(studio.slice(studio.indexOf('function edits(){'),studio.indexOf('function groupEditor(')),context);
const view=context.edits();assert.match(view,/Ashley · Black · M/);assert(!view.includes('Ashley · Rosewood · L'));assert.match(view,/black.webp/);
console.log('PASS: one-tap logging, multi-variant picker with photos and owner/size, undo, actual Studio history rendering, wishlist exclusion.');
