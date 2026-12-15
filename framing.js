// Diagramas en planta y encuadre desde el objetivo.
window.framing=(g,front,setupOnly=false)=>{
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
 // La escena muestra la preparación de pie antes de iniciar la vertical.
 const standing=front?`
 <g transform="translate(275 23)">
 <path fill="#c47b55" d="M-6 17l1 12 14 1-3-18Z"/>
 <path fill="#efa67a" d="M-9 6l-1 5-3 4 3 1q0 9 9 6l8-6 2-11Z"/>
 <path fill="#222334" d="M-10 9Q-15 3-8 1Q8-5 11 6L8 18 2 16 1 11-3 13-4 7Z"/>
 <circle cx="-7" cy="12" r="1"/><path d="M-17 12h-37l7-5m-7 5 7 5" fill="none" stroke="#ffbf84" stroke-width="2"/>
 <path fill="#b7674e" d="M-9 90L4 91 1 119-4 150H-10L-11 121Z"/>
 <path fill="#efab80" d="M-1 88L11 90 9 121Q12 129 7 150H1L-1 121Z"/>
 <path fill="#163b64" d="M-14 70L11 69Q17 82 11 104L-13 103Z"/>
 <path fill="#407bc4" d="M-7 74L12 72 11 104H-5Z"/>
 <path fill="#ff8639" d="M-4 24Q11 20 13 34L10 54 14 76H-14L-12 57Q-20 37-4 24Z"/>
 <path fill="#ed976a" d="M-4 41H7L5 60-3 84-3 94Q-10 93-9 84L-5 57Z"/>
 <path fill="#ffaf62" d="M-6 43Q-8 23 4 27Q11 28 9 44Z"/>
 <path fill="#ecf6ff" d="M-12 146H-4V154H-23Q-23 150-12 146M0 146H8V154H-10Q-10 151 0 146"/>
 </g>`:`
 <g transform="translate(269 23)">
 <path fill="#cc7651" d="M-5 18V29H5V18Z"/>
 <path fill="#f5b284" d="M-10 7Q-10 23 0 23Q10 23 10 7Z"/>
 <path fill="#242434" d="M-9 14Q-16 4-8 1Q-2-3 4 0Q15-1 9 14L6 7-5 8Z"/>
 <path d="M-5 12h1m8 0h1" stroke="#192535" stroke-width="2" stroke-linecap="round"/>
 ${[1,-1].map(d=>`<g transform="scale(${d} 1)">
 <path fill="#e9996d" d="M15 39L25 38 26 60 25 83Q29 94 21 95L19 83 17 61Z"/>
 <path fill="#f6b386" d="M3 95H17L16 118Q20 126 15 144L16 151H9L7 130 6 118Z"/>
 <path fill="#e1effa" d="M8 146L17 146Q26 152 23 154H7Z"/>
 <path fill="#3b76b5" d="M-1 72L16 71 19 104 3 104 0 88Z"/>
 <path fill="#ff903d" d="M-1 29L6 24Q24 26 25 32L28 44 16 47 14 61 17 77H-1Z"/>
 <path fill="#d9622a" d="M17 39L14 61 17 76H9Z"/>
 </g>`).join('')}
 </g>`;
 const setup=`<svg class="setup" viewBox="0 0 340 213" role="img" aria-label="Teléfono a 3–4 metros, lente horizontal a la altura de tu cadera. ${front?'Frente al lente':'Tu hombro apunta al teléfono'}">
 <defs><linearGradient id="room" x2="0" y2="1"><stop stop-color="#10243b"/><stop offset="1" stop-color="#234465"/></linearGradient>
 <linearGradient id="beam"><stop stop-color="#63e1fb" stop-opacity=".4"/><stop offset="1" stop-color="#63e1fb" stop-opacity=".04"/></linearGradient></defs>
 <rect width="340" height="213" fill="url(#room)"/>
 <path d="M0 165H340V213H0Z" fill="#0e243b"/><path d="M0 165H340M0 180H340M0 201H340M92 165L42 213M166 165V213M236 165L296 213" fill="none" stroke="#33526c"/>
 <path d="M52 98L274 7V183Z" fill="url(#beam)" stroke="#7adcf74a"/>
 <ellipse cx="270" cy="177" rx="41" ry="5" fill="#08192d"/>
 <path d="M46 118V178M22 177L46 127 70 177" fill="none" stroke="#b0cadd" stroke-width="4" stroke-linecap="round"/>
 <rect x="32" y="84" width="21" height="40" rx="5" stroke="#d0e9fb" stroke-width="2" fill="#08182b"/>
 <rect x="35" y="88" width="13" height="30" rx="2" fill="#446886"/>
 <path d="M45 79V58" stroke="#90dff2" stroke-dasharray="3 3"/>
 <path d="M58 98H242" stroke="#72efff" stroke-width="2" stroke-dasharray="5 4"/>
 <path d="M230 91L242 98 230 105" stroke="#72efff" stroke-width="3" fill="none"/>
 <circle cx="53" cy="98" r="6" stroke="#83eaff" stroke-width="3" fill="#12253e"/>
 ${standing}
 <path d="M46 193H137M202 193H270M52 188L46 193 52 198M264 188L270 193 264 198" stroke="#bdd3e4" stroke-width="1.5" fill="none"/>
 <g fill="white" text-anchor="middle" font-weight="700" font-size="14">
 <text x="45" y="50">Móvil</text><text x="270" y="17" fill="#ffbf84">Tú</text>
 <text x="145" y="88" fill="#a0f6ff">Altura de la cadera</text><text x="169" y="198" font-size="16">3–4 m</text></g>
 </svg>`;
 if(setupOnly)return setup.replaceAll('room','liveRoom').replaceAll('beam','liveBeam');
 const example=(type,label,transform)=>{
  const good=type==='ok',edge=type==='top'?0:210;
  const hue=good?'#18865d':'#cf394d';
  return `<figure class="sample sample-${type}"><svg viewBox="0 0 180 210" role="img" aria-label="${g.t} ${front?'de frente':'de perfil'} · ${label}">
  <rect width="180" height="210" fill="#e6eff5"/>
  <g transform="${transform}"><path d="M-60 190H240V300H-60Z" fill="#b6cad9"/><ellipse cx="90" cy="190" rx="51" ry="3" fill="#99b2c4"/>${person}${props}</g>
  ${good?'<path d="M10 30V10H30M150 10H170V30M10 180V200H30M150 200H170V180" stroke="#19845e" stroke-width="4" fill="none"/>':
  `<rect y="${edge?183:0}" width="180" height="27" fill="#fa364e44"/><path d="M0 ${edge?201:9}h180" stroke="${hue}" stroke-width="5" stroke-dasharray="9 6"/>`}
  <circle cx="27" cy="41" r="18" fill="${hue}"/>
  <path d="${good?'M18 41L25 48 37 34':'M19 33L35 49M35 33L19 49'}" stroke="white" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </svg><figcaption>${label}</figcaption></figure>`
 };
 const topLabel=hand?'Sin pies':key==='pull'?'Sin barra':'Sin cabeza';
 const bottomLabel=hand?'Sin manos':key==='push'?'Sin apoyo':'Sin pies';
 const upper={push:120,dip:25,squat:78,lunge:78,pull:14,hand:17}[key]||36;
 const lower=key==='dip'?150:188;
 const setupText=front?'Mira al móvil de frente. Centra la cadera en la imagen.':'Gira de lado. Deja un hombro hacia el móvil.';
 return `<div class="angles"><button data-angle="side" aria-pressed="${!front}">De lado · 90°</button>${['push','dip'].includes(key)?'':'<button data-angle="front" aria-pressed="'+front+'">De frente · 0°</button>'}</div>
 <div class="visualGuide">
 <section><strong>1 · ${hand?'Antes de la vertical':'Coloca el móvil'}</strong>
 ${hand?setup:plan}<p>${hand?setupText:axis+' Apunta a '+target+'.'}</p></section>
 <section><strong>2 · Así se ve en pantalla</strong>
 <div class="examples">${example('ok','Completo','translate(0 0)')}${example('top',topLabel,'translate(0 -'+(upper+(key==="push"?14:24))+')')}${example('bottom',bottomLabel,'translate(0 '+(key==="push"?35:238-lower)+')')}</div>
 <p>${hand?'Si se cortan los pies o las manos, aleja el móvil.':(key==='push'?'Lente a 20–40 cm del suelo.':'Lente a la altura '+(height.startsWith('pecho')?'del ':'de la ')+height+'.')+' Deja margen para todo el movimiento.'}</p></section>
 </div>
 ${hand?`<details class="overhead"><summary>Ver desde arriba · ${front?'0°':'90°'}</summary>${plan}<p>${axis}</p></details>`:''}`
}
