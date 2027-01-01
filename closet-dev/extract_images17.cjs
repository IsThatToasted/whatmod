// v17: move embedded base64 WebP images into cmfrt/img/. Catalog keys are unchanged.
const fs=require('fs'),path=require('path'),crypto=require('crypto')
const dir=path.join(__dirname,'../cmfrt'),out=path.join(dir,'img')
fs.mkdirSync(out,{recursive:true})
const changed=[]
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&f!=='sdk.js')){
 const file=path.join(dir,f),src=fs.readFileSync(file,'utf8')
 const next=src.replace(/data:image\/webp;base64,([A-Za-z0-9+/]+={0,2})/g,(_,b)=>{
  const bytes=Buffer.from(b,'base64'),name=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,20)+'.webp'
  fs.writeFileSync(path.join(out,name),bytes);return 'img/'+name
 })
 if(next!==src){fs.writeFileSync(file,next);changed.push(f)}
}
const html=path.join(dir,'index.html')
let h=fs.readFileSync(html,'utf8')
for(const f of changed)h=h.replace(new RegExp('src="'+f.replace('.','\\.')+'(\\?v=\\d+)?"'),'src="'+f+'?v=17"')
fs.writeFileSync(html,h)
console.log(changed.length,'files rewritten,',fs.readdirSync(out).length,'images')
