// Personalización: favoritos (estrella en la Biblioteca → accesos rápidos en Videos) y pestaña de inicio.
(()=>{
 const $=CT.$,FK='coach.favs.1',SK='coach.start',LK='coach.lastTab';
 const get=(k,d)=>{try{return localStorage.getItem(k)??d}catch{return d}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
 let favs=[];try{favs=JSON.parse(get(FK,'[]'))||[]}catch{}
 const save=()=>{set(FK,JSON.stringify(favs));row()};
 CT.favs={has:id=>favs.includes(id),list:()=>favs.slice(),toggle(id){favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];save();return favs.includes(id)}};

 // estrella dentro de la ficha
 $('#gBody').addEventListener('click',e=>{
  const b=e.target.closest('.favBtn');if(!b)return;
  const on=CT.favs.toggle(b.dataset.fav);b.setAttribute('aria-pressed',on);b.firstChild.textContent=on?'★':'☆';
 });

 // accesos rápidos en Videos
 const r=document.createElement('div');r.className='favRow';r.setAttribute('role','group');r.setAttribute('aria-label','Favoritos');
 $('#bodyUI').prepend(r);
 const curId=()=>CTGuide.idFor(CT.st.mode,CT.st.sub[CT.st.mode]);
 function row(){
  if(!favs.length){r.innerHTML='<button class="favHint">☆ Marca tus favoritos en la Biblioteca</button>';return}
  const cur=curId();
  r.innerHTML='<span class="star" aria-hidden="true">★</span>'+favs.map(id=>{const g=CTGuide.summary(id);return g.t?`<button data-g="${id}" aria-pressed="${id===cur}">${g.t}</button>`:''}).join('');
 }
 r.onclick=e=>{
  if(e.target.closest('.favHint')){$('#gOpen').click();return}
  const b=e.target.closest('button[data-g]');if(!b)return;
  CT.useGuide(CTGuide.summary(b.dataset.g),$('#view').value);setTimeout(row,0);
 };
 ['#discipline','#sub'].forEach(s=>$(s).addEventListener('change',()=>setTimeout(row,0)));
 document.querySelector('.mainTabs').addEventListener('click',e=>{
  const b=e.target.closest('[role=tab]');if(!b)return;const id=b.getAttribute('aria-controls');
  if(id!=='optionsLive')set(LK,id);if(id==='bodyUI')setTimeout(row,0);
 });
 row();

 // Ajustes → «Abrir la app en»
 const w=document.createElement('label');w.className='langSel startSel';
 w.innerHTML='Abrir la app en <select id="startSel"><option value="live">En vivo</option><option value="bodyUI">Videos</option><option value="flowUI">Estudio</option><option value="progress">Progreso</option><option value="last">Última usada</option></select>';
 setTimeout(()=>{const a=document.querySelector('.themeSel')||document.querySelector('.langSel');if(a)a.after(w);else $('#optionsLive').prepend(w)},0);
 const sel=w.querySelector('select');sel.value=get(SK,'live');
 sel.onchange=()=>set(SK,sel.value);

 // Ajustes → velocidad del análisis de videos
 const vw=document.createElement('label');vw.className='langSel speedSel';
 vw.innerHTML='Análisis de videos <select id="videoSpeedSel"><option value="fast">Rápido (10 fps)</option><option value="normal">Detallado (15 fps)</option></select>';
 setTimeout(()=>w.after(vw),0);
 const vs=vw.querySelector('select');vs.value=get('coach.video.speed','fast')==='normal'?'normal':'fast';
 vs.onchange=()=>set('coach.video.speed',vs.value);

 // pestaña de inicio
 let start=get(SK,'live');if(start==='last')start=get(LK,'live');
 if(start!=='live'){const t=$('#tab-'+start);if(t)t.click()}
})();
