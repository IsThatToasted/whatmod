// Presentation registry, account-scoped preferences, and optional private sync.
(function(){
'use strict';
const descriptors=new Map();
const defaults={onboardingSeen:false,theme:'studio',appearance:'system',accent:'#53614c',density:'balanced',displayName:'',avatar:'',landing:'home',wearer:0,sort:'recent',defaultBrand:'',defaultCategory:'',homeSections:['recent','brands','favorites','wishlist','edits'],closetStart:'assigned',duplicateAlerts:true,wishlistCount:true,syncIndicator:true,favorites:[],collections:[],outfits:[],wearLog:{},fitNotes:''};
const clone=x=>JSON.parse(JSON.stringify(x));
const permitted=new Set(Object.keys(defaults));
const accepted=(v,choices,fallback)=>choices.includes(v)?v:fallback;
const text=(v,max=80)=>typeof v==='string'?v.trim().slice(0,max):'';
const ids=(v,max=500)=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'&&x.length<110))].slice(0,max):[];
const groups=v=>Array.isArray(v)?v.filter(x=>x&&typeof x.id==='string'&&x.id.length<110).slice(0,50).map(x=>({id:x.id,name:text(x.name,60)||'Untitled',items:ids(x.items,300)})):[];
const validAvatar=v=>typeof v==='string'&&v.length<45000&&/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(v)?v:'';
function clean(input){
 const p={...clone(defaults),...(input&&typeof input==='object'&&!Array.isArray(input)?input:{})};
 const out={};
 out.onboardingSeen=p.onboardingSeen===true;
 out.theme=descriptors.has(p.theme)?p.theme:defaults.theme;
 out.appearance=accepted(p.appearance,['light','dark','system'],'system');
 out.accent=/^#[0-9a-f]{6}$/i.test(p.accent)?p.accent:defaults.accent;
 out.density=accepted(p.density,['roomy','balanced','compact'],'balanced');
 out.displayName=text(p.displayName,50);out.avatar=validAvatar(p.avatar);
 out.landing=accepted(p.landing,['home','wardrobe','discover','wishlist','sizing','edits'],'home');
 out.wearer=Number.isInteger(+p.wearer)&&+p.wearer>=0&&+p.wearer<=50?+p.wearer:0;
 out.sort=accepted(p.sort,['recent','name','name-desc','category','quantity'],'recent');
 out.defaultBrand=text(p.defaultBrand,100);out.defaultCategory=text(p.defaultCategory,100);
 out.homeSections=ids(p.homeSections,5).filter(x=>defaults.homeSections.includes(x));
 out.closetStart=accepted(p.closetStart,['assigned','invitations'],'assigned');
 for(const k of ['duplicateAlerts','wishlistCount','syncIndicator'])out[k]=p[k]===true;
 out.favorites=ids(p.favorites);out.collections=groups(p.collections);out.outfits=groups(p.outfits);
 out.wearLog={};if(p.wearLog&&typeof p.wearLog==='object')for(const [id,days] of Object.entries(p.wearLog).slice(0,500)){if(/^[a-z0-9][a-z0-9_-]{0,70}$/i.test(id)&&Array.isArray(days))out.wearLog[id]=[...new Set(days.filter(d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)))].sort().slice(-100);}
 out.fitNotes=text(p.fitNotes,300);return out
}
let userId='',userLabel='',prefs=clone(defaults),pending={},loaded=false,preferencesSettled=false,cloudStatus='Device only',timer=0,busy=false,dirtyVersion=0;
const cacheKey=()=>userId?'closet-prefs18:'+userId:'';
function cache(){if(!userId)return;try{localStorage.setItem(cacheKey(),JSON.stringify({prefs,pending}));}catch{}}
function updateDOM(){
 const root=document.documentElement, t=userId?prefs.theme:'heritage';
 root.dataset.closetTheme=t;root.dataset.closetAppearance=prefs.appearance;root.dataset.closetDensity=prefs.density;root.style.setProperty('--oc-accent',prefs.accent);
 const p=document.getElementById('ocPrefStatus');if(p)p.textContent=cloudStatus;const f=document.getElementById('ocPreferenceFooter');if(f)f.textContent=cloudStatus;
}
function get(){return prefs}
function update(patch,{rerender=true}={}){
 const valid={};for(const [k,v] of Object.entries(patch||{}))if(permitted.has(k)&&(k!=='onboardingSeen'||v===true))valid[k]=v;
 const next=clean({...prefs,...valid});for(const k of Object.keys(valid))pending[k]=next[k];prefs=next;dirtyVersion++;cache();updateDOM();
 if(userId){cloudStatus=loaded?'Saving preferences…':'Saved on this device · cloud sync unavailable';updateDOM();clearTimeout(timer);timer=setTimeout(flush,350)}
 if(rerender&&typeof render==='function')render();
}
async function flush(){
 if(!userId||!loaded||busy||!Object.keys(pending).length)return;
 const owner=userId,version=dirtyVersion,patch=clone(pending);busy=true;
 try{
  const {data,error}=await client.rpc('closet_preferences18_patch',{patch});
  if(owner!==userId)return;
  if(error)throw error;
  if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Unexpected preferences response');
  if(version===dirtyVersion){const seen=prefs.onboardingSeen||data.onboardingSeen===true;pending=seen&&data.onboardingSeen!==true?{onboardingSeen:true}:{};prefs=clean({...data,onboardingSeen:seen})}else{for(const [k,v] of Object.entries(patch))if(JSON.stringify(pending[k])===JSON.stringify(v))delete pending[k];prefs=clean({...data,...pending})}
  cloudStatus=Object.keys(pending).length?'Saving preferences…':'Synced privately';
 }catch{if(owner===userId)cloudStatus='Saved on this device · cloud sync unavailable'}
 finally{busy=false;if(owner===userId){cache();updateDOM();if(version!==dirtyVersion&&Object.keys(pending).length){clearTimeout(timer);timer=setTimeout(flush,350)}}}
}
async function loadRemote(owner,renderCurrent,firstVisit=false){
 const startingHash=location.hash;if(!renderCurrent&&document.getElementById('modal')?.open)return;
 try{
  const {data,error}=await client.from('closet_user_preferences18').select('preferences').eq('owner_id',owner).maybeSingle();
  if(owner!==userId)return;
  if(error)throw error;
  if(document.getElementById('modal')?.open&&data?.preferences?.theme&&data.preferences.theme!==prefs.theme&&!Object.hasOwn(pending,'theme')){document.getElementById('modal').addEventListener('close',()=>{if(owner===userId)void loadRemote(owner,true)},{once:true});return;}
  const oldTheme=prefs.theme;
  if(data?.preferences){
   // Completion is monotonic for this account, including older cached preferences.
   const seen=prefs.onboardingSeen||data.preferences.onboardingSeen===true||pending.onboardingSeen===true;
   if(seen&&data.preferences.onboardingSeen!==true)pending.onboardingSeen=true;
   prefs=clean({...data.preferences,...pending,onboardingSeen:seen})
  }else if(!Object.keys(pending).length){pending=clone(prefs);if(!pending.onboardingSeen)delete pending.onboardingSeen}
  window.ClosetWalkthrough21?.consider();
  if(firstVisit&&data?.preferences&&location.hash===startingHash&&!document.getElementById('modal')?.open){if(prefs.wearer<wearerList(state.extra,!personal).length)who=prefs.wearer;if((!startingHash||startingHash==='#home')&&prefs.landing!=='home')history.replaceState(null,'','#'+prefs.landing);}
  loaded=true;cloudStatus=Object.keys(pending).length?'Saving preferences…':'Synced privately';
  cache();updateDOM();if((renderCurrent||oldTheme!==prefs.theme)&&typeof route==='function'&&!(document.getElementById('modal')?.open)){normalize();route();}
  try{window.WearHistory?.importLegacy(prefs.wearLog)}catch(e){console.warn("Legacy wear history can be retried",e)}
  await flush();
 }catch{if(owner===userId){loaded=false;cloudStatus='Saved on this device · enable preferences SQL for sync';updateDOM();}}
}
function normalize(){
 const raw=location.hash.slice(1);const [path,query='']=raw.split('?');const q=new URLSearchParams(query);
 if(prefs.theme==='heritage'){
  const route=path.split('/')[0];if(['wardrobe','discover','wishlist','settings','edits'].includes(route)){const sec=q.get('section')||'comfrt';const safe=['comfrt','streetwear','vs'].includes(sec)?sec:'comfrt';const b=q.get('brand')||'';const target=route==='settings'?'#home':route==='edits'?'#home':'#'+safe+(safe==='streetwear'&&/^[a-z0-9]+$/.test(b)?'/'+b:'')+(route==='wardrobe'?'?view=owned':route==='wishlist'?'?view=wishlist':'');history.replaceState(null,'',target);}
 }
}
function init(user){
 clearTimeout(timer);userId=String(user.id);userLabel=text(user.user_metadata?.full_name||user.user_metadata?.name||user.email?.split('@')[0]||'',50);
 prefs=clone(defaults);pending={};loaded=false;preferencesSettled=false;window.ClosetWalkthrough21?.reset();cloudStatus='Loading private preferences…';
 let cached=false;try{const saved=JSON.parse(localStorage.getItem(cacheKey())||'null');if(saved){cached=true;prefs=clean(saved.prefs);for(const [k,v] of Object.entries(saved.pending||{}))if(permitted.has(k)&&(k!=='onboardingSeen'||v===true))pending[k]=prefs[k];}}catch{}
 if(!prefs.displayName&&userLabel)prefs.displayName=userLabel;
 updateDOM();normalize();
 if(!location.hash||location.hash==='#home'){
  if(prefs.landing!=='home'){
    const landing=prefs.theme==='heritage'&&!['sizing','home'].includes(prefs.landing)?'comfrt'+(prefs.landing==='wardrobe'?'?view=owned':prefs.landing==='wishlist'?'?view=wishlist':''):prefs.landing;
    history.replaceState(null,'','#'+landing)
  }
 }
 if(typeof wearerList==='function'&&prefs.wearer<wearerList(state.extra,!personal).length)who=prefs.wearer;
 const initializing=userId;void loadRemote(userId,true,!cached).finally(()=>{if(initializing!==userId)return;preferencesSettled=true;window.ClosetWalkthrough21?.consider()});
 if(prefs.closetStart==='invitations')setTimeout(()=>{if(userId===String(user.id)&&!document.getElementById('modal')?.open)people12()},350);
}
function switchTheme(theme){
 if(!descriptors.has(theme))return;
 const prev=prefs.theme;
 update({theme},{rerender:false});if(theme===prev)return;
 if(theme==='heritage'){normalize();document.getElementById('ocStudio18').hidden=true;}else if(location.hash==='#home'||!location.hash){history.replaceState(null,'','#home')}
 if(typeof route==='function')route();
}
function register(name,descriptor){descriptors.set(name,descriptor)}
function use(){return userId?descriptors.get(prefs.theme):null}
function themeRoute(){const t=use();if(t?.route){t.route();window.ClosetWalkthrough21?.consider();return true}return false}
function themeRender(){const t=use();if(t?.render){t.render();window.ClosetWalkthrough21?.consider();return true}const el=document.getElementById('ocStudio18');if(el)el.hidden=true;const f=document.getElementById('ocPreferenceFooter');if(f)f.hidden=true;return false}
function askDuplicate(item,except){if(!userId||!prefs.duplicateAlerts||prefs.theme!=='studio')return true;const duplicate=state.items.some(x=>x.id!==except&&x.style===item.style&&x.mode===item.mode&&x.person===item.person&&x.color===item.color&&String(x.size).trim().toLowerCase()===String(item.size).trim().toLowerCase());return !duplicate||confirm('This exact color, size and wearer already exist in this list. Add another entry anyway? You can also edit its quantity in the wardrobe.')}
window.ClosetThemes={register,init,get,update,switchTheme,route:themeRoute,render:themeRender,confirmDuplicate:askDuplicate,get account(){return userId},get accountName(){return userLabel},get status(){return cloudStatus},get ready(){return loaded},get preferencesSettled(){return preferencesSettled},completeOnboarding(){if(!userId)return;update({onboardingSeen:true},{rerender:false});void flush()},retry(){if(userId)void loadRemote(userId,true)},isStudio(){return !!userId&&prefs.theme==='studio'},exportPreferences(){return clone(prefs)}};
register('heritage',{});
updateDOM();
window.addEventListener('online',()=>{if(userId)void loadRemote(userId,false)});
window.addEventListener('focus',()=>{if(userId&&!busy)void loadRemote(userId,false)});
})();
