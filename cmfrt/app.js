const $=id=>document.getElementById(id),E=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'), norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const icons={heart:'M12 21C9 18 2 14 2 8a5.4 5.4 0 0 1 10-3 5.4 5.4 0 0 1 10 3c0 6-7 10-10 13Z',check:'M4 12l5 5L20 6',all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',search:'M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',options:'M3 6h5m5 0h8M3 17h11m5 0h2M13 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M19 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0'}
const ico=k=>'<svg class="'+k+'" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>',opts=(arr,v)=>arr.map(a=>'<option '+(a===v?'selected':'')+'>'+E(a)+'</option>').join('')
$('search').insertAdjacentHTML('afterbegin',ico('search'));$('settings').innerHTML=ico('options')
const cloud=true
let state={items:[],extra:[]},who=0,view=0,limit=64,rows=[],chosen={},names=['Both','Brian','Ashley'],modes=['Catalog','Owned','Wishlist'],key='ourComfrt1'

function storeLocal(){try{localStorage.setItem(key,JSON.stringify(state))}catch{alert('Storage full or disabled. Export a backup before closing.')}render()}
let archiveOnly=false,includeOld=localStorage.getItem('includeOld')==='yes'
function toggleOld(){
 includeOld=!(archiveOnly||includeOld)
 archiveOnly=false
 localStorage.setItem(section==='comfrt'?'includeOld':'old:'+section,includeOld?'yes':'no')
 reset()
}
const retiredMap={"Minimalist Hoodie": {"Cement": "minimalist-hoodie"}, "VIP Exclusive Tranquil Hoodie": {"Wild Berry": "vip-tranquil-hoodie"}, "VIP Exclusive Tranquil Sweatpants": {"Wild Berry": "vip-tranquil-sweatpants"}, "Cloud Lounge Shorts": {"Baby Blue": "cloud-shorts", "Canary": "cloud-shorts"}, "Sunwashed Hoodie": {"Horizon": "sunwashed-hoodie", "Coastal": "sunwashed-hoodie", "Grapefruit": "sunwashed-hoodie", "Amethyst": "sunwashed-hoodie", "Graphite": "sunwashed-hoodie", "Dayglow": "sunwashed-hoodie"}, "Sunwashed Crew": {"Amethyst": "sunwashed-crew", "Dayglow": "sunwashed-crew", "Grapefruit": "sunwashed-crew"}, "Sunwashed Shorts": {"Amethyst": "sunwashed-shorts", "Graphite": "sunwashed-shorts", "Coastal": "sunwashed-shorts", "Horizon": "sunwashed-shorts", "Grapefruit": "sunwashed-shorts", "Dayglow": "sunwashed-shorts"}, "VIP Exclusive Cloud Zip Hoodie": {"Wild Berry": "vip-cloud-zip-hoodie"}, "VIP Exclusive Cloud Sweatpants": {"Wild Berry": "vip-cloud-sweatpants"}, "Pastel Crew": {"Candy Camo": "pastel-crew", "Sky Camo": "pastel-crew", "Mint Camo": "pastel-crew"}, "Pastel Sweatpants": {"Candy Camo": "pastel-sweatpants", "Sky Camo": "pastel-sweatpants", "Mint Camo": "pastel-sweatpants", "Peach": "pastel-sweatpants", "Canary": "pastel-sweatpants", "Creamsicle": "pastel-sweatpants"}, "Pastel Straight Leg Sweatpants": {"Candy Camo": "pastel-straight-leg-sweatpants", "Sky Camo": "pastel-straight-leg-sweatpants", "Mint Camo": "pastel-straight-leg-sweatpants", "Peach": "pastel-straight-leg-sweatpants", "Canary": "pastel-straight-leg-sweatpants"}, "Pastel Shorts": {"Candy Camo": "pastel-shorts", "Mint Camo": "pastel-shorts", "Sky Camo": "pastel-shorts", "Creamsicle": "pastel-shorts"}, "VIP Exclusive Signature Sweatpants": {"Wild Berry": "vip-signature-sweatpants"}, "Laid Back Hoodie": {"Liberty Blue": "laid-back-hoodie", "Bella Green": "laid-back-hoodie", "Samba Yellow": "laid-back-hoodie", "Buenos Blue": "laid-back-hoodie", "Eagle White": "laid-back-hoodie", "Royale Red": "laid-back-hoodie"}, "Laid Back Halo Lightweight Short 7\"": {"Liberty Blue": "laid-back-short-7", "Bella Green": "laid-back-short-7", "Samba Yellow": "laid-back-short-7", "Buenos Blue": "laid-back-short-7", "Eagle White": "laid-back-short-7", "Royale Red": "laid-back-short-7"}, "Laid Back Halo Lightweight Crew": {"Liberty Blue": "laid-back-crew", "Bella Green": "laid-back-crew", "Samba Yellow": "laid-back-crew", "Royale Red": "laid-back-crew"}, "Signature Sweatpants": {"Teal": "signature-fit-sweatpants", "Green Tea": "signature-fit-sweatpants"}, "Cloud Sweatpants": {"Olive": "cloud-sweatpants", "Astro": "cloud-sweatpants"}, "Love Straight Leg Sweatpants": {"Petal": "love-sweatpants", "Cotton": "love-sweatpants", "Crimson": "love-sweatpants"}, "Kids Halo Lightweight Hoodie": {"Petal Peach": "kids-halo-lightweight-hoodie"}, "Kids Halo Lightweight Sweatpants": {"Candy Camo": "kids-halo-lightweight-sweatpant", "Petal Peach": "kids-halo-lightweight-sweatpant"}, "Kids Halo Lightweight Shorts": {"Sky Camo": "kids-halo-lightweight-shorts", "Candy Camo": "kids-halo-lightweight-shorts", "Petal Peach": "kids-halo-lightweight-shorts"}, "Laid Back Kids Halo Lightweight Hoodie": {"Samba Yellow": "kids-laid-back-hoodie", "Eagle White": "kids-laid-back-hoodie", "Royale Red": "kids-laid-back-hoodie"}, "Laid Back Kids Halo Lightweight Short": {"Liberty Blue": "kids-laid-back-short", "Bella Green": "kids-laid-back-short", "Samba Yellow": "kids-laid-back-short", "Buenos Blue": "kids-laid-back-short", "Eagle White": "kids-laid-back-short", "Royale Red": "kids-laid-back-short"}, "Minimalist 7\" Shorts": {"Powder Pink": "minimalist-7-shorts"}, "VIP Exclusive Tranquil Straight Leg Sweatpants": {"Wild Berry": "vip-tranquil-straight-leg-sweatpants"}, "Sunwashed Kids Shorts": {"Amethyst": "sunwashed-kids-shorts", "Horizon": "sunwashed-kids-shorts", "Grapefruit": "sunwashed-kids-shorts"}, "Pastel Kids Shorts": {"Canary": "pastel-kids-shorts", "Creamsicle": "pastel-kids-shorts", "Peach": "pastel-kids-shorts"}, "VIP Exclusive Tranquil Paw Hoodie": {"Wild Berry": "vip-tranquil-paw-hoodie"}}
const groups=[
['Kids',/kids/i],['Pets',/paw|pet /i],['Accessories',/keychain|slipper|sock|bag\b|tote|luggage|backpack|duffle|slides|hat|scarf| cap$/i],
['Sleepwear',/robe|pj |pajama|sleep/i],['Underwear',/boxer|boy short|bra\b/i],['Leggings & bike shorts',/legging|capri|bike/i],
['Sweatpants',/sweatpant|jogger|basic barrel/i],['Lounge shorts',/lounge short|lounge 7|terry short/i],['Sweat shorts',/short/i],['Other pants',/pant/i],['Hoodies',/hoodie|faux denim full zip/i],['Shirts & tees',/tee|shirt(?!s)|long sleeve|henley/i],['Sweatshirts & crews',/crew|sweatshirt|mock neck|quarter zip|pullover|waffle lounge zip/i],['Outerwear',/jacket|vest|puffer|full zip/i],['Home',/blanket|pillow|comfrter|towel/i],['Tanks & more',/./]]
groups.find(x=>x[0]==='Shirts & tees')[1]=/tee|(?<!sweat)shirt|long sleeve|henley/i
const order=['Sweatpants','Sweat shorts','Lounge shorts','Other pants','Leggings & bike shorts','Hoodies','Shirts & tees','Sweatshirts & crews','Tanks & more','Outerwear','Sleepwear','Underwear','Kids','Pets','Accessories','Home','Custom']
function category(t){return groups.find(g=>g[1].test(t))[0]}
const labels=['Lost Hills','Evil Vice','Saint Exodus','Rest In Paradise','Awful Lot of Cough Syrup']
const families=['Sweatpants','Sweat shorts','Hoodies','Tees','Tops','Bottoms','Outerwear','Accessories','Other']
const vsOrder=['Bikinis','Briefs','Brazilian','Cheekies','Hiphuggers','Shorties & Boyshorts','String Bikinis','Thongs','V-Strings','Panty Packs','Other']
let section='comfrt',brand='',brands=[],categorySet=[]
const streetStyles=Object.entries(SW).map(([i,v])=>({...v,i,line:labels[Number(v.brand.slice(1))],collection:labels[Number(v.brand.slice(1))]}))
const vsStyles=Object.entries(VS).map(([k,v])=>({i:'vs:'+k,t:v.t,cat:v.cat,line:v.line,number:v.archive?'':k,archive:v.archive,d:Object.fromEntries(Object.entries(v.colors).map(([c,[src,url,code]])=>[c,[src,['XXS','XS','S','M','L','XL','XXL'],url,false,code]]))}))
const original=Object.entries(D).map(([t,d],i)=>({t,d,i,cat:category(t)}))
const old=(s,c)=>s.archive||(typeof s.i==='number'&&retiredMap[s.t]?.[c])
const lostHillsSource=(s,c)=>s.brand==='b0'?lostHillsEvidence[s.i+c]:undefined
const firstPhoto=(s,c,extra=state.extra)=>{
 const override=extra.find(x=>x.kind==='preview'&&x.parent===s.i&&x.color===c&&safePhoto13(x.url))
 return override?photo(override.url):streetPics[s.i+c]||vsPhotos[s.d[c]?.[4]]||(Object.keys(s.d)[0]===c&&localPics.includes(s.i)?closetPhotos[s.i]:photo(s.d[c]?.[0]))
}
// Preview preferences are UI-only; the collection and its sync revision are unchanged.
const ownedPreview=new Map()
function ownedColors(s){return [...new Set((s.stack||[]).filter(x=>x.mode===1&&Object.hasOwn(s.d,x.color)).map(x=>x.color))]}
function previewKey(s){return section+'|'+who+'|'+s.i}
function previewLabel(s,colors){return s.c+' · '+(colors.indexOf(s.c)+1)+' / '+colors.length}
function cycleOwned(j,delta){
 const s=rows[j]
 if(view!==1||!s)return
 const colors=ownedColors(s)
 if(colors.length<2)return
 const c=colors[(colors.indexOf(s.c)+delta+colors.length)%colors.length]
 s.c=c
 ownedPreview.set(previewKey(s),c)
 const img=$('owned-image-'+j),label=$('owned-label-'+j)
 if(img){img.onerror=()=>{img.onerror=null;img.src=placeholder};img.alt=c;img.src=firstPhoto(s,c)||placeholder}
 if(label)label.textContent=previewLabel(s,colors)
 const badge=$('owned-retired-'+j);if(badge)badge.hidden=!old(s,c)
}
function ownedKeys(event,j){
 if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();cycleOwned(j,event.key==='ArrowLeft'?-1:1)}
}
const streetBrands=()=>labels.map((title,i)=>({title,id:'b'+i})).concat(state.extra.filter(x=>x.kind==='brand'))
function reset(){limit=64;render()}
function collectionHref(sec,b='',mode=0){
 return '#'+sec+(sec==='streetwear'&&b?'/'+b:'')+(['comfrt','streetwear','vs'].includes(sec)?mode===1?'?view=owned':mode===2?'?view=wishlist':'':'')
}
function route(){
 if(window.ClosetThemes?.route())return;
 const [path,query='']=location.hash.slice(1).split('?')
 let [p,b]=path.split('/')
 section=['vs','streetwear','sizing','comfrt','compare'].includes(p)?p:'home'
 brand=section==='streetwear'&&/^[a-z0-9]+$/.test(b||'')?b:''
 if($('modal').open)$('modal').close()
 const mode=new URLSearchParams(query).get('view')
 view=['comfrt','streetwear','vs'].includes(section)?mode==='owned'?1:mode==='wishlist'?2:0:0;archiveOnly=false;includeOld=localStorage.getItem(section==='comfrt'?'includeOld':'old:'+section)==='yes'
 $('q').value='';$('sort').selectedIndex=0
 categorySet=categories13(section,state.extra)
 $('cat').innerHTML='<option>All categories</option>'+opts(categorySet)
 $('line').innerHTML='<option>All collections</option>'+opts([...new Set(vsStyles.map(v=>v.line))].sort())
 reset()
}
window.addEventListener('hashchange',()=>{if(active)route()})
for(let id of ['cat','sort','q','line'])$(id).oninput=reset
function tab(i){archiveOnly=false;view=i;if(typeof history!=='undefined'&&['comfrt','streetwear','vs'].includes(section))history.replaceState(null,'',collectionHref(section,brand,view));reset()}
function render(){
 if(window.ClosetThemes?.render())return;
 $('sections').hidden=false;
 names=wearerList(state.extra,!personal)
 if(!names[who])who=0
 if(fitPerson>=names.length)fitPerson=1
 $('people').hidden=names.length<=2
 $('home12').hidden=section!=='home'

 const vs=section==='vs',street=section==='streetwear',sizing=section==='sizing'
 $('sections').innerHTML=[['home','Home'],['comfrt','Comfrt'],['streetwear','Streetwear'],['vs','Victoria’s Secret'],['sizing','My fit'],['compare','Compare Fits']].map(([k,n])=>'<a href="'+collectionHref(k,'',section==='home'?(who?1:0):view)+'" class="'+(section===k?'current':'')+'"'+(section===k?' aria-current="page"':'')+'>'+n+'</a>').join('')
 $('comparePanel').hidden=section!=='compare';$('catalogPanel').hidden=sizing||section==='home'||section==='compare';$('sizingPanel').hidden=!sizing;$('addStyleBtn').hidden=false
$('people').innerHTML=names.map((n,i)=>'<button class="'+(who===i?'on':'')+'" onclick="who='+i+';reset()">'+n+'</button>').join('')
 if(section==='compare'){window.CompareFits.mount($('comparePanel'));return}
 if(section==='home'){homeScreen();return}
 if(sizing){renderSizing();return}
 brands=streetBrands()
 let selected=brands.find(x=>x.id===brand)
 if(street&&brand&&!selected)brand=''
 $('heading').textContent=vs?'Victoria’s Secret':street?selected?.title||'Streetwear':'Comfrt'
 $('brands').hidden=!street
 $('brands').innerHTML='<a href="'+collectionHref('streetwear','',view)+'" class="'+(!brand?'current':'')+'">All brands</a>'+brands.map(b=>'<a class="'+(brand===b.id?'current':'')+'" href="'+E(collectionHref('streetwear',b.id,view))+'">'+E(b.title)+'</a>').join('')+'<button onclick="addBrand()">＋ Add brand</button>'
 $('line').hidden=!vs
 $('q').placeholder=vs?'Search style #, color, cut or collection…':'Search styles, colors, or notes…'
 $('showOld').hidden=!!view||street
 $('retired').hidden=street
 $('retired').textContent=vs?'Archive only':'Discontinued only · 88'
 $('showOld').textContent=(includeOld||archiveOnly?'Hide ':'Show ')+(vs?'archive':'discontinued')
 $('showOld').setAttribute('aria-pressed',includeOld||archiveOnly)
 $('about').hidden=!vs
 const nextCats=categories13(section,state.extra)
 if(nextCats.join('|')!==categorySet.join('|')){
  const selectedCat=$('cat').value;categorySet=nextCats;$('cat').innerHTML='<option>All categories</option>'+opts(categorySet,selectedCat)
 }
 let styles=catalog13().filter(x=>x.section===section&&(!street||!brand||x.brand===brand))
 let ids=new Set(styles.map(s=>s.i))
 let items=state.items.filter(x=>ids.has(x.style)&&(!who||x.person===who))
$('people').innerHTML=names.map((n,i)=>'<button class="'+(who===i?'on':'')+'" onclick="who='+i+';reset()">'+n+'</button>').join('')
$('views').innerHTML=modes.map((n,i)=>'<button class="'+(view===i?'on':'')+'" onclick="tab('+i+')">'+ico(['all','check','heart'][i])+n+' <span>'+(i?items.filter(x=>x.mode===i).reduce((s,x)=>s+x.qty,0):styles.length)+'</span></button>').join('')
 if(!includeOld&&!archiveOnly)$('views').querySelector('span').textContent=styles.filter(s=>Object.keys(s.d).some(c=>!old(s,c))).length
 let terms=norm($('q').value.trim()).split(/\s+/)
 rows=[]
 for(let s of styles){
  if($('cat').selectedIndex&&s.cat!==$('cat').value)continue
  if(vs&&$('line').selectedIndex&&s.line!==$('line').value)continue
  let list=items.filter(x=>x.style===s.i),colors=Object.keys(s.d)
  const matches=(c,entries)=>terms.every(w=>norm([s.t,s.number,s.line,s.cat,c,s.d[c]?.[4],lostHillsSource(s,c)?.source,...entries.map(x=>x.note+' '+x.size+' '+names[x.person])].join(' ')).includes(w))
  if(view){
   let stack=list.filter(x=>x.mode===view&&(!archiveOnly||old(s,x.color))&&matches(x.color,[x]))
   if(stack.length)rows.push({...s,c:stack[0].color,x:stack.length===1?stack[0]:null,stack,list,colors})
  }else{
   if(!includeOld&&!archiveOnly)colors=colors.filter(c=>!old(s,c))
   let hits=colors.filter(c=>matches(c,list.filter(x=>x.color===c)))
   if(archiveOnly){for(let c of hits)if(old(s,c))rows.push({...s,c,list,colors})}
   else if(hits.length)rows.push({...s,c:hits.includes(chosen[s.i])?chosen[s.i]:hits[0],list,colors})
  }
 }
 let sort=$('sort').selectedIndex
 $('retired').className=archiveOnly?'dark':''
 $('retired').setAttribute('aria-pressed',archiveOnly)
 $('evidence').hidden=!archiveOnly||vs||street
 if(!sort)rows.sort((a,b)=>categorySet.indexOf(a.cat)-categorySet.indexOf(b.cat)||a.t.localeCompare(b.t))
 if(sort)rows.sort((a,b)=>sort===3?b.colors.length-a.colors.length:a.t.localeCompare(b.t)*(sort===1?1:-1))
 $('grid').innerHTML=rows.slice(0,limit).map((s,j)=>{
 const previews=view===1?ownedColors(s):[]
 if(previews.length>1){
  const remembered=ownedPreview.get(previewKey(s))
  if(previews.includes(remembered))s.c=remembered
 }
 let {t,c,x,colors,list,d,i,stack}=s,src=firstPhoto(s,c)
 let total=stack?.reduce((n,x)=>n+x.qty,0),sizes=[...new Set(stack?.map(x=>x.size)||[])]
 let tag=stack?total+' '+(total===1?'piece':'pieces')+' · '+sizes.length+(sizes.length===1?' size':' sizes'):''
 const owned=(stack||list).filter(x=>x.mode===1)
 const owners=[...new Set(owned.map(x=>x.person))].map(person=>names[person]).filter(Boolean).join(', ')
 if(!view){
 if(owned.length){
 let ownSizes=[...new Set(owned.map(x=>x.size))]
 tag=owned.reduce((a,x)=>a+x.qty,0)+' owned · '+(ownSizes.length>3?ownSizes.length+' sizes':ownSizes.join(' / '))
 }
}
let details=stack?stack.map(a=>'<div class=piece><strong>'+E(a.size)+(a.qty>1?' × '+a.qty:'')+'</strong><span>'+E(a.color)+'</span><small>'+names[a.person]+'</small></div>').join(''):''
 let heading=!sort&&rows[j-1]?.cat!==s.cat?'<h2 class=group>'+E(s.cat)+'<small>'+rows.filter(v=>v.cat===s.cat).length+'</small></h2>':''
 return heading+`<article><div class="photo-frame${previews.length>1?' has-colors':''}"><button class=photo style="position:relative" onclick="detail(${j})" aria-label="View ${E(t)}${owners?' · Owned by '+E(owners):''}"${previews.length>1?' onkeydown="ownedKeys(event,'+j+')"':''}><img id="owned-image-${j}" loading=lazy src="${E(src||placeholder)}" alt="${E(c)}" onerror="fallback(this,${j})">${tag?'<span class=tag>'+E(tag)+(owners?'<span style="display:block;font-weight:600;margin-top:2px">'+E(owners)+'</span>':'')+'</span>':''}</button>
${window.WearHistory.button((view===1?stack:list).filter(y=>y.mode===1))}
${previews.length>1?`<button type="button" class="color-arrow previous" aria-label="Previous owned color" title="Previous color" onclick="cycleOwned(${j},-1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button><button type="button" class="color-arrow next" aria-label="Next owned color" title="Next color" onclick="cycleOwned(${j},1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>`:''}</div>

<div class=actions>${[2,1].map(m=>'<button aria-label="'+modes[m]+' details" title="'+modes[m]+'" class="'+(list.some(y=>y.mode===m&&(stack||y.color===c))?'yes':'')+'" onclick="detail('+j+','+m+')">'+ico(m===1?'check':'heart')+'</button>').join('')}</div>
${s.line?'<div class=kicker>'+E(s.line)+' '+(s.number?'· '+E(s.number):'')+'</div>':''}
<button class=title onclick="detail(${j})">${E(t)}</button>
${previews.length>1?'<div class=owned-color id=owned-label-'+j+' aria-live=polite>'+E(previewLabel(s,previews))+'</div>':''}
${stack?'<button class=stack onclick="detail('+j+')">'+details+'</button>':'<div class=meta><b>'+E(c)+'</b>'+(!archiveOnly&&colors.length>1?'<button onclick="detail('+j+')">+'+(colors.length-1)+' colors</button>':'')+'</div>'}
${lostHillsSource(s,c)&&(lostHillsSource(s,c).kind==='reference'||lostHillsSource(s,c).status==='preview pending')&&!src?'<span class=badge>'+ (lostHillsSource(s,c).kind==='reference'?'Reference only · unverified':'Preview pending')+'</span>':''}${previews.length>1?'<span class=badge id=owned-retired-'+j+(old(s,c)?'':' hidden')+'>'+(vs?'Archived':'Farewell · No restock')+'</span>':old(s,c)?'<span class=badge>'+(vs?'Archived':'Farewell · No restock')+'</span>':''}${x?'<small style="overflow-wrap:anywhere">'+E(x.note)+'</small>':''}</article>`
 }).join('')||'<div class=empty><h2>'+(street&&!styles.length?'Start your collection':'No matching pieces')+'</h2><button onclick="custom()">＋ Add item</button> '+(view?'<button onclick="tab(0)">Browse catalog</button> ':'')+'<button onclick="route()">Reset filters</button></div>'
 $('more').innerHTML=limit<rows.length?'<button onclick="limit+=64;render()">Show more · '+(rows.length-limit)+' remaining</button>':''
}
const placeholder="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><text x="100" y="100" text-anchor="middle" fill="#745a47">No photo</text></svg>')
function photo(u){if(photoRef13.test(u||''))return privatePhoto13(u);return u?.startsWith('https://cdn.shopify.com/')?u+(u.includes('?')?'&':'?')+'width=660':u}
function fallback(el,j){el.onerror=null;el.src=placeholder}
function show(html){$('content').onclick=null;$('content').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
function addShade(j){
 const s=rows[j];intake13({section:s.section||section,brand:s.brand||brand,cat:s.cat,who:($('person')?.selectedIndex??-1)+1||who,mode:($('mode')?.selectedIndex??-1)+1||view||1,style:s.i,camera:false})
}
function detail(j,m,edit){
let s=rows[j],x=edit===undefined?(m?null:s.x):state.items[edit],c=x?.color||s.c
if(!m&&edit===undefined&&s.stack?.length>1){
 show('<h2>'+E(s.t)+'</h2><p>Choose a piece to edit</p>'+s.stack.map(a=>'<div class="row entry"><span>'+E(a.size)+' × '+a.qty+' · '+E(a.color)+'<br><small>'+names[a.person]+' · '+E(a.note)+'</small></span><button onclick="detail('+j+',0,'+state.items.indexOf(a)+')">Edit</button></div>').join('')+'<button class=dark onclick="detail('+j+','+view+')">＋ Add another size</button>')
 return
}
show(`<div class=detail><div><img id=big alt="Style preview"><p id=source></p><button type=button class="fitJump previewFind13" id=findPreview13>Find or update preview</button>${state.extra.some(a=>!a.kind&&a.id===s.i)?'<button type=button class="fitJump previewFind13" id=editStyle13>Edit catalog details</button>':''}</div><div><h2>${E(s.t)}</h2><small>${E(s.line)} ${E(s.number)}</small>
<button type=button class=fitJump onclick="goFit(${j})">Check my size</button><form id=record><div id=palette></div><label>Color<select id=color>${opts(x?Object.keys(s.d):s.colors,c)}</select></label><button class=plain type=button onclick="addShade(${j})">＋ Missing color or print</button><div class=row><label>For<select id=person>${opts(names.slice(1),names[x?.person||who||(section==='vs'&&!personal?2:1)])}</select></label><label>List<select id=mode>${opts(modes.slice(1),modes[x?.mode||m||view||1])}</select></label></div>
<div class=row>${sizeField15('size','Size','sizeHint')}<label>Quantity<input id=qty type=number min=1 max=999 required value="${x?.qty||1}"></label></div>
<label>Notes<input id=note maxlength=500 placeholder="Price, fit, where to find it…" value="${E(x?.note)}"></label>
<div class=row><button class=dark>${x?'Save changes':'Add to list'}</button>${x?'<button type=button id=remove>Remove</button><button type=button onclick="detail('+j+','+(view||1)+')">Add another</button>':''}</div></form><br>
${s.list.map(y=>'<div class="row entry"><span>'+names[y.person]+' · '+modes[y.mode]+'<br><small>'+E(y.color)+' · '+E(y.size)+' × '+y.qty+'</small></span><button onclick="detail('+j+',0,'+state.items.indexOf(y)+')">Edit</button></div>').join('')}</div></div>`)
$('color').value=c;for(let o of $('color').options){let v=o.value;o.value=v;if(old(s,v))o.textContent+=s.archive?' · Archived':' · Farewell'}
if((section==='vs'||section==='streetwear')&&s.colors.length>1){
 $('palette').innerHTML=s.colors.map((c,i)=>'<button type=button aria-label="'+E(c)+'" title="'+E(c)+'"><img loading=lazy alt="'+E(c)+'" src="'+E(firstPhoto(s,c)||placeholder)+'"></button>').join('')
 Array.from($('palette').children).forEach((b,i)=>b.onclick=()=>{$('color').value=s.colors[i];preview()})
}
let manualSize=!!x
const sizePicker=wireSize15('size',()=>{manualSize=true;$('sizeHint').textContent=''})
function fillSize(z){
 const choices=sizeOptions15(s,z)
 if(manualSize){sizePicker.update(choices);return}
 const [size,why]=suggest(s,$('person').selectedIndex+1,z)
 sizePicker.update(choices,size||'')
 $('sizeHint').textContent=why
}
function preview(){let v=$('color').value,[u,z,h,generic]=s.d[v],img=$('big')
img.onerror=()=>{img.onerror=()=>{img.onerror=null;img.src=placeholder};img.src=photo(u)||placeholder}
img.src=firstPhoto(s,v)||placeholder;Array.from($('palette').children).forEach((b,i)=>b.classList.toggle('selected',v===s.colors[i]))
fillSize(z)
$('source').innerHTML=state.extra.some(a=>a.source===h&&a.livingProduct&&((a.id===s.i&&a.color===v)||(a.parent===s.i&&a.color===v)))&&window.LivingCatalogCore?.url(h)?'<small>Retailer source · availability varies</small><br><a target="_blank" rel="noopener noreferrer" href="'+E(h)+'">View original product ↗</a>':section==='streetwear'?(h?'<small>'+ (lostHillsSource(s,v)?E(lostHillsSource(s,v).source+' · '+(lostHillsSource(s,v).kind==='reference'?'Submitted reference; not independently confirmed':lostHillsSource(s,v).kind==='resale'?'Seller listing; design and authenticity not independently guaranteed':lostHillsSource(s,v).kind==='brand'?'Official brand listing':'Retailer listing; availability varies')+(lostHillsSource(s,v).status==='preview pending'?' · Full preview pending':'')+(lostHillsSource(s,v).detail?' · '+lostHillsSource(s,v).detail:'') ):(s.res?'Resale example · seller description':'Catalog example · availability varies'))+'</small><br><a target="_blank" rel="noopener" href="'+E(h)+'">View listing ↗</a>':''):String(s.i).startsWith('vs:')&&h?'<small>'+(s.archive?'Historical resale listing · retirement unconfirmed':E(s.d[v][4])+' · Size suggestions only')+'</small><br><a target="_blank" rel="noopener" href="'+E(h)+'">'+(s.archive?'Archive source':'View product')+'</a>':(old(s,v)?'<a class=badge target=_blank rel=noopener href=https://comfrt.com/collections/clearance>Farewell · No restock</a><br>':'')+(generic?'<small>Style photo · color may vary</small><br>':'')+(h?'<a target=_blank rel=noopener href="https://comfrt.com/products/'+E(h)+'">View on Comfrt</a>':'')}
preview();$('color').onchange=preview;if(x)sizePicker.update(sizeOptions15(s,s.d[c]?.[1]),x.size)
$('findPreview13').onclick=()=>previewEditor13({...s,collection:s.collection||$('heading').textContent},$('color').value)
if(state.extra.some(a=>!a.kind&&a.id===s.i))$('editStyle13').onclick=()=>editCatalog13(s.i)
$('person').onchange=()=>{if(!x){manualSize=false;preview()}}
if(x)$('remove').onclick=()=>{if(confirm('Remove this entry?')){state.items.splice(state.items.indexOf(x),1);$('modal').close();save()}}
$('record').onsubmit=e=>{e.preventDefault();if(!sizePicker.value)return alert('Choose a size or enter a custom size.');let entry={id:x?.id||uid(),style:s.i,color:$('color').value,size:sizePicker.value,person:$('person').selectedIndex+1,mode:$('mode').selectedIndex+1,qty:+$('qty').value,note:$('note').value}
if(window.ClosetThemes?.confirmDuplicate(entry,x?.id)===false)return;
if(x)Object.assign(x,entry);else state.items.unshift(entry)
chosen[s.i]=entry.color;$('modal').close();save()}
}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2)}
function addBrand(){
 show('<h2>New streetwear brand</h2><form id=brandForm><label>Brand name<input required maxlength=60 id=brandName></label><button class=dark>Add brand</button></form>')
 $('brandForm').onsubmit=e=>{e.preventDefault();let title=$('brandName').value.trim()
 if(!title||streetBrands().some(b=>norm(b.title)===norm(title)))return alert('Enter a new brand name.')
 let id=uid();state.extra.push({id,title,color:'',url:'',kind:'brand'});$('modal').close();save();location.hash=collectionHref('streetwear',id,view)}
}
function custom(){intake13({section,brand,cat:$('cat').value,who,mode:view})}
function backup(){show(`<h2>Transfer & backup</h2><p>Exports include sizing details, fit notes and photo references. Uploaded images remain in this closet’s private storage. Import only a trusted backup for this closet.</p><p>Merge adds new records and updates matching IDs from the file. Replace restores the entire backup, including removals.</p><div class=row><button class=dark id=out>Export backup</button><button onclick="restore(false)">Merge file</button><button onclick="restore(true)">Replace from file</button></div><input hidden type=file accept=".json" id=file>`)
$('out').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,...state})],{type:'application/json'}));a.download='Closet-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}}
function restore(replace){let f=$('file');f.value='';f.onchange=async()=>{try{
let b=JSON.parse(await f.files[0].text()),str=v=>typeof v==='string',id=v=>str(v)&&/^[a-z][a-z0-9]{6,40}$/.test(v)
const validVariant=x=>b.extra.some(y=>y.kind==='variant'&&y.parent===x.style&&y.color===x.color)&&(typeof x.style==='number'?!!original[x.style]:streetStyles.concat(vsStyles).some(y=>y.i===x.style)||b.extra.some(y=>!y.kind&&y.id===x.style))

if(!b.extra.every(x=>[x.number,x.line,x.cat].every(v=>v===undefined||str(v)))||b.version!==1||!b.extra.every(x=>id(x.id)&&[x.title,x.color,x.url].every(str)&&safePhoto13(x.url))||!b.items.every(x=>id(x.id)&&(Number.isInteger(x.person)&&x.person>0&&x.person<wearerList(b.extra,!personal).length)&&[1,2].includes(x.mode)&&Number.isInteger(x.qty)&&x.qty>0&&[x.size,x.color,x.note].every(str)&&(validVariant(x)||(Number.isInteger(x.style)?Object.keys(Object.values(D)[x.style]).includes(x.color):(streetStyles.concat(vsStyles).some(y=>y.i===x.style&&Object.hasOwn(y.d,x.color))||b.extra.some(y=>y.id===x.style&&y.color===x.color))))))throw Error()
if(!confirm((replace?'Replace this closet with ':'Merge ')+b.items.length+' records?'))return
for(let k of ['items','extra'])state[k]=[...new Map([...(replace?[]:state[k]),...b[k]].map(x=>[x.id,x])).values()]
$('modal').close();save()}catch{alert('Choose a valid Comfrt Closet backup.')}};f.click()}
if(!cloud)window.onstorage=e=>{if(e.key===key&&e.newValue){$('modal').close();state=JSON.parse(e.newValue);render()}}
const empty={items:[],extra:[]}
let base=empty,busy=false,active=false
function equal(a,b){
 if(a===b)return true
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false
 const keys=Object.keys(a)
 return keys.length===Object.keys(b).length&&keys.every(k=>Object.prototype.hasOwnProperty.call(b,k)&&equal(a[k],b[k]))
}
function merge(remote,local,old){
let result={}
for(let k of ['items','extra']){
let before=new Map(old[k].map(x=>[x.id,x])),after=new Map(local[k].map(x=>[x.id,x])),out=new Map(remote[k].map(x=>[x.id,x]))
for(let id of before.keys())if(!after.has(id))out.delete(id)
for(let [id,x] of after)if(!equal(x,before.get(id)))out.set(id,window.WearHistory?.mergeRecord(x,out.get(id))??x)
result[k]=[...out.values()]
}
return result
}
function statusText(t){$('sync').textContent=$('status').textContent=$('fitSync').textContent=t}
function save(){storeLocal();if(cloud){statusText('Saving…');syncNow()}}
async function syncNow(){
if(!active||busy||document.hidden||($('modal').open&&equal(state,base)))return
busy=true
try{
for(let attempt=0;attempt<4;attempt++){
let {body:remote,rev}=await readRemote()
if(!remote?.items||!remote.extra)throw Error()
if($('modal').open)return
let before=structuredClone(state),next=merge(remote,before,base)
if(!equal(next,remote)){
let {data,error}=await scoped(client.from(closetTable()).update({body:next,rev:rev+1})).eq('rev',rev).select('rev').abortSignal(AbortSignal.timeout(12000))
if(error)throw error
if(!data.length)continue
}
let combined=merge(next,state,before)
base=next
localStorage.setItem(key+'base',JSON.stringify(base))
if(!equal(state,combined)){state=combined;localStorage.setItem(key,JSON.stringify(state));if(!$('modal').open)render();else $('modal').addEventListener('close',render,{once:true})}
if(equal(state,base)){statusText(personal?'Private · Synced':'Shared · Synced');return}
}
throw Error()
}catch{statusText('Sync paused · Retrying')}finally{busy=false}
}
const client=makeClient('https://yezhflsqgncywxapqauo.supabase.co','sb_publishable_VXUa9r4pr9TYxtBCOrn1ZQ_kZ-exzlZ',{auth:{storageKey:'cmfrt-session-v4',flowType:'pkce',detectSessionInUrl:false}})
let identity,personal=false
startPhotos13()
const closetTable=()=>personal?'personal_closets':'cmfrt_closet'
const scoped=q=>personal?q.eq('owner_id',identity):q.eq('id',1)
async function readRemote(initial=false){
 const {data,error}=await scoped(client.from(closetTable()).select('rev,body')).abortSignal(AbortSignal.timeout(12000)).maybeSingle()
 if(error)throw error
 if(!data&&initial&&!personal){
  personal=true
  names=['','Me']
  who=0;fitPerson=1
  $('people').hidden=true
  $('personMode').textContent='My closet'
  const init=await client.from('personal_closets').upsert({owner_id:identity},{onConflict:'owner_id',ignoreDuplicates:true})
  if(init.error)throw init.error
  return readRemote()
 }
 if(!data)throw Error('Closet unavailable. Please reload.')
 return data
}
async function start(user){
 identity=user.id
 personal=false
 const {body}=await readRemote(true)
 key=(personal?'personal-v1-':'cmfrt-cache-')+identity
 let last=JSON.parse(localStorage.getItem(key+'base')||'null')
 let cached=JSON.parse(localStorage.getItem(key)||'null')
 state=last&&cached?merge(body,cached,last):structuredClone(body)
 base=body
 localStorage.setItem(key,JSON.stringify(state))
 localStorage.setItem(key+'base',JSON.stringify(base))
 active=true
 $('login').hidden=true;$('password').value='';$('closetApp').hidden=false
 try{window.ClosetThemes?.init(user)}catch(e){console.warn('Personal appearance unavailable',e)}
 route();statusText('Connecting…')
 try{window.WearHistory?.importLegacy(window.ClosetThemes?.get().wearLog)}catch(e){console.warn('Legacy wear history can be retried',e)}
 if(!personal)client.channel('closet-v4').on('postgres_changes',{event:'UPDATE',schema:'public',table:'cmfrt_closet'},()=>syncNow()).subscribe()
 window.addEventListener('focus',()=>syncNow());setInterval(syncNow,15000)
 document.addEventListener('visibilitychange',syncNow)
 window.addEventListener('online',syncNow)
 $('modal').addEventListener('close',syncNow)
 syncNow()
 // One bounded, opt-in catalog refresh per visit; existing auth and sync remain unchanged.
 setTimeout(()=>window.LivingCatalog?.auto(),4000)
}
client.auth.onAuthStateChange((event,session)=>{
 if(active&&session?.user.id!==identity){active=false;$('closetApp').hidden=true;location.reload()}
})
$('exitBtn').onclick=async()=>{
 if(busy||!equal(state,base)){alert('Wait for Shared · Synced or export your pending changes first.');return}
 active=false
 localStorage.removeItem(key);localStorage.removeItem(key+'base')
 await client.auth.signOut({scope:'local'});location.reload()
}
const googleButton=document.createElement('button')
googleButton.id='googleLogin'
googleButton.type='button'
googleButton.style.cssText='width:100%;font-size:16px;gap:12px;border-radius:24px;font-weight:500'
googleButton.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" style="stroke:none;width:21px;height:21px"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76A6.63 6.63 0 0 1 5.8 14.1H2.14v2.84A11 11 0 0 0 12 23Z"/><path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.14a11 11 0 0 0 0 9.88Z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.07.56 4.21 1.65l3.15-3.15A10.56 10.56 0 0 0 12 1a11 11 0 0 0-9.86 6.06L5.8 9.9A6.58 6.58 0 0 1 12 5.38Z"/></svg>Continue with Google'
const intro=$('login').querySelector('p')
intro.textContent='Sign in to open your closet.'
const divider=document.createElement('p')
divider.className='meta'
divider.textContent='Or sign in with email'
intro.after(googleButton,divider)
function pending(v){googleButton.disabled=$('enter').disabled=v}
googleButton.onclick=async()=>{
 pending(true)
 $('message').textContent='Opening Google…'
 try{
  const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:new URL('./',location.href).href,queryParams:{prompt:'select_account'}}})
  if(error)throw error
 }catch(e){pending(false);$('message').textContent=e.message||'Could not open Google. Try again.'}
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
async function getSessionOrCallback(){
 const q=new URLSearchParams(location.search),fragment=new URLSearchParams(location.hash.slice(1))
 if(!q.has('code')&&!q.has('error')&&!fragment.has('error'))return client.auth.getSession()
 history.replaceState(null,'',location.pathname)
 if(q.has('error')||fragment.has('error'))throw Error('Google sign-in was canceled or failed. Please try again.')
 const result=await client.auth.exchangeCodeForSession(q.get('code'))
 if(result.error)throw Error('Google sign-in expired or could not finish. Try again in this browser.')
 return result
}
async function loginNow(auto){
 pending(true);$('message').textContent='Connecting…'
 try{
 let {data,error}=auto?await getSessionOrCallback():await client.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value})
 if(error)throw error
 if(data.session)await start(data.session.user)
 $('message').textContent=''
 }catch(e){$('message').textContent=e.code==='PGRST205'?'Run setup.sql in your Supabase project first.':e.message||'Connection failed. Try again.'}
 finally{pending(false)}
}
$('login').onsubmit=e=>{e.preventDefault();loginNow(false)}
loginNow(true)

function goFit(j){
 const s=rows[j]
 fitFilter={brand:section==='vs'?'Victoria’s Secret':section==='streetwear'?s.line:'Comfrt',q:s.number||s.t,category:'All categories',known:false,owned:false}
 fitLimit=12
 $('modal').close()
 location.hash='sizing'
}
