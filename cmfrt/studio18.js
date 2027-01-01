// Studio: image-first wardrobe presentation. Uses v17's catalog, detail editor, fit and access engine.
(function(){
'use strict';
const T=window.ClosetThemes;
const nav=[['home','Home','home'],['wardrobe','Wardrobe','shirt'],['discover','Discover','compass'],['wishlist','Wishlist','heart'],['sizing','My fit','ruler'],['compare','Compare Fits','layers'],['gifts','Gift guide','bag'],['edits','My edits','layers'],['settings','Settings','settings']];
const paths={home:'M3 10 12 3l9 7v10H5V10M9 20v-6h6v6',shirt:'M8 4 3 7l3 5 3-2v10h6V10l3 2 3-5-5-3c-1 2-3 3-4 3S9 6 8 4Z',compass:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4 6-2 6-6 2 2-6 6-2Z',heart:'M12 20 4 12C-2 5 7 1 12 7c5-6 14-2 8 5Z',ruler:'M3 16 16 3l5 5L8 21ZM8 11l3 3m1-7 3 3',layers:'m12 3 10 5-10 5L2 8Zm-9 9 9 5 9-5m-18 4 9 5 9-5',settings:'M4 7h16M4 17h16M8 4v6m8 4v6',search:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 6 6',plus:'M12 4v16M4 12h16',arrow:'M5 12h14m-6-6 6 6-6 6',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',check:'m5 12 4 4 10-10',user:'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21v-3c0-6 16-6 16 0v3',camera:'M3 6h4l2-3h6l2 3h4v15H3Zm9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',filter:'M3 6h18M6 12h12M9 18h6',close:'m6 6 12 12M18 6 6 18',star:'m12 2 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z',bag:'M5 8h14l2 13H3ZM8 8V6a4 4 0 1 1 8 0v2',calendar:'M4 6h16v15H4Zm4-4v8m8-8v8M4 12h16'};
const icon=(name,cls='')=>'<svg class="oc-icon '+cls+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[name]||paths.arrow)+'"/></svg>';
const esc=v=>E(v), attr=v=>E(v), prefs=()=>T.get();
const count=(arr)=>arr.reduce((a,x)=>a+(Number(x.qty)||0),0);
const unique=arr=>[...new Set(arr)];
const pretty=s=>String(s||'');
const styleKey=s=>String(s.i);
let page='home',filter={},lastHash=null,shown=32,settingsTab='appearance',detailState=null,cardCache=new Map(),currentCards=[],queryTimer=0,initialFit=null;
const colorMemory=new Map();
const defaults=()=>({q:'',brand:prefs().defaultBrand||'',cat:prefs().defaultCategory||'',section:'',release:'',sort:prefs().sort,archive:'current',smart:'all',collection:'',outfit:''});
function parse(){
 const [raw='',search='']=location.hash.slice(1).split('?'),[path,b]=raw.split('/'),q=new URLSearchParams(search);let next=path||'home';
 filter=defaults();
 if(['comfrt','streetwear','vs'].includes(path)){const mode=q.get('view');next=mode==='owned'?'wardrobe':mode==='wishlist'?'wishlist':'discover';filter.section=path;filter.brand='';filter.cat='';if(path==='streetwear'&&b)filter.brand=knownBrands13(state.extra).find(x=>x.id===b)?.title||'';}
 else if(nav.some(x=>x[0]===path)){if(q.get('all')==='1'){filter.brand='';filter.cat='';}filter.section=['comfrt','streetwear','vs'].includes(q.get('section'))?q.get('section'):'';if(q.has('brand'))filter.brand=q.get('brand');if(q.has('category'))filter.cat=q.get('category');if(q.has('q'))filter.q=q.get('q');if(q.has('release'))filter.release=q.get('release');if(q.has('smart'))filter.smart=q.get('smart');if(q.has('collection'))filter.collection=q.get('collection');if(q.has('outfit'))filter.outfit=q.get('outfit');}
 else next='home';
 page=next;lastHash=location.hash;shown=32;if(page==='gifts'){const recipient=Number(q.get('person'));if(Number.isInteger(recipient)&&recipient>0&&recipient<names.length)giftPerson=recipient;}
 // Keep core routing context intact for native intake and fit helpers.
 section=page==='sizing'?'sizing':filter.section||'home';brand=section==='streetwear'?knownBrands13(state.extra).find(x=>x.title===filter.brand)?.id||'':'';
 view=page==='wardrobe'?1:page==='wishlist'?2:0;archiveOnly=false;includeOld=filter.archive!=='current';
 if($('modal')?.open)$('modal').close();
 if(page==='sizing'&&who)fitPerson=who;
 if(page==='sizing'&&initialFit){const v=initialFit;fitFilter=v;fitLimit=12;initialFit=null;}
}
function go(route,params={}){const query=new URLSearchParams(params).toString(),h='#'+route+(query?'?'+query:'');if(location.hash===h){parse();draw();}else location.hash=h}
function href(route,params={}){const q=new URLSearchParams(params).toString();return '#'+route+(q?'?'+q:'')}
function button(label,action,kind='secondary',ic=''){return '<button type="button" class="oc-btn oc-'+kind+'" data-oc="'+attr(action)+'">'+(ic?icon(ic):'')+esc(label)+'</button>'}
function link(label,route,params={},kind='text'){return '<a class="oc-link oc-'+kind+'" href="'+attr(href(route,params))+'">'+esc(label)+(kind==='text'?icon('arrow'):'')+'</a>'}
function currentCatalog(){return catalog13()}
function scopeItems(){return state.items.filter(x=>!who||x.person===who)}
function brandOf(s){return s.section==='comfrt'?'Comfrt':s.section==='vs'?'Victoria’s Secret':s.collection||s.line||'Streetwear'}
function ownFor(s,mode=1){return scopeItems().filter(x=>x.style===s.i&&x.mode===mode)}
function photoSrc(s,c){return firstPhoto(s,c)||placeholder}
function photoTag(s,c,cls='',lazy=true){return '<img class="'+cls+'" '+(lazy?'loading="lazy" decoding="async"':'fetchpriority="high"')+' alt="'+attr(s.t+' · '+c)+'" src="'+attr(photoSrc(s,c))+'" onerror="this.onerror=null;this.src=placeholder">'}
function personName(i){return names[i]||'Wearer'}
function isFavorite(s){return prefs().favorites.includes(styleKey(s))}
function groupCards(styles,mode=0){
 const itemList=scopeItems();const by=new Map();
 for(const x of itemList){if(!by.has(x.style))by.set(x.style,[]);by.get(x.style).push(x)}
 let items=styles.map(s=>{
  const list=by.get(s.i)||[],stack=mode?list.filter(x=>x.mode===mode&&Object.hasOwn(s.d,x.color)):[],allColors=Object.keys(s.d);
  let colors=mode?unique(stack.map(x=>x.color)):allColors.filter(c=>filter.archive==='all'||(filter.archive==='archive'?old(s,c):!old(s,c)));
  if(!colors.length)return null;
  const memory=colorMemory.get(styleKey(s)+'|'+mode);const c=colors.includes(memory)?memory:colors.includes(chosen[s.i])?chosen[s.i]:colors[0];
  return {s,c,colors,stack,list,mode};
 }).filter(Boolean);
 if(mode)items.sort((a,b)=>itemList.findIndex(x=>x.style===a.s.i&&x.mode===mode)-itemList.findIndex(x=>x.style===b.s.i&&x.mode===mode));
 return items;
}
function cardsFor(mode=0){
 const all=currentCatalog(),terms=pretty(filter.q).toLowerCase().trim().split(/\s+/).filter(Boolean),selected=filter.collection?prefs().collections.find(x=>x.id===filter.collection):filter.outfit?prefs().outfits.find(x=>x.id===filter.outfit):null;
 let set=groupCards(all,mode).filter(a=>{
  const s=a.s;if(filter.section&&s.section!==filter.section)return false;if(filter.brand&&brandOf(s)!==filter.brand)return false;if(filter.cat&&s.cat!==filter.cat)return false;if(filter.release&&s.line!==filter.release)return false;
  if(selected){a.stack=a.stack.filter(x=>selected.items.includes(x.id));if(!a.stack.length)return false;a.colors=unique(a.stack.map(x=>x.color));if(!a.colors.includes(a.c))a.c=a.colors[0];}
  if(filter.smart==='favorites'&&!isFavorite(s))return false;
  if(filter.smart==='never'&&!a.stack.some(x=>!prefs().wearLog[x.id]?.length))return false;
  if(filter.smart==='worn'&&!a.stack.some(x=>prefs().wearLog[x.id]?.length))return false;
  if(filter.smart==='multiple'&&count(a.stack)<2)return false;
  return terms.every(t=>[s.t,s.number,s.cat,s.line,brandOf(s),...a.colors,...a.list.map(x=>[x.note,x.size,personName(x.person)].join(' ')),...a.colors.map(c=>s.d[c]?.[4])].join(' ').toLowerCase().includes(t));
 });
 if(terms.length)for(const a of set){const match=a.colors.find(c=>terms.some(t=>c.toLowerCase().includes(t)));if(match)a.c=match}
 if(filter.sort==='name')set.sort((a,b)=>a.s.t.localeCompare(b.s.t));else if(filter.sort==='name-desc')set.sort((a,b)=>b.s.t.localeCompare(a.s.t));else if(filter.sort==='category')set.sort((a,b)=>a.s.cat.localeCompare(b.s.cat)||a.s.t.localeCompare(b.s.t));else if(filter.sort==='quantity')set.sort((a,b)=>count(b.stack)-count(a.stack)||a.s.t.localeCompare(b.s.t));
 return set;
}
function card(a){
 const {s,c,colors,stack,list,mode}=a,key=styleKey(s),id='occard-'+cardCache.size;cardCache.set(id,a);
 const owned=list.filter(x=>x.mode===1),sizes=unique((mode?stack:owned).map(x=>String(x.size||'')).filter(Boolean)),owners=unique((mode?stack:owned).map(x=>personName(x.person)));
 const total=count(mode?stack:owned),shadeCount=colors.length;
 const status=old(s,c)?(s.section==='vs'?'Archive':'Discontinued'):lostHillsSource(s,c)?.kind==='reference'?'Unverified reference':'';
 return '<article class="oc-product" data-card="'+id+'"><div class="oc-picture"><button class="oc-image-button" data-oc="detail:'+id+'" aria-label="View '+attr(s.t)+'">'+photoTag(s,c)+'</button><button class="oc-favorite '+(isFavorite(s)?'is-favorite':'')+'" data-oc="favorite:'+id+'" aria-label="'+(isFavorite(s)?'Remove favorite':'Add favorite')+'" aria-pressed="'+isFavorite(s)+'">'+icon('heart')+'</button>'+(total?'<span class="oc-owned-chip">'+icon(mode===2?'heart':'check')+' '+total+' '+(mode===2?'wanted':'owned')+'</span>':'')+(shadeCount>1?'<div class="oc-color-nav"><button data-oc="shade-prev:'+id+'" aria-label="Previous color">'+icon('left')+'</button><span>'+shadeCount+' colors</span><button data-oc="shade-next:'+id+'" aria-label="Next color">'+icon('right')+'</button></div>':'')+'<button class="oc-quick" data-oc="quick:'+id+'" aria-label="'+(mode?'Open item':'Add item')+'">'+icon(mode?'arrow':'plus')+'</button></div><div class="oc-card-text"><div class="oc-product-brand">'+esc(brandOf(s))+'</div><button class="oc-product-title" data-oc="detail:'+id+'">'+esc(s.t)+'</button><div class="oc-product-color">'+esc(c)+(shadeCount>1?' <span>· '+shadeCount+' colors</span>':'')+'</div>'+(sizes.length?'<div class="oc-product-meta"><span>'+esc(sizes.join(' / '))+'</span>'+(owners.length?'<span>'+esc(owners.join(', '))+'</span>':'')+'</div>':'')+(status?'<div class="oc-product-status">'+esc(status)+'</div>':'')+'</div></article>';
}
function grid(cards){return '<div class="oc-product-grid">'+cards.map(card).join('')+'</div>'}
function empty(title,body,cta=true){return '<div class="oc-empty">'+icon('bag')+'<h2>'+esc(title)+'</h2><p>'+esc(body)+'</p>'+(cta?link('Explore the catalog','discover',{all:1},'primary'):'')+'</div>'}
function navMarkup(){const p=prefs(),wc=count(scopeItems().filter(x=>x.mode===2));return nav.map(([k,t,ic])=>'<a class="oc-nav-link '+(page===k?'active':'')+'" href="'+href(k)+'" '+(page===k?'aria-current="page"':'')+'>'+icon(ic)+'<span>'+t+'</span>'+(k==='wishlist'&&p.wishlistCount&&wc?'<small>'+wc+'</small>':'')+'</a>').join('')}
function avatar(){const p=prefs(),name=p.displayName||T.accountName||'Closet';return p.avatar?'<img alt="" class="oc-avatar" src="'+attr(p.avatar)+'">':'<span class="oc-avatar" aria-hidden="true">'+esc(name.split(/\s+/).slice(0,2).map(w=>w[0]?.toUpperCase()||'').join('')||'C')+'</span>'}
function shell(){
 const root=$('ocStudio18');root.hidden=false;
 root.innerHTML='<header class="oc-top"><div class="oc-top-inner"><a class="oc-wordmark" href="#home" aria-label="Our Closet home">Closet<span>.</span></a><nav aria-label="Main navigation" class="oc-desktop-nav">'+navMarkup()+'</nav><div class="oc-top-actions"><button class="oc-icon-btn oc-search-shortcut" data-oc="search" aria-label="Search all styles">'+icon('search')+'</button><label class="oc-wearer" aria-label="Filter wearer"><select id="ocWearer">'+names.map((n,i)=>'<option value="'+i+'" '+(who===i?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label><button class="oc-add-top" data-oc="add">'+icon('plus')+'<span>Add piece</span></button><button class="oc-profile-btn" data-oc="settings" aria-label="Personal settings">'+avatar()+'</button></div></div></header><div class="oc-mobile-links"><a href="#sizing">My fit</a><a href="#compare" '+(page==='compare'?'aria-current="page"':'')+'>Compare Fits</a><a href="#gifts">Gift guide</a><a href="#edits">My edits</a><button data-oc="people">People</button></div><main class="oc-shell" id="ocView18"></main><nav class="oc-mobile-nav" aria-label="Mobile navigation">'+nav.filter(([k])=>['home','wardrobe','discover','wishlist','settings'].includes(k)).map(([k,t,ic])=>'<a href="'+href(k)+'" '+(page===k?'aria-current="page"':'')+'>'+icon(ic)+'<span>'+t+'</span></a>').join('')+'</nav>';
 root.onclick=handle;root.onchange=change;root.oninput=input;
}
function pageTitle(title,sub,extra=''){return '<div class="oc-page-heading"><div><h1>'+esc(title)+'</h1>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>'+extra+'</div>'}
function sectionHead(title,route,params={},label='View all'){return '<div class="oc-section-head"><h2>'+esc(title)+'</h2>'+(route?link(label,route,params):'')+'</div>'}
function home(){
 const all=currentCatalog(),owned=groupCards(all,1),wanted=groupCards(all,2),fav=owned.filter(a=>isFavorite(a.s)),p=prefs(),name=who?names[who]:p.displayName||T.accountName||'Your';
 const actual=owned.slice(0,3),total=count(scopeItems().filter(x=>x.mode===1)),w=count(scopeItems().filter(x=>x.mode===2));
 const hero='<section class="oc-hero"><div class="oc-hero-copy"><p class="oc-kicker">Your wardrobe</p><h1>'+esc(name==='Everyone'||name==='Your'?'Your closet, curated.':name+'’s closet.')+'</h1><p>'+total+' pieces in your collection'+(w?' · '+w+' on your wishlist':'')+'</p><div class="oc-hero-actions">'+link('Browse wardrobe','wardrobe',{all:1},'primary')+button('Add piece','add','secondary','plus')+'</div></div><div class="oc-hero-images '+(!actual.length?'oc-hero-empty':'')+'">'+(actual.length?actual.map(a=>'<div>'+photoTag(a.s,a.c,'',false)+'</div>').join(''):'<div class="oc-empty-art">'+icon('shirt')+'<span>Start with a piece you love.</span></div>')+'</div></section>';
 const bs=unique(owned.map(x=>brandOf(x.s)));const brandTiles=bs.map(b=>{const a=owned.find(x=>brandOf(x.s)===b),n=count(owned.filter(x=>brandOf(x.s)===b).flatMap(x=>x.stack));return '<a class="oc-brand-tile" href="'+attr(href('wardrobe',{brand:b,all:1}))+'"><div>'+photoTag(a.s,a.c)+'</div><span><b>'+esc(b)+'</b><small>'+n+' pieces</small></span>'+icon('arrow')+'</a>'}).join('');
 let sections='';
 for(const k of p.homeSections){
  if(k==='recent')sections+='<section>'+sectionHead('Recently added','wardrobe',{all:1})+(owned.length?grid(owned.slice(0,8)):empty('Make it yours','Add the pieces you already own.'))+'</section>';
  if(k==='brands')sections+='<section>'+sectionHead('Your brands','wardrobe',{all:1})+(brandTiles?'<div class="oc-brand-grid">'+brandTiles+'</div>':'<p class="oc-muted">Brands appear here as you add clothes.</p>')+'</section>';
  if(k==='favorites')sections+='<section>'+sectionHead('Favorites','wardrobe',{smart:'favorites',all:1})+(fav.length?grid(fav.slice(0,4)):'<p class="oc-muted">Tap the heart on a piece to save it to your favorites.</p>')+'</section>';
  if(k==='wishlist')sections+='<section>'+sectionHead('On your wishlist','wishlist',{all:1})+(wanted.length?grid(wanted.slice(0,4)):'<p class="oc-muted">Save something from Discover to start a wishlist.</p>')+'</section>';
  if(k==='edits')sections+='<section class="oc-edits-promo"><div><h2>Build your personal edits.</h2><p>Organize pieces into collections and plan outfits using the clothes you own.</p></div>'+link('My edits','edits',{},'primary')+'</section>';
 }
 return hero+'<div class="oc-home-sections">'+sections+'</div>';
}
function selects(label,name,values,value){return '<label class="oc-select"><span>'+esc(label)+'</span><select data-filter="'+name+'">'+values.map(([v,t])=>'<option value="'+attr(v)+'" '+(value===v?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'}
function collectionPage(){
 const mode=page==='wardrobe'?1:page==='wishlist'?2:0,all=currentCatalog(),allb=unique(all.map(brandOf)).sort(),cats=unique(all.filter(s=>!filter.brand||brandOf(s)===filter.brand).map(s=>s.cat)).sort(),releases=unique(all.filter(s=>(!filter.brand||brandOf(s)===filter.brand)&&s.line&&s.line!==brandOf(s)).map(s=>s.line)).sort(),cards=cardsFor(mode);currentCards=cards;
 const title=page==='wardrobe'?'My wardrobe':page==='wishlist'?'Wishlist':'Discover';
 const sub=page==='discover'?'Explore every brand, release and colorway.':page==='wishlist'?'The pieces you have your eye on.':'Everything you own, in one place.';
 const cset=unique(cards.map(x=>x.s.cat));const ctags=['All categories',...unique(all.filter(s=>(!filter.brand||brandOf(s)===filter.brand)&&(!mode||scopeItems().some(x=>x.style===s.i&&x.mode===mode))).map(s=>s.cat)).slice(0,12)];
 const chips='<div class="oc-chips" aria-label="Categories">'+ctags.map(c=>'<button class="'+((filter.cat===c||!filter.cat&&c==='All categories')?'selected':'')+'" data-oc="category:'+attr(c==='All categories'?'':c)+'">'+esc(c)+'</button>').join('')+'</div>';
 return pageTitle(title,sub,'<div class="lc-actions">'+(page==='discover'?button('Living catalog','living','secondary','compass'):'')+button(mode===2?'Add wanted piece':'Add piece','add','primary','plus')+'</div>')+(page==='discover'?'<div class="oc-discover-brands">'+[['','All brands'],...allb.map(x=>[x,x])].map(([v,t])=>'<button data-oc="brand:'+attr(v)+'" class="'+(filter.brand===v?'selected':'')+'">'+esc(t)+'</button>').join('')+'</div>':'')+
 '<div class="oc-filter-area"><div class="oc-search-box">'+icon('search')+'<input id="ocQuery" value="'+attr(filter.q)+'" placeholder="Search styles, colors, sizes, notes…" aria-label="Search collection" autocomplete="off"></div><details class="oc-filters" '+(filter.brand||filter.cat||filter.release||filter.smart!=='all'||filter.archive!=='current'?'open':'')+'><summary>'+icon('filter')+' Filters</summary><div class="oc-filter-row">'+selects('Brand','brand',[['','All brands'],...allb.map(x=>[x,x])],filter.brand)+selects('Category','cat',[['','All categories'],...cats.map(x=>[x,x])],filter.cat)+(releases.length?selects('Release / line','release',[['','All releases'],...releases.map(x=>[x,x])],filter.release):'')+selects('Sort','sort',[['recent','Recently added'],['name','Name A–Z'],['name-desc','Name Z–A'],['category','Category'],['quantity','Most owned']],filter.sort)+(mode?selects('Smart collection','smart',[['all','All pieces'],['favorites','Favorites'],['never','Never logged'],['worn','Worn before'],['multiple','Multiple pieces']],filter.smart):selects('Availability','archive',[['current','Current / unknown'],['all','Include archives'],['archive','Archive only']],filter.archive))+button('Reset filters','clear','secondary')+'</div></details></div>'+chips+
 '<div class="oc-result-line"><span id="ocResultCount">'+cards.length+' '+(cards.length===1?'style':'styles')+(mode?' · '+count(cards.flatMap(a=>a.stack))+' pieces':'')+'</span><div class="oc-result-actions">'+(filter.collection||filter.outfit?button('Clear edit','clear','secondary'):'')+button(prefs().density==='compact'?'Spacious grid':'Compact grid','density','ghost','layers')+'</div></div><div id="ocResults">'+(cards.length?grid(cards.slice(0,shown)):empty('No matching pieces','Try another search or clear the filters.',false))+'</div><div id="ocMore">'+(cards.length>shown?button('Show more · '+(cards.length-shown)+' remaining','more','secondary'):'')+'</div>';
}
function refreshResults(){
 cardCache.clear();const mode=page==='wardrobe'?1:page==='wishlist'?2:0,cards=cardsFor(mode);currentCards=cards;
 $('ocResultCount').textContent=cards.length+' '+(cards.length===1?'style':'styles')+(mode?' · '+count(cards.flatMap(a=>a.stack))+' pieces':'');$('ocResults').innerHTML=cards.length?grid(cards.slice(0,shown)):empty('No matching pieces','Try another search or clear the filters.',false);$('ocMore').innerHTML=cards.length>shown?button('Show more · '+(cards.length-shown)+' remaining','more','secondary'):'';
}
function settings(){
 const p=prefs(),tabs=[['appearance','Appearance'],['profile','Profile'],['wardrobe','Wardrobe'],['fit','My fit'],['access','Closet & privacy'],['notifications','Notifications'],['backup','Data & account']];
 const settingSelect=(name,label,values)=>'<label class="oc-setting-field"><span>'+esc(label)+'</span><select data-pref="'+name+'">'+values.map(([v,t])=>'<option value="'+attr(v)+'" '+(String(p[name])===String(v)?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';
 const settingCheck=(name,label,desc)=>'<label class="oc-toggle-row"><span><b>'+esc(label)+'</b><small>'+esc(desc)+'</small></span><input type="checkbox" data-pref="'+name+'" '+(p[name]?'checked':'')+'></label>';
 const intro=(t,d)=>'<div class="oc-setting-head"><h2>'+esc(t)+'</h2><p>'+esc(d)+'</p></div>';
 let body='';
 if(settingsTab==='appearance'){
  body=intro('Make it yours','Choose a theme and personal visual preferences. These settings do not change the other members’ closets.')+'<div class="oc-theme-grid">'+[['studio','Studio','Editorial · clean · image-first'],['heritage','Heritage','Original closet interface']].map(([k,n,d])=>'<button class="oc-theme-choice '+(p.theme===k?'chosen':'')+'" data-oc="theme:'+k+'"><span class="oc-theme-preview '+k+'"><span></span><i></i><i></i><i></i></span><b>'+n+'</b><small>'+d+'</small><span>'+ (p.theme===k?'Selected':'Use theme')+' '+icon(p.theme===k?'check':'arrow')+'</span></button>').join('')+'</div><div class="oc-setting-grid">'+settingSelect('appearance','Appearance',[['system','Match device'],['light','Light'],['dark','Dark']])+settingSelect('density','Product grid density',[['roomy','Spacious'],['balanced','Balanced'],['compact','Compact']])+'<label class="oc-setting-field"><span>Accent color</span><div class="oc-color-options">'+['#53614c','#72534a','#3b586d','#9b6c81','#4c4c4c'].map(c=>'<button class="oc-swatch '+(p.accent===c?'chosen':'')+'" data-oc="accent:'+c+'" style="--swatch:'+c+'" aria-label="Use accent '+c+'"></button>').join('')+'<input type="color" data-pref="accent" value="'+attr(p.accent)+'" aria-label="Custom accent"></div></label></div>';
 }else if(settingsTab==='profile'){
  body=intro('Your profile','Your display name and avatar are private presentation preferences. Wearer names and account login are unchanged.')+'<div class="oc-profile-preview">'+avatar()+'<div><b>'+esc(p.displayName||T.accountName||'My profile')+'</b><small>Personal appearance</small></div></div><label class="oc-setting-field"><span>Display name</span><input id="ocDisplayName" maxlength="50" value="'+attr(p.displayName)+'" placeholder="Your name"></label>'+button('Save name','save-name','primary')+'<label class="oc-setting-field"><span>Avatar image</span><input id="ocAvatarFile" type="file" accept="image/png,image/jpeg,image/webp"><small>Resized to a small private thumbnail.</small></label>'+button('Remove avatar','remove-avatar','secondary');
 }else if(settingsTab==='wardrobe'){
  const all=currentCatalog();body=intro('Wardrobe defaults','Customize what you see first and how you browse.')+'<div class="oc-setting-grid">'+settingSelect('landing','Opening page',nav.filter(x=>!['settings','gifts'].includes(x[0])).map(x=>[x[0],x[1]]))+settingSelect('wearer','Default wearer',names.map((n,i)=>[i,n]))+settingSelect('sort','Default sort',[['recent','Recently added'],['name','Name A–Z'],['name-desc','Name Z–A'],['category','Category'],['quantity','Most owned']])+settingSelect('defaultBrand','Default brand',[['','All brands'],...unique(all.map(brandOf)).sort().map(x=>[x,x])])+settingSelect('defaultCategory','Default category',[['','All categories'],...unique(all.map(x=>x.cat)).sort().map(x=>[x,x])])+settingSelect('closetStart','Default closet opening',[['assigned','My assigned closet'],['invitations','Open shared invitations']])+'</div><h3>Home sections</h3>'+[['recent','Recently added'],['brands','Your brands'],['favorites','Favorites'],['wishlist','Wishlist'],['edits','Collections & outfits']].map(([k,t])=>'<label class="oc-toggle-row"><span>'+t+'</span><input type="checkbox" data-home-section="'+k+'" '+(p.homeSections.includes(k)?'checked':'')+'></label>').join('');
 }else if(settingsTab==='fit'){
  body=intro('Personal fit','Use your saved sizing profile, reference brands and garment feedback. Your existing fit records are preserved.')+link('Open My fit','sizing',{},'primary')+'<label class="oc-setting-field"><span>Personal fit notes</span><textarea id="ocFitNotes" maxlength="300" rows="4" placeholder="Preferred silhouette or fit quirks">'+esc(p.fitNotes)+'</textarea></label>'+button('Save fit notes','save-fit-notes','primary');
 }else if(settingsTab==='access'){
  body=intro('Closet & privacy','Manage sharing using the existing member permissions. Personal preferences and edits are not shared with closet guests.')+button('Manage people & invitations','people','primary','user')+'<div class="oc-info"><b>'+ (personal?'Personal closet':'Shared closet')+'</b><p>Access and permissions are enforced by your existing Supabase account. Other members cannot change your private Studio preferences.</p></div>';
 }else if(settingsTab==='notifications'){
  body=intro('In-app alerts','Choose which helpful indicators appear while using Closet. Push and email notifications are not enabled.')+settingCheck('duplicateAlerts','Duplicate warning','Ask before adding an identical size, color and wearer.')+settingCheck('wishlistCount','Wishlist badge','Show the number of wanted pieces in navigation.')+settingCheck('syncIndicator','Private preference sync status','Show the status of your preference sync in the footer.');
 }else{
  body=intro('Data & account','Back up your closet and personal preferences independently.')+button('Export / restore closet backup','backup','primary','bag')+button('Export personal preferences','export-prefs','secondary')+'<label class="oc-setting-field"><span>Restore personal preferences</span><input type="file" id="ocPrefsFile" accept=".json,application/json"></label><div class="oc-info"><b>Personal preference sync</b><p id="ocPrefStatus">'+esc(T.status)+'</p>'+button('Retry sync','retry','secondary')+'<p>Without the optional SQL migration, preferences remain saved on this device under your signed-in account.</p></div>'+button('Sign out','signout','secondary');
 }
 return pageTitle('Settings','Personalize your Closet experience.')+'<div class="oc-settings-layout"><nav class="oc-settings-nav" aria-label="Settings sections">'+tabs.map(([k,t])=>'<button class="'+(settingsTab===k?'selected':'')+'" data-oc="settings-tab:'+k+'">'+esc(t)+icon('right')+'</button>').join('')+'</nav><section class="oc-settings-panel">'+body+'</section></div>';
}
function edits(){
 const p=prefs(),all=currentCatalog(),by=new Map(all.map(s=>[s.i,s])),items=scopeItems().filter(x=>x.mode===1);
 function tile(g,type){const records=items.filter(x=>g.items.includes(x.id)&&by.has(x.style));return '<article class="oc-edit-tile"><div class="oc-edit-photo">'+(records.length?records.slice(0,3).map(x=>photoTag(by.get(x.style),x.color)).join(''):'<span>'+icon('layers')+'</span>')+'</div><div><h3>'+esc(g.name)+'</h3><small>'+records.length+' pieces</small></div><div class="oc-edit-actions">'+link('Open','wardrobe',{[type]:g.id,all:1})+button('Edit','edit-'+type+':'+g.id,'ghost')+button('Delete','delete-'+type+':'+g.id,'ghost')+'</div></article>'}
 const recent=items.flatMap(x=>(p.wearLog[x.id]||[]).map(day=>({x,day,s:by.get(x.style)}))).filter(a=>a.s).sort((a,b)=>b.day.localeCompare(a.day)).slice(0,12);
 const insight='<section class="oc-edits-section"><div class="oc-section-head"><h2>Wardrobe insights</h2></div><div class="oc-insights">'+[['Pieces',count(items)],['Styles',unique(items.map(x=>x.style)).length],['Brands',unique(items.map(x=>by.get(x.style)).filter(Boolean).map(brandOf)).length],['Wear logs',items.reduce((a,x)=>a+(p.wearLog[x.id]?.length||0),0)]].map(([k,v])=>'<div><strong>'+v+'</strong><span>'+k+'</span></div>').join('')+'</div></section>';
 return pageTitle('My edits','Your collections, outfit plans and wear history.')+insight+'<section class="oc-edits-section"><div class="oc-section-head"><h2>Collections</h2>'+button('New collection','new-collection','primary','plus')+'</div><div class="oc-edits-grid">'+(p.collections.length?p.collections.map(g=>tile(g,'collection')).join(''):'<p class="oc-muted">Group your wardrobe by occasion, season or personal style.</p>')+'</div></section><section class="oc-edits-section"><div class="oc-section-head"><h2>Outfits</h2>'+button('New outfit','new-outfit','primary','plus')+'</div><div class="oc-edits-grid">'+(p.outfits.length?p.outfits.map(g=>tile(g,'outfit')).join(''):'<p class="oc-muted">Choose pieces you already own to save a look.</p>')+'</div></section><section class="oc-edits-section"><div class="oc-section-head"><h2>Wear history</h2>'+link('Log a piece','wardrobe',{all:1})+'</div>'+(recent.length?'<div class="oc-wear-list">'+recent.map(({x,day,s})=>'<div>'+photoTag(s,x.color)+'<span><b>'+esc(s.t)+'</b><small>'+esc(x.color)+' · '+esc(day)+'</small></span>'+button('Remove log','unwear:'+x.id+':'+day,'ghost')+'</div>').join('')+'</div>':'<p class="oc-muted">Open an owned piece and mark it as worn to start your history.</p>')+'</section>';
}
function groupEditor(type,id){
 const key=type==='collection'?'collections':'outfits',g=prefs()[key].find(x=>x.id===id),all=currentCatalog(),by=new Map(all.map(s=>[s.i,s])),items=state.items.filter(x=>x.mode===1&&by.has(x.style)),selected=new Set(g?.items||[]);show('<div class="oc-edit-modal"><h2>'+ (g?'Edit ':'New ')+type+'</h2><form id="ocGroupForm"><label>Name<input id="ocGroupName" required maxlength="60" value="'+attr(g?.name||'')+'"></label><label>Find owned pieces<input type="search" id="ocGroupSearch" placeholder="Search wardrobe"></label><div class="oc-picker-list">'+items.map(x=>{const s=by.get(x.style);return '<label class="oc-picker-row" data-match="'+attr((s.t+' '+x.color+' '+x.size+' '+personName(x.person)).toLowerCase())+'">'+photoTag(s,x.color)+'<span><b>'+esc(s.t)+'</b><small>'+esc([x.color,x.size,personName(x.person)].join(' · '))+'</small></span><input type="checkbox" value="'+attr(x.id)+'" '+(selected.has(x.id)?'checked':'')+'></label>'}).join('')+'</div><button class="dark">Save '+type+'</button></form></div>');
 $('ocGroupSearch').oninput=e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('.oc-picker-row').forEach(el=>el.hidden=!el.dataset.match.includes(q))};
 $('ocGroupForm').onsubmit=e=>{e.preventDefault();const name=$('ocGroupName').value.trim();if(!name)return;const saved={id:g?.id||uid(),name,items:[...document.querySelectorAll('.oc-picker-row input:checked')].map(x=>x.value)};T.update({[key]:[...prefs()[key].filter(x=>x.id!==saved.id),saved]});$('modal').close()};
}
// Read-only gift guide: uses only profiles already available in the current authorized closet.
let giftPerson=0,giftBrand='',giftCategory='',giftQuery='',giftLimit=30;
function giftRows(p,profile){
 const refs=[
 ['Comfrt','Oversized hoodie',smartComfrtRows(0),'top',fitChartUrls[0]],['Comfrt','Relaxed top',smartComfrtRows(6),'top',fitChartUrls[6]],['Comfrt','Oversized jogger',smartComfrtRows(1),'bottom',fitChartUrls[1]],['Comfrt','Relaxed bottom',smartComfrtRows(5),'bottom',fitChartUrls[5]],
 ['Nike','Men’s tops',smartNike('Men’s US'),'top',smartSources.nikeMT],['Nike','Women’s tops',smartNike('Women’s US'),'top',smartSources.nikeWT],['Nike','Women’s plus tops',smartNike('Women’s US plus'),'top',smartSources.nikePlusTop],['Nike','Men’s bottoms',smartNike('Men’s US'),'bottom',smartSources.nikeMB],['Nike','Women’s bottoms',smartNike('Women’s US'),'bottom',smartSources.nikeWB],['Nike','Women’s plus bottoms',smartNike('Women’s US plus'),'bottom',smartSources.nikeWB],
 ['Levi’s','Men’s jeans W',smartLevi('Men’s US'),'bottom',smartSources.levi],['Levi’s','Women’s jeans W',smartLevi('Women’s US').filter(x=>!x.plus),'bottom',smartSources.levi],['Levi’s','Women’s plus jeans W',smartLevi('Women’s US plus'),'bottom',smartSources.levi]
 ];
 const result=refs.map(([brand,label,rows,type,url])=>{
  const rank=smartRank(rows,profile,type,{preference:p.preference,allowPointCharts:true,comparison:true});
  const sizes=rank.choice?rank.choices.slice(0,4).map(z=>brand==='Nike'&&!label.includes('plus')&&z==='2X'?'XXL':z):[];
  return {brand,label,sizes,source:url,quality:sizes.length?(rank.estimated?'Estimated from profile':'Body-chart comparison')+(rank.partial?' · partial overlap':'')+(brand==='Levi’s'?' · nominal waist label':''):rank.conflict?'No single chart match':'More fit information needed'};
 });
 const vs=fitRecommendation({t:'Panty sizing guide',cat:'Bikinis',collection:'Victoria’s Secret',d:{}},p,{}, {profile});
 result.push({brand:'Victoria’s Secret / PINK',label:'Panties',sizes:vs.size==='Check size chart'?[]:[vs.size,...vs.alternatives],source:fitVSChart,quality:vs.level});
 if(profile.bra.valid){for(const b of ['VS','PINK']){const z=smartBralette(profile.bra.parsed,b);result.push({brand:'Victoria’s Secret / PINK',label:b+' bralettes',sizes:z?[z]:[],source:smartSources.vsBra,quality:z?'Bra-to-alpha chart · verify cut':'Check the specific bra chart'});}}
 return result;
}
function giftRecord(s,person,p,profile,owned){
 const r=fitRecommendation(s,p,fitFeedback(person,s),{profile});
 const own=owned.filter(x=>x.style===s.i),prior=unique(own.map(x=>x.size).filter(Boolean)),known=r.size&&r.size!=='Check size chart'&&!r.unlisted;
 const strong=known&&['Your fit','Related fit','Style chart','Brand chart','Bra brand chart','Comparable estimate','Estimated profile'].includes(r.level);
 if(strong)return {size:r.size,alternatives:r.alternatives,quality:r.level,prior,source:r.chart};
 if(prior.length===1)return {size:prior[0],quality:'Previously owned · fit not confirmed',prior,source:r.chart};
 if(prior.length>1)return {size:'',quality:'Multiple previously owned sizes · verify fit',prior,source:r.chart};
 if(known)return {size:r.size,alternatives:r.alternatives,quality:r.level==='Estimate'?'Usual-size starting point · unverified':r.level+' · verify cut',prior,source:r.chart};
 return {size:'',quality:r.unlisted?'Suggested size not listed · check availability':r.level||'Check size chart',prior,source:r.chart};
}
function giftSelect(label,id,options,value){return '<label>'+esc(label)+'<select id="'+id+'">'+options.map(([k,v])=>'<option value="'+attr(k)+'"'+(String(k)===String(value)?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'}
function giftGuide(){
 if(!names[giftPerson]||!giftPerson)giftPerson=who||1;
 if(!names[giftPerson])return pageTitle('Gift guide','No wearer profiles are available.');
 const person=giftPerson,p=fitProfile(person),profile=smartProfile(p),saved=state.extra.some(x=>x.id===fitProfileId(person)&&x.kind==='fit-profile'),owned=state.items.filter(x=>x.person===person&&x.mode===1);
 const sizeCards=[['Tops',p.top,p.topBrand,p.topSystem],['Bottoms',p.bottom,p.bottomBrand,p.bottomSystem],['Pants label',p.bottomLabel,p.bottomBrand,p.bottomLabelType],['Bras',p.braSize,p.braBrand,p.braSystem],['Panties',p.panty,p.pantyBrand,'']].map(([label,size,brand,system])=>'<div class="oc-gift-size"><span>'+esc(label)+'</span><strong>'+esc(size||'—')+'</strong><small>'+esc(size?[brand,system==='Not sure'?'':system].filter(Boolean).join(' · ')||'Saved usual size':'Not entered')+'</small></div>').join('');
 const rows=giftRows(p,profile),brands=unique(rows.map(x=>x.brand));
 const styles=currentCatalog().filter(s=>['top','bottom','bra','panty'].includes(fitType(s))),catalogBrands=unique(styles.map(brandOf)).sort((a,b)=>a.localeCompare(b));
 const cats=unique(styles.filter(s=>!giftBrand||brandOf(s)===giftBrand).map(s=>s.cat)).sort();
 if(giftBrand&&!catalogBrands.includes(giftBrand))giftBrand='';if(giftCategory&&!cats.includes(giftCategory))giftCategory='';
 const charts=brands.map(brand=>'<section class="oc-gift-brand"><h3>'+esc(brand)+'</h3>'+rows.filter(x=>x.brand===brand).map(x=>'<div class="oc-gift-row"><div><b>'+esc(x.label)+'</b><small>'+esc(x.quality)+' · <a href="'+attr(x.source)+'" target="_blank" rel="noopener noreferrer">Size chart</a></small></div><strong>'+esc(x.sizes.length?unique(x.sizes).join(' / '):'—')+'</strong></div>').join('')+'</section>').join('');
 return pageTitle('Gift guide','Find a size for someone in your closet without changing their profile.')+
 '<section class="oc-gift-person"><div><p class="oc-kicker">Shopping for</p><h2>'+esc(names[person])+'</h2><p class="oc-muted">'+(saved?'Saved fit profile · '+count(owned)+' owned pieces':'No saved fit profile yet. Existing purchase sizes may still help.')+'</p></div>'+giftSelect('Choose a wearer','ocGiftPerson',names.slice(1).map((n,i)=>[i+1,n]),person)+'</section>'+
 '<section class="oc-gift-section"><h2>True-to-size reference</h2><p class="oc-muted">The sizes they entered themselves, not inferred measurements.</p><div class="oc-gift-sizes">'+sizeCards+'</div></section>'+
 '<section class="oc-gift-section"><h2>Brand size suggestions</h2><p class="oc-muted">Compare body charts. Alternative sizes mean the evidence overlaps more than one size. Always check the specific garment.</p><div class="oc-gift-brands">'+charts+'</div></section>'+
 '<section class="oc-gift-section"><h2>Find a specific gift</h2><p class="oc-muted">Search catalog styles, including streetwear. Previous purchases are evidence of ownership, not proof of fit.</p><div class="oc-gift-filters">'+giftSelect('Brand','ocGiftBrand',[['','All brands'],...catalogBrands.map(b=>[b,b])],giftBrand)+giftSelect('Category','ocGiftCategory',[['','All categories'],...cats.map(c=>[c,c])],giftCategory)+'<label>Style or collection<input type="search" id="ocGiftQuery" placeholder="Search styles…" value="'+attr(giftQuery)+'"></label></div><div id="ocGiftResults">'+giftStyleResults(styles,person,p,profile,owned)+'</div></section>';
}
function giftStyleResults(styles,person,p,profile,owned){
 const q=giftQuery.trim().toLowerCase(),matches=styles.filter(s=>(!giftBrand||brandOf(s)===giftBrand)&&(!giftCategory||s.cat===giftCategory)&&(!q||[s.t,s.cat,s.line,s.number,brandOf(s)].join(' ').toLowerCase().includes(q)));
 matches.sort((a,b)=>Number(owned.some(x=>x.style===b.i))-Number(owned.some(x=>x.style===a.i))||brandOf(a).localeCompare(brandOf(b))||a.t.localeCompare(b.t));
 return '<p class="oc-muted oc-gift-count">'+matches.length+' matching styles</p>'+(matches.length?'<div class="oc-gift-product-list">'+matches.slice(0,giftLimit).map(s=>{const r=giftRecord(s,person,p,profile,owned),c=owned.find(x=>x.style===s.i)?.color||Object.keys(s.d)[0];return '<article class="oc-gift-product">'+photoTag(s,c)+'<div><small>'+esc(brandOf(s)+' · '+s.cat)+'</small><b>'+esc(s.t)+'</b><small>'+esc(r.quality)+(r.source?' · <a href="'+attr(r.source)+'" target="_blank" rel="noopener noreferrer">Chart</a>':'')+'</small>'+(r.prior.length?'<small>Previously owned: '+esc(r.prior.join(' / '))+'</small>':'')+'</div><div class="oc-gift-recommendation"><small>Suggested</small><strong>'+esc(r.size||'Check chart')+'</strong>'+(r.alternatives?.length?'<small>Also consider '+esc(r.alternatives.join(' / '))+'</small>':'')+'</div></article>'}).join('')+'</div>':'<p class="oc-muted">No matching styles. Try another search or brand.</p>')+(matches.length>giftLimit?button('Show more styles','gift-more','secondary'):'');
}
function refreshGiftResults(){const target=$('ocGiftResults');if(!target)return;const p=fitProfile(giftPerson);target.innerHTML=giftStyleResults(currentCatalog().filter(s=>['top','bottom','bra','panty'].includes(fitType(s))),giftPerson,p,smartProfile(p),state.items.filter(x=>x.person===giftPerson&&x.mode===1))}

function fitPage(){
 const p=prefs();const results=scopeItems().filter(x=>x.mode===1).slice(0,20),all=currentCatalog(),by=new Map(all.map(s=>[s.i,s])),seen=new Set();const picks=results.filter(x=>{if(seen.has(x.style)||!by.has(x.style))return false;seen.add(x.style);return true}).slice(0,4);
 return pageTitle('Find your fit','Recommendations from your real wardrobe and fit profile.','<div class="oc-gift-fit-actions">'+link('Gift guide','gifts',{person:who||fitPerson})+button('Edit profile','fit-profile','primary','ruler')+'</div>')+(p.fitNotes?'<p class="oc-fit-note">'+esc(p.fitNotes)+'</p>':'')+(picks.length?'<section class="oc-fit-picks">'+picks.map(x=>{const s=by.get(x.style),r=fitRecommendation(s,fitProfile(x.person),fitFeedback(x.person,s));return '<div>'+photoTag(s,x.color)+'<div><b>'+esc(s.t)+'</b><small>'+esc(personName(x.person))+' · Owned '+esc(x.size)+'</small><strong>'+esc(r.size||'Check chart')+'</strong><small>'+esc(r.level||'Fit guidance')+'</small></div></div>'}).join('')+'</section>':'');
}
function draw(){
 if(lastHash!==location.hash)parse();
 names=wearerList(state.extra,!personal);if(!names[who])who=0;if(fitPerson>=names.length)fitPerson=1;
 $('home12').hidden=true;$('comparePanel').hidden=true;$('catalogPanel').hidden=true;$('sizingPanel').hidden=page!=='sizing';$('sections').hidden=true;
 shell();cardCache.clear();
 $('ocView18').innerHTML=page==='home'?home():page==='settings'?settings():page==='edits'?edits():page==='sizing'?fitPage():page==='gifts'?giftGuide():page==='compare'?'':collectionPage();
 if(page==='compare')window.CompareFits.mount($('ocView18'));
 if(page==='sizing'){section='sizing';renderSizing();}
 const foot=$('ocPreferenceFooter');if(foot){foot.hidden=!prefs().syncIndicator;foot.textContent=T.status}
}
function studioRoute(){parse();draw()}
function toggleFav(a){const id=styleKey(a.s),list=prefs().favorites;T.update({favorites:list.includes(id)?list.filter(x=>x!==id):[...list,id]});}
function openProduct(a){
 if(!a)return;detailState={...a,c:a.c,person:who||1};renderProduct();
}
function renderProduct(){
 const a=detailState;if(!a)return;const s=a.s,allColors=Object.keys(s.d),c=a.c,list=state.items.filter(x=>x.style===s.i&&(!who||x.person===who)),own=list.filter(x=>x.mode===1),sizes=s.d[c]?.[1]||[],p=names[a.person]?a.person:1,rec=suggest(s,p,sizes),ev=lostHillsSource(s,c),source=s.d[c]?.[2],sourceHref=source&&(/^https:\/\//.test(source)?source:s.section==='comfrt'?'https://comfrt.com/products/'+encodeURIComponent(source):''),date=new Date(),today=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
 const palettes=allColors.map((col,i)=>'<button class="oc-detail-swatch '+(col===c?'active':'')+'" data-oc-detail="color:'+i+'" title="'+attr(col)+'" aria-label="'+attr(col)+'" aria-pressed="'+(col===c)+'">'+photoTag(s,col)+'</button>').join('');
 const items=list.map(x=>'<div class="oc-detail-record"><div><b>'+esc(x.color)+' · '+esc(x.size)+' × '+esc(x.qty)+'</b><small>'+esc(personName(x.person))+' · '+esc(modes[x.mode])+(x.note?' · '+esc(x.note):'')+'</small></div><button type="button" data-oc-detail="edit:'+attr(x.id)+'">Edit</button>'+(x.mode===1?'<button type="button" data-oc-detail="wear:'+attr(x.id)+'" '+(prefs().wearLog[x.id]?.includes(today)?'disabled':'')+'>'+ (prefs().wearLog[x.id]?.includes(today)?'Worn today':'Log wear')+'</button>':'')+'</div>').join('');
 show('<div class="oc-product-detail"><div class="oc-detail-media">'+photoTag(s,c,'oc-detail-main',false)+'<div class="oc-detail-swatches">'+palettes+'</div></div><div class="oc-detail-copy"><p class="oc-kicker">'+esc(brandOf(s))+'</p><h2>'+esc(s.t)+'</h2><p class="oc-detail-sub">'+esc([s.cat,s.number,c].filter(Boolean).join(' · '))+'</p><label>Color<select id="ocDetailColor">'+allColors.map((v,i)=>'<option value="'+i+'" '+(v===c?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label><div class="oc-size-options">'+(sizes.length?sizes.map(z=>'<span>'+esc(z)+'</span>').join(''):'<span>Choose a custom size</span>')+'</div><div class="oc-fit-recommend"><div><small>Suggested size for '+esc(personName(p))+'</small><strong>'+esc(rec[0]||'Check fit profile')+'</strong><small>'+esc(rec[1])+'</small></div><button type="button" data-oc-detail="fit">My fit '+icon('arrow')+'</button></div><div class="oc-detail-actions"><button class="dark" data-oc-detail="add">Add to wardrobe</button><button data-oc-detail="wanted">'+icon('heart')+' Wishlist</button><button data-oc-detail="favorite" aria-pressed="'+isFavorite(s)+'">'+(isFavorite(s)?'Saved favorite':'Favorite')+'</button></div><button class="oc-link" data-oc-detail="preview">Find or update preview '+icon('arrow')+'</button>'+(sourceHref?'<p class="oc-source"><a href="'+attr(sourceHref)+'" target="_blank" rel="noopener noreferrer">View original source ↗</a> · '+esc(ev?.source||'Catalog reference')+'</p>':'')+(old(s,c)?'<p class="oc-source">Historical / archived color</p>':'')+'<h3>In your closet</h3>'+(items||'<p class="oc-muted">No entries for this style yet.</p>')+'</div></div>');
 $('ocDetailColor').onchange=e=>{a.c=allColors[+e.target.value];renderProduct()};
 $('content').onclick=e=>{const b=e.target.closest('[data-oc-detail]');if(!b)return;const [cmd,...rest]=b.dataset.ocDetail.split(':'),id=rest.join(':');
  if(cmd==='color'){a.c=allColors[+id];renderProduct()}
  if(cmd==='favorite'){const k=styleKey(s),f=prefs().favorites;T.update({favorites:f.includes(k)?f.filter(x=>x!==k):[...f,k]},{rerender:false});renderProduct()}
  if(cmd==='add'||cmd==='wanted'||cmd==='edit'){const x=cmd==='edit'?state.items.find(x=>x.id===id):null;openCore(a,cmd==='wanted'?2:1,x)}
  if(cmd==='preview'){previewEditor13({...s},a.c)}
  if(cmd==='fit'){fitPerson=p;initialFit={brand:brandOf(s),q:s.number||s.t,category:'All categories',known:false,owned:false};$('modal').close();go('sizing')}
  if(cmd==='wear'){const existing=prefs().wearLog[id]||[];if(!existing.includes(today))T.update({wearLog:{...prefs().wearLog,[id]:[...existing,today]}},{rerender:false});renderProduct()}
 };
}
function openCore(a,m,x=null){
 const s=a.s;section=s.section;brand=s.brand||'';view=m;rows=[{...s,c:x?.color||a.c,colors:Object.keys(s.d),list:state.items.filter(x=>x.style===s.i&&(!who||x.person===who)),stack:null,x:null}];
 $('content').onclick=null;detail(0,x?0:m,x?state.items.indexOf(x):undefined);
}
function add(){let sec=filter.section,brandName=filter.brand;if(!sec&&brandName)sec=brandName==='Comfrt'?'comfrt':brandName==='Victoria’s Secret'?'vs':'streetwear';if(!sec)sec='comfrt';const b=sec==='streetwear'?knownBrands13(state.extra).find(x=>x.title===brandName)?.id||'':'';intake13({section:sec,brand:b,cat:filter.cat||'',who,mode:page==='wishlist'?2:1})}
function downloadPrefs(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:18,preferences:T.exportPreferences()},null,2)],{type:'application/json'}));a.download='closet-personal-preferences.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
async function uploadAvatar(file){if(!file)return;if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>15*1024*1024)return alert('Select a JPEG, PNG or WebP smaller than 15 MB.');const obj=URL.createObjectURL(file);try{const im=new Image();im.src=obj;await im.decode();const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;const ctx=canvas.getContext('2d'),size=Math.min(im.width,im.height);ctx.drawImage(im,(im.width-size)/2,(im.height-size)/2,size,size,0,0,128,128);T.update({avatar:canvas.toDataURL('image/webp',.75)})}catch{alert('This image could not be loaded.')}finally{URL.revokeObjectURL(obj)}}
function handle(e){
 const b=e.target.closest('[data-oc]');if(!b)return;const [cmd,...rest]=b.dataset.oc.split(':'),value=rest.join(':'),a=cardCache.get(value);
 if(cmd==='detail'&&a)return openProduct(a);if(cmd==='quick'&&a)return a.mode?openProduct(a):openCore(a,1);if(cmd==='favorite'&&a)return toggleFav(a);
 if((cmd==='shade-next'||cmd==='shade-prev')&&a){a.c=a.colors[(a.colors.indexOf(a.c)+(cmd==='shade-next'?1:-1)+a.colors.length)%a.colors.length];colorMemory.set(styleKey(a.s)+'|'+a.mode,a.c);const el=b.closest('.oc-product');el.querySelector('img').src=photoSrc(a.s,a.c);el.querySelector('img').alt=a.s.t+' · '+a.c;el.querySelector('.oc-product-color').textContent=a.c+' · '+a.colors.length+' colors';const status=el.querySelector('.oc-product-status'),label=old(a.s,a.c)?(a.s.section==='vs'?'Archive':'Discontinued'):lostHillsSource(a.s,a.c)?.kind==='reference'?'Unverified reference':'';if(status){status.textContent=label;status.hidden=!label}else if(label){const mark=document.createElement('div');mark.className='oc-product-status';mark.textContent=label;el.querySelector('.oc-card-text').append(mark)}return}
 if(cmd==='living')return window.LivingCatalog.open(filter.brand);if(cmd==='add')return add();if(cmd==='search'){go('discover',{all:1});setTimeout(()=>$('ocQuery')?.focus(),100);return}if(cmd==='settings')return go('settings');if(cmd==='people')return people12();if(cmd==='backup')return backup();if(cmd==='signout')return $('exitBtn').click();
 if(cmd==='category'||cmd==='brand'){filter[cmd==='category'?'cat':'brand']=value;if(cmd==='brand'){filter.cat='';filter.section='';filter.release=''}shown=32;draw();return}
 if(cmd==='clear'){filter={...defaults(),brand:'',cat:'',sort:'recent'};shown=32;draw();return}
 if(cmd==='gift-more'){giftLimit+=30;refreshGiftResults();return}if(cmd==='more'){shown+=32;refreshResults();return}if(cmd==='density'){T.update({density:prefs().density==='compact'?'roomy':'compact'});return}
 if(cmd==='settings-tab'){settingsTab=value;draw();return}if(cmd==='theme')return T.switchTheme(value);if(cmd==='accent')return T.update({accent:value});
 if(cmd==='save-name')return T.update({displayName:$('ocDisplayName').value});if(cmd==='remove-avatar')return T.update({avatar:''});if(cmd==='save-fit-notes')return T.update({fitNotes:$('ocFitNotes').value});
 if(cmd==='retry')return T.retry();if(cmd==='export-prefs')return downloadPrefs();if(cmd==='fit-profile')return $('fitProfile').scrollIntoView({behavior:'smooth'});
 if(/^(new|edit)-(collection|outfit)$/.test(cmd))return groupEditor(cmd.split('-')[1],value);
 if(/^delete-(collection|outfit)$/.test(cmd)){const k=cmd.endsWith('collection')?'collections':'outfits';if(confirm('Delete this saved edit? Owned garments will not be removed.'))T.update({[k]:prefs()[k].filter(x=>x.id!==value)});return}
 if(cmd==='unwear'){const [id,date]=rest;if(confirm('Remove this wear log?'))T.update({wearLog:{...prefs().wearLog,[id]:(prefs().wearLog[id]||[]).filter(d=>d!==date)}})}
}
function change(e){
 const t=e.target;if(t.id==='ocGiftPerson'){giftPerson=Number(t.value)||1;giftLimit=30;draw();return}if(t.id==='ocGiftBrand'){giftBrand=t.value;giftCategory='';giftLimit=30;draw();return}if(t.id==='ocGiftCategory'){giftCategory=t.value;giftLimit=30;draw();return}if(t.id==='ocWearer'){who=Number(t.value)||0;if(page==='sizing'&&who)fitPerson=who;shown=32;draw();return}
 if(t.dataset.filter){filter[t.dataset.filter]=t.value;if(t.dataset.filter==='brand'){filter.cat='';filter.section='';filter.release=''}shown=32;draw();return}
 if(t.dataset.pref){const k=t.dataset.pref,val=t.type==='checkbox'?t.checked:k==='wearer'?Number(t.value):t.value;T.update({[k]:val});return}
 if(t.dataset.homeSection){const a=prefs().homeSections,k=t.dataset.homeSection;T.update({homeSections:t.checked?[...a,k]:a.filter(v=>v!==k)});return}
 if(t.id==='ocAvatarFile')return uploadAvatar(t.files[0]);
 if(t.id==='ocPrefsFile'&&t.files[0]){t.files[0].text().then(raw=>{const d=JSON.parse(raw);if(d.version!==18||!d.preferences||typeof d.preferences!=='object')throw Error();if(confirm('Restore these personal preferences? Closet items will not change.')){const theme=d.preferences.theme;T.update({...d.preferences,theme:prefs().theme});if(theme&&theme!==prefs().theme)T.switchTheme(theme)}}).catch(()=>alert('Invalid personal preference file.'))}
}
function input(e){if(e.target.id==='ocGiftQuery'){giftQuery=e.target.value;giftLimit=30;clearTimeout(queryTimer);queryTimer=setTimeout(refreshGiftResults,100);return}if(e.target.id==='ocQuery'){filter.q=e.target.value;shown=32;clearTimeout(queryTimer);queryTimer=setTimeout(()=>{if($('ocResults'))refreshResults()},80)}}
T.register('studio',{route:studioRoute,render:draw});
// Heritage keeps its original controls. A small appearance entry allows returning to Studio.
window.openClosetAppearance18=function(){show('<h2>Appearance</h2><p>Choose the interface for your account.</p><button type="button" id="ocUseStudio" class="dark">Switch to Studio</button> <button type="button" id="ocKeepHeritage">Keep Heritage</button>');$('ocUseStudio').onclick=()=>{$('modal').close();T.switchTheme('studio')};$('ocKeepHeritage').onclick=()=>$('modal').close()};
})();
