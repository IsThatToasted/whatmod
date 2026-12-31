global.personal=false
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
let els={}
function el(id){return els[id]??={value:'',selectedIndex:0,options:[],querySelector:()=>({}),insertAdjacentHTML(){},setAttribute(){},close(){},showModal(){}}}
global.document={getElementById:el};global.window={addEventListener(){}};global.localStorage={getItem(){return null},setItem(){}};global.location={hash:'#comfrt'}
for(let f of ['photos','catalog','victoria','release10','sizing-data','sizing-intelligence','sizing','studio','intake','app'])vm.runInThisContext(fs.readFileSync(f+'.js','utf8').split('const client=makeClient')[0])
const style=original.find(x=>x.t==='Cloud Sweatpants'),color=Object.keys(style.d)[0]
state.extra=[{kind:'wearer',slot:3,title:'Sam',section:'people'}]
state.items=[
 {style:style.i,person:1,color,size:'XL',qty:1,mode:1,note:''},
 {style:style.i,person:2,color,size:'L',qty:1,mode:1,note:''},
 {style:style.i,person:1,color,size:'XL',qty:1,mode:1,note:''},
 {style:style.i,person:3,color,size:'S',qty:1,mode:2,note:''}
]
route();el('q').value=style.t;reset()
const tags=()=>[...el('grid').innerHTML.matchAll(/<span class=tag>(.*?)<\/span>(?:<\/span>)?/g)].map(m=>m[1])
assert.equal(tags().length,1)
assert.match(tags()[0],/^3 owned · XL \/ L.*Brian, Ashley$/)
assert.doesNotMatch(tags()[0],/Sam/)
who=2;reset();assert.match(tags()[0],/^1 owned · L.*Ashley$/)
who=0;tab(1);assert.match(tags()[0],/^3 pieces · 2 sizes.*Brian, Ashley$/)
tab(2);assert.deepEqual(tags(),['1 piece · 1 size'])
tab(0);state.items=state.items.filter(x=>x.person!==2);reset()
assert.match(tags()[0],/^2 owned · XL.*Brian$/)
state.items.push({style:style.i,person:3,color,size:'M',qty:1,mode:1,note:''});reset()
assert.match(tags()[0],/^3 owned · XL \/ M.*Brian, Sam$/)
state.items=[];reset();assert.equal(tags().length,0)
console.log('Ownership badge tests passed')
