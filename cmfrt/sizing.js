// Sizing is advisory: profile and feedback records use the existing shared closet sync.
const fitSizes=['XXS','XS','S','M','L','XL','2X','3X','4X','5X','6X']
const fitVSChart='https://customercare.victoriassecret.com/articles/Knowledge/2053'
const fitVSRows=[['XXS',23,33.5],['XS',25,35.5],['S',27,37.5],['M',29,39.5],['L',32,42.5],['XL',36,46.5],['2X',38,48.5]]
const fitJoggerRows=[['XS',24,29,34,36,29],['S',26,32,36,38,29],['M',29,34,38,41,29],['L',32,37,41,44,29.25],['XL',35,43,43,47,29.5],['2X',39,47,45,50,29.75],['3X',44,53,50,55,30]]
const fitRelaxBottomRows=[['XS',24,26,34,36,30],['S',26,28,36,38,30],['M',28,30,38,40,30],['L',30,33,40,42,30.25],['XL',33,36,42,44,30.375],['2X',36,40,45,48,30.5],['3X',40,44,49,52,30.625]]
const fitHoodieRows=[['XS',32,35,24,29,34,36],['S',34,37,26,32,36,38],['M',36,41,29,34,38,41],['L',38,45,32,37,41,44],['XL',41,49,35,43,43,47],['2X',45,53,39,47,45,50],['3X',49,55,44,53,50,55]]
const fitRelaxTopRows=[['XS',32,35,24,26,34,36],['S',34,37,26,28,36,38],['M',36,40,28,30,38,40],['L',38,41,30,33,40,42],['XL',41,45,33,36,42,44],['2X',45,50,36,40,45,48],['3X',49,53,40,44,49,52]]
const fitChartLabels=['Oversized','Oversized jogger','Mega oversized','Oversized straight-leg','Oversized short','Relaxed','Relaxed']
let fitPerson=1,fitDraft={},fitRows=[],fitLimit=30,fitFilter={brand:'Comfrt',category:'All categories',q:'',owned:false,known:false}
function fitSize(s){s=String(s||'').trim().toUpperCase().replace(/\s+/g,'');return ({XXL:'2X',XXXL:'3X',XXXXL:'4X',XXXXXL:'5X'})[s]||s.replace(/^(\d)XL$/,'$1X')}
function fitNum(s){const n=Number(s);return s!==''&&s!==null&&s!==undefined&&Number.isFinite(n)&&n>0?n:0}
function fitProfileId(person){return 'fitprofile'+person}
function fitFeedbackId(person,s){return 'fitfeedback'+person+(typeof s.i==='number'?'c'+s.i:String(s.i).replace(/[^a-z0-9]/gi,'').toLowerCase()).slice(0,28)}
function fitProfile(person){
 const saved=state.extra.find(x=>x.id===fitProfileId(person)&&x.kind==='fit-profile')
 return {top:'',bottom:'',panty:'',topBrand:'',bottomBrand:'',pantyBrand:'',preference:'As designed',chest:'',waist:'',waistMax:'',hips:'',inseam:'',weight:'',...(saved?.profile||{})}
}
function fitFeedback(person,s){
 const row=state.extra.find(x=>x.id===fitFeedbackId(person,s)&&x.kind==='fit-feedback')
 if(row)return row
 return {}
}
function fitUpsert(record){const i=state.extra.findIndex(x=>x.id===record.id);if(i<0)state.extra.push(record);else state.extra[i]=record}
function fitStyles(){
 const b=streetBrands()
 return original.map(s=>({...s,collection:'Comfrt'})).concat(vsStyles.map(s=>({...s,collection:'Victoria’s Secret'})),state.extra.filter(x=>!x.kind&&['comfrt','vs','streetwear'].includes(x.section||'comfrt')).map(x=>({t:x.title,i:x.id,cat:x.cat||'Custom',line:x.line||'',number:x.number||'',archive:x.archive,d:{[x.color]:[x.url,[]]},collection:x.section==='vs'?'Victoria’s Secret':x.section==='streetwear'?b.find(y=>y.id===x.brand)?.title||'Streetwear':'Comfrt'})))
}
function fitType(s){
 if(['Kids','Pets','Accessories','Home'].includes(s.cat))return 'special'
 if(s.collection==='Victoria’s Secret')return 'panty'
 if(s.cat==='Underwear')return /bra\b/i.test(s.t)?'special':'bottom'
 if(['Sweatpants','Sweat shorts','Lounge shorts','Other pants','Leggings & bike shorts','Bottoms'].includes(s.cat))return 'bottom'
 if(['Hoodies','Shirts & tees','Sweatshirts & crews','Tanks & more','Outerwear','Tees','Tops'].includes(s.cat))return 'top'
 if(s.cat==='Sleepwear')return /pant|short/i.test(s.t)?'bottom':/tee|shirt|hoodie/i.test(s.t)?'top':'special'
 return 'unknown'
}
function fitInfo(s){
 if(s.collection==='Comfrt'){const a=fitData[s.t]||{};return {...a,fit:a.fit||fitChartLabels[a.chart]||''}}
 if(s.collection==='Victoria’s Secret')return {fit:s.cat==='Other'?'Cut varies':s.cat,chart:'vs'}
 return {}
}
function fitAvailable(s){return [...new Set(Object.values(s.d).flatMap(v=>v[1]||[]).map(fitSize).filter(Boolean))]}
function fitStep(size,direction){const ix=fitSizes.indexOf(fitSize(size));return ix<0?'':fitSizes[ix+direction]||''}
function fitRecommendation(s,p,feedback){
 const info=fitInfo(s),type=fitType(s),available=fitAvailable(s)
 const exact=Number.isInteger(info.chart)
 let chartIndex=info.chart
 if(!exact&&s.collection==='Comfrt'){
  if(type==='top'&&s.cat==='Hoodies'&&info.fit==='Mega oversized')chartIndex=2
  else if(type==='top'&&s.cat==='Hoodies'&&info.fit==='Oversized')chartIndex=0
  else if(type==='top'&&['Hoodies','Shirts & tees','Sweatshirts & crews'].includes(s.cat)&&info.fit==='Relaxed')chartIndex=6
  else if(type==='bottom'&&['Sweatpants','Other pants'].includes(s.cat)&&info.fit==='Oversized')chartIndex=/straight|wide/i.test(s.t)?3:1
  else if(type==='bottom'&&['Sweat shorts','Lounge shorts'].includes(s.cat)&&info.fit==='Oversized')chartIndex=4
  else if(type==='bottom'&&['Sweatpants','Other pants','Sweat shorts','Lounge shorts'].includes(s.cat)&&info.fit==='Relaxed')chartIndex=5
 }
 const comparable=!exact&&Number.isInteger(chartIndex)
 const chart=info.chart==='vs'?fitVSChart:Number.isInteger(chartIndex)?fitChartUrls[chartIndex]:''
 const chartLevel=exact?'Style chart':'Comparable estimate'
 const chartPrefix=exact?'':'Estimated from a similar documented Comfrt cut, not this style’s own chart. '
 const fallback='Check size chart'
 function result(size,level,reason){const unlisted=!!(size&&available.length&&!available.includes(fitSize(size)));return {size:(s.collection==='Victoria’s Secret'&&size==='2X'?'XXL':size)||fallback,level,reason:reason+(unlisted?' This size is not in the catalog’s listed size range. Check availability.':''),fit:info.fit||'Fit not verified',chart,comparable,url:info.url||'',unlisted}}
 if(feedback.feel&&feedback.feel!=='No feedback'&&feedback.size){
  if(feedback.feel==='Fits well')return result(fitSize(feedback.size),'Your fit','You reported that '+feedback.size+' fits well.'+(feedback.note?' '+feedback.note:''))
  if(['Too loose','Too tight'].includes(feedback.feel)){
   const step=fitStep(feedback.size,feedback.feel==='Too loose'?-1:1)
   if(step){
    let note='You reported '+feedback.size+' was '+feedback.feel.toLowerCase()+'. Try '+step+' next.'
    if(info.chart===1&&type==='bottom'&&!/straight|wide|barrel/i.test(s.t)){
     const row=fitJoggerRows.find(r=>r[0]===step),w=Math.max(fitNum(p.waist),fitNum(p.waistMax)),h=fitNum(p.hips)
     if(row&&((w&&w>row[2])||(h&&h>row[4])))note+=' Your measurement is above the chart’s '+step+' range; confirm waist and hip before buying.'
    }
    return result(step,'Your fit',note+(feedback.note?' '+feedback.note:''))
   }
   return result('','Your fit','You reported '+feedback.size+' was '+feedback.feel.toLowerCase()+'. No adjacent letter size known; compare the brand chart.')
  }
 }
 if(type==='special'||type==='unknown'){
  const one=available.length===1&&/^(one size|os|osfa)$/i.test(available[0])
  return result(one?available[0]:'','Not comparable',one?'Only one size is listed.':'Adult top/bottom sizing does not reliably apply to this item; check the product-specific guide.')
 }
 const waist=fitNum(p.waist),waistMax=Math.max(waist,fitNum(p.waistMax)),hips=fitNum(p.hips),chest=fitNum(p.chest)
 const usual=fitSize(type==='top'?p.top:type==='panty'?p.panty:p.bottom),reference=type==='top'?p.topBrand:type==='panty'?p.pantyBrand:p.bottomBrand
 if(type==='panty'&&(hips||waistMax)){
  const which=hips?'hip':'waist',measure=hips||waistMax,ix=hips?2:1
  // VS guide lists body measurements; prioritize hip as the brand advises.
  const row=fitVSRows.find(r=>measure<=r[ix])
  if(row)return result(row[0],'Brand chart','Based on your '+which+' measurement of '+measure+' in and the US VS panty guide. '+(hips&&waistMax?'Hip is prioritized if sizes differ. ':'')+'Older or regional styles may fit differently.')
  return result('','Outside chart','Your '+which+' measurement exceeds the published XS–XXL chart range. Check the specific style and extended sizing.')
 }
 if([1,3,4,5].includes(chartIndex)&&type==='bottom'&&(waistMax||hips)){
  const table=chartIndex===5?fitRelaxBottomRows:chartIndex===3?[['XXS',22,24,32,34,28],...fitJoggerRows]:fitJoggerRows
  let plausible=table.filter(r=>(!waistMax||(waistMax<=r[2]&&(waist||waistMax)>=r[1]))&&(!hips||(hips>=r[3]&&hips<=r[4])))
  if(!plausible.length)return result('','Check measurements','Waist/hip does not match a single chart size. Check the linked chart, waistband stretch and rise; don’t force a size.')
  let choice=plausible.find(r=>r[0]===usual)||(p.preference==='Extra room'?plausible.at(-1):plausible[0])
  if(p.preference==='Closer fit')choice=plausible[0]
  let details=(waistMax?'waist '+(waist&&waist!==waistMax?waist+'–':'')+waistMax+' in':'')+(hips?(waistMax?', ':'')+'hips '+hips+' in':'')
  return result(choice[0],chartLevel,chartPrefix+'Matches the body '+details+' range.'+(plausible.length>1?' Overlapping chart sizes: '+plausible.map(r=>r[0]).join(' / ')+'. Preference or usual size breaks the tie.':'')+(!hips?' Add hip measurement to narrow the fit.':'')+(exact&&fitNum(p.inseam)&&[1,3,5].includes(chartIndex)&&!/short/i.test(s.t)?' Listed inseam for '+choice[0]+': '+choice[5]+' in; compare with your '+p.inseam+' in.':''))
 }
 if([0,2,6].includes(chartIndex)&&type==='top'&&chest){
  const table=chartIndex===6?fitRelaxTopRows:chartIndex===2?[['XXS',30,34,22,24,32,34],...fitHoodieRows]:fitHoodieRows
  const plausible=table.filter(r=>chest>=r[1]&&chest<=r[2]&&(!waistMax||waistMax<=r[4]&&(waist||waistMax)>=r[3])&&(!hips||hips>=r[5]&&hips<=r[6]))
  if(!plausible.length)return result('','Check measurements','Chest, waist or hip measurements do not fit a single published chart size. Compare the chart and garment cut before ordering.')
  let choice=p.preference==='Closer fit'?plausible[0]:p.preference==='Extra room'?plausible.at(-1):plausible.find(r=>r[0]===usual)||plausible[0]
  return result(choice[0],chartLevel,chartPrefix+'Matches body measurements (chest '+chest+' in'+(waistMax?', waist '+waistMax+' in':'')+(hips?', hips '+hips+' in':'')+').'+(plausible.length>1?' Overlapping sizes: '+plausible.map(r=>r[0]).join(' / ')+'.':'')+(!waistMax||!hips?' Add remaining measurements for a more complete match.':''))
 }
 if(!usual)return result('','Needs profile',type==='panty'?'Enter usual panty size or hip measurement.':(type==='top'?'Enter your usual top size.':'Enter your usual bottom size.')+((type==='top'&&chest||type==='bottom'&&waistMax)?' Your measurement is saved, but a matching body-measurement chart has not been verified for this style.':''))
 let choice=usual,note='Start with your usual '+(type==='panty'?'panty':type)+' size'+(reference?' in '+reference:'')+'.'
 if(info.fit==='Mega oversized'||info.fit?.startsWith('Oversized')){
  if(p.preference==='Closer fit'&&fitStep(usual,-1)){choice=fitStep(usual,-1);note+=' For a closer silhouette, consider one letter size smaller. Check chest, waist and length before buying.'}
  else note+=' The documented cut already has extra room; your usual size preserves the intended oversized fit.'
 }else if(info.fit==='Relaxed'||info.fit==='Boxy'){note+=' This cut is roomier by design; use the usual size as a starting point.'}
 else if(info.fit==='Slim / fitted'){note+=' This cut sits closer to the body; compare the chart rather than automatically sizing up.'}
 else note+=' No verified cut-specific size conversion; compare measurements with the product guide.'
 if(type==='top'&&chest||type==='bottom'&&waistMax)note+=' Your measurements are saved, but this style has no verified numerical chart in the tracker.'
 return result(choice,'Estimate',note)
}
function fitSelect(name,label,values,value){return '<label>'+E(label)+'<select name="'+name+'">'+opts(values,value)+'</select></label>'}
function fitInput(name,label,val,type='text',extra=''){return '<label>'+E(label)+'<input name="'+name+'" type="'+type+'" value="'+E(val)+'" '+extra+'></label>'}
function fitSizeSelect(name,label,value){const sizes=['',...fitSizes];return '<label>'+E(label)+'<select name="'+name+'"><option value="">Not sure / skip</option>'+opts(fitSizes,value)+'</select></label>'}
function setFitPerson(person){fitPerson=person;who=person;fitLimit=30;renderSizing()}
function fitSaveProfile(event){
 event.preventDefault()
 const p=Object.fromEntries(new FormData(event.currentTarget))
 if(fitNum(p.waistMax)&&(!fitNum(p.waist)||fitNum(p.waistMax)<fitNum(p.waist))){$('fitMessage').textContent='Enter a waist measurement first, and make the optional upper waist value at least as large.';return}
 fitUpsert({id:fitProfileId(fitPerson),kind:'fit-profile',section:'sizing',title:names[fitPerson]+' sizing profile',color:'',url:'',profile:p})
 delete fitDraft[fitPerson];save();$('fitMessage').textContent='Profile saved. Recommendations updated.'
}
function fitUseDraft(event){fitDraft[fitPerson]=Object.fromEntries(new FormData(event.currentTarget));fitLimit=30;renderFitResults()}
function updateFitFilter(key,value){fitFilter[key]=value;if(key==='brand')fitFilter.category='All categories';fitLimit=30;if(key==='brand')renderFitFilters();renderFitResults()}
function renderSizing(){
 if(who===1||who===2)fitPerson=who
 $('people').innerHTML=names.slice(1).map((n,i)=>'<button class="'+(fitPerson===i+1?'on':'')+'" onclick="setFitPerson('+(i+1)+')">'+n+'</button>').join('')
 const p=fitDraft[fitPerson]||fitProfile(fitPerson)
 $('fitProfile').innerHTML='<div class="fit-profile-head"><div><h2>'+E(names[fitPerson])+'’s fit profile</h2><small>Shared between your two signed-in accounts. All measurements are optional.</small></div><span class="fit-pill">Inches · US sizes</span></div><form id="fitSurvey"><div class="fit-fields">'+fitSizeSelect('top','Usual top size',p.top)+fitInput('topBrand','Top reference brand',p.topBrand,'text','maxlength="80" placeholder="e.g. Evil Vice"')+fitSizeSelect('bottom','Usual bottom size',p.bottom)+fitInput('bottomBrand','Bottom reference brand',p.bottomBrand,'text','maxlength="80" placeholder="e.g. Levi’s"')+fitSizeSelect('panty','Usual panty size',p.panty)+fitInput('pantyBrand','Panty reference brand',p.pantyBrand,'text','maxlength="80" placeholder="e.g. PINK"')+fitSelect('preference','Preferred fit',['As designed','Closer fit','Extra room'],p.preference)+'</div><details class="fit-measure" '+([p.chest,p.waist,p.hips,p.inseam].some(Boolean)?'open':'')+'><summary>Optional body measurements</summary><div class="fit-fields measure-fields">'+fitInput('chest','Chest / bust (in)',p.chest,'number','min="10" max="100" step="0.1"')+fitInput('waist','Waist (in)',p.waist,'number','min="10" max="100" step="0.1"')+fitInput('waistMax','Upper waist range (optional)',p.waistMax,'number','min="10" max="100" step="0.1"')+fitInput('hips','Hips (in)',p.hips,'number','min="10" max="100" step="0.1"')+fitInput('inseam','Inseam (in)',p.inseam,'number','min="10" max="60" step="0.1"')+fitInput('weight','Weight (lb, context only)',p.weight,'number','min="30" max="900" step="1"')+'</div></details><div class="fit-form-actions"><button class="dark" type="submit">Save fit profile</button><button type="button" onclick="delete fitDraft[fitPerson];renderSizing()">Reset unsaved edits</button><small id="fitMessage" role="status"></small></div></form>'
 $('fitSurvey').onsubmit=fitSaveProfile;$('fitSurvey').oninput=fitUseDraft
 renderFitFilters();renderFitResults()
}
function renderFitFilters(){
 const all=fitStyles(),brands=['Comfrt','Victoria’s Secret',...streetBrands().map(x=>x.title)]
 if(!brands.includes(fitFilter.brand))fitFilter.brand='Comfrt'
 const cats=[...new Set(all.filter(s=>s.collection===fitFilter.brand).map(s=>s.cat))].sort()
 if(!cats.includes(fitFilter.category))fitFilter.category='All categories'
 $('fitFilters').innerHTML='<label class="fit-search">Search styles<input type="search" placeholder="Cloud, jogger, thong…" id="fitQuery" value="'+E(fitFilter.q)+'"></label><label>Brand<select onchange="updateFitFilter(\'brand\',this.value)">'+opts(brands,fitFilter.brand)+'</select></label><label>Category<select onchange="updateFitFilter(\'category\',this.value)">'+opts(['All categories',...cats],fitFilter.category)+'</select></label><label class="fit-check"><input type="checkbox" '+(fitFilter.owned?'checked':'')+' onchange="updateFitFilter(\'owned\',this.checked)"> Owned only</label><label class="fit-check"><input type="checkbox" '+(fitFilter.known?'checked':'')+' onchange="updateFitFilter(\'known\',this.checked)"> Chart or fit feedback</label>'
 $('fitQuery').oninput=e=>updateFitFilter('q',e.target.value)
}
function renderFitResults(){
 const p=fitDraft[fitPerson]||fitProfile(fitPerson),all=fitStyles(),terms=norm(fitFilter.q.trim()).split(/\s+/)
 fitRows=all.filter(s=>s.collection===fitFilter.brand&&(fitFilter.category==='All categories'||s.cat===fitFilter.category)&&terms.every(q=>norm([s.t,s.cat,s.line,s.number,fitInfo(s).fit].join(' ')).includes(q))&&(!fitFilter.owned||state.items.some(x=>x.style===s.i&&x.person===fitPerson&&x.mode===1))).map(s=>({...s,recommendation:fitRecommendation(s,p,fitFeedback(fitPerson,s))})).filter(s=>!fitFilter.known||s.recommendation.level==='Your fit'||(s.recommendation.chart&&!s.recommendation.comparable))
 const cats=fitFilter.brand==='Comfrt'?order:fitFilter.brand==='Victoria’s Secret'?vsOrder:families
 fitRows.sort((a,b)=>(a.recommendation.level==='Your fit'?-1:0)-(b.recommendation.level==='Your fit'?-1:0)||cats.indexOf(a.cat)-cats.indexOf(b.cat)||a.t.localeCompare(b.t))
 $('fitCount').textContent=fitRows.length+' styles · '+names[fitPerson]+(fitDraft[fitPerson]?' · Unsaved profile preview':'')
 $('fitResults').innerHTML=fitRows.slice(0,fitLimit).map((s,i)=>{
  const r=s.recommendation,owned=[...new Set(state.items.filter(x=>x.style===s.i&&x.person===fitPerson&&x.mode===1).map(x=>x.size))],c=Object.keys(s.d)[0],src=c?firstPhoto(s,c):''
  return '<article class="fit-card"><div class="fit-thumb"><img loading="lazy" src="'+E(src||placeholder)+'" alt="" onerror="this.onerror=null;this.src=placeholder"></div><div class="fit-card-body"><div class="fit-card-top"><div><small>'+E(s.cat)+(s.archive?' · Archived':'')+'</small><h3>'+E(s.t)+'</h3><span class="fit-cut">'+E(r.fit)+'</span></div><div class="fit-size"><small>Suggested size</small><strong>'+E(r.size)+'</strong></div></div><span class="fit-pill '+(r.level==='Your fit'?'fit-personal':r.level.includes('chart')?'fit-verified':'')+'">'+E(r.level)+'</span><p>'+E(r.reason)+'</p>'+(owned.length?'<small class="fit-owned">Already owned: '+E(owned.join(' / '))+'</small>':'')+'<div class="fit-links"><button type="button" onclick="fitOpenFeedback('+i+')">'+(fitFeedback(fitPerson,s).feel&&fitFeedback(fitPerson,s).feel!=='No feedback'?'Edit fit feedback':'Record fit')+'</button>'+(r.chart?'<a target="_blank" rel="noopener" href="'+E(r.chart)+'">'+(r.comparable?'Comparable chart':'Size chart')+' ↗</a>':'')+(r.url?'<a target="_blank" rel="noopener" href="'+E(r.url)+'">Product ↗</a>':'')+'</div></div></article>'
 }).join('')||'<div class="fit-empty">No styles match these filters. Add styles in the collection or clear filters.</div>'
 $('fitMore').innerHTML=fitLimit<fitRows.length?'<button onclick="fitLimit+=30;renderFitResults()">Show more · '+(fitRows.length-fitLimit)+' remaining</button>':''
}
function fitOpenFeedback(index){
 const s=fitRows[index];if(!s)return;const person=fitPerson,old=fitFeedback(person,s),owned=state.items.find(x=>x.style===s.i&&x.person===person&&x.mode===1)
 show('<h2>How does it fit?</h2><p>'+E(names[person])+' · '+E(s.t)+'</p><form id="fitFeedbackForm"><label>Size tried<input name="size" list="fitTriedSizes" maxlength="24" value="'+E(old.size||owned?.size||'')+'" placeholder="e.g. XL"><datalist id="fitTriedSizes">'+opts([...new Set([...fitAvailable(s),...fitSizes])])+'</datalist></label>'+fitSelect('feel','Your experience',['No feedback','Fits well','Too loose','Too tight'],old.feel||'No feedback')+fitInput('note','Fit notes',old.note||'','text','maxlength="240" placeholder="Waist loose, sleeves long…"')+'<button type="submit" class="dark">Save fit feedback</button></form>')
 $('fitFeedbackForm').onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.currentTarget));if(f.feel!=='No feedback'&&!f.size.trim())return alert('Enter the size you tried.');fitUpsert({id:fitFeedbackId(person,s),kind:'fit-feedback',section:'sizing',title:s.t,color:'',url:'',person,style:s.i,size:f.size.trim(),feel:f.feel,note:f.note.trim()});$('modal').close();save()}
}
