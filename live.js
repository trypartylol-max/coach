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
  spoken=new SpeechSynthesisUtterance(text);spoken.lang='es-ES';spoken.rate=({calm:.83,strict:1.12,kind:.97,tech:1})[$('#styleCoach').value]||1;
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
 // Comprueba el espacio antes de la entrada. Las coordenadas están normalizadas.
 const tips={
  search:'Ponte de pie a tres o cuatro metros del móvil',
  far:'Acércate un poco al móvil',
  close:'Aléjate un poco para dejar espacio arriba y abajo',
  feet:'No veo bien tus pies. Deja más suelo en la imagen',
  head:'Falta espacio arriba. Deja más aire sobre la cabeza',
  hands:'No veo bien tus manos. Deja los brazos visibles',
  center:'Muévete hacia el centro de la imagen',
  clear:'Comprueba que se vean tus brazos y piernas',
  ready:'Perfecto, estás en cuadro'
 };
 function framingCheck(lm,view){
  if(!lm||lm.length<33)return 'search';
  const seen=i=>lm[i].visibility>=.55&&Number.isFinite(lm[i].x)&&Number.isFinite(lm[i].y);
  const inside=i=>seen(i)&&lm[i].x>.015&&lm[i].x<.985&&lm[i].y>.015&&lm[i].y<.985;
  const sides=[0,1].map(d=>[11,13,15,23,25,27].map(i=>i+d));
  const score=a=>a.reduce((sum,i)=>sum+(seen(i)?1:0),0);
  const near=score(sides[0])>=score(sides[1])?0:1;
  const s=lm[11+near],hip=lm[23+near];
  if(!seen(11+near)||!seen(23+near))return 'search';
  // El torso inclinado o invertido deja el control al entrenador de técnica.
  if(hip.y<=s.y||Math.abs(hip.x-s.x)>1.3*(hip.y-s.y))return 'motion';
  const ds=view==='front'?[0,1]:[near];
  const x=(hip.x+s.x)/2;
  if(x<.28||x>.72)return 'center';
  const torso=hip.y-s.y;
  if(torso>.32)return 'close';
  const feet=ds.flatMap(d=>[27+d,29+d,31+d]);
  const face=[0,7,8].filter(seen);
  const bottom=Math.max(...feet.filter(seen).map(i=>lm[i].y));
  const top=Math.min(...face.map(i=>lm[i].y));
  if(bottom-top>.79)return 'close';
  if(ds.some(d=>!inside(27+d)||![29+d,31+d].some(inside))||bottom>.96)return 'feet';
  if(!face.length||top<.09)return 'head';
  if(ds.some(d=>!inside(15+d)))return 'hands';
  const joints=ds.flatMap(d=>sides[d]);
  if(joints.some(i=>!inside(i)))return 'clear';
  if(joints.some(i=>lm[i].x<.05||lm[i].x>.95))return 'center';
  if(bottom-top<.40)return 'far';
  // Reserva la longitud de los brazos por encima de los hombros.
  const reach=Math.max(...ds.map(d=>Math.abs(lm[11+d].y-lm[13+d].y)+Math.abs(lm[13+d].y-lm[15+d].y)));
  if(s.y<Math.max(torso*1.12,reach)+.04||ds.some(d=>lm[15+d].y<.045))return 'head';
  return 'ready'
 }
 function coachSession(){
  const technique=feedback();
  let candidate='',since=0,previous=0,lastVoice=-Infinity,lastTip='',active=false,confirmed=false;
  const badge=$('#frameState');
  return (lm,w,h,view,t)=>{
   const result={};
   let key=classify(lm,w,h,view,result);
   const pose=key==='lost'||key==='wait'?framingCheck(lm,view):'motion';
   const focus=window.Training?.sample(result.pose,t,w,h,pose!=='motion'&&pose!=='search');
   if(focus)key=focus;
   if(pose!==candidate||t-previous>1400){candidate=pose;since=t}
   previous=t;
   const age=t-since;
   if(pose==='motion'){
    if(!active)window.speechSynthesis?.cancel();
    active=true;badge.textContent='Técnica';badge.dataset.ok='true';
    technique(key,t);return
   }
   if(active){
    // Una pérdida de detección no significa que haya terminado la vertical.
    if(pose==='search'||age<1000){
     technique('lost',t);
     if(age>600){badge.textContent='Sin seguimiento';badge.dataset.ok='false'}
     return
    }
    active=false
   }
   if(window.Training?.summarizing(t))return;
   if(age<(pose==='search'?2400:850))return;
   const ok=pose==='ready';
   badge.textContent=ok?'En cuadro':'Ajusta el encuadre';badge.dataset.ok=String(ok);
   msg.textContent=ok?'En cuadro · Esperando la vertical':tips[pose];
   if(ok){
    if(!confirmed){say(tips.ready);confirmed=true;lastTip='';lastVoice=t}
   }else{
    confirmed=false;
    if(t-lastVoice>=(lastTip===pose?12000:4000)){
     say(tips[pose]);lastTip=pose;lastVoice=t
    }
   }
  }
 }
 function feedback(){
  let state='',since=0,last=-Infinity,prev=0,correcting=false;
  return (key,t)=>{
   if(t-prev>1400){state='';correcting=false}
   prev=t;
   if(key!==state){since=t;state=key}
   const age=t-since;
   if(key==='lost'||key==='wait'){
    if(age>450){
     correcting=false;
     msg.textContent=key==='lost'?'Buscando el cuerpo completo…':'En cuadro · Esperando la vertical';
    }
    return
   }
   if(age<550){msg.textContent='Analizando la línea…';return}
   msg.textContent=cues[key]||'Buena línea';
   if(key==='good'){
    if(correcting&&age>=800){correcting=false;window.speechSynthesis?.cancel();chime()}
   }else if(t-last>=({quiet:9000,normal:4000,high:2500}[$('#freq').value]||4000)){
    last=t;correcting=true;say(window.Training?.phrase(key,cues[key])||cues[key])
   }
  }
 }
 function classify(lm,w,h,view,result={}){
  if(!lm||lm.length<33)return 'lost';
  const p=lm.map(q=>({x:q.x*w,y:q.y*h,v:q.visibility}));
  const r=CTModes.hand[view](p);
  const ids=view==='front'?[11,12,13,14,15,16,23,24,25,26,27,28]:[r.s.S,r.s.E,r.s.W,r.s.H,r.s.K,r.s.A];
  if(!ids.every(i=>lm[i].visibility>=.55&&lm[i].x>.01&&lm[i].x<.99&&lm[i].y>.01&&lm[i].y<.99))return 'lost';
  if(!r.on)return 'wait';
  result.pose=r;return r.is[0]||'good'
 }
 function end(note='Cámara apagada'){
  const s=session;if(!s)return;
  session=null;clearTimeout(s.timer);s.stream?.getTracks().forEach(t=>t.stop());
  camera.pause();camera.srcObject=null;window.speechSynthesis?.cancel();
  CT.wake?.off('camara');if(CT.perf?.live)CT.perf.live.secs=(performance.now()-CT.perf.live.t0)/1000;
  $('#liveStage').hidden=stop.hidden=true;start.hidden=false;
  $('#lens').disabled=$('#liveAngle').disabled=false;$('#setupLive').hidden=$('#localNote').hidden=false;
  msg.textContent=note;CT.st.live=false;window.Training?.end()
 }
 CT.stopCamera=end;
 $('#liveAngle').onchange=()=>{
  const front=$('#liveAngle').value==='front';
  $('#progressAngle').value=$('#liveAngle').value;
  $('#placement').innerHTML=CTGuide.setup(front);
  window.Training?.progress()
 };
 async function frame(s){
  if(s!==session)return;
  try{
   if(camera.readyState>=2&&camera.currentTime!==s.time){
    s.time=camera.currentTime;
    const input=window.Training?.source(camera)||camera;
    const lm=await CT.track(input);
    if(session!==s)return;
    const L=CT.perf.live;if(L){L.frames++;L.secs=(performance.now()-L.t0)/1000}
    s.update(lm,camera.videoWidth,camera.videoHeight,s.angle,performance.now())
   }
   s.timer=setTimeout(()=>frame(s),65)
  }catch{if(session===s)end('Falló el análisis. Detén otras apps de cámara y vuelve a intentar.')}
 }
 start.onclick=async()=>{
  if(session||CT.st.exporting||CT.st.loading){msg.textContent='Espera a que termine el análisis o la exportación.';return}
  if(!navigator.mediaDevices?.getUserMedia){msg.textContent='Abre Coach por HTTPS en Safari o Chrome para usar la cámara.';return}
  const s=session={angle:$('#liveAngle').value,update:coachSession()};
  window.Training?.begin(s.angle,say);CT.pause();CT.st.live=true;start.hidden=true;stop.hidden=false;
  $('#lens').disabled=$('#liveAngle').disabled=true;
  $('#setupLive').hidden=$('#localNote').hidden=true;msg.textContent='Esperando permiso de cámara…';
  sound();say('Activando cámara');
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:$('#lens').value},width:{ideal:960},height:{ideal:720},frameRate:{ideal:24}}});
   if(session!==s){stream.getTracks().forEach(t=>t.stop());return}
   s.stream=stream;
   const track=stream.getVideoTracks()[0];
   track.onended=()=>{if(session===s)end('Se interrumpió la cámara.')};
   camera.style.transform=(track.getSettings?.().facingMode||$('#lens').value)==='user'?'scaleX(-1)':'';
   $('#frameState').textContent='Comprobando encuadre';$('#frameState').dataset.ok='false';
   $('#liveStage').hidden=false;camera.srcObject=stream;camera.muted=true;
   msg.textContent='Preparando el detector…';await camera.play();
   if(session!==s)return;
   await CT.preparePose();await CT.resetPose();if(session!==s)return;
   const set=track.getSettings?.()||{};
   CT.perf.live={t0:performance.now(),frames:0,secs:0,cam:(set.width||camera.videoWidth)+'×'+(set.height||camera.videoHeight)+(set.frameRate?' a '+Math.round(set.frameRate)+' fps':'')+(set.facingMode?' · '+set.facingMode:'')};
   CT.wake?.on('camara');
   msg.textContent='Buscando el cuerpo completo…';frame(s)
  }catch(e){if(session===s)end(e.name==='NotAllowedError'?'Permite el acceso a Cámara en los ajustes del sitio.':s.stream?'No arrancó el detector. Comprueba la conexión y vuelve a intentar.':'Cámara no disponible. Cierra otras apps que la estén usando.')}
 };
 stop.onclick=()=>end();
 window.addEventListener('pagehide',()=>end());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)end()});
 $('#liveAngle').onchange();
 if(CT.isIOS)$('#localNote').textContent='Análisis en tu iPhone, sin micrófono. Desactiva el modo silencio para oír la voz y los tonos.';
})();
