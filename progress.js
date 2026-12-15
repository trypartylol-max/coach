// Fase 2 · Entender tu progreso: récords, calendario, gráficos y notas por día.
// Solo LEE los datos que ya guardan En vivo (coach.live.metrics.1) y Videos (ct.sessions.v1).
// No toca el motor de detección, las correcciones ni la voz. Las notas van en coach.notes.1.
(()=>{
 const $=CT.$, esc=CT.esc;
 const LKEY='coach.live.metrics.1', NKEY='coach.notes.1', MIN_SEC=1; // intentos <1 s = pérdidas de seguimiento
 const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}};
 const pad=n=>String(n).padStart(2,'0');
 const dayKey=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
 const keyDate=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
 const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
 const fmtDay=k=>cap(keyDate(k).toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long'}));
 const s1=n=>{const t=Number(n).toFixed(1);return window.CTi18n?.lang==='en'?t:t.replace('.',',')};
 const ISS=CTModes.hand.ISS;
 let notes=read(NKEY,{}),month=new Date(),sel=dayKey(Date.now()),span='week';
 month.setDate(1);

 // ---------- interfaz ----------
 const sw=$('#progress .switcher');
 const bSum=document.createElement('button');bSum.id='sumStats';bSum.textContent='Resumen';bSum.setAttribute('aria-pressed','true');
 sw.prepend(bSum);sw.classList.add('three');
 const sec=document.createElement('section');sec.id='progressSum';
 sec.innerHTML=`
  <h2 class="ph">Récords personales</h2>
  <div class="recs" id="recs"></div>
  <h2 class="ph">Calendario</h2>
  <div class="cal"><div class="calTop"><button id="calPrev" aria-label="Mes anterior">‹</button><b id="calTitle"></b><button id="calNext" aria-label="Mes siguiente">›</button></div>
   <div class="calGrid" id="calGrid" role="grid"></div>
   <p class="calLeg"><i class="l1"></i>1–3 &nbsp;<i class="l2"></i>4–9 &nbsp;<i class="l3"></i>10+ intentos o sesiones &nbsp;<i class="ln"></i>con nota</p></div>
  <div class="day" id="day"></div>
  <h2 class="ph">Evolución</h2>
  <div class="spanSw" role="group" aria-label="Periodo"><button data-s="week" aria-pressed="true">Semanas</button><button data-s="month" aria-pressed="false">Meses</button></div>
  <figure class="chart"><figcaption>Intentos en vivo y sesiones de video</figcaption><div id="chCount"></div></figure>
  <figure class="chart"><figcaption>Mejor tiempo en buena línea (s) y % medio en línea</figcaption><div id="chBest"></div></figure>
  <small class="pnote">Handstand en vivo y videos guardados en este dispositivo. Los intentos de menos de 1 s no cuentan (suelen ser pérdidas breves de seguimiento).</small>`;
 sw.after(sec);

 // ---------- datos ----------
 function data(){
  const live=read(LKEY,[]).filter(x=>x&&x.date&&x.sec>=MIN_SEC);
  const vids=(CT.history||[]).filter(h=>h&&h.date);
  const days={};
  const add=k=>days[k]||(days[k]={live:[],vids:[]});
  live.forEach(x=>add(dayKey(x.date)).live.push(x));
  vids.forEach(h=>add(dayKey(h.date)).vids.push(h));
  return {live,vids,days};
 }
 function streaks(days){
  const ks=Object.keys(days).sort();let best=0,run=0,prev=null;
  ks.forEach(k=>{const d=keyDate(k);run=prev&&(d-prev)/864e5<1.5?run+1:1;best=Math.max(best,run);prev=d});
  // racha actual: termina hoy o ayer
  let cur=0;const t=new Date();t.setHours(0,0,0,0);
  for(let d=new Date(t);;d.setDate(d.getDate()-1)){const k=dayKey(d);if(days[k])cur++;else if(+d===+t)continue;else break}
  return {best,cur};
 }

 // ---------- récords ----------
 function records(D){
  const L=D.live,maxBy=(a,f)=>a.reduce((b,x)=>!b||f(x)>f(b)?x:b,null);
  const long=maxBy(L,x=>x.sec),line=maxBy(L.filter(x=>x.sec>=2),x=>x.pct),clean=maxBy(L,x=>x.clean);
  const hold=maxBy(D.vids.filter(h=>h.mode==='hand'),h=>(h.figs||[]).find(f=>f.k==='hold')?.n||0);
  const holdN=hold&&(hold.figs||[]).find(f=>f.k==='hold')?.n;
  const st=streaks(D.days),perDay=Object.entries(D.days).reduce((b,[k,v])=>v.live.length>(b?.[1]||0)?[k,v.live.length]:b,null);
  const date=x=>x?new Date(x.date).toLocaleDateString('es',{day:'numeric',month:'short'}):'';
  const R=[
   ['Más tiempo invertido',long?s1(long.sec)+' s':'—',long?date(long)+' · en vivo':'Aún sin intentos'],
   ['Mejor tiempo en buena línea',clean?s1(clean.clean)+' s':'—',clean?date(clean)+' · '+Math.round(clean.pct)+'% en línea':''],
   ['Mejor % en línea',line?Math.round(line.pct)+'%':'—',line?date(line)+' · intento de '+s1(line.sec)+' s':'Intentos de 2 s o más'],
   ['Racha de días',st.best?st.best+(st.best===1?' día':' días'):'—',st.cur?'Racha actual: '+st.cur+(st.cur===1?' día':' días'):'Sin racha activa'],
   ['Más intentos en un día',perDay?String(perDay[1]):'—',perDay?keyDate(perDay[0]).toLocaleDateString('es',{day:'numeric',month:'short'}):''],
   ['Mejor handstand en video',holdN?s1(holdN)+' s':'—',hold?date(hold)+' · '+esc(hold.name||''):'Guarda un análisis en el historial']
  ];
  $('#recs').innerHTML=R.map(([t,v,s])=>`<article><span>${t}</span><strong>${v}</strong><small>${s}</small></article>`).join('');
 }

 // ---------- calendario ----------
 function calendar(D){
  $('#calTitle').textContent=cap(month.toLocaleDateString('es',{month:'long',year:'numeric'}));
  const first=new Date(month.getFullYear(),month.getMonth(),1),lead=(first.getDay()+6)%7;
  const n=new Date(month.getFullYear(),month.getMonth()+1,0).getDate(),today=dayKey(Date.now());
  let h=[...Array(7)].map((_,i)=>new Date(2024,0,1+i).toLocaleDateString('es',{weekday:'narrow'}).toUpperCase()).map(d=>`<span class="wd" aria-hidden="true">${d}</span>`).join('');
  for(let i=0;i<lead;i++)h+='<span></span>';
  for(let d=1;d<=n;d++){
   const k=month.getFullYear()+'-'+pad(month.getMonth()+1)+'-'+pad(d),v=D.days[k],c=v?v.live.length+v.vids.length:0;
   const lv=c>=10?3:c>=4?2:c?1:0;
   h+=`<button class="cd l${lv}${k===today?' today':''}${k===sel?' sel':''}${notes[k]?' note':''}" data-k="${k}" aria-label="${fmtDay(k)}${c?', '+c+' registros':''}${notes[k]?', con nota':''}">${d}</button>`;
  }
  $('#calGrid').innerHTML=h;
 }
 function day(D){
  const v=D.days[sel]||{live:[],vids:[]};
  const L=v.live.slice().sort((a,b)=>a.date-b.date);
  const tm=x=>new Date(x.date).toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'});
  const att=L.length?'<ol class="dl">'+L.map(x=>`<li><time>${tm(x)}</time><b>${s1(x.sec)} s · ${Math.round(x.pct)}%</b><span>${x.view==='front'?'de frente':'de lado'}${x.issues?.length?' · '+x.issues.slice(0,2).map(k=>ISS[k]?.t.toLowerCase()||k).join(', '):''}</span></li>`).join('')+'</ol>':'';
  const vid=v.vids.length?'<ol class="dl">'+v.vids.map(h=>`<li><time>${tm(h)}</time><b>${esc(h.modeName||'')}${h.sub?' · '+esc(h.sub):''}</b><span>${esc((h.figs||[])[0]?.v||'')} · ${esc(h.main||'')}</span></li>`).join('')+'</ol>':'';
  const best=L.reduce((b,x)=>Math.max(b,x.clean||0),0);
  $('#day').innerHTML=`<h3>${fmtDay(sel)}</h3>
   ${L.length||v.vids.length?`<p class="dsum">${L.length} intentos en vivo${L.length?' · mejor '+s1(best)+' s en buena línea':''}${v.vids.length?' · '+v.vids.length+' análisis de video':''}</p>`:'<p class="dsum">Sin entrenamientos registrados este día.</p>'}
   ${att}${vid}
   <label class="nl">Notas del día<textarea id="noteTx" rows="3" maxlength="2000" placeholder="Cómo te sentiste, qué funcionó, qué probar la próxima vez…"></textarea></label>
   <small id="noteSt" class="pnote"></small>`;
  $('#noteTx').value=notes[sel]||'';
 }
 let tSave;
 sec.addEventListener('input',e=>{
  if(e.target.id!=='noteTx')return;
  const v=e.target.value.trim(),k=sel;
  clearTimeout(tSave);$('#noteSt').textContent='Guardando…';
  tSave=setTimeout(()=>{
   if(v)notes[k]=v;else delete notes[k];
   try{localStorage.setItem(NKEY,JSON.stringify(notes));$('#noteSt').textContent='Nota guardada en este dispositivo.'}
   catch{$('#noteSt').textContent='No se pudo guardar la nota.'}
   calendar(data());
  },500);
 });
 $('#calGrid').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;sel=b.dataset.k;const D=data();calendar(D);day(D)});
 $('#calPrev').onclick=()=>{month.setMonth(month.getMonth()-1);calendar(data())};
 $('#calNext').onclick=()=>{month.setMonth(month.getMonth()+1);calendar(data())};

 // ---------- gráficos (SVG) ----------
 function periods(){
  const out=[],now=new Date();now.setHours(0,0,0,0);
  if(span==='week'){
   const mon=new Date(now);mon.setDate(mon.getDate()-((mon.getDay()+6)%7));
   for(let i=11;i>=0;i--){const a=new Date(mon);a.setDate(a.getDate()-7*i);const b=new Date(a);b.setDate(b.getDate()+7);out.push({a,b,l:a.getDate()+'/'+(a.getMonth()+1)})}
  }else{
   for(let i=11;i>=0;i--){const a=new Date(now.getFullYear(),now.getMonth()-i,1),b=new Date(now.getFullYear(),now.getMonth()-i+1,1);out.push({a,b,l:a.toLocaleDateString('es',{month:'short'}).replace('.','')})}
  }
  return out;
 }
 function charts(D){
  const P=periods().map(p=>{
   const L=D.live.filter(x=>x.date>=+p.a&&x.date<+p.b),V=D.vids.filter(h=>h.date>=+p.a&&h.date<+p.b);
   return {...p,n:L.length,v:V.length,best:L.reduce((m,x)=>Math.max(m,x.clean||0),0),pct:L.length?L.reduce((s,x)=>s+x.pct,0)/L.length:null};
  });
  const W=Math.max(300,Math.round($('#chCount').clientWidth||600)),H=180,pl=34,pr=38,pt=12,pb=26,cw=(W-pl-pr)/P.length;
  const every=W<420?2:1;
  const axis=(max,side,fmt)=>[0,.5,1].map(f=>{const y=pt+(H-pt-pb)*(1-f);return `<text x="${side==='l'?pl-6:W-pr+6}" y="${y+4}" text-anchor="${side==='l'?'end':'start'}">${fmt(max*f)}</text>`}).join('');
  const labels=P.map((p,i)=>i%every!==(P.length-1)%every?'':`<text x="${pl+cw*i+cw/2}" y="${H-8}" text-anchor="middle">${p.l}</text>`).join('');
  const grid=[0,.5,1].map(f=>`<line x1="${pl}" x2="${W-pr}" y1="${pt+(H-pt-pb)*(1-f)}" y2="${pt+(H-pt-pb)*(1-f)}"/>`).join('');
  const empty=!P.some(p=>p.n||p.v);
  // 1) barras apiladas: intentos en vivo + sesiones de video
  const mx=Math.max(4,...P.map(p=>p.n+p.v)),y=v=>(H-pt-pb)*v/mx;
  const bars=P.map((p,i)=>{const x=pl+cw*i+cw*.18,w=cw*.64,h1=y(p.n),h2=y(p.v),b=H-pb;
   return `<rect class="b1" x="${x}" y="${b-h1}" width="${w}" height="${h1}" rx="2"><title>${p.l}: ${p.n} intentos</title></rect><rect class="b2" x="${x}" y="${b-h1-h2}" width="${w}" height="${h2}" rx="2"><title>${p.l}: ${p.v} videos</title></rect>`}).join('');
  $('#chCount').innerHTML=empty?'<p class="pnote">Aún no hay datos en este periodo.</p>':`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Intentos por periodo"><g class="gr">${grid}</g>${bars}<g class="ax">${axis(mx,'l',v=>Math.round(v))}${labels}</g></svg><p class="cleg"><i class="b1"></i>En vivo <i class="b2"></i>Videos</p>`;
  // 2) línea: mejor tiempo en buena línea (eje izq.) + % medio (eje der.)
  const mb=Math.max(2,...P.map(p=>p.best)),yb=v=>pt+(H-pt-pb)*(1-v/mb),yp=v=>pt+(H-pt-pb)*(1-v/100);
  const pts=(f,yy)=>P.map((p,i)=>f(p)==null||(!p.n)?null:[pl+cw*i+cw/2,yy(f(p))]);
  const path=arr=>{let d='',on=false;arr.forEach(q=>{if(!q){on=false;return}d+=(on?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1);on=true});return d};
  const A=pts(p=>p.best,yb),B=pts(p=>p.pct,yp);
  const dots=(arr,c)=>arr.filter(Boolean).map(q=>`<circle class="${c}" cx="${q[0]}" cy="${q[1]}" r="3.5"/>`).join('');
  $('#chBest').innerHTML=!D.live.length?'<p class="pnote">Aún no hay intentos en vivo.</p>':`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mejor tiempo y porcentaje en línea"><g class="gr">${grid}</g><path class="l1" d="${path(A)}"/><path class="l2" d="${path(B)}"/>${dots(A,'l1')}${dots(B,'l2')}<g class="ax">${axis(mb,'l',v=>s1(v))}${axis(100,'r',v=>Math.round(v)+'%')}${labels}</g></svg><p class="cleg"><i class="b1"></i>Mejor tiempo en buena línea <i class="b3"></i>% medio en línea</p>`;
 }
 sec.querySelector('.spanSw').addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(!b)return;span=b.dataset.s;sec.querySelectorAll('.spanSw button').forEach(x=>x.setAttribute('aria-pressed',x===b));charts(data())});

 // ---------- render y navegación ----------
 function render(){notes=read(NKEY,{});const D=data();records(D);calendar(D);day(D);charts(D)}
 function mode(m){
  bSum.setAttribute('aria-pressed',m==='sum');$('#liveStats').setAttribute('aria-pressed',m==='live');$('#fileStats').setAttribute('aria-pressed',m==='file');
  sec.hidden=m!=='sum';$('#progressLive').hidden=m!=='live';$('#histSec').hidden=m!=='file';
  if(m==='sum')render();
 }
 bSum.onclick=()=>mode('sum');
 $('#liveStats').onclick=()=>mode('live');
 $('#fileStats').onclick=()=>mode('file');
 $('#tab-progress').addEventListener('click',()=>{if(!sec.hidden)render()});
 addEventListener('storage',e=>{if(!sec.hidden&&[LKEY,NKEY,'ct.sessions.v1'].includes(e.key))render()});
 mode('sum');
 CT.progressSummary={render};
})();
