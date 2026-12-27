(async()=>{
 const label=document.getElementById('offline');
 try{
  if(!('serviceWorker' in navigator))throw Error();
  await navigator.serviceWorker.register('./sw.js');
  const worker=(await navigator.serviceWorker.ready).active;
  const channel=new MessageChannel();
  channel.port1.onmessage=e=>{label.textContent=e.data?'Listo para usar sin conexión':'Conéctate y vuelve a abrir Coach para terminar la descarga.'};
  worker.postMessage('check',[channel.port2]);
 }catch{label.textContent='Modo sin conexión no disponible. Abre Coach por HTTPS e inténtalo otra vez.'}
})();

// Actualización automática: al abrir o volver a la app busca una versión nueva. Si no estás usando nada
// se recarga sola; si hay un video, una cámara o un análisis en marcha, muestra un botón.
(()=>{
 if(!('serviceWorker' in navigator)||!navigator.serviceWorker.controller)return; // primera visita: nada que actualizar
 let done=false;
 const busy=()=>{const s=window.CT?.st;return !s||s.loading||s.exporting||s.live||!!s.file||!document.getElementById('guide')?.hidden||!!document.querySelector('dialog[open]')||document.getElementById('breakBar')?.dataset.state==='running'||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||'')};
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(done)return;done=true;
  if(!busy()){location.reload();return}
  const b=document.createElement('button');b.id='newVersion';b.textContent='Versión nueva lista · Actualizar';
  b.onclick=()=>{const s=window.CT?.st;if(s&&(s.loading||s.exporting||s.live)&&!confirm('Hay algo en marcha y se perderá. ¿Actualizar ahora?'))return;location.reload()};
  document.body.append(b);
 });
 const check=()=>navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
})();
