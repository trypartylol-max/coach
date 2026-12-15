// Proyección ortográfica de una escena en metros con rotación horizontal.
window.mountOrbit=front=>{
 const cv=document.querySelector('#orbit'),slider=document.querySelector('#spin');
 const ctx=cv.getContext('2d'),tau=2*Math.PI,tilt=.32;
 let angle=.48;
 function draw(){
  const c=Math.cos(angle),s=Math.sin(angle),faces=[];
  const project=([x,y,z])=>{
   const u=c*x-s*z,v=s*x+c*z;
   return [320+108*u,192-108*(y-1.05)*Math.cos(tilt)+108*v*Math.sin(tilt),v*Math.cos(tilt)+(y-1.05)*Math.sin(tilt)]
  };
  function path(points,fill,line,width=1){
   ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
   if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
   if(line){ctx.lineWidth=width;ctx.strokeStyle=line;ctx.stroke()}
  }
  function poly(pts,color){
   const p=pts.map(project);faces.push({p,color,z:p.reduce((v,a)=>v+a[2],0)/p.length})
  }
  function solid(center,radius,hue,sat,light,turn=0){
   const [x,y,z]=center,[rx,ry,rz]=radius;
   const point=(i,j)=>{
    const a=tau*i/16,b=Math.PI*(j/10-.5),u=rx*Math.cos(a)*Math.cos(b),v=rz*Math.sin(a)*Math.cos(b);
    return [x+u*Math.cos(turn)-v*Math.sin(turn),y+ry*Math.sin(b),z+v*Math.cos(turn)+u*Math.sin(turn)]
   };
   for(let i=0;i<16;i++)for(let j=0;j<10;j++){
    const luminance=light+12*Math.sin((i+.5)*tau/16+turn+angle)*Math.cos(Math.PI*(j/10-.5))+10*(j/10-.5);
    poly([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],'hsl('+hue+','+sat+'%,'+luminance+'%)')
   }
  }
  ctx.clearRect(0,0,640,380);
  for(let i=-5;i<=5;i++){
   path([project([i/2,0,-2.5]),project([i/2,0,2.5])],null,'#28425d');
   path([project([-2.5,0,i/2]),project([2.5,0,i/2])],null,'#28425d')
  }
  const lens=[-1.63,1.03,0],x=1.75;
  for(const y of [0,2.23])path([project(lens),project([x,y,-.69]),project([x,y,.69])],'#4ac9f529','#4ac9f56b');
  for(const z of [-.69,.69])path([project(lens),project([x,0,z]),project([x,2.23,z])],'#4ac9f512','#4ac9f56b');
  ctx.setLineDash([8,7]);path([project(lens),project([x,1.03,0])],null,'#77edff',3);ctx.setLineDash([]);
  const rot=front?Math.PI/2:0;
  function body(u,y,v,a,b,d,color){
   solid([x+u*Math.cos(rot)-v*Math.sin(rot),y,v*Math.cos(rot)+u*Math.sin(rot)],[a,b,d],...color,rot)
  }
  const skin=[23,66,61],shirt=[22,88,49],shorts=[215,63,39],hair=[20,21,17];
  body(0,.45,.035,.102,.132,.107,skin);body(0,.40,0,.107,.093,.097,hair);
  body(0,.45,.14,.025,.033,.03,skin);body(0,.57,0,.07,.1,.065,skin);
  body(0,.73,0,.212,.195,.126,shirt);body(0,.945,0,.154,.218,.11,shirt);
  body(0,1.11,0,.171,.132,.124,shorts);
  for(const sign of [-1,1]){
   const u=sign*.198;
   body(u,.505,0,.064,.186,.066,skin);body(u,.195,0,.048,.176,.055,skin);
   body(u,.035,.063,.057,.036,.117,skin);
   body(.085*sign,1.305,0,.091,.228,.103,shorts);
   body(.079*sign,1.502,0,.071,.13,.07,skin);
   body(.066*sign,1.751,0,.063,.232,.074,skin);
   body(.057*sign,1.973,.015,.05,.137,.053,skin)
  }
  for(const z of [-.24,.24])path([project([-1.75,0,z]),project([-1.75,.85,0])],null,'#adc4d7',5);
  path([project([-1.98,0,0]),project([-1.75,.85,0])],null,'#adc4d7',5);
  for(const a of [-1.79,-1.71])poly([[a,.82,-.12],[a,.82,.12],[a,1.21,.12],[a,1.21,-.12]],'#abc5db');
  for(const z of [-.12,.12])poly([[-1.79,.82,z],[-1.71,.82,z],[-1.71,1.21,z],[-1.79,1.21,z]],'#6485a2');
  solid(lens,[.085,.066,.068],185,88,47);
  faces.sort((a,b)=>a.z-b.z).forEach(f=>path(f.p,f.color,f.color,.7));
  ctx.textAlign='center';ctx.font='bold 22px system-ui';
  for(const [pt,name,col] of [[[-1.75,1.49,0],'Cámara','#83eaff'],[[x,2.28,0],'Tú','#ffad68'],[[0,0,0],'3–4 m','#fff']]){
   const [a,b]=project(pt);ctx.fillStyle='#102640dc';ctx.fillRect(a-50,b-22,100,30);ctx.fillStyle=col;ctx.fillText(name,a,b)
  }
 }
 slider.oninput=()=>{angle=+slider.value*Math.PI/180;draw()};
 let last;
 cv.onpointerdown=e=>{last=e.clientX;cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{
  if(!cv.hasPointerCapture(e.pointerId))return;
  angle+=(e.clientX-last)*tau/cv.clientWidth;last=e.clientX;
  slider.value=(angle*180/Math.PI%360+360)%360;draw()
 };
 draw()
};
