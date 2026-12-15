// Mantiene la pantalla encendida mientras se entrena (Wake Lock API).
// Uso: CT.wake.on('camara') / CT.wake.off('camara'). Varias razones a la vez se suman.
CT.isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
(()=>{
 const reasons=new Set();
 let lock=null,pending=null,last='';
 const supported='wakeLock' in navigator;
 async function grab(){
  if(!supported||!reasons.size||document.hidden||lock||pending)return;
  try{
   pending=navigator.wakeLock.request('screen');
   lock=await pending;last='activo';
   lock.addEventListener('release',()=>{lock=null;if(reasons.size)last='liberado por el sistema'});
  }catch(e){last='rechazado: '+(e&&e.name||'error')}
  finally{pending=null}
 }
 async function drop(){
  if(reasons.size||!lock)return;
  try{await lock.release()}catch{}
  lock=null;last='apagado';
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)grab()});
 CT.wake={
  on(r){reasons.add(r);grab()},
  off(r){reasons.delete(r);drop()},
  status:()=>({soportado:supported,activo:!!lock,razones:[...reasons],ultimo:last||'sin usar'})
 };
})();
