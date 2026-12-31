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
 return {top:'',bottom:'',panty:'',topBrand:'',bottomBrand:'',pantyBrand:'',preference:'As designed',chest:'',waist:'',waistMax:'',hips:'',inseam:'',weight:'',...smartFields,...(saved?.profile||{})}
}
function fitFeedback(person,s){
 const row=state.extra.find(x=>x.id===fitFeedbackId(person,s)&&x.kind==='fit-feedback')
 if(row)return row
 return {}
}
function fitUpsert(record){const i=state.extra.findIndex(x=>x.id===record.id);if(i<0)state.extra.push(record);else state.extra[i]=record}
function fitStyles(){
 const b=streetBrands()
 return original.map(s=>({...s,collection:'Comfrt'})).concat(streetStyles,vsStyles.map(s=>({...s,collection:'Victoria’s Secret'})),state.extra.filter(x=>!x.kind&&['comfrt','vs','streetwear'].includes(x.section||'comfrt')).map(x=>({t:x.title,i:x.id,cat:x.cat||'Custom',line:x.line||'',number:x.number||'',archive:x.archive,d:{[x.color]:[x.url,[]]},collection:x.section==='vs'?'Victoria’s Secret':x.section==='streetwear'?b.find(y=>y.id===x.brand)?.title||'Streetwear':'Comfrt'})))
}
function fitType(s){
 if(['Kids','Pets','Accessories','Home'].includes(s.cat))return 'special'
 if(/\b(?:bra|bras|bralette|bralettes)\b/i.test(s.t)||/bra/i.test(s.cat)&&!/^Brazilian$/i.test(s.cat))return 'bra'
 if(s.collection==='Victoria’s Secret')return 'panty'
 if(s.cat==='Underwear')return /bra\b/i.test(s.t)?'special':'bottom'
 if(['Sweatpants','Sweat shorts','Lounge shorts','Other pants','Leggings & bike shorts','Bottoms'].includes(s.cat))return 'bottom'
 if(['Hoodies','Shirts & tees','Sweatshirts & crews','Tanks & more','Outerwear','Tees','Tops'].includes(s.cat))return 'top'
 if(s.cat==='Sleepwear')return /pant|short/i.test(s.t)?'bottom':/tee|shirt|hoodie/i.test(s.t)?'top':'special'
 return 'unknown'
}
function fitInfo(s){
 if(s.collection==='Comfrt'){const a=fitData[s.t]||{};return {...a,fit:a.fit||fitChartLabels[a.chart]||''}}
 if(s.collection==='Victoria’s Secret')return {fit:s.cat==='Other'?'Cut varies':s.cat,chart:fitType(s)==='bra'?'vsbra':'vs'}
 return {}
}
function fitAvailable(s){return [...new Set(Object.values(s.d).flatMap(v=>v[1]||[]).map(fitSize).filter(Boolean))]}
function fitStep(size,direction){const ix=fitSizes.indexOf(fitSize(size));return ix<0?'':fitSizes[ix+direction]||''}
function fitRecommendation(s,p,feedback,context){
 const info=fitInfo(s),type=fitType(s),available=fitAvailable(s),profile=context?.profile||smartProfile(p),related=context?.related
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
 const chart=info.chart==='vs'?fitVSChart:info.chart==='vsbra'?smartSources.vsBra:Number.isInteger(chartIndex)?fitChartUrls[chartIndex]:''
 const table=smartComfrtRows(chartIndex)
 const fallback='Check size chart'
 const display=size=>s.collection==='Victoria’s Secret'&&size==='2X'?'XXL':size
 function result(size,level,reason,alternatives=[]){
  const unlisted=!!(size&&available.length&&!available.includes(fitSize(size)))
  return {size:display(size)||fallback,level,reason:reason+(unlisted?' This size is not in the catalog’s listed size range. Check availability.':''),fit:info.fit||'Fit not verified',chart,comparable,url:info.url||'',unlisted,alternatives:alternatives.map(display)}
 }
 const trial=compareTrials(feedback,type,available)
 if(trial){
  let reason=trial.reason
  const row=table.find(r=>r.size===trial.size)
  if(row&&trial.kind==='step'){
   const mismatch=['chest','waist','hips'].filter(k=>row[k]&&profile.best[k]&&profile.best[k].hi>row[k][1])
   if(mismatch.length)reason+=' Your '+mismatch.map(k=>smartRegions[k].toLowerCase()).join(' / ')+' '+(mismatch.some(k=>profile.best[k].kind==='measured')?'measurement is above the chart':'estimate extends above the chart')+' for that size; verify before buying.'
  }
  return result(trial.size,'Your fit',reason+(feedback.note?' '+feedback.note:''))
 }
 if(type==='bra'){
  const br=profile.bra
  if(!br.valid)return result('','Needs profile','Enter a usual band and cup size and its fit details. Bra sizing requires its own brand chart.')
  const isAlpha=available.length&&available.every(x=>fitSizes.includes(x))
  if(isAlpha||/bralette|sports bra/i.test(s.t)){
   const brand=/\bpink\b/i.test(s.line+' '+s.t)?'PINK':'VS',match=s.collection==='Victoria’s Secret'&&/bralette/i.test(s.t)?smartBralette(br.parsed,brand):''
   if(match)return result(match,'Bra brand chart','From the official '+brand+' bra-to-alpha guide for '+br.parsed.label+'. Curvy/DD options are specific cuts and may not be offered in every style. '+br.advice[0])
   return result('','Bra reference','Your reference is '+br.parsed.label+' '+br.parsed.system+'. Use the brand’s bra-to-letter guide and check support for this cut. '+br.advice[0])
  }
  return result(br.trial||br.parsed.label,'Bra reference','Based on your current bra and fit feedback, not a verified conversion for this specific bra. '+br.advice.join(' '))
 }
 if(type==='special'||type==='unknown'){
  const one=available.length===1&&/^(one size|os|osfa)$/i.test(available[0])
  return result(one?available[0]:'','Not comparable',one?'Only one size is listed.':'Adult top/bottom sizing does not reliably apply to this item; check the product-specific guide.')
 }
 const usual=fitSize(type==='top'?p.top:type==='panty'?p.panty:p.bottom),reference=type==='top'?p.topBrand:type==='panty'?p.pantyBrand:p.bottomBrand
 const market=type==='top'?p.topSystem:p.bottomSystem
 const compatibleLetter=!market||market==='Not sure'||market==='Unisex'||(market!=='Women’s US plus'&&smartBrand(reference)===smartBrand(s.collection))
 if(type==='panty'&&(profile.best.hips||profile.best.waist)){
  const e=profile.best.hips||profile.best.waist,which=profile.best.hips?'hip':'waist',index=profile.best.hips?2:1
  const measure=e.kind==='measured'||p.preference==='Extra room'?e.hi:(e.lo+e.hi)/2
  const row=fitVSRows.find(r=>measure<=r[index])
  if(row){
   const low=fitVSRows.find(r=>e.lo<=r[index]),high=fitVSRows.find(r=>e.hi<=r[index])
   const choices=[...new Set([row[0],low?.[0],high?.[0]].filter(Boolean))]
   return result(row[0],e.kind==='measured'?'Brand chart':'Estimated profile','Based on '+which+' '+smartRangeText(e)+' ('+e.source+') and the US VS panty guide. '+(e.kind!=='measured'?'This is an inferred range, not a tape measurement. ':'')+(profile.best.hips&&profile.best.waist?'Hip is prioritized if sizes differ. ':'')+(!high?'The upper estimate exceeds the guide. ':'')+'Older and regional styles may differ.',choices.filter(x=>x!==row[0]))
  }
  return result('','Outside chart','The '+which+' '+(e.kind==='measured'?'measurement':'estimate')+' exceeds the published guide. Check the specific style and extended sizing.')
 }
 if(table.length&&(type==='top'||type==='bottom')){
  const ranked=smartRank(table,profile,type,{usual:compatibleLetter?usual:'',preference:p.preference,related:related?.size})
  if(ranked.choice){
   const choice=ranked.choice
   const evidence=ranked.evidence.map(k=>smartRegions[k].toLowerCase()+' '+smartRangeText(profile.best[k])+' ('+profile.best[k].source+')').join(', ')
   const label=ranked.estimated?'Estimated profile':exact?'Style chart':'Comparable estimate'
   let note=ranked.evidence.filter(k=>choice[k]).map(k=>smartRegions[k]+' '+smartRangeText(profile.best[k])+' vs '+choice.size+' range '+choice[k].join('–')+' in').join(' · ')+'. '
   note+=(comparable?'Similar documented Comfrt cut, not this style’s own chart. ':'')+'Matched '+evidence+'.'
   if(ranked.estimated)note+=' Inferred values are approximate, not tape measurements.'
   if(ranked.partial)note+=' The suggested size covers part of the estimate; verify measurements.'
   if(ranked.conflict)note+=' Some estimated dimensions conflict with the measured ones; tape measurements take priority.'
   if(ranked.choices.length>1)note+=' Other plausible sizes: '+ranked.choices.filter(x=>x!==choice.size).join(' / ')+'.'
   if(related&&related.size===choice.size)note+=' Confirmed fit in '+related.title+' supports this choice (same chart and category).'
   if(type==='top'&&!profile.best.waist||type==='bottom'&&!profile.best.hips)note+=' Add '+(type==='top'?'waist':'hip')+' measurement for a more complete match.'
   if(type==='bottom'&&exact&&choice.inseam&&profile.best.inseam&&!/short/i.test(s.t))note+=' Listed inseam: '+choice.inseam+' in; compare with your '+smartRangeText(profile.best.inseam)+'.'
   if(type==='bottom'&&p.bottomThighFit==='Too tight')note+=' Choose a roomier thigh cut if this style feels restrictive.'
   return result(choice.size,label,note,ranked.choices.filter(x=>x!==choice.size))
  }
  if(ranked.conflict)return result('','Check measurements','Waist, hip or chest evidence does not match a single chart size. Compare the chart or measure again; a different cut may fit better.')
 }
 if(related)return result(related.size,'Related fit','You confirmed '+related.size+' fits in '+related.title+' (same brand, documented chart and category). Treat this as a trial suggestion; styles can still differ.')
 if(!usual)return result('','Needs profile',type==='panty'?'Enter usual panty size or hip measurement.':(type==='top'?'Enter your usual top size, bra label or tape chest measurement.':'Enter your usual bottom size, pants label or tape waist/hip measurement.')+((type==='top'&&profile.best.chest||type==='bottom'&&profile.best.waist)?' Your profile has evidence, but no matching body chart for this style; check its product guide.':''))
 if(!compatibleLetter&&type!=='panty')return result('','Check cut','Your reference uses a different size range. Check the product chart before transferring a '+usual+'.')
 let choice=usual,note='Start with your usual '+(type==='panty'?'panty':type)+' size'+(reference?' in '+reference:'')+'.'
 if(!compatibleLetter&&type!=='panty')note+=' Men’s, women’s and unisex letter sizes are not directly interchangeable; verify with this brand’s chart.'
 if(info.fit==='Mega oversized'||info.fit?.startsWith('Oversized')){
  if(compatibleLetter&&p.preference==='Closer fit'&&fitStep(usual,-1)&&available.includes(fitStep(usual,-1))){choice=fitStep(usual,-1);note+=' For a closer silhouette, consider one letter size smaller only after checking measurements.'}
  else note+=' This cut already has extra room; check the intended silhouette.'
 }else if(info.fit==='Relaxed'||info.fit==='Boxy')note+=' This cut is roomier by design.'
 else if(info.fit==='Slim / fitted')note+=' This cut sits closer to the body; compare the chart rather than automatically sizing up.'
 else note+=' No verified cut-specific size conversion.'
 if(type==='top'&&profile.best.chest||type==='bottom'&&profile.best.waist)note+=' Your measurements or estimates are available, but this style has no verified numerical chart in the tracker.'
 return result(choice,'Estimate',note)
}
function fitSelect(name,label,values,value){return '<label>'+E(label)+'<select name="'+name+'">'+opts(values,value)+'</select></label>'}
function fitInput(name,label,val,type='text',extra=''){return '<label>'+E(label)+'<input name="'+name+'" type="'+type+'" value="'+E(val)+'" '+extra+'></label>'}
function fitSizeSelect(name,label,value){const sizes=['0X','1X',...fitSizes];return '<label>'+E(label)+'<select name="'+name+'"><option value="">Not sure / skip</option>'+sizes.map(s=>'<option value="'+E(s)+'" '+(s===value?'selected':'')+'>'+E(s==='2X'?'2X / XXL':s==='3X'?'3X / 3XL':s)+'</option>').join('')+'</select></label>'}
function setFitPerson(person){fitPerson=person;who=person;fitLimit=30;renderSizing()}
function fitSaveProfile(event){
 event.preventDefault()
 const p=Object.fromEntries(new FormData(event.currentTarget))
 if(fitNum(p.waistMax)&&(!fitNum(p.waist)||fitNum(p.waistMax)<fitNum(p.waist))){$('fitMessage').textContent='Enter a waist measurement first, and make the optional upper waist value at least as large.';return}
 fitUpsert({id:fitProfileId(fitPerson),kind:'fit-profile',section:'sizing',title:names[fitPerson]+' sizing profile',color:'',url:'',profile:p})
 delete fitDraft[fitPerson];save();$('fitMessage').textContent='Profile saved. Recommendations updated.'
}
function fitUseDraft(event){fitDraft[fitPerson]=Object.fromEntries(new FormData(event.currentTarget));fitLimit=30;renderFitInsights();renderFitResults()}
function updateFitFilter(key,value){fitFilter[key]=value;if(key==='brand')fitFilter.category='All categories';fitLimit=30;if(key==='brand')renderFitFilters();renderFitResults()}
function fitGroup(title,sub,body,open=false){
 return '<details class="fit-section" '+(open?'open':'')+'><summary><div><strong>'+E(title)+'</strong><small>'+E(sub)+'</small></div></summary><div class="fit-fields">'+body+'</div></details>'
}
function renderSizing(){
 if(who>0&&who<names.length)fitPerson=who
 $('people').innerHTML=names.slice(1).map((n,i)=>'<button class="'+(fitPerson===i+1?'on':'')+'" onclick="setFitPerson('+(i+1)+')">'+n+'</button>').join('')
 const p=fitDraft[fitPerson]||fitProfile(fitPerson)
 const brand=(name,label,val,placeholder)=>fitInput(name,label,val,'text','list="fitBrandList" maxlength="80" placeholder="'+E(placeholder)+'"')
 const measure=(name,label,min=10,max=100)=>fitInput(name,label,p[name],'number','min="'+min+'" max="'+max+'" step="0.1" placeholder="Optional"')
 const top=brand('topBrand','Reference brand',p.topBrand,'e.g. Nike')+fitSelect('topSystem','Size range',smartMarkets,p.topSystem)+fitSelect('topCut','Cut of reference top',smartTopCuts,p.topCut)+fitSelect('topChestFit','Chest / bust fit',smartFeel,p.topChestFit)+fitSelect('topWaistFit','Waist / hem fit',smartFeel,p.topWaistFit)
 const bottom=brand('bottomBrand','Reference brand',p.bottomBrand,'e.g. Levi’s')+fitSelect('bottomSystem','Size range',smartMarkets,p.bottomSystem)+fitSelect('bottomLabelType','Numeric size system',['Waist label (W)','Women’s US number'],p.bottomLabelType)+fitInput('bottomLabel','Pants size on tag',p.bottomLabel,'text','maxlength="24" placeholder="e.g. W36x32, 36–38, or 8"')+fitSelect('bottomCut','Cut of reference pants',smartBottomCuts,p.bottomCut)+fitSelect('bottomWaistFit','Waistband fit',smartFeel,p.bottomWaistFit)+fitSelect('bottomHipFit','Hips / seat fit',smartFeel,p.bottomHipFit)+fitSelect('bottomThighFit','Thigh fit',smartFeel,p.bottomThighFit)+fitSelect('bottomRise','Waistband rise',['Not sure','Low rise','Mid rise','High rise'],p.bottomRise)+fitSelect('bottomStretch','Fabric / waistband',['Not sure','Rigid / no stretch','Some stretch','Elastic / drawstring','Very stretchy'],p.bottomStretch)
 const bra=fitSelect('braSystem','Bra size system',['US','UK'],p.braSystem)+brand('braBrand','Reference brand',p.braBrand,'e.g. Victoria’s Secret')+fitSelect('braCut','Bra shape / cut',smartBraCuts,p.braCut)+fitSelect('braPadding','Padding / lining',smartPadding,p.braPadding)+fitSelect('braBandFit','How does the band fit?',smartBandFit,p.braBandFit)+fitSelect('braCupFit','How do the cups fit?',smartCupFit,p.braCupFit)+'<p class="fit-field-help">A comfortably snug band is normal. Tell us if it digs in or rides up, and whether the cups spill or gape. A label estimates bust; it does not measure underbust.</p>'
 const panty=fitSizeSelect('panty','Usual panty size',p.panty)+brand('pantyBrand','Reference brand',p.pantyBrand,'e.g. PINK')+fitSelect('pantyFeel','Overall fit',smartFeel,p.pantyFeel)
 const measurements=measure('underbust','Underbust (in)')+measure('waistMax','Upper waist range (optional)')+measure('waistAtBand','Waist where pants sit (in)')+measure('thigh','Fullest thigh (in)')+measure('inseam','Inseam (in)',10,60)+fitInput('weight','Weight (lb, context only)',p.weight,'number','min="30" max="900" step="1" placeholder="Optional"')+'<p class="fit-field-help">Natural waist and pants-band waist are different. Hip/seat and thigh measurements help compare close-fitting pants. Tape measurements override estimated ranges.</p>'
 $('fitProfile').innerHTML='<div class="fit-profile-head"><div><h2>'+(personal&&fitPerson===1?'My':E(names[fitPerson])+'’s')+' fit profile</h2><small>'+(personal?'Private to your account':'Visible to closet owners only')+'</small></div><span class="fit-pill">US sizes · Inches</span></div><form id="fitSurvey"><datalist id="fitBrandList">'+opts(['Comfrt','Nike','Levi’s','Victoria’s Secret','PINK','Vanity Fair','Evil Vice','Lost Hills','Saint Exodus','Rest In Paradise','Awful Lot of Cough Syrup'])+'</datalist><div class="fit-fields">'+fitSizeSelect('top','Usual top',p.top)+fitSizeSelect('bottom','Usual bottoms',p.bottom)+'</div><br><div class="fit-preference">'+fitSelect('preference','Preferred silhouette',['As designed','Closer fit','Extra room'],p.preference)+'</div><details class="fit-advanced"><summary>Add measurements or a bra size</summary><br><div class="fit-fields">'+measure('chest','Chest / full bust (in)')+measure('waist','Natural waist (in)')+measure('hips','Hips (in)')+fitInput('braSize','Bra size',p.braSize,'text','maxlength="12" placeholder="e.g. 38DD"')+'</div>'+fitGroup('Bra details','Band, cups and lining',bra)+fitGroup('Other measurements','Optional',measurements)+'</details><details class="fit-advanced"><summary>Refine with clothes you wear</summary>'+fitGroup('Tops','Reference size, cut and chest fit',top,true)+fitGroup('Pants & shorts','Waist label or US numeric size, rise and fit',bottom,true)+fitGroup('Panties & underwear','Reference brand and fit',panty,!!p.panty)+'</details><div class="fit-form-actions"><button class="dark" type="submit">Save fit profile</button><button type="button" onclick="delete fitDraft[fitPerson];renderSizing()">Reset unsaved edits</button><small id="fitMessage" role="status"></small></div></form>'
 $('fitSurvey').onsubmit=fitSaveProfile;$('fitSurvey').oninput=fitUseDraft
 renderFitInsights();renderFitFilters();renderFitResults()
}
function renderFitInsights(){
 const p=fitDraft[fitPerson]||fitProfile(fitPerson),profile=smartProfile(p),b=profile.bra
 const keys=['chest','waist','hips','underbust','waistAtBand','thigh','inseam']
 const entries=keys.filter(k=>profile.best[k])
 const summary=entries.map(k=>{
  const a=profile.best[k]
  return '<div class="fit-measure-card"><div><small>'+E(smartRegions[k])+'</small><span class="fit-pill '+(a?.kind==='measured'?'fit-verified':'')+'">'+(a?a.kind==='measured'?'Measured':'Estimated':'Unknown')+'</span></div><strong>'+E(smartRangeText(a))+'</strong><small>'+(!a?'Add a measurement or reference garment.':E(a.source)+(a.url?' · <a href="'+E(a.url)+'" target="_blank" rel="noopener">Guide ↗</a>':''))+'</small>'+((profile.list[k]?.length||0)>1?'<details class="fit-evidence"><summary>Other evidence</summary>'+profile.list[k].slice(1).map(r=>'<small>'+E(smartRangeText(r)+' · '+r.source)+'</small>').join('')+'</details>':'')+'</div>'
 }).join('')
 let bra=''
 if(b.input||b.valid){
  bra='<div class="fit-insight-box"><h3>Bra fit check</h3>'+(b.valid?'<div class="fit-bra-label"><strong>'+E(b.parsed.label)+'</strong><small>'+E(b.parsed.system)+' · Nominal bust '+b.nominal+' in (not measured)</small></div>'+(b.trial?'<p><strong>Next bra to compare: '+E(b.trial)+'</strong></p>':'')+b.advice.map(x=>'<p>'+E(x)+'</p>').join('')+'<div class="fit-bralette-match"><b>VS bralette:</b> '+E(smartBralette(b.parsed,'VS')||'No listed equivalent')+'<br><b>PINK bralette:</b> '+E(smartBralette(b.parsed,'PINK')||'No listed equivalent')+'<small>Compare current band/cup label; curvy and DD options vary by style. <a href="'+smartSources.vsBra+'" target="_blank" rel="noopener">Official guide ↗</a></small></div><a href="'+smartSources.bra+'" target="_blank" rel="noopener">Bra fit and sister sizes ↗</a>':'<p>Enter a supported US or UK band/cup label such as 38DD. The profile can still use actual measurements.</p>')+'</div>'
 }
 const notes=profile.warnings.slice(0,6)
 $('fitInsights').innerHTML='<h2>Your fit snapshot</h2><p class="fit-muted">'+(entries.length?'Tape measurements take priority over label estimates.':'Record how a piece fits to personalize suggestions for similar styles.')+'</p><div class="fit-measure-grid">'+summary+'</div>'+bra+(notes.length?'<div class="fit-insight-box fit-alert"><h3>Things to verify</h3>'+notes.map(x=>'<p>'+E(x)+'</p>').join('')+'</div>':'')
 const vsQuick=fitRecommendation({t:'Panty sizing guide',cat:'Bikinis',collection:'Victoria’s Secret',d:{}},p,{}, {profile})
 const rows=[
  ['Comfrt · oversized hoodie',smartComfrtRows(0),'top',fitChartUrls[0]],
  ['Comfrt · relaxed top',smartComfrtRows(6),'top',fitChartUrls[6]],
  ['Comfrt · oversized jogger',smartComfrtRows(1),'bottom',fitChartUrls[1]],
  ['Comfrt · relaxed bottom',smartComfrtRows(5),'bottom',fitChartUrls[5]],
  ['Nike · men’s tops',smartNike('Men’s US'),'top',smartSources.nikeMT],
  ['Nike · women’s tops',smartNike('Women’s US'),'top',smartSources.nikeWT],
  ['Nike · women’s plus tops',smartNike('Women’s US plus'),'top',smartSources.nikePlusTop],
  ['Nike · men’s bottoms',smartNike('Men’s US'),'bottom',smartSources.nikeMB],
  ['Nike · women’s bottoms',smartNike('Women’s US'),'bottom',smartSources.nikeWB],
  ['Nike · women’s plus bottoms',smartNike('Women’s US plus'),'bottom',smartSources.nikeWB],
  ['Levi’s · men’s jeans W',smartLevi('Men’s US'),'bottom',smartSources.levi],
  ['Levi’s · women’s jeans W',smartLevi('Women’s US').filter(x=>!x.plus),'bottom',smartSources.levi],
  ['Levi’s · women’s plus jeans W',smartLevi('Women’s US plus'),'bottom',smartSources.levi]
 ]
 $('fitCompare').innerHTML='<h2>Cross-brand size comparison</h2><p class="fit-muted">Body-chart comparisons, not guaranteed conversions. Different men’s and women’s labels may fit the same measurements.</p><div class="fit-comparison-list">'+rows.map(([label,table,type,url])=>{
  const r=smartRank(table,profile,type,{preference:p.preference,allowPointCharts:true,comparison:true}),choices=r.choice? r.choices.slice(0,4).map(x=>label.startsWith('Nike')&&!label.includes('plus')&&x==='2X'?'XXL':x):[]
  const point=label.startsWith('Levi')
  return '<div class="fit-compare-row"><div><b>'+E(label)+'</b><small>'+(r.choice?(r.estimated?'Estimated profile':'Measurement comparison')+(r.partial?' · partial overlap':'')+(point?' · nominal size chart':''):r.conflict?'No single chart match':'More information needed')+' · <a href="'+E(url)+'" target="_blank" rel="noopener">Chart ↗</a></small></div><strong>'+E(choices.length?choices.join(' / '):'—')+'</strong></div>'
 }).join('')+'<div class="fit-compare-row"><div><b>VS / PINK · panties</b><small>'+E(vsQuick.level)+' · <a href="'+fitVSChart+'" target="_blank" rel="noopener">Chart ↗</a></small></div><strong>'+E(vsQuick.size==='Check size chart'?'—':vsQuick.size)+'</strong></div></div>'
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
 const p=fitDraft[fitPerson]||fitProfile(fitPerson),all=fitStyles(),profile=smartProfile(p),styleMap=new Map(all.map(s=>[s.i,s])),terms=norm(fitFilter.q.trim()).split(/\s+/)
 fitRows=all.filter(s=>s.collection===fitFilter.brand&&(fitFilter.category==='All categories'||s.cat===fitFilter.category)&&terms.every(q=>norm([s.t,s.cat,s.line,s.number,fitInfo(s).fit].join(' ')).includes(q))&&(!fitFilter.owned||state.items.some(x=>x.style===s.i&&x.person===fitPerson&&x.mode===1))).map(s=>({...s,recommendation:fitRecommendation(s,p,fitFeedback(fitPerson,s),{profile,related:smartRelated(s,fitPerson,styleMap)})})).filter(s=>!fitFilter.known||s.recommendation.level==='Your fit'||(s.recommendation.chart&&!s.recommendation.comparable))
 const cats=fitFilter.brand==='Comfrt'?order:fitFilter.brand==='Victoria’s Secret'?vsOrder:families
 fitRows.sort((a,b)=>Number(norm(b.t)===norm(fitFilter.q))-Number(norm(a.t)===norm(fitFilter.q))||(a.recommendation.level==='Your fit'?-1:0)-(b.recommendation.level==='Your fit'?-1:0)||cats.indexOf(a.cat)-cats.indexOf(b.cat)||a.t.localeCompare(b.t))
 $('fitCount').textContent=fitRows.length+' styles · '+names[fitPerson]+(fitDraft[fitPerson]?' · Unsaved profile preview':'')
 $('fitResults').innerHTML=fitRows.slice(0,fitLimit).map((s,i)=>{
  const r=s.recommendation,owned=[...new Set(state.items.filter(x=>x.style===s.i&&x.person===fitPerson&&x.mode===1).map(x=>x.size))],c=Object.keys(s.d)[0],src=c?firstPhoto(s,c):''
  return '<article class="fit-card"><div class="fit-thumb"><img loading="lazy" src="'+E(src||placeholder)+'" alt="" onerror="this.onerror=null;this.src=placeholder"></div><div class="fit-card-body"><div class="fit-card-top"><div><small>'+E(s.cat)+(s.archive?' · Archived':'')+'</small><h3>'+E(s.t)+'</h3><span class="fit-cut">'+E(r.fit)+'</span></div><div class="fit-size"><small>Suggested size</small><strong>'+E(r.size)+'</strong>'+(r.alternatives?.length?'<small class="fit-alternatives">Also: '+E(r.alternatives.slice(0,3).join(' / '))+'</small>':'')+'</div></div><span class="fit-pill '+(r.level==='Your fit'?'fit-personal':r.level.includes('chart')?'fit-verified':'')+'">'+E(r.level)+'</span><p>'+E(r.reason.split(/(?<=\.) /)[0])+'</p>'+(r.reason.includes('. ')?'<details><summary>Why this size?</summary>'+E(r.reason.slice(r.reason.indexOf('. ')+2))+'</details>':'')+(owned.length?'<small class="fit-owned">Already owned: '+E(owned.join(' / '))+'</small>':'')+'<div class="fit-links"><button type="button" onclick="fitOpenFeedback('+i+')">'+(smartHasFeedback(fitFeedback(fitPerson,s),fitType(s))?'Edit fit feedback':'Record fit')+'</button>'+(r.chart?'<a target="_blank" rel="noopener" href="'+E(r.chart)+'">'+(r.comparable?'Comparable chart':'Size chart')+' ↗</a>':'')+(r.url?'<a target="_blank" rel="noopener" href="'+E(r.url)+'">Product ↗</a>':'')+'</div></div></article>'
 }).join('')||'<div class="fit-empty">No styles match these filters. Add styles in the collection or clear filters.</div>'
 $('fitMore').innerHTML=fitLimit<fitRows.length?'<button onclick="fitLimit+=30;renderFitResults()">Show more · '+(fitRows.length-fitLimit)+' remaining</button>':''
}
function fitOpenFeedback(index){
 const s=fitRows[index];if(!s)return;const person=fitPerson,old=fitFeedback(person,s),owned=state.items.find(x=>x.style===s.i&&x.person===person&&x.mode===1),type=fitType(s)
 const regional=(smartRegionFields[type]||[]).map(k=>fitSelect(k,smartRegionNames[k],k==='sleeveFit'||k==='lengthFit'?['Not sure','Fits well','Too short','Too long']:k==='riseFit'?['Not sure','Fits well','Too low','Too high']:smartFeel,old[k]||'Not sure')).join('')
 show('<h2>How does it fit?</h2><p>'+E(names[person])+' · '+E(s.t)+'</p>'+(Array.isArray(old.history)?old.history.map(a=>'<p>'+E(smartTrial(a,type)?.reason||'')+'</p>').join(''):'')+'<form id="fitFeedbackForm"><label>Size tried<input name="size" list="fitTriedSizes" maxlength="24" value="'+E(old.size||owned?.size||'')+'" placeholder="e.g. XL"><datalist id="fitTriedSizes">'+opts([...new Set([...fitAvailable(s),...fitSizes])])+'</datalist></label>'+fitSelect('feel','Overall experience',['No feedback','Fits well','Too loose','Too tight'],old.feel||'No feedback')+(regional?'<div class="fit-modal-regions"><h3>Fit by area</h3><p class="fit-muted">Optional · a loose waist and tight thighs may call for a different cut, not a different size.</p><div class="fit-fields">'+regional+'</div></div>':'')+fitInput('note','Fit notes',old.note||'','text','maxlength="240" placeholder="Waist loose, sleeves long…"')+'<button type="submit" class="dark">Save fit feedback</button> <button type="button" id="clearTrials">Clear fit history</button></form>')
 $('clearTrials').onclick=()=>{if(confirm('Remove all fit feedback for this style and profile?')){state.extra=state.extra.filter(x=>x.id!==fitFeedbackId(person,s));$('modal').close();save()}}
 $('fitFeedbackForm').onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.currentTarget));if((f.feel!=='No feedback'||(smartRegionFields[type]||[]).some(k=>f[k]&&f[k]!=='Not sure'))&&!f.size.trim())return alert('Enter the size you tried.');fitUpsert({id:fitFeedbackId(person,s),kind:'fit-feedback',section:'sizing',title:s.t,color:'',url:'',person,style:s.i,...f,history:trialHistory(old,f),size:f.size.trim(),note:f.note.trim()});$('modal').close();save()}
}
