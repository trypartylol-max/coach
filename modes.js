// Coach de técnica: definición de modos de cuerpo (handstand, calistenia, rodilla, postura DJ)
(function(){
const ang=(a,b,c)=>{const v1=[a.x-b.x,a.y-b.y],v2=[c.x-b.x,c.y-b.y];const d=Math.hypot(...v1)*Math.hypot(...v2)||1;return Math.acos(Math.max(-1,Math.min(1,(v1[0]*v2[0]+v1[1]*v2[1])/d)))*180/Math.PI};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const P=(x,y)=>({x,y});
const CON=[[11,12],[11,13],[13,15],[12,14],[14,16],[15,19],[16,20],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];
const HEADCON=[[7,0],[0,8]];
const vis=(p,i)=>p[i].v??1;
// lado más visible: índices izquierda/derecha
function side(p){const L=[11,13,15,23,25,27],R=[12,14,16,24,26,28];const s=a=>a.reduce((t,i)=>t+vis(p,i),0);return s(L)>=s(R)?{S:11,E:13,W:15,I:19,H:23,K:25,A:27,Ea:7}:{S:12,E:14,W:16,I:20,H:24,K:26,A:28,Ea:8}}
function detectView(fr){
  const r=[];fr.forEach(p=>{if(!p)return;const sw=dist(p[11],p[12]),tl=dist(mid(p[11],p[12]),mid(p[23],p[24]));if(tl>0)r.push(sw/tl)});
  if(!r.length)return 'side';r.sort((a,b)=>a-b);return r[r.length>>1]>.45?'front':'side';
}
const clone=p=>p.map(q=>({x:q.x,y:q.y,v:q.v}));
const userLines=p=>CON.map(([a,b])=>[p[a],p[b]]);
function ghostOf(p,fixed,extra){return Object.assign({map:Object.fromEntries([11,12,13,14,15,16,23,24,25,26,27,28].map(i=>[i,fixed[i]])),lines:userLines(fixed),joints:[11,12,13,14,15,16,23,24,25,26,27,28].map(i=>fixed[i]),head:mid(fixed[7],fixed[8]),hr:Math.max(8,dist(fixed[11],fixed[12])*.22,dist(fixed[7],fixed[8])*.7)},extra||{})}
// rota el punto q alrededor de c un ángulo a (grados)
function rot(q,c,a){const r=a*Math.PI/180,dx=q.x-c.x,dy=q.y-c.y;return {x:c.x+dx*Math.cos(r)-dy*Math.sin(r),y:c.y+dx*Math.sin(r)+dy*Math.cos(r),v:q.v}}
// pone el punto sobre la recta a-b (proyección)
function onLine(q,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1,t=((q.x-a.x)*dx+(q.y-a.y)*dy)/l;return {x:a.x+t*dx,y:a.y+t*dy,v:q.v}}

// contador de repeticiones por histéresis sobre un ángulo (extendido alto, flexionado bajo)
function repCount(series,ext,attempt){
  const reps=[];let st=-1,minV=999,iMin=-1;
  series.forEach((v,i)=>{
    if(v==null)return;
    if(st<0){if(v<ext){st=i;minV=v;iMin=i}}
    else{if(v<minV){minV=v;iMin=i}if(v>=ext){if(minV<attempt)reps.push({a:st,b:i,min:minV,iMin});st=-1;minV=999}}
  });
  return reps;
}

// ================= HANDSTAND =================
let lastFd=1;
const hand={
  id:'hand',name:'Handstand',views:true,
  hint:'Sube un video de tu handstand, de lado o de frente. Detecto tu esqueleto, lo comparo con la línea ideal y te marco qué corregir y cuándo.',
  idle:['Entrada / salida','Las correcciones empiezan cuando estás invertido.'],
  good:['Buena línea','Manos, hombros, cadera y pies apilados.'],
  activeName:'invertido',
  rate:()=>15,maxDur:90,minSeg:.3,
  ISS:{
    codos:{t:'Codos flexionados',c:'Bloquea los codos: empuja el suelo con las palmas.'},
    hombros:{t:'Hombros cerrados',c:'Brazos pegados a las orejas; empuja el suelo y sube los hombros.'},
    banana:{t:'Espalda en banana',c:'Mete las costillas y aprieta glúteos: pelvis hacia atrás.'},
    cadera:{t:'Cadera cerrada',c:'Abre la cadera: lleva los pies hacia el techo.'},
    rodillas:{t:'Rodillas flexionadas',c:'Estira las rodillas y apunta los pies.'},
    pasado:{t:'Te pasas de la vertical',c:'Clava la punta de los dedos para frenar la caída.'},
    corto:{t:'Te quedas corto',c:'Lleva caderas y pies hasta encima de las manos.'},
    lado:{t:'Te inclinas a un lado',c:'Cadera encima de las manos: empuja con la mano del lado al que caes.'},
    piernas:{t:'Piernas abiertas',c:'Junta las piernas y aprieta glúteos y aductores.'}
  },
  tips:{
    side:{t:'De lado (recomendado)',l:['Cámara perpendicular a ti, a la altura de la cadera.','A 3–4 m: que entren manos, cabeza y pies con margen.','Horizontal si puedes; si es vertical, que no corte los pies.','Mide banana, hombros, cadera y si te pasas de la vertical.']},
    front:{t:'De frente',l:['Cámara centrada justo delante de tus manos.','A la altura de la cadera, no desde el suelo.','Mismo margen: manos y pies dentro del encuadre.','Mide inclinación lateral, piernas, rodillas y codos.']}
  },
  analyze(fr,o){
    lastFd=1;
    return {res:fr.map(p=>!p?null:o.view==='front'?this.front(p):this.side(p))};
  },
  side(lm){
    const s=side(lm),S=lm[s.S],E=lm[s.E],W=lm[s.W],I=lm[s.I],H=lm[s.H],K=lm[s.K],A=lm[s.A];
    const len=dist(W,E)+dist(E,S)+dist(S,H)+dist(H,K)+dist(K,A);
    let fd=Math.sign(I.x-W.x);if(Math.abs(I.x-W.x)<len*.01)fd=lastFd;lastFd=fd||1;
    const elbow=ang(S,E,W),sh=ang(W,S,H),hip=ang(S,H,K),knee=ang(H,K,A);
    const lx=S.x+(A.x-S.x)*(H.y-S.y)/((A.y-S.y)||1),off=(H.x-lx)/len*(-lastFd);
    const tilt=Math.atan2(A.x-W.x,W.y-A.y)*180/Math.PI*lastFd;
    const on=A.y<H.y&&H.y<S.y&&W.y>S.y&&Math.abs(tilt)<25;
    const is=[];
    if(on){
      if(elbow<160)is.push('codos');if(sh<163)is.push('hombros');
      if(off>.045)is.push('banana');else if(hip<160)is.push('cadera');
      if(knee<162)is.push('rodillas');
      if(tilt>10)is.push('pasado');else if(tilt<-10)is.push('corto');
    }
    return {on,is,lm,s,fd:lastFd};
  },
  front(p){
    const Sh=mid(p[11],p[12]),Hp=mid(p[23],p[24]),A=mid(p[27],p[28]),Wr=mid(p[15],p[16]);
    const on=A.y<Hp.y&&Hp.y<Sh.y&&Wr.y>Sh.y;
    const len=dist(Wr,Sh)+dist(Sh,Hp)+dist(Hp,A)||1;
    const lean=Math.atan2(A.x-Wr.x,Wr.y-A.y)*180/Math.PI,hoff=(Hp.x-Wr.x)/len;
    const split=ang(p[27],Hp,p[28]),knee=Math.min(ang(p[23],p[25],p[27]),ang(p[24],p[26],p[28])),elbow=Math.min(ang(p[11],p[13],p[15]),ang(p[12],p[14],p[16]));
    const is=[];
    if(on){if(Math.abs(hoff)>.055||Math.abs(lean)>9)is.push('lado');if(split>30)is.push('piernas');if(knee<155)is.push('rodillas');if(elbow<145)is.push('codos')}
    return {on,is,lm:p,front:true};
  },
  ghost(r){
    const p=r.lm;
    if(r.front){
      const wl=p[15],wr=p[16];
      if(r.body){ // medidas estables (figure.js): cuerpo recto, manos en su sitio, izquierda y derecha sin cruzarse
        const b=r.body,by=(wl.y+wr.y)/2,cx=(wl.x+wr.x)/2,sg=b.sg,half=Math.max(b.sw/2,b.tor*.14),hw=half*.62,lg=half*.3;
        const sy=by-b.arm,hy=sy-b.tor,ky=hy-b.th,ay=ky-b.sh,q=(d,y)=>P(cx+sg*d,y);
        const g={15:q(-half*1.05,by),16:q(half*1.05,by),13:q(-half*1.03,by-b.arm/2),14:q(half*1.03,by-b.arm/2),11:q(-half,sy),12:q(half,sy),23:q(-hw,hy),24:q(hw,hy),25:q(-lg,ky),26:q(lg,ky),27:q(-lg*.75,ay),28:q(lg*.75,ay)};
        return {map:g,lines:CON.filter(([a,c])=>g[a]&&g[c]).map(([a,c])=>[g[a],g[c]]),joints:Object.values(g),head:P(cx,sy+b.tor*.3),hr:b.tor*.2,guide:cx};
      }
      const arm=(dist(p[15],p[13])+dist(p[13],p[11])+dist(p[16],p[14])+dist(p[14],p[12]))/2;
      const by=(wl.y+wr.y)/2,cx=(wl.x+wr.x)/2,half=Math.max(Math.abs(wl.x-wr.x)/2,arm*.15),sy=by-arm;
      const tor=dist(mid(p[11],p[12]),mid(p[23],p[24])),hw=Math.max(dist(p[23],p[24])/2,half*.6);
      const thigh=(dist(p[23],p[25])+dist(p[24],p[26]))/2,shin=(dist(p[25],p[27])+dist(p[26],p[28]))/2;
      const hy=sy-tor,ky=hy-thigh,ay=ky-shin,lg=hw*.45;
      const g={15:P(cx-half,by),16:P(cx+half,by),13:P(cx-half,by-arm/2),14:P(cx+half,by-arm/2),11:P(cx-half,sy),12:P(cx+half,sy),23:P(cx-hw,hy),24:P(cx+hw,hy),25:P(cx-lg,ky),26:P(cx+lg,ky),27:P(cx-lg*.75,ay),28:P(cx+lg*.75,ay)};
      return {map:g,lines:CON.filter(([a,b])=>g[a]&&g[b]).map(([a,b])=>[g[a],g[b]]),joints:Object.values(g),head:P(cx,sy+arm*.28),hr:half*.42,guide:cx};
    }
    const s=r.s,S=p[s.S],E=p[s.E],W=p[s.W],I=p[s.I],H=p[s.H],K=p[s.K],A=p[s.A],up=(a,l)=>({x:a.x,y:a.y-l});
    const b=r.body,e=up(W,b?b.fa:dist(W,E)),sh=up(e,b?b.ua:dist(E,S)),h=up(sh,b?b.tor:dist(S,H)),k=up(h,b?b.th:dist(H,K)),a=up(k,b?b.sh:dist(K,A));
    return {map:{[s.W]:W,[s.E]:e,[s.S]:sh,[s.H]:h,[s.K]:k,[s.A]:a},lines:[[{x:W.x+r.fd*dist(W,I),y:W.y},W,e,sh,h,k,a]],joints:[W,e,sh,h,k,a],head:{x:sh.x-r.fd*dist(S,W)*.12,y:sh.y+dist(S,W)*.38},hr:Math.max(10,dist(S,W)*.2),guide:W.x};
  },
  user(r){if(r.front)return userLines(r.lm);const p=r.lm,s=r.s;return [[p[s.I],p[s.W],p[s.E],p[s.S],p[s.H],p[s.K],p[s.A]]]},
  figs(res,rate){
    let best=0,run=0,gap=0;res.forEach(r=>{if(r&&r.on){run+=1+gap;gap=0;best=Math.max(best,run)}else if(run&&gap<2)gap++;else{run=0;gap=0}});
    const on=res.filter(r=>r&&r.on),good=on.filter(r=>!r.is.length);
    return [{v:on.length?(best/rate).toFixed(1)+' s':'—',l:'Mejor tiempo invertido',k:'hold',n:best/rate},{v:on.length?Math.round(good.length/on.length*100)+'%':'—',l:'Del tiempo invertido con buena línea',k:'good',n:on.length?good.length/on.length*100:null}];
  }
};

// ================= CALISTENIA =================
const EX={
  push:{n:'Flexiones',ang:'elbow',ext:150,att:135,depth:100,tips:'De lado, a la altura del suelo-cadera, con todo el cuerpo dentro.'},
  pull:{n:'Dominadas',ang:'elbow',ext:150,att:135,depth:80,tips:'De lado o de frente, con la barra y los pies dentro del encuadre.'},
  dip:{n:'Fondos',ang:'elbow',ext:150,att:135,depth:95,tips:'De lado, que se vea el codo durante toda la bajada.'},
  squat:{n:'Sentadillas',ang:'knee',ext:160,att:140,depth:100,tips:'De lado para profundidad y torso; de frente para rodillas hacia dentro.'}
};
const cali={
  id:'cali',name:'Calistenia',views:true,
  hint:'Cuento tus repeticiones y reviso rango de movimiento, tempo y compensaciones en flexiones, dominadas, fondos y sentadillas.',
  idle:['Entre repeticiones','Las correcciones se miden durante cada repetición.'],
  good:['Buena repetición','Rango y posición correctos.'],
  activeName:'en repetición',
  sub:Object.entries(EX).map(([id,e])=>({id,l:e.n})),
  rate:()=>15,maxDur:120,minSeg:.2,
  ISS:{
    rom:{t:'Poco rango',c:'Baja más: completa el recorrido de cada repetición.'},
    barbilla:{t:'La barbilla no pasa la barra',c:'Tira hasta que la barbilla quede por encima de las manos.'},
    extension:{t:'No extiendes del todo',c:'Estira los brazos abajo del todo antes de la siguiente.'},
    rapido:{t:'Bajas demasiado rápido',c:'Controla la bajada: cuenta 2 segundos.'},
    cadera_caida:{t:'Cadera caída',c:'Aprieta glúteos y abdomen: hombros, cadera y tobillos en línea.'},
    cadera_alta:{t:'Cadera alta',c:'Baja la cadera hasta alinear hombros, cadera y tobillos.'},
    balanceo:{t:'Balanceo',c:'Piernas quietas y abdomen activo: sin impulso.'},
    pecho:{t:'Torso muy inclinado',c:'Pecho arriba: mantén la espalda más vertical.'},
    valgo:{t:'Rodillas hacia dentro',c:'Empuja las rodillas hacia fuera, en línea con los pies.'}
  },
  tips:{
    side:{t:'De lado',l:['Cámara perpendicular, a la altura de la cadera.','Que entren manos, cabeza y pies en toda la repetición.','Para flexiones y fondos: cámara cerca del suelo.','Mide rango, tempo, línea del cuerpo y torso.']},
    front:{t:'De frente',l:['Cámara centrada delante de ti.','Útil en sentadillas (rodillas) y dominadas (balanceo).','Todo el cuerpo dentro, también la barra.','Mide rodillas hacia dentro y balanceo.']}
  },
  analyze(fr,o){
    const ex=EX[o.sub]||EX.push,rate=o.rate;
    const prim=fr.map(p=>{if(!p)return null;
      if(ex.ang==='elbow')return o.view==='front'?(ang(p[11],p[13],p[15])+ang(p[12],p[14],p[16]))/2:(s=>ang(p[s.S],p[s.E],p[s.W]))(side(p));
      return o.view==='front'?Math.min(ang(p[23],p[25],p[27]),ang(p[24],p[26],p[28])):(s=>ang(p[s.H],p[s.K],p[s.A]))(side(p));});
    const reps=repCount(prim,ex.ext,ex.att);
    const res=fr.map(p=>p?{on:false,is:[],lm:p,fix:[]}:null);
    reps.forEach((r,n)=>{
      r.n=n+1;r.down=(r.iMin-r.a)/rate;r.up=(r.b-r.iMin)/rate;r.notes=[];
      const pm=fr[r.iMin];
      let ok=r.min<=ex.depth;
      if(o.sub==='pull'&&pm){const chin=pm[0].y<(pm[15].y+pm[16].y)/2;if(!chin){ok=false;r.notes.push('barbilla')}}
      if(o.sub==='squat'&&o.view!=='front'&&pm){const s=side(pm);ok=pm[s.H].y>=pm[s.K].y-dist(pm[s.H],pm[s.K])*.15}
      if(!ok&&!r.notes.includes('barbilla'))r.notes.push('rom');
      if(r.down<.6)r.notes.push('rapido');
      for(let i=r.a;i<=r.b;i++){const x=res[i];if(!x)continue;x.on=true;x.rep=n;
        const p=x.lm;
        if(o.view!=='front'&&o.sub==='push'){const s=side(p),S=p[s.S],H=p[s.H],A=p[s.A],len=dist(S,A)||1;const ly=S.y+(A.y-S.y)*(H.x-S.x)/((A.x-S.x)||1);const d=(H.y-ly)/len;if(d>.06)x.is.push('cadera_caida');else if(d<-.07)x.is.push('cadera_alta')}
        if(o.sub==='pull'){const s=side(p);if(ang(p[s.S],p[s.H],p[s.K])<150)x.is.push('balanceo')}
        if(o.sub==='squat'){
          if(o.view==='front'){if(valgus(p).some(v=>v>.06))x.is.push('valgo')}
          else{const s=side(p),lean=Math.abs(Math.atan2(p[s.S].x-p[s.H].x,p[s.H].y-p[s.S].y)*180/Math.PI);if(lean>50)x.is.push('pecho')}
        }
      }
      const tag=(k,a,b)=>{for(let i=Math.max(r.a,a);i<=Math.min(r.b,b);i++)if(res[i]&&!res[i].is.includes(k))res[i].is.push(k)};
      if(r.notes.includes('rom'))tag('rom',r.iMin-Math.round(.3*rate),r.iMin+Math.round(.3*rate));
      if(r.notes.includes('barbilla'))tag('barbilla',r.iMin-Math.round(.3*rate),r.iMin+Math.round(.3*rate));
      if(r.notes.includes('rapido'))tag('rapido',r.a,r.iMin);
      for(let i=r.a;i<=r.b;i++)if(res[i])res[i].is.forEach(k=>{if(!r.notes.includes(k))r.notes.push(k)});
      r.ok=!r.notes.length;
    });
    // extensión incompleta entre reps (dominadas/fondos): el ángulo máximo entre reps no llega a ext+15
    if(o.sub==='pull'||o.sub==='dip')for(let k=1;k<reps.length;k++){let mx=0;for(let i=reps[k-1].iMin;i<reps[k].iMin;i++)if(prim[i]!=null)mx=Math.max(mx,prim[i]);if(mx<ex.ext+12){reps[k].notes.push('extension');reps[k].ok=false}}
    reps.forEach(r=>r.notes=[...new Set(r.notes)]);
    return {res,reps};
  },
  ghost(r){
    const p=clone(r.lm);
    if(r.is.includes('cadera_caida')||r.is.includes('cadera_alta')){const s=side(p);[s.H,s.H===23?24:23].forEach(h=>p[h]=onLine(p[h],p[s.S],p[s.A]));[s.K,s.K===25?26:25].forEach(k=>p[k]=onLine(p[k],p[s.S],p[s.A]))}
    if(r.is.includes('valgo'))[[23,25,27],[24,26,28]].forEach(([h,k,a])=>p[k]=onLine(p[k],p[h],p[a]));
    if(r.is.includes('balanceo')){const s=side(p),S=p[s.S],H=p[s.H],dx=H.x-S.x,dy=H.y-S.y,l=Math.hypot(dx,dy)||1;[[25,23],[26,24],[27,25],[28,26]].forEach(([j,par])=>{const d=dist(r.lm[j],r.lm[par]);p[j]={x:p[par].x+dx/l*d,y:p[par].y+dy/l*d}})}
    if(r.is.includes('pecho')){const s=side(p),H=p[s.H],lean=Math.atan2(p[s.S].x-H.x,H.y-p[s.S].y)*180/Math.PI,target=Math.sign(lean)*35,da=-(target-lean);[0,7,8,11,12,13,14,15,16,19,20].forEach(i=>p[i]=rot(p[i],H,-da))}
    return ghostOf(r.lm,p);
  },
  figs(res,rate,out){
    const reps=out.reps||[],ok=reps.filter(r=>r.ok).length;
    const avg=k=>reps.length?(reps.reduce((a,r)=>a+r[k],0)/reps.length):0;
    return [{v:reps.length?`${ok} / ${reps.length}`:'0',l:'Repeticiones completas / total',k:'reps',n:reps.length},
      {v:reps.length?`${avg('down').toFixed(1)} s · ${avg('up').toFixed(1)} s`:'—',l:'Tempo medio: bajada · subida',k:'tempo',n:reps.length?avg('down'):null}];
  }
};
function valgus(p){ // desviación hacia dentro de cada rodilla, normalizada por la pierna
  const midx=(p[23].x+p[24].x)/2;
  return [[23,25,27],[24,26,28]].map(([h,k,a])=>{const H=p[h],K=p[k],A=p[a];const lx=H.x+(A.x-H.x)*(K.y-H.y)/((A.y-H.y)||1);const inward=Math.sign(midx-lx)||1;return (K.x-lx)*inward/(dist(H,K)+dist(K,A)||1)});
}

// ================= RODILLA =================
const knee={
  id:'knee',name:'Rodilla',views:true,
  hint:'Vigila la técnica de tus ejercicios de rodilla: rodilla hacia dentro, cuánto la doblas, simetría entre piernas y el límite de flexión que te marque tu fisio.',
  idle:['Entre repeticiones','Las correcciones se miden durante cada repetición.'],
  good:['Buena técnica','Rodilla alineada y dentro de tu límite.'],
  activeName:'en repetición',
  sub:[{id:'squat',l:'Sentadilla'},{id:'lunge',l:'Zancada'},{id:'step',l:'Subida a escalón'},{id:'other',l:'Otro'}],
  limit:true,
  rate:()=>15,maxDur:120,minSeg:.2,
  note:'Los ejercicios y el límite de flexión los decide tu fisio o médico. Esto solo vigila que los respetes con buena técnica.',
  ISS:{
    valgoI:{t:'Rodilla izquierda hacia dentro',c:'Empuja la rodilla izquierda hacia fuera, en línea con el segundo dedo del pie.'},
    valgoD:{t:'Rodilla derecha hacia dentro',c:'Empuja la rodilla derecha hacia fuera, en línea con el segundo dedo del pie.'},
    limite:{t:'Pasas tu límite de flexión',c:'Para antes: no dobles más de lo que te indicó tu fisio.'},
    asimetria:{t:'Asimetría entre piernas',c:'Iguala la bajada: reparte el peso en las dos piernas.'},
    rapido:{t:'Bajas demasiado rápido',c:'Controla la bajada: cuenta 2–3 segundos.'}
  },
  tips:{
    front:{t:'De frente (rodilla hacia dentro)',l:['Cámara delante de ti, a la altura de la rodilla.','Que se vean caderas, rodillas y pies.','Pantalón corto o ajustado ayuda a ver la rodilla.','Mide valgo y simetría entre piernas.']},
    side:{t:'De lado (flexión)',l:['Cámara perpendicular, a la altura de la rodilla.','Que se vea la pierna que trabaja entera.','A 2–3 m, cámara fija.','Mide cuánto doblas la rodilla y tu límite.']}
  },
  analyze(fr,o){
    const rate=o.rate,lim=o.limit>0?o.limit:null;
    const flexL=fr.map(p=>p?180-ang(p[23],p[25],p[27]):null),flexR=fr.map(p=>p?180-ang(p[24],p[26],p[28]):null);
    const kneeMin=fr.map((p,i)=>p?180-Math.max(flexL[i],flexR[i]):null);
    const reps=repCount(kneeMin,165,140);
    const res=fr.map(p=>p?{on:false,is:[],lm:p}:null);
    reps.forEach((r,n)=>{
      r.n=n+1;r.down=(r.iMin-r.a)/rate;r.up=(r.b-r.iMin)/rate;r.notes=[];
      let mL=0,mR=0;for(let i=r.a;i<=r.b;i++){if(flexL[i]!=null){mL=Math.max(mL,flexL[i]);mR=Math.max(mR,flexR[i])}}
      r.flexL=mL;r.flexR=mR;
      if(o.view==='front'&&o.sub==='squat'&&Math.abs(mL-mR)>15)r.notes.push('asimetria');
      if(r.down<.8)r.notes.push('rapido');
      for(let i=r.a;i<=r.b;i++){const x=res[i];if(!x)continue;x.on=true;x.rep=n;
        if(o.view==='front'){const v=valgus(x.lm);if(v[0]>.06)x.is.push('valgoI');if(v[1]>.06)x.is.push('valgoD')}
        if(lim&&Math.max(flexL[i],flexR[i])>lim)x.is.push('limite');
        if(r.notes.includes('rapido')&&i<=r.iMin)x.is.push('rapido');
        if(r.notes.includes('asimetria')&&Math.abs(i-r.iMin)<=rate*.3)x.is.push('asimetria');
      }
      for(let i=r.a;i<=r.b;i++)if(res[i])res[i].is.forEach(k=>{if(!r.notes.includes(k))r.notes.push(k)});
      r.ok=!r.notes.length;
    });
    const all=fr.map((p,i)=>p?Math.max(flexL[i],flexR[i]):0);
    return {res,reps,maxL:Math.max(0,...flexL.filter(x=>x!=null)),maxR:Math.max(0,...flexR.filter(x=>x!=null)),maxAll:Math.max(0,...all)};
  },
  ghost(r,o){
    const p=clone(r.lm);
    if(r.is.includes('valgoI'))p[25]=onLine(p[25],p[23],p[27]);
    if(r.is.includes('valgoD'))p[26]=onLine(p[26],p[24],p[28]);
    return ghostOf(r.lm,p);
  },
  figs(res,rate,out,o){
    const reps=out.reps||[],valg=res.filter(r=>r&&r.on&&(r.is.includes('valgoI')||r.is.includes('valgoD'))).length,on=res.filter(r=>r&&r.on).length;
    const f=[{v:`${Math.round(out.maxL)}° · ${Math.round(out.maxR)}°`,l:'Flexión máxima: izquierda · derecha',k:'flex',n:out.maxAll},
      {v:String(reps.length),l:'Repeticiones',k:'reps',n:reps.length}];
    if(o.view==='front')f.push({v:on?Math.round(valg/on*100)+'%':'—',l:'Del tiempo con rodilla hacia dentro',k:'valgo',n:on?valg/on*100:null});
    return f;
  }
};

// ================= POSTURA DJ =================
const dj={
  id:'dj',name:'Postura DJ',views:true,
  hint:'Sube una grabación de tu sesión pinchando (puede ser larga) y te digo cuánto tiempo pasas con el cuello adelantado, encorvado o con los hombros subidos.',
  idle:['Sin detección','No veo cabeza y hombros en este momento.'],
  good:['Buena postura','Cabeza encima de los hombros y espalda recta.'],
  activeName:'detectado',
  rate:d=>d<=600?4:d<=3600?1:.5,maxDur:3*3600,minSeg:8,
  ISS:{
    cuello:{t:'Cuello adelantado',c:'Sube la mirada: acerca o eleva los decks/pantalla y lleva la cabeza encima de los hombros.'},
    encorvado:{t:'Te encorvas sobre la mesa',c:'Espalda recta: dobla un poco las rodillas o sube la mesa en vez de inclinarte.'},
    hombros:{t:'Hombros subidos',c:'Baja los hombros lejos de las orejas y suelta el trapecio.'},
    brazos:{t:'Codos muy cerrados',c:'Mesa alta o muy cerca: separa un paso o baja la altura para abrir los codos.'}
  },
  tips:{
    side:{t:'De lado (recomendado)',l:['Cámara a un lado de la mesa, a 2–3 m.','Que se vean cabeza, hombros, brazos y cadera.','Cámara fija durante toda la sesión.','Mide cuello adelantado, espalda y codos.']},
    front:{t:'De frente',l:['Cámara detrás de los decks, apuntando a ti.','Que se vean cabeza, hombros y brazos.','No tapes la cámara con la pantalla.','Mide hombros subidos y codos.']}
  },
  analyze(fr,o){
    const res=fr.map(p=>{if(!p)return null;if(vis(p,11)<.4&&vis(p,12)<.4)return null;const is=[];
      const sw=dist(p[11],p[12]);
      const elbow=Math.min(ang(p[11],p[13],p[15]),ang(p[12],p[14],p[16]));
      if(o.view==='front'){
        const ys=((p[11].y+p[12].y)/2-(p[7].y+p[8].y)/2)/(sw||1);if(ys<.3)is.push('hombros');
      }else{
        const s=side(p),Ea=p[s.Ea],S=p[s.S],H=p[s.H];
        const neck=Math.abs(Math.atan2(Ea.x-S.x,S.y-Ea.y)*180/Math.PI);if(neck>30)is.push('cuello');
        if(vis(p,s.H)>.5){const tr=Math.abs(Math.atan2(S.x-H.x,H.y-S.y)*180/Math.PI);if(tr>22)is.push('encorvado')}
      }
      if(elbow<65)is.push('brazos');
      return {on:true,is,lm:p,s:side(p)};});
    return {res};
  },
  ghost(r,o){
    const p=clone(r.lm);
    if(o.view!=='front'){
      const s=r.s;
      if(r.is.includes('encorvado')){const H=p[s.H],S=p[s.S],a=Math.atan2(S.x-H.x,H.y-S.y)*180/Math.PI;const da=-(a-Math.sign(a)*8);[0,7,8,11,12,13,14,15,16,19,20].forEach(i=>p[i]=rot(p[i],H,da))}
      if(r.is.includes('cuello')){const S=p[s.S],Ea=p[s.Ea],a=Math.atan2(Ea.x-S.x,S.y-Ea.y)*180/Math.PI;const da=-(a-Math.sign(a)*10);[0,7,8].forEach(i=>p[i]=rot(p[i],S,da))}
    }
    if(r.is.includes('hombros')){const sw=dist(p[11],p[12]);[11,12].forEach(i=>p[i]={x:p[i].x,y:p[i].y+sw*.15})}
    return ghostOf(r.lm,p,{neck:true});
  },
  figs(res,rate){
    const on=res.filter(r=>r&&r.on),good=on.filter(r=>!r.is.length);
    let best=0,run=0;res.forEach(r=>{if(r&&r.is.length){run++;best=Math.max(best,run)}else run=0});
    const mins=s=>s>=60?Math.round(s/60)+' min':Math.round(s)+' s';
    return [{v:on.length?Math.round(good.length/on.length*100)+'%':'—',l:'Del tiempo con buena postura',k:'good',n:on.length?good.length/on.length*100:null},
      {v:mins(best/rate),l:'Racha más larga con mala postura',k:'streak',n:best/rate}];
  }
};

const ISSJ={codos:[13,14],hombros:[11,12],banana:[23,24],cadera:[23,24],rodillas:[25,26],pasado:[27,28,25,26],corto:[27,28,23,24],lado:[23,24,27,28],piernas:[25,26,27,28],
  rom:[13,14,25,26],barbilla:[0,13,14],extension:[13,14],rapido:[],cadera_caida:[23,24],cadera_alta:[23,24],balanceo:[25,26,27,28],pecho:[11,12],valgo:[25,26],
  valgoI:[25],valgoD:[26],limite:[25,26],asimetria:[25,26],cuello:[0,7,8],encorvado:[11,12],brazos:[13,14]};
window.CTModes={ISSJ,hand,cali,knee,dj,detectView,CON,HEADCON,ang,dist,mid};
})();
