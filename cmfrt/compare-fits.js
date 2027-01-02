/* Compare Fits — read-only derivation from the same synchronized closet and catalog. */
(function(root){
'use strict';
const key=x=>String(x??'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
const words=x=>key(x).replace(/[^\p{L}\p{N}.]+/gu,' ').trim();
const brandOf=s=>s.section==='comfrt'?'Comfrt':s.section==='vs'?'Victoria’s Secret':s.collection||s.line||'Streetwear';
const validColor=c=>!!key(c)&&!['unspecified','unknown','other','n/a','default title'].includes(key(c));
const comfrtFamilies=['VIP Exclusive Waffle Lounge','VIP Exclusive Cloud','VIP Exclusive Signature','VIP Exclusive Tranquil','VIP Airplane Mode','Neon Airplane Mode','Neon Tranquil','Neon Basic','Halo Lightweight Airplane Mode','Halo Lightweight','Laid Back Halo Lightweight','Laid Back','Après Ski Colorblock','Après Ski','Airplane Mode','AllDay Jersey','Cloud Lounge','ComfrtCore 2.0','ComfrtCore','Bouclé Sweater Knit','Sweater Knit','Cable Knit','Faux Denim','Flannel Pajama','Explorer Travel','Travel Essentials','Luxe Terry','Mini Waffle','Rib Contour','Slinky Rib','SoftStretch','Waffle Lounge','Luna Lounge','Affirmation','Basic','Camo','Cloud','Love','Minimalist','Pastel','Signature','Sparkle','Sunwashed','Tranquil','Varsity','Weighted'];
const orderedFamilies=comfrtFamilies.map(label=>({label,k:words(label)})).sort((a,b)=>b.k.length-a.k.length);
function slot(s){
 const t=words(s.t),c=key(s.cat);
 if(/\b(paw|pet|dog|cat|gift card|keychain|socks?|slippers?|bags?|blankets?|pillows?|towels?|hats?|caps?)\b/.test(t)||['pets','accessories','headwear','footwear','home'].includes(c))return '';
 if(/\b(pj set|pajama set|lounge set|2 piece set|two piece set)\b/.test(t))return 'set';
 if(s.section==='vs'&&(/\b(?:bra|bralette)\b/.test(t)||c==='bras'))return 'top';
 if(s.section==='vs'&&(/\b(?:panties|panty|thong|cheeky|brief|bikini|boyshort|hiphugger|v string)\b/.test(t)||['bikinis','briefs','brazilian','cheekies','hiphuggers','shorties & boyshorts','string bikinis','thongs','v-strings','panty packs','panties'].includes(c)))return 'bottom';
 if(['sweatpants','sweat shorts','lounge shorts','other pants','leggings & bike shorts','bottoms','denim'].includes(c)||/\b(?:sweatpants|sweatpant|pants|pant|joggers?|shorts?|leggings?|capri|jeans|boxer|boy short)\b/.test(t))return 'bottom';
 if(['hoodies','shirts & tees','sweatshirts & crews','tanks & more','outerwear','tees','tops','bras'].includes(c)||/\b(?:hoodie|hooded|zip|pullover|crew|crewneck|sweatshirt|shirt|tee|tank|cami|jacket|bra|bralette|long sleeve)\b/.test(t))return 'top';
 return '';
}
function family(s,color){
 let t=words(s.t).replace(/\bkids\b/g,'').replace(/\s+/g,' ').trim();
 if(s.section==='comfrt'){
  t=t.replace(/\balldayjersey\b/g,'allday jersey').replace(/\bstraightleg\b/g,'straight leg');
  const f=orderedFamilies.find(x=>t===x.k||t.startsWith(x.k+' '));
  if(f)return f.label;
 }
 // For other brands only infer a set from a shared named design stem, not just a brand or a color.
 const suffix=/\s+(?:(?:classic|oversized|heavyweight|lightweight|wide|straight|baggy|barrel|flare|leg|crop|cropped|zip|full|half|quarter|fit|high waist|low rise|long|short|sleeve|graphic|boxy|logo|ribbed|lace)\s+)*(?:hoodie|crewneck|crew|sweatshirt|sweatpants|sweatpant|pants|pant|joggers?|shorts?|leggings?|t shirt|tshirt|tee|shirt|tank|cami|jacket|bralette|bra|panties|panty|thong|briefs?|bikini|cheeky|hiphugger|boyshort|pj set|pajama set|lounge set|2 piece set|two piece set)(?:\s+(?:long|short|black|white|\d+))*$/;
 const stem=t.replace(suffix,'').trim();
 if(stem===t||!stem||stem===words(color)||/^(?:black|white|red|blue|green|pink|grey|gray|cream|brown|navy|beige|classic|basic|solid|plain|cotton|fleece|ribbed|lace)$/.test(stem))return '';
 return stem.replace(/(^|\s)\p{L}/gu,m=>m.toUpperCase());
}
function build(catalog,records,people){
 const selected=new Set(people.map(Number)),by=new Map(catalog.map(s=>[String(s.i),s])),groups=new Map(),pieces=new Map();
 const groupFor=(s,color,create=true)=>{const r=slot(s),f=family(s,color);if(!r||!f||!validColor(color))return null;const b=brandOf(s),id=JSON.stringify([s.section,s.brand||'',key(b),key(f),key(color)]);let g=groups.get(id);if(!g&&create){g={id,brand:b,family:f,color,tops:[],bottoms:[],bundles:[],owned:new Map()};groups.set(id,g)}return g?{g,r}:null};
 for(const x of records){
  if(Number(x.mode)!==1||!selected.has(Number(x.person))||!(Number(x.qty)>0))continue;
  const s=by.get(String(x.style));if(!s||!Object.hasOwn(s.d||{},x.color))continue;
  const color=x.color,styleKey=JSON.stringify([String(s.i),key(color)]),p=Number(x.person);
  let piece=pieces.get(styleKey);
  if(!piece){piece={id:styleKey,s,color,brand:brandOf(s),title:s.t,owned:new Map()};pieces.set(styleKey,piece)}
  if(!piece.owned.has(p))piece.owned.set(p,[]);piece.owned.get(p).push(x);
  const v=groupFor(s,color);if(!v)continue;const {g,r}=v;
  if(!g.owned.has(p))g.owned.set(p,{top:new Map(),bottom:new Map(),set:new Map()});const m=g.owned.get(p)[r];
  if(!m.has(styleKey))m.set(styleKey,{s,color,records:[]});m.get(styleKey).records.push(x);
 }
 if(groups.size)for(const s of catalog){
  if(!slot(s))continue;
  for(const color of Object.keys(s.d||{})){const v=groupFor(s,color,false);if(!v)continue;const {g,r}=v;g[r==='top'?'tops':r==='bottom'?'bottoms':'bundles'].push({s,color,records:[]})}
 }
 const sets=[];
 const intersection=(arrays)=>arrays.length&&arrays[0].some(id=>arrays.every(a=>a.includes(id)));
 for(const g of groups.values()){
  if(!g.owned.size||(!(g.tops.length&&g.bottoms.length)&&!g.bundles.length))continue;
  const members=people.map(p=>{const o=g.owned.get(Number(p))||{top:new Map(),bottom:new Map(),set:new Map()};const top=[...o.top.values()],bottom=[...o.bottom.values()],bundle=[...o.set.values()];return {p:Number(p),top,bottom,bundle,complete:!!(bundle.length||(top.length&&bottom.length)),any:!!(top.length||bottom.length||bundle.length)}});
  const complete=members.filter(x=>x.complete).length,common=role=>intersection(members.map(m=>m[role].map(x=>String(x.s.i)))),exact=members.length>=2&&!!(common('bundle')||(common('top')&&common('bottom')));
  const status=exact?'exact':complete===members.length?'coordinated':complete?'missing':members.some(m=>m.top.length)&&members.some(m=>m.bottom.length)?'split':'partial';
  sets.push({...g,members,complete,status,exact});
 }
 const rank={exact:0,coordinated:1,missing:2,split:3,partial:4};
 sets.sort((a,b)=>rank[a.status]-rank[b.status]||b.complete-a.complete||a.brand.localeCompare(b.brand)||a.family.localeCompare(b.family)||a.color.localeCompare(b.color));
 const matching=[...pieces.values()].map(p=>({...p,count:p.owned.size,status:p.owned.size===people.length?'everyone':p.owned.size>1?'shared':'unique'})).sort((a,b)=>b.count-a.count||a.brand.localeCompare(b.brand)||a.title.localeCompare(b.title)||a.color.localeCompare(b.color));
 return {sets,pieces:matching};
}
const API={build,slot,family,brandOf,key};
if(typeof module==='object'&&module.exports){module.exports=API;return}
const escape=v=>E(v),label=(p)=>names[p]||'Wearer '+p;
let selected=null,previousPeople=[],mode='sets',brand='',status='all',query='',limit=24,host=null,model=null;
const badge={exact:'Exact matching set',coordinated:'Coordinated sets',missing:'One or more missing a set',split:'Pieces split between you',partial:'Incomplete set'};
function pic(s,color){const src=firstPhoto(s,color)||placeholder;return '<img loading="lazy" decoding="async" alt="'+escape(s.t+' · '+color)+'" src="'+escape(src)+'" onerror="this.onerror=null;this.src=placeholder">'}
function ownedSize(records){const sizes=new Map();for(const r of records)sizes.set(r.size,(sizes.get(r.size)||0)+Number(r.qty));return [...sizes].map(([s,n])=>escape(s||'Size not set')+(n>1?' × '+n:'')).join(' · ')}
function ownedCard(x){return '<div class="cf-garment"><div class="wh-preview">'+pic(x.s,x.color)+(root.WearHistory?.button(x.records)||"")+'</div><div><b>'+escape(x.s.t)+'</b><small>'+ownedSize(x.records)+'</small></div></div>'}
function missingCard(reference,kind){return '<div class="cf-garment cf-missing">'+(reference?pic(reference.s,reference.color):'<div class="cf-no-photo" aria-hidden="true">—</div>')+'<div><b>'+escape(reference?.s.t||kind)+'</b><small>Not owned · '+escape(kind)+'</small></div></div>'}
function reference(g,role){
 // Prefer a piece another selected wearer actually owns, then a catalog option.
 return g.members.flatMap(m=>m[role]).find(Boolean)||(role==='top'?g.tops:g.bottoms)[0];
}
function memberCard(g,m){
 const missingTop=!m.bundle.length&&!m.top.length,missingBottom=!m.bundle.length&&!m.bottom.length;
 if(m.bundle.length)return '<article class="cf-member"><header><b>'+escape(label(m.p))+'</b><span class="cf-state is-complete">Complete set</span></header>'+m.bundle.map(ownedCard).join('')+'</article>';
 let content;
 if(!g.tops.length||!g.bottoms.length){content=(m.top.map(ownedCard).join('')+m.bottom.map(ownedCard).join(''))||missingCard(g.bundles[0],'Set');}
 else content=(missingTop?missingCard(reference(g,'top'),'Top'):m.top.map(ownedCard).join(''))+(missingBottom?missingCard(reference(g,'bottom'),'Bottom'):m.bottom.map(ownedCard).join(''));
 return '<article class="cf-member"><header><b>'+escape(label(m.p))+'</b><span class="cf-state '+(m.complete?'is-complete':m.any?'is-partial':'')+'">'+(m.complete?'Complete set':m.any?'Missing a piece':'Not owned')+'</span></header>'+content+'</article>';
}
function setCard(g){return '<section class="cf-set"><div class="cf-set-head"><div><p class="cf-brand">'+escape(g.brand)+'</p><h2>'+escape(g.family)+' <span>· '+escape(g.color)+'</span></h2></div><span class="cf-badge '+(g.status==='exact'||g.status==='coordinated'?'is-complete':'')+'">'+badge[g.status]+' <small>· '+g.complete+'/'+g.members.length+' complete</small></span></div><div class="cf-members">'+g.members.map(m=>memberCard(g,m)).join('')+'</div></section>'}
function pieceCard(p){return '<section class="cf-piece"><div class="cf-piece-preview wh-preview">'+pic(p.s,p.color)+(root.WearHistory?.button([...p.owned.values()].flat())||"")+'</div><div class="cf-piece-copy"><p class="cf-brand">'+escape(p.brand)+'</p><h2>'+escape(p.title)+'</h2><p>'+escape(p.color)+' · '+p.count+'/'+selected.size+' wearers</p><div class="cf-piece-owners">'+[...selected].map(i=>'<div><b>'+escape(label(i))+'</b><small class="'+(p.owned.has(i)?'is-complete':'')+'">'+(p.owned.has(i)?ownedSize(p.owned.get(i)):'Not owned')+'</small></div>').join('')+'</div></div></section>'}
function availablePeople(){return names.map((n,i)=>i).filter(i=>i>0)}
function updateModel(){model=API.build(catalog13(),state.items,[...selected]);}
function countStatus(){return mode==='sets'?[['all','All sets'],['exact','Exact matches'],['complete','Everyone complete'],['incomplete','Missing pieces']]:[['all','All pieces'],['everyone','Everyone owns it'],['shared','Shared by some'],['unique','Only one owns it']]}
function filterRows(){
 const q=key(query),arr=mode==='sets'?model.sets:model.pieces;
 return arr.filter(x=>{
  if(brand&&x.brand!==brand)return false;
  if(status!=='all'){
   if(mode==='sets'){if(status==='exact'&&x.status!=='exact'||status==='complete'&&!['exact','coordinated'].includes(x.status)||status==='incomplete'&&['exact','coordinated'].includes(x.status))return false;}
   else if(status!==x.status)return false;
  }
  const hay=mode==='sets'?[x.family,x.color,x.brand,...x.members.flatMap(m=>[...m.top,...m.bottom,...m.bundle].map(v=>v.s.t))]:[x.title,x.color,x.brand];
  return !q||q.split(' ').every(term=>key(hay.join(' ')).includes(term));
 });
}
function updateResults(){
 if(!host)return;const out=host.querySelector('#cfResults'),counter=host.querySelector('#cfCount'),more=host.querySelector('#cfMore');
 if(selected.size<2){counter.textContent='';out.innerHTML='<div class="cf-empty"><b>Choose at least two wearers</b><p>'+ (previousPeople.length<2?'Add another wearer using People & access, then return here.':'Select the people you want to compare above.')+'</p></div>';more.hidden=true;return}
 const rows=filterRows();counter.textContent=rows.length+' '+(mode==='sets'?'sets':'pieces')+' · '+selected.size+' wearers';
 out.innerHTML=rows.length?rows.slice(0,limit).map(mode==='sets'?setCard:pieceCard).join(''):'<div class="cf-empty"><b>No '+(mode==='sets'?'sets':'pieces')+' match these filters</b><p>Try a different brand or clear your search. Only owned items are used.</p></div>';
 out.className=mode==='sets'?'cf-results':'cf-results cf-piece-grid';more.hidden=rows.length<=limit;
}
function render(){
 const arr=previousPeople;const brands=[...new Set((mode==='sets'?model.sets:model.pieces).map(x=>x.brand))].sort();if(brand&&!brands.includes(brand))brand='';
 const exact=model.sets.filter(x=>x.status==='exact').length,complete=model.sets.filter(x=>['exact','coordinated'].includes(x.status)).length,missing=model.sets.length-complete;
 host.innerHTML='<div class="cf-wrap"><header class="cf-heading"><div><h1>Compare Fits</h1><p>See which styles and colorways you can wear together — and what each person is missing.</p></div></header><div class="cf-control"><fieldset><legend>Compare wearers</legend><div class="cf-people">'+arr.map(i=>'<label class="cf-person"><input type="checkbox" value="'+i+'" data-cf-person '+(selected.has(i)?'checked':'')+'><span>'+escape(label(i))+'</span></label>').join('')+'</div></fieldset><div class="cf-modes" aria-label="Comparison type"><button data-cf-mode="sets" aria-pressed="'+(mode==='sets')+'">Matching sets</button><button data-cf-mode="pieces" aria-pressed="'+(mode==='pieces')+'">Individual pieces</button></div></div>'+(mode==='sets'&&selected.size>=2?'<div class="cf-summary"><div><strong>'+exact+'</strong><span>Exact matches</span></div><div><strong>'+complete+'</strong><span>Everyone complete</span></div><div><strong>'+missing+'</strong><span>Missing pieces</span></div></div>':'')+'<div class="cf-filter"><label class="cf-search"><span>Search</span><input id="cfQuery" type="search" value="'+escape(query)+'" placeholder="Style, collection or color"></label><label><span>Brand</span><select id="cfBrand"><option value="">All brands</option>'+brands.map(x=>'<option value="'+escape(x)+'" '+(brand===x?'selected':'')+'>'+escape(x)+'</option>').join('')+'</select></label><label><span>Show</span><select id="cfStatus">'+countStatus().map(([k,n])=>'<option value="'+k+'" '+(status===k?'selected':'')+'>'+n+'</option>').join('')+'</select></label></div><div class="cf-result-line"><span id="cfCount" role="status" aria-live="polite"></span><button data-cf-clear>Clear filters</button></div><div id="cfResults" class="cf-results"></div><button id="cfMore" class="cf-more" data-cf-more hidden>Show more</button>'+(mode==='sets'?'<p class="cf-note">Exact matches share the same style IDs and color. Coordinated sets share a catalog collection or matching design name and color; they may use different cuts. Missing previews are available catalog options, not claims that you own them.</p>':'')+'</div>';
 updateResults();
}
function mount(el){
 host=el;if(!host)return;const now=availablePeople();
 if(!selected)selected=new Set(now);else{for(const n of [...selected])if(!now.includes(n))selected.delete(n);for(const n of now)if(!previousPeople.includes(n))selected.add(n)}
 previousPeople=now;updateModel();render();
 // Only scoped controls are handled, so existing Studio and Heritage navigation remain intact.
 host.onchange=e=>{const t=e.target;if(t.hasAttribute('data-cf-person')){const p=Number(t.value);if(t.checked)selected.add(p);else selected.delete(p);limit=24;updateModel();render()}else if(t.id==='cfBrand'){brand=t.value;limit=24;updateResults()}else if(t.id==='cfStatus'){status=t.value;limit=24;updateResults()}};
 host.oninput=e=>{if(e.target.id==='cfQuery'){query=e.target.value;limit=24;updateResults()}};
 host.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-cf-mode')){mode=b.dataset.cfMode;brand='';status='all';limit=24;render()}else if(b.hasAttribute('data-cf-clear')){brand='';status='all';query='';limit=24;render()}else if(b.hasAttribute('data-cf-more')){limit+=24;updateResults()}};
}
root.CompareFits={...API,mount};
})(typeof globalThis==='undefined'?this:globalThis);
