// Fase 3 · Biblioteca de ejercicios: fichas con nivel, músculos (mapa corporal), claves,
// errores frecuentes ilustrados y progresiones/regresiones. Se integra en el panel de la guía
// como vista «Técnica» junto a «Cómo grabar». Solo contenido: no toca el motor.
(()=>{
 const $=CT.$;
 // ---------- contenido ----------
 const L={
  hand:{lvl:[2,3],lvlTxt:'Intermedio · avanzado',
   main:['hombros','trapecio','core'],sec:['triceps','antebrazos','gluteos'],
   keys:['Empuja el suelo: hombros hacia las orejas.','Costillas dentro y glúteos apretados: cuerpo como una sola pieza.','Piernas juntas y puntas estiradas.','Equilibra con los dedos y la base de la palma, no con los brazos.'],
   errs:[['good','Línea recta'],['banana','Espalda en banana'],['hombros','Hombros cerrados'],['codos','Codos flexionados']],
   reg:['Plancha y pike en el suelo','Handstand de cara a la pared (pecho a la pared)'],
   prog:['Despegues de la pared','Handstand libre con piernas juntas','Variaciones de piernas y handstand push-up']},
  'cali-push':{lvl:[1],lvlTxt:'Principiante',
   main:['pecho','triceps','hombros'],sec:['core','serrato'],
   keys:['Manos bajo los hombros, codos a unos 45° del cuerpo.','Hombros, cadera y tobillos en línea.','Baja hasta que el pecho casi toque el suelo.','Baja en 2 segundos, sube con fuerza.'],
   errs:[['good','Cuerpo en línea'],['cadera_caida','Cadera caída'],['cadera_alta','Cadera alta']],
   reg:['Flexiones inclinadas (manos en un banco)','Flexiones con rodillas apoyadas'],
   prog:['Flexiones declinadas (pies elevados)','Flexiones diamante','Flexiones arquero y pseudo planche']},
  'cali-pull':{lvl:[2],lvlTxt:'Intermedio',
   main:['dorsal','biceps','espalda'],sec:['antebrazos','core'],
   keys:['Empieza colgado con los brazos estirados.','Baja los hombros antes de tirar.','Tira hasta que la barbilla pase la barra.','Piernas quietas: sin impulso.'],
   errs:[['good','Barbilla sobre la barra'],['barbilla','La barbilla no pasa la barra'],['balanceo','Balanceo']],
   reg:['Colgarse de la barra (dead hang)','Dominadas australianas (remo invertido)','Negativas: bajar en 3–5 s'],
   prog:['Dominadas lastradas','Dominadas arquero','Muscle-up']},
  'cali-dip':{lvl:[2],lvlTxt:'Intermedio',
   main:['triceps','pecho','hombros'],sec:['core'],
   keys:['Hombros abajo, lejos de las orejas.','Baja hasta que el codo llegue a unos 90°.','Bloquea los codos arriba.','Torso ligeramente inclinado hacia delante.'],
   errs:[['good','Codo a 90°'],['rom','Poco rango']],
   reg:['Fondos en banco con rodillas dobladas','Negativas: bajar en 3–5 s','Fondos con banda elástica'],
   prog:['Fondos lastrados','Fondos en anillas','Korean dips']},
  'cali-squat':{lvl:[1],lvlTxt:'Principiante',
   main:['cuadriceps','gluteos'],sec:['isquios','aductores','core'],
   keys:['Pies a la anchura de los hombros, puntas un poco hacia fuera.','Rodillas en la dirección de los pies.','Baja hasta que la cadera llegue a la altura de la rodilla.','Pecho arriba y talones en el suelo.'],
   errs:[['good','Profundidad y torso'],['pecho','Torso muy inclinado'],['valgo','Rodillas hacia dentro']],
   reg:['Sentadilla a un cajón o silla','Sentadilla con apoyo de manos'],
   prog:['Sentadilla búlgara','Pistol asistida','Pistol libre']},
  'knee-squat':{lvl:[0],lvlTxt:'Rehabilitación',physio:true,
   main:['cuadriceps','gluteos'],sec:['aductores','core'],
   keys:['Rodilla alineada con el segundo dedo del pie.','Profundidad según lo que indique tu fisio.','Baja en 2–3 segundos y sube controlado.','Reparte el peso en las dos piernas.'],
   errs:[['good','Rodillas alineadas'],['valgo','Rodillas hacia dentro']],
   reg:['Sentadilla isométrica en la pared','Sentadilla a un cajón alto'],
   prog:['Más profundidad (si tu fisio lo aprueba)','Sentadilla a una pierna asistida']},
  'knee-lunge':{lvl:[0,1],lvlTxt:'Rehabilitación · principiante',physio:true,
   main:['cuadriceps','gluteos'],sec:['aductores','isquios','core'],
   keys:['Rodilla delantera sobre el pie, sin irse hacia dentro.','Tronco recto.','Baja en 2–3 segundos.','Paso de longitud cómoda.'],
   errs:[['good','Rodilla sobre el pie'],['valgoL','Rodilla hacia dentro']],
   reg:['Zancada estática corta con apoyo','Zancada hacia atrás (menos carga en la rodilla)'],
   prog:['Zancada caminando','Sentadilla búlgara']},
  'knee-step':{lvl:[0],lvlTxt:'Rehabilitación',physio:true,
   main:['cuadriceps','gluteos'],sec:['gemelos','core'],
   keys:['Todo el pie sobre el escalón.','Empuja con la pierna de arriba, no te impulses con la de abajo.','Rodilla alineada con el pie al subir y al bajar.','Baja despacio.'],
   errs:[['good','Rodillas alineadas'],['valgo','Rodillas hacia dentro']],
   reg:['Escalón bajo (10–15 cm)','Con apoyo de una mano'],
   prog:['Escalón más alto','Bajada lenta (excéntrica)','Subida lateral']},
  dj:{lvl:[0],lvlTxt:'Postura y ergonomía',
   main:['cuello','trapecio','espalda'],sec:['core','hombros'],
   keys:['Pantalla a la altura de los ojos; decks a la altura del ombligo.','Codos a unos 90–110°.','Rodillas un poco flexionadas y pies separados.','Cambia de postura cada 20–30 minutos.'],
   errs:[['good','Cabeza sobre los hombros'],['cuello','Cuello adelantado'],['encorvado','Te encorvas sobre la mesa']],
   reg:[],prog:[],comp:['Retracción de barbilla (chin tucks)','Apertura de pecho en el marco de una puerta','Remo con banda elástica','Rotaciones de la espalda alta']}
 };
 // ---------- mapa muscular ----------
 const MUS={hombros:'Hombros',pecho:'Pecho',biceps:'Bíceps',triceps:'Tríceps',antebrazos:'Antebrazos y muñecas',core:'Core (abdomen)',dorsal:'Dorsal',trapecio:'Trapecio',espalda:'Espalda alta',serrato:'Serrato',gluteos:'Glúteos',cuadriceps:'Cuádriceps',isquios:'Isquiotibiales',gemelos:'Gemelos',aductores:'Aductores',cuello:'Cuello'};
 // regiones: [vista, cx, cy, rx, ry]
 const REG={
  hombros:[['f',33,34,6,5],['f',67,34,6,5],['b',133,34,6,5],['b',167,34,6,5]],
  pecho:[['f',42,42,8,6],['f',58,42,8,6]],serrato:[['f',36,52,3,6],['f',64,52,3,6]],
  biceps:[['f',28,50,4,8],['f',72,50,4,8]],antebrazos:[['f',25,68,3.5,9],['f',75,68,3.5,9],['b',125,68,3.5,9],['b',175,68,3.5,9]],
  core:[['f',50,62,9,12]],cuadriceps:[['f',42,98,6,14],['f',58,98,6,14]],aductores:[['f',47,92,2.5,8],['f',53,92,2.5,8]],cuello:[['f',50,26,4,3],['b',150,26,4,3]],
  trapecio:[['b',150,34,13,5]],espalda:[['b',150,44,8,6]],dorsal:[['b',139,54,6,10],['b',161,54,6,10]],triceps:[['b',128,50,4,8],['b',172,50,4,8]],
  gluteos:[['b',143,80,7,6],['b',157,80,7,6]],isquios:[['b',142,100,5.5,12],['b',158,100,5.5,12]],gemelos:[['b',142,126,4.5,9],['b',158,126,4.5,9],['f',42,126,4,9],['f',58,126,4,9]]
 };
 function body(ox){return `<g transform="translate(${ox} 0)" class="sil"><circle cx="50" cy="15" r="8"/><path d="M50 24 L38 28 Q29 29 28 38 L22 78 L27 79 L34 46 L36 74 Q37 80 38 84 L37 140 L45 140 L49 88 L51 88 L55 140 L63 140 L62 84 Q63 80 64 74 L66 46 L73 79 L78 78 L72 38 Q71 29 62 28 Z"/></g>`}
 function muscleMap(e){
  const pick=(k,c)=>(REG[k]||[]).map(([v,x,y,rx,ry])=>`<ellipse class="${c}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join('');
  return `<svg class="mmap" viewBox="0 0 200 146" role="img" aria-label="Músculos implicados">${body(0)}${body(100)}${e.sec.map(k=>pick(k,'m2')).join('')}${e.main.map(k=>pick(k,'m1')).join('')}<text x="50" y="145">Delante</text><text x="150" y="145">Detrás</text></svg>`;
 }
 // ---------- figuras de errores (vista lateral o frontal simplificada) ----------
 // h=cabeza, s=hombro, e=codo, w=muñeca, p=cadera, k=rodilla, a=tobillo; extra: bar, floor, table
 const F={
  hand:{good:{h:[30,61],s:[30,54],e:[30,64],w:[30,74],p:[30,34],k:[30,20],a:[30,6]},
   banana:{h:[28,61],s:[27,54],e:[29,64],w:[30,74],p:[36,35],k:[31,20],a:[23,8]},
   hombros:{h:[24,61],s:[22,55],e:[26,65],w:[30,74],p:[28,36],k:[29,21],a:[30,7]},
   codos:{h:[30,64],s:[30,58],e:[23,66],w:[30,74],p:[30,38],k:[30,24],a:[30,10]},floor:74},
  'cali-push':{good:{h:[12,47],s:[18,51],e:[18,59],w:[18,67],p:[38,57],k:[49,61],a:[58,66]},
   cadera_caida:{h:[12,47],s:[18,51],e:[18,59],w:[18,67],p:[38,63],k:[49,64],a:[58,66]},
   cadera_alta:{h:[12,48],s:[18,51],e:[18,59],w:[18,67],p:[38,45],k:[49,56],a:[58,66]},floor:67},
  'cali-pull':{good:{h:[31,6],s:[30,16],e:[23,12],w:[28,4],p:[30,42],k:[30,56],a:[30,70]},
   barbilla:{h:[31,18],s:[30,27],e:[24,17],w:[28,4],p:[30,52],k:[30,64],a:[30,76]},
   balanceo:{h:[31,6],s:[30,16],e:[23,12],w:[28,4],p:[31,42],k:[42,52],a:[51,62]},bar:4},
  'cali-dip':{good:{h:[30,26],s:[30,34],e:[20,38],w:[32,44],p:[31,54],k:[25,64],a:[32,72]},
   rom:{h:[31,18],s:[31,27],e:[27,36],w:[32,44],p:[31,47],k:[25,57],a:[32,65]},dipbar:44},
  'cali-squat':{good:{h:[33,24],s:[31,32],e:[41,40],w:[50,41],p:[21,56],k:[40,60],a:[30,74]},
   pecho:{h:[47,36],s:[42,42],e:[50,50],w:[57,54],p:[21,56],k:[40,60],a:[30,74]},
   valgo:'front',floor:74},
  dj:{good:{h:[27,14],s:[26,24],e:[29,34],w:[40,40],p:[26,46],k:[27,60],a:[26,74]},
   cuello:{h:[36,19],s:[28,26],e:[31,35],w:[40,40],p:[26,46],k:[27,60],a:[26,74]},
   encorvado:{h:[41,23],s:[35,29],e:[36,37],w:[42,40],p:[26,46],k:[28,60],a:[26,74]},table:40,floor:74}
 };
 const FRONT={good:{h:[30,10],sl:[21,20],sr:[39,20],pl:[25,42],pr:[35,42],kl:[24,58],kr:[36,58],al:[24,74],ar:[36,74]},
  valgo:{h:[30,10],sl:[21,20],sr:[39,20],pl:[25,42],pr:[35,42],kl:[28.5,58],kr:[31.5,58],al:[24,74],ar:[36,74]},
  valgoL:{h:[30,10],sl:[21,20],sr:[39,20],pl:[25,42],pr:[35,42],kl:[24,58],kr:[31,58],al:[24,74],ar:[36,74]}};
 F['knee-squat']={front:true};F['knee-step']={front:true};F['knee-lunge']={front:true};
 const line=(a,b)=>a&&b?`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`:'';
 function stick(id,key){
  const f=F[id];if(!f)return '';
  let inner='',props='';
  const front=f.front||(f[key]==='front');
  if(front){
   const p=FRONT[key==='good'?'good':(FRONT[key]?key:'valgo')];
   inner=line(p.sl,p.sr)+line(p.sl,p.pl)+line(p.sr,p.pr)+line(p.pl,p.pr)+line(p.pl,p.kl)+line(p.kl,p.al)+line(p.pr,p.kr)+line(p.kr,p.ar)+line(p.sl,[18,40])+line(p.sr,[42,40])+`<circle cx="${p.h[0]}" cy="${p.h[1]}" r="5"/>`;
   props=`<line class="pr" x1="10" y1="75" x2="50" y2="75"/>`;
  }else{
   const p=f[key];if(!p||typeof p!=='object')return '';
   inner=line(p.w,p.e)+line(p.e,p.s)+line(p.s,p.p)+line(p.p,p.k)+line(p.k,p.a)+`<circle cx="${p.h[0]}" cy="${p.h[1]}" r="4.5"/>`;
   if(f.floor)props+=`<line class="pr" x1="4" y1="${f.floor+1.5}" x2="60" y2="${f.floor+1.5}"/>`;
   if(f.bar!=null)props+=`<line class="pr" x1="12" y1="${f.bar}" x2="48" y2="${f.bar}"/>`;
   if(f.dipbar!=null)props+=`<line class="pr" x1="26" y1="${f.dipbar+1}" x2="46" y2="${f.dipbar+1}"/><line class="pr" x1="42" y1="${f.dipbar+1}" x2="42" y2="78"/>`;
   if(f.table!=null)props+=`<rect class="tb" x="36" y="${f.table}" width="22" height="3"/><line class="pr" x1="54" y1="${f.table+3}" x2="54" y2="${f.floor}"/>`;
  }
  return `<svg viewBox="0 0 60 80" aria-hidden="true">${props}<g class="fig ${key==='good'?'ok':'bad'}">${inner}</g></svg>`;
 }
 // ---------- ficha ----------
 const LV=['Rehabilitación','Principiante','Intermedio','Avanzado'];
 const ISS=k=>Object.values(CTModes).find(m=>m&&m.ISS&&m.ISS[k])?.ISS[k];
 function card(id){
  const e=L[id];
  if(!e)return `<p class="lnote">Ficha de técnica no disponible para este modo. Mira «Cómo grabar».</p>`;
  const dots=[0,1,2,3].map(i=>`<i class="${e.lvl.includes(i)?'on':''}" title="${LV[i]}"></i>`).join('');
  const errs=e.errs.map(([k,t])=>{const iss=k==='good'?null:ISS(k==='valgoL'?'valgoI':k);
   return `<figure class="lerr ${k==='good'?'ok':'bad'}">${stick(id,k)}<figcaption><b>${k==='good'?'✓ ':'✗ '}${t}</b>${iss?`<span>${iss.c}</span>`:''}</figcaption></figure>`}).join('');
  const ladder=e.reg.length||e.prog.length?`<h4>Progresiones y regresiones</h4><ol class="ladder">${e.reg.map(x=>`<li class="reg"><span>Más fácil</span>${x}</li>`).join('')}<li class="cur"><span>Este ejercicio</span>${CTGuide.summary(id).t||''}</li>${e.prog.map(x=>`<li class="prog"><span>Más difícil</span>${x}</li>`).join('')}</ol>`:'';
  const comp=e.comp?`<h4>Ejercicios compensatorios</h4><ul>${e.comp.map(x=>`<li>${x}</li>`).join('')}</ul>`:'';
  return `<div class="lcard">
   <div class="lhead"><div><p class="lvl"><span class="dots">${dots}</span>${e.lvlTxt}</p></div>${(()=>{const on=!!window.CT.favs?.has(id);return `<button class="favBtn" data-fav="${id}" aria-pressed="${on}" aria-label="Favorito">${on?'★':'☆'}<span> Favorito</span></button>`})()}</div>
   ${e.physio?`<p class="lphys">Tu fisio o médico decide los ejercicios, la profundidad y la progresión. Esta ficha solo resume la técnica.</p>`:''}
   <h4>Músculos implicados</h4>
   <div class="lmus">${muscleMap(e)}<ul class="mleg"><li><i class="m1"></i><b>Principales:</b> ${e.main.map(k=>MUS[k]).join(', ')}</li><li><i class="m2"></i><b>Secundarios:</b> ${e.sec.map(k=>MUS[k]).join(', ')}</li></ul></div>
   <h4>Claves de técnica</h4><ul class="keys">${e.keys.map(x=>`<li>${x}</li>`).join('')}</ul>
   <h4>Errores frecuentes</h4><div class="lerrs">${errs}</div>
   ${ladder}${comp}
  </div>`;
 }
 // ---------- integración con la guía ----------
 let view='tec';try{view=localStorage.getItem('coach.lib.view')||'tec'}catch{}
 const body_=$('#gBody');
 function current(){return $('#gNav select')?.value||$('#gNav [aria-current=true]')?.dataset.g||'hand'}
 function decorate(){
  if(body_.querySelector('.libSw'))return;
  const id=current();
  if(!L[id]){body_.querySelectorAll('[hidden].libHidden').forEach(n=>n.hidden=false);return}
  const sw=document.createElement('div');sw.className='libSw';sw.setAttribute('role','group');sw.setAttribute('aria-label','Vista de la ficha');
  sw.innerHTML=`<button data-v="tec" aria-pressed="${view==='tec'}">Técnica</button><button data-v="rec" aria-pressed="${view==='rec'}">Cómo grabar</button>`;
  const lib=document.createElement('div');lib.className='libView';lib.innerHTML=card(id);
  const rest=[...body_.children];
  body_.prepend(sw);sw.after(lib);
  const show=()=>{lib.hidden=view!=='tec';rest.forEach(n=>{if(!n.classList.contains('exerciseTitle'))n.hidden=view==='tec'});sw.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===view))};
  sw.onclick=ev=>{const b=ev.target.closest('button[data-v]');if(!b)return;view=b.dataset.v;try{localStorage.setItem('coach.lib.view',view)}catch{}show()};
  show();
 }
 new MutationObserver(()=>{if(!body_.querySelector('.libSw')&&body_.children.length)decorate()}).observe(body_,{childList:true});
 // la cabecera abre la biblioteca; «Cómo grabar» desde otras partes abre la vista de grabación
 $('#gTitle').textContent='Biblioteca';
 const gOpen=$('#gOpen');if(gOpen&&gOpen.lastChild)gOpen.lastChild.textContent='Biblioteca';
 const openG=CTGuide.open;
 CTGuide.openRecord=id=>{view='rec';openG(id)};
 CT.library={card,data:L};
})();
