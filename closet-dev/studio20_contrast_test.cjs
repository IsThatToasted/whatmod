// Run with playwright-core and either an installed Chromium or @sparticuz/chromium.
// CLOSET_DIR may point to the merged production folder. No live data or requests.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve(process.env.CLOSET_DIR||path.join(__dirname,'../cmfrt'));
const {chromium:pw}=require(process.env.PLAYWRIGHT_PATH||'playwright-core');
const fixture=`
let personal=false,identity='fixture',client={from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:null,error:{message:'Fixture'}})})})}),rpc:async(method,{op}={})=>({data:op==='list'?{invites:[{id:'a',from:'Sample member',rights:'a',room:'shared',accepted:true}]}:op==='members'?[{id:'b',email:'sample@example.com',active:true,rights:'aed'}]:op==='read'?{rev:1,rights:'aeds',items:state.items,extra:[]}:null,error:null})};
let st=original.find(s=>s.t==='Cloud Sweatpants'),colors=Object.keys(st.d);
state.items=[{id:'mock1',person:1,mode:1,qty:1,size:'L',style:st.i,color:colors[0],note:'Fits well'},{id:'mock2',person:2,mode:1,qty:1,size:'S',style:st.i,color:colors[1],note:''}];
state.extra=[{id:'fitprofile1',kind:'fit-profile',profile:{top:'2X',bottom:'L',topBrand:'Nike',bottomLabel:'W36',waist:'36'}},{id:'fitprofile2',kind:'fit-profile',profile:{top:'M',bottom:'S',braSize:'38DD',panty:'M'}}];
active=true;$('closetApp').hidden=false;$('login').hidden=true;ClosetThemes.init({id:'test',email:'fixture@example.com'});route();
`;
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
function contrastAudit(){
 const results=[],root=document.querySelector('#modal[open]')||document.querySelector('#closetApp');
 const rgb=v=>(v.match(/[\d.]+/g)||[]).map(Number);
 const mix=(top,bottom)=>{const a=top[3]??1;return [0,1,2].map(i=>top[i]*a+bottom[i]*(1-a))};
 const lum=rgb=>rgb.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((x,y,i)=>x+y*[.2126,.7152,.0722][i],0);
 const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 function effectiveBg(el){const colors=[];for(let n=el;n;n=n.parentElement){const c=getComputedStyle(n),b=rgb(c.backgroundColor);if(c.backgroundImage!=='none'&&/gradient/.test(c.backgroundImage))return null;if(b.length>=3)colors.push(b);if((b[3]??1)===1&&b.length>=3)break;}let out=[255,255,255];for(const b of colors.reverse())out=mix(b,out);return out}
 function visible(el){if(!el.getClientRects().length||getComputedStyle(el).visibility==='hidden')return false;for(let n=el;n;n=n.parentElement)if(Number(getComputedStyle(n).opacity)===0)return false;return true}
 function inspect(el,content,cs=getComputedStyle(el)){if(!visible(el)||!content.trim())return;let bg=effectiveBg(el),fg=rgb(cs.color);if(!bg||fg.length<3)return;let r=ratio(mix(fg,bg),bg),min=Number.parseFloat(cs.fontSize)>=24||(Number.parseFloat(cs.fontSize)>=18.66&&Number(cs.fontWeight)>=700)?3:4.5;if(r<min-.03)results.push({element:el.tagName+'#'+el.id+'.'+String(el.className).slice(0,40),text:content.trim().slice(0,65),ratio:r.toFixed(2),fg:cs.color,bg:bg.map(Math.round).join(',')});}
 for(const el of root.querySelectorAll('*')){if(el.closest('svg,script,style,option,optgroup'))continue;const direct=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ');inspect(el,direct);if(el.matches('input:not([type=checkbox]):not([type=radio]):not([type=color]):not([type=file]),textarea,select')){const v=el.value||el.placeholder||'';inspect(el,v,el.value||el.tagName==='SELECT'?getComputedStyle(el):getComputedStyle(el,'::placeholder'));}}
 return results;
}
(async()=>{const server=http.createServer((req,res)=>{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.join(root,pathname==='/'?'index.html':pathname);if(!file.startsWith(root)||!fs.existsSync(file)){res.statusCode=404;return res.end()};res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');if(file.endsWith('/app.js'))return res.end(fs.readFileSync(file,'utf8').split('const client=makeClient')[0]+fixture);res.end(fs.readFileSync(file))});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';const c=process.env.CHROMIUM_PATH?null:require(process.env.CHROMIUM_PACKAGE||'@sparticuz/chromium').default||require(process.env.CHROMIUM_PACKAGE||'@sparticuz/chromium');const browser=await pw.launch({executablePath:process.env.CHROMIUM_PATH||await c.executablePath(),args:c?.args||['--no-sandbox'],headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[],issues=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.dismiss());await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
async function check(label,open){if(open)await open();await page.waitForTimeout(100);const fail=await page.evaluate(contrastAudit);if(fail.length)issues.push({label,fail});console.log(label+': '+fail.length+' contrast findings');}
const go=async(h)=>{await page.evaluate(h=>{if($('modal').open)$('modal').close();history.replaceState(null,'',h);route()},h);await page.locator('.oc-page-heading,.oc-hero').first().waitFor()};
const open=async(code)=>{await page.evaluate(code);await page.locator('#modal[open]').waitFor()};
await page.goto(url+'#home');await page.locator('.oc-hero').waitFor();
for(const appearance of ['light','dark','system']){await page.emulateMedia({colorScheme:appearance==='light'?'light':'dark'});await page.evaluate(x=>ClosetThemes.update({appearance:x,accent:'#191d1a'}),appearance);
 for(const route of ['home','wardrobe','discover','wishlist','gifts','sizing','edits','settings'])await check(appearance+' '+route,()=>go('#'+route));
 for(const tab of ['profile','wardrobe','fit','access','notifications','backup'])await check(appearance+' settings '+tab,()=>page.locator('[data-oc="settings-tab:'+tab+'"]').click());
 await check(appearance+' people',async()=>{await open('people12()');await page.locator('#invite12').waitFor()});if(process.env.SCREENSHOTS)await page.screenshot({path:'/tmp/studio20-'+appearance+'-people.png'});
 assert.equal(await page.evaluate(()=>{const f=$('invite12');return [...f.querySelectorAll('label,button,input[type=email]')].some(el=>el.scrollWidth>el.clientWidth+2)},),false,'Permission label overflow');
 await check(appearance+' guest',()=>open("guest('shared')"));await page.evaluate(()=>{$('modal').close()});
 await check(appearance+' backup',()=>open('backup()'));await page.evaluate(()=>{$('modal').close()});
 await check(appearance+' intake',()=>open("intake13({section:'comfrt',camera:false})"));await page.evaluate(()=>{$('modal').close()});
 await check(appearance+' fitting feedback',async()=>{await go('#sizing');await page.locator('#fitResults .fit-links button').first().click();await page.locator('#fitFeedbackForm').waitFor()});await page.evaluate(()=>{$('modal').close()});
 await check(appearance+' collection editor',async()=>{await go('#edits');await page.locator('[data-oc="new-collection"]').click();await page.locator('#ocGroupForm').waitFor()});await page.evaluate(()=>{$('modal').close()});
 await check(appearance+' product details',async()=>{await go('#wardrobe');await page.locator('.oc-product-title').first().click();await page.locator('.oc-product-detail').waitFor()});
 await check(appearance+' edit piece',()=>page.locator('[data-oc-detail="edit:mock1"]').click());await page.evaluate(()=>{$('modal').close()});
 if(appearance==='dark'){await page.setViewportSize({width:390,height:844});await check('mobile dark people',async()=>{await open('people12()');await page.locator('#invite12').waitFor()});if(process.env.SCREENSHOTS)await page.screenshot({path:'/tmp/studio20-mobile-people.png'});await page.evaluate(()=>{$('modal').close()});await check('mobile dark gifts',()=>go('#gifts'));assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.setViewportSize({width:1440,height:1000})}
}
console.log(JSON.stringify({issues,errors},null,2));await browser.close();server.close();if(issues.length||errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
