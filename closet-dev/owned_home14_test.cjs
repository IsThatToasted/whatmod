const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const {JSDOM}=require(process.env.JSDOM_PATH||'jsdom')
const dom=new JSDOM(fs.readFileSync('index.html','utf8'),{url:'https://whatmod.com/cmfrt/#home',runScripts:'outside-only'})
const w=dom.window,c=dom.getInternalVMContext(),run=code=>vm.runInContext(code,c)
w.alert=()=>{};w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false}
for(const f of ['photos','catalog','victoria','release10','sizing-data','sizing-intelligence','sizing','studio','intake','app'])run(fs.readFileSync(f+'.js','utf8').split('const client=makeClient')[0])
run(`let personal=false,identity='test';let cloudStyle=original.find(x=>x.t==='Cloud Sweatpants'),cloudColor=Object.keys(cloudStyle.d)[0],evil=streetStyles.find(x=>x.brand==='b1');
state.extra=[{id:'customtest1',title:'Test Custom Hoodie',section:'comfrt',cat:'Hoodies',color:'Blue',url:''}]
state.items=[{id:'testone1',person:1,style:cloudStyle.i,mode:1,size:'L',qty:1,color:cloudColor,note:''},
{id:'testtwo2',person:2,style:cloudStyle.i,mode:1,size:'S',qty:1,color:cloudColor,note:''},
{id:'testthree3',person:1,style:'customtest1',mode:1,size:'XL',qty:2,color:'Blue',note:''},
{id:'testfour4',person:1,style:evil.i,mode:1,size:'L',qty:1,color:Object.keys(evil.d)[0],note:''}];active=true;route();who=1;reset()`)
const $=id=>w.document.getElementById(id)
async function click(a){assert(a);const newHash=new URL(a.href).hash;w.location.hash=newHash;await new Promise(resolve=>setTimeout(resolve,20))}
;(async()=>{
 const tile=w.document.querySelector('.shelves a[href^="#comfrt"]')
 assert.equal(tile.getAttribute('href'),'#comfrt?view=owned');assert.match(tile.textContent,/3 owned/)
 assert.equal(w.document.querySelector('#sections a[href^="#comfrt"]').getAttribute('href'),'#comfrt?view=owned')
 await click(tile)
 assert.equal(run('section'),'comfrt');assert.equal(run('view'),1);assert.equal(run('who'),1);assert.equal(run('rows.length'),2)
 assert.equal(run('rows.flatMap(s=>s.stack).every(x=>x.person===1&&x.mode===1)'),true)
 assert($('grid').textContent.includes('Test Custom Hoodie'));assert($('grid').textContent.includes('XL'));assert(!$('grid').querySelector('.piece').textContent.includes('Ashley'))
 run('tab(0)');assert.equal(w.location.hash,'#comfrt');assert(run('rows.length>2'))
 run('tab(1)');assert.equal(w.location.hash,'#comfrt?view=owned')
 await click(w.document.querySelector('#sections a[href^="#streetwear"]'))
 assert.equal(run('view'),1);assert.equal(run('rows.length'),1)
 const evilLink=w.document.querySelector('#brands a[href^="#streetwear/b1"]');assert.equal(evilLink.getAttribute('href'),'#streetwear/b1?view=owned')
 await click(evilLink);assert.equal(run('brand'),'b1');assert.equal(run('view'),1);assert.equal(run('rows.length'),1)
 await click(w.document.querySelector('#sections a[href="#home"]'));run('who=2;reset()')
 await click(w.document.querySelector('#sections a[href^="#comfrt"]'));assert.equal(run('who'),2);assert.equal(run('view'),1);assert.equal(run('rows.length'),1);assert.equal(run('rows[0].stack[0].size'),'S')
 await click(w.document.querySelector('#sections a[href="#home"]'));run('who=0;reset()');await click(w.document.querySelector('.shelves a[href^="#comfrt"]'))
 assert.equal(run('view'),1);assert.equal(run('rows.flatMap(s=>s.stack).length'),3)
 console.log('Home tiles, wearer isolation, custom style count, owned sizes, top navigation, brand subpages and catalog switching passed')
 dom.window.close()
})().catch(e=>{console.error(e);dom.window.close();process.exitCode=1})
