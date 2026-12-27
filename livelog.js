// En vivo → grabación de cada intento (imagen + esqueleto + corrección), guardada en este dispositivo (IndexedDB)
// para verla después en Progreso → Handstand en vivo → «Intentos grabados». No sale del teléfono.
(()=>{
 const $=CT.$,DB='coach-live',ST='clips',MAX=30,EVERY=200,MAXF=150,OPT='coach.live.saveClips';
 const camera=$('#liveCam'),overlay=$('#liveOverlay');
 // opción en Ajustes
 const mem=$('#memory')?.closest('label');
 const lab=document.createElement('label');
 lab.innerHTML='<input type="checkbox" id="saveClips"> Grabar los intentos para verlos después (solo en este dispositivo)';
 if(mem)mem.after(lab);
 const box=lab.querySelector('input');
 try{box.checked=localStorage.getItem(OPT)!=='0'}catch{box.checked=true}
 box.onchange=()=>{try{localStorage.setItem(OPT,box.checked?'1':'0')}catch{}};
 const ok=()=>box.checked&&'indexedDB' in window;

 // ---------- base de datos ----------
 let dbp;
 const db=()=>dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST,{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
 const tx=async(mode,fn)=>{const d=await db();return new Promise((res,rej)=>{const t=d.transaction(ST,mode),s=t.objectStore(ST);const out=fn(s);t.oncomplete=()=>res(out&&out.result!==undefined?out.result:out);t.onerror=()=>rej(t.error)})};
 const all=()=>tx('readonly',s=>s.getAll());
 const del=id=>tx('readwrite',s=>s.delete(id));

 // ---------- captura ----------
 const cv=document.createElement('canvas');
 function frame(a,t,key,w,h){
  if(!ok()||!a)return;
  const L=a.log||(a.log={frames:[],jobs:[],last:-Infinity});
  if(t-L.last<EVERY||L.frames.length>=MAXF)return;
  L.last=t;
  const sc=Math.min(1,360/Math.max(w,h));cv.width=Math.round(w*sc);cv.height=Math.round(h*sc);
  const g=cv.getContext('2d');g.save();
  if(camera.style.transform){g.translate(cv.width,0);g.scale(-1,1)}
  g.drawImage(camera,0,0,cv.width,cv.height);g.drawImage(overlay,0,0,cv.width,cv.height);g.restore();
  const f={t:t-a.start,k:key||null,b:null};L.frames.push(f);
  L.jobs.push(new Promise(r=>cv.toBlob(b=>{f.b=b;r()},'image/jpeg',.62)));
 }
 async function save(item,summary,a){
  if(!ok()||!a?.log?.frames.length||item.sec<1)return; // <1 s = pérdida de seguimiento
  try{
   await Promise.all(a.log.jobs);
   const frames=a.log.frames.filter(f=>f.b);if(!frames.length)return;
   await tx('readwrite',s=>s.put({id:item.date,...item,summary,frames}));
   const list=(await all()).sort((x,y)=>y.id-x.id);
   for(const old of list.slice(MAX))await del(old.id);
   render();
  }catch(err){CT.perf?.errors?.push('grabación: '+(err&&err.message||err))}
 }

 // ---------- lista en Progreso ----------
 const host=document.createElement('div');host.id='liveClips';
 $('#pattern').before(host);
 const iss=k=>CTModes.hand.ISS[k];
 const when=d=>new Date(d).toLocaleString('es',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 async function render(){
  let list=[];try{list=(await all()).sort((x,y)=>y.id-x.id)}catch{}
  if(!list.length){host.innerHTML='<h3>Intentos grabados</h3><p class="demo-note">Aquí aparecerán tus intentos de En vivo para verlos con las correcciones.</p>';return}
  host.innerHTML='<h3>Intentos grabados</h3><ol class="clipList">'+list.map(c=>{
   const main=(c.summary||'').replace(/^Mejoraste la línea\. /,'').split('. ')[0]||'Buena línea';
   return `<li><button data-id="${c.id}"><img alt="" data-thumb="${c.id}"><span><b>${when(c.date)}</b><em>${Number(c.sec).toFixed(1)} s · ${Math.round(c.pct)}% en línea</em><small>${main}</small></span></button></li>`}).join('')+'</ol>';
  for(const c of list){const f=c.frames[Math.floor(c.frames.length/2)];const im=host.querySelector(`[data-thumb="${c.id}"]`);if(f&&im)im.src=URL.createObjectURL(f.b)}
 }
 host.onclick=async e=>{const b=e.target.closest('button[data-id]');if(!b)return;const list=await all();const c=list.find(x=>x.id==b.dataset.id);if(c)open(c)};

 // ---------- reproductor ----------
 const dlg=document.createElement('dialog');dlg.id='clipDialog';
 dlg.innerHTML=`<div class="clipHead"><b id="clipTitle"></b><button id="clipClose">Cerrar</button></div>
  <div class="clipStage"><img id="clipImg" alt="Intento grabado"></div>
  <p id="clipNote" class="clipNote"></p>
  <input type="range" id="clipSeek" min="0" value="0" aria-label="Momento del intento">
  <div class="transport clipCtl"><button id="clipPrev" class="tp" aria-label="Fotograma anterior">−1</button><button id="clipPlay" class="tp" aria-label="Reproducir">▶</button><button id="clipNext" class="tp" aria-label="Fotograma siguiente">+1</button><select id="clipSpeed" class="tp" aria-label="Velocidad"><option value="1">1×</option><option value="0.5" selected>0,5×</option><option value="0.25">0,25×</option></select></div>
  <p id="clipSum" class="clipSum"></p>
  <button id="clipDel" class="clipDel">Borrar este intento</button>`;
 document.body.append(dlg);
 let cur=null,urls=[],i=0,tm=null;
 const stopP=()=>{clearTimeout(tm);tm=null;$('#clipPlay').textContent='▶';$('#clipPlay').setAttribute('aria-label','Reproducir')};
 function show(n){
  if(!cur)return;i=Math.max(0,Math.min(cur.frames.length-1,n));const f=cur.frames[i];
  $('#clipImg').src=urls[i];$('#clipSeek').value=i;
  $('#clipNote').textContent=(f.t/1000).toFixed(1)+' s · '+(f.k&&iss(f.k)?iss(f.k).t+' — '+iss(f.k).c:'Buena línea');
  $('#clipNote').dataset.bad=!!f.k;
 }
 function play(){
  if(tm){stopP();return}
  if(i>=cur.frames.length-1)show(0);
  $('#clipPlay').textContent='❚❚';$('#clipPlay').setAttribute('aria-label','Pausa');
  const step=()=>{if(i>=cur.frames.length-1){stopP();return}const d=(cur.frames[i+1].t-cur.frames[i].t)/+$('#clipSpeed').value;show(i+1);tm=setTimeout(step,Math.min(2000,d))};
  tm=setTimeout(step,0)
 }
 function open(c){
  close();cur=c;urls=c.frames.map(f=>URL.createObjectURL(f.b));
  $('#clipTitle').textContent=when(c.date)+' · '+Number(c.sec).toFixed(1)+' s';
  $('#clipSum').textContent=c.summary||'';
  $('#clipSeek').max=c.frames.length-1;show(0);
  dlg.showModal?dlg.showModal():dlg.setAttribute('open','');play()
 }
 function close(){stopP();urls.forEach(u=>URL.revokeObjectURL(u));urls=[];cur=null;if(dlg.open)dlg.close?.()}
 $('#clipClose').onclick=close;dlg.addEventListener('close',()=>{stopP()});
 $('#clipPlay').onclick=play;
 $('#clipPrev').onclick=()=>{stopP();show(i-1)};$('#clipNext').onclick=()=>{stopP();show(i+1)};
 $('#clipSeek').oninput=e=>{stopP();show(+e.target.value)};
 $('#clipDel').onclick=async()=>{if(!cur||!confirm('¿Borrar este intento grabado?'))return;const id=cur.id;close();await del(id);render()};
 // «Borrar métricas» también borra las grabaciones
 const forget=$('#forgetLive');const prev=forget.onclick;
 forget.onclick=async e=>{const had=prev&&prev(e);try{if(!localStorage.getItem('coach.live.metrics.1')){await tx('readwrite',s=>s.clear());render()}}catch{}return had};

 render();
 CT.liveLog={frame,save,render,all};
})();
