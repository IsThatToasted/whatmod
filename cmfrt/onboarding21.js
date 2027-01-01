// Account-scoped, non-destructive first visit tour. No wardrobe or access writes.
(function(){
'use strict';
const T=window.ClosetThemes;
const steps=[
 {eyebrow:'Welcome',title:'Your closet, organized.',body:'Keep everything you own and everything you want in one place. Explore brands, build collections, and shop for the people you love.',visual:'welcome',tips:[['Wardrobe','The pieces you own.'],['Discover','Browse the full catalog.'],['Wishlist','Keep track of future purchases.']]},
 {eyebrow:'Your people',title:'Shop the right closet.',body:'Use the wearer selector in the top bar to switch between everyone and a specific person. Your wardrobe, wishlist, and home views follow that selection.',visual:'wearer',tips:[['Everyone','See your shared collection.'],['A wearer','See only that person’s pieces.']]},
 {eyebrow:'Sharing & permissions',title:'Make room for someone.',body:'Open People (or Settings → Closet & privacy). Add a wearer profile for someone whose clothes you track, or invite their Google account so they can sign in and collaborate.',visual:'permissions',tips:[['Wearer profile','Tracks items and sizes; does not grant access.'],['Invite in app','Choose Add, Edit, Delete, or Invite viewers permissions. The recipient accepts in People.'],['Privacy','Guests see shared inventory; the original owners’ fit profiles remain private.']]},
 {eyebrow:'Adding pieces',title:'From hanger to collection.',body:'Tap Add piece, then choose a collection, brand, and category. On mobile, the existing photo intake lets you take a picture or select a photo.',visual:'add',tips:[['Match existing styles','Find a catalog item, color, size, and wearer.'],['Create something new','Enter a manual style, missing brand or custom category.'],['Choose the list','Owned or Wishlist, then quantity and notes.']]},
 {eyebrow:'Explore your wardrobe',title:'Find every piece.',body:'Use search, filters and sorting to narrow by category, brand, or release. Tap any item to view colors, owners, sizes, source links, and editing actions.',visual:'catalog',tips:[['Browse historical styles','Use the availability filter in Discover.'],['Save favorites','Tap a heart to mark a favorite.'],['Preview colors','Cycle through available or owned colors.']]},
 {eyebrow:'Fit & gifting',title:'Know what size to buy.',body:'My fit uses saved sizes, brand references, measurements and fit feedback to suggest a size. Gift Guide lets you look up a wearer without changing their profile.',visual:'fit',tips:[['My fit','Set your usual sizes and record how styles fit.'],['Gift Guide','Compare saved sizes and brand chart suggestions.'],['Check the specific style','Recommendations are guidance, not guaranteed fit.']]},
 {eyebrow:'Make it yours',title:'A closet that feels like you.',body:'Create collections and outfits in My edits. In Settings, choose your theme, appearance, accent, density, and homepage sections. Personal preferences sync to your signed-in account when online.',visual:'settings',tips:[['My edits','Organize looks and log wears.'],['Settings','Choose Studio or Heritage, and personalize your view.'],['Data & account','Export or restore your closet backup.']]}
];
let dialog=null,index=0,account='',queued=false,waitingForModal=false,previousFocus=null;
const $=id=>document.getElementById(id);
function design(kind){
 const designs={
 welcome:'<div class="oc-tour-mini-logo">Closet<span>.</span></div><div class="oc-tour-mini-cards"><div><span class="oc-tour-shape oc-tour-shirt"></span><b>Wardrobe</b></div><div><span class="oc-tour-shape oc-tour-bag"></span><b>Discover</b></div><div><span class="oc-tour-shape oc-tour-heart"></span><b>Wishlist</b></div></div>',
 wearer:'<div class="oc-tour-mini-heading">Viewing wardrobe</div><div class="oc-tour-sample-selector"><span>Everyone</span><span class="is-selected">You</span><span>Alex</span></div><div class="oc-tour-mini-list"><span class="oc-tour-mini-avatar">Y</span><div><b>Your pieces</b><small>Only your owned items</small></div><span class="oc-tour-mark">Selected</span></div>',
 permissions:'<div class="oc-tour-mini-heading">People & access</div><div class="oc-tour-fake-field">name@example.com</div><div class="oc-tour-permissions"><span>✓ Add</span><span>✓ Edit</span><span>□ Delete</span><span>□ Invite viewers</span></div><span class="oc-tour-mock-primary">Invite in app</span>',
 add:'<div class="oc-tour-mini-heading">Add a piece</div><div class="oc-tour-mini-photo"><span>＋</span><span>Choose a photo</span></div><div class="oc-tour-mini-fields"><div><small>Brand</small><b>Choose brand ⌄</b></div><div><small>Category</small><b>Hoodies ⌄</b></div><div><small>Size</small><b>XL ⌄</b></div><div><small>List</small><b>Owned ⌄</b></div></div>',
 catalog:'<div class="oc-tour-mini-heading">Search your wardrobe</div><div class="oc-tour-fake-field">Search styles…</div><div class="oc-tour-filter-chips"><span>Brand</span><span>Category</span><span>Availability</span></div><div class="oc-tour-mini-cards oc-tour-catalog"><div><span class="oc-tour-shape oc-tour-shirt"></span><b>Top</b></div><div><span class="oc-tour-shape oc-tour-pants"></span><b>Bottom</b></div><div><span class="oc-tour-shape oc-tour-bag"></span><b>Accessory</b></div></div>',
 fit:'<div class="oc-tour-mini-heading">Fit & gift guide</div><div class="oc-tour-mini-fields"><div><small>Usual top</small><strong>2X</strong></div><div><small>Brand reference</small><strong>XL</strong></div></div><div class="oc-tour-mini-list"><span class="oc-tour-mini-avatar">✓</span><div><b>Style-specific suggestion</b><small>Check brand size chart</small></div></div>',
 settings:'<div class="oc-tour-mini-heading">Personalize</div><div class="oc-tour-mini-themes"><div class="oc-tour-mini-light"><span></span><i></i><i></i><b>Studio</b></div><div class="oc-tour-mini-dark"><span></span><i></i><i></i><b>Heritage</b></div></div><div class="oc-tour-filter-chips"><span>Appearance</span><span>Grid density</span><span>Accent</span></div>'
 };
 return '<div class="oc-tour-visual" aria-hidden="true">'+designs[kind]+'</div>';
}
function ensure(){
 if(dialog)return dialog;
 dialog=document.createElement('dialog');dialog.id='ocWalkthrough21';dialog.setAttribute('aria-labelledby','ocTourTitle21');dialog.setAttribute('aria-describedby','ocTourBody21');dialog.className='oc-tour';
 dialog.addEventListener('click',e=>{
  const button=e.target.closest('[data-tour21]');if(!button)return;
  const action=button.dataset.tour21;
  if(action==='skip'||action==='finish'){complete();return}
  if(action==='back'&&index>0)index--;
  if(action==='next'&&index<steps.length-1)index++;
  paint();
 });
 // Escape is an explicit dismissal, exactly like Skip tour.
 dialog.addEventListener('cancel',e=>{e.preventDefault();complete()});
 dialog.addEventListener('close',()=>{if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});previousFocus=null});
 $('closetApp').appendChild(dialog);
 return dialog;
}
function paint(){
 const s=steps[index],d=ensure(),first=index===0,last=index===steps.length-1;
 d.innerHTML='<div class="oc-tour-top"><div class="oc-tour-step">Step '+(index+1)+' of '+steps.length+'</div><button type="button" class="oc-tour-skip" data-tour21="skip">Skip tour</button></div>'+
 '<div class="oc-tour-progress" role="progressbar" aria-label="Walkthrough progress" aria-valuemin="0" aria-valuemax="'+steps.length+'" aria-valuenow="'+(index+1)+'">'+steps.map((_,i)=>'<span class="'+(i<=index?'is-complete':'')+'"></span>').join('')+'</div>'+
 '<div class="oc-tour-body"><section class="oc-tour-copy"><p class="oc-tour-kicker">'+s.eyebrow+'</p><h2 id="ocTourTitle21" tabindex="-1">'+s.title+'</h2><p id="ocTourBody21">'+s.body+'</p><ul>'+s.tips.map(([a,b])=>'<li><b>'+a+'</b><span>'+b+'</span></li>').join('')+'</ul></section>'+design(s.visual)+'</div>'+
 '<div class="oc-tour-bottom"><button type="button" data-tour21="back" class="oc-tour-back"'+(first?' disabled':'')+'>Back</button><button type="button" class="oc-tour-next" data-tour21="'+(last?'finish':'next')+'">'+(last?'Start exploring':'Continue')+' <span aria-hidden="true">→</span></button></div>';
 d.scrollTop=0;d.querySelector('#ocTourTitle21').focus({preventScroll:true});
}
function complete(){
 if(!dialog?.open||T.account!==account)return;
 // Save the per-account flag locally first, then the same private preferences RPC.
 T.completeOnboarding();
 dialog.close();
}
function reset(){
 if(dialog?.open)dialog.close();account='';index=0;queued=false;
}
function consider(){
 if(queued)return;
 queued=true;queueMicrotask(()=>{
  queued=false;
  if(!T.account||!T.isStudio()||!T.preferencesSettled||$('closetApp')?.hidden)return;
  if(T.get().onboardingSeen){if(dialog?.open)dialog.close();return}
  if(dialog?.open)return;
  const existing=$('modal');
  if(existing?.open){if(!waitingForModal){waitingForModal=true;existing.addEventListener('close',()=>{waitingForModal=false;consider()},{once:true})}return}
  if(document.visibilityState==='hidden')return;
  account=T.account;index=0;previousFocus=document.activeElement;ensure();paint();dialog.showModal();dialog.querySelector('#ocTourTitle21').focus({preventScroll:true});
 });
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)consider()});
window.ClosetWalkthrough21={consider,reset};
})();
