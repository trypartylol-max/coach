(()=>{
 const $=CT.$, tabs=[...document.querySelectorAll('.mainTabs [role=tab]')];
 const target=b=>b.getAttribute('aria-controls');
 function show(id){
  if(CT.st.exporting){alert('Espera a que termine la exportación.');return false}
  if(CT.page==='live'&&id!=='live'&&CT.st.live){
   if($('#autoReplay').checked&&!confirm('Al salir se detiene la cámara y se borran los clips temporales. ¿Salir?'))return false;
   CT.stopCamera()
  }
  if(id!=='bodyUI')CT.pause();
  if(id!=='flowUI'){$('#flAudio').pause();$('#flVid').pause()}
  CT.page=id;
  for(const b of tabs){
   const active=target(b)===id;
   b.setAttribute('aria-selected',active);b.tabIndex=active?0:-1;
   $('#'+target(b)).hidden=!active
  }
  if(id==='flowUI')CTFlow.tab(CTFlow.cur);
  if(id==='progress')Training.progress();
  if(id==='bodyUI')CT.refreshVideo();
  if(id==='optionsLive')$('#optionsLive').append($('#soundInfo'));
  if(id==='live')$('#localNote').before($('#soundInfo'));
  window.scrollTo(0,0);return true
 }
 tabs.forEach((b,i)=>{
  b.onclick=()=>{if(target(b)!==CT.page)show(target(b))};
  b.onkeydown=e=>{
   const n={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
   if(n===undefined)return;
   e.preventDefault();if(show(target(tabs[n])))tabs[n].focus()
  }
 });
 function stats(live){
  $('#liveStats').setAttribute('aria-pressed',live);$('#fileStats').setAttribute('aria-pressed',!live);
  $('#histSec').hidden=live;$('#progressLive').hidden=!live
 }
 $('#liveStats').onclick=()=>stats(true);
 $('#fileStats').onclick=()=>stats(false);
 $('#progressAngle').onchange=Training.progress;
 $('#autoReplay').onchange=e=>$('#replayInfo').hidden=!e.target.checked;
 $('#gOpen').onclick=()=>{
  const m=CT.page==='flowUI'?'flow':CT.page==='bodyUI'?CT.st.mode:'hand';
  CTGuide.open(CTGuide.idFor(m,CT.st.sub[m]))
 };
 CT.useGuide=(g,angle)=>{
  if(CT.st.loading||CT.st.exporting){alert('Espera a que termine el análisis o la exportación.');return}
  const dest=g.m==='flow'?'flowUI':g.m==='hand'&&CT.page!=='bodyUI'?'live':'bodyUI';
  if(!show(dest))return;
  if(dest==='live'){
   $('#liveAngle').value=angle;$('#liveAngle').onchange()
  }else if(dest==='flowUI')CTFlow.tab(g.tab);
  else{
   if(g.sub)CT.st.sub[g.m]=g.sub;
   CT.st.viewSel=$('#view').value=angle;CT.setMode(g.m)
  }
 };
 show('live')
})();
