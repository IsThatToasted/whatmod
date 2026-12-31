// Fit evidence engine. Body ranges inferred from clothing labels are NOT tape measurements.
// Reference charts: US Nike alpha, Levi's US, VS panty guide; Journelle bra fitting guide.
// Data checked 2026-12-30. No body measurements are derived from height, weight, or appearance.
const smartSources={
 bra:'https://www.journelle.com/pages/bra-size-chart',
 vanity:'https://www.vanityfairlingerie.com/size-guide',
 vsBra:'https://customercare.victoriassecret.com/articles/Knowledge/2054',
 levi:'https://www.levi.com/US/en_US/info/sizeguide',
 nikeMT:'https://www.nike.com/size-fit/mens_tops_alpha',
 nikeMB:'https://www.nike.com/size-fit/mens_bottoms_alpha',
 nikeWT:'https://www.nike.com/size-fit/womens-tops-alpha/',
 nikePlusTop:'https://www.nike.com/size-fit/studio-fleece',
 nikeWB:'https://www.nike.com/size-fit/womens-bottoms-alpha/'
}
const smartMarkets=['Not sure','Men’s US','Women’s US','Women’s US plus','Unisex']
const smartFeel=['Not sure','Fits well','Too tight','Too loose']
const smartTopCuts=['Not sure','Regular tee / top','Slim / fitted','Relaxed / boxy','Oversized hoodie','Mega oversized hoodie']
const smartBottomCuts=['Not sure','Straight / regular jeans','Slim / skinny jeans','Relaxed / baggy jeans','Jogger / sweatpant','Straight-leg sweatpant','Relaxed lounge pant','Shorts','Legging / fitted']
const smartBraCuts=['Not sure','Full coverage','Balconette / demi','Plunge','T-shirt / molded','Wireless / bralette','Sports / compression','Minimizer','Push-up']
const smartPadding=['Not sure','Unlined','Lightly lined','Heavily padded / push-up']
const smartBandFit=['Not sure','Snug and level','Too tight / digs in','Loose / rides up']
const smartCupFit=['Not sure','Fits smoothly','Too tight / spills over','Gaps / wrinkles']
const smartFields={topSystem:'Not sure',topCut:'Not sure',topChestFit:'Not sure',topWaistFit:'Not sure',bottomSystem:'Not sure',bottomCut:'Not sure',bottomLabel:'',bottomLabelType:'Waist label (W)',bottomWaistFit:'Not sure',bottomHipFit:'Not sure',bottomThighFit:'Not sure',bottomRise:'Not sure',bottomStretch:'Not sure',pantyFeel:'Not sure',braSize:'',braSystem:'US',braBrand:'',braCut:'Not sure',braPadding:'Not sure',braBandFit:'Not sure',braCupFit:'Not sure',underbust:'',waistAtBand:'',thigh:''}
const smartRegions={chest:'Chest / bust',waist:'Natural waist',hips:'Hips / seat',underbust:'Underbust',waistAtBand:'Waist at pants band',inseam:'Inseam',thigh:'Thigh'}
const smartUSCup=['AA','A','B','C','D','DD','DDD','G','H']
const smartUKCup=['AA','A','B','C','D','DD','E','F','FF']
function smartParseBra(input,system='US'){
 const m=String(input||'').trim().toUpperCase().match(/^(\d{2})\s*([A-Z]{1,5})(?:\s*\([A-Z]{1,5}\)|\s*\/[A-Z]{1,5})?$/)
 if(!m)return null
 const band=+m[1],raw=m[2],uk=system==='UK',aliases={E:'DD',F:'DDD',DDDD:'G',DDDDD:'H'},cup=uk?raw:(aliases[raw]||raw),list=uk?smartUKCup:smartUSCup,idx=list.indexOf(cup)
 if(band<26||band>58||band%2||idx<0)return null
 return {band,cup,idx,label:band+cup,system:uk?'UK':'US',list,nominal:band+idx}
}
function smartBra(p){
 const b=smartParseBra(p.braSize,p.braSystem)
 if(!b)return {input:!!String(p.braSize||'').trim(),estimate:null,advice:[],valid:false}
 const bandOkay=p.braBandFit==='Snug and level',cupOkay=p.braCupFit==='Fits smoothly',light=['Unlined','Lightly lined'].includes(p.braPadding),distorting=['Sports / compression','Minimizer','Push-up'].includes(p.braCut)||p.braPadding==='Heavily padded / push-up'
 let low=b.nominal-3,high=b.nominal+3,quality=2
 const advice=[]
 // Common band + cup-difference rule is a nominal sizing convention, not an observed bust.
 if(bandOkay&&cupOkay&&light&&!distorting){low=b.nominal-2;high=b.nominal+2;quality=4}
 else if(bandOkay&&light&&!distorting&&p.braCupFit==='Too tight / spills over'){low=b.nominal-1;high=b.nominal+4;advice.push('Cup may be too small; the bust estimate allows more room. Try a larger cup at the same band or a fuller-coverage cut.')}
 else if(bandOkay&&light&&!distorting&&p.braCupFit==='Gaps / wrinkles'){low=b.nominal-4;high=b.nominal+1;advice.push('Cup gaping can reflect shape or volume. Try a different cut before assuming a smaller cup.')}
 if(distorting){low=b.nominal-4;high=b.nominal+4;quality=1;advice.push('Padding, minimizers, and compression distort the relationship between the label and full bust. Measure in an unpadded, non-compressive bra.')}
 const bandDirection=p.braBandFit==='Too tight / digs in'?1:p.braBandFit==='Loose / rides up'?-1:0
 const cupDirection=p.braCupFit==='Too tight / spills over'?1:p.braCupFit==='Gaps / wrinkles'?-1:0
 let trial=''
 if(bandDirection&&cupOkay){
  const nextBand=b.band+bandDirection*2,nextCup=b.list[b.idx-bandDirection]
  if(nextCup&&nextBand>=26&&nextBand<=58){trial=nextBand+nextCup;advice.push('Try sister size '+trial+' ('+b.system+') for a '+(bandDirection>0?'looser':'firmer')+' band with similar cup volume.')}
 }else if(bandDirection&&!cupOkay){advice.push('Band and cup fit must be checked together; a sister size alone may not solve both issues.')}
 else if(bandOkay&&cupDirection&&b.list[b.idx+cupDirection]){
  trial=b.band+b.list[b.idx+cupDirection]
  advice.push('Compare '+trial+' in a similar cut if '+(cupDirection>0?'the cup still feels too small':'gaping persists after checking cup shape')+'.')
 }
 if(!advice.length)advice.push(bandOkay&&cupOkay?'Keep this bra as a useful reference; still measure bust for fitted tops.':'Check band and cup separately to improve this estimate.')
 if(p.braBandFit==='Loose / rides up'||p.braBandFit==='Too tight / digs in'){low=Math.min(low,b.nominal-4);high=Math.max(high,b.nominal+4);quality=1}
 return {valid:true,parsed:b,trial,advice,estimate:{lo:low,hi:high,quality,kind:'estimated',source:b.label+' '+b.system+' bra label'+(p.braBrand?' · '+p.braBrand:''),url:smartSources.bra},nominal:b.nominal}
}
// VS and PINK's official bra-to-alpha table; these are different size families.
function smartBralette(b,brand){
 if(!b)return ''
 const pink=brand==='PINK',sizes=pink?[28,30,32,34,36,38,40,42]:[30,32,34,36,38,40,42,44],i=sizes.indexOf(b.band)
 const vs={0:['XXS','XXS','XS','','','','',''],1:['XXS','XS','S','M','','','',''],2:['XXS','XS','S','M','L','XL','',''],3:['XS','S','M','L','L','XL','XXL',''],4:['','S','M','L','XL','XXL','XXL',''],5:['','Curvy XS / S-DD','Curvy XS / S-DD','Curvy M / M-DD','Curvy M / L-DD','Curvy XL','Curvy XL',''],6:['','Curvy XS','Curvy S','Curvy M','Curvy L','Curvy XL','Curvy XXL',''],7:['','Curvy S','Curvy S','Curvy L','Curvy L','Curvy XXL','Curvy XXL','']}
 const pk={0:['','','XXS','XS','','','',''],1:['XXS','XXS','XS','S','M','L','',''],2:['XXS','XXS','XS','S','M','L','XL','XXL'],3:['XXS','XS','S','M','L','L','XL','XXL'],4:['','','S','M','L','XL','XXL','XXL'],5:['','','S-DD','S-DD','M-DD','L-DD','','']}
 return i>=0?((pink?pk:vs)[b.idx]?.[i]||''):''
}
function smartPantLabel(input,kind){
 const s=String(input||'').trim().toUpperCase()
 if(!s)return null
 if(kind==='Women’s US number'){
  const m=s.match(/^(\d{1,2})(?:\s*[-–/]\s*(\d{1,2}))?(W)?$/)
  if(!m)return null
  const lo=+m[1],hi=m[2]?+m[2]:lo
  return lo<=hi&&hi<=34?{lo,hi,plus:!!m[3],kind:'dress'}:null
 }
 let m=s.match(/^W?\s*(\d{2})\s*(?:[X×/]|\s+L\s*)\s*L?\s*(\d{2})$/)
 if(m){const w=+m[1],inseam=+m[2];return w>=20&&w<=60&&inseam>=15&&inseam<=45?{lo:w,hi:w,inseam,kind:'waist'}:null}
 m=s.match(/^W?\s*(\d{2})(?:\s*[-–/]\s*(\d{2}))?$/)
 if(!m)return null
 const lo=+m[1],hi=m[2]?+m[2]:lo
 return lo>=20&&hi<=60&&lo<=hi?{lo,hi,kind:'waist'}:null
}
function smartRow(size,chest,waist,hips,inseam,thigh){return {size:String(size),chest,waist,hips,inseam,thigh}}
function smartNike(market){
 const men=market==='Men’s US'||market==='Unisex'
 if(market==='Women’s US plus'){const c=[43,46,49,52,55.5,59.5],w=[38,41,44,47,50,54.5],h=[47,50,53,56,59.5,63];return ['0X','1X','2X','3X','4X'].map((s,i)=>smartRow(s,[c[i],c[i+1]],[w[i],w[i+1]],[h[i],h[i+1]]))}
 if(!men&&market!=='Women’s US')return []
 const sizes=men?['XXS','XS','S','M','L','XL','2X','3X','4X']:['XXS','XS','S','M','L','XL','2X']
 const c=men?[28.1,31.5,35,37.5,41,44,48.5,53.5,58,63]:[27.5,29.5,32.5,35.5,38,41,44.5,48.5]
 const w=men?[22.5,25.5,29,32,35,38,43,47.5,52.5,57]:[21.25,23.5,26,29,31.5,34.5,38.5,42.5]
 const h=men?[28.5,31.5,35,37.5,41,44,47,50.5,53.5,58.5]:[30.5,33,35.5,38.5,41,44,47,50]
 return sizes.map((s,i)=>smartRow(s,[c[i],c[i+1]],[w[i],w[i+1]],[h[i],h[i+1]]))
}
function smartLevi(market){
 if(market==='Men’s US'||market==='Unisex'){
  // Levi's detailed US guide uses different body measurements from the nominal jean size.
  const sizes=[26,27,28,29,30,31,32,33,34,35,36,38,40,42,44,46,48,50,52,54,56,58,60]
  return sizes.map(n=>smartRow(n,null,[n+.5,n+(n>=36?1.5:1)],[n+6.5,n+(n>=36?7.5:7)]))
 }
 if(!market.startsWith('Women’s US'))return []
 const data=[[24,'00/0',25.25,34],[25,'0/1',26.25,35],[26,'2/3',27.25,36],[27,'4/5',28.25,37],[28,'6/7',29.25,38],[29,'8/9',30.25,39],[30,'10/11',31.25,40],[31,'12/13',32.75,41.5],[32,'14/15',34.25,43],[33,'16/17',35.75,44.5],[34,'18/20',37.75,46.5],[34,'16W',38.25,47.25],[36,'18W',40.25,49.25],[38,'20W',42.25,51.25],[40,'22W',44.25,53.25],[42,'24W',46.25,55.25],[44,'26W',48.25,57.25]]
 return data.filter(([n,d])=>market!=='Women’s US plus'||d.endsWith('W')).map(([n,d,w,h])=>({...smartRow(n,null,[w,w],[h,h]),dress:d,plus:d.endsWith('W')}))
}
function smartLeviTop(market){
 if(market==='Men’s US'||market==='Unisex')return [['XS',32,34],['S',35,37],['M',38,40],['L',41,43],['XL',44,46]].map(([s,a,b])=>smartRow(s,[a,b]))
 if(market==='Women’s US plus')return [['1X',42.5,44.5],['2X',46.5,48.5],['3X',50.5,52.5]].map(([s,a,b])=>smartRow(s,[a,b]))
 if(market==='Women’s US')return [['XXS',31],['XS',33],['S',35],['M',37],['L',39.5],['XL',42.5],['2X',45.5]].map(([s,a])=>smartRow(s,[a-1,a+1]))
 return []
}
function smartComfrtRows(idx){
 if([0,2,6].includes(idx)){
  const rows=idx===6?fitRelaxTopRows:idx===2?[['XXS',30,34,22,24,32,34],...fitHoodieRows]:fitHoodieRows
  return rows.map(r=>smartRow(r[0],[r[1],r[2]],[r[3],r[4]],[r[5],r[6]]))
 }
 if([1,3,4,5].includes(idx)){
  const rows=idx===5?fitRelaxBottomRows:idx===3?[['XXS',22,24,32,34,28],...fitJoggerRows]:fitJoggerRows
  return rows.map(r=>smartRow(r[0],null,[r[1],r[2]],[r[3],r[4]],idx===4?null:r[5]))
 }
 return []
}
const smartReferenceCuts={'Oversized hoodie':0,'Mega oversized hoodie':2,'Relaxed / boxy':6,'Jogger / sweatpant':1,'Straight-leg sweatpant':3,'Relaxed lounge pant':5,'Shorts':4}
function smartBrand(b){return String(b||'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function smartFormat(n){return String(Math.round(n*10)/10)}
function smartRangeText(r){return !r?'—':smartFormat(r.lo)+(r.lo!==r.hi?'–'+smartFormat(r.hi):'')+' in'}
function smartProfile(p){
 p={...smartFields,...p}
 const list={},warnings=[],br=smartBra(p),add=(name,range)=>{
  if(range&&Number.isFinite(range.lo)&&Number.isFinite(range.hi)&&range.lo>0&&range.hi>=range.lo)(list[name]??=[]).push(range)
 }
 for(const k of Object.keys(smartRegions)){
  const n=fitNum(p[k]);if(n)add(k,{lo:n,hi:k==='waist'?Math.max(n,fitNum(p.waistMax)):n,quality:10,kind:'measured',source:'Tape measurement'})
 }
 if(br.estimate)add('chest',br.estimate)
 if(br.valid&&smartBrand(p.braBrand)==='vanityfair'&&p.braBandFit==='Snug and level'&&br.parsed.system==='US'&&br.parsed.band>=32&&br.parsed.band<=46)add('underbust',{lo:br.parsed.band-5,hi:br.parsed.band-4,quality:3,kind:'estimated',source:'Vanity Fair band guide · '+br.parsed.label,url:smartSources.vanity})
 if(br.valid&&fitNum(p.chest)>fitNum(p.underbust)&&fitNum(p.underbust))br.advice.push('Your measured bust and underbust differ by '+smartFormat(fitNum(p.chest)-fitNum(p.underbust))+' in. Different brands measure band differently; use the specific brand’s fitting method.')
 if(p.braSize&&!br.valid)warnings.push('Bra label '+p.braSize+' is outside the supported US/UK cup mapping. Double-check the format or enter a tape bust measurement.')
 // A pants waistband sits at a different height from the natural waist; never equate them.
 const bandWaist=fitNum(p.waistAtBand)
 if(bandWaist&&!fitNum(p.waist))warnings.push('Waist at the pants band is saved for rise/waistband fit, not treated as a natural-waist measurement.')
 function addRow(region,range,source,url,quality,feel,extra=0){
  if(!range)return
  let lo=range[0]-extra,hi=range[1]+extra
  // Garment fit tells direction, not an exact change in body inches. Expand the uncertainty only.
  if(feel==='Too tight'){hi+=2;quality=Math.min(quality,2)}
  else if(feel==='Too loose'){lo-=2;quality=Math.min(quality,2)}
  else if(feel!=='Fits well'){lo-=1;hi+=1;quality=Math.min(quality,3)}
  add(region,{lo:Math.max(1,lo),hi,quality,kind:'estimated',source,url})
 }
 function alpha(type){
  const top=type==='top',size=fitSize(p[type]),brand=p[type+'Brand'],b=smartBrand(brand),market=p[type+'System'],cut=p[type+'Cut']
  if(!size)return
  let rows=[],url='',source='',quality=2
  const ci=smartReferenceCuts[cut]
  if(b==='comfrt'&&Number.isInteger(ci)&&(top?[0,2,6]:[1,3,4,5]).includes(ci)){
   rows=smartComfrtRows(ci);url=fitChartUrls[ci];source='Comfrt '+cut+' '+size;quality=5
  }else if(top&&b.startsWith('levi')&&smartLeviTop(market).length){
   rows=smartLeviTop(market);url=smartSources.levi;source='Levi’s '+market+' '+size;quality=5
  }else if(b==='nike'&&smartNike(market).length){
   rows=smartNike(market);url=top?(market==='Women’s US plus'?smartSources.nikePlusTop:market.startsWith('Women’s US')?smartSources.nikeWT:smartSources.nikeMT):(market.startsWith('Women’s US')?smartSources.nikeWB:smartSources.nikeMB);source='Nike '+market+' '+size;quality=5
  }else if(smartNike(market).length){
   rows=smartNike(market);url=top?(market==='Women’s US plus'?smartSources.nikePlusTop:market.startsWith('Women’s US')?smartSources.nikeWT:smartSources.nikeMT):(market.startsWith('Women’s US')?smartSources.nikeWB:smartSources.nikeMB);source=(brand||'Unspecified brand')+' '+market+' '+size+' · Nike chart benchmark';quality=1
  }
  const row=rows.find(x=>x.size===size);if(!row)return
  const extra=(quality===1?1:0)+(!top&&['Elastic / drawstring','Very stretchy'].includes(p.bottomStretch)?1:0)
  if(top){addRow('chest',row.chest,source,url,quality,p.topChestFit,extra)}
  // A shirt label is not a good hip measurement, and pants are not a chest measurement.
  if(!top){addRow('waist',row.waist,source,url,quality,p.bottomWaistFit,extra);addRow('hips',row.hips,source,url,quality,p.bottomHipFit,extra)}
 }
 alpha('top')
 // Numeric pants tag and sizing market are separate so US women's 8 never means W8.
 const pants=smartPantLabel(p.bottomLabel,p.bottomLabelType)
 if(p.bottomLabel&&!pants)warnings.push('Pants reference size could not be read. Use W36, 36–38, 36x32, or choose Women’s US number for sizes such as 8.')
 if(pants){
  const b=smartBrand(p.bottomBrand),market=pants.kind==='dress'?(pants.plus?'Women’s US plus':'Women’s US'):p.bottomSystem
  let matched=[],source='',url='',quality=2,external=false
  if(b.startsWith('levi')&&smartLevi(market).length){
   matched=smartLevi(market).filter(r=>pants.kind==='waist'?+r.size>=pants.lo&&+r.size<=pants.hi:!!r.dress&&r.plus===pants.plus&&r.dress.replace('W','').split('/').map(Number).some(n=>n>=pants.lo&&n<=pants.hi))
   source='Levi’s '+market+' '+p.bottomLabel;url=smartSources.levi;quality=5
   // When a W size exists in both standard and plus ranges do not silently choose one.
   if(pants.kind==='waist'&&market==='Women’s US'&&matched.some(r=>r.plus)&&matched.some(r=>!r.plus))warnings.push('This Levi’s jean label occurs in regular and plus cuts; the estimate covers both.')
  }else if(pants.kind==='dress'){
   const map=pants.plus?[[16,16],[18,20],[22,24],[26,28],[30,32]]:[[0,0],[0,2],[4,6],[8,10],[12,14],[16,18],[20,22]],rows=smartNike(market)
   matched=rows.filter((r,i)=>map[i][1]>=pants.lo&&map[i][0]<=pants.hi);source=(p.bottomBrand||'US women’s')+' '+p.bottomLabel+' · Nike numeric benchmark';url=smartSources.nikeWB;quality=b==='nike'?5:1;external=true
  }
  if(matched.length){
   for(const k of ['waist','hips']){const ranges=matched.map(r=>r[k]).filter(Boolean);if(ranges.length)addRow(k,[Math.min(...ranges.map(r=>r[0])),Math.max(...ranges.map(r=>r[1]))],source,url,quality,k==='waist'?p.bottomWaistFit:p.bottomHipFit,1+(['Elastic / drawstring','Very stretchy'].includes(p.bottomStretch)?1:0))}
  }else if(pants.kind==='waist'){
   // W label is not a tape measure. Unknown brand gets a broad nominal estimate; never assume hips.
   addRow('waist',[pants.lo-2,pants.hi+2],(p.bottomBrand||'Jeans')+' W'+(pants.lo===pants.hi?pants.lo:pants.lo+'–'+pants.hi)+' nominal label','',1,p.bottomWaistFit)
   warnings.push('Waist labels vary by brand, rise and stretch; the W-size estimate is provisional. Measuring your natural waist and hips improves it.')
  }else warnings.push('No verified conversion for this numeric pants label. Enter your usual letter size or tape measurements.')
  if(pants.inseam&&!fitNum(p.inseam))add('inseam',{lo:pants.inseam,hi:pants.inseam,quality:2,kind:'estimated',source:'Pants label inseam (garment length)'})
 }
 alpha('bottom')
 let panty=fitVSRows.find(r=>r[0]===fitSize(p.panty)),pi=fitVSRows.indexOf(panty)
 if(panty&&['victoriassecret','pink','vspink','vs','victoriassecretpink'].includes(smartBrand(p.pantyBrand))){
  const prev=fitVSRows[pi-1]
  addRow('hips',[prev?prev[2]:panty[2]-2,panty[2]],'VS / PINK '+p.panty+' panty guide',fitVSChart,3,p.pantyFeel,1)
 }
 const best={},conflicts=[]
 for(const [name,arr] of Object.entries(list)){
  arr.sort((a,b)=>b.quality-a.quality||(a.hi-a.lo)-(b.hi-b.lo))
  const primary=arr[0];best[name]=primary
  if(primary.kind==='estimated'&&primary.quality>=3){
   const second=arr.find((r,i)=>i&&r.quality>=3&&r.source!==primary.source&&Math.min(r.hi,primary.hi)-Math.max(r.lo,primary.lo)>=1)
   if(second){
    const lo=Math.max(primary.lo,second.lo),hi=Math.min(primary.hi,second.hi),center=(lo+hi)/2
    best[name]={...primary,lo:Math.max(primary.lo,Math.min(lo-.5,center-1)),hi:Math.min(primary.hi,Math.max(hi+.5,center+1)),source:primary.source+' + '+second.source,url:primary.url,kind:'estimated'}
   }
  }
  const other=arr.find((r,i)=>i&&(r.hi<primary.lo||r.lo>primary.hi))
  if(other)conflicts.push(smartRegions[name]+': '+primary.source+' and '+other.source+' disagree. '+(primary.kind==='measured'?'Using tape measurement.':'Treat the estimate cautiously; measure if possible.'))
 }
 if(p.topChestFit==='Too tight'&&p.topWaistFit==='Too loose'||p.topChestFit==='Too loose'&&p.topWaistFit==='Too tight')warnings.push('Your reference top fits differently at chest and waist. A different cut may fit better than changing the whole size.')
 if(p.bottomThighFit==='Too tight')warnings.push('Thighs feel tight in your reference pants. Favor a roomier thigh/leg cut rather than automatically sizing up the waist.')
 if(['Elastic / drawstring','Very stretchy'].includes(p.bottomStretch))warnings.push('Your stretchy reference waistband may fit several waist sizes; compare a rigid waistband with tape measurements.')
 if(p.bottomRise!=='Not sure'&&p.bottomRise)warnings.push('Your reference pants use '+p.bottomRise.toLowerCase()+'. Compare rise and waistband placement, especially across cuts.')
 return {best,list,bra:br,pants,warnings:[...new Set([...conflicts,...warnings])]}
}
// Rank by coverage of evidence intervals, not pseudo-probabilities. Direct tape evidence is a hard constraint.
function smartOverlap(r,span){
 if(!r||!span)return 0
 if(r.lo===r.hi)return r.lo>=span[0]&&r.lo<=span[1]?1:0
 const overlap=Math.max(0,Math.min(r.hi,span[1])-Math.max(r.lo,span[0]))
 return overlap/(r.hi-r.lo)
}
function smartRank(rows,profile,type,{usual='',preference='As designed',related='',allowPointCharts=false,comparison=false}={}){
 const keys=type==='top'?['chest','waist','hips']:['waist','hips'],primary=type==='top'?'chest':profile.best.waist?'waist':'hips'
 const evidence=keys.filter(k=>profile.best[k]&&rows.some(x=>x[k]))
 if(!evidence.includes(primary))return {choices:[],missing:true}
 const direct=evidence.filter(k=>profile.best[k].kind==='measured')
 const inferred=evidence.filter(k=>!direct.includes(k))
 const score=rows.map(row=>{
  let total=0,weight=0,hard=false,zero=[],full=true
  for(const k of evidence){
   const e=profile.best[k],span=row[k];if(!span){hard=true;continue}
   // Some reference charts give target points rather than intervals; compare with a clearly widened point.
   const bounds=allowPointCharts&&span[0]===span[1]?[span[0]-.75,span[1]+.75]:span
   const cov=smartOverlap(e,bounds),w=(k===primary?2:1)*(e.kind==='measured'?2:1)
   if(e.kind==='measured'&&!(e.lo>=bounds[0]&&e.hi<=bounds[1])&&!(comparison&&cov>0))hard=true
   if(cov===0)zero.push(k)
   if(cov<.999)full=false
   total+=cov*w;weight+=w
  }
  return {row,score:weight?total/weight:0,hard,zero,full}
 }).filter(x=>!x.hard)
 if(!score.length)return {choices:[],conflict:true}
 // Inferred secondary dimensions may disagree; don't let them veto measured primary dimensions.
 let candidates=score.filter(x=>!x.zero.length)
 let conflict=false
 if(!candidates.length){
  if(!direct.length)return {choices:[],conflict:true}
  candidates=score.filter(x=>!x.zero.includes(primary)||direct.includes(primary))
  if(!candidates.length)return {choices:[],conflict:true}
  conflict=true
 }
 if(!direct.length)candidates=candidates.filter(x=>x.score>0)
 if(!candidates.length)return {choices:[],conflict:true}
 const bestScore=Math.max(...candidates.map(x=>x.score)),pool=candidates.filter(x=>x.score>=bestScore-.08)
 const ordered=pool.sort((a,b)=>rows.indexOf(a.row)-rows.indexOf(b.row))
 let pick=ordered.find(x=>x.row.size===related)
 if(preference==='Closer fit')pick=ordered[0]
 else if(preference==='Extra room')pick=ordered.at(-1)
 else if(!pick)pick=ordered.find(x=>x.row.size===usual)||ordered[0]
 const estimated=inferred.length>0
 const alternatives=candidates.filter(x=>x.row.size!==pick.row.size&&x.score>=bestScore-.22).sort((a,b)=>b.score-a.score).map(x=>x.row.size)
 return {choice:pick.row,choices:[...new Set([pick.row.size,...alternatives])],estimated,conflict,partial:!pick.full,evidence,primary}
}
const smartRegionFields={top:['chestFit','waistFit','shoulderFit','sleeveFit','lengthFit'],bottom:['waistFit','hipFit','thighFit','riseFit','lengthFit'],panty:['waistFit','hipFit','riseFit'],bra:['bandFit','cupFit']}
const smartRegionNames={chestFit:'Chest / bust',waistFit:'Waistband / waist',shoulderFit:'Shoulders',sleeveFit:'Sleeve length',lengthFit:'Length / inseam',hipFit:'Hips / seat',thighFit:'Thighs',riseFit:'Rise',bandFit:'Band',cupFit:'Cups'}
function smartTrial(f,type){
 if(!f?.size)return null
 const dims=(smartRegionFields[type]||[]).filter(k=>f[k]&&f[k]!=='Not sure'&&f[k]!=='No feedback')
 const width=dims.filter(k=>!['sleeveFit','lengthFit','riseFit'].includes(k))
 const up=width.filter(k=>f[k]==='Too tight'),down=width.filter(k=>f[k]==='Too loose')
 const lengths=dims.filter(k=>['sleeveFit','lengthFit','riseFit'].includes(k)&&['Too short','Too long','Too high','Too low'].includes(f[k]))
 const feel=['Fits well','Too tight','Too loose'].includes(f.feel)?f.feel:''
 if(!feel&&!dims.length)return null
 const detail=dims.map(k=>smartRegionNames[k]+' '+f[k].toLowerCase()).join('; ')
 if(up.length&&down.length||up.length&&feel==='Too loose'||down.length&&feel==='Too tight')return {kind:'conflict',size:'',reason:'Opposing fit issues ('+detail+'). A different cut may work better than changing the whole size.'}
 let dir=up.length?1:down.length?-1:feel==='Too tight'?1:feel==='Too loose'?-1:0
 if(!up.length&&!down.length&&lengths.length)return {kind:'length',size:fitSize(f.size),reason:'Length or rise is the issue ('+detail+'). Try a different inseam, tall/petite length, or rise before changing width.'}
 if(type==='bra'&&dir)return {kind:'conflict',size:'',reason:'Check band and cup independently using the bra fit profile; letter-size stepping does not apply to bras.'}
 if(dir){
  const candidate=fitStep(f.size,dir)
  return {kind:'step',size:candidate,reason:'Your trial: '+f.size+' '+(detail||feel.toLowerCase())+'. '+(candidate?'Try '+candidate+' next.':'No adjacent letter size known; check the size chart.')}
 }
 if(!feel&&!width.length)return {kind:'partial',size:fitSize(f.size),reason:'Only length or rise was confirmed ('+detail+'). Check overall fit before using this size as a reference.'}
 return {kind:feel==='Fits well'?'confirmed':'partial',size:fitSize(f.size),reason:'Your trial: '+f.size+(detail?' · '+detail: ' fits well')+'.'+(feel!=='Fits well'?' Only specific areas were assessed.':'')}
}
function smartHasFeedback(f,type){return !!smartTrial(f,type)}
function smartRelated(s,person,all){
 const type=fitType(s),info=fitInfo(s)
 if(!Number.isInteger(info.chart))return null
 const matches=[]
 for(const r of state.extra){
  if(r.kind!=='fit-feedback'||r.person!==person||r.style===s.i)continue
  const other=all instanceof Map?all.get(r.style):all.find(x=>x.i===r.style)
  if(!other||other.collection!==s.collection||other.cat!==s.cat||fitInfo(other).chart!==info.chart||fitType(other)!==type)continue
  const trial=smartTrial(r,type);if(trial?.kind==='confirmed'&&trial.size)matches.push({size:trial.size,title:other.t})
 }
 // Related pieces only contribute if their confirmed sizes agree.
 return matches.length&&matches.every(x=>x.size===matches[0].size)?matches[0]:null
}

// One observation per tried size. The latest assessment replaces an older one at that size.
function trialHistory(previous,next){
 if(!smartTrial(next,fitTypeForTrial(next)))return []
 const history=[...(Array.isArray(previous.history)?previous.history:[])]
 const {history:ignored,...last}=previous
 if(last.size&&fitSize(last.size)!==fitSize(next.size))history.push(last)
 return history.filter(x=>fitSize(x.size)!==fitSize(next.size)).slice(-10)
}
function fitTypeForTrial(f){return f.bandFit?'bra':f.chestFit?'top':f.thighFit?'bottom':'panty'}
function compareTrials(f,type,available){
 const latest=smartTrial(f,type)
 if(!latest||!Array.isArray(f.history)||!f.history.length||!['top','bottom','panty'].includes(type))return latest
 const rows=[...f.history,f].map(x=>({x,i:fitSizes.indexOf(fitSize(x.size)),trial:smartTrial(x,type)})).filter(r=>r.i>=0&&r.trial)
 if(rows.length<2||latest.kind!=='step')return latest
 const tight=rows.filter(r=>r.trial.kind==='step'&&fitSizes.indexOf(r.trial.size)>r.i)
 const loose=rows.filter(r=>r.trial.kind==='step'&&r.trial.size&&fitSizes.indexOf(r.trial.size)<r.i)
 const lo=Math.max(-1,...tight.map(r=>r.i)),hi=Math.min(fitSizes.length,...loose.map(r=>r.i))
 const fits=rows.filter(r=>r.trial.kind==='confirmed'&&r.i>lo&&r.i<hi)
 const reason=rows.map(r=>r.trial.reason.split('. ')[0]).join(' · ')
 if(fits.length)return {kind:'confirmed',size:fits.at(-1).trial.size,reason:'Previously confirmed in this style. '+reason}
 if(lo<0||hi===fitSizes.length)return latest
 const middle=fitSizes.filter((s,i)=>i>lo&&i<hi&&(!available.length||available.includes(s)))
 if(middle.length===1)return {kind:'step',size:middle[0],reason:fitSizes[lo]+' felt tight and '+fitSizes[hi]+' felt loose. '+middle[0]+' is the only intermediate size to try.'}
 return {kind:'conflict',size:'',reason:middle.length?'Compare '+middle.join(' / ')+'. '+reason:'No intermediate size matches both trials. Check the cut or fabric. '+reason}
}
