'use strict';
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),C=require('../cmfrt/living-core.js');
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{id,value:'',checked:false,hidden:false,disabled:false,options:[],add(o){this.options.push(o)}});return elements.get(id)};
const state={items:[{id:'prior',style:1,mode:1,qty:1,size:'M',color:'Black',person:1}],extra:[]},sample={products:[{id:'p1',title:'Orbit Hoodie',cat:'Hoodies',source:'https://sample.myshopify.com/products/orbit',vendor:'Sample',image:'',colors:[{name:'Black',sizes:['M','L'],image:''},{name:'Blue',sizes:['XL'],image:''}]}],page:1,checkedAt:'2027-01-01T00:00:00Z',next:false};
let saves=0;
const context={window:{LivingCatalogCore:C},document:{getElementById:el,hidden:false,baseURI:'https://whatmod.com/cmfrt/'},state,identity:'fixture',active:true,labels:['Lost Hills','Evil Vice'],original:[{i:1,t:'Prior Hoodie',d:{Black:['local.webp',['M']]}}],streetStyles:[],vsStyles:[],URL,Set,Map,Date,Blob,confirm:()=>true,Option:function(t,v){this.text=t;this.value=v},client:{functions:{invoke:async()=>({data:sample,error:null})}},E:v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),save:()=>{saves++},show:html=>{for(const m of html.matchAll(/id="([^"]+)"/g))el(m[1]);el('lcOnlyNew').checked=true;el('lcSaved').value='';el('modal').open=true;}};
vm.createContext(context);
const intake=fs.readFileSync(path.join(__dirname,'../cmfrt/intake.js'),'utf8');
vm.runInContext(intake.slice(intake.indexOf('function knownBrands13'),intake.indexOf('function categories13')),context);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../cmfrt/living.js'),'utf8'),context);
(async()=>{
 context.window.LivingCatalog.open();el('lcName').value='Sample';el('lcSection').value='streetwear';el('lcUrl').value='https://sample.myshopify.com';el('lcAuto').checked=true;el('lcSave').onclick();
 assert.equal(state.extra[0].kind,'living-source');await el('lcScan').onclick();assert.match(el('lcResults').innerHTML,/Orbit Hoodie/);
 el('lcResults').onchange({target:{dataset:{lcSelect:'0'},checked:true}});el('lcAddSelected').onclick();assert.equal(state.items.length,1);assert.equal(state.items[0].id,'prior');assert.equal(state.extra.filter(x=>!x.kind).length,1);
 const catalog=vm.runInContext('catalog13()',context),newStyle=catalog.find(x=>x.t==='Orbit Hoodie');assert(newStyle);assert.deepEqual([...newStyle.d.Black[1]],['M','L']);assert.deepEqual([...newStyle.d.Blue[1]],['XL']);assert.equal(newStyle.d.Black[2],sample.products[0].source);assert.equal(catalog.find(x=>x.i===1).d.Black[0],'local.webp');
 await el('lcScan').onclick();assert.match(el('lcResults').innerHTML,/No matching new styles/);
 // The JSON-LD fallback processes product metadata without executing page scripts.
 el('lcName').value='Another';el('lcUrl').value='https://another.example/product/one';el('lcSection').value='streetwear';el('lcFile').files=[{size:300,text:async()=>'<script type="application/ld+json">{"@type":"Product","name":"Another Tee","color":"Sage","size":"L","image":"https://cdn.example/tee.jpg","brand":{"name":"Another"}}</script><script>throw Error("must not run")</script>'}];
 await el('lcFile').onchange();assert.match(el('lcResults').innerHTML,/Another Tee/);el('lcResults').onchange({target:{dataset:{lcSelect:'0'},checked:true}});el('lcAddSelected').onclick();assert(vm.runInContext('catalog13().some(x=>x.t==="Another Tee" && x.d.Sage[1][0]==="L")',context));assert.equal(state.items.length,1);assert(saves>=3);
 console.log('PASS: actual intake catalog integration, watched-source persistence, mocked live scan and manual import, existing owned record untouched, variant sizes/source, duplicate suppression, safe JSON-LD product-page import.');
})().catch(e=>{console.error(e);process.exitCode=1});
