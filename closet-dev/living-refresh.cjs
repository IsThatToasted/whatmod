'use strict';
const fs=require('node:fs/promises');
const C=require('../cmfrt/living-core.js');
const path='cmfrt/living-feed.json';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function json(url){
 const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(15000),headers:{Accept:'application/json','User-Agent':'OurClosetCatalog/1.0 (weekly public product metadata)'}});
 if(!res.ok){await res.body?.cancel();throw Error('HTTP '+res.status)}
 const reader=res.body.getReader(),parts=[];let n=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>3000000)throw Error('feed too large');parts.push(value)}}finally{await reader.cancel().catch(()=>{})}
 return JSON.parse(Buffer.concat(parts).toString());
}
async function refresh(previous,fetchJSON=json,sleep=wait,now=new Date().toISOString()){
 const all=[];
 for(const source of C.official){
  const old=previous.sources?.find(x=>x.url===source.url)||{products:[]};const found=new Map();let complete=false,err='';
  for(let page=1;page<=5;page++){
   try{
    const data=await fetchJSON(C.endpoints(source.url,page)[0]);if(!Array.isArray(data.products))throw Error('Not a public product list');
    for(const p of C.normalize(data,source.url,source.section))found.set(p.id,p);
    if(data.products.length<100){complete=true;break}
    await sleep(1100);
   }catch(e){err=C.clean(e.message,120);break}
  }
  if(!found.size){all.push({...source,...old,products:old.products||[],lastAttempt:now,status:'unavailable',error:err||'No clothing products returned'});continue}
  const merged=new Map((old.products||[]).map(p=>[p.id,{...p,missing:complete?!found.has(p.id):p.missing||false}]));
  for(const p of found.values()){const before=merged.get(p.id);merged.set(p.id,{...p,firstSeen:before?.firstSeen||now,lastSeen:now,missing:false})}
  // Never silently label a product discontinued. Preserve previously seen products at the tail.
  const products=[...merged.values()].sort((a,b)=>Number(a.missing)-Number(b.missing)||String(b.lastSeen||'').localeCompare(String(a.lastSeen||''))).slice(0,800);
  all.push({...source,products,checkedAt:now,lastAttempt:now,status:complete?'complete':'partial',error:err||(!complete?'Scan page limit reached':'')});
 }
 return {version:1,sources:all};
}
async function main(){
 let prior={sources:[]};try{prior=JSON.parse(await fs.readFile(path,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
 const next=await refresh(prior);await fs.writeFile(path,JSON.stringify(next)+'\n');for(const x of next.sources)console.log(x.name,x.status,x.products.length,'products',x.error||'');
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
module.exports={refresh};
