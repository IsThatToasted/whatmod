import "./living-core.js";
const C = (globalThis as any).LivingCatalogCore;
const base = Deno.env.get("SUPABASE_URL")!;
const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
const headers = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json","Cache-Control":"no-store"};
const reply = (v:unknown,status=200)=>new Response(JSON.stringify(v),{status,headers});
async function bounded(res:Response,max:number){
 if(!res.body)throw Error("Empty response");
 const reader=res.body.getReader();const chunks:Uint8Array[]=[];let bytes=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>max)throw Error("Feed exceeds limit");chunks.push(value)}}finally{await reader.cancel().catch(()=>{})}
 const out=new Uint8Array(bytes);let pos=0;for(const chunk of chunks){out.set(chunk,pos);pos+=chunk.length}
 return JSON.parse(new TextDecoder().decode(out));
}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"POST only"},405);
 try{
  const token=req.headers.get("Authorization")||"";
  if(!/^Bearer [A-Za-z0-9._-]+$/.test(token)||token.length>5000)return reply({error:"Sign in first"},401);
  const userRes=await fetch(base+"/auth/v1/user",{headers:{Authorization:token,apikey:anon},signal:AbortSignal.timeout(6000)});
  if(!userRes.ok)return reply({error:"Sign in again to scan"},401);
  const user=await userRes.json();if(!user.id)return reply({error:"Sign in first"},401);
  const body=await bounded(req as unknown as Response,4096);
  const source=C.storefront(body.source),page=Math.min(10,Math.max(1,Number(body.page)||1));
  if(!source||!C.allowedServer(source)||!Number.isInteger(page))return reply({error:"Server scans support approved retailers or an exact *.myshopify.com storefront. Try the public JSON import for other sites."},400);
  const quota=await fetch(base+"/rest/v1/rpc/oc_living_take_scan",{method:"POST",headers:{Authorization:"Bearer "+service,apikey:service,"Content-Type":"application/json"},body:JSON.stringify({p_user:user.id}),signal:AbortSignal.timeout(6000)});
  if(!quota.ok)return reply({error:"Scan quota unavailable. Try public JSON import."},503);
  if(await quota.json()!==true)return reply({error:"Daily free scan limit reached. Try again tomorrow or import a JSON file."},429);
  // Never forward credentials or follow redirects. Fixed same-host Shopify paths only.
  for(const endpoint of C.endpoints(source,page)){
   try{
    const res=await fetch(endpoint,{redirect:"error",headers:{Accept:"application/json"},signal:AbortSignal.timeout(9000)});
    if(!res.ok){await res.body?.cancel();continue}
    const raw=await bounded(res,2500000);
    const products=C.normalize(raw,source,body.section==="vs"?"vs":"streetwear");
    if(!Array.isArray(raw.products)&&!raw.product&&!raw.title)continue;
    return reply({products,next:Array.isArray(raw.products)&&raw.products.length>=100&&page<10,page,source,checkedAt:new Date().toISOString()});
   }catch{/* one product-specific fallback only */}
  }
  return reply({error:"No accessible public Shopify feed. The store may block scans or use another platform."},422);
 }catch{return reply({error:"Scan failed. Check the source or try again later."},400)}
});
