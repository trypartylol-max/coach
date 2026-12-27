// 1) Historial con video: guarda el video y su análisis en este dispositivo para volver a verlo.
// 2) Comparación a pantalla completa: tu video a la izquierda y la postura corregida a la derecha.
(()=>{
 const $=CT.$,st=CT.st,DB='coach-videos',ST='videos',MAX=10;
 // ---------- videos guardados ----------
 let dbp,ids=new Set();
 const db=()=>dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST,{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
 const tx=async(m,fn)=>{const d=await db();return new Promise((res,rej)=>{const t=d.transaction(ST,m),q=fn(t.objectStore(ST));t.oncomplete=()=>res(q&&q.result);t.onerror=t.onabort=()=>rej(t.error)})};
 const refresh=async()=>{ids=new Set(await tx('readonly',s=>s.getAllKeys()));CT.renderHistory()};
 CT.videos={
  has:id=>ids.has(id),
  async save(id){
   if(!st.file||st.demo)return;
   try{
    await tx('readwrite',s=>s.put({id,date:Date.now(),blob:st.file,frames:st.frames,rate:st.rate,dims:st.dims,mode:st.mode,sub:st.sub[st.mode]||null,viewSel:st.viewSel}));
    // los ids son «s»+fecha en base 36: el orden alfabético es el cronológico
    const keys=(await tx('readonly',s=>s.getAllKeys())).sort();
    for(const k of keys.slice(0,Math.max(0,keys.length-MAX)))await tx('readwrite',s=>s.delete(k));
    navigator.storage?.persist?.().catch(()=>{});
    await refresh();CT.status('Guardado. Lo ves en Progreso → Historial.');
   }catch(e){CT.perf.errors.push('guardar video: '+(e&&e.message||e));CT.status('Guardé los resultados, pero no el video: falta espacio en el teléfono.')}
  },
  async remove(id){try{await tx('readwrite',s=>s.delete(id));await refresh()}catch{}}
 };
 $('#histList').addEventListener('click',async e=>{
  const b=e.target.closest('button[data-open]');if(!b)return;b.disabled=true;
  try{const a=await tx('readonly',s=>s.get(b.dataset.open));if(!a)throw 0;$('#tab-bodyUI').click();await CT.openAnalysis(a)}
  catch{$('#tab-bodyUI').click();CT.status('No pude abrir este video guardado.')}
  b.disabled=false;
 });
 if('indexedDB' in window)refresh().catch(()=>{});

 // ---------- comparación a pantalla completa ----------
 const box=$('#videoReview'),land=matchMedia('(orientation:landscape)');
 const phone=()=>Math.min(screen.width,screen.height)<=600;
 const btn=document.createElement('button');btn.id='duoOpen';btn.textContent='⤢ Pantalla completa';
 box.querySelector('.stages').after(btn);
 const bar=document.createElement('div');bar.className='duoBar';
 bar.innerHTML='<button data-c="prev" aria-label="Fotograma anterior">−1</button><button data-c="play" aria-label="Reproducir">▶</button><button data-c="next" aria-label="Fotograma siguiente">+1</button><button data-c="speed" aria-label="Velocidad">0.5×</button><button data-c="close" aria-label="Salir de pantalla completa">✕</button>';
 box.append(bar);
 let on=false,auto=false;
 const sync=()=>{bar.querySelector('[data-c=play]').textContent=$('#play').textContent;bar.querySelector('[data-c=speed]').textContent=$('#speed').selectedOptions[0].textContent};
 new MutationObserver(sync).observe($('#play'),{childList:true,characterData:true,subtree:true});$('#speed').addEventListener('change',sync);
 // con el teléfono en vertical (o el giro bloqueado) la vista se gira sola 90°
 const layout=()=>{box.classList.toggle('rot',on&&!land.matches&&phone());CT.refreshVideo()};
 CT.rotated=()=>box.classList.contains('rot');
 function enter(a){if(on||box.hidden)return;on=true;auto=!!a;box.classList.add('duo');document.body.classList.add('duoOn');sync();layout();
  if(!a&&!phone()&&document.fullscreenEnabled)box.requestFullscreen?.().catch(()=>{})}
 function leave(){if(!on)return;on=auto=false;box.classList.remove('duo','rot');document.body.classList.remove('duoOn');if(document.fullscreenElement===box)document.exitFullscreen().catch(()=>{});CT.refreshVideo()}
 btn.onclick=()=>enter(false);
 // si el teléfono ya está girado al terminar el análisis, se abre directamente
 const note=document.createElement('p');note.className='duoNote';note.hidden=true;box.append(note);let nt;
 CT.onAnalyzed=msg=>{if(land.matches&&phone()&&CT.page==='bodyUI')enter(true);clearTimeout(nt);note.textContent=msg||'';note.hidden=!msg;if(msg)nt=setTimeout(()=>note.hidden=true,8000)};
 note.onclick=()=>note.hidden=true;
 bar.onclick=e=>{const c=e.target.closest('button')?.dataset.c;if(!c)return;
  if(c==='close')leave();
  else if(c==='speed'){const s=$('#speed');s.selectedIndex=(s.selectedIndex+1)%s.options.length;s.dispatchEvent(new Event('change'))}
  else $('#'+c).click()};
 land.addEventListener('change',()=>{
  if(on){if(auto&&!land.matches)leave();else layout()}
  else if(land.matches&&phone()&&CT.page==='bodyUI'&&!box.hidden&&!st.loading&&!st.demo)enter(true);
 });
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&on&&!phone())leave()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')leave()});
 new MutationObserver(()=>{if(box.hidden||$('#bodyUI').hidden)leave()}).observe($('#bodyUI'),{attributes:true,attributeFilter:['hidden']});
})();
