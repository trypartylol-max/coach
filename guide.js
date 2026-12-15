// Coach de técnica: guía "Cómo grabar" por ejercicio
(function(){
const $=s=>document.querySelector(s);
// cam: posición de la cámara en el dibujo; fig: figura
const G=[
 {f:'Handstand',id:'hand',t:'Handstand',m:'hand',view:'De lado (o de frente)',fig:'hand',
  s:'De lado, cámara fija a la altura de la cadera, a 3–4 m.',
  how:['Cámara perpendicular a ti, a la altura de la cadera.','A 3–4 m: que entren manos, cabeza y pies con margen arriba.','Horizontal si puedes; en vertical, deja aire por encima de los pies.','Graba desde que te colocas hasta que bajas: la entrada también cuenta.'],
  alt:'De frente: cámara centrada delante de tus manos, a la altura de la cadera. Sirve para ver inclinación lateral y piernas abiertas.',
  mide:'De lado: banana lumbar, apertura de hombros, cadera, rodillas y si te pasas o te quedas corto. De frente: inclinación lateral, piernas, rodillas y codos.',
  evita:['Grabar desde el suelo mirando hacia arriba.','Cámara en diagonal (ni de lado ni de frente).','Que los pies se salgan del encuadre arriba.']},
 {f:'Calistenia',id:'cali-push',t:'Flexiones',m:'cali',sub:'push',view:'De lado',fig:'push',
  s:'De lado, cámara baja (20–40 cm del suelo), a 2–3 m.',
  how:['Cámara de lado, perpendicular a tu cuerpo.','Baja: apoyada en el suelo o en algo bajo (20–40 cm).','A 2–3 m: manos, cabeza y pies dentro en todo momento.','Empieza a grabar en plancha y termina en plancha.'],
  alt:'De frente no sirve para el rango ni la línea del cuerpo.',
  mide:'Repeticiones, rango (codo a ~90° o menos), tempo de bajada y subida, cadera caída o alta.',
  evita:['Cámara desde arriba o a la altura de los ojos de pie.','Que se corten los pies.','Ropa muy holgada en la cadera.']},
 {f:'Calistenia',id:'cali-pull',t:'Dominadas',m:'cali',sub:'pull',view:'De frente o de lado',fig:'pull',
  s:'De frente o de lado, cámara a la altura del pecho colgado, a 3–4 m.',
  how:['Que se vean la barra, las manos y los pies en todo el recorrido.','Cámara a la altura de tu pecho cuando cuelgas (≈1,5 m).','A 3–4 m para que entre todo el cuerpo.','Empieza colgado con brazos estirados.'],
  alt:'De lado ves mejor el balanceo y si la barbilla pasa la barra; de frente, la simetría entre brazos.',
  mide:'Repeticiones, si la barbilla pasa la barra, extensión completa abajo, balanceo y tempo.',
  evita:['Cámara pegada al suelo mirando hacia arriba.','Que la barra quede fuera del encuadre.','Contraluz fuerte (cielo detrás).']},
 {f:'Calistenia',id:'cali-dip',t:'Fondos',m:'cali',sub:'dip',view:'De lado',fig:'dip',
  s:'De lado, cámara a la altura de la cadera en apoyo, a 2–3 m.',
  how:['Cámara de lado, perpendicular a las barras.','A la altura de tu cadera cuando estás arriba (≈1 m).','Que el codo se vea durante toda la bajada.','Hombros, codos, manos y pies dentro.'],
  alt:'De frente no se ve bien el ángulo del codo.',
  mide:'Repeticiones, profundidad (codo a ~90°), extensión arriba y tempo.',
  evita:['Que una barra tape el brazo más cercano.','Cámara demasiado alta.','Grabar en diagonal.']},
 {f:'Calistenia',id:'cali-squat',t:'Sentadillas',m:'cali',sub:'squat',view:'De lado (o de frente)',fig:'squat',
  s:'De lado para profundidad; de frente para rodillas. Cámara a la altura de la cadera, a 3 m.',
  how:['De lado: perpendicular a ti, a la altura de la cadera.','A unos 3 m: de la cabeza a los pies, con el suelo visible.','Pies, rodillas y cadera siempre visibles.','Pantalón corto o ajustado ayuda.'],
  alt:'De frente: cámara centrada a la altura de la rodilla para ver si las rodillas se van hacia dentro.',
  mide:'De lado: repeticiones, profundidad (cadera a la altura de la rodilla), torso y tempo. De frente: rodillas hacia dentro.',
  evita:['Cámara desde arriba.','Que se corten los pies.','Mezclar los dos ángulos en el mismo video.']},
 {f:'Rodilla',id:'knee-squat',t:'Sentadilla (rodilla)',m:'knee',sub:'squat',view:'De frente (y otro de lado)',fig:'kneefront',
  s:'De frente a la altura de la rodilla para el valgo; otro video de lado para la flexión.',
  how:['De frente: cámara centrada, a la altura de la rodilla, a 2–3 m.','Que se vean caderas, rodillas y pies.','Pantalón corto o ajustado.','Para medir la flexión y tu límite, graba otro video de lado.'],
  alt:'De lado: cámara perpendicular a la altura de la rodilla. Mide cuánto doblas y avisa si pasas el límite de tu fisio.',
  mide:'De frente: rodilla hacia dentro en cada pierna y asimetría. De lado: flexión máxima y tu límite.',
  evita:['Pantalón ancho que tape la rodilla.','Cámara alta mirando hacia abajo.','Que se corten los pies.']},
 {f:'Rodilla',id:'knee-lunge',t:'Zancada',m:'knee',sub:'lunge',view:'De frente',fig:'kneefront',
  s:'De frente a la altura de la rodilla, centrada en la pierna delantera.',
  how:['Cámara delante de ti, a la altura de la rodilla.','Centrada en la pierna que va delante.','A 2–3 m: las dos piernas enteras dentro.','Graba una pierna y luego la otra (dos videos o seguido).'],
  alt:'De lado sirve para ver cuánto bajas y tu límite de flexión.',
  mide:'Rodilla delantera hacia dentro, flexión máxima y tempo.',
  evita:['Dar pasos fuera del encuadre.','Cámara de lado si lo que quieres ver es el valgo.']},
 {f:'Rodilla',id:'knee-step',t:'Subida a escalón',m:'knee',sub:'step',view:'De frente',fig:'kneefront',
  s:'De frente a la altura de la rodilla, con el escalón visible.',
  how:['Cámara delante, a la altura de la rodilla.','Que se vean el escalón y los dos pies.','A 2–3 m.','Sube y baja despacio.'],
  alt:'De lado ves cuánto se dobla la rodilla al subir.',
  mide:'Rodilla hacia dentro al subir y bajar, flexión y tempo.',
  evita:['Escalón fuera del encuadre.','Contraluz.']},
 {f:'Rodilla',id:'knee-other',t:'Otro ejercicio',m:'knee',sub:'other',view:'De frente o de lado',fig:'kneefront',
  s:'De frente para el valgo, de lado para la flexión, a la altura de la rodilla.',
  how:['Elige el ángulo según lo que quieras vigilar.','Cámara a la altura de la rodilla, a 2–3 m.','Caderas, rodillas y pies siempre visibles.'],
  alt:'',mide:'Valgo (de frente), flexión y límite (de lado), repeticiones y tempo.',evita:['Mezclar ángulos en el mismo video.']},
 {f:'Postura DJ',id:'dj',t:'Sesión pinchando',m:'dj',view:'De lado',fig:'dj',
  s:'De lado de la cabina, a 2–3 m, viendo cabeza, hombros, brazos y cadera.',
  how:['Móvil en trípode a un lado de la mesa, a 2–3 m.','A la altura del pecho, que se vean cabeza, hombros, brazos y cadera.','Conéctalo al cargador: la grabación puede ser larga.','Cámara fija toda la sesión.'],
  alt:'De frente (detrás de los decks, apuntando a ti): mide hombros subidos y codos, no el cuello adelantado.',
  mide:'Cuello adelantado, espalda encorvada, hombros subidos, codos cerrados, % del tiempo con buena postura y racha más larga.',
  evita:['Que la pantalla o los decks te tapen.','Luces de colores muy oscuras (la detección falla).','Mover el móvil durante la sesión.']},
 {f:'Workflow',id:'flow-audio',t:'Audio del set',m:'flow',tab:'audio',view:'Grabación del master',fig:'audio',
  s:'Graba el master del set en Rekordbox (REC) y sube el MP3 o WAV.',
  how:['En Rekordbox, activa la grabación (REC) antes de empezar: graba la salida del master.','Si usas una controladora con salida de grabación, también vale grabar desde ahí.','Exporta en WAV o MP3 de buena calidad (320 kbps).','Sube el set entero, hasta 3 horas.'],
  alt:'Un video del set también sirve: se analiza solo el audio.',
  mide:'Saltos de volumen, saturación, huecos de silencio y cambios bruscos de BPM, con su minuto, y un gráfico del nivel de graves para revisar tus mezclas.',
  evita:['Grabar con el micrófono del móvil (mete ruido del sitio).','Audio con el limitador del master al rojo todo el set.','Cortar el set en trozos con huecos.']},
 {f:'Workflow',id:'flow-screen',t:'Grabación de pantalla',m:'flow',tab:'screen',view:'Pantalla completa',fig:'screen',
  s:'Graba la pantalla con Cmd+Shift+5 mientras trabajas en Ableton o Rekordbox.',
  how:['En el Mac pulsa Cmd+Shift+5 y elige "Grabar toda la pantalla".','En Opciones, activa "Mostrar clics del ratón".','Pon el programa a pantalla completa y cierra lo demás.','Graba un bloque normal de trabajo: 10–30 min es suficiente.'],
  alt:'OBS también sirve. Si grabas más de una pantalla, sube solo la del programa.',
  mide:'Dónde se te va el tiempo, tareas repetitivas, atajos y funciones que te ahorran pasos, y hábitos a cambiar.',
  evita:['Notificaciones o datos privados en pantalla: revisa las capturas antes de compartirlas.','Grabar en resolución muy baja.','Videos de horas: con media hora basta.']}
];
function fig(kind){
  const F={
    screen:`<rect x="14" y="18" width="84" height="56" rx="4" fill="#10223a" stroke="#4fb3e8" stroke-width="2"/><rect x="22" y="28" width="30" height="8" fill="#ff7a1a"/><rect x="22" y="40" width="68" height="4" fill="#4fb3e8"/><rect x="22" y="48" width="50" height="4" fill="#4fb3e8"/><rect x="22" y="56" width="60" height="4" fill="#4fb3e8"/><path d="M50 74 46 90 66 90 62 74" fill="#8a99ab"/>`,
    audio:`<path d="M8 56 ${Array.from({length:24},(_,i)=>`${12+i*4} ${56-(8+((i*37)%28))} ${14+i*4} ${56+(8+((i*37)%28))}`).join(' ')}" stroke="#4fb3e8" stroke-width="2" fill="none"/><circle cx="94" cy="20" r="7" fill="#e5484d"/>`,
  };
  return `<svg viewBox="0 0 112 112" aria-hidden="true"><rect x="0" y="96" width="112" height="2" fill="#8a99ab"/>${F[kind]||''}</svg>`;
}
const folders=[...new Set(G.map(g=>g.f))];
let cur='hand';
let angle;
function render(){

  const g=G.find(x=>x.id===cur)||G[0];
  const front=angle?angle==='front':g.m==='knee'||g.sub==='pull';
  $('#gNav').innerHTML=matchMedia('(max-width:700px)').matches?
   '<select aria-label="Ejercicio de la guía">'+G.map(x=>`<option value="${x.id}" ${x.id===cur?'selected':''}>${x.f===x.t?x.t:x.f+' · '+x.t}</option>`).join('')+'</select>':folders.map(f=>`<div class="gf"><span class="gfn"><svg viewBox="0 0 20 16" aria-hidden="true"><path d="M1 3h6l2 2h10v10H1z" fill="currentColor" opacity=".85"/></svg>${f}</span>${G.filter(x=>x.f===f).map(x=>`<button data-g="${x.id}" aria-current="${x.id===cur}">${x.t}</button>`).join('')}</div>`).join('');
  $('#gBody').innerHTML=(g.m!=='flow'?`<h3 class="exerciseTitle">${g.t}</h3>${framing(g,front)}`:`<div class="ghead">${fig(g.fig)}<div><p class="gfold">${g.f}</p><h3>${g.t}</h3><p class="gview">Ángulo: <b>${g.view}</b></p><p>${g.s}</p></div></div>`)+`
   ${g.id==='hand'?`<details id="scene"><summary>Explorar en 3D · ${front?'De frente':'De lado'}</summary><canvas id="orbit" width="640" height="380" aria-label="Posición de cámara, campo de visión y vertical"></canvas><label>Arrastra para girar la escena<input id="spin" aria-label="Girar la escena" type="range" min="0" max="360" value="28"></label></details>`:''}
   <button class="main" id="gUse">${g.m==='flow'?'Usar este modo':front?'Usar vista de frente':'Usar vista de lado'}</button>
   <details><summary>Instrucciones y otros ángulos</summary><ol>${g.how.map(x=>`<li>${x}</li>`).join('')}</ol>
   ${g.alt?`<h4>Alternativa</h4><p>${g.alt}</p>`:''}
   </details><details><summary>Qué mide y qué evitar</summary><p>${g.mide}</p>
   <h4>Evita</h4><ul>${g.evita.map(x=>`<li>${x}</li>`).join('')}</ul>
   <p class="gall"><b>Siempre:</b> cámara fija (trípode o apoyada), sin zoom ni filtros, un solo plano sin cortes, buena luz y ropa que contraste con el fondo. Graba a velocidad normal.</p></details>`;
  if(g.id==='hand'&&window.mountOrbit)$('#scene').ontoggle=()=>{if($('#scene')?.open)mountOrbit(front)};
}
function idFor(m,sub){if(m==='flow')return 'flow-'+(window.CTFlow?CTFlow.cur:'audio');if(m==='cali')return 'cali-'+sub;if(m==='knee')return 'knee-'+sub;return m}
function open(id){angle=id==='hand'&&$('#liveAngle')?$('#liveAngle').value:null;cur=G.some(x=>x.id===id)?id:'hand';render();$('#gBody').scrollTop=0;const d=$('#guide');d.hidden=false;document.body.style.overflow='hidden';setTimeout(()=>$('#gClose').focus(),0)}
function close(){$('#guide').hidden=true;document.body.style.overflow='';$('#gOpen').focus()}
$('#gNav').addEventListener('click',e=>{const b=e.target.closest('button[data-g]');if(b){angle=null;cur=b.dataset.g;render();$('#gBody').scrollTop=0}});
$('#gNav').onchange=e=>{cur=e.target.value;angle=null;render();$('#gBody').scrollTop=0};
$('#gBody').addEventListener('click',e=>{if(e.target.dataset.angle){angle=e.target.dataset.angle;render();return}if(e.target.id!=='gUse')return;const g=G.find(x=>x.id===cur);if(g.sub)CT.st.sub[g.m]=g.sub;if(g.m!=='flow')CT.st.viewSel=$('#view').value=angle||(g.m==='knee'||g.sub==='pull'?'front':'side');close();CT.setMode(g.m);if(g.tab&&window.CTFlow)CTFlow.tab(g.tab)});
$('#gClose').onclick=close;
$('#guide').addEventListener('click',e=>{if(e.target.id==='guide')close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#guide').hidden)close()});
$('#gOpen').onclick=()=>open(idFor(CT.st.mode,CT.st.sub[CT.st.mode]));
if(window.location?.hash==='#como-grabar')window.addEventListener('load',()=>open('hand'));
window.CTGuide={open,idFor,summary:id=>(G.find(x=>x.id===id)||{}),fig};
})();
