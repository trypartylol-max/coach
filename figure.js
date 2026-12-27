// Figura de «Postura corregida»: maniquí con volumen, centrado y a tamaño fijo durante todo el video.
// Solo dibuja; no cambia el análisis ni las correcciones.
(()=>{
 const M=CTModes,{dist,mid}=M,ARM=[[11,13],[13,15],[12,14],[14,16]],LEG=[[23,25],[25,27],[24,26],[26,28]];
 const J=[11,12,13,14,15,16,23,24,25,26,27,28];
 const med=a=>{if(!a.length)return 0;const b=a.slice().sort((x,y)=>x-y);return b[b.length>>1]};
 const pct=(a,q)=>{const b=a.slice().sort((x,y)=>x-y);return b[Math.min(b.length-1,Math.floor(b.length*q))]};
 // medidas estables del cuerpo (mediana de ±1 s) para que la figura ideal no tiemble ni cambie de proporciones
 function prepare(st,md,opts){
  const R=st.res,n=R.length,w=Math.max(2,Math.round(st.rate));st.cam=null;if(!n)return;
  if(st.mode==='hand'){
   const raw=R.map(r=>{if(!r||!r.on)return null;const p=r.lm;
    if(r.front)return {arm:(dist(p[15],p[13])+dist(p[13],p[11])+dist(p[16],p[14])+dist(p[14],p[12]))/2,tor:dist(mid(p[11],p[12]),mid(p[23],p[24])),
     th:(dist(p[23],p[25])+dist(p[24],p[26]))/2,sh:(dist(p[25],p[27])+dist(p[26],p[28]))/2,sw:Math.abs(p[11].x-p[12].x),sg:Math.sign(p[12].x-p[11].x)};
    const s=r.s;return {ua:dist(p[s.E],p[s.S]),fa:dist(p[s.W],p[s.E]),tor:dist(p[s.S],p[s.H]),th:dist(p[s.H],p[s.K]),sh:dist(p[s.K],p[s.A]),fd:r.fd}});
   R.forEach((r,i)=>{if(!r||!r.on)return;const W=raw.slice(Math.max(0,i-w),i+w+1).filter(Boolean),b={};
    for(const k of Object.keys(raw[i]))b[k]=k==='sg'||k==='fd'?(W.reduce((s,x)=>s+(x[k]||0),0)>=0?1:-1):med(W.map(x=>x[k]));
    // piernas que no se ven bien o en escorzo: longitudes humanas según el torso
    b.th=Math.min(1.05,Math.max(.75,b.th/b.tor))*b.tor;b.sh=Math.min(1,Math.max(.72,b.sh/b.tor))*b.tor;
    r.body=b});
  }
  // cámara: mismo zoom en todo el video; en handstand sigue a las manos con suavidad
  const boxes=R.map(r=>{if(!r)return null;const pts=J.map(j=>r.lm[j]).filter(q=>(q.v??1)>.3);
   if(r.on){const g=md.ghost(r,opts);pts.push(...Object.values(g.map||{}));if(g.head)pts.push({x:g.head.x,y:g.head.y-g.hr},{x:g.head.x,y:g.head.y+g.hr})}
   if(!pts.length)return null;const x=pts.map(q=>q.x),y=pts.map(q=>q.y);return {on:r.on,x0:Math.min(...x),x1:Math.max(...x),y0:Math.min(...y),y1:Math.max(...y)}});
  const use=boxes.some(b=>b&&b.on)?boxes.filter(b=>b&&b.on):boxes.filter(Boolean);if(!use.length)return;
  const W=pct(use.map(b=>b.x1-b.x0),.9),H=pct(use.map(b=>b.y1-b.y0),.9);
  const cx=b=>(b.x0+b.x1)/2,cy=b=>(b.y0+b.y1)/2,mx=med(use.map(cx)),my=med(use.map(cy));
  let c=boxes.map(()=>({x:mx,y:my}));
  if(st.mode==='hand'){
   let prev=null;const k=R.map((r,i)=>{if(r&&r.on){const g=md.ghost(r,opts),b=boxes[i];prev={x:g.guide??cx(b),y:cy(b)}}return prev});
   const first=k.find(Boolean)||{x:mx,y:my};
   c=k.map((_,i)=>{const q=k.slice(Math.max(0,i-w),i+w+1).map(v=>v||first);return {x:q.reduce((s,v)=>s+v.x,0)/q.length,y:q.reduce((s,v)=>s+v.y,0)/q.length}});
  }
  st.cam={W:W||1,H:H||1,c};
 }
 function view(st,c,T,i){
  const k=st.cam;if(!k)return T;
  const s=Math.min(c.width*.8/k.W,c.height*.74/k.H),q=k.c[i]||k.c[0];
  return {s,d:T.d,ox:c.width/2-q.x*s,oy:c.height*.53-q.y*s};
 }
 function draw(g,T,r,gh){
  const m=gh.map;if(!m)return false;
  const X=p=>T.ox+p.x*T.s,Y=p=>T.oy+p.y*T.s;
  const seg=(a,b,w,col)=>{g.lineCap='round';g.lineJoin='round';g.setLineDash([]);g.beginPath();g.moveTo(X(a),Y(a));g.lineTo(X(b),Y(b));g.strokeStyle='#0a1320';g.lineWidth=w+3*T.d;g.stroke();g.strokeStyle=col;g.lineWidth=w;g.stroke()};
  const A='#f4f7fb',B='#c3cfde';
  if(m[11]&&m[12]&&m[23]&&m[24]){
   const S=mid(m[11],m[12]),H=mid(m[23],m[24]),tor=dist(S,H),u=tor*T.s;
   const hand=!!r.front&&!!r.body,ok=(a,b)=>hand||((r.lm[a].v??1)>.25&&(r.lm[b].v??1)>.25);
   const wide=Math.abs(m[11].x-m[12].x)>tor*.3;
   // en vista lateral, el brazo y la pierna lejanos van detrás y más oscuros
   const far=wide?null:(r.s&&r.s.S===11?1:0);
   const P2=(L,w0,w1)=>{const o=far==null?L:(far===0?L:L.slice(2).concat(L.slice(0,2)));o.forEach(e=>{const k=L.indexOf(e);if(ok(...e))seg(m[e[0]],m[e[1]],u*(k%2?w1:w0),far!=null&&(k<2?0:1)===far?B:A)})};
   P2(LEG,.22,.15);
   if(ok(11,23)||ok(12,24)){
    g.fillStyle=g.strokeStyle=A;g.lineWidth=u*(wide?.18:.32);g.lineJoin='round';g.beginPath();
    [11,12,24,23].forEach((j,k)=>k?g.lineTo(X(m[j]),Y(m[j])):g.moveTo(X(m[j]),Y(m[j])));g.closePath();g.fill();g.stroke()}
   P2(ARM,.15,.12);
   if(hand){const up=Math.sign(m[27].y-m[25].y)||-1;[27,28].forEach(j=>seg(m[j],{x:m[j].x,y:m[j].y+up*tor*.2},u*.1,A));[15,16].forEach(j=>seg({x:m[j].x-tor*.07,y:m[j].y},{x:m[j].x+tor*.07,y:m[j].y},u*.11,A))}
   if(gh.head){g.fillStyle=A;g.beginPath();const hr=u*.2;g.ellipse(X(gh.head),Y(gh.head),hr*.85,hr,0,0,7);g.fill()}
   return true;
  }
  if(r.s&&m[r.s.S]&&r.body){
   const s=r.s,b=r.body,u=b.tor*T.s;
   seg(m[s.H],m[s.K],u*.27,A);seg(m[s.K],m[s.A],u*.19,A);seg(m[s.A],{x:m[s.A].x,y:m[s.A].y-b.tor*.22},u*.11,A);
   seg(m[s.S],m[s.H],u*.34,A);
   if(gh.head){g.fillStyle=A;g.beginPath();g.ellipse(X(gh.head),Y(gh.head),u*.18,u*.21,0,0,7);g.fill()}
   seg(m[s.S],m[s.E],u*.17,B);seg(m[s.E],m[s.W],u*.14,B);
   seg(m[s.W],{x:m[s.W].x+b.fd*b.tor*.2,y:m[s.W].y},u*.11,B);
   return true;
  }
  return false;
 }
 // ¿se ven los pies? % de fotogramas en los que ningún tobillo se ve dentro de la imagen
 function feetHidden(st){
  const R=st.res.filter(Boolean);if(!R.length||st.demo)return 0;
  const bad=q=>(q.v??1)<.4||q.x<0||q.y<0||q.x>st.dims.w||q.y>st.dims.h;
  return R.filter(r=>bad(r.lm[27])&&bad(r.lm[28])).length/R.length;
 }
 window.CTFigure={prepare,view,draw,feetHidden};
 CT.analyze(); // el ejemplo inicial ya con la figura nueva
})();
