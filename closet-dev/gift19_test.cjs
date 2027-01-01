const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict'),{JSDOM}=require(process.env.JSDOM_PATH||'jsdom');
const root=process.env.CLOSET_DIR||path.join(__dirname,'../cmfrt');process.chdir(root);
const dom=new JSDOM(fs.readFileSync('index.html','utf8'),{url:'https://whatmod.com/cmfrt/#home',runScripts:'outside-only'}),w=dom.window,run=code=>vm.runInContext(code,dom.getInternalVMContext());
w.alert=()=>{};w.confirm=()=>true;w.matchMedia=()=>({matches:false});w.structuredClone=structuredClone;
w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};
const scripts=[...w.document.querySelectorAll('script[src]')].map(s=>s.getAttribute('src').split('?')[0]).filter(s=>s!=='sdk.js');
for(const f of scripts)run(fs.readFileSync(f,'utf8').split('const client=makeClient')[0]);
run(`
let personal=false,identity='test',client={from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:null,error:{message:'No migration'}})})})})};
let cloudStyle=original.find(x=>x.t==='Cloud Sweatpants'),colors=Object.keys(cloudStyle.d),evil=streetStyles.find(x=>x.brand==='b1');
state.items=[{id:'i1',person:1,style:cloudStyle.i,mode:1,size:'L',qty:1,color:colors[0],note:''},{id:'i2',person:2,style:cloudStyle.i,mode:1,size:'S',qty:2,color:colors[1],note:''},{id:'i3',person:1,style:evil.i,mode:2,size:'XL',qty:1,color:Object.keys(evil.d)[0],note:''}];
active=true;$('closetApp').hidden=false;$('login').hidden=true;ClosetThemes.init({id:'user1',email:'brian@example.com'});route();
`);
const $=id=>w.document.getElementById(id),qs=s=>w.document.querySelector(s),click=s=>{const b=qs(s);assert(b,s);b.click()},go=h=>{w.history.replaceState(null,'',h);run('route()')};
(async()=>{
assert.match(qs('.oc-hero').textContent,/3 pieces/);assert.equal(qs('.oc-hero-images').querySelectorAll('img').length,1);
go('#wardrobe?all=1');assert.match(qs('.oc-product-meta').textContent,/L.*S/);assert.match(qs('.oc-product-meta').textContent,/Brian.*Ashley/);assert.match(qs('.oc-owned-chip').textContent,/3 owned/);
click('[data-oc^="shade-next:"]');assert.match(qs('.oc-product-color').textContent,new RegExp(run('colors[1]').replace(/[.*+?^$\{\}()|[\]\\]/g,'\\$&')));
click('[data-oc^="detail:"]');assert(qs('.oc-product-detail'));assert.match($('content').textContent,/Brian.*Ashley/s);
click('[data-oc-detail="wear:i1"]');assert(run('ClosetThemes.get().wearLog.i1.length===1'));
click('[data-oc-detail="edit:i1"]');assert($('record'));assert.equal($('content').onclick,null);$('modal').close();
click('[data-oc^="favorite:"]');assert.equal(run('ClosetThemes.get().favorites.length'),1);
go('#wardrobe?brand=Comfrt&all=1');assert.equal(qs('[data-filter="brand"]').value,'Comfrt');
go('#wishlist');assert.match(qs('.oc-owned-chip').textContent,/1 wanted/);
go('#discover?all=1');assert(qs('.oc-product'));assert.equal(qs('[data-filter="archive"]').value,'current');assert(qs('.oc-product img').getAttribute('src'));
go('#edits');click('[data-oc="new-collection"]');$('ocGroupName').value='Travel';qs('.oc-picker-row input').checked=true;$('ocGroupForm').dispatchEvent(new w.Event('submit',{cancelable:true}));assert.match($('ocView18').textContent,/Travel/);

run(`state.extra.push({id:'fitprofile1',kind:'fit-profile',profile:{top:'XL',bottom:'L',topBrand:'Evil Vice',bottomLabel:'W36',waist:'36.123'}},{id:'fitprofile2',kind:'fit-profile',profile:{top:'M',bottom:'S',panty:'M',braSize:'38DD',braSystem:'US',topBrand:'Nike',bottomLabel:'8',bottomLabelType:'Women’s US number'}});`)
const beforeGift=run('JSON.stringify(state)');
go('#gifts?person=2');assert.match(qs('.oc-gift-person').textContent,/Ashley/);assert.match(qs('.oc-gift-sizes').textContent,/38DD/);assert.match(qs('.oc-gift-sizes').textContent,/Women’s US number/);assert.match(qs('.oc-gift-brands').textContent,/Nike.*Levi/s);assert(qs('.oc-gift-product'));
$('ocGiftPerson').value='1';$('ocGiftPerson').dispatchEvent(new w.Event('change',{bubbles:true}));assert.match(qs('.oc-gift-person').textContent,/Brian/);assert.match(qs('.oc-gift-sizes').textContent,/XL/);assert.doesNotMatch($('ocView18').textContent,/36\.123/);
$('ocGiftBrand').value='Comfrt';$('ocGiftBrand').dispatchEvent(new w.Event('change',{bubbles:true}));assert(qs('.oc-gift-product'));assert([...w.document.querySelectorAll('.oc-gift-product')].every(el=>el.textContent.includes('Comfrt')));
$('ocGiftQuery').value='Cloud Sweatpants';$('ocGiftQuery').dispatchEvent(new w.Event('input',{bubbles:true}));await new Promise(resolve=>setTimeout(resolve,180));assert.match($('ocGiftResults').textContent,/Cloud Sweatpants/);assert.equal(run('JSON.stringify(state)'),beforeGift);

go('#sizing');assert(qs('.oc-fit-picks'));assert(!$('sizingPanel').hidden);
go('#settings');click('[data-oc="theme:heritage"]');assert($('ocStudio18').hidden);assert(!$('sections').hidden);run("ClosetThemes.switchTheme('studio')");assert(!$('ocStudio18').hidden);
run("ClosetThemes.update({density:'compact',accent:'#3b586d',appearance:'dark'})");assert.equal(w.document.documentElement.dataset.closetDensity,'compact');
run("ClosetThemes.init({id:'user2',email:'ashley@example.com'});route()");assert.equal(run('ClosetThemes.get().density'),'balanced');assert.equal(run('ClosetThemes.get().favorites.length'),0);
run("ClosetThemes.init({id:'user1',email:'brian@example.com'});route()");assert.equal(run('ClosetThemes.get().density'),'compact');assert.equal(run('ClosetThemes.get().favorites.length'),1);
await new Promise(resolve=>setTimeout(resolve,400));
console.log('PASS: gift guide wearer selection, saved sizes, brand charts, search and read-only profile; owned hero, grouped owners/sizes, previews, native detail editor, wishlist, archive filter, collection edits, sizing, theme round trip, preference isolation/cache');
dom.window.close();
})().catch(e=>{console.error(e);dom.window.close();process.exitCode=1});
