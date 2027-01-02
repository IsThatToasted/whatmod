/* Wear history belongs to the closet, not the signed-in user's theme preferences. */
(function(root){
'use strict';
const KIND='wear-log',validItem=id=>/^[a-zA-Z0-9_-]{1,100}$/.test(String(id??''));
function validDay(d){if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d))return false;const a=new Date(d+'T00:00:00Z');return !isNaN(+a)&&a.toISOString().slice(0,10)===d}
function today(now=new Date()){return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')}
const key=(id,day)=>KIND+':'+id+':'+day;
function owned(items,id){return items.find(x=>String(x.id)===String(id)&&Number(x.mode)===1&&Number(x.qty)>0)}
function read(extra){const map=new Map();for(const x of extra||[])if(x.kind===KIND&&validItem(x.item)&&validDay(x.day)&&x.id===key(x.item,x.day)){map.set(x.id,x)}return map}
function index(extra){const map=new Map();for(const row of read(extra).values())if(!row.removed){if(!map.has(row.item))map.set(row.item,[]);map.get(row.item).push(row)}for(const rows of map.values())rows.sort((a,b)=>b.day.localeCompare(a.day)||String(b.at||'').localeCompare(String(a.at||'')));return map}
function write(closet,id,day,on,at=new Date().toISOString()){
 id=String(id??'');if(!validItem(id)||!validDay(day)||!owned(closet.items,id))return false;
 const k=key(id,day),old=read(closet.extra).get(k);if((!!old&&!old.removed)===!!on)return false;
 // A removal is a tombstone, so old private preferences can never revive a deleted log.
 const row={id:k,kind:KIND,item:id,day,at,removed:!on,legacy:false};
 closet.extra=[row,...closet.extra.filter(x=>x.id!==k)];return true;
}
function migrate(closet,legacy){
 if(!legacy||typeof legacy!=='object')return 0;
 const known=read(closet.extra),items=new Set(closet.items.filter(x=>Number(x.mode)===1&&Number(x.qty)>0).map(x=>String(x.id))),additions=[];
 for(const [id,days] of Object.entries(legacy)){
  if(!validItem(id)||!items.has(id)||!Array.isArray(days))continue;
  for(const day of new Set(days)){
   if(!validDay(day))continue;const k=key(id,day);if(known.has(k))continue;
   const row={id:k,kind:KIND,item:id,day,at:'',removed:false,legacy:true};known.set(k,row);additions.push(row);
  }
 }
 if(additions.length)closet.extra=[...additions,...closet.extra];return additions.length;
}
function mergeRecord(incoming,remote){return incoming?.kind===KIND&&incoming.legacy===true&&remote?.kind===KIND?remote:incoming}
const api={KIND,today,validDay,key,read,index,write,migrate,mergeRecord};
if(typeof module==='object'&&module.exports){module.exports=api;return}
let cachedExtra=null,cachedLength=-1,cache=new Map(),toastTimer;
function logs(){
 const extra=state.extra;if(cachedExtra!==extra||cachedLength!==extra.length){cachedExtra=extra;cachedLength=extra.length;cache=index(extra)}
 return cache;
}
const entries=id=>logs().get(String(id))||[];
const days=id=>entries(id).map(x=>x.day);
const isToday=id=>days(id).includes(today());
function currentRecords(records){const ids=new Set();return records.filter(r=>r&&Number(r.mode)===1&&Number(r.qty)>0&&validItem(r.id)&&!ids.has(String(r.id))&&ids.add(String(r.id)))}
function resolve(ids){return currentRecords(ids.map(id=>owned(state.items,id)).filter(Boolean))}
function name(x){return names[x.person]||'Wearer'}
const SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-14 5 3 3 6-6"/></svg>';
function button(records){
 const list=currentRecords(records);if(!list.length)return '';
 const n=list.filter(x=>isToday(x.id)).length,all=n===list.length,text=list.length===1?(all?'Remove today’s wear log':'Mark worn today'):'Choose worn garment'+(n?' · '+n+' logged today':'');
 return '<button type="button" class="wh-quick'+(all?' wh-logged':n?' wh-partial':'')+'" data-wh-items="'+E(JSON.stringify(list.map(x=>String(x.id))))+'" title="'+E(text)+'" aria-label="'+E(text)+'" aria-pressed="'+(all?'true':n?'mixed':'false')+'">'+SVG+(list.length>1?'<span class="wh-dot">'+(n||list.length)+'</span>':'')+'</button>';
}
function notify(message,undo){
 let el=document.getElementById('whToast');if(!el){el=document.createElement('div');el.id='whToast';el.className='wh-toast';el.setAttribute('role','status');el.setAttribute('aria-live','polite');document.body.append(el)}
 el.replaceChildren();const t=document.createElement('span');t.textContent=message;el.append(t);
 if(undo){const b=document.createElement('button');b.type='button';b.textContent='Undo';b.onclick=()=>{undo();};el.append(b)}
 el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.hidden=true},5500);
}
function action(id,day,on,{quiet=false}={}){
 if(!active)return false;const x=owned(state.items,id);if(!x)return false;
 // Close the picker/detail before saving so the existing optimistic sync is never held by an open modal.
 const modal=document.getElementById('modal');if(modal?.open)modal.close();
 if(!write(state,id,day,on))return false;
 save();
 if(!quiet)notify((on?'Logged worn':'Wear log removed')+' · '+name(x)+' · '+(x.color||'')+' · '+(x.size||''),()=>{if(action(id,day,!on,{quiet:true}))notify('Wear history updated')});
 return true;
}
function toggle(id){return action(id,today(),!isToday(id))}
function pick(ids){
 if(!active)return;const list=resolve(ids);
 if(!list.length)return;
 if(list.length===1){toggle(list[0].id);return}
 const by=new Map(catalog13().map(s=>[String(s.i),s]));
 show('<div class="wh-picker"><h2>What did you wear?</h2><p>Choose the exact wearer, color and size. Already logged pieces can be undone.</p><div class="wh-options">'+list.map((x,i)=>{
  const s=by.get(String(x.style)),logged=isToday(x.id),src=s?firstPhoto(s,x.color)||placeholder:placeholder;
  return '<button type="button" class="wh-option" data-wh-choice="'+i+'" aria-pressed="'+logged+'"><img loading="lazy" alt="" src="'+E(src)+'" onerror="this.onerror=null;this.src=placeholder"><span><b>'+E(name(x))+' · '+E(x.size||'Size not set')+'</b><small>'+E(x.color||'')+(x.qty>1?' · '+x.qty+' owned':'')+'</small>'+(s?'<small>'+E(s.t)+'</small>':'')+'</span><span class="wh-choice-state'+(logged?' wh-choice-logged':'')+'">'+(logged?'Worn today · Undo':'Mark worn')+'</span></button>'
 }).join('')+'</div></div>');
 $('content').onclick=e=>{const b=e.target.closest('[data-wh-choice]');if(!b)return;const x=list[Number(b.dataset.whChoice)];if(x)toggle(x.id)};
}
function importLegacy(legacy){
 if(!active)return 0;const n=migrate(state,legacy);if(n)save();return n;
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-wh-items]');if(!b)return;e.preventDefault();e.stopPropagation();
 try{const ids=JSON.parse(b.dataset.whItems);if(Array.isArray(ids))pick(ids.slice(0,500))}catch(err){console.warn('Wear history selection unavailable',err)}
});
root.WearHistory={...api,entries,days,isToday,button,pick,toggle,remove:(id,day)=>action(id,day,false),importLegacy};
})(typeof globalThis==='undefined'?this:globalThis);
