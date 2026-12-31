global.personal=false
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
let els={}
function el(id){return els[id]??={value:'',selectedIndex:0,querySelector:()=>({}),insertAdjacentHTML(){},setAttribute(){},close(){},showModal(){}}}
global.document={getElementById:el};global.window={addEventListener(){}};global.localStorage={getItem(){return null},setItem(){}};global.location={hash:''}
for(let f of ['photos','catalog','victoria','release10','sizing-data','sizing-intelligence','sizing','app'])vm.runInThisContext(fs.readFileSync(''+f+'.js','utf8').split('const client=makeClient')[0])
for(let hash of ['#comfrt','#vs','#streetwear','#sizing']){location.hash=hash;route()}
let s=fitStyles().find(x=>x.t==='Cloud Sweatpants'),f={size:'XL',feel:'Too loose'},m={size:'M',feel:'Too tight'}
assert.equal(fitRecommendation(s,{waist:36},f).size,'L')
assert.equal(fitRecommendation(s,{}, {...f,history:[m]}).size,'L')
assert.equal(fitRecommendation(s,{}, {...f,history:[{...m,size:'L'}]}).size,'Check size chart')
assert.equal(fitRecommendation(s,{waist:36,waistMax:38},{}).size,'XL')
assert.equal(trialHistory(f,m).length,1)
personal=true;names=['','Me'];who=1;renderSizing();assert(!el('fitProfile').innerHTML.includes('Ashley'));assert(el('fitProfile').innerHTML.includes('My fit profile'))
console.log('passed')
