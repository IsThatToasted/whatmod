global.personal=false
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
let els={}
function el(id){return els[id]??={value:'',selectedIndex:0,options:[],querySelector:()=>({}),insertAdjacentHTML(){},setAttribute(){},close(){},showModal(){}}}
global.document={getElementById:el};global.window={addEventListener(){}};global.localStorage={getItem(){return null},setItem(){}};global.location={hash:''}
for(let f of ['photos','catalog','victoria','release10','sizing-data','sizing-intelligence','sizing','studio','intake','app'])vm.runInThisContext(fs.readFileSync(''+f+'.js','utf8').split('const client=makeClient')[0])
for(let hash of ['','#comfrt','#vs','#streetwear','#sizing']){location.hash=hash;route()}
let s=fitStyles().find(x=>x.t==='Cloud Sweatpants'),f={size:'XL',feel:'Too loose'},m={size:'M',feel:'Too tight'}
assert.equal(fitRecommendation(s,{waist:36},f).size,'L')
assert.equal(fitRecommendation(s,{}, {...f,history:[m]}).size,'L')
assert.equal(fitRecommendation(s,{}, {...f,history:[{...m,size:'L'}]}).size,'Check size chart')
assert.equal(fitRecommendation(s,{waist:36,waistMax:38},{}).size,'XL')
assert.equal(trialHistory(f,m).length,1)
personal=true;names=['','Me'];who=1;renderSizing();assert(!el('fitProfile').innerHTML.includes('Ashley'));assert(el('fitProfile').innerHTML.includes('My fit profile'))

location.hash='';route()
state.extra.push({kind:'wearer',slot:2,title:'Sam'})
state.items.push({person:2,style:s.i,mode:1,size:'M',qty:1})
render()
assert.equal(names[2],'Sam')
assert.equal(suggest(s,2,['M','XL'])[0],'M')
assert.notEqual(suggest(s,1,['M','XL'])[0],'M')
state.extra.push({kind:'fit-profile',id:'fitprofile1',profile:{bottom:'L'}})
assert.equal(suggest(s,1,['S','M','L','XL'])[0],'L')
location.hash='#comfrt';route()
el('palette').children=[]
el('color').value=Object.keys(s.d)[0]
detail(rows.findIndex(x=>x.i===s.i),1)
assert.equal(el('size').value,'L')
el('person').selectedIndex=1;el('person').onchange()
assert.equal(el('size').value,'M')
el('size').value='XL';el('size').oninput();el('color').onchange()
assert.equal(el('size').value,'XL')
