// Controles independientes del detector y de la reproducción.
(()=>{
 const $=CT.$,live=$('#live'),expand=$('#expandSession'),dialog=$('#breakDialog');
 const duration=$('#durationBtn'),input=$('#breakSeconds'),toggle=$('#runBreak'),reset=$('#resetBreak');
 const storageKey='coach.rest.seconds', valid=v=>Number.isInteger(v)&&v>=5&&v<=1800;
 let seconds=60;
 try{const n=Number(localStorage.getItem(storageKey));if(valid(n))seconds=n}catch{}
 let left=seconds*1000,deadline=0,interval=null,state='idle',audio;
 const muted=()=>$('#muteCoach').getAttribute('aria-pressed')==='true';
 function prepareAudio(){
  try{
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!audio&&Context)audio=new Context();
   audio?.resume().catch(()=>{})
  }catch{}
 }
 function tone(){
  if(muted()||audio?.state!=='running'||document.hidden||live.hidden)return;
  const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
  osc.frequency.setValueAtTime(523,t);osc.frequency.exponentialRampToValueAtTime(392,t+.34);
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.1,t+.02);
  gain.gain.exponentialRampToValueAtTime(.001,t+.52);osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.54)
 }
 function render(){
  const s=Math.ceil(left/1000),running=state==='running',done=state==='done';
  const clock=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  if($('#timeLeft').textContent!==clock)$('#timeLeft').textContent=clock;
  duration.disabled=running||state==='paused';
  $('#durationArrow').hidden=duration.disabled;
  duration.setAttribute('aria-label',clock+(duration.disabled?' de descanso':' · Configurar descanso'));
  toggle.textContent=({idle:'Descansar',running:'Pausar',paused:'Reanudar',done:'Repetir'})[state];
  reset.hidden=state==='idle';reset.textContent=done?'Listo':'Cancelar';
  const label=done?'Descanso terminado':state==='paused'?'En pausa':'';
  if($('#breakState').textContent!==label)$('#breakState').textContent=label;
  $('#breakBar').dataset.state=state;
  state==='running'?CT.wake?.on('descanso'):CT.wake?.off('descanso');
  $('#breakBar').style.setProperty('--remaining',left/(seconds*10)+'%')
 }
 function tick(){
  if(state!=='running')return;
  left=Math.max(0,deadline-Date.now());
  if(left===0){clearInterval(interval);state='done';tone()}
  render()
 }
 function clear(){
  clearInterval(interval);state='idle';left=seconds*1000;render()
 }
 toggle.onclick=()=>{
  if(state==='running'){
   tick();if(state==='done')return;
   clearInterval(interval);state='paused';render();return
  }
  if(state==='done')left=seconds*1000;
  prepareAudio();deadline=Date.now()+left;state='running';interval=setInterval(tick,250);render()
 };
 reset.onclick=clear;
 function presets(){
  dialog.querySelectorAll('[data-seconds]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.seconds===+input.value))
 }
 duration.onclick=()=>{input.value=seconds;presets();dialog.showModal()};
 $('#quickBreaks').onclick=e=>{if(e.target.dataset.seconds){input.value=e.target.dataset.seconds;presets()}};
 input.oninput=presets;
 $('#closeBreak').onclick=()=>dialog.close();
 $('#breakForm').onsubmit=e=>{
  e.preventDefault();if(!valid(input.valueAsNumber))return;
  seconds=input.valueAsNumber;try{localStorage.setItem(storageKey,String(seconds))}catch{}
  clear();dialog.close()
 };
 const mute=$('#muteCoach');mute.setAttribute('aria-pressed','false');
 mute.addEventListener('click',()=>mute.setAttribute('aria-pressed',$('#soundTest').disabled?'true':'false'));
 function focusMode(on){
  on?CT.wake?.on('pantalla-completa'):CT.wake?.off('pantalla-completa');
  live.classList.toggle('immersive',on);
  document.body.classList.toggle('trainingFocus',on);
  expand.setAttribute('aria-pressed',String(on));
  expand.querySelector('span').textContent=on?'Salir de pantalla completa':'Pantalla completa';
  live.scrollTop=0
 }
 function leave(){
  if(document.fullscreenElement===live)document.exitFullscreen().catch(()=>{});
  focusMode(false)
 }
 expand.onclick=async()=>{
  if(live.classList.contains('immersive')){leave();return}
  focusMode(true);
  // Los navegadores sin pantalla completa para elementos usan el área visible.
  if(document.fullscreenEnabled&&live.requestFullscreen){
   try{await live.requestFullscreen()}catch{/* conservar el modo integrado */}
  }
 };
 document.addEventListener('fullscreenchange',()=>{
  if(document.fullscreenElement===live){
   if(live.hidden||!live.classList.contains('immersive'))leave()
  }else if(!document.fullscreenElement)focusMode(false)
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!dialog.open&&live.classList.contains('immersive'))leave()
 });
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
 new MutationObserver(()=>{if(live.hidden){clear();leave()}}).observe(live,{attributes:true,attributeFilter:['hidden']});
 render()
})();
