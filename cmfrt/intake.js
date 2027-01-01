// Size selection preserves catalog labels and supports uncommon or previously saved sizes.
const otherSize15='__other_size__'
function sizeOptions15(style,listed=[]){
 const supplied=[...new Set((listed||[]).map(x=>String(x).trim()).filter(x=>x&&x.toLowerCase()!=='other'&&x!==otherSize15))]
 if(supplied.length)return supplied
 const alpha=['XXS','XS','S','M','L','XL','2X','3X','4X','5X','6X','7X','One size']
 const type=fitType(style||{cat:'',t:'',collection:''})
 if(type==='bra')return Array.from({length:13},(_,i)=>28+i*2).flatMap(b=>['AA','A','B','C','D','DD','DDD','F','G','H','I','J','K'].map(c=>b+c))
 if(type==='bottom'&&/denim|jeans|trouser|bottoms|other pants/i.test((style?.cat||'')+' '+(style?.t||'')))return alpha.concat(Array.from({length:15},(_,i)=>String(22+i*2)))
 if(style?.cat==='Footwear'||/\b(?:shoes?|sneakers?|slippers?|slides?)\b/i.test(style?.t||''))return ['One size',...Array.from({length:23},(_,i)=>String(4+i*.5))]
 if(style?.cat==='Kids')return alpha.concat(['2T','3T','4T','5T','6','7','8','10','12','14','16'])
 if(style?.cat==='Home')return ['One size','Twin','Twin XL','Full','Queen','King','California King','Standard']
 return alpha
}
function sizeField15(id,label='Size',hint='',required=true){
 return '<div class="sizeField15"><label for="'+id+'">'+E(label)+'<select id="'+id+'" '+(required?'required':'')+'><option value="">Choose size</option><option value="'+otherSize15+'">Other</option></select></label><label id="'+id+'CustomWrap" for="'+id+'Custom" hidden>Other size<input id="'+id+'Custom" disabled maxlength=24 placeholder="Enter custom size"></label>'+(hint?'<small id="'+hint+'"></small>':'')+'</div>'
}
function wireSize15(id,onManual=()=>{}){
 const select=$(id),custom=$(id+'Custom'),wrap=$(id+'CustomWrap')
 const get=()=>select.value===otherSize15?custom.value.trim():select.value
 function toggle(focus=false){
  const show=select.value===otherSize15,wasHidden=wrap.hidden
  wrap.hidden=!show;custom.disabled=!show;custom.required=show
  if(focus&&show&&wasHidden)custom.focus?.()
 }
 function update(values,preferred){
  const keep=preferred===undefined,wasOther=keep&&select.value===otherSize15
  const value=keep?get():String(preferred??'')
  const choices=[...new Set(values)].filter(v=>v&&v!==otherSize15)
  select.innerHTML='<option value="">Choose size</option>'+choices.map(v=>'<option value="'+E(v)+'">'+E(v)+'</option>').join('')+'<option value="'+otherSize15+'">Other</option>'
  const matched=choices.find(v=>v===value)||choices.find(v=>v.toLowerCase()===value.toLowerCase())
  if(wasOther||value&&!matched){select.value=otherSize15;custom.value=value}
  else{select.value=matched||'';custom.value=''}
  toggle()
 }
 function changed(){toggle(true);onManual()}
 select.oninput=changed;select.onchange=changed;custom.oninput=onManual
 toggle()
 return {update,get value(){return get()}}
}
// Catalog intake, matching, and private photo previews.
const photoBucket13='closet-photos', photoPrefix13='closet-photo:'
const photoRef13=/^closet-photo:(shared|[a-f0-9-]{36})\/[a-f0-9-]{36}\.jpg$/
const photoCache13=new Map()
function privatePhoto13(url){
 if(!photoRef13.test(url||''))return url
 return placeholder+'#photo13='+encodeURIComponent(url)
}
function safePhoto13(url){
 if(!url)return true
 if(photoRef13.test(url))return true
 try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password&&url.length<=2048}catch{return false}
}
function publicImage13(url){
 return url&&safePhoto13(url)&&!photoRef13.test(url)
}
function hydratePhotos13(root){
 const imgs=root?.matches?.('img')?[root]:root?.querySelectorAll?.('img[src*="#photo13="]')||[]
 for(const img of imgs){
  const before=img.getAttribute('src')||'',idx=before.indexOf('#photo13=')
  if(idx<0)continue
  let ref;try{ref=decodeURIComponent(before.slice(idx+9))}catch{continue}
  if(!photoRef13.test(ref))continue
  if(!photoCache13.has(ref)){
   const promise=client.storage.from(photoBucket13).download(ref.slice(photoPrefix13.length)).then(({data,error})=>{
    if(error||!data)throw Error('Photo unavailable')
    return URL.createObjectURL(data)
   }).catch(()=>{photoCache13.delete(ref);return null})
   photoCache13.set(ref,promise)
  }
  photoCache13.get(ref).then(src=>{if(img.isConnected&&img.getAttribute('src')===before){if(src)img.src=src;else img.src=placeholder}})
 }
}
function startPhotos13(){
 if(typeof MutationObserver==='undefined')return
 const observer=new MutationObserver(records=>{
  for(const r of records){if(r.type==='attributes')hydratePhotos13(r.target);else for(const n of r.addedNodes)if(n.nodeType===1)hydratePhotos13(n)}
 })
 observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src']})
 hydratePhotos13(document.body)
}
function loadImage13(url){
 return new Promise((resolve,reject)=>{const img=new Image();img.referrerPolicy='no-referrer'
  const timeout=setTimeout(()=>reject(Error('The image took too long to load. Try another link or upload a file.')),15000)
  img.onload=()=>{clearTimeout(timeout);resolve(img)};img.onerror=()=>{clearTimeout(timeout);reject(Error('This photo could not be opened. Try JPEG, PNG or WebP, or a direct image link.'))};img.src=url})

}
async function compressPhoto13(file){
 if(!file||file.size>30*1024*1024||file.size===0)throw Error('Choose an image under 30 MB.')
 const url=URL.createObjectURL(file)
 try{
  const im=await loadImage13(url),canvas=document.createElement('canvas')
  if(!im.naturalWidth||!im.naturalHeight)throw Error('This image has no pixels.')
  let factor=Math.min(1,1000/Math.max(im.naturalWidth,im.naturalHeight))
  for(let pass=0;pass<4;pass++){
   canvas.width=Math.max(1,Math.round(im.naturalWidth*factor));canvas.height=Math.max(1,Math.round(im.naturalHeight*factor))
   const ctx=canvas.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(im,0,0,canvas.width,canvas.height)
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.83-pass*.12))
   if(blob&&blob.size<=490*1024)return blob
   factor*=.74
  }
  throw Error('Could not compress the photo. Try a smaller image.')
 }finally{URL.revokeObjectURL(url)}
}
async function uploadPhoto13(room,blob){
 const path=room+'/'+crypto.randomUUID()+'.jpg'
 const {error}=await client.storage.from(photoBucket13).upload(path,blob,{contentType:'image/jpeg',upsert:false,cacheControl:'3600'})
 if(error)throw Error('Photo upload failed. '+(error.message||'Please try again.'))
 const ref=photoPrefix13+path
 photoCache13.set(ref,Promise.resolve(URL.createObjectURL(blob)))
 return ref
}
function room13(){return personal?identity:'shared'}
function knownBrands13(extra){return labels.map((title,i)=>({title,id:'b'+i})).concat(extra.filter(x=>x.kind==='brand'))}
function catalog13(extra=state.extra){
 const bs=knownBrands13(extra)
 const all=original.map(s=>({...s,section:'comfrt',collection:'Comfrt'}))
  .concat(streetStyles.map(s=>({...s,section:'streetwear'})),vsStyles.map(s=>({...s,section:'vs',collection:'Victoria’s Secret'})))
  .concat(extra.filter(x=>!x.kind&&['comfrt','vs','streetwear'].includes(x.section||'comfrt')).map(x=>({
   i:x.id,t:x.title,section:x.section||'comfrt',brand:x.brand||'',collection:x.section==='vs'?'Victoria’s Secret':x.section==='streetwear'?bs.find(b=>b.id===x.brand)?.title||'Streetwear':'Comfrt',
   line:x.section==='streetwear'?bs.find(b=>b.id===x.brand)?.title||x.line||'':x.line||'',number:x.number||'',cat:x.cat||'Custom',archive:x.archive,d:{[x.color]:[x.url,Array.isArray(x.catalogSizes)?x.catalogSizes:[],x.source||'']}
  })))
 const lookup=new Map(all.map(s=>[s.i,s]))
 for(const x of extra.filter(x=>x.kind==='variant')){
  const s=lookup.get(x.parent);if(!s||Object.hasOwn(s.d,x.color))continue
  s.d={...s.d,[x.color]:[x.url,Array.isArray(x.catalogSizes)?x.catalogSizes:Object.values(s.d)[0]?.[1]||[],x.source||'']}
 }
 return all
}
function categories13(sec,extra){
 const defaults=sec==='vs'?[...vsOrder.filter(x=>x!=='Other'),'Bras','Lingerie','Sleepwear','Swimwear','Tops','Bottoms','Accessories','Other']:sec==='streetwear'?['Sweatpants','Sweat shorts','Denim','Bottoms','Hoodies','Sweatshirts & crews','Tees','Tops','Outerwear','Headwear','Accessories','Footwear','Other']:order
 return [...new Set([...defaults,...extra.filter(x=>!x.kind&&(x.section||'comfrt')===sec).map(x=>x.cat||'Custom')])]
}
function clean13(s){return norm(String(s||'')).replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
function same13(a,b){return clean13(a)===clean13(b)}
function match13(all,sec,b,query,cat){
 const q=clean13(query),terms=q.split(' ').filter(Boolean)
 if(!q)return []
 return all.filter(s=>s.section===sec&&(sec!=='streetwear'||!b||s.brand===b)).map(s=>{
  const title=clean13(s.t),number=clean13(s.number),hay=clean13([s.t,s.line,s.number,s.cat].join(' '))
  const exact=title===q||number&&number===q
  if(!exact&&!terms.every(t=>hay.includes(t)))return null
  return {s,score:(exact?100:title.startsWith(q)?60:title.includes(q)?40:10)+(s.cat===cat?3:0)}
 }).filter(Boolean).sort((a,b)=>b.score-a.score||a.s.t.localeCompare(b.s.t)).slice(0,8).map(x=>x.s)
}
function lookupURL13(brand,title,color,number){
 return 'https://www.google.com/search?tbm=isch&q='+encodeURIComponent([brand,title,color,number,'clothing'].filter(Boolean).join(' '))
}
function linkCheck13(input,button,message,img){
 $(button).onclick=async()=>{
  const field=$(input),url=field.value.trim(),out=$(message),btn=$(button),pr=$(img)
  if(!publicImage13(url)){out.textContent='Paste a direct HTTPS image link.';return}
  btn.disabled=true;out.textContent='Checking image…'
  try{await loadImage13(url);if(!field.isConnected||field.value.trim()!==url)return;pr.referrerPolicy='no-referrer';pr.src=url;pr.hidden=false;out.textContent='Image loaded. Ready to use.'}
  catch(e){if(field.isConnected){out.textContent=e.message;pr.hidden=true}}finally{btn.disabled=false}
 }
}
function photoFields13(id){
 return '<div class="intakePhoto13"><img id="'+id+'image" alt="Selected preview" hidden><div><b>Product photo</b><p>Take a picture or choose a photo. You can replace it with a catalog image later.</p><div class="row intakePhotoButtons13"><button type=button id="'+id+'cameraBtn">📷 Take photo</button><button type=button id="'+id+'fileBtn">Choose image</button><button type=button id="'+id+'clear" hidden>Remove</button></div><input type=file accept="image/*" capture="environment" id="'+id+'camera" hidden><input type=file accept="image/*" id="'+id+'file" hidden><small id="'+id+'message" role=status></small></div></div>'
}
function wirePhoto13(id){
 let blob=null,temp='',pending=false,generation=0
 const message=$(id+'message'),img=$(id+'image'),clear=$(id+'clear')
 function remove(){generation++;pending=false;blob=null;if(temp)URL.revokeObjectURL(temp);temp='';img.hidden=true;img.removeAttribute('src');clear.hidden=true;message.textContent=''}
 async function choose(input){
  const file=input.files?.[0];input.value='';if(!file)return
  const prev=++generation;pending=true;message.textContent='Preparing your photo…'
  try{
   const compressed=await compressPhoto13(file);if(prev!==generation||!img.isConnected)return
   if(temp)URL.revokeObjectURL(temp);blob=compressed;temp=URL.createObjectURL(blob);img.src=temp;img.hidden=false;clear.hidden=false
   message.textContent='Photo ready · '+Math.ceil(blob.size/1024)+' KB'
  }catch(e){if(prev===generation)message.textContent=e.message}finally{if(prev===generation)pending=false}
 }
 $(id+'cameraBtn').onclick=()=>$(id+'camera').click()
 $(id+'fileBtn').onclick=()=>$(id+'file').click()
 $(id+'camera').onchange=e=>choose(e.target)
 $(id+'file').onchange=e=>choose(e.target)
 clear.onclick=remove
 $('modal').addEventListener('close',remove,{once:true})
 return {get blob(){return blob},get pending(){return pending},remove,dispose:remove}
}
function initial13(ctx,extra,wearers){
 const sec=ctx?.section&&['streetwear','vs','comfrt'].includes(ctx.section)?ctx.section:'comfrt'
 const b=sec==='streetwear'&&knownBrands13(extra).some(x=>x.id===ctx?.brand)?ctx.brand:''
 return {sec,b,cat:categories13(sec,extra).includes(ctx?.cat)?ctx.cat:'',wearer:ctx?.who>0&&ctx.who<wearers.length?ctx.who:sec==='vs'&&wearers[2]&&wearers[1]==='Brian'?2:1,mode:ctx?.mode===2?2:1}
}
function intake13(ctx={},guestCtx=null){
 const extra=guestCtx?.data.extra||state.extra,wearers=guestCtx?wearerList(extra,guestCtx.room==='shared'):names
 const defaults=initial13(ctx,extra,wearers),all=catalog13(extra),bs=knownBrands13(extra)
 let selected=null,manualSize=false,changing=false,uploadRecord=null,saving=false
 const draftItemId=uid(),draftStyleId=uid(),draftBrandId=uid()
 show('<div class="intake13"><h2>Add a piece</h2><p class="intakeIntro13">Log a piece you own or want. Match it to a catalog style if you know it.</p><form id=intakeForm13>'+
 photoFields13('intakePhoto13')+
 '<div class="intakeGrid13"><label>Collection<select id=intakeSection13><option value=comfrt>Comfrt</option><option value=streetwear>Streetwear</option><option value=vs>Victoria’s Secret</option></select></label><label id=intakeBrandWrap13 hidden>Brand<select id=intakeBrand13></select></label><label id=intakeNewBrandWrap13 hidden>New brand<input id=intakeNewBrand13 maxlength=60 placeholder="Brand name"></label><label>Category<select id=intakeCat13></select></label><label id=intakeNewCatWrap13 hidden>New category<input id=intakeNewCat13 maxlength=80 placeholder="e.g. Dresses"></label></div>'+
 '<label>Style name or style number<input id=intakeTitle13 maxlength=100 required placeholder="e.g. Signature Hoodie" autocomplete=off></label><div id=intakeMatches13 aria-live=polite></div><div id=intakeSelected13 hidden></div>'+
 '<div class="intakeGrid13"><label>Color or print<input id=intakeColor13 required maxlength=90 placeholder="e.g. Black" list=intakeColors13><datalist id=intakeColors13></datalist></label><label>For<select id=intakePerson13>'+opts(wearers.slice(1),wearers[defaults.wearer])+'</select></label><label>List<select id=intakeMode13>'+opts(modes.slice(1),modes[defaults.mode])+'</select></label>'+sizeField15('intakeSize13','Size','intakeSizeHint13')+'<label>Quantity<input type=number id=intakeQty13 min=1 max=999 value=1 required></label></div>'+
 '<details class=intakeMore13><summary>More details &amp; web preview</summary><div class="intakeGrid13"><label>Collection / release<input id=intakeLine13 maxlength=60 placeholder="Optional"></label><label>Style number<input id=intakeNumber13 maxlength=35 placeholder="Optional"></label><label>Status<select id=intakeArchive13><option value=0>Current / unknown</option><option value=1>Discontinued</option></select></label></div><div class="row intakePhotoButtons13"><a class=btn id=intakeSearch13 target=_blank rel=noopener>Search for a product image ↗</a></div><label>Image link (optional)<input id=intakeUrl13 type=url maxlength=2048 placeholder="https://…" pattern="https://.+"></label><button type=button id=intakeLinkCheck13>Check image link</button><small id=intakeLinkMessage13 role=status></small><img hidden id=intakeLinkImage13 class=linkImage13 alt="Web image preview"><small>An image link takes priority over a photo. Uploaded photos stay private in your closet.</small><label>Notes<input id=intakeNote13 maxlength=500 placeholder="Fit, price, where you bought it…"></label></details>'+
 '<p id=intakeStatus13 class=intakeStatus13 role=status></p><div class="intakeFooter13"><button class=dark id=intakeSave13>Save piece</button><button type=button id=intakeCancel13>Cancel</button></div></form></div>')
 const sec=$('intakeSection13'),brandSel=$('intakeBrand13'),cat=$('intakeCat13'),title=$('intakeTitle13'),color=$('intakeColor13'),person=$('intakePerson13'),form=$('intakeForm13'),status=$('intakeStatus13'),p=wirePhoto13('intakePhoto13')
 const sizePicker=wireSize15('intakeSize13',()=>{manualSize=true;$('intakeSizeHint13').textContent=''})
 linkCheck13('intakeUrl13','intakeLinkCheck13','intakeLinkMessage13','intakeLinkImage13')
 const opt=(value,label)=>'<option value="'+E(value)+'">'+E(label)+'</option>'
 const selBrand=()=>brandSel.value==='__new'?'':brandSel.value
 const brandName=()=>sec.value==='streetwear'?(bs.find(x=>x.id===selBrand())?.title||$('intakeNewBrand13').value.trim()):sec.value==='vs'?'Victoria’s Secret':'Comfrt'
 const categoryValue=()=>cat.value==='__new'?$('intakeNewCat13').value.trim():cat.value
 function fields(catValue='',bVal=''){
  $('intakeBrandWrap13').hidden=sec.value!=='streetwear'
  brandSel.innerHTML=opt('','Choose a brand')+bs.map(x=>opt(x.id,x.title)).join('')+opt('__new','＋ New brand')
  brandSel.value=bVal||''
  $('intakeNewBrandWrap13').hidden=brandSel.value!=='__new'
  cat.innerHTML=opt('','Choose a category')+categories13(sec.value,extra).map(x=>opt(x,x)).join('')+opt('__new','＋ New category')
  cat.value=catValue||''
  $('intakeNewCatWrap13').hidden=cat.value!=='__new'
 }
 function searchLink(){ $('intakeSearch13').href=lookupURL13(brandName(),selected?.t||title.value,color.value,$('intakeNumber13').value) }
 function available(){
  return selected?(selected.d[color.value]?.[1]||Object.values(selected.d)[0]?.[1]||[]):[]
 }
 function updateSize(){
  const availableSizes=available(),s=selected||{i:'new',t:title.value,cat:categoryValue(),collection:brandName(),d:{}}
  const choices=sizeOptions15(s,availableSizes)
  if(manualSize){sizePicker.update(choices);return}
  let rec=['','Choose or type your size']
  if(!guestCtx){rec=suggest(s,person.selectedIndex+1,availableSizes)}
  else{
   const prior=guestCtx.data.items.find(x=>x.mode===1&&x.person===person.selectedIndex+1&&x.style===selected?.i)
   if(prior&&(!availableSizes.length||availableSizes.some(a=>fitSize(a)===fitSize(prior.size))))rec=[availableSizes.find(a=>fitSize(a)===fitSize(prior.size))||prior.size,'Previously owned in this style']
  }
  if(!rec[0]&&fitType(s)==='special'&&availableSizes.length===1)rec=[availableSizes[0],'Only listed size']
  sizePicker.update(choices,rec[0]||'');$('intakeSizeHint13').textContent=rec[1]
 }
 function matches(){
  if(selected)return
  const results=brandSel.value==='__new'&&sec.value==='streetwear'?[]:match13(all,sec.value,selBrand(),title.value,categoryValue())
  $('intakeMatches13').innerHTML=results.length?'<small class=intakeMatchTitle13>Catalog matches · tap to use</small><div class=intakeMatches13>'+results.map((s,i)=>{
   const c=Object.keys(s.d)[0]
   return '<button class=intakeMatch13 type=button data-match="'+i+'"><img loading=lazy alt="" src="'+E(firstPhoto(s,c,extra)||placeholder)+'"><span><b>'+E(s.t)+'</b><small>'+E([s.cat,s.number,Object.keys(s.d).length+' colors'].filter(Boolean).join(' · '))+'</small></span><span>›</span></button>'
  }).join('')+'</div>':''
  $('intakeMatches13').onclick=e=>{const btn=e.target.closest?.('[data-match]');if(btn)selectStyle(results[+btn.dataset.match])}
 }
 function selectStyle(s){
  selected=s;changing=true;title.value=s.t;sec.value=s.section;fields(s.cat,s.brand);$('intakeLine13').value=s.line||'';$('intakeNumber13').value=s.number||'';$('intakeArchive13').value=s.archive?'1':'0'
  $('intakeColors13').innerHTML=opts(Object.keys(s.d))
  const existing=Object.keys(s.d).find(c=>same13(c,color.value));if(existing)color.value=existing;else if(Object.keys(s.d).length===1&&!color.value)color.value=Object.keys(s.d)[0]
  const c=Object.keys(s.d).find(c=>same13(c,color.value))||Object.keys(s.d)[0]
  $('intakeSelected13').hidden=false;$('intakeSelected13').innerHTML='<div class=intakeMatch13><img alt="" src="'+E(firstPhoto(s,c,extra)||placeholder)+'"><span><b>Using '+E(s.t)+'</b><small>Type a listed color or enter a new one.</small></span><button type=button id=intakeUnmatch13>Change</button></div>'
  $('intakeUnmatch13').onclick=()=>{clearMatch();matches();updateSize();title.focus()}
  $('intakeMatches13').innerHTML='';changing=false;updateSize();searchLink()
 }
 function clearMatch(){selected=null;$('intakeSelected13').hidden=true;$('intakeColors13').innerHTML=''}
 function changeContext(){if(!changing)clearMatch();matches();updateSize();searchLink()}
 sec.value=defaults.sec;fields(defaults.cat,defaults.b)
 sec.onchange=()=>{fields();changeContext()}
 brandSel.onchange=()=>{$('intakeNewBrandWrap13').hidden=brandSel.value!=='__new';changeContext()}
 cat.onchange=()=>{$('intakeNewCatWrap13').hidden=cat.value!=='__new';changeContext()}
 $('intakeNewBrand13').oninput=changeContext;$('intakeNewCat13').oninput=changeContext
 title.oninput=()=>{clearMatch();matches();updateSize();searchLink()}
 title.onblur=()=>{
  if(cat.value||selected||!title.value.trim())return
  const t=title.value
  let guess=sec.value==='comfrt'?category(t):sec.value==='vs'?(/bra(?:lette)?\b/i.test(t)?'Bras':/thong/i.test(t)?'Thongs':/bikini/i.test(t)?'Bikinis':/boyshort/i.test(t)?'Shorties & Boyshorts':/cheek/i.test(t)?'Cheekies':''):/hoodie/i.test(t)?'Hoodies':/sweatpant|jogger/i.test(t)?'Sweatpants':/tee|shirt/i.test(t)?'Tees':/jacket|coat/i.test(t)?'Outerwear':/sweatshirt|crewneck/i.test(t)?'Sweatshirts & crews':''
  if(guess&&guess!=='Tanks & more'&&categories13(sec.value,extra).includes(guess)){cat.value=guess;updateSize()}
 }
 color.oninput=()=>{updateSize();searchLink()}
 $('intakeNumber13').oninput=searchLink
 person.onchange=()=>{manualSize=false;updateSize()}
 $('intakeCancel13').onclick=()=>{if(!saving){p.dispose();if(guestCtx)guest(guestCtx.room);else $('modal').close()}}
 if(ctx.style!==undefined){const pre=all.find(s=>s.i===ctx.style);if(pre)selectStyle(pre)}
 updateSize();searchLink()
 form.onsubmit=async e=>{
  e.preventDefault();if(saving)return
  status.textContent=''
  const secVal=sec.value,catVal=categoryValue(),rawTitle=title.value.trim(),rawColor=color.value.trim(),sizeVal=sizePicker.value,url=$('intakeUrl13').value.trim(),room=guestCtx?.room||room13()
  let b=selBrand(),newBrand=$('intakeNewBrand13').value.trim(),s=selected
  if(!rawTitle||!rawColor||!sizeVal)return status.textContent='Enter a style, color and size.'
  if(secVal==='streetwear'&&!b&&(!newBrand||brandSel.value!=='__new'))return status.textContent='Choose a brand or enter a new one.'
  if(!s){
   const existing=all.find(x=>x.section===secVal&&(secVal!=='streetwear'||x.brand===b)&&(same13(x.t,rawTitle)||x.number&&same13(x.number,rawTitle)))
   if(existing){selectStyle(existing);status.textContent='Found this style in the catalog. Check the color and size, then save.';return}
  }
  if(!s&&!catVal)return status.textContent='Choose a category or enter a custom category.'
  if(!s&&secVal==='streetwear'&&!b&&bs.some(x=>same13(x.title,newBrand)))return status.textContent='This brand already exists. Choose it from the list.'
  if(url&&!publicImage13(url))return status.textContent='Enter a direct HTTPS image link.'
  if(p.pending)return status.textContent='Wait for the photo to finish preparing.'
  const extras=[],matchedColor=s&&Object.keys(s.d).find(c=>same13(c,rawColor)),finalColor=matchedColor||rawColor
  const id=s?.i??draftStyleId,usePhoto=!(guestCtx&&s&&matchedColor)
  if(guestCtx&&s&&matchedColor&&(p.blob||url)&&!confirm('This color already has a catalog entry. Add the piece using its existing preview?'))return
  if(!guestCtx&&s&&matchedColor&&window.ClosetThemes?.confirmDuplicate({style:id,color:finalColor,size:sizeVal,person:person.selectedIndex+1,mode:$('intakeMode13').selectedIndex+1})===false)return
  saving=true;$('intakeSave13').disabled=true;$('intakeCancel13').disabled=true
  try{
   let img=usePhoto?url:''
   if(usePhoto&&p.blob&&!url){
    status.textContent='Uploading private photo…'
    if(uploadRecord?.blob!==p.blob)uploadRecord={blob:p.blob,ref:await uploadPhoto13(room,p.blob)}
    img=uploadRecord.ref
   }
   if(!form.isConnected)return
   if(secVal==='streetwear'&&!b){b=draftBrandId;extras.push({id:b,title:newBrand,kind:'brand',color:'',url:''})}
   if(!s)extras.push({id,title:rawTitle,section:secVal,brand:secVal==='streetwear'?b:'',cat:catVal,color:finalColor,url:img,line:$('intakeLine13').value.trim(),number:$('intakeNumber13').value.trim(),archive:$('intakeArchive13').value==='1'})
   else if(!matchedColor)extras.push({id:uid(),kind:'variant',parent:id,title:s.t,color:finalColor,url:img})
   else if(img&&!guestCtx)extras.push({id:uid(),kind:'preview',parent:id,title:s.t,color:finalColor,url:img})
   const item={id:draftItemId,style:id,color:finalColor,size:sizeVal,person:person.selectedIndex+1,mode:$('intakeMode13').selectedIndex+1,qty:+$('intakeQty13').value,note:$('intakeNote13').value}
   if(guestCtx){
    status.textContent='Saving to the shared closet…'
    await access('add_catalog',{room,rev:guestCtx.data.rev,item,extras})
    p.dispose();guest(room);return
   }
   if(extras.some(x=>x.kind==='preview'))state.extra=state.extra.filter(x=>!(x.kind==='preview'&&x.parent===id&&x.color===finalColor))
   state.extra.unshift(...extras);state.items.unshift(item);chosen[id]=finalColor
   p.dispose();$('modal').close()
   // Preserve the selected wearer and list when possible, and jump to the new piece's collection.
   section=secVal;brand=section==='streetwear'?b:'';categorySet=categories13(section,state.extra)
   history.replaceState(null,'',collectionHref(section,brand,item.mode))
   $('cat').innerHTML='<option>All categories</option>'+opts(categorySet);$('cat').value=catVal||s?.cat||'All categories'
   $('line').innerHTML='<option>All collections</option>'+opts([...new Set(vsStyles.map(x=>x.line))].sort());$('line').selectedIndex=0
   $('q').value='';$('sort').selectedIndex=0;archiveOnly=false;view=item.mode
   if(who&&who!==item.person)who=item.person
   limit=64;save()
  }catch(error){
   if(guestCtx){
    try{
     const fresh=await access('read',{room})
     if(fresh.items.some(x=>x.id===draftItemId)){p.dispose();guest(room);return}
     guestCtx.data.rev=fresh.rev
    }catch{}
   }
   status.textContent=error.message||'Could not save. Try again.'
  }finally{saving=false;if(form.isConnected){$('intakeSave13').disabled=false;$('intakeCancel13').disabled=false}}
 }
 // Call synchronously from the Add button so supported mobile browsers can open the rear camera.
 if(ctx.camera!==false&&typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches)$('intakePhoto13camera').click()
}
function previewEditor13(style,color){
 const old=state.extra.find(x=>x.kind==='preview'&&x.parent===style.i&&x.color===color)
 show('<h2>Update preview</h2><p>'+E(style.t)+' · '+E(color)+'</p><img class=previewLarge13 alt="Current preview" src="'+E(firstPhoto(style,color)||placeholder)+'"><form id=previewForm13>'+photoFields13('previewPhoto13')+'<a class=btn target=_blank rel=noopener href="'+E(lookupURL13(style.collection||style.line||'Comfrt',style.t,color,style.number))+'">Find product image ↗</a><label>Direct image link<input type=url id=previewUrl13 maxlength=2048 placeholder="https://…" pattern="https://.+"></label><button type=button id=previewLinkCheck13>Check image link</button><small id=previewLinkMessage13 role=status></small><img id=previewLinkImage13 hidden class=linkImage13 alt="Web image preview"><p id=previewStatus13 role=status></p><div class=row><button class=dark id=previewSave13>Save preview</button>'+(old?'<button type=button id=previewReset13>Restore original</button>':'')+'</div></form>')
 linkCheck13('previewUrl13','previewLinkCheck13','previewLinkMessage13','previewLinkImage13')
 const p=wirePhoto13('previewPhoto13'),form=$('previewForm13'),status=$('previewStatus13')
 const reset=()=>{state.extra=state.extra.filter(x=>!(x.kind==='preview'&&x.parent===style.i&&x.color===color))}
 if(old)$('previewReset13').onclick=()=>{reset();p.dispose();$('modal').close();save()}
 form.onsubmit=async e=>{e.preventDefault();let url=$('previewUrl13').value.trim()
 if((url&&!publicImage13(url))||(!url&&!p.blob)||p.pending){status.textContent='Choose a photo or paste a direct HTTPS image link.';return}
 $('previewSave13').disabled=true
 try{if(!url){status.textContent='Uploading private photo…';url=await uploadPhoto13(room13(),p.blob)}
 if(!form.isConnected)return
 reset();state.extra.unshift({id:uid(),kind:'preview',parent:style.i,title:style.t,color,url})
 p.dispose();$('modal').close();save()
 }catch(error){status.textContent=error.message||'Could not save the preview.'}finally{if(form.isConnected)$('previewSave13').disabled=false}
 }
}
function editCatalog13(id){
 const x=state.extra.find(x=>!x.kind&&x.id===id);if(!x)return
 const bs=streetBrands(),opt=(v,n)=>'<option value="'+E(v)+'">'+E(n)+'</option>'
 show('<h2>Edit catalog details</h2><p>Changes apply to this style and its logged pieces. Colors, sizes and photos stay attached.</p><form id=editCatalogForm13><label>Style name<input required id=editTitle13 maxlength=100 value="'+E(x.title)+'"></label><div class=intakeGrid13><label>Collection<select id=editSection13>'+opt('comfrt','Comfrt')+opt('streetwear','Streetwear')+opt('vs','Victoria’s Secret')+'</select></label><label id=editBrandWrap13>Brand<select id=editBrand13>'+opt('','Choose brand')+bs.map(b=>opt(b.id,b.title)).join('')+'</select></label><label>Category<select id=editCat13></select></label><label id=editCustomCatWrap13 hidden>New category<input id=editCustomCat13 maxlength=80></label><label>Release<input id=editLine13 maxlength=60 value="'+E(x.line)+'"></label><label>Style number<input id=editNumber13 maxlength=35 value="'+E(x.number)+'"></label><label>Status<select id=editArchive13>'+opt('0','Current / unknown')+opt('1','Discontinued')+'</select></label></div><p id=editCatalogStatus13 role=status></p><button class=dark>Save style details</button></form>')
 const sec=$('editSection13'),cat=$('editCat13'),b=$('editBrand13')
 function fields(initial=''){
  $('editBrandWrap13').hidden=sec.value!=='streetwear'
  cat.innerHTML=opt('','Choose category')+categories13(sec.value,state.extra).map(c=>opt(c,c)).join('')+opt('__new','＋ New category')
  cat.value=initial||'';$('editCustomCatWrap13').hidden=cat.value!=='__new'
 }
 sec.value=x.section||'comfrt';b.value=x.brand||'';$('editArchive13').value=x.archive?'1':'0';fields(x.cat||'Custom')
 sec.onchange=()=>fields();cat.onchange=()=>$('editCustomCatWrap13').hidden=cat.value!=='__new'
 $('editCatalogForm13').onsubmit=e=>{
  e.preventDefault()
  const title=$('editTitle13').value.trim(),category=cat.value==='__new'?$('editCustomCat13').value.trim():cat.value,newBrand=sec.value==='streetwear'?b.value:''
  if(!title||!category||sec.value==='streetwear'&&!newBrand)return $('editCatalogStatus13').textContent='Choose a style name, category and brand.'
  if(catalog13().some(a=>a.i!==id&&a.section===sec.value&&(sec.value!=='streetwear'||a.brand===newBrand)&&same13(a.t,title)))return $('editCatalogStatus13').textContent='A style with this name already exists in that collection. Use a distinct name.'
  Object.assign(x,{title,cat:category,section:sec.value,brand:newBrand,line:$('editLine13').value.trim(),number:$('editNumber13').value.trim(),archive:$('editArchive13').value==='1'})
  for(const a of state.extra)if(a.parent===id&&(a.kind==='variant'||a.kind==='preview'))a.title=title
  $('modal').close();history.replaceState(null,'',collectionHref(sec.value,newBrand,view));route();save()
 }
}
