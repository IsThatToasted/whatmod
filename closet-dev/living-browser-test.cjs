'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=process.env.CLOSET_FIXTURE_DIR||path.resolve(__dirname,'../../living-preview/cmfrt');
const server=http.createServer((req,res)=>{let rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/, '')||'index.html';const file=path.resolve(root,rel);if(!file.startsWith(root+'/')||!fs.existsSync(file)){res.writeHead(404);return res.end()}const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png'}[path.extname(file)]||'application/octet-stream';res.setHeader('Content-Type',mime);fs.createReadStream(file).pipe(res)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});let context;
 try{
  context=await browser.newContext({viewport:{width:390,height:844}});const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const base='http://127.0.0.1:'+server.address().port;
  await p.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
  await p.goto(base+'/#discover',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof window.LivingCatalog==='object'&&typeof state!=='undefined'&&typeof client!=='undefined');await p.waitForTimeout(300);
  await p.evaluate(()=>{
   active=true;identity='fixture';personal=true;state={items:[],extra:[]};base=structuredClone(state);key='fixture';
   client.from=()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{preferences:{theme:'studio',onboardingSeen:true}},error:null}),abortSignal:()=>({maybeSingle:async()=>({data:{rev:1,body:state},error:null})})})})});
   Object.defineProperty(client,'functions',{value:{invoke:async()=>({data:{products:[{id:'123',title:'Fixture Orbit Hoodie',cat:'Hoodies',source:'https://sample.myshopify.com/products/orbit',vendor:'Sample',image:'',colors:[{name:'Blue',image:'',sizes:['M','L']},{name:'Red',image:'',sizes:['XL']}]}],checkedAt:new Date().toISOString(),next:false},error:null})}});
   $('login').hidden=true;$('closetApp').hidden=false;ClosetThemes.init({id:identity,email:'fixture@example.com'});route();
  });
  await p.locator('[data-oc="living"]').click();
  await p.locator('#lcName').fill('Sample');await p.locator('#lcUrl').fill('https://sample.myshopify.com');await p.locator('#lcAuto').check();await p.locator('#lcSave').click();
  await p.locator('#lcScan').click();await p.locator('.lc-card').first().waitFor();await p.locator('.lc-card input').check();await p.locator('#lcAddSelected').click();
  assert.equal(await p.evaluate(()=>state.items.length),0);assert.equal(await p.evaluate(()=>state.extra.filter(x=>x.kind==='living-source').length),1);assert.equal(await p.evaluate(()=>catalog13().filter(x=>x.t==='Fixture Orbit Hoodie').length),1);
  assert.deepEqual(await p.evaluate(()=>Object.keys(catalog13().find(x=>x.t==='Fixture Orbit Hoodie').d)),['Blue','Red']);
  assert.deepEqual(await p.evaluate(()=>catalog13().find(x=>x.t==='Fixture Orbit Hoodie').d.Blue[1]),['M','L']);
  await p.locator('#lcScan').click();await p.waitForTimeout(150);assert.match(await p.locator('#lcResults').innerText(),/No matching new styles/);
  // Test that the dialog remains inside the mobile viewport.
  const box=await p.locator('#modal').boundingBox();assert(box.width<=390&&box.x>=0);
  await p.evaluate(()=>$('modal').close());await p.evaluate(()=>ClosetThemes.switchTheme('heritage'));assert(await p.locator('#livingLegacy').isVisible());await p.locator('#livingLegacy').click();assert(await p.locator('#lcName').isVisible());
  assert.deepEqual(errors,[]);console.log('PASS: Studio Discover, mobile modal, source saving, scan and bulk import, size/color preservation, duplicates hidden, no owned records, Heritage access; no production network requests.');
 }finally{await context?.close();await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
