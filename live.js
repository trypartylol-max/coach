(()=>{
 const $=CT.$, camera=$('#liveCam'), start=$('#liveStart'), stop=$('#liveStop'), msg=$('#liveMsg');
 const cues={codos:'Estira los codos',hombros:'Empuja el suelo',banana:'Mete las costillas',cadera:'Abre la cadera',rodillas:'Estira las rodillas',pasado:'Centra los pies sobre las manos',corto:'Centra la cadera sobre las manos',lado:'Centra la cadera',piernas:'Junta las piernas'};
 let session=null,audio,voice=true,spoken;
 function sound(){
  try{
   const A=window.AudioContext||window.webkitAudioContext;
   if(!audio)audio=new A();
   audio.resume().catch(()=>$('#soundInfo').textContent='Activa el audio y vuelve a probar.');
  }catch{$('#soundInfo').textContent='Este navegador no admite el tono.'}
 }
 function say(text){
  if(!voice)return;
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){$('#soundInfo').textContent='Voz no disponible. Sigue las indicaciones en pantalla.';return}
  speechSynthesis.cancel();
  spoken=new SpeechSynthesisUtterance(text);spoken.lang='es-ES';
  const v=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith('es'));
  if(v){spoken.voice=v;spoken.lang=v.lang}
  spoken.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))$('#soundInfo').textContent='No se pudo reproducir la voz. Revisa el volumen y la voz en español.'};
  speechSynthesis.speak(spoken)
 }
 function chime(){
  if(!voice||!audio)return;
  [660,880].forEach((hz,i)=>{
   const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.12;
   osc.frequency.value=hz;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.12,t+.015);
   gain.gain.exponentialRampToValueAtTime(.001,t+.22);osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.23)
  })
 }
 $('#soundTest').onclick=()=>{sound();chime();say('Buena línea')};
 $('#muteCoach').onclick=()=>{
  voice=!voice;$('#muteCoach').textContent=voice?'Silenciar':'Activar sonido';$('#soundTest').disabled=!voice;
  if(!voice)window.speechSynthesis?.cancel();else{sound();say('Sonido activado')}
 };
 function feedback(){
  let state='',since=0,last=-Infinity,prev=0,correcting=false,ready=false,missing=false;
  return (key,t)=>{
   if(t-prev>1400){state='';correcting=false}
   prev=t;
   if(key!==state){since=t;state=key}
   const age=t-since;
   if(key==='lost'||key==='wait'){
    if(age>450){
     correcting=false;
     msg.textContent=key==='lost'?'Buscando el cuerpo completo…':'En cuadro · Esperando la vertical';
     if(key==='wait'&&!ready){say('Estás en cuadro');ready=true}
     if(key==='lost'&&age>3000&&!missing){say('Revisa el encuadre');missing=true;ready=false}
    }
    return
   }
   missing=false;
   if(age<550){msg.textContent='Analizando la línea…';return}
   msg.textContent=cues[key]||'Buena línea';
   if(key==='good'){
    if(correcting&&age>=800){correcting=false;window.speechSynthesis?.cancel();chime()}
   }else if(t-last>3500){last=t;correcting=true;say(cues[key])}
  }
 }
 function classify(lm,w,h,view){
  if(!lm||lm.length<33)return 'lost';
  const p=lm.map(q=>({x:q.x*w,y:q.y*h,v:q.visibility}));
  const r=CTModes.hand[view](p);
  const ids=view==='front'?[11,12,13,14,15,16,23,24,25,26,27,28]:[r.s.S,r.s.E,r.s.W,r.s.H,r.s.K,r.s.A];
  if(!ids.every(i=>lm[i].visibility>=.55&&lm[i].x>.01&&lm[i].x<.99&&lm[i].y>.01&&lm[i].y<.99))return 'lost';
  if(!r.on)return 'wait';
  return r.is[0]||'good'
 }
 function end(note='Cámara apagada'){
  const s=session;if(!s)return;
  session=null;clearTimeout(s.timer);s.stream?.getTracks().forEach(t=>t.stop());
  camera.pause();camera.srcObject=null;window.speechSynthesis?.cancel();
  $('#liveStage').hidden=stop.hidden=true;start.hidden=false;
  $('#lens').disabled=$('#liveAngle').disabled=false;$('#bodyUI').hidden=CT.st.mode==='flow';
  msg.textContent=note;CT.st.live=false
 }
 function syncAngle(){
  if(CT.st.mode==='hand')$('#howS').textContent=($('#liveAngle').value==='front'?'De frente':'De lado')+' · Lente a la altura de la cadera, a 3–4 m.';
 }
 $('#liveAngle').onchange=syncAngle;
 CT.liveMode=m=>{
  end();$('#live').hidden=m!=='hand';
  $('#liveAngle').value=CT.st.viewSel==='front'?'front':'side';syncAngle()
 };
 async function frame(s){
  if(s!==session)return;
  try{
   if(camera.readyState>=2&&camera.currentTime!==s.time){
    s.time=camera.currentTime;
    const lm=await CT.track(camera);
    if(session!==s)return;
    s.update(classify(lm,camera.videoWidth,camera.videoHeight,s.angle),performance.now())
   }
   s.timer=setTimeout(()=>frame(s),65)
  }catch{if(session===s)end('Falló el análisis. Detén otras apps de cámara y vuelve a intentar.')}
 }
 start.onclick=async()=>{
  if(session||CT.st.exporting||CT.st.loading){msg.textContent='Espera a que termine el análisis o la exportación.';return}
  if(!navigator.mediaDevices?.getUserMedia){msg.textContent='Abre Coach por HTTPS en Safari o Chrome para usar la cámara.';return}
  const s=session={angle:$('#liveAngle').value,update:feedback()};
  CT.pause();CT.st.live=true;start.hidden=true;stop.hidden=false;
  $('#lens').disabled=$('#liveAngle').disabled=true;
  $('#bodyUI').hidden=true;msg.textContent='Esperando permiso de cámara…';
  sound();say('Activando cámara');
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:$('#lens').value},width:{ideal:960},height:{ideal:720},frameRate:{ideal:24}}});
   if(session!==s){stream.getTracks().forEach(t=>t.stop());return}
   s.stream=stream;
   const track=stream.getVideoTracks()[0];
   track.onended=()=>{if(session===s)end('Se interrumpió la cámara.')};
   camera.style.transform=(track.getSettings?.().facingMode||$('#lens').value)==='user'?'scaleX(-1)':'';
   $('#liveStage').hidden=false;camera.srcObject=stream;camera.muted=true;
   msg.textContent='Preparando el detector…';await camera.play();
   if(session!==s)return;
   await CT.preparePose();if(session!==s)return;
   msg.textContent='Buscando el cuerpo completo…';frame(s)
  }catch(e){if(session===s)end(e.name==='NotAllowedError'?'Permite el acceso a Cámara en los ajustes del sitio.':s.stream?'No arrancó el detector. Comprueba la conexión y vuelve a intentar.':'Cámara no disponible. Cierra otras apps que la estén usando.')}
 };
 stop.onclick=()=>end();
 window.addEventListener('pagehide',()=>end());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)end()});
 CT.liveMode(CT.st.mode);
})();
