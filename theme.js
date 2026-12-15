// Tema: automático (sigue al sistema), claro u oscuro. Se aplica antes de pintar para evitar parpadeos.
(()=>{
 const KEY='coach.theme',root=document.documentElement;
 let t='auto';try{t=localStorage.getItem(KEY)||'auto'}catch{}
 const apply=v=>{
  if(v==='light'||v==='dark')root.dataset.theme=v;else delete root.dataset.theme;
  document.querySelectorAll('meta[name=theme-color]').forEach(m=>{
   if(!m.dataset.media)m.dataset.media=m.media||'';
   const dark=v==='dark'||(v==='auto'&&m.dataset.media.includes('dark'));
   if(v==='auto'){m.media=m.dataset.media;m.content=m.dataset.media.includes('dark')?'#0b1726':'#ffffff'}
   else{m.media='';m.content=v==='dark'?'#0b1726':'#ffffff'}
  });
 };
 apply(t);
 document.addEventListener('DOMContentLoaded',()=>{apply(t);setTimeout(ui,0)});
 function ui(){
  const host=document.querySelector('#optionsLive');if(!host)return;
  const w=document.createElement('label');w.className='langSel themeSel';
  w.innerHTML='Tema <select id="themeSel"><option value="auto">Automático</option><option value="light">Claro</option><option value="dark">Oscuro</option></select>';
  const lang=document.querySelector('.langSel');if(lang)lang.after(w);else host.prepend(w);
  const sel=w.querySelector('select');sel.value=t;
  sel.onchange=()=>{t=sel.value;try{localStorage.setItem(KEY,t)}catch{}apply(t)};
 }
})();
