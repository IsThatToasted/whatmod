// Run with jsdom installed; fixture only, no production requests.
// CLOSET_DIR may point at the complete merged cmfrt directory.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict'),{JSDOM}=require(process.env.JSDOM_PATH||'jsdom');
process.chdir(process.env.CLOSET_DIR||path.join(__dirname,'../cmfrt'));
const html=fs.readFileSync('index.html','utf8'),server=new Map(),requests=[];
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function setup(account,{cache={},wait=0,offline=false}={}){
 const d=new JSDOM(html,{url:'https://whatmod.com/cmfrt/#home',runScripts:'outside-only',pretendToBeVisual:true}),w=d.window,run=x=>vm.runInContext(x,d.getInternalVMContext());
 for(const [k,v] of Object.entries(cache))w.localStorage.setItem(k,v);
 w.alert=()=>{};w.confirm=()=>true;w.matchMedia=()=>({matches:false});w.structuredClone=structuredClone;
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'))};
 w.readPreference=async id=>{await delay(wait);return offline?{error:{message:'Offline'}}:{data:server.has(id)?{preferences:server.get(id)}:null,error:null}};
 w.savePreference=async(id,patch)=>{requests.push({id,patch});const next={...server.get(id),...patch};server.set(id,next);return {data:next,error:null}};
 for(const script of [...w.document.querySelectorAll('script[src]')].map(s=>s.getAttribute('src').split('?')[0]).filter(s=>s!=='sdk.js'))run(fs.readFileSync(script,'utf8').split('const client=makeClient')[0]);
 run(`let personal=false,identity=${JSON.stringify(account)},client={from:()=>({select:()=>({eq:(_,id)=>({maybeSingle:()=>window.readPreference(id)})})}),rpc:(_,p)=>window.savePreference(identity,p.patch)};
 active=true;$('closetApp').hidden=false;$('login').hidden=true;ClosetThemes.init({id:identity,email:'fixture@example.com'});route();`);
 return {d,w,run,el:()=>w.document.getElementById('ocWalkthrough21'),click:a=>w.document.querySelector('[data-tour21="'+a+'"]').click(),cache:()=>Object.fromEntries(Array.from({length:w.localStorage.length},(_,i)=>w.localStorage.key(i)).map(k=>[k,w.localStorage.getItem(k)]))};
}
(async()=>{
 // Delayed cloud lookup must not briefly show a tour to already-completed users.
 server.set('already',{onboardingSeen:true,theme:'studio'});
 let s=await setup('already',{wait:90});assert(!s.el()?.open);await delay(160);assert(!s.el()?.open);await delay(440);s.d.window.close();
 s=await setup('new',{wait:5});await delay(100);assert(s.el().open);assert.match(s.el().textContent,/Step 1 of 7/);assert(s.el().querySelector('[data-tour21=back]').disabled);
 s.click('next');assert.match(s.el().textContent,/Step 2 of 7/);s.click('back');assert.match(s.el().textContent,/Step 1 of 7/);
 for(let i=0;i<6;i++)s.click('next');assert.match(s.el().textContent,/Step 7 of 7/);s.click('finish');assert(!s.el().open);await delay(100);assert.equal(server.get('new').onboardingSeen,true);const cache=s.cache();await delay(440);s.d.window.close();
 // Reload or switch device: both cached and fresh sign-ins respect the remote flag.
 for(const cached of [cache,{}]){s=await setup('new',{cache:cached});await delay(100);assert(!s.el()?.open);await delay(440);s.d.window.close()}
 // A new account on the same browser remains eligible; Skip also syncs.
 s=await setup('other',{cache});await delay(100);assert(s.el().open);s.click('skip');assert(!s.el().open);await delay(100);assert.equal(server.get('other').onboardingSeen,true);s.run("ClosetThemes.update({onboardingSeen:false})");assert.equal(s.run('ClosetThemes.get().onboardingSeen'),true);await delay(440);s.d.window.close();
 // Offline, the same device still remembers a skip. A later online load retries it.
 s=await setup('offline',{offline:true});await delay(100);assert(s.el().open);s.el().dispatchEvent(new s.w.Event('cancel',{cancelable:true}));assert(!s.el().open);const offlineCache=s.cache();await delay(440);s.d.window.close();
 s=await setup('offline',{offline:true,cache:offlineCache});await delay(100);assert(!s.el()?.open);await delay(440);s.d.window.close();
 s=await setup('offline',{cache:offlineCache});await delay(150);assert(!s.el()?.open);assert.equal(server.get('offline').onboardingSeen,true);await delay(440);s.d.window.close();
 assert(requests.every(x=>x.patch.onboardingSeen!==false),'never send a false completion flag');
 console.log('PASS: all 7 steps, completion, skip, Escape, per-account isolation, local and cloud persistence, no replay on fresh device, offline retry, delayed preference lookup, monotonic flag');
})().catch(e=>{console.error(e);process.exit(1)});
