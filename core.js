// Coach de técnica: núcleo (pose, reproductor, línea de tiempo, export, historial)
(function(){
const M=window.CTModes,{CON,ang,dist,mid}=M;
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const vid=$('#vid'),cL=$('#cL'),cR=$('#cR'),tlc=$('#tlc');
const MODES={hand:M.hand,cali:M.cali,knee:M.knee,dj:M.dj};
const st={mode:'hand',sub:{cali:'push',knee:'squat'},limit:null,viewSel:'auto',view:'side',
  frames:[],rate:15,dims:{w:640,h:480},demo:true,file:null,res:[],segs:[],out:{},figs:[],
  playing:false,clock:0,exporting:false,saved:false};
window.CT={st,$,esc,MODES};

// ---------- util ----------
const fmt=t=>{t=Math.max(0,t);const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=(t%60).toFixed(1).padStart(4,'0');return h?`${h}:${String(m).padStart(2,'0')}:${s.slice(0,2)}`:m+':'+s};
CT.fmt=fmt;
const status=m=>$('#status').textContent=m;CT.status=status;
const once=(el,ev)=>new Promise(r=>el.addEventListener(ev,r,{once:true}));CT.once=once;
function smooth(fr){return fr.map((f,i)=>{if(!f)return null;const w=[fr[i-1],f,fr[i+1]].filter(Boolean);return f.map((q,k)=>({x:w.reduce((a,z)=>a+z[k].x,0)/w.length,y:w.reduce((a,z)=>a+z[k].y,0)/w.length,v:q.v}))})}
const mode=()=>MODES[st.mode];
const opts=()=>({view:st.view,sub:st.sub[st.mode],limit:st.limit,rate:st.rate});

// ---------- análisis ----------
function analyze(){
  const md=mode();
  if(!st.frames.length){st.res=[];st.segs=[];st.out={};render();return}
  st.view=st.viewSel==='auto'?(st.demo?'side':M.detectView(st.frames)):st.viewSel;
  const vs=$('#view');vs.options[0].textContent='Vista: auto'+(st.viewSel==='auto'&&!st.demo?` (${st.view==='front'?'de frente':'de lado'})`:'');
  const fr=st.demo?st.frames:smooth(st.frames);
  st.out=md.analyze(fr,opts());st.res=st.out.res;
  const minF=Math.max(2,Math.round(md.minSeg*st.rate));
  Object.keys(md.ISS).forEach(k=>{const R=st.res;let i=0;while(i<R.length){if(R[i]&&R[i].is.includes(k)){let j=i;while(j<R.length&&R[j]&&R[j].is.includes(k))j++;if(j-i<minF)for(let q=i;q<j;q++)R[q].is=R[q].is.filter(x=>x!==k);i=j}else i++}});
  st.segs=[];
  Object.keys(md.ISS).forEach(k=>{let s=-1,g=0;const gapMax=Math.max(2,Math.round(minF/2));
    const close=i=>{if(s>=0&&i-s>=minF)st.segs.push({k,a:s/st.rate,b:i/st.rate});s=-1};
    st.res.forEach((r,i)=>{const h=r&&r.is.includes(k);if(h){if(s<0)s=i;g=0}else if(s>=0){if(++g>gapMax)close(i-g+1)}});close(st.res.length)});
  st.segs.sort((a,b)=>a.a-b.a);
  window.CTFigure?.prepare(st,md,opts());
  st.saved=false;render();
}
CT.analyze=analyze;

function mainIssue(){
  const md=mode(),cnt={};st.res.forEach(r=>r&&r.on&&r.is.forEach(k=>cnt[k]=(cnt[k]||0)+1));
  const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];return {top,cnt};
}
function refreshVideo(){
  const visible=!!st.file||(st.demo&&st.showExample);
  $('#videoReview').hidden=$('.transport').hidden=!visible;
  $('#demoToggle').hidden=!st.demo;
  $('#demoToggle').textContent=visible?'Ocultar ejemplo':'Ver ejemplo';
  if(visible){drawTL();draw(T())}
}
CT.refreshVideo=refreshVideo;
$('#demoToggle').onclick=()=>{st.showExample=!st.showExample;refreshVideo();setPlay(st.showExample)};
function render(){
  const md=mode();if(!md)return;
  st.figs=st.frames.length?md.figs(st.res,st.rate,st.out,opts()):[];
  const {top,cnt}=st.frames.length?mainIssue():{top:null,cnt:{}};
  const anyOn=st.res.some(r=>r&&r.on);
  const figs=st.figs.concat([{v:top?md.ISS[top[0]].t:(anyOn?'Ninguna':'—'),l:top?md.ISS[top[0]].c:'Corrección principal',k:'main',hi:true}]);
  $('#figs').innerHTML=figs.map(f=>`<div class="fig${f.hi?' hi':''}"><b>${esc(f.v)}</b><span>${esc(f.l)}</span></div>`).join('');
  // repeticiones
  const reps=st.out.reps;
  $('#reps').hidden=!reps;
  if(reps)$('#repList').innerHTML=reps.length?reps.map(r=>`<li><button data-t="${(r.a/st.rate).toFixed(2)}" class="${r.ok?'ok':'bad'}"><time>${fmt(r.a/st.rate)}</time><strong>Rep ${r.n} ${r.ok?'✓':'✗'}</strong><em>bajada ${r.down.toFixed(1)} s · subida ${r.up.toFixed(1)} s${r.flexL!=null?` · flexión ${Math.round(Math.max(r.flexL,r.flexR))}°`:''}${r.notes.length?' · '+r.notes.map(k=>md.ISS[k].t.toLowerCase()).join(', '):''}</em></button></li>`).join(''):'<li class="empty">No detecté repeticiones completas. Revisa el ejercicio elegido y que se vea todo el cuerpo.</li>';
  $('#list').innerHTML=st.segs.length?st.segs.map((s,i)=>`<li><button data-i="${i}"><time>${fmt(s.a)}</time><strong>${md.ISS[s.k].t}</strong><em>${md.ISS[s.k].c}</em></button></li>`).join(''):`<li class="empty">${!st.frames.length?'Sube un video para empezar.':anyOn?'Sin correcciones: la técnica se mantiene bien en todo el video.':'No detecté la fase activa del ejercicio. Revisa que se vea todo el cuerpo y el modo elegido.'}</li>`;
  $('#saveBtn').hidden=st.demo||!st.frames.length||!CT.db;
  $('#saveBtn').textContent=st.saved?'✓ Guardado en historial':'Guardar en historial';
  $('#export').hidden=st.demo||!st.frames.length||!CT.downloads;
  refreshVideo();
}

// ---------- dibujo ----------
function fitT(c){const s=Math.min(c.width/st.dims.w,c.height/st.dims.h);return {s,ox:(c.width-st.dims.w*s)/2,oy:(c.height-st.dims.h*s)/2,d:c.width/Math.max(300,c.clientWidth||c.width)}}
function fit(c,box){const r={width:box.offsetWidth,height:box.offsetHeight},d=devicePixelRatio||1;if(c.width!==Math.round(r.width*d)||c.height!==Math.round(r.height*d)){c.width=Math.round(r.width*d);c.height=Math.round(r.height*d)}return fitT(c)}
function chain(g,T,pts,col,w,dash){g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.setLineDash(dash||[]);g.beginPath();pts.forEach((p,i)=>{const x=T.ox+p.x*T.s,y=T.oy+p.y*T.s;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke();g.setLineDash([])}
function dot(g,T,p,r,col){g.fillStyle=col;g.beginPath();g.arc(T.ox+p.x*T.s,T.oy+p.y*T.s,r,0,7);g.fill()}
function grid(g,c,T){g.fillStyle='#0a1320';g.fillRect(0,0,c.width,c.height);g.strokeStyle='#ffffff12';g.lineWidth=1;const s=40*T.s;for(let x=T.ox%s;x<c.width;x+=s){g.beginPath();g.moveTo(x,0);g.lineTo(x,c.height);g.stroke()}for(let y=T.oy%s;y<c.height;y+=s){g.beginPath();g.moveTo(0,y);g.lineTo(c.width,y);g.stroke()}}
const idx=t=>Math.max(0,Math.min(st.res.length-1,Math.round(t*st.rate)));
const colOf=r=>!r||!r.on?'#8a99ab':r.is.length?'#ff7a1a':'#1fbf8f';
function arrow(g,T,a,b,col,w){const ax=T.ox+a.x*T.s,ay=T.oy+a.y*T.s,bx=T.ox+b.x*T.s,by=T.oy+b.y*T.s,L=Math.hypot(bx-ax,by-ay);if(L<6*T.d)return;
  const ux=(bx-ax)/L,uy=(by-ay)/L,h=Math.min(14*T.d,L*.45);g.strokeStyle=col;g.fillStyle=col;g.lineWidth=w;g.setLineDash([]);g.beginPath();g.moveTo(ax,ay);g.lineTo(bx-ux*h*.8,by-uy*h*.8);g.stroke();
  g.beginPath();g.moveTo(bx,by);g.lineTo(bx-ux*h-uy*h*.55,by-uy*h+ux*h*.55);g.lineTo(bx-ux*h+uy*h*.55,by-uy*h-ux*h*.55);g.closePath();g.fill()}
// flechas de las articulaciones con fallo hacia su posición ideal (máx. 4)
function fixArrows(r,gh){
  if(!gh.map)return [];
  const want=new Set();r.is.forEach(k=>(M.ISSJ[k]||[]).forEach(j=>want.add(j)));
  const lm=r.lm,body=dist(mid(lm[11],lm[12]),mid(lm[27],lm[28]))||1;
  return [...want].filter(j=>gh.map[j]&&lm[j]).map(j=>({a:lm[j],b:gh.map[j],d:dist(lm[j],gh.map[j])})).filter(x=>x.d>body*.05).sort((p,q)=>q.d-p.d).slice(0,4);
}
function paintLeft(g,c,T,i){
  const r=st.res[i];if(!r)return;const f=r.lm,md=mode();
  const col=r.on?(r.is.length?'#ff7a1a':'#1fbf8f'):'#cfd8e3';
  const bad=new Set();if(r.on)r.is.forEach(k=>(M.ISSJ[k]||[]).forEach(j=>bad.add(j)));
  let gh=null;
  if(r.on&&r.is.length){gh=md.ghost(r,opts());
    g.globalAlpha=.55;gh.lines.forEach(l=>chain(g,T,l,'#ffffff',6*T.d));g.globalAlpha=1}
  CON.forEach(([a,b])=>{const hot=bad.has(a)||bad.has(b);
    if(hot){g.globalAlpha=.35;chain(g,T,[f[a],f[b]],'#ff7a1a',14*T.d);g.globalAlpha=1}
    chain(g,T,[f[a],f[b]],r.on&&r.is.length&&!hot?'#ffd9bf':col,(hot?5:4)*T.d)});
  if(st.mode==='dj')[[7,11],[8,12]].forEach(([a,b])=>chain(g,T,[f[a],f[b]],col,3*T.d,[4*T.d,4*T.d]));
  [11,12,13,14,15,16,23,24,25,26,27,28].forEach(k=>dot(g,T,f[k],(bad.has(k)?6:4)*T.d,bad.has(k)?'#ff7a1a':'#fff'));
  if(gh)fixArrows(r,gh).forEach(x=>arrow(g,T,x.a,x.b,'#ffffff',3*T.d));
  if(st.demo)dot(g,T,f[0],14*T.s,'#cfd8e3');
}
function label(g,c,T,s){g.font=`600 ${13*T.d}px Inter,sans-serif`;g.fillStyle='#ffffffcc';g.textAlign='right';g.fillText(s,c.width-12*T.d,52*T.d);g.textAlign='start'}
function paintRight(g,c,T,i){
  grid(g,c,T);
  if(!st.res.length){g.font=`600 ${15*T.d}px Inter,sans-serif`;g.fillStyle='#ffffffaa';g.textAlign='center';g.fillText('Aquí verás la postura corregida',c.width/2,c.height/2);g.textAlign='start';return}
  const md=mode(),r=st.res[i];if(!r)return;
  const user=md.user?md.user(r):CON.map(([a,b])=>[r.lm[a],r.lm[b]]);
  if(window.CTFigure)T=CTFigure.view(st,c,T,i);
  if(r.on){
    const gh=md.ghost(r,opts());
    if(gh.guide!=null){g.strokeStyle='#4fb3e855';g.lineWidth=T.d;g.setLineDash([6*T.d,6*T.d]);g.beginPath();g.moveTo(T.ox+gh.guide*T.s,0);g.lineTo(T.ox+gh.guide*T.s,c.height);g.stroke();g.setLineDash([])}
    if(!window.CTFigure||!CTFigure.draw(g,T,r,gh)){
      gh.lines.forEach(l=>chain(g,T,l,'#ffffff',7*T.d));
      if(gh.head)dot(g,T,gh.head,gh.hr*T.s,'#ffffff');
    }
    if(r.is.length){
      user.forEach(l=>chain(g,T,l,'#ff7a1a',2.5*T.d,[5*T.d,5*T.d]));
      fixArrows(r,gh).forEach(x=>arrow(g,T,x.a,x.b,'#ff7a1a',3*T.d));
    }
    label(g,c,T,'blanco: ideal · naranja: tú');
  }else{
    user.forEach(l=>chain(g,T,l,'#cfd8e3',4*T.d));
    label(g,c,T,md.idle[0]);
  }
}
function cueOf(r){
  const md=mode();
  if(!r)return {cls:'',items:[st.res.length?['Sin detección','No veo el cuerpo completo en este momento.']:['Sin video','Sube un video para empezar.']]};
  if(!r.on)return {cls:'',items:[md.idle]};
  if(!r.is.length)return {cls:'good',items:[md.good]};
  return {cls:'bad',items:r.is.map(k=>[md.ISS[k].t,md.ISS[k].c])};
}
function draw(t){
  if($('#bodyUI').hidden||$('#videoReview').hidden)return;
  const i=idx(t);
  const gL=cL.getContext('2d'),TL=fit(cL,$('#boxL'));
  gL.clearRect(0,0,cL.width,cL.height);
  if(st.demo||!st.file)grid(gL,cL,TL);
  if(!st.res.length&&!st.file){gL.font=`600 ${15*TL.d}px Inter,sans-serif`;gL.fillStyle='#ffffffaa';gL.textAlign='center';gL.fillText('Sube un video de '+mode().name.toLowerCase(),cL.width/2,cL.height/2);gL.textAlign='start'}
  paintLeft(gL,cL,TL,i);
  paintRight(cR.getContext('2d'),cR,fit(cR,$('#boxR')),i);
  const cu=cueOf(st.res[i]),now=$('#now');now.className='now '+cu.cls;
  // caja de altura fija: como mucho 2 correcciones visibles y el resto como «+N»
  const shown=cu.items.slice(0,2),extra=cu.items.length-shown.length;
  now.innerHTML=shown.map(([a,b])=>`<div class="cue"><b>${a}</b><span>${b}</span></div>`).join('')+(extra>0?`<small class="more">+${extra}</small>`:'');
  const dur=st.res.length/st.rate||1;$('#head').style.left=(t/dur*100)+'%';$('#tl').setAttribute('aria-valuenow',t.toFixed(1));
  document.querySelectorAll('#list button').forEach(b=>{const s=st.segs[+b.dataset.i];b.classList.toggle('on',t>=s.a&&t<=s.b+.1)});
}
function drawTL(){
  const r={width:tlc.offsetWidth,height:tlc.offsetHeight},d=devicePixelRatio||1;tlc.width=Math.max(1,r.width*d);tlc.height=Math.max(1,r.height*d);
  const g=tlc.getContext('2d'),n=st.res.length;
  g.fillStyle='#8a99ab40';g.fillRect(0,0,tlc.width,tlc.height);if(!n)return;
  const w=tlc.width/n;
  st.res.forEach((x,i)=>{g.fillStyle=colOf(x);g.fillRect(i*w,0,Math.ceil(w)+1,tlc.height)});
  g.fillStyle='#10223a';st.segs.forEach(s=>{const x=s.a/(n/st.rate)*tlc.width;g.fillRect(x,0,2*d,tlc.height*.35)});
}

// ---------- tiempo ----------
const T=()=>st.demo?st.clock:vid.currentTime;
function seek(t){const dur=st.res.length/st.rate;t=Math.max(0,Math.min(Math.max(0,dur-.001),t));if(st.demo)st.clock=t;else if(st.file)vid.currentTime=t;draw(t)}
CT.seek=seek;
CT.setPlay=p=>setPlay(p);
function setPlay(p){st.playing=p&&st.res.length>0;$('#play').textContent=st.playing?'❚❚':'▶';$('#play').setAttribute('aria-label',st.playing?'Pausa':'Reproducir');if(!st.demo&&st.file){vid.playbackRate=+$('#speed').value;st.playing?vid.play().catch(()=>{}):vid.pause()}}
let last=0;
function loop(ts){const dt=(ts-last)/1000;last=ts;
  if(CT.page==='bodyUI'&&st.playing&&st.demo){st.clock+=dt*+$('#speed').value;if(st.clock>=st.res.length/st.rate)st.clock=0}
  if(CT.page==='bodyUI'&&!st.exporting)draw(T());requestAnimationFrame(loop)}
requestAnimationFrame(t=>{last=t;loop(t)});
vid.addEventListener('ended',()=>{if(!st.exporting)setPlay(false)});
$('#play').onclick=()=>setPlay(!st.playing);
$('#speed').onchange=()=>{if(!st.demo)vid.playbackRate=+$('#speed').value};
$('#prev').onclick=()=>{setPlay(false);seek(T()-1/st.rate)};
$('#next').onclick=()=>{setPlay(false);seek(T()+1/st.rate)};
const tl=$('#tl');
const tlSeek=e=>{const r=tl.getBoundingClientRect();const f=CT.rotated?.()?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width;seek(f*st.res.length/st.rate)};
tl.addEventListener('pointerdown',e=>{tl.setPointerCapture(e.pointerId);tlSeek(e)});
tl.addEventListener('pointermove',e=>{if(e.buttons)tlSeek(e)});
tl.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){seek(T()-1/st.rate);e.preventDefault()}if(e.key==='ArrowRight'){seek(T()+1/st.rate);e.preventDefault()}});
const tlObs=new ResizeObserver(()=>drawTL());tlObs.observe(tl);
$('#list').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;seek(st.segs[+b.dataset.i].a+.05)});
$('#repList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;setPlay(false);seek(+b.dataset.t+.02)});

// ---------- modos y opciones ----------
function setMode(m){
  if(st.exporting||st.loading)return;
  setPlay(false);st.mode=m;
  $('#discipline').value=m;
  const md=mode();
  const sub=$('#sub');sub.hidden=!md.sub;
  if(md.sub)sub.innerHTML=md.sub.map(s=>`<option value="${s.id}"${st.sub[m]===s.id?' selected':''}>${s.l}</option>`).join('');
  $('#limWrap').hidden=!md.limit;
  if(!st.file){
    if(m==='hand'){st.demo=true;st.frames=makeDemo();st.rate=15;st.dims={w:640,h:480};$('#boxL').style.aspectRatio=$('#boxR').style.aspectRatio='4/3';$('#demoNote').hidden=false}
    else{st.demo=false;st.frames=[];$('#demoNote').hidden=true}
  }
  analyze();
  if(st.demo&&st.showExample)setPlay(true);
  try{localStorage.setItem('ct.mode',m);localStorage.setItem('ct.sub',JSON.stringify(st.sub))}catch(e){}
}
CT.setMode=setMode;
$('#discipline').onchange=e=>{setMode(e.target.value);e.target.value=st.mode};
$('#sub').onchange=e=>{st.sub[st.mode]=e.target.value;try{localStorage.setItem('ct.sub',JSON.stringify(st.sub))}catch(_){}analyze()};
$('#lim').onchange=e=>{const v=parseFloat(e.target.value);st.limit=v>0?v:null;try{localStorage.setItem('ct.lim',v||'')}catch(_){}analyze()};
$('#view').onchange=e=>{st.viewSel=e.target.value;analyze()};

// ---------- demo sintética (handstand) ----------
function makeDemo(){
  const body=(aA,aT,aTh,aSh)=>{const W={x:300,y:462},step=(p,a,l)=>({x:p.x+Math.sin(a*Math.PI/180)*l,y:p.y-Math.cos(a*Math.PI/180)*l});
    const E=step(W,aA,52),S=step(E,aA,56),H=step(S,aT,112),K=step(H,aTh,82),A=step(K,aSh,78),N={x:S.x-12,y:S.y+30},I={x:W.x+18,y:W.y+2};
    const lm=Array.from({length:33},()=>({x:W.x,y:W.y,v:0}));const set=(i,p,v)=>lm[i]={x:p.x,y:p.y,v};
    [[11,S],[13,E],[15,W],[19,I],[23,H],[25,K],[27,A]].forEach(([i,p])=>{set(i,p,1);set(i+1,{x:p.x+4,y:p.y-2},.6)});
    set(0,N,1);set(7,{x:N.x+3,y:N.y-4},1);set(8,{x:N.x+5,y:N.y-4},.6);return lm};
  const keys=[[0,0,-20,-165,-178],[1.2,0,-8,-40,-30],[1.8,-6,-14,16,16],[3.2,-6,-15,17,17],[3.9,0,0,2,0],[5.6,1,-1,1,1],[6.3,12,13,14,14],[6.9,2,1,1,0],[7.7,0,-15,-140,-170],[8.4,0,-20,-165,-178]];
  const out=[];
  for(let t=0;t<8.4;t+=1/15){let j=0;while(j<keys.length-2&&keys[j+1][0]<=t)j++;
    const a=keys[j],b=keys[j+1],u=Math.min(1,(t-a[0])/(b[0]-a[0])),e=u*u*(3-2*u),v=k=>a[k]+(b[k]-a[k])*e+Math.sin(t*7+k)*.6;
    out.push(body(v(1),v(2),v(3),v(4)))}
  return out;
}

// ---------- pose (MediaPipe, todo en el navegador) ----------
let pose=null,latest=null;
function loadScript(src){return new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>ko(new Error('script'));document.body.appendChild(s)})}
CT.fastVideo=()=>{try{return localStorage.getItem('coach.video.speed')!=='normal'}catch(e){return true}};
CT.perf=CT.perf||{};CT.perf.ms=[];CT.perf.errors=CT.perf.errors||[];
async function getPose(){
  if(pose)return pose;
  const tLoad=performance.now();
  if(!st.live)status('Cargando el modelo de pose (≈25 MB, solo la primera vez)…');
  if(!window.Pose)await loadScript('./pose.js');
  pose=new Pose({locateFile:f=>new URL('./'+f,document.baseURI).href});
  pose.setOptions({modelComplexity:1,smoothLandmarks:true,enableSegmentation:false,minDetectionConfidence:.5,minTrackingConfidence:.5});
  pose.onResults(r=>{latest=r.poseLandmarks||null});
  try{await Promise.race([pose.initialize(),new Promise((_,ko)=>setTimeout(()=>ko(new Error('el modelo tardó demasiado')),90000))])}catch(err){pose=null;CT.perf.errors.push('modelo: '+(err&&err.message||err));throw err}
  CT.perf.modelMs=performance.now()-tLoad;pose.fresh=true;
  return pose;
}
let pending=Promise.resolve();
function serial(job){
 const task=pending.then(job);
 pending=task.catch(()=>{});
 return task
}
CT.preparePose=()=>serial(getPose);
CT.resetPose=()=>serial(async()=>{const m=await getPose();try{m.reset&&m.reset()}catch(e){}});
CT.track=image=>serial(async()=>{
 const model=await getPose();
 latest=null;
 const t0=performance.now();
 // vigilante: si el detector se cuelga (pasa en iPhone tras usar la cámara), se reinicia en vez de bloquear todo
 let to;const hang=new Promise((_,ko)=>{to=setTimeout(()=>ko(new Error('detector colgado')),model.fresh?45000:12000)});
 try{await Promise.race([model.send({image}),hang])}
 catch(err){CT.perf.errors.push('detector: '+(err&&err.message||err));try{model.close&&model.close()}catch(_){}pose=null;throw err}
 finally{clearTimeout(to)}
 model.fresh=false;
 const ms=CT.perf.ms;ms.push(performance.now()-t0);if(ms.length>120)ms.shift();
 return latest
});
CT.pause=()=>setPlay(false);
// vuelve a abrir un análisis guardado (video + detección) sin analizar de nuevo
CT.openAnalysis=async a=>{
  if(st.loading||st.exporting||st.live)throw new Error('ocupado');
  setPlay(false);cancel=false;
  if(vid.src)URL.revokeObjectURL(vid.src);
  vid.src=URL.createObjectURL(a.blob);
  await Promise.race([once(vid,'loadedmetadata'),new Promise((_,ko)=>setTimeout(()=>ko(new Error('video')),15000))]);
  st.demo=false;st.file=a.blob;st.dims=a.dims;st.frames=a.frames;st.rate=a.rate;$('#demoNote').hidden=true;
  $('#boxL').style.aspectRatio=$('#boxR').style.aspectRatio=a.dims.w+'/'+a.dims.h;
  if(a.sub)st.sub[a.mode]=a.sub;st.viewSel=$('#view').value=a.viewSel||'auto';
  setMode(a.mode);st.saved=true;render();
  status('Video del historial.');seek(0);CT.onAnalyzed?.('');
};
// Rápido: reproduce el video (sin saltos) y analiza el fotograma que toque cada vez; la velocidad de
// reproducción se ajusta para obtener ~`sps` muestras por segundo de video (el resto se interpola).
function playThrough(dur,sps,cg,cv,onProg){
  return new Promise((res,rej)=>{
    const got=[],pms=[];let busy=false,done=false,watch,alive=performance.now();
    const speed=p=>Math.max(.1,Math.min(4,1000/p/sps*.9));
    let R=.5;
    const end=()=>{done=true;clearInterval(watch);vid.removeEventListener('ended',finish);vid.pause()};
    const finish=()=>{if(done)return;end();res(got.slice())};
    const fail=e=>{if(done)return;end();rej(e)};
    const onFrame=(now,meta)=>{
      if(done)return;
      alive=performance.now();
      const mt=meta.mediaTime;
      if(cancel||mt>=dur-.001){finish();return}
      if(!busy){
        busy=true;cg.drawImage(vid,0,0,cv.width,cv.height);const t1=performance.now();
        CT.track(cv).then(l=>{
          if(done)return;got.push({t:mt,l});pms.push(performance.now()-t1);busy=false;alive=performance.now();
          if(pms.length>1&&(pms.length<4||pms.length%4===0)){const u=pms.slice(1).slice(-4),r=speed(u.reduce((a,b)=>a+b,0)/u.length);if(Math.abs(r-R)>.05*R){R=r;vid.playbackRate=R}}
          onProg(mt);
        },fail);
      }
      vid.requestVideoFrameCallback(onFrame);
    };
    vid.addEventListener('ended',finish);
    // «Detener» responde siempre, y si no llegan fotogramas en 5 s se pasa al método por saltos
    watch=setInterval(()=>{
      if(done)return;
      if(cancel){finish();return}
      if(document.hidden||busy){alive=performance.now();return}
      if(performance.now()-alive>5000){fail(new Error('sin fotogramas'));return}
      if(vid.paused&&!vid.ended&&got.length)vid.play().catch(()=>{});
    },250);
    seekFrame(0).then(()=>{
      if(done)return;
      vid.muted=true;vid.playbackRate=R;vid.requestVideoFrameCallback(onFrame);
      return vid.play();
    }).catch(fail);
  });
}
// espera al salto, pero nunca para siempre (en iPhone «seeked» puede no llegar)
async function seekFrame(t){
  if(vid.readyState>=2 && Math.abs(vid.currentTime-t)<.0001 && !vid.seeking)return;
  let to,iv;
  const ev=once(vid,'seeked');vid.currentTime=t||.0001;
  try{await Promise.race([ev,new Promise(ok=>{iv=setInterval(()=>{if(cancel)ok()},200)}),new Promise((_,ko)=>{to=setTimeout(()=>ko(new Error('salto')),6000)})])}
  finally{clearTimeout(to);clearInterval(iv)}
}
let cancel=false;
$('#file').addEventListener('change',async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  if(st.loading){status('Todavía se está analizando el video anterior. Toca «Detener» o espera.');return}
  if(st.exporting){status('Espera a que termine la exportación.');return}
  if(st.live){status('Apaga la cámara de En vivo antes de subir un video.');return}
  st.loading=true;
  setPlay(false);cancel=false;
  const prog=$('#prog'),bar=prog.firstElementChild;
  try{
    $('#cancel').hidden=false;
    let iv;const stop=new Promise((_,ko)=>{iv=setInterval(()=>{if(cancel)ko(new Error('detenido'))},200)});stop.catch(()=>{});
    try{await Promise.race([(async()=>{await CT.preparePose();await CT.resetPose()})(),stop])}finally{clearInterval(iv)}
    if(vid.src)URL.revokeObjectURL(vid.src);
    vid.src=URL.createObjectURL(file);
    await Promise.race([once(vid,'loadedmetadata'),new Promise((_,ko)=>setTimeout(()=>ko(new Error('video')),20000))]).catch(err=>{status('No pude abrir este video. Prueba con otro o grábalo de nuevo.');throw err});
    st.dims={w:vid.videoWidth,h:vid.videoHeight};
    $('#boxL').style.aspectRatio=$('#boxR').style.aspectRatio=st.dims.w+'/'+st.dims.h;
    st.demo=false;st.file=file;$('#demoNote').hidden=true;
    const md=mode(),dur=Math.min(vid.duration,md.maxDur),out=[];
    let rate=md.rate(dur);if(CT.fastVideo()&&rate>10)rate=10;
    prog.style.display='block';$('#cancel').hidden=false;
    const t0=performance.now();let n=0;const total=Math.floor(dur*rate);
    // fotograma reducido (lado largo ≤640 px) y salto al siguiente mientras se detecta el actual
    const sc=Math.min(1,640/Math.max(st.dims.w,st.dims.h)),cv=document.createElement('canvas');
    cv.width=Math.round(st.dims.w*sc);cv.height=Math.round(st.dims.h*sc);const cg=cv.getContext('2d');
    const toLm=l=>l?l.map(q=>({x:q.x*st.dims.w,y:q.y*st.dims.h,v:q.visibility})):null;
    const fast=CT.fastVideo();
    const prog_=(t,done)=>{bar.style.width=(done*100)+'%';const el=(performance.now()-t0)/1000;if(done>.03){const eta=el/done*(1-done);status(`Analizando ${fmt(t)} / ${fmt(dur)} · faltan ~${eta>90?Math.round(eta/60)+' min':Math.round(eta)+' s'}`)}};
    let samples=null;
    if(fast&&'requestVideoFrameCallback' in HTMLVideoElement.prototype){
      try{samples=await playThrough(dur,CT.sps||(st.mode==='cali'||st.mode==='knee'?7:5),cg,cv,t=>prog_(t,t/dur))}catch(err){CT.perf.errors.push('reproducción: '+(err&&err.message||err));samples=null;if(!pose){status('Reiniciando el detector…');await CT.preparePose()}}
      vid.playbackRate=1;
    }
    if(samples){
      // pasa las muestras (irregulares) a la rejilla fija de `rate` fps
      let j=0;const tol=Math.max(.6,4/rate);
      const lerp=(A,B,f)=>A.map((p,i)=>({x:p.x+(B[i].x-p.x)*f,y:p.y+(B[i].y-p.y)*f,z:p.z,visibility:Math.min(p.visibility,B[i].visibility)}));
      for(let k=0;k<total;k++){
        const t=k/rate;
        while(j+1<samples.length&&samples[j+1].t<=t)j++;
        const A=samples[j],B=samples[j+1];
        if(cancel&&(!samples.length||t>samples[samples.length-1].t+tol))break;
        let l=null;
        if(A&&B&&A.t<=t&&A.l&&B.l&&B.t-A.t<=2*tol)l=lerp(A.l,B.l,(t-A.t)/((B.t-A.t)||1));
        else{const N=A&&B?(Math.abs(A.t-t)<=Math.abs(B.t-t)?A:B):(A||B);if(N&&Math.abs(N.t-t)<=tol)l=N.l}
        out.push(toLm(l));n++;
      }
      CT.perf.videoMode='reproducción';
    }else{
      CT.perf.videoMode='saltos';
      let next=seekFrame(0);next.catch(()=>{});
      for(let k=0;k<total&&!cancel;k++){
        const t=k/rate;await next;
        cg.drawImage(vid,0,0,cv.width,cv.height);
        next=k+1<total?seekFrame((k+1)/rate):Promise.resolve();next.catch(()=>{});
        const latest=await CT.track(cv);
        out.push(toLm(latest));
        n++;if(n%3===0)prog_(t,n/total);
      }
      await next.catch(()=>{});
    }
    CT.perf.video={muestras:samples?samples.length:n,dur,frames:n,secs:(performance.now()-t0)/1000,size:st.dims.w+'×'+st.dims.h,fps:rate,modo:CT.perf.videoMode};
    prog.style.display='none';$('#cancel').hidden=true;
    st.frames=out;st.rate=rate;analyze();
    status((cancel?'Análisis detenido: muestro lo analizado. ':'Listo. ')+(vid.duration>md.maxDur?`Analicé los primeros ${fmt(md.maxDur)}. `:'')+'Dale a Play o toca una corrección para saltar a ese momento.');
    const fh=window.CTFigure?CTFigure.feetHidden(st):0;
    if(!cancel&&st.mode!=='dj'&&fh>.25)status(`Listo, pero en el ${Math.round(fh*100)}% del video no se ven los pies y la corrección de piernas no es fiable. Aleja el teléfono para que entres entero.`);
    seek(0);st.loading=false;if(!cancel)CT.onAnalyzed?.(fh>.25&&st.mode!=='dj'?$('#status').textContent:'');
  }catch(err){
    prog.style.display='none';$('#cancel').hidden=true;
    CT.perf.errors.push('video: '+(err&&err.message||err));
    if(err&&err.message==='detenido')status('Análisis detenido.');else if(err&&err.message==='video'){}else if(err&&err.message==='salto')status('El video se quedó atascado. Deja la pestaña Videos abierta y vuelve a subirlo.');else status(pose===null&&CT.perf.modelMs?'El análisis se detuvo (el detector dejó de responder). Vuelve a subir el video.':'No pude cargar el detector de pose en este navegador. Prueba en Chrome de escritorio.');
  }finally{st.loading=false}
});
$('#cancel').onclick=()=>{cancel=true;status('Deteniendo…')};

// ---------- exportar side by side (con audio) ----------
let actx=null,adest=null;
function wrapText(g,s,maxw){const out=[];let cur='';s.split(' ').forEach(w=>{const t=(cur+' '+w).trim();if(g.measureText(t).width>maxw&&cur){out.push(cur);cur=w}else cur=t});return out.concat(cur)}
function composite(g,C,PW,PH,TLH,t){
  const i=idx(t);
  g.fillStyle='#0a1320';g.fillRect(0,0,C.width,C.height);
  g.drawImage(vid,0,0,PW,PH);
  const T={s:Math.min(PW/st.dims.w,PH/st.dims.h),ox:0,oy:0,d:PW/540};
  T.ox=(PW-st.dims.w*T.s)/2;T.oy=(PH-st.dims.h*T.s)/2;
  g.save();paintLeft(g,{width:PW,height:PH},T,i);g.restore();
  g.save();g.translate(PW,0);g.beginPath();g.rect(0,0,PW,PH);g.clip();
  paintRight(g,{width:PW,height:PH},T,i);
  const cu=cueOf(st.res[i]),d=T.d,lines=[];
  cu.items.forEach(([a,b])=>{lines.push(['t',a]);g.font=`400 ${21*d}px Inter,sans-serif`;wrapText(g,b,PW-40*d).forEach(x=>lines.push(['c',x]));lines.push(['s',''])});
  const hgt=lines.reduce((a,[k])=>a+(k==='t'?36:k==='c'?27:10)*d,0)+28*d;
  g.fillStyle='#0a1320d0';g.fillRect(0,PH-hgt-26*d,PW,hgt+26*d);
  let y=PH-hgt;
  lines.forEach(([k,s])=>{if(k==='t'){g.font=`600 ${28*d}px Inter,sans-serif`;g.fillStyle=cu.cls==='bad'?'#ff7a1a':cu.cls==='good'?'#1fbf8f':'#dce4ee';g.fillText(s,20*d,y+26*d);y+=36*d}else if(k==='c'){g.font=`400 ${21*d}px Inter,sans-serif`;g.fillStyle='#dce4ee';g.fillText(s,20*d,y+20*d);y+=27*d}else y+=10*d});
  g.restore();
  g.font=`600 ${20*d}px Inter,sans-serif`;g.fillStyle='#fff';g.fillText('Tú',16*d,34*d);g.fillText('Postura corregida',PW+16*d,34*d);
  g.fillStyle='#000';g.fillRect(PW-1,0,2,PH);
  const n=st.res.length||1,x0=20,w=C.width-40;
  st.res.forEach((r,k)=>{g.fillStyle=colOf(r);g.fillRect(x0+k/n*w,PH+14,w/n+1,26)});
  g.fillStyle='#fff';g.fillRect(x0+t/(n/st.rate)*w-2,PH+8,4,38);
  g.font=`400 ${18*d}px Inter,sans-serif`;g.fillStyle='#c8d2e1';g.fillText('gris: fuera del ejercicio   verde: bien   naranja: corregir',x0,PH+TLH-10);
}
$('#export').onclick=async()=>{
  if(st.exporting||st.demo||!CT.downloads)return;
  if(typeof MediaRecorder==='undefined'){status('Este navegador no puede grabar el video. Prueba en Chrome de escritorio.');return}
  st.exporting=true;setPlay(false);
  const PW=Math.min(720,st.dims.w)&~1,PH=Math.round(PW*st.dims.h/st.dims.w)&~1,TLH=Math.round(70*PW/540)&~1;
  const C=document.createElement('canvas');C.width=PW*2;C.height=PH+TLH;const g=C.getContext('2d');
  const mime=['video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))||'';
  const ext=mime.startsWith('video/mp4')?'mp4':'webm';
  const stream=C.captureStream(30);
  try{if(!actx){actx=new AudioContext();const src=actx.createMediaElementSource(vid);adest=actx.createMediaStreamDestination();src.connect(adest)}await actx.resume();adest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));vid.muted=false}catch(e){}
  const rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:6e6}:{});
  const chunks=[];rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  const done=new Promise(r=>rec.onstop=r);
  await seekFrame(0);vid.playbackRate=1;
  const end=Math.min(vid.duration,st.res.length/st.rate);
  composite(g,C,PW,PH,TLH,0);rec.start(250);
  await vid.play().catch(()=>{rec.stop();st.exporting=false;status('No se pudo iniciar la reproducción. Vuelve a intentarlo.');});if(!st.exporting)return;
  await new Promise(res=>{const step=()=>{const t=vid.currentTime;composite(g,C,PW,PH,TLH,t);status(`Grabando el side by side… ${fmt(t)} / ${fmt(end)}`);if(vid.ended||t>=end-.02||vid.paused&&t>0)res();else requestAnimationFrame(step)};requestAnimationFrame(step)});
  vid.pause();vid.muted=true;rec.stop();await done;st.exporting=false;
  const blob=new Blob(chunks,{type:mime||'video/webm'});
  status('Video listo. Confirma la descarga.');
  try{await CT.downloads.save({filename:`${st.mode}-side-by-side.${ext}`,data:blob});status('Video listo. Toca Descargar video.')}
  catch(err){status(err&&err.code==='declined'?'Descarga cancelada.':'No se pudo guardar el video aquí.')}
  seek(0);
};

// ---------- historial ----------
CT.db=null;CT.uid=null;CT.history=[];
const pick2=new Set();
function tlString(res,n=300){if(!res.length)return '';let s='';for(let k=0;k<n;k++){const r=res[Math.floor(k/n*res.length)];s+=!r||!r.on?'0':r.is.length?'2':'1'}return s}
CT.tlString=tlString;
async function saveSession(extra){
  if(!CT.db||!CT.uid)return false;
  const id='s'+Date.now().toString(36);
  const doc=extra||(()=>{const md=mode(),{top,cnt}=mainIssue();const subName=md.sub?(md.sub.find(s=>s.id===st.sub[st.mode])||{}).l:'';
    return {mode:st.mode,modeName:md.name,sub:subName||'',view:st.view,name:(st.file&&st.file.name||'video').slice(0,120),dur:+(st.res.length/st.rate).toFixed(1),
      figs:st.figs.map(f=>({k:f.k,l:f.l,v:f.v,n:f.n==null?null:+(+f.n).toFixed(2)})),
      main:top?md.ISS[top[0]].t:'Ninguna',counts:Object.fromEntries(Object.entries(cnt).map(([k,v])=>[md.ISS[k].t,+(v/st.rate).toFixed(1)])),tl:tlString(st.res)}})();
  doc.date=Date.now();
  await CT.db.doc(`data/users/${CT.uid}/${id}`).set(doc);
  if(!extra&&CT.videos)await CT.videos.save(id);
  return true;
}
CT.saveSession=saveSession;
$('#saveBtn').onclick=async()=>{if(st.saved)return;$('#saveBtn').textContent='Guardando…';try{if(await saveSession()){st.saved=true;$('#saveBtn').textContent='✓ Guardado en historial'}}catch(e){status('No pude guardar la sesión.')}};
function miniTL(s){return `<div class="mtl">${(s||'').replace(/(.)\1*/g,m=>`<i class="c${m[0]}" style="flex:${m.length}"></i>`)}</div>`}
function renderHistory(){
  const L=CT.history;
  $('#histEmpty').hidden=!!L.length;
  $('#histList').innerHTML=L.map(h=>`<li><label class="hrow"><input type="checkbox" data-id="${esc(h.id)}"${pick2.has(h.id)?' checked':''}><span class="hmeta"><b>${esc(h.modeName)}${h.sub?' · '+esc(h.sub):''}</b><span>${new Date(h.date).toLocaleString('es',{dateStyle:'medium',timeStyle:'short'})} · ${esc(h.name)}</span></span><span class="hfig">${(h.figs||[]).slice(0,2).map(f=>`<span><b>${esc(f.v)}</b> ${esc(f.l)}</span>`).join('')}<span>Principal: <b>${esc(h.main)}</b></span></span>${h.tl?miniTL(h.tl):''}</label>${CT.videos?.has(h.id)?`<button class="openVid" data-open="${esc(h.id)}">▶ Ver video</button>`:''}<button class="del" data-del="${esc(h.id)}" aria-label="Borrar sesión">Borrar</button></li>`).join('');
  $('#cmpBtn').hidden=L.length<2;$('#cmpBtn').disabled=pick2.size!==2;
  $('#cmpBtn').textContent=pick2.size===2?'Comparar las 2 sesiones':`Marca 2 sesiones para comparar (${pick2.size}/2)`;
}
CT.renderHistory=renderHistory;
$('#histList').addEventListener('change',e=>{const c=e.target.closest('input[data-id]');if(!c)return;if(c.checked){if(pick2.size>=2){c.checked=false;return}pick2.add(c.dataset.id)}else pick2.delete(c.dataset.id);renderHistory()});
$('#histList').addEventListener('click',async e=>{const b=e.target.closest('button[data-del]');if(!b)return;
  if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent='¿Seguro?';setTimeout(()=>{b.dataset.armed='';b.textContent='Borrar'},3000);return}
  try{await CT.db.doc(`data/users/${CT.uid}/${b.dataset.del}`).delete();pick2.delete(b.dataset.del);CT.videos?.remove(b.dataset.del)}catch(_){status('No pude borrar la sesión.')}});
const BETTER={hold:1,good:1,reps:1,valgo:-1,streak:-1,issue:-1};
function delta(x,y,k){if(x==null||y==null||isNaN(x)||isNaN(y))return '';const d=+(y-x).toFixed(1);if(!d)return '<span class="d0">=</span>';const b=BETTER[k]||0,cls=b?(d*b>0?'up':'down'):'d0';return `<span class="${cls}">${d>0?'+':''}${d}</span>`}
$('#cmpBtn').onclick=()=>{
  const [a,b]=CT.history.filter(h=>pick2.has(h.id)).sort((x,y)=>x.date-y.date);if(!a||!b)return;
  const keys=[...new Set([...(a.figs||[]),...(b.figs||[])].map(f=>f.k))];
  const get=(h,k)=>(h.figs||[]).find(f=>f.k===k);
  const d=new Date(a.date).toLocaleDateString('es'),e2=new Date(b.date).toLocaleDateString('es');
  const issues=[...new Set([...Object.keys(a.counts||{}),...Object.keys(b.counts||{})])];
  $('#cmp').hidden=false;
  $('#cmp').innerHTML=`<h3>Comparación</h3><p class="cmpnote">${a.modeName!==b.modeName?'Ojo: son modos distintos, compara con cuidado. ':''}Antes: ${esc(d)} · ${esc(a.name)} → Después: ${esc(e2)} · ${esc(b.name)}</p>
  <div class="scroll"><table><thead><tr><th>Medida</th><th>Antes</th><th>Después</th><th>Cambio</th></tr></thead><tbody>
  ${keys.map(k=>{const x=get(a,k),y=get(b,k);return `<tr><td>${esc((x||y).l)}</td><td>${esc(x?x.v:'—')}</td><td>${esc(y?y.v:'—')}</td><td>${x&&y?delta(x.n,y.n,k):''}</td></tr>`}).join('')}
  <tr><td>Corrección principal</td><td>${esc(a.main)}</td><td>${esc(b.main)}</td><td></td></tr>
  ${issues.map(k=>{const x=(a.counts||{})[k]??0,y=(b.counts||{})[k]??0;return `<tr><td>${esc(k)} (segundos)</td><td>${esc(x)}</td><td>${esc(y)}</td><td>${delta(x,y,'issue')}</td></tr>`}).join('')}
  </tbody></table></div>
  <div class="cmptl"><span>Antes</span>${miniTL(a.tl)}<span>Después</span>${miniTL(b.tl)}</div>`;
  $('#cmp').scrollIntoView({behavior:'smooth',block:'nearest'});
};
(async()=>{
  CT.downloads={save:async({filename,data})=>{
    const old=$('#ctDownload');if(old){URL.revokeObjectURL(old.href);old.remove()}
    $('#ctShare')?.remove();
    const link=document.createElement('a');link.href=URL.createObjectURL(data);link.download=filename;link.textContent='Descargar video';
    link.id='ctDownload';$('#export').after(link);
    // En iPhone la descarga puede abrir un visor sin salida; la hoja de compartir permite «Guardar video» en Fotos.
    let file=null;try{file=new File([data],filename,{type:data.type||'video/mp4'})}catch{}
    if(file&&navigator.canShare?.({files:[file]})){
      const b=document.createElement('button');b.id='ctShare';b.className='main';b.textContent='Guardar o compartir';
      b.onclick=()=>navigator.share({files:[file]}).catch(e=>{if(e&&e.name!=='AbortError')status('No se pudo abrir el menú de compartir. Usa «Descargar video».')});
      $('#export').after(b);
      if(CT.isIOS)link.hidden=true;
    }
  }};
  render();
  try{
    const key='ct.sessions.v1', user={id:async()=>'local'};
    const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
    let notify;
    function change(id,val){const all=read();if(val)all[id]=val;else delete all[id];localStorage.setItem(key,JSON.stringify(all));notify()}
    const db={doc(path){const id=path.split('/').pop();return {set:x=>change(id,x),delete:()=>change(id)}},
      collection(){return {onSnapshot(cb){notify=()=>cb({docs:Object.entries(read()).map(([id,v])=>({id,data:()=>v}))});notify();addEventListener('storage',e=>{if(e.key===key)notify()})}}}};
    if(db&&user){CT.uid=await user.id();CT.db=db;
      $('#histNo').hidden=true;$('#cmpBtn').hidden=false;renderHistory();
      const tmo=setTimeout(()=>{$('#histEmpty').textContent='El historial tarda en cargar…'},10000);
      db.collection(`data/users/${CT.uid}`).onSnapshot(snap=>{clearTimeout(tmo);CT.history=snap.docs.map(d=>Object.assign({id:d.id},d.data())).sort((a,b)=>b.date-a.date);renderHistory()},()=>{clearTimeout(tmo);$('#histEmpty').textContent='No pude cargar el historial.'});
      render();if(window.CTFlow)CTFlow.ready();
    }else $('#histNo').textContent='El historial no está disponible en esta vista (necesitas abrir la app con tu sesión iniciada).';
  }catch(e){$('#histNo').textContent='El historial no está disponible en esta vista.'}
})();

// ---------- inicio ----------
try{const v=localStorage.getItem('ct.lim');if(v){$('#lim').value=v;st.limit=+v||null}}catch(e){}
try{Object.assign(st.sub,JSON.parse(localStorage.getItem('ct.sub')||'{}'))}catch(e){}
let start='hand';try{const m=localStorage.getItem('ct.mode');if(m&&MODES[m])start=m}catch(e){}
setMode(start);
})();
