// Idioma: español (original) e inglés. Capa de traducción aparte para no tocar el motor:
// traduce los textos de la interfaz al mostrarse (DOM), la voz, los textos dibujados en canvas,
// los avisos (confirm/alert) y las fechas. El diccionario está en i18n-en.js.
(()=>{
 const KEY='coach.lang';
 let lang='es';try{lang=localStorage.getItem(KEY)||'es'}catch{}
 if(lang!=='en'&&lang!=='es')lang='es';
 const EN=window.COACH_EN||{};let RULES=null;
 const on=lang==='en';
 const norm=s=>s.replace(/\s+/g,' ').trim();
 // exacto → reglas (textos con números) → por partes « · » → por frases
 function find(core,depth){
  let t=EN[core];if(t!=null)return t;
  const dot=core.match(/^(.+?)([.:])$/);if(dot&&EN[dot[1]]!=null)return EN[dot[1]]+dot[2];
  if(!RULES)RULES=(window.COACH_EN_RULES||(()=>[]))(tr);
  for(const [re,f] of RULES){const r=core.match(re);if(r)return typeof f==='function'?f(...r):core.replace(re,f)}
  if(depth>2)return null;
  for(const sep of [' · ',' — ',', ']){if(core.includes(sep)){const p=core.split(sep).map(x=>find(x.trim(),depth+1)??x);if(p.some((x,i)=>x!==core.split(sep)[i]))return p.join(sep)}}
  const fr=core.split(/(?<=[.!?:])\s+/);
  if(fr.length>1){const p=fr.map(x=>find(x,depth+1)??x);if(p.some((x,i)=>x!==fr[i]))return p.join(' ')}
  return null;
 }
 function tr(s){
  if(!on||typeof s!=='string'||!s)return s;
  const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/),core=norm(m[2]);
  if(!core)return s;
  const t=find(core,0);
  return t==null?s:m[1]+t+m[3];
 }
 window.CTi18n={lang,tr,set(l){try{localStorage.setItem(KEY,l)}catch{}location.reload()}};
 document.documentElement.lang=lang;
 document.addEventListener('DOMContentLoaded',()=>{
  const host=document.querySelector('#optionsLive');if(!host)return;
  const w=document.createElement('label');w.className='langSel';w.setAttribute('data-noi18n','');
  w.innerHTML='Idioma · Language <select id="langSel"><option value="es">Español</option><option value="en">English</option></select>';
  host.prepend(w);const sel=w.querySelector('select');sel.value=lang;sel.onchange=()=>window.CTi18n.set(sel.value);
 });
 if(!on)return;

 // ---------- DOM ----------
 const ATTR=['aria-label','placeholder','title','alt'];
 const SKIP=new Set(['SCRIPT','STYLE','TEXTAREA','CODE','PRE','NOSCRIPT']);
 function node(n){
  if(n.nodeType===3){const p=n.parentNode;if(p&&!SKIP.has(p.nodeName)&&!p.closest?.('[data-noi18n]')){const t=tr(n.nodeValue);if(t!==n.nodeValue)n.nodeValue=t}return}
  if(n.nodeType!==1||n.hasAttribute('data-noi18n'))return;
  for(const a of ATTR)if(n.hasAttribute(a)){const v=n.getAttribute(a),t=tr(v);if(t!==v)n.setAttribute(a,t)}
  if(SKIP.has(n.nodeName))return;
  if(n.nodeName==='INPUT'&&(n.type==='button'||n.type==='submit')&&n.value){const t=tr(n.value);if(t!==n.value)n.value=t}
  for(let c=n.firstChild;c;c=c.nextSibling)node(c);
 }
 new MutationObserver(ms=>{for(const m of ms){
  if(m.type==='characterData')node(m.target);
  else if(m.type==='attributes')node(m.target);
  else m.addedNodes.forEach(node);
 }}).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
 document.addEventListener('DOMContentLoaded',()=>{node(document.body);document.title=tr(document.title)});

 // ---------- voz ----------
 const ss=window.speechSynthesis;
 if(ss&&ss.speak){
  const speak=ss.speak.bind(ss);
  const pick=()=>{const v=ss.getVoices();return v.find(x=>x.localService&&/^en(-|_)US/i.test(x.lang))||v.find(x=>x.localService&&/^en/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))};
  try{ss.speak=u=>{try{u.text=tr(u.text);u.lang='en-US';const v=pick();u.voice=v||null;if(v)u.lang=v.lang}catch{}return speak(u)}}catch{}
 }
 // ---------- canvas, avisos y fechas ----------
 const C=CanvasRenderingContext2D.prototype,ft=C.fillText;
 C.fillText=function(t,...a){return ft.call(this,tr(String(t)),...a)};
 const cf=window.confirm.bind(window),al=window.alert.bind(window);
 window.confirm=m=>cf(tr(String(m)));window.alert=m=>al(tr(String(m)));
 const fix=l=>l==null||l==='es'||(typeof l==='string'&&l.startsWith('es'))?'en':l;
 const D=Date.prototype,ld=D.toLocaleDateString,lt=D.toLocaleTimeString,ls=D.toLocaleString;
 D.toLocaleDateString=function(l,o){return ld.call(this,fix(l),o)};
 D.toLocaleTimeString=function(l,o){return lt.call(this,fix(l),o)};
 D.toLocaleString=function(l,o){return ls.call(this,fix(l),o)};
})();
