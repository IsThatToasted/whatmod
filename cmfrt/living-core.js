/* Living Catalog: bounded storefront metadata, no AI service or private data. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.LivingCatalogCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const clean=(v,n=100)=>String(v??'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
const norm=v=>clean(v,300).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const uniq=(a,n=30)=>[...new Set(a.filter(Boolean))].slice(0,n);
const official=[{name:'Comfrt',url:'https://comfrt.com',section:'comfrt'},{name:'Evil Vice',url:'https://evilvice.com',section:'streetwear'}];
function url(v,base){if(typeof v!=='string'||!v.trim())return '';try{const u=new URL(String(v||''),base);if(u.protocol!=='https:'||u.username||u.password||u.port||!u.hostname.includes('.')||u.href.length>2000)return '';return u.href}catch{return ''}}
function storefront(v){let raw=String(v||'').trim();if(!/^https?:\/\//i.test(raw))raw='https://'+raw;const u=url(raw);if(!u)return '';const p=new URL(u);if(!/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/i.test(p.hostname)||/\.local$|\.internal$/i.test(p.hostname))return '';const route=p.pathname.match(/\/(products|collections)\/([a-z0-9][a-z0-9_-]{0,150})(?:\.js|\.json)?(?:\/|$)/i);return p.origin+(route?'/'+route[1].toLowerCase()+'/'+route[2]:'')}
function endpoints(v,page=1){const s=storefront(v);if(!s)return [];const u=new URL(s),p=u.pathname;if(p.startsWith('/products/'))return [s+'.js',s+'.json'];if(p.startsWith('/collections/'))return [s+'/products.json?limit=100&page='+page];return [u.origin+'/products.json?limit=100&page='+page]}
function allowedServer(v){const s=storefront(v);if(!s)return false;const h=new URL(s).hostname;return official.some(x=>new URL(x.url).hostname===h)||/^[a-z0-9][a-z0-9-]{0,62}\.myshopify\.com$/.test(h)}
function category(title,type=''){const t=norm(title+' '+type);for(const [re,c] of [[/\b(gift card|giftcard|shipping protection|insurance|digital download|blanket|pillow|comforter|duvet|mattress|sheet set)\b/,''],[/\b(panties|panty|thong|boyshort|cheeky|bikini underwear)\b/,'Panties'],[/\b(bra|bralette)\b/,'Bras'],[/\b(hoodie|hooded|hoodies)\b/,'Hoodies'],[/\b(sweatpants|jogger|joggers|sweatpant)\b/,'Sweatpants'],[/\b(shorts|short)\b/,'Sweat shorts'],[/\b(jeans|denim)\b/,'Denim'],[/\b(pants|trousers|leggings|legging)\b/,'Bottoms'],[/\b(crewneck|crew neck|sweatshirt|crew)\b/,'Sweatshirts & crews'],[/\b(tee|tees|t shirt|tshirt)\b/,'Tees'],[/\b(jacket|coat|vest|windbreaker)\b/,'Outerwear'],[/\b(shirt|top|tank|cami|polo)\b/,'Tops'],[/\b(hat|cap|beanie|snapback)\b/,'Headwear'],[/\b(shoe|shoes|sneaker|sneakers|slides|slipper|slippers)\b/,'Footwear'],[/\b(sock|socks|bag|belt|scarf)\b/,'Accessories'],[/\b(swim|swimsuit|bikini)\b/,'Swimwear'],[/\b(pajama|pajamas|sleepwear)\b/,'Sleepwear']])if(re.test(t))return c;return 'Other'}
function normalize(raw,source,section='streetwear'){
 const src=storefront(source);if(!src||!raw||typeof raw!=='object')return [];
 const origin=new URL(src).origin;
 const list=Array.isArray(raw)?raw:Array.isArray(raw.products)?raw.products:raw.product?[raw.product]:raw.title?[raw]:[];
 return list.slice(0,250).flatMap(p=>{
  if(!p||typeof p!=='object')return [];const title=clean(p.title),handle=clean(p.handle,160),cat=category(title,p.product_type||p.type);if(!title||!cat||!/^[a-z0-9][a-z0-9_-]*$/i.test(handle))return [];
  const sourceUrl=origin+'/products/'+handle, id=clean(p.id||handle,80), opts=(Array.isArray(p.options)?p.options:[]).slice(0,4).map((o,i)=>({name:norm(typeof o==='string'?o:o?.name),pos:typeof o==='object'&&Number.isInteger(o?.position)?o.position:i+1}));
  const colorPos=opts.find(o=>/^(colou?r|colourway|colorway|shade)$/.test(o.name))?.pos, sizePos=opts.find(o=>/^(size|sizing|clothing size)$/.test(o.name))?.pos;
  const images=(Array.isArray(p.images)?p.images:[]).slice(0,100).map(im=>typeof im==='string'?{url:url(im,origin)}:{id:String(im?.id??''),url:url(im?.src||im?.url,origin),alt:clean(im?.alt,200),variants:Array.isArray(im?.variant_ids)?im.variant_ids.map(String):[]}).filter(im=>im.url);
  const first=images[0]?.url||url(p.featured_image?.src||p.featured_image||p.image?.src,origin);
  const variants=Array.isArray(p.variants)?p.variants.slice(0,400):[];
  const colors=new Map();
  for(const v of variants.length?variants:[{}]){
   if(!v||typeof v!=='object')continue;
   const option=i=>i?clean(v['option'+i]??v.options?.[i-1]):'';
   const color=option(colorPos)||'Unspecified', size=option(sizePos), key=norm(color)||'unspecified';
   const im=images.find(x=>(v.image_id&&x.id===String(v.image_id))||x.variants?.includes(String(v.id)))?.url||url(v.featured_image?.src,origin)||images.find(x=>colorPos&&norm(x.alt).split(' ').includes(norm(color)))?.url||'';
   const c=colors.get(key)||{name:color,image:'',sizes:[],available:false,price:null};
   if(im&&!c.image)c.image=im;if(size&&size.toLowerCase()!=='default title')c.sizes.push(size.slice(0,24));
   if(v.available===true)c.available=true;
   // AJAX product .js prices are integer minor units; list JSON prices normally use strings.
   const price=typeof v.price==='number'?v.price/100:typeof v.price==='string'&&/^\d+(?:\.\d{1,2})?$/.test(v.price)?Number(v.price):null;
   if(price!==null&&Number.isFinite(price)&&price>=0)c.price=c.price===null?price:Math.min(c.price,price);
   colors.set(key,c);
  }
  const shades=[...colors.values()].slice(0,32).map(c=>({...c,sizes:uniq(c.sizes,30),image:c.image||(colors.size===1?first:'')}));
  return [{id,title,handle,cat:section==='vs'&&cat==='Other'?'Other':cat,source:sourceUrl,vendor:clean(p.vendor),image:first,colors:shades}];
 });
}
function hash(v){let a=2166136261,b=0x9e3779b9;for(const c of String(v)){a=Math.imul(a^c.charCodeAt(0),16777619);b=Math.imul(b^c.charCodeAt(0),2246822519)}return (a>>>0).toString(36).padStart(7,'0')+(b>>>0).toString(36).padStart(7,'0')}
const id=(prefix,v)=>prefix+hash(v);
function brandName(x){return norm(x)}
function plan(products,source,existing,extra,brands,limit=50){
 const additions=[], seen=new Set(), section=source.section||'streetwear', brandTitle=clean(source.name), b=brands.find(x=>norm(x.title)===norm(brandTitle)),bid=section==='streetwear'?(b?.id||id('lbrand',norm(brandTitle))):'';
 // Work only with the precise category/brand; match exact normalized titles or prior origin identity.
 const catalog=existing.filter(s=>s.section===section&&(section!=='streetwear'||s.brand===bid)).map(s=>({...s,d:{...s.d}}));
 let count=0,variants=0;
 for(const p of products.slice(0,600)){
  if(count>=limit||!p?.title||!p?.colors?.length||!url(p.source)||!Array.isArray(p.colors))continue;
  const stable=id('living',section+'|'+bid+'|'+new URL(p.source).origin+'|'+String(p.id)),title=clean(p.title);
  if(seen.has(stable))continue;seen.add(stable);
  const original=catalog.find(s=>s.i===stable)||catalog.find(s=>norm(s.t)===norm(title));
  const parent=original?.i??stable,known=new Set(Object.keys(original?.d||{}).map(norm));
  const newColors=p.colors.slice(0,32).filter(c=>c?.name&&(!original||norm(c.name)!=='unspecified')&&!known.has(norm(c.name)));
  if(!newColors.length)continue;
  if(!original&&section==='streetwear'&&!b&&!additions.some(x=>x.id===bid))additions.push({id:bid,title:brandTitle,kind:'brand',url:'',color:''});
  let first=!original;
  for(const c of newColors){
   const color=clean(c.name),key=norm(color);if(!key||known.has(key))continue;known.add(key);
   const row={id:first?parent:id('lvariant',String(parent)+'|'+key),title:original?.t||title,color,url:url(c.image)||'',catalogSizes:uniq((Array.isArray(c.sizes)?c.sizes:[]).map(x=>clean(x,24)),30),source:url(p.source),livingOrigin:storefront(source.url),livingProduct:stable};
   if(first){Object.assign(row,{section,brand:bid,cat:clean(p.cat,80)||'Other',line:'',number:'',archive:false});first=false;count++}
   else{Object.assign(row,{kind:'variant',parent});variants++}
   if(!extra.some(x=>x.id===row.id)&&!additions.some(x=>x.id===row.id))additions.push(row);
  }
  if(original)count++;
  if(!original)catalog.push({i:parent,t:title,section,brand:bid,d:Object.fromEntries(newColors.map(c=>[c.name,[]]))});
 }
 return {additions,count,variants};
}
return {clean,norm,url,storefront,endpoints,allowedServer,normalize,category,official,plan,id};
});
