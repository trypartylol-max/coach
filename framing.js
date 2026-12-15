// Diagramas en planta y encuadre desde el objetivo.
window.framing=(g,front)=>{
 const key=g.sub||g.id, knee=g.m==='knee', hand=key==='hand';
 const distance=hand||key==='pull'?'3–4 m':!knee&&key==='squat'?'3 m':'2–3 m';
 const height=knee||key==='squat'&&front?'rodilla':key==='push'?'20–40 cm del suelo':key==='pull'?'pecho al colgarte':key==='dj'?'pecho':'cadera';
 const target=knee?(key==='lunge'?'tu rodilla delantera':'tus rodillas'):key==='push'?'tu torso':key==='dj'||key==='pull'?'tu pecho':'tu cadera';
 const axis=front?'Colócate mirando al teléfono.': 'Ponte de perfil. Tu hombro derecho o izquierdo queda hacia el teléfono.';
 const skin='#e6a375',blue='#4794dc',navy='#203a60',orange='#ff8841';
 const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
 function limb(a,b,r,t,c){
   const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);
   return '<g transform="translate('+a+') rotate('+Math.atan2(y,x)*180/Math.PI+')">'+path(`M0 ${-r} Q${l*.45} ${-r*1.22} ${l} ${-t} a${t} ${t} 0 0 1 0 ${2*t} Q${l*.42} ${r*1.25} 0 ${r}a${r} ${r} 0 0 1 0 ${-2*r}`,c)+'</g>'
 }
 const pair=(a,b,c,r,t,u,col)=>limb(a,b,r,t,col)+limb(b,c,t,u,col);
 let person='',props='';
 for(const i of [-1,1]){
  const dx=front?i:0;
  let s=[90+dx*13,65],e=[90+dx*17,92],w=[91+dx*18,116],h=[90+dx*7,111],k=[90+dx*9,147],a=[90+dx*10,182],head=[90,46];
  if(hand){
    s=[90+dx*11,133];e=[90+dx*14,160];w=[90+dx*16,186];h=[90+dx*6,93];k=[90+dx*4,61];a=[90+dx*4,28];head=[front?90:97,151];
  }else if(key==='push'){
    s=[139,132];e=[138,159];w=[137,186];h=[94,148];k=[57,161];a=[20,177];head=[157,136];
  }else if(key==='pull'){
    e=[90+dx*20,43];w=[90+dx*26,19];props='<rect x="38" y="15" width="104" height="7" rx="3" fill="#7185a0"/>';
  }else if(key==='dip'){
    s=[94,51];e=[80,73];w=[88,99];h=[88,96];k=[90,133];a=[63,156];head=[99,32];props=path('M55 100H124V107H118V190H113V107H65V190H60V107H55Z','#74869a')
  }else if(key==='squat'||key==='lunge'){
    h=[front?90+dx*9:66,139];s=[front?90+dx*14:89,98];head=[front?90:98,79];k=[front?90+dx*23:105,149];a=[front?90+dx*23:90,182];
    if(key==='lunge'&&i<0){k=[front?75:48,172];a=[front?76:18,182]}
    e=[front?90+dx*16:116,100];w=[front?90+dx*9:141,98];
  }else if(key==='step'){
    if(i>0){k=[front?104:120,126];a=[front?104:119,156]}
    props=path('M85 163H149V190H85Z','#8ca1bc')
  }else if(key==='dj'){
    e=[front?90+dx*20:98,91];w=[front?90+dx*15:129,106];props=path(front?'M27 108H153V119H27Z':'M111 108H172V119H166V190H160V119H111Z','#7086a3')
  }
  person+=pair(h,k,a,9,5.6,3.6,i<0?'#335781':blue)+limb(a,[a[0]+(hand?0:front?dx*5:11),a[1]+(hand?-11:5)],4,3,navy);
  if(i===1){
   const center=front?[90,s[1]]:s;
   person+=limb(center,head,6,5,skin)+limb(center,front?[90,h[1]]:h,front?18:12,front?14:11,orange);
   person+='<g transform="translate('+head+') rotate('+(hand?180:0)+')"><ellipse rx="9" ry="11" fill="'+skin+'"/>'+path('M-9 4Q-16 -14 2 -12Q12 -12 10 -6L-4 -5L-6 3Z',navy)+(front?'<circle cx="-4" r="1"/><circle cx="4" r="1"/>':path('M8 -3L12 2H8Z',skin)+'<circle cx="6" r="1"/>')+'</g>';
  }
  person+=pair(s,e,w,5.6,4,2.9,i<0?'#bc774e':skin)+limb(w,[w[0]+(hand&&!front||key==='push'?9:0),w[1]+(hand?1:key==='pull'?-3:2)],3,2.6,skin)
 }
 const plan=`<svg viewBox="0 0 310 158" role="img" aria-label="Desde arriba, el lente apunta a ti a ${distance}">
 <defs><pattern id="tile" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#ffffff19"/></pattern></defs>
 <rect width="310" height="158" fill="#102640"/><rect width="310" height="158" fill="url(#tile)"/>
 <path d="M56 81L237 22V140Z" fill="#46c9dd22" stroke="#68deed66"/>
 <g fill="#fff" text-anchor="middle" font-size="13" font-weight="700"><text x="41" y="24">Cámara</text><text x="239" y="24" fill="#ffb576">Tú</text><text x="136" y="65" fill="#81e8f2">Apunta aquí</text><text x="138" y="118">${distance}</text></g>
 <rect x="29" y="48" width="24" height="66" rx="6" fill="#dae7f5"/><rect x="34" y="53" width="14" height="56" rx="3" fill="#34506d"/><circle cx="54" cy="81" r="7" fill="#103651" stroke="#81e8f2" stroke-width="3"/>
 <path d="M68 81H192M182 72L192 81L182 90" fill="none" stroke="#81e8f2" stroke-width="3"/>
 <g transform="translate(238 81) rotate(${front?-90:0})"><rect x="-32" y="-11" width="64" height="25" rx="12" fill="#ff8841"/><circle r="16" fill="#efb18c"/><path d="M-15 -6Q0 -24 15 -6Q22 18 0 18Q-20 17 -15 -6" fill="#442f28"/><path d="M-6 -25L0 -34L6 -25Z" fill="#ffb576"/></g>
 <text x="235" y="146" fill="#ffd3ad" font-size="13" text-anchor="middle">${front?'Frente al lente':'De perfil · 90°'}</text></svg>`;
 return `<div class="angles"><button data-angle="side" aria-pressed="${!front}">De lado · 90°</button>${['push','dip'].includes(key)?'':'<button data-angle="front" aria-pressed="'+front+'">De frente · 0°</button>'}</div>
 <div class="shots"><section><strong>1 · Desde arriba</strong>${plan}<p>${axis} ${hand?'Hazlo antes de invertirte.':''}</p></section>
 <section><strong>2 · Así te ve la cámara</strong><svg viewBox="0 0 180 210" role="img" aria-label="${g.t} ${front?'de frente':'de perfil'} con todo el cuerpo dentro de la imagen"><rect width="180" height="210" fill="#e2edf6"/><path d="M0 190H180V210H0Z" fill="#c4d8e9"/><path d="M8 25V8H25M155 8H172V25M8 185V202H25M155 202H172V185" fill="none" stroke="#507490" stroke-width="2"/>${person}${props}</svg><p>Lente a la altura de ${height}. Apunta a ${target} sin inclinar el móvil.</p></section></div>
 <p class="frameTip">${hand?'Deja espacio debajo de las manos y por encima de los pies. '+(front?'Comprueba la simetría de brazos y piernas.':'Debe verse el perfil completo, desde la muñeca hasta el tobillo.'):'Deja margen para todo el recorrido.'}</p>`
}
