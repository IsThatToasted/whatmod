/* Living catalog UI: retailer metadata becomes catalog entries only. Never creates owned items. */
(function(){
'use strict';
const C=window.LivingCatalogCore, $l=id=>document.getElementById(id), esc=v=>E(v);
const watches=()=>state.extra.filter(x=>x.kind==='living-source');
let current=null, results=[], checked=new Set(), more=false, page=1, busyScan=false, generation=0, autoRunning=false;
const maxEntries=1800, maxAutoRows=600, maxWatches=12;
const date=()=>new Date().toISOString();
const validSource=(name,url,sec,auto=false)=>{const base=C.storefront(url),n=C.clean(name,80);if(!base||!n)return null;const parsed=new URL(C.url(/^https:\/\//i.test(String(url).trim())?String(url).trim():'https://'+String(url).trim())||base);parsed.search='';parsed.hash='';const s=base===parsed.origin&&parsed.pathname!=='/'?parsed.href:base;const section=sec==='comfrt'?'comfrt':sec==='vs'?'vs':'streetwear';return {id:C.id('lsource',section+'|'+C.norm(n)+'|'+s),kind:'living-source',title:n,name:n,url:s,section,auto:!!auto,color:''}};
function upsert(s){const old=watches().find(x=>x.id===s.id);if(!old&&watches().length>=maxWatches)throw Error('Maximum 12 watched stores. Remove one before adding another.');state.extra=state.extra.filter(x=>x.id!==s.id);state.extra.unshift({...old,...s});save()}
function applyPlan(products,source,cap=50,auto=false){
 const oldCount=state.extra.filter(x=>x.livingProduct).length;
 const p=C.plan(products,source,catalog13(),state.extra,knownBrands13(state.extra),cap);
 if(!p.additions.length)return {styles:0,colors:0};
 const newCount=p.additions.filter(x=>x.livingProduct).length;
 if(oldCount+newCount>maxEntries||auto&&oldCount+newCount>maxAutoRows)throw Error('Catalog import limit reached. Keep watching and add selected pieces manually.');
 if(JSON.stringify({items:state.items,extra:[...p.additions,...state.extra]}).length>1400000)throw Error('This closet is close to its lightweight sync limit. Import a smaller batch or export a backup.');
 state.extra.unshift(...p.additions);save();return {styles:p.count,colors:p.variants};
}
async function readJSON(res,max=2500000){if(!res.ok)throw Error('Store returned '+res.status);const reader=res.body?.getReader();if(!reader)throw Error('No public product feed');let size=0,parts=[];try{while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>max)throw Error('Catalog response too large');parts.push(value)}}finally{await reader.cancel().catch(()=>{})}return JSON.parse(await new Blob(parts).text())}
function structuredProducts(text,source){
 let nodes=[];try{nodes=[JSON.parse(text)]}catch{const re=/<script\b[^>]*\btype\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi;for(const m of text.matchAll(re)){if(nodes.length>=60)break;try{nodes.push(JSON.parse(m[1]))}catch{}}}
 const out=[],seen=new Set(),origin=new URL(source.url).origin;
 const type=(v,t)=>(Array.isArray(v?.['@type'])?v['@type']:[v?.['@type']]).some(x=>String(x).split('/').pop()===t);
 const image=(v)=>{const x=Array.isArray(v)?v[0]:v;return C.url(typeof x==='string'?x:x?.url||x?.contentUrl,origin)};
 function visit(v,depth=0){
  if(!v||typeof v!=='object'||depth>6||out.length>=100)return;
  if(Array.isArray(v)){v.slice(0,100).forEach(x=>visit(x,depth+1));return}
  if(type(v,'Product')||type(v,'ProductGroup')){
   const title=C.clean(v.name),cat=C.category(title,v.category),href=C.url(v.url||source.url,origin);
   if(!title||!cat||!href||new URL(href).origin!==origin)return;
   const variants=Array.isArray(v.hasVariant)?v.hasVariant.slice(0,100):[v],colors=new Map(),photo=image(v.image);
   for(const x of variants){if(!x||typeof x!=='object')continue;const name=C.clean(x.color||v.color||'Unspecified'),key=C.norm(name),z=colors.get(key)||{name,image:'',sizes:[]};const pic=image(x.image)||(!x.color?photo:'');if(pic&&!z.image)z.image=pic;const size=typeof x.size==='string'||typeof x.size==='number'?C.clean(x.size,24):C.clean(x.size?.name,24);if(size&&!z.sizes.includes(size))z.sizes.push(size);colors.set(key,z)}
   if(!colors.size)colors.set('unspecified',{name:'Unspecified',image:photo,sizes:[]});
   const id=C.clean(v.productGroupID||v.sku||v.productID||href,120);if(seen.has(id))return;seen.add(id);
   out.push({id,title,cat,source:href,vendor:C.clean(v.brand?.name||v.brand),image:photo,colors:[...colors.values()].slice(0,32)});
   return;
  }
  for(const k of ['@graph','itemListElement','item','mainEntity'])if(v[k])visit(v[k],depth+1);
 }
 nodes.forEach(x=>visit(x));return out;
}
async function pageMetadata(source){
 const u=new URL(source.url);if(u.pathname==='/'||u.pathname.startsWith('/collections/'))return [];
 const res=await fetch(u.href,{mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000)});if(!res.ok)return [];
 const reader=res.body?.getReader();if(!reader)return [];let n=0,parts=[];try{while(true){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>2500000)throw Error('Page too large');parts.push(value)}}finally{await reader.cancel().catch(()=>{})}
 return structuredProducts(await new Blob(parts).text(),source);
}
async function fetchFeed(source,p=1){
 const opts={source:source.url,page:p,section:source.section};
 if(C.allowedServer(source.url)){
  const {data,error}=await client.functions.invoke('closet-catalog-scan',{body:opts});
  if(!error&&Array.isArray(data?.products))return data;
  let message=data?.error;
  if(!message&&error?.context?.json)try{message=(await error.context.json()).error}catch{}
  if(message&&/daily|sign in|quota/i.test(message))throw Error(message);
 }
 for(const endpoint of C.endpoints(source.url,p)){
  try{const raw=await readJSON(await fetch(endpoint,{mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000),headers:{Accept:'application/json'}}));
   if(!Array.isArray(raw.products)&&!raw.product&&!raw.title&&!Array.isArray(raw))continue;
   return {products:C.normalize(raw,source.url,source.section),next:Array.isArray(raw.products)&&raw.products.length>=100&&p<10,page:p,checkedAt:date()};
  }catch{}
 }
 if(p===1)try{const products=await pageMetadata(source);if(products.length)return {products,next:false,page:1,checkedAt:date()}}catch{}
 throw Error('This store blocks public metadata access or uses another platform. Import its product JSON or saved product page below; Shopify stores can also use an exact myshopify.com address.');
}
async function scheduledFeed(source){
 try{const url=new URL('living-feed.json',document.baseURI);const feed=await readJSON(await fetch(url,{cache:'no-cache',signal:AbortSignal.timeout(6000)}),4000000);
 const match=feed.sources?.find(x=>x.url===source.url&&Array.isArray(x.products)&&x.products.length);if(match)return {products:match.products.filter(x=>!x.missing),next:false,checkedAt:match.checkedAt,cached:true,historical:match.products.filter(x=>x.missing).length,history:match.products.filter(x=>x.missing)};
 }catch{}return null;
}
function readSource(){return validSource($l('lcName').value,$l('lcUrl').value,$l('lcSection').value,$l('lcAuto').checked)}
function message(t){const o=$l('lcStatus');if(o)o.textContent=t}
function card(p,i){
 const src=C.url(p.image)||'',picked=checked.has(i),colors=p.colors||[],details=colors.map(c=>c.name).join(', ');
 return '<label class="lc-card"><span class="lc-picture">'+(src?'<img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="'+esc(src)+'" alt="'+esc(p.title)+'" onerror="this.hidden=true">':'<span>No preview</span>')+'<input type="checkbox" data-lc-select="'+i+'" '+(picked?'checked':'')+' aria-label="Select '+esc(p.title)+'"></span><b>'+esc(p.title)+'</b><small>'+esc(p.cat)+' · '+colors.length+' color'+(colors.length!==1?'s':'')+'</small><small title="'+esc(details)+'">'+esc((p.vendor?p.vendor+' · ':'')+(details||'Color not supplied'))+'</small>'+(p.missing?'<small>Historical sighting · availability unknown</small>':'')+'</label>';
}
function updateCards(){
 if(!$l('lcResults'))return;const q=C.norm($l('lcQuery').value),hide=$l('lcOnlyNew').checked;
 const catalog=catalog13(),brands=knownBrands13(state.extra);
 const eligible=results.map((p,i)=>({p,i})).filter(({p})=>(!q||C.norm([p.title,p.cat,...p.colors.map(c=>c.name)].join(' ')).includes(q))&&(!hide||C.plan([p],current,catalog,state.extra,brands,1).additions.some(x=>x.livingProduct)));
 const visible=eligible.slice(0,150);
 $l('lcResults').innerHTML=visible.length?visible.map(({p,i})=>card(p,i)).join(''):'<p class="lc-empty">'+(results.length?'No matching new styles or colors. Try clearing filters.':'Scan a store to preview its products.')+'</p>';
 $l('lcCount').textContent=eligible.length+' matching · '+checked.size+' selected'+(eligible.length>150?' · first 150 shown':'');
 $l('lcAddSelected').disabled=!checked.size||busyScan;
 $l('lcNext').hidden=!more;
 $l('lcAll').disabled=!visible.length;
 $l('lcAll').onclick=()=>{for(const {i} of visible)if(checked.size<50)checked.add(i);updateCards();if(visible.length>50)message('Up to 50 products per batch. Import selected, then pick more.')}
}
function accept(data,append=false){
 if(!append){results=[];checked.clear()}
 const merged=new Map(results.map(x=>[x.source+'|'+x.id,x]));for(const p of (data.products||[]).slice(0,500))if(p?.title&&Array.isArray(p.colors))merged.set(p.source+'|'+p.id,p);
 results=[...merged.values()].slice(0,600);more=!!data.next;updateCards();message(results.length+' products loaded'+(data.cached?' from the scheduled retailer archive':' from public product data')+(data.checkedAt?' · checked '+new Date(data.checkedAt).toLocaleDateString():'')+'. Review before adding.');
}
function showSource(s){current=s;results=[];checked.clear();page=1;more=false;$l('lcName').value=s?.name||s?.title||'';$l('lcUrl').value=s?.url||'';$l('lcSection').value=s?.section||'streetwear';$l('lcAuto').checked=!!s?.auto;updateLinks();updateCards()}
function updateLinks(){const s=readSource(),endpoint=s&&C.endpoints(s.url)[0];const a=$l('lcJsonLink');a.hidden=!endpoint;if(endpoint)a.href=endpoint}
async function scan({append=false,archive=false}={}){
 if(busyScan)return;const s=readSource();if(!s)return message('Enter a brand name and an HTTPS store, collection, or product link.');current=s;if(!append){page=1;results=[];checked.clear();updateCards()}else page++;
 const run=++generation;busyScan=true;$l('lcScan').disabled=$l('lcArchive').disabled=$l('lcNext').disabled=true;message('Reading retailer metadata…');
 try{const data=archive?await scheduledFeed(s):await fetchFeed(s,page);if(!data)throw Error('No scheduled snapshot yet. Use Scan now or load public JSON.');if(run!==generation||!$l('lcScan'))return;
  if(archive&&data.history?.length)data.products=[...data.products,...data.history];accept(data,append);
 }catch(e){if(run===generation&&$l('lcScan')){if(append)page--;message(e.message||'Scan failed.')}}
 finally{if(run===generation&&$l('lcScan')){busyScan=false;$l('lcScan').disabled=$l('lcArchive').disabled=$l('lcNext').disabled=false;updateCards()}}
}
function open(initialBrand=''){
 const brandName=String(initialBrand||'');generation++;busyScan=false;
 show('<div class="lc-dialog"><header><div><span class="lc-eyebrow">DISCOVER</span><h2>Living catalog</h2><p>Connect a store to discover real styles, colorways, sizes and product photography. Imports go to Discover, not your owned wardrobe.</p></div></header><div class="lc-sources"><label>Saved stores<select id="lcSaved"><option value="">New source</option>'+watches().map(s=>'<option value="'+esc(s.id)+'">'+esc(s.title)+(s.auto?' · auto':'')+'</option>').join('')+'</select></label><button type="button" id="lcRemove">Remove watch</button><div class="lc-preset">'+C.official.map((s,i)=>'<button type="button" data-lc-preset="'+i+'">'+esc(s.name)+'</button>').join('')+'</div></div><div class="lc-fields"><label>Brand<input id="lcName" maxlength="80" placeholder="Brand name"></label><label>Collection<select id="lcSection"><option value="streetwear">Streetwear / other brands</option><option value="comfrt">Comfrt</option><option value="vs">Victoria’s Secret</option></select></label><label class="lc-url">Store or product URL<input id="lcUrl" type="url" placeholder="https://brand.com" maxlength="400"></label></div><label class="lc-auto"><input type="checkbox" id="lcAuto"> Automatically import new styles and colors when I open the app <small>At most one saved source per visit; never removes a piece or overwrites existing previews.</small></label><div class="lc-actions"><button class="dark" type="button" id="lcScan">Scan now</button><button type="button" id="lcSave">Save watch</button><button type="button" id="lcArchive">Browse scheduled archive</button></div><details class="lc-fallback"><summary>Store not supported? Import a saved product page or public JSON</summary><p>Open a public JSON feed or product page in your browser. Save the JSON or HTML page, then choose the file here. Structured product data is read without executing page scripts.</p><a id="lcJsonLink" target="_blank" rel="noopener noreferrer" hidden>Open public product JSON ↗</a><label>Import JSON or HTML<input type="file" id="lcFile" accept=".json,.html,.htm,application/json,text/html"></label></details><p id="lcStatus" class="lc-status" role="status" aria-live="polite">Choose a store to begin.</p><div class="lc-filter"><input type="search" id="lcQuery" aria-label="Filter scan results" placeholder="Search results"><label><input type="checkbox" id="lcOnlyNew" checked> New to catalog</label><button type="button" id="lcAll">Select shown</button></div><p id="lcCount" class="lc-count"></p><div id="lcResults" class="lc-grid"></div><div class="lc-bottom"><button id="lcNext" type="button" hidden>Next 100 products</button><button type="button" id="lcClear">Clear selection</button><button class="dark" type="button" id="lcAddSelected">Import selected</button></div><p class="lc-foot">Official product image links are used where provided; uncertain color photos are left blank. Missing products are not proof of discontinuation. Availability and sizes may change.</p></div>');
 const match=brandName?watches().find(s=>C.norm(s.title)===C.norm(brandName)):watches()[0];
 const preset=C.official.find(s=>C.norm(s.name)===C.norm(brandName));showSource(match|| (preset?validSource(preset.name,preset.url,preset.section):brandName?{name:brandName,section:brandName==='Victoria’s Secret'?'vs':'streetwear'}:null));if(match)$l('lcSaved').value=match.id;
 $l('lcSaved').onchange=()=>{generation++;busyScan=false;showSource(watches().find(s=>s.id===$l('lcSaved').value));$l('lcScan').disabled=$l('lcArchive').disabled=false;message(watches().find(s=>s.id===$l('lcSaved').value)?.lastResult||'Choose Scan now or browse the scheduled archive.')};
 $l('lcRemove').onclick=()=>{const id=$l('lcSaved').value;if(!id)return message('Select a saved watch.');if(!confirm('Stop watching this store? Imported styles will stay in your catalog.'))return;state.extra=state.extra.filter(x=>x.id!==id);save();open()};
 $l('lcUrl').oninput=updateLinks;$l('lcName').oninput=updateLinks;$l('lcSection').onchange=updateLinks;
 $l('lcSave').onclick=()=>{const s=readSource();if(!s)return message('Enter the brand and store URL first.');try{upsert(s);if(![...$l('lcSaved').options].some(x=>x.value===s.id))$l('lcSaved').add(new Option(s.title+(s.auto?' · auto':''),s.id));$l('lcSaved').value=s.id;message('Watch saved to this closet. '+(s.auto?'New items will be scanned automatically on future visits.':'Scan or review at any time.'))}catch(e){message(e.message)}};
 $l('lcScan').onclick=()=>scan();$l('lcArchive').onclick=()=>scan({archive:true});$l('lcNext').onclick=()=>scan({append:true});$l('lcQuery').oninput=updateCards;$l('lcOnlyNew').onchange=updateCards;$l('lcClear').onclick=()=>{checked.clear();updateCards()};
 $l('lcFile').onchange=async()=>{const f=$l('lcFile').files?.[0],s=readSource();if(!f||!s)return message('Enter the brand and store URL first.');if(f.size>5000000)return message('Select a JSON or HTML file under 5 MB.');try{const text=await f.text();let data,products=[];try{data=JSON.parse(text);products=C.normalize(data,s.url,s.section)}catch{}if(!products.length)products=structuredProducts(text,s);if(!products.length)throw Error();current=s;accept({products,checkedAt:date(),next:false})}catch{message('No recognizable Shopify or Schema.org Product metadata was found in that file.')}};
 $l('lcResults').onchange=e=>{const i=Number(e.target.dataset.lcSelect);if(!Number.isInteger(i))return;if(e.target.checked){if(checked.size>=50){e.target.checked=false;return message('Import 50 products at a time.')}checked.add(i)}else checked.delete(i);$l('lcCount').textContent=results.length+' loaded · '+checked.size+' selected';$l('lcAddSelected').disabled=!checked.size};
 $l('lcAddSelected').onclick=()=>{if(!current||!checked.size)return;const source=current,chosen=[...checked].map(i=>results[i]).filter(Boolean);try{const p=applyPlan(chosen,source,50);checked.clear();updateCards();message(p.styles+' styles updated · '+p.colors+' additional colors. Existing ownership and previews were unchanged. Close to browse Discover.')}catch(e){message(e.message)}};
 $l('content').onclick=e=>{const b=e.target.closest('[data-lc-preset]');if(!b)return;const s=C.official[+b.dataset.lcPreset];generation++;busyScan=false;showSource(validSource(s.name,s.url,s.section));$l('lcSaved').value='';$l('lcScan').disabled=$l('lcArchive').disabled=false;message('Official storefront selected. Scan or browse the archive.')};
}
async function auto(){
 if(autoRunning||!active||document.hidden||$l('modal')?.open)return;
 const source=watches().filter(x=>x.auto&&(!x.checkedAt||Date.now()-Date.parse(x.checkedAt)>86400000)).sort((a,b)=>String(a.checkedAt||'').localeCompare(String(b.checkedAt||'')))[0];if(!source)return;
 const owner=identity;autoRunning=true;
 try{
  // Public snapshot first; new custom brand sources use the same bounded authenticated scanner.
  const data=await scheduledFeed(source)||await fetchFeed(source,Math.min(10,Math.max(1,Number(source.nextPage)||1)));
  if(!active||identity!==owner||$l('modal')?.open||!watches().some(x=>x.id===source.id&&x.auto))return;
  const p=applyPlan(data.products.filter(p=>p.cat!=='Other'&&(!p.vendor||C.official.some(x=>x.url===source.url)||C.norm(p.vendor)===C.norm(source.title))),source,25,true);
  upsert({...watches().find(x=>x.id===source.id),checkedAt:date(),nextPage:data.next?data.page+1:1,lastResult:p.styles+' styles / '+p.colors+' colors'});
 }catch(e){if(active&&identity===owner&&!$l('modal')?.open&&watches().some(x=>x.id===source.id&&x.auto))try{upsert({...watches().find(x=>x.id===source.id),checkedAt:date(),lastResult:'Needs review: '+C.clean(e.message,180)})}catch{}}
 finally{autoRunning=false}
}
window.LivingCatalog={open,auto};
})();
