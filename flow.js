// Coach de técnica: coach de workflow (audio del set + grabación de pantalla con Claude)
(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=t=>{t=Math.max(0,t);const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=Math.floor(t%60);return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s).padStart(2,'0')};
const ui=$('#flowUI');
ui.innerHTML=`
<div class="fltabs" role="tablist">
  <button role="tab" id="tbA" aria-selected="true">Set de DJ (audio)</button>
  <button role="tab" id="tbB" aria-selected="false">Grabación de pantalla</button>
</div>
<section id="flA">
  <div class="bar">
    <label class="btn main">Subir set (audio o video)<input id="flFile" type="file" accept="audio/*,video/*"></label>
    <button id="flSave" hidden>Guardar en historial</button>
    <div class="status" id="flStatus">Sube la grabación de un set (MP3, WAV, M4A o video). Se analiza en tu navegador.</div>
    <div class="prog" id="flProg"><i></i></div>
  </div>
  <div class="figs" id="flFigs"></div>
  <div class="charts" id="flCharts" hidden>
    <div class="ch"><p class="chl">Volumen y nivel de graves (media de 10 s)</p><canvas id="flC1"></canvas></div>
    <div class="ch"><p class="chl">BPM estimado</p><canvas id="flC2"></canvas></div>
    <div class="legend"><span><i style="background:#4fb3e8"></i>Volumen</span><span><i style="background:#ff7a1a"></i>Nivel de graves</span><span><i style="background:#e5484d"></i>Saturación</span><span><i style="background:#f5b301"></i>Salto de volumen</span><span><i style="background:#8a99ab"></i>Hueco</span></div>
    <audio id="flAudio" controls preload="metadata"></audio>
  </div>
  <section class="cues"><h2>Momentos a revisar</h2><ol id="flEv"><li class="empty">Sube un set para empezar.</li></ol>
  <p class="how">Detecta saltos de volumen, saturación, huecos de silencio y cambios bruscos de BPM. Los choques de graves (dos bajos a la vez) todavía no se detectan solos: búscalos en la línea naranja del gráfico, donde los graves suben de golpe en una mezcla. Son indicios: un break de la canción también baja el volumen. Escucha cada momento antes de sacar conclusiones.</p></section>
</section>
<section id="flB" hidden>
  <div class="bar">
    <select id="flApp" aria-label="Programa"><option value="ableton">Ableton Live (producción)</option><option value="rekordbox">Rekordbox (DJ)</option></select>
    <label class="btn main">Subir grabación de pantalla<input id="flVidFile" type="file" accept="video/*"></label>
    <button id="flAsk" disabled>Preparar capturas</button>
    <button id="flSave2" hidden>Guardar en historial</button>
    <div class="status" id="flStatus2">Sube una grabación de pantalla de tu sesión. Puedes elegir qué capturas compartir.</div>
  </div>
  <div class="scr"><video id="flVid" controls playsinline muted></video><div id="flRes"><p class="demo-note">Aquí verás las capturas con sus tiempos.</p></div></div>
  <p class="how">Las capturas quedan en tu dispositivo. Adjunta las que quieras en Claude para pedir una revisión.</p>
</section>`;

// ---------- pestañas ----------
let cur='audio';
function tab(t){cur=t;$('#tbA').setAttribute('aria-selected',t==='audio');$('#tbB').setAttribute('aria-selected',t==='screen');$('#flA').hidden=t!=='audio';$('#flB').hidden=t!=='screen';if(window.CT&&CT.renderPrep)CT.renderPrep();if(t==='audio')drawCharts()}
$('#tbA').onclick=()=>tab('audio');$('#tbB').onclick=()=>tab('screen');

// ---------- audio del set ----------
const COL={sat:'#e5484d',salto:'#f5b301',hueco:'#8a99ab',bpm:'#1fbf8f'};
const EV={
  sat:{t:'Saturación',c:'El master o el gain van demasiado altos: baja el gain del canal o el master hasta que no se encienda el rojo.'},
  salto:{t:'Salto de volumen',c:'Cambio fuerte de nivel. Si coincide con una mezcla, iguala el gain/trim de la canción entrante. Si es un break de la canción, ignóralo.'},
    hueco:{t:'Hueco / silencio',c:'Se queda en silencio o casi. Revisa si se te acabó una canción o si cortaste demasiado pronto.'},
  bpm:{t:'Cambio brusco de BPM',c:'El tempo salta de golpe. Si no era intencionado, sube o baja el tempo poco a poco antes de la mezcla.'}
};
let A=null; // resultado
async function decode(buf){
  for(const sr of [4000,8000,22050]){
    try{const ctx=new OfflineAudioContext(1,sr,sr);return await ctx.decodeAudioData(buf.slice(0))}catch(e){}
  }
  throw new Error('decode');
}
const durOf=file=>new Promise(r=>{const a=document.createElement(file.type.startsWith('video')?'video':'audio');a.preload='metadata';a.onloadedmetadata=()=>{r(a.duration);URL.revokeObjectURL(a.src)};a.onerror=()=>r(NaN);a.src=URL.createObjectURL(file)});
$('#flFile').addEventListener('change',async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  const st=m=>$('#flStatus').textContent=m;
  const prog=$('#flProg');prog.style.display='block';prog.firstElementChild.style.width='15%';
  try{
    const d=await durOf(file);
    if(d>3*3600+60){st('El set dura más de 3 horas: córtalo en partes de 3 h como máximo.');prog.style.display='none';return}
    st('Leyendo el audio…');
    const buf=await file.arrayBuffer();prog.firstElementChild.style.width='35%';
    st('Decodificando… (en sets largos puede tardar un poco)');
    const ab=await decode(buf);prog.firstElementChild.style.width='70%';
    st('Analizando volumen, graves y tempo…');
    await new Promise(r=>setTimeout(r,30));
    A=analyzeAudio(ab);A.name=file.name;
    const au=$('#flAudio');if(au.src)URL.revokeObjectURL(au.src);au.src=URL.createObjectURL(file);
    prog.style.display='none';
    st(`Listo: ${fmt(A.dur)} analizados. Toca un momento o el gráfico para escucharlo.`);
    renderAudio();
  }catch(err){prog.style.display='none';st('No pude leer ese archivo de audio en este navegador. Prueba con MP3 o WAV en Chrome.')}
});

function analyzeAudio(ab){
  const sr=ab.sampleRate,n=ab.length,ch=ab.numberOfChannels,x=new Float32Array(n);
  let clipN=new Float32Array(0);
  const W=Math.round(sr*.5),nw=Math.floor(n/W);
  const clip=new Uint16Array(nw);
  for(let c=0;c<ch;c++){const d=ab.getChannelData(c);for(let i=0;i<n;i++){x[i]+=d[i]/ch;if(d[i]>.985||d[i]<-.985){const w=Math.floor(i/W);if(w<nw)clip[w]++}}}
  // pasa-bajos ~150 Hz (dos polos simples)
  const a=Math.exp(-2*Math.PI*150/sr),lo=new Float32Array(n);let y1=0,y2=0;
  for(let i=0;i<n;i++){y1=(1-a)*x[i]+a*y1;y2=(1-a)*y1+a*y2;lo[i]=y2}
  const pw=new Float32Array(nw),pl=new Float32Array(nw);
  for(let w=0;w<nw;w++){let s=0,l=0;for(let i=w*W;i<(w+1)*W;i++){s+=x[i]*x[i];l+=lo[i]*lo[i]}pw[w]=s/W;pl[w]=l/W}
  const dB=p=>10*Math.log10(p+1e-12);
  const db=Array.from(pw,dB);
  const avg=(arr,i0,i1)=>{let s=0,k=0;for(let i=Math.max(0,i0);i<Math.min(arr.length,i1);i++){s+=arr[i];k++}return k?s/k:0};
  const L10=db.map((_,i)=>dB(avg(pw,i-10,i+10)));
  const ev=[];const edge=20; // ignora los primeros/últimos 10 s
  // huecos
  for(let i=edge;i<nw-edge;){if(db[i]<-45){let j=i;while(j<nw&&db[j]<-45)j++;if(j-i>=2)ev.push({k:'hueco',a:i*.5,b:j*.5});i=j}else i++}
  // saturación
  for(let i=0;i<nw;){if(clip[i]>2){let j=i;while(j<nw&&clip[j]>2)j++;ev.push({k:'sat',a:i*.5,b:j*.5});i=j}else i++}
  // saltos de volumen: medias de 20 s antes/después
  const cand=[];
  for(let i=40;i<nw-40;i+=2){const b=dB(avg(pw,i-40,i)),f=dB(avg(pw,i,i+40));if(b>-35&&f>-35&&Math.abs(f-b)>5)cand.push({i,d:f-b})}
  cand.sort((p,q)=>Math.abs(q.d)-Math.abs(p.d));const taken=[];
  cand.forEach(c=>{if(taken.every(t=>Math.abs(t-c.i)>60)){taken.push(c.i);ev.push({k:'salto',a:c.i*.5,b:c.i*.5+1,d:c.d})}});
  // nivel de graves (para ver en el gráfico; no se marca como evento)
  const lowS=Array.from(pl,(_,i)=>dB(avg(pl,i-10,i+10)));
  const srt=lowS.filter((_,i)=>db[i]>-35).sort((p,q)=>p-q),med=srt.length?srt[srt.length>>1]:0,ratio=lowS;
  // BPM: envolvente de graves cada 10 ms, autocorrelación en ventanas de 20 s
  const hop=Math.max(1,Math.round(sr*.01)),nh=Math.floor(n/hop),env=new Float32Array(nh);
  for(let k=0;k<nh;k++){let s=0;for(let i=k*hop;i<(k+1)*hop;i++)s+=lo[i]*lo[i];env[k]=Math.log(1+1e4*s/hop)}
  const on=new Float32Array(nh);for(let k=1;k<nh;k++)on[k]=Math.max(0,env[k]-env[k-1]);
  const bpm=[];const seg=2000,stp=1000,lagMin=34,lagMax=71; // 85–176 BPM
  for(let s0=0;s0+seg<=nh;s0+=stp){
    let mean=0;for(let k=s0;k<s0+seg;k++)mean+=on[k];mean/=seg;
    let e0=0;for(let k=s0;k<s0+seg;k++)e0+=(on[k]-mean)**2;
    if(e0<1e-6){bpm.push({t:(s0+seg/2)*.01,v:null});continue}
    const ac=[];for(let L=lagMin-1;L<=lagMax+1;L++){let s=0;for(let k=s0;k<s0+seg-L;k++)s+=(on[k]-mean)*(on[k+L]-mean);ac.push(s/e0)}
    let bi=1;for(let q=1;q<ac.length-1;q++)if(ac[q]>ac[bi])bi=q;
    const y0=ac[bi-1],y1_=ac[bi],y2_=ac[bi+1],off=(y0-y2_)/(2*(y0-2*y1_+y2_)||1);
    const L=lagMin-1+bi+(isFinite(off)?Math.max(-.5,Math.min(.5,off)):0);
    bpm.push({t:(s0+seg/2)*.01,v:ac[bi]>.08?6000/L:null,c:ac[bi]});
  }
  // mediana móvil de 3 para suavizar
  const bs=bpm.map((b,i)=>{const w=[bpm[i-1],b,bpm[i+1]].filter(z=>z&&z.v).map(z=>z.v).sort((p,q)=>p-q);return {t:b.t,v:b.v&&w.length?w[w.length>>1]:null}});
  for(let i=1;i<bs.length;i++){const p=bs[i-1].v,q=bs[i].v;if(p&&q){const r=q/p;if(Math.abs(q-p)>3.5&&Math.abs(r-2)>.06&&Math.abs(r-.5)>.03&&!ev.some(e=>e.k==='bpm'&&Math.abs(e.a-bs[i].t)<40))ev.push({k:'bpm',a:bs[i].t-5,b:bs[i].t+5,from:p,to:q})}}
  ev.sort((p,q)=>p.a-q.a);
  const mg=[];ev.forEach(e=>{const l=[...mg].reverse().find(z=>z.k===e.k);if(l&&(e.k==='sat'||e.k==='hueco')&&e.a-l.b<=6)l.b=Math.max(l.b,e.b);else mg.push(e)});
  return {dur:n/sr,db,L10,ratio,med,clip,bpm:bs,ev:mg};
}

function figsAudio(){
  const c=k=>A.ev.filter(e=>e.k===k);
  const vals=A.bpm.map(b=>b.v).filter(Boolean).sort((p,q)=>p-q),q=p=>vals.length?Math.round(vals[Math.floor(p*(vals.length-1))]):null;
  const satS=c('sat').reduce((s,e)=>s+(e.b-e.a),0);
  return [
    {k:'dur',l:'Duración del set',v:fmt(A.dur),n:A.dur},
    {k:'bpm',l:'Rango de BPM (aprox.)',v:vals.length?`${q(.05)}–${q(.95)}`:'—',n:q(.5)},
    {k:'salto',l:'Saltos de volumen',v:String(c('salto').length),n:c('salto').length},
    {k:'hueco',l:'Huecos de silencio',v:String(c('hueco').length),n:c('hueco').length},
    {k:'sat',l:'Tiempo con saturación',v:satS?Math.round(satS)+' s':'0 s',n:satS}
  ];
}
function renderAudio(){
  const f=figsAudio();
  $('#flFigs').innerHTML=f.map((x,i)=>`<div class="fig${(x.k==='hueco'||x.k==='sat'||x.k==='salto')&&x.n?' hi':''}"><b>${esc(x.v)}</b><span>${esc(x.l)}</span></div>`).join('');
  $('#flCharts').hidden=false;
  $('#flEv').innerHTML=A.ev.length?A.ev.map((e,i)=>`<li><button data-t="${e.a}"><time style="color:${COL[e.k]}">${fmt(e.a)}</time><strong>${EV[e.k].t}${e.k==='salto'?` (${e.d>0?'+':''}${e.d.toFixed(1)} dB)`:e.k==='bpm'?` (${e.from.toFixed(1)} → ${e.to.toFixed(1)})`:e.b-e.a>2?` · ${Math.round(e.b-e.a)} s`:''}</strong><em>${EV[e.k].c}</em></button></li>`).join(''):'<li class="empty">No encontré momentos raros: volumen estable, sin saturación ni huecos.</li>';
  $('#flSave').hidden=!(window.CT&&CT.db);$('#flSave').textContent='Guardar en historial';
  drawCharts();
}
$('#flEv').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(!b)return;const au=$('#flAudio');au.currentTime=Math.max(0,+b.dataset.t-3);au.play().catch(()=>{})});
function drawCharts(){
  if(!A)return;
  const dur=A.dur;
  [['#flC1',160],['#flC2',110]].forEach(([id,h])=>{const c=$(id),r=c.getBoundingClientRect(),d=devicePixelRatio||1;c.width=Math.max(1,r.width*d);c.height=h*d});
  const c1=$('#flC1'),g=c1.getContext('2d'),d=devicePixelRatio||1,W=c1.width,H=c1.height,pad=6*d;
  g.clearRect(0,0,W,H);
  const X=t=>t/dur*W;
  A.ev.forEach(e=>{g.fillStyle=COL[e.k]+'55';g.fillRect(X(e.a),0,Math.max(2*d,X(e.b)-X(e.a)),H)});
  const line=(arr,lo,hi,col)=>{g.strokeStyle=col;g.lineWidth=1.6*d;g.beginPath();const st=Math.max(1,Math.floor(arr.length/W));for(let i=0;i<arr.length;i+=st){const v=Math.max(lo,Math.min(hi,arr[i])),xx=i/arr.length*W,yy=H-pad-(v-lo)/(hi-lo)*(H-2*pad);i?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.stroke()};
  line(A.L10,-45,0,'#4fb3e8');line(A.ratio,A.med-12,A.med+12,'#ff7a1a');
  g.fillStyle='#8a99ab';g.font=`${11*d}px Inter,sans-serif`;g.fillText('0 dB',4*d,12*d);g.fillText('−45 dB',4*d,H-4*d);
  const c2=$('#flC2'),g2=c2.getContext('2d'),W2=c2.width,H2=c2.height;
  g2.clearRect(0,0,W2,H2);
  const vals=A.bpm.map(b=>b.v).filter(Boolean);
  if(vals.length){const lo=Math.floor(Math.min(...vals)-3),hi=Math.ceil(Math.max(...vals)+3);
    A.ev.filter(e=>e.k==='bpm').forEach(e=>{g2.fillStyle=COL.bpm+'55';g2.fillRect(X(e.a),0,X(e.b)-X(e.a),H2)});
    g2.fillStyle='#1fbf8f';A.bpm.forEach(b=>{if(!b.v)return;g2.beginPath();g2.arc(b.t/dur*W2,H2-pad-(b.v-lo)/(hi-lo||1)*(H2-2*pad),2.5*d,0,7);g2.fill()});
    g2.fillStyle='#8a99ab';g2.font=`${11*d}px Inter,sans-serif`;g2.fillText(hi+' BPM',4*d,12*d);g2.fillText(lo+' BPM',4*d,H2-4*d)}
  else{g2.fillStyle='#8a99ab';g2.font=`${13*d}px Inter,sans-serif`;g2.fillText('No pude estimar el tempo',10*d,H2/2)}
  const au=$('#flAudio');if(au.duration){const px=au.currentTime/dur;[g,g2].forEach((gg,k)=>{const w=k?W2:W,h=k?H2:H;gg.fillStyle='#10223a';gg.fillRect(px*w-d,0,2*d,h)})}
}
['#flC1','#flC2'].forEach(id=>$(id).addEventListener('click',e=>{if(!A)return;const r=e.currentTarget.getBoundingClientRect();const au=$('#flAudio');au.currentTime=(e.clientX-r.left)/r.width*A.dur;au.play().catch(()=>{})}));
$('#flAudio').addEventListener('timeupdate',drawCharts);
const chObs=new ResizeObserver(()=>drawCharts());chObs.observe(ui);
$('#flSave').onclick=async()=>{
  if(!A||!CT.db)return;const cnt={};A.ev.forEach(e=>cnt[EV[e.k].t]=(cnt[EV[e.k].t]||0)+1);
  const top=Object.entries(cnt).sort((p,q)=>q[1]-p[1])[0];
  let tl='';for(let k=0;k<300;k++){const t=(k+.5)/300*A.dur,i=Math.floor(t*2);tl+=A.ev.some(e=>t>=e.a-1&&t<=e.b+1)?'2':(A.db[i]<-45?'0':'1')}
  try{await CT.saveSession({mode:'flow',modeName:'Workflow',sub:'Set de DJ',view:'',name:(A.name||'set').slice(0,120),dur:+A.dur.toFixed(1),figs:figsAudio().map(f=>({k:f.k,l:f.l,v:f.v,n:f.n==null?null:+(+f.n).toFixed(2)})),main:top?top[0]:'Ninguno',counts:cnt,tl});$('#flSave').textContent='✓ Guardado en historial'}catch(e){$('#flStatus').textContent='No pude guardar la sesión.'}
};

// ---------- grabación de pantalla + Claude ----------
let sample=true,imgOk=true,R=null;
const st2=m=>$('#flStatus2').textContent=m;
const fv=$('#flVid');
$('#flVidFile').addEventListener('change',async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  if(fv.src)URL.revokeObjectURL(fv.src);fv.src=URL.createObjectURL(file);fv.dataset.name=file.name;
  await new Promise(r=>fv.addEventListener('loadedmetadata',r,{once:true}));
  R=null;$('#flRes').innerHTML='<p class="demo-note">Video listo. Pulsa “Preparar capturas”.</p>';$('#flSave2').hidden=true;
  $('#flAsk').disabled=!sample||!imgOk;
  st2(sample&&imgOk?`Video de ${fmt(fv.duration)} listo.`:'La revisión con Claude no está disponible en esta vista.');
});
async function grab(t,cv){fv.currentTime=t;await new Promise(r=>fv.addEventListener('seeked',r,{once:true}));const w=Math.min(1280,fv.videoWidth),h=Math.round(w*fv.videoHeight/fv.videoWidth);cv.width=w;cv.height=h;cv.getContext('2d').drawImage(fv,0,0,w,h);return await new Promise(r=>cv.toBlob(r,'image/jpeg',.75))}
$('#flAsk').onclick=async()=>{
  if(!sample||!fv.duration)return;
  const app=$('#flApp').value,appN=app==='ableton'?'Ableton Live':'Rekordbox';
  const dur=fv.duration,N=Math.max(6,Math.min(12,Math.round(dur/30))),times=Array.from({length:N},(_,i)=>(i+.5)*dur/N);
  $('#flAsk').disabled=true;st2('Sacando capturas…');
  try{
    const cv=document.createElement('canvas'),imgs=[];
    for(const t of times)imgs.push(await grab(t,cv));
    
    const ctx=app==='ableton'?'producción musical: arreglo, mezcla, sonido, organización de pistas, navegador, plugins':'DJ: preparación de playlists, hot cues, beatgrid, mezcla con EQ y efectos, organización de la colección';
    const prompt=`Eres un coach experto en flujo de trabajo de ${appN} (${ctx}). Te paso ${N} capturas, en orden, de una grabación de pantalla de una sesión de trabajo. Capturas: ${times.map((t,i)=>`${i+1}) minuto ${fmt(t)}`).join(', ')}.
Analiza cómo trabaja la persona: en qué partes del programa pasa el tiempo, tareas repetitivas o lentas, pasos que podría hacer con atajos de teclado, plantillas, racks, macros, hot cues u otras funciones, y hábitos que le hacen perder tiempo. Sé concreto y práctico, en español, tono directo y cercano. Usa atajos de macOS (Cmd, Opt). Si una captura no se entiende, no inventes: ignórala.
Dame un resumen, momentos concretos, atajos y hábitos a cambiar.`;
    const box=$('#flRes');box.replaceChildren();
    const copy=document.createElement('button');copy.textContent='Copiar instrucciones para Claude';
    const field=document.createElement('textarea');field.value=prompt;field.style.width='100%';field.rows=4;
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(prompt);copy.textContent='Copiado'}catch{field.focus();field.select();document.execCommand('copy')}};
    box.append(copy,field);
    imgs.forEach((blob,i)=>{
      const a=document.createElement('a'),im=new Image();a.download='coach-'+String(i+1).padStart(2,'0')+'.jpg';a.href=im.src=URL.createObjectURL(blob);
      im.style.width='100%';a.append(im,'Descargar '+fmt(times[i]));box.append(a);
    });st2('Copia las instrucciones y adjunta las capturas en Claude. Revisa antes si contienen datos privados.');
  }catch(err){st2('No pude extraer las capturas. Prueba un video más corto.')}
  $('#flAsk').disabled=false;
};
const txt=v=>typeof v==='string'?v:'';
function renderScreen(){
  const o=R.out||{},mom=Array.isArray(o.momentos)?o.momentos.slice(0,8):[],at=Array.isArray(o.atajos)?o.atajos.slice(0,8):[],hb=Array.isArray(o.habitos)?o.habitos.slice(0,6):[];
  $('#flRes').innerHTML=`<h3>Resumen · ${esc(R.app)}</h3><p>${esc(txt(o.resumen))}</p>
  ${mom.length?`<h3>Momentos</h3><ol class="mom">${mom.map(m=>{const k=Math.max(1,Math.min(R.times.length,parseInt(m.captura)||1))-1;return `<li><button data-t="${R.times[k]}"><time>${fmt(R.times[k])}</time><strong>${esc(txt(m.observacion))}</strong><em>${esc(txt(m.sugerencia))}</em></button></li>`}).join('')}</ol>`:''}
  ${at.length?`<h3>Atajos que te ahorran tiempo</h3><ul class="kbd">${at.map(a=>`<li><kbd>${esc(txt(a.atajo))}</kbd> ${esc(txt(a.accion))}</li>`).join('')}</ul>`:''}
  ${hb.length?`<h3>Hábitos a cambiar</h3><ul>${hb.map(h=>`<li>${esc(txt(h))}</li>`).join('')}</ul>`:''}`;
  $('#flSave2').hidden=!(window.CT&&CT.db);$('#flSave2').textContent='Guardar en historial';
}
$('#flRes').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(!b)return;fv.currentTime=+b.dataset.t;fv.scrollIntoView({behavior:'smooth',block:'nearest'})});
$('#flSave2').onclick=async()=>{
  if(!R||!CT.db)return;const o=R.out||{};const n=Array.isArray(o.momentos)?o.momentos.length:0;
  try{await CT.saveSession({mode:'flow',modeName:'Workflow',sub:'Pantalla · '+R.app,view:'',name:R.name.slice(0,120),dur:+R.dur.toFixed(1),
    figs:[{k:'moments',l:'Momentos señalados',v:String(n),n},{k:'shortcuts',l:'Atajos sugeridos',v:String(Array.isArray(o.atajos)?o.atajos.length:0),n:Array.isArray(o.atajos)?o.atajos.length:0}],
    main:txt(o.resumen).slice(0,140)||'—',counts:{},tl:''});$('#flSave2').textContent='✓ Guardado en historial'}catch(e){st2('No pude guardar la sesión.')}
};
window.CTFlow={
  hint:'Coach de workflow: analizo el audio de tus sets (volumen, graves, saturación, huecos, BPM) y preparo capturas de grabaciones de pantalla de Ableton o Rekordbox.',
  get cur(){return cur},tab,
  ready(){if(A)$('#flSave').hidden=false;if(R)$('#flSave2').hidden=false},
  _analyze:analyzeAudio,get last(){return A}
};
})();
