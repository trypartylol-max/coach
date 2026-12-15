// Fase 3 · Copias de seguridad: exporta e importa todos los datos de Coach en un archivo JSON.
// Todo queda en el dispositivo: el archivo lo guardas tú (Archivos, iCloud Drive, AirDrop…).
(()=>{
 const $=CT.$;
 const FORMAT='coach-backup',VER=1,LAST='coach.backup.last';
 const isOurs=k=>/^(coach\.|ct\.)/.test(k)&&k!==LAST;
 const DATA={'coach.live.metrics.1':'list','ct.sessions.v1':'map','coach.notes.1':'notes'};
 const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
 const box=document.createElement('section');box.id='backup';
 box.innerHTML=`<h2>Copia de seguridad</h2>
  <p class="demo-note">Tus intentos, sesiones, notas y ajustes solo viven en este dispositivo. Guarda una copia de vez en cuando (por ejemplo en Archivos o iCloud Drive) para no perderlos si borras la app o cambias de iPhone.</p>
  <p id="bkInfo" class="bkInfo"></p>
  <div class="diagBtns"><button id="bkSave" class="main">Guardar copia</button><label class="btn" id="bkLoadL">Restaurar copia<input id="bkFile" type="file" accept="application/json,.json"></label></div>
  <div id="bkPrev" hidden></div>
  <p id="bkSt" class="pnote" role="status"></p>`;
 const diag=$('#diag');diag?diag.before(box):$('#optionsLive').append(box);
 const st=m=>$('#bkSt').textContent=m;

 function snapshot(){
  const data={};
  for(const k of Object.keys(localStorage))if(isOurs(k))data[k]=localStorage.getItem(k);
  return data;
 }
 function counts(data){
  const p=k=>{try{return JSON.parse(data[k]||'null')}catch{return null}};
  const live=p('coach.live.metrics.1'),ses=p('ct.sessions.v1'),notes=p('coach.notes.1');
  return {live:Array.isArray(live)?live.length:0,ses:ses&&typeof ses==='object'?Object.keys(ses).length:0,notes:notes&&typeof notes==='object'?Object.keys(notes).length:0};
 }
 const sum=c=>`${c.live} intentos en vivo · ${c.ses} sesiones guardadas · ${c.notes} notas`;
 function info(){
  const last=+localStorage.getItem(LAST)||0,c=counts(snapshot());
  const days=last?Math.floor((Date.now()-last)/864e5):null;
  $('#bkInfo').textContent='En este dispositivo: '+sum(c)+'. '+(last?'Última copia: '+(days===0?'hoy':days===1?'ayer':'hace '+days+' días')+'.':'Aún no has guardado ninguna copia.');
  // recordatorio discreto en Progreso si hay datos y la copia es vieja
  const need=(c.live+c.ses+c.notes)>0&&(!last||days>=14);
  let r=$('#bkRemind');
  if(need&&!r){const s=$('#progressSum');if(s){r=document.createElement('p');r.id='bkRemind';r.className='bkRemind';r.innerHTML='Tus datos solo están en este iPhone. <button id="bkGo">Guardar copia</button>';s.prepend(r);$('#bkGo').onclick=save}}
  else if(!need&&r)r.remove();
 }
 async function save(){
  const data=snapshot(),now=new Date();
  const file={format:FORMAT,version:VER,app:CT.version||'',created:now.toISOString(),counts:counts(data),data};
  const name=`coach-copia-${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}.json`;
  const blob=new Blob([JSON.stringify(file)],{type:'application/json'});
  let done=false;
  try{
   const f=new File([blob],name,{type:'application/json'});
   if(CT.isIOS&&navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});done=true}
  }catch(e){if(e&&e.name==='AbortError'){st('Copia cancelada.');return}}
  if(!done){
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();
   setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);
  }
  try{localStorage.setItem(LAST,String(Date.now()))}catch{}
  st('Copia lista: '+name+(CT.isIOS?' · elige «Guardar en Archivos».':''));info();
 }
 $('#bkSave').onclick=save;

 // ---------- restaurar ----------
 let pending=null;
 $('#bkFile').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
   const j=JSON.parse(await f.text());
   if(!j||j.format!==FORMAT||typeof j.data!=='object')throw new Error('formato');
   const data={};for(const [k,v] of Object.entries(j.data))if(isOurs(k)&&typeof v==='string')data[k]=v;
   pending=data;
   const c=counts(data),created=j.created?new Date(j.created).toLocaleString('es',{dateStyle:'medium',timeStyle:'short'}):'fecha desconocida';
   const P=$('#bkPrev');P.hidden=false;
   P.innerHTML=`<p><b>Copia del ${created}</b><br>${sum(c)}</p>
    <div class="diagBtns"><button id="bkMerge" class="main">Combinar con lo actual</button><button id="bkReplace">Reemplazar todo</button><button id="bkCancel">Cancelar</button></div>
    <small class="pnote">Combinar añade lo que falte sin borrar nada. Reemplazar deja el dispositivo exactamente como en la copia.</small>`;
   $('#bkMerge').onclick=()=>apply(false);$('#bkReplace').onclick=()=>apply(true);$('#bkCancel').onclick=()=>{pending=null;P.hidden=true;st('')};
   st('');
  }catch{st('Ese archivo no es una copia de Coach válida.')}
 });
 function merge(k,cur,inc){
  const kind=DATA[k],p=s=>{try{return JSON.parse(s)}catch{return null}};
  const a=p(cur),b=p(inc);if(a==null)return inc;if(b==null)return cur;
  if(kind==='list'&&Array.isArray(a)&&Array.isArray(b)){
   const seen=new Set(a.map(x=>x&&x.date+'|'+x.sec)),out=a.slice();
   b.forEach(x=>{const id=x&&x.date+'|'+x.sec;if(x&&!seen.has(id)){seen.add(id);out.push(x)}});
   out.sort((x,y)=>x.date-y.date);return JSON.stringify(out.slice(-200));
  }
  if(kind==='map'&&typeof a==='object'&&typeof b==='object')return JSON.stringify({...b,...a});
  if(kind==='notes'&&typeof a==='object'&&typeof b==='object'){
   const out={...a};for(const [d,t] of Object.entries(b)){if(!out[d])out[d]=t;else if(out[d]!==t&&!out[d].includes(t))out[d]=out[d]+'\n— \n'+t}
   return JSON.stringify(out);
  }
  return cur; // ajustes: en combinar se mantienen los actuales
 }
 function apply(replace){
  if(!pending)return;
  const msg=replace?'Se borrarán los datos actuales de Coach en este dispositivo y se pondrán los de la copia. ¿Seguir?':'Se añadirán los datos de la copia a los actuales. ¿Seguir?';
  if(!confirm(msg))return;
  try{
   if(replace){for(const k of Object.keys(localStorage))if(isOurs(k))localStorage.removeItem(k);for(const [k,v] of Object.entries(pending))localStorage.setItem(k,v)}
   else for(const [k,v] of Object.entries(pending)){const cur=localStorage.getItem(k);localStorage.setItem(k,cur==null?v:merge(k,cur,v))}
   st('Copia restaurada. Recargando…');setTimeout(()=>location.reload(),600);
  }catch{st('No se pudo restaurar: puede que falte espacio en el dispositivo.')}
 }
 info();
 $('#tab-optionsLive')?.addEventListener('click',info);
 $('#tab-progress')?.addEventListener('click',()=>setTimeout(info,0));
 CT.backup={save,info};
})();
