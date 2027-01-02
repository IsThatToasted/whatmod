const rightsMap={a:'Add',e:'Edit',d:'Delete',s:'Invite viewers'}
function wearerList(extra,shared){
 const list=shared?['Everyone','Brian','Ashley']:['Everyone','Me']
 for(const x of extra.filter(x=>x.kind==='wearer').sort((a,b)=>a.slot-b.slot))
 if(Number.isInteger(x.slot)&&x.slot>=list.length&&x.slot<=50)list[x.slot]=String(x.title).replace(/[^\p{L}\p{N} .’'-]/gu,'').slice(0,30)||'Profile '+x.slot
 return Array.from(list,(n,i)=>n||'Profile '+i)
}
function suggest(s,person,z){
 const style=fitStyles().find(a=>a.i===s.i)||s,type=fitType(style),p=fitProfile(person)
 const canonical=x=>fitSize(({SMALL:'S',MEDIUM:'M',LARGE:'L','X-LARGE':'XL','XX-LARGE':'2X'})[String(x).toUpperCase()]||x)
 function match(x){return x&&(z.length?z.find(a=>canonical(a)===canonical(x)):x)}
 const history=state.items.filter(a=>a.person===person&&a.mode===1)
 const own=history.filter(a=>a.style===s.i)
 const rec=fitRecommendation(style,p,fitFeedback(person,style))
 if(rec.level==='Your fit')return match(rec.size)?[match(rec.size),'Your fit feedback']:['','Check your fit notes']
 if(own.length&&match(own[0].size))return [match(own[0].size),'Last owned in this style']
 if(['Style chart','Brand chart','Estimated profile','Comparable estimate'].includes(rec.level)&&match(rec.size))return [match(rec.size),rec.level]
 if(['Check measurements','Outside chart'].includes(rec.level))return ['','Check measurements']
 if(['top','bottom','panty'].includes(type)){
 const similar=new Set(fitStyles().filter(a=>a.collection===style.collection&&a.cat===style.cat).map(a=>a.i))
 const votes=history.filter(a=>similar.has(a.style)&&match(a.size)).slice(0,8).map(a=>match(a.size))
 if(votes.length){const counts=votes.map(x=>votes.filter(y=>y===x).length),n=Math.max(...counts);if(n>votes.length/2)return [votes[counts.indexOf(n)],'Owned in this category']}
 if(match(p[type]))return [match(p[type]),'Usual size']
 }
 return z.length===1?[z[0],'Only listed size']:['','Choose a size']
}
function homeScreen(){
 const all=fitStyles(),index=new Map(all.map(x=>[x.i,x]))
 const list=state.items.filter(x=>!who||x.person===who)
 const count=m=>list.filter(x=>x.mode===m).reduce((n,x)=>n+x.qty,0)

 $('home12').innerHTML='<div class="hero12"><div><small>'+E(who?names[who]:names.length>2?'Shared collection':'Personal collection')+'</small><h1>'+ (who?(personal&&who===1?'My closet':E(names[who])+'’s closet'):names.length>2?'Our closet':'My closet')+'</h1><div class="totals"><b>'+count(1)+'</b> owned <b>'+count(2)+'</b> wanted</div><a href="#comfrt">Explore collections ↗</a></div><div class="look12">'+[original[0],original.find(x=>x.t==='Cloud Sweatpants'),streetStyles.find(x=>x.cat==='Tees')].map(x=>'<img alt="" src="'+E(firstPhoto(x,Object.keys(x.d)[0]))+'">').join('')+'</div></div><div class="shelves">'+[['comfrt','Comfrt'],['streetwear','Streetwear'],['vs','Victoria’s Secret']].map(([id,t])=>'<a href="'+collectionHref(id,'',1)+'">'+t+'<small>'+list.filter(x=>x.mode===1&&index.get(x.style)?.section===id).reduce((n,x)=>n+x.qty,0)+' owned · View owned ↗</small></a>').join('')+'</div><div class="bar"><h2>Recent pieces</h2><select id=recentMode aria-label="Filter recent pieces">'+opts(['All pieces','Owned','Wishlist'],modes[recentMode])+'</select></div><div class="grid">'+(list.filter(x=>index.has(x.style)&&(!recentMode||x.mode===recentMode)).slice(0,homeLimit).map(x=>{
 const a=index.get(x.style),c=Object.hasOwn(a.d,x.color)?x.color:Object.keys(a.d)[0]
 return '<article><div class="photo-frame"><button class=photo onclick="jumpItem('+state.items.indexOf(x)+')"><img loading=lazy alt="'+E(a.t)+'" src="'+E(firstPhoto(a,c)||placeholder)+'"></button>'+window.WearHistory.button([x])+'</div><b class=title>'+E(a.t)+'</b><small>'+E([names[x.person],x.color,x.size,modes[x.mode]].join(' · '))+'</small></article>'
 }).join('')||'<p class=empty>Browse a collection to add your first piece.</p>')+'</div>'+(list.filter(x=>!recentMode||x.mode===recentMode).length>homeLimit?'<button onclick="homeLimit+=24;homeScreen()">Show more</button>':'')
 $('recentMode').onchange=e=>{recentMode=e.target.selectedIndex;homeScreen()}
}
let recentMode=0,homeLimit=12
function jumpItem(i){
 const x=state.items[i],a=fitStyles().find(s=>s.i===x.style)
 window.addEventListener('hashchange',()=>{who=x.person;tab(x.mode);let j=rows.findIndex(s=>s.i===a.i);if(j>=0)detail(j,0,i)},{once:true})
 location.hash=collectionHref(a.section,a.brand||'',x.mode)
}
async function access(op,payload={}){
 const {data,error}=await client.rpc('closet_access12',{op,payload})
 if(error)throw Error(error.code==='23505'?'Already invited.':error.message)
 return data
}
async function attempt(fn){try{await fn()}catch(e){alert(e.message);$('modal').close()}}
function flags(v){return Object.keys(rightsMap).filter(k=>v.includes(k)).map(k=>rightsMap[k]).join(', ')||'View only'}
function checks(v=''){return Object.entries(rightsMap).map(([k,n])=>'<label class=check12><input type=checkbox name=rights value="'+k+'" '+(v.includes(k)?'checked':'')+'>'+n+'</label>').join('')}
function people12(){attempt(async()=>{
 const {invites}=await access('list'),members=await access('members')
 show('<h2>People & access</h2><h3>Wearer profiles</h3><p>'+names.slice(1).map(E).join(' · ')+'</p><form class=row id=wear><input required maxlength=30 placeholder="Name" aria-label="Wearer name"><button>Add profile</button></form><small>Profiles track sizes and pieces without granting login access.</small><h3>Invite to this closet</h3><p>Guests can see inventory, wishlists, item notes and wearer names. Fit profiles stay private to the original owners.</p><form id=invite12><input type=email required placeholder="Google account email" aria-label="Email">'+checks()+'<button class=dark>Invite in app</button></form><small>They sign in and open People to accept within 14 days. No email is sent.</small>'+members.map((m,i)=>'<form class=member12><b>'+E(m.email)+'</b> · '+(m.active?'Active':m.expired?'Expired':'Pending')+'<br>'+checks(m.rights)+'<button>Update</button> <button type=button id=rm'+i+'>Revoke</button></form>').join('')+'<h3>Shared with me</h3>'+invites.map((x,i)=>'<div class=entry>'+E(x.from)+' · '+flags(x.rights)+' <button id=open'+i+'>'+(x.accepted?'Open':'Accept')+'</button> <button id=leave'+i+'>'+(x.accepted?'Leave':'Decline')+'</button></div>').join(''))
 $('wear').onsubmit=e=>{e.preventDefault();let title=e.target.elements[0].value.trim();if(!/^[\p{L}\p{N} .’'-]+$/u.test(title)||names.includes(title)||names.length>50)return alert('Choose a unique name, up to 50 profiles.');state.extra.push({kind:'wearer',id:'profile'+names.length,slot:names.length,title,section:'people',color:'',url:''});$('modal').close();save()}
 function form(f,op,id){f.onsubmit=e=>{e.preventDefault();attempt(async()=>{await access(op,{id,email:op==='invite'?f.elements[0].value:undefined,rights:new FormData(f).getAll('rights').join('')});people12()})}}
 form($('invite12'),'invite')
 members.forEach((m,i)=>{form(document.querySelectorAll('.member12')[i],'rights',m.id);$('rm'+i).onclick=()=>attempt(async()=>{if(confirm('Revoke access?'))await access('remove',{id:m.id});people12()})})
 invites.forEach((x,i)=>{$('open'+i).onclick=()=>attempt(async()=>{if(!x.accepted)await access('accept',{id:x.id});guest(x.room)});$('leave'+i).onclick=()=>attempt(async()=>{if(confirm('Remove this invitation or leave this closet?'))await access('leave',{id:x.id});people12()})})
})}
function guest(room){attempt(async()=>{
 const g=await access('read',{room}),r=g.rights,n=wearerList(g.extra,room==='shared'),all=catalog13(g.extra)
 const label=a=>a.t+' · '+(a.line||a.cat||'Custom')+' · '+a.i
 show('<h2>Shared closet</h2><p>'+flags(r)+'</p><button id=back12>People</button> '+(r.includes('a')?'<button id=add12>Add piece</button>':'')+(r.includes('s')?'<button id=share12>Invite viewer</button>':'')+'<input type=search placeholder="Search pieces" id=filter12><div id=guestList></div>')
 $('back12').onclick=people12
 if(r.includes('s'))$('share12').onclick=()=>attempt(async()=>{const email=prompt('Viewer email · invite appears in People');if(email){await access('invite',{room,email});alert('Invitation added.')}})
 function editor(x){
 const a=x&&all.find(a=>a.i===x.style)
 show('<h2>'+E(x?a?.t||'Edit piece':'Add piece')+'</h2><form id=gform>'+(x?'':'<label>Style<select id=gstyle>'+opts(all.map(label))+'</select></label>')+'<label>For<select id=gperson>'+opts(n.slice(1),n[x?.person||1])+'</select></label><label>List<select id=gmode>'+opts(modes.slice(1),modes[x?.mode||1])+'</select></label><label>Color<select id=gcolor></select></label>'+sizeField15('gsize')+'<label>Quantity<input type=number required min=1 max=999 id=gqty value="'+(x?.qty||1)+'"></label><label>Notes<input id=gnote maxlength=500 value="'+E(x?.note)+'"></label><button class=dark>Save</button> <button type=button id=cancel12>Back</button></form>')
 const current=()=>x?a:all[$('gstyle').selectedIndex]
 function colors(){let s=current();$('gcolor').innerHTML=opts([...new Set([...Object.keys(s?.d||{}),...g.extra.filter(y=>y.kind==='variant'&&y.parent===s?.i).map(y=>y.color),x?.color].filter(Boolean))],x?.color)}
 const sizePicker=wireSize15('gsize')
 const updateSizes=(preferred)=>{const s=current(),listed=s?.d?.[$('gcolor').value]?.[1]||Object.values(s?.d||{})[0]?.[1]||[];sizePicker.update(sizeOptions15(s,listed),preferred)}
 colors();updateSizes(x?.size||'')
 $('gcolor').onchange=()=>updateSizes()
 if(!x)$('gstyle').onchange=()=>{colors();updateSizes()}
 $('cancel12').onclick=()=>guest(room)
 $('gform').onsubmit=e=>{e.preventDefault();if(!sizePicker.value)return alert('Choose a size or enter a custom size.');attempt(async()=>{await access(x?'edit':'add',{room,rev:g.rev,item:{id:x?.id||uid(),style:x?.style??current().i,mode:$('gmode').selectedIndex+1,person:$('gperson').selectedIndex+1,size:sizePicker.value,qty:+$('gqty').value,note:$('gnote').value,color:$('gcolor').value}});guest(room)})}
 }
 if(r.includes('a'))$('add12').onclick=()=>intake13({}, {room,data:g})
 function draw(){
 $('guestList').innerHTML=g.items.map((x,i)=>{const a=all.find(s=>s.i===x.style),t=[a?.t,n[x.person],modes[x.mode],x.color,x.size,'×'+x.qty,x.note].join(' · ');return norm(t).includes(norm($('filter12').value))?'<div class=entry><div class=guestPiece13>'+ (a&&Object.hasOwn(a.d,x.color)?'<img alt="" loading=lazy src="'+E(firstPhoto(a,x.color,g.extra)||placeholder)+'">':'')+'<span>'+E(t)+'</span></div>'+(r.includes('e')?'<button data-edit="'+i+'">Edit</button>':'')+(r.includes('d')?'<button data-del="'+i+'">Delete</button>':'')+'</div>':''}).join('')||'<p>No matching pieces.</p>'
 }
 $('filter12').oninput=draw;draw()
 $('guestList').onclick=e=>{const d=e.target.dataset;if(d.edit)editor(g.items[d.edit]);if(d.del&&confirm('Delete this piece?'))attempt(async()=>{await access('delete',{room,rev:g.rev,item:g.items[d.del]});guest(room)})}
})}
