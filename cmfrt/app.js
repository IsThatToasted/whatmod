const $=id=>document.getElementById(id),E=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'), norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const icons={heart:'M12 21C9 18 2 14 2 8a5.4 5.4 0 0 1 10-3 5.4 5.4 0 0 1 10 3c0 6-7 10-10 13Z',check:'M4 12l5 5L20 6',all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',search:'M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',options:'M3 6h5m5 0h8M3 17h11m5 0h2M13 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M19 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0'}
const ico=k=>'<svg class="'+k+'" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>',opts=(arr,v)=>arr.map(a=>'<option '+(a===v?'selected':'')+'>'+E(a)+'</option>').join('')
$('search').insertAdjacentHTML('afterbegin',ico('search'));$('settings').innerHTML=ico('options')
const cloud=true
let state={items:[],extra:[]},who=0,view=0,limit=500,rows=[],chosen={},names=['Both','Brian','Ashley'],modes=['Catalog','Owned','Wishlist'],key='ourComfrt1'

function storeLocal(){try{localStorage.setItem(key,JSON.stringify(state))}catch{alert('Storage full or disabled. Export a backup before closing.')}render()}
let archiveOnly=false,includeOld=localStorage.getItem('includeOld')==='yes'
function toggleOld(){
 includeOld=!(archiveOnly||includeOld)
 archiveOnly=false
 localStorage.setItem('includeOld',includeOld?'yes':'no')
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
$('cat').innerHTML+=opts(order)
function reset(){limit=500;render()}
for(let id of ['cat','sort','q'])$(id).oninput=reset
function tab(i){archiveOnly=false;view=i;reset()}
function render(){
$('showOld').hidden=!!view
$('showOld').style.display=view?'none':'inline-flex'
$('showOld').textContent=includeOld||archiveOnly?'Hide discontinued':'Show discontinued'
$('showOld').setAttribute('aria-pressed',includeOld||archiveOnly)
let items=state.items.filter(x=>!who||x.person===who)
let styles=Object.entries(D).map(([t,d],i)=>({t,d,i,cat:category(t)})).concat(state.extra.map(x=>({t:x.title,d:{[x.color]:[x.url,[]]},i:x.id,cat:'Custom'})))
$('people').innerHTML=names.map((n,i)=>'<button class="'+(who===i?'on':'')+'" onclick="who='+i+';reset()">'+n+'</button>').join('')
$('views').innerHTML=modes.map((n,i)=>'<button class="'+(view===i?'on':'')+'" onclick="tab('+i+')">'+ico(['all','check','heart'][i])+n+' <span>'+(i?items.filter(x=>x.mode===i).reduce((s,x)=>s+x.qty,0):styles.length)+'</span></button>').join('')
if(!includeOld&&!archiveOnly)$('views').querySelector('span').textContent=styles.filter(s=>Object.keys(s.d).some(c=>!retiredMap[s.t]?.[c])).length
let terms=norm($('q').value.trim()).split(/\s+/)
rows=[]
for(let s of styles){
 if($('cat').selectedIndex&&s.cat!==$('cat').value)continue
 let list=items.filter(x=>x.style===s.i),colors=Object.keys(s.d)
 if(view){for(let x of list)if(x.mode===view&&(!archiveOnly||retiredMap[s.t]?.[x.color])&&terms.every(w=>norm([s.t,x.color,x.size,x.note,names[x.person]].join(' ')).includes(w)))rows.push({...s,c:x.color,x,list,colors})}
 else{if(!includeOld&&!archiveOnly)colors=colors.filter(c=>!retiredMap[s.t]?.[c])
 let matches=colors.filter(c=>terms.every(w=>norm([s.t,c,...list.filter(x=>x.color===c).map(x=>x.note+' '+x.size)].join(' ')).includes(w)))
 if(archiveOnly){for(let c of matches)if(retiredMap[s.t]?.[c])rows.push({...s,c,list,colors})}else if(matches.length)rows.push({...s,c:matches.includes(chosen[s.i])?chosen[s.i]:matches[0],list,colors})}
}
let sort=$('sort').selectedIndex
$('retired').className=archiveOnly?'dark':''
$('retired').setAttribute('aria-pressed',archiveOnly)
$('evidence').hidden=!archiveOnly
if(!sort)rows.sort((a,b)=>order.indexOf(a.cat)-order.indexOf(b.cat)||a.t.localeCompare(b.t))
if(sort)rows.sort((a,b)=>sort===3?b.colors.length-a.colors.length:a.t.localeCompare(b.t)*(sort===1?1:-1))
$('grid').innerHTML=rows.slice(0,limit).map(({t,c,x,colors,list,d,i},j)=>{
let src=Object.keys(d)[0]===c&&localPics.includes(i)?closetPhotos[i]:photo(d[c][0])
let heading=!sort&&rows[j-1]?.cat!==rows[j].cat?'<h2 class=group>'+E(rows[j].cat)+'<small>'+rows.filter(v=>v.cat===rows[j].cat).length+'</small></h2>':''
return heading+`<article><button class=photo style="position:relative" onclick="detail(${j})" aria-label="View ${E(t)}"><img loading=lazy src="${E(src||placeholder)}" alt="${E(c)}" onerror="fallback(this,${j})">${x?'<span class=tag>'+names[x.person]+' · '+E(x.size)+' × '+x.qty+'</span>':''}</button>
<div class=actions>${[2,1].map(m=>'<button aria-label="'+modes[m]+' details" title="'+modes[m]+'" class="'+(list.some(y=>y.mode===m&&y.color===c)?'yes':'')+'" onclick="detail('+j+','+m+')">'+ico(m===1?'check':'heart')+'</button>').join('')}</div>
<button class=title onclick="detail(${j})">${E(t)}</button><div class=meta><b>${E(c)}</b>${!archiveOnly&&!x&&colors.length>1?'<button onclick="detail('+j+')">+'+(colors.length-1)+' colors</button>':''}</div>${retiredMap[t]?.[c]?'<span class=badge>Farewell · No restock</span>':''}${x?'<small style="overflow-wrap:anywhere">'+E(x.note)+'</small>':''}</article>`
}).join('')||'<div class=empty><h2>No items here yet</h2><button onclick="archiveOnly=false;q.value=cat.value=\'\';cat.selectedIndex=0;tab(0)">Browse catalog</button></div>'
$('more').innerHTML=limit<rows.length?'<button onclick="limit+=32;render()">Show more · '+(rows.length-limit)+' remaining</button>':''
}
const placeholder="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><text x="100" y="100" text-anchor="middle" fill="#745a47">No photo</text></svg>')
function photo(u){return u?.startsWith('https://cdn.shopify.com/')?u+(u.includes('?')?'&':'?')+'width=660':u}
function fallback(el,j){let s=rows[j];el.onerror=null;el.src=s.d[s.c][0]||placeholder;el.onerror=()=>{el.onerror=null;el.src=placeholder}}
function show(html){$('content').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
function detail(j,m,edit){
let s=rows[j],x=edit===undefined?(m?null:s.x):state.items[edit],c=x?.color||s.c
show(`<div class=detail><div><img id=big alt="Style preview"><p id=source></p></div><div><h2>${E(s.t)}</h2>
<form id=record><label>Color<select id=color>${opts(x?Object.keys(s.d):s.colors,c)}</select></label><div class=row><label>For<select id=person>${opts(names.slice(1),names[x?.person||who||1])}</select></label><label>List<select id=mode>${opts(modes.slice(1),modes[x?.mode||m||view||1])}</select></label></div>
<div class=row><label>Size<input id=size list=sizes required maxlength=24 placeholder="Choose or type"><datalist id=sizes></datalist></label><label>Quantity<input id=qty type=number min=1 max=999 required value="${x?.qty||1}"></label></div>
<label>Notes<input id=note maxlength=500 placeholder="Price, fit, where to find it…" value="${E(x?.note)}"></label>
<div class=row><button class=dark>${x?'Save changes':'Add to list'}</button>${x?'<button type=button id=remove>Remove</button><button type=button onclick="detail('+j+',1)">Add another</button>':''}</div></form><br>
${s.list.map(y=>'<div class="row entry"><span>'+names[y.person]+' · '+modes[y.mode]+'<br><small>'+E(y.color)+' · '+E(y.size)+' × '+y.qty+'</small></span><button onclick="detail('+j+',0,'+state.items.indexOf(y)+')">Edit</button></div>').join('')}</div></div>`)
for(let o of $('color').options){let v=o.value;o.value=v;if(retiredMap[s.t]?.[v])o.textContent+=' · Farewell'}
function preview(){let v=$('color').value,[u,z,h,generic]=s.d[v],img=$('big')
img.onerror=()=>{img.onerror=()=>{img.onerror=null;img.src=placeholder};img.src=u||placeholder}
img.src=v===Object.keys(s.d)[0]&&localPics.includes(s.i)?closetPhotos[s.i]:photo(u)||placeholder
$('sizes').innerHTML=opts(z);$('size').value=z.length===1?z[0]:z.length?'':'One size'
$('source').innerHTML=(retiredMap[s.t]?.[v]?'<a class=badge target=_blank rel=noopener href=https://comfrt.com/collections/clearance>Farewell · No restock</a><br>':'')+(generic?'<small>Style photo · color may vary</small><br>':'')+(h?'<a target=_blank rel=noopener href="https://comfrt.com/products/'+E(h)+'">View on Comfrt</a>':'')}
preview();$('color').onchange=preview;if(x)$('size').value=x.size
if(x)$('remove').onclick=()=>{if(confirm('Remove this entry?')){state.items.splice(state.items.indexOf(x),1);$('modal').close();save()}}
$('record').onsubmit=e=>{e.preventDefault();let entry={id:x?.id||uid(),style:s.i,color:$('color').value,size:$('size').value,person:$('person').selectedIndex+1,mode:$('mode').selectedIndex+1,qty:+$('qty').value,note:$('note').value}
if(x)Object.assign(x,entry);else state.items.unshift(entry)
chosen[s.i]=entry.color;$('modal').close();save()}
}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2)}
function custom(){show('<h2>Add a custom style</h2><form id=newStyle><label>Style name<input required maxlength=100 id=titleInput></label><label>Color<input required maxlength=70 id=shade></label><label>Photo link (optional)<input type=url pattern="https://.+" id=link placeholder="https://…"></label><button class=dark>Continue</button></form>')
$('newStyle').onsubmit=e=>{e.preventDefault();let id=uid();state.extra.unshift({id,title:$('titleInput').value,color:$('shade').value,url:$('link').value});$('q').value='';$('cat').selectedIndex=0;archiveOnly=false;view=0;save();detail(rows.findIndex(r=>r.i===id))}}
function backup(){show(`<h2>Transfer & backup</h2><p>Export both profiles or transfer a previous backup. On the hosted site, changes affect both people.</p><p>Merge adds new records and updates matching IDs from the file. Replace restores the entire backup, including removals.</p><div class=row><button class=dark id=out>Export backup</button><button onclick="restore(false)">Merge file</button><button onclick="restore(true)">Replace from file</button></div><input hidden type=file accept=".json" id=file>`)
$('out').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,...state})],{type:'application/json'}));a.download='Comfrt-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}}
function restore(replace){let f=$('file');f.value='';f.onchange=async()=>{try{
let b=JSON.parse(await f.files[0].text()),str=v=>typeof v==='string',id=v=>str(v)&&/^[a-z][a-z0-9]{6,40}$/.test(v)
if(b.version!==1||!b.extra.every(x=>id(x.id)&&[x.title,x.color,x.url].every(str)&&(!x.url||x.url.startsWith('https://')))||!b.items.every(x=>id(x.id)&&[1,2].includes(x.person)&&[1,2].includes(x.mode)&&Number.isInteger(x.qty)&&x.qty>0&&[x.size,x.color,x.note].every(str)&&(Number.isInteger(x.style)?Object.keys(Object.values(D)[x.style]).includes(x.color):b.extra.some(y=>y.id===x.style&&y.color===x.color))))throw Error()
if(!confirm((replace?'Replace both profiles with ':'Merge ')+b.items.length+' records?'))return
for(let k of ['items','extra'])state[k]=[...new Map([...(replace?[]:state[k]),...b[k]].map(x=>[x.id,x])).values()]
$('modal').close();save()}catch{alert('Choose a valid Comfrt Closet backup.')}};f.click()}
if(!cloud)window.onstorage=e=>{if(e.key===key&&e.newValue){$('modal').close();state=JSON.parse(e.newValue);render()}}
const empty={items:[],extra:[]}
let base=empty,busy=false,active=false
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function merge(remote,local,old){
let result={}
for(let k of ['items','extra']){
let before=new Map(old[k].map(x=>[x.id,x])),after=new Map(local[k].map(x=>[x.id,x])),out=new Map(remote[k].map(x=>[x.id,x]))
for(let id of before.keys())if(!after.has(id))out.delete(id)
for(let [id,x] of after)if(!equal(x,before.get(id)))out.set(id,x)
result[k]=[...out.values()]
}
return result
}
function statusText(t){$('sync').textContent=$('status').textContent=t}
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
let {data,error}=await client.from('cmfrt_closet').update({body:next,rev:rev+1}).eq('id',1).eq('rev',rev).select('rev').abortSignal(AbortSignal.timeout(12000))
if(error)throw error
if(!data.length)continue
}
let combined=merge(next,state,before)
base=next
localStorage.setItem(key+'base',JSON.stringify(base))
if(!equal(state,combined)){state=combined;localStorage.setItem(key,JSON.stringify(state));if(!$('modal').open)render();else $('modal').addEventListener('close',render,{once:true})}
if(equal(state,base)){statusText('Shared · Synced');return}
}
throw Error()
}catch{statusText('Sync paused · Retrying')}finally{busy=false}
}
const client=makeClient('https://yezhflsqgncywxapqauo.supabase.co','sb_publishable_VXUa9r4pr9TYxtBCOrn1ZQ_kZ-exzlZ',{auth:{storageKey:'cmfrt-session-v4',flowType:'pkce',detectSessionInUrl:false}})
let identity
async function readRemote(){
 const {data,error}=await client.from('cmfrt_closet').select('rev,body').eq('id',1).abortSignal(AbortSignal.timeout(12000)).maybeSingle()
 if(error)throw error
 if(!data)throw Error('This account does not have closet access. Choose a different Google account.')
 return data
}
async function start(user){
 identity=user.id
 key='cmfrt-cache-'+identity
 const {body}=await readRemote()
 let last=JSON.parse(localStorage.getItem(key+'base')||'null')
 let cached=JSON.parse(localStorage.getItem(key)||'null')
 state=last&&cached?merge(body,cached,last):structuredClone(body)
 base=body
 localStorage.setItem(key,JSON.stringify(state))
 localStorage.setItem(key+'base',JSON.stringify(base))
 active=true
 $('login').hidden=true;$('password').value='';$('closetApp').hidden=false
 render();statusText('Connecting…')
 client.channel('closet-v4').on('postgres_changes',{event:'UPDATE',schema:'public',table:'cmfrt_closet'},()=>syncNow()).subscribe()
 setInterval(syncNow,15000)
 document.addEventListener('visibilitychange',syncNow)
 window.addEventListener('online',syncNow)
 $('modal').addEventListener('close',syncNow)
 syncNow()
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
intro.textContent='Choose the Google account you use for our shared closet.'
const divider=document.createElement('p')
divider.className='meta'
divider.textContent='Or sign in with email'
intro.after(googleButton,divider)
function pending(v){googleButton.disabled=$('enter').disabled=v}
googleButton.onclick=async()=>{
 pending(true)
 $('message').textContent='Opening Google…'
 try{
  const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:'https://whatmod.com/cmfrt/',queryParams:{prompt:'select_account'}}})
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
