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
