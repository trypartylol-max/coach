// Panel de diagnóstico (Ajustes): recoge datos del dispositivo para validar la app en un iPhone real.
// No envía nada: el informe solo se muestra y se copia al portapapeles si el usuario lo pide.
(()=>{
 const $=CT.$, VERSION='v23 · figura nueva y pantalla completa · 2026-12-27';
 CT.version=VERSION;
 const host=$('#optionsLive');
 const box=document.createElement('section');box.id='diag';
 box.innerHTML=`<h2>Diagnóstico</h2>
  <p class="demo-note">Para validar la app en tu iPhone: usa la cámara en vivo un par de minutos y analiza un video, luego genera el informe y cópialo en el chat.</p>
  <div class="diagBtns"><button id="diagRun">Generar informe</button><button id="diagCopy" disabled>Copiar informe</button></div>
  <pre id="diagOut" hidden></pre>`;
 host.append(box);
 const isIOS=CT.isIOS;
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 const kb=n=>n==null?'?':n>1e6?(n/1e6).toFixed(1)+' MB':Math.round(n/1e3)+' kB';
 function simd(){try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}catch{return false}}
 function gl(){try{const c=document.createElement('canvas').getContext('webgl2');if(!c)return 'no';const i=c.getExtension('WEBGL_debug_renderer_info');return 'sí'+(i?' · '+c.getParameter(i.UNMASKED_RENDERER_WEBGL):'')}catch{return 'error'}}
 function voices(){
  return new Promise(res=>{
   if(!window.speechSynthesis)return res(null);
   let v=speechSynthesis.getVoices();if(v.length)return res(v);
   const t=setTimeout(()=>res(speechSynthesis.getVoices()),1500);
   speechSynthesis.addEventListener?.('voiceschanged',()=>{clearTimeout(t);res(speechSynthesis.getVoices())},{once:true});
  });
 }
 function swCheck(){
  return new Promise(res=>{
   const c=navigator.serviceWorker?.controller;if(!c)return res('sin service worker activo');
   const ch=new MessageChannel();const t=setTimeout(()=>res('sin respuesta'),2000);
   ch.port1.onmessage=e=>{clearTimeout(t);res(e.data?'completa':'incompleta')};c.postMessage('check',[ch.port2]);
  });
 }
 const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
 async function report(){
  const L=[],P=CT.perf||{};
  const ios=(navigator.userAgent.match(/OS (\d+)[_.](\d+)/)||[]).slice(1).join('.');
  L.push('Coach '+VERSION,'Fecha: '+new Date().toLocaleString('es'));
  L.push('— Dispositivo','iOS: '+(isIOS?(ios||'sí'):'no')+' · instalada (pantalla de inicio): '+(standalone()?'sí':'no'));
  L.push('Pantalla: '+screen.width+'×'+screen.height+' @'+devicePixelRatio+'x · ventana '+innerWidth+'×'+innerHeight);
  L.push('Navegador: '+navigator.userAgent);
  L.push('— Capacidades','WebGL2: '+gl(),'WASM SIMD: '+(simd()?'sí':'no'),'CSS light-dark: '+(CSS.supports('color','light-dark(#000,#fff)')?'sí':'no'));
  const w=CT.wake?.status()||{};L.push('Pantalla encendida (Wake Lock): soportado '+(w.soportado?'sí':'no')+' · estado '+w.ultimo);
  const vs=await voices();
  if(!vs)L.push('Voz: no disponible');else{const es=vs.filter(v=>v.lang&&v.lang.startsWith('es'));L.push('Voces: '+vs.length+' · en español '+es.length+(es.length?' ('+es.slice(0,4).map(v=>v.name+(v.localService?'':' [red]')).join(', ')+')':''))}
  L.push('Audio Web: '+((window.AudioContext||window.webkitAudioContext)?'sí':'no')+(isIOS?' · ojo: el interruptor de silencio del iPhone silencia los tonos':''));
  const mr=typeof MediaRecorder!=='undefined'?['video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm'].filter(m=>MediaRecorder.isTypeSupported(m)):[];
  L.push('Grabar video (export): '+(mr.length?mr.join(' | '):'no'));
  let share='no';try{share=navigator.canShare?.({files:[new File([new Uint8Array(8)],'t.mp4',{type:'video/mp4'})]})?'sí':'no'}catch{}
  L.push('Compartir archivos: '+share);
  L.push('— Sin conexión y espacio','Caché: '+(await swCheck())+' · versiones guardadas: '+(window.caches?(await caches.keys()).filter(k=>k.startsWith('coach-tecnica')).join(', '):'?'));
  try{const e=await navigator.storage?.estimate?.();const p=await navigator.storage?.persisted?.();L.push('Almacenamiento: usado '+kb(e?.usage)+' de '+kb(e?.quota)+' · persistente: '+(p?'sí':'no'))}catch{}
  let ls=0;try{for(const k of Object.keys(localStorage))if(/^(ct\.|coach\.)/.test(k))ls+=(localStorage.getItem(k)||'').length}catch{}
  L.push('Datos locales de Coach: '+kb(ls)+' · sesiones de video guardadas: '+(CT.history?.length??'?'));
  L.push('— Rendimiento');
  L.push('Carga del modelo: '+(P.modelMs?Math.round(P.modelMs)+' ms':'aún no cargado'));
  if(P.ms?.length)L.push('Detección por fotograma: media '+Math.round(avg(P.ms))+' ms · peor '+Math.round(Math.max(...P.ms))+' ms (últimas '+P.ms.length+')');
  if(P.live)L.push('En vivo: '+P.live.frames+' fotogramas en '+(P.live.secs).toFixed(0)+' s → '+(P.live.frames/Math.max(1,P.live.secs)).toFixed(1)+' fps'+(P.live.cam?' · cámara '+P.live.cam:''));
  else L.push('En vivo: aún no se ha usado la cámara en esta sesión');
  if(P.video)L.push('Análisis de video: '+P.video.frames+' fotogramas en '+P.video.secs.toFixed(1)+' s → '+(P.video.frames/Math.max(.1,P.video.secs)).toFixed(1)+' fps · video '+P.video.size+' de '+(P.video.dur||0).toFixed(1)+' s · '+P.video.modo+' · '+P.video.muestras+' detecciones');
  else L.push('Análisis de video: aún no se ha analizado ningún video');
  if(P.errors?.length)L.push('— Errores','· '+P.errors.slice(-6).join('\n· '));
  return L.join('\n');
 }
 $('#diagRun').onclick=async()=>{
  $('#diagRun').disabled=true;$('#diagOut').hidden=false;$('#diagOut').textContent='Generando…';
  try{$('#diagOut').textContent=await report();$('#diagCopy').disabled=false}
  catch(e){$('#diagOut').textContent='No se pudo generar el informe: '+(e&&e.message)}
  $('#diagRun').disabled=false;
 };
 $('#diagCopy').onclick=async()=>{
  const t=$('#diagOut').textContent;
  try{await navigator.clipboard.writeText(t);$('#diagCopy').textContent='Copiado ✓';setTimeout(()=>$('#diagCopy').textContent='Copiar informe',2000)}
  catch{const r=document.createRange();r.selectNodeContents($('#diagOut'));const s=getSelection();s.removeAllRanges();s.addRange(r);$('#diagCopy').textContent='Seleccionado: copia con el menú'}
 };
 // errores de la página, para el informe
 CT.perf=CT.perf||{};CT.perf.errors=CT.perf.errors||[];
 addEventListener('error',e=>{CT.perf.errors.push((e.message||'error')+' @'+(e.filename||'').split('/').pop()+':'+(e.lineno||''))});
 addEventListener('unhandledrejection',e=>{CT.perf.errors.push('promesa: '+String(e.reason&&e.reason.message||e.reason).slice(0,120))});
})();
