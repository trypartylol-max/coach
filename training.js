(()=>{
 const $=CT.$, overlay=$('#liveOverlay'), camera=$('#liveCam'), review=$('#reviewLive');
 const storage='coach.live.metrics.1', prefs='coach.live.prefs.1';
 const names=['goal','freq','styleCoach','ghostLive','traffic','memory'];
 const goals={line:['codos','hombros','banana','cadera','lado','rodillas','piernas','pasado','corto'],balance:['lado','pasado','corto','cadera'],entry:['hombros','codos','corto','pasado','lado'],hold:['codos','hombros','rodillas','piernas']};
 const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}};
 let history=read(storage,[]),clips=[],timer,run,announce;
 const saved=read(prefs,{});
 for(const id of names){
  const el=$('#'+id);
  if(id in saved){
   if(el.type==='checkbox')el.checked=!!saved[id];
   else if([...el.options].some(o=>o.value===saved[id]))el.value=saved[id]
  }
  el.onchange=()=>{
   saved[id]=el.type==='checkbox'?el.checked:el.value;
   try{localStorage.setItem(prefs,JSON.stringify(saved))}catch{}
   progress()
  }
 }
 function priority(list,elapsed=0){
  const goal=$('#goal').value;
  const order=goal==='entry'&&elapsed>2000?goals.line:goals[goal];
  return order.find(k=>list.includes(k))||list[0]
 }
 function phrase(k,short){
  return ({tech:short,kind:'Vamos, '+short,calm:'Con calma, '+short,strict:'Ahora, '+short})[$('#styleCoach').value]
 }
 function progress(){
  const list=history.filter(x=>x.view===$('#progressAngle').value&&x.sec>=1); // <1 s = pérdida de seguimiento
  const today=list.filter(x=>new Date(x.date).toDateString()===new Date().toDateString());
  const recent=list.slice(-10),counts={};
  recent.forEach(x=>x.issues.forEach(k=>counts[k]=(counts[k]||0)+1));
  const top=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0];
  $('#pattern').textContent=top&&counts[top]>=2?CTModes.hand.ISS[top].t+' en '+counts[top]+' de los últimos '+recent.length+' intentos. '+CTModes.hand.ISS[top].c:list.length?'Aún no hay un error repetido en los últimos intentos.':'Todavía no hay intentos guardados desde este ángulo.';
  const best=list.reduce((b,x)=>!b||x.clean>b.clean?x:b,null);
  $('#compareLive').hidden=!list.length;
  $('#compareLive').innerHTML=[['Primero',list[0]],['Mejor',best],['Último de hoy',today[today.length-1]]].map(([name,x])=>'<article>'+name+'<strong>'+(x?Number(x.sec).toFixed(1)+' s · '+Math.round(x.pct)+'%':'—')+'</strong>'+(x?new Date(x.date).toLocaleDateString('es'):'')+'</article>').join('');
  $('#forgetLive').hidden=!history.length
 }
 $('#forgetLive').onclick=()=>{
  if(!confirm('¿Borrar todas las métricas locales de Handstand en vivo?'))return;
  try{localStorage.removeItem(storage);history=[];progress()}catch{$('#pattern').textContent='No se pudo borrar el historial.'}
 };
 function paint(r,focus,w,h){
  if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h}
  overlay.style.transform=camera.style.transform;
  const c=overlay.getContext('2d'),d=Math.max(1,Math.min(w,h)/360);
  c.clearRect(0,0,w,h);
  if(!r?.on)return;
  const ghost=CTModes.hand.ghost(r);
  if($('#ghostLive').checked){
   c.lineCap='round';c.lineJoin='round';c.strokeStyle='#ffffff59';
   for(const line of ghost.lines){
    c.beginPath();line.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));
    c.lineWidth=13*d;c.stroke()
   }
   c.beginPath();c.arc(ghost.head.x,ghost.head.y,ghost.hr,0,7);c.fillStyle='#ffffff66';c.fill();
   c.strokeStyle='#ffffffc9';c.lineWidth=1.5*d;c.setLineDash([5*d,5*d]);
   c.beginPath();c.moveTo(ghost.guide,0);c.lineTo(ghost.guide,h);c.stroke();c.setLineDash([])
  }
  if($('#traffic').checked)for(const id of Object.keys(ghost.map)){
   const p=r.lm[id],hit=k=>CTModes.ISSJ[k]?.includes(+id);
   c.fillStyle=hit(focus)?'#ff5058':r.is.some(hit)?'#ffce3a':'#29e2a4';
   c.strokeStyle='#092138';c.lineWidth=1.4*d;c.beginPath();c.arc(p.x,p.y,5*d,0,7);c.fill();c.stroke()
  }
 }
 function halt(){
  clearTimeout(timer);timer=null;$('#reviewPlay').textContent='Repetir';
 }
 function hide(){
  halt();review.hidden=true;$('#reviewImg').removeAttribute('src');$('#reviewSeek').value=0;
  $('#liveStage').style.height=''
 }
 function draw(i){
  const clip=clips[$('#clipList').selectedIndex];if(!clip)return;
  const frame=clip.frames[i];if(!frame)return;
  $('#reviewImg').src=frame.src;$('#reviewSeek').value=i;
  $('#reviewNote').textContent=(frame.time/1000).toFixed(1)+' s · '+(frame.key?CTModes.hand.ISS[frame.key].t+' — '+CTModes.hand.ISS[frame.key].c:'Buena línea')
 }
 function play(manual=true){
  if(run?.attempt)return;
  halt();
  const clip=clips[$('#clipList').selectedIndex];if(!clip)return;
  review.hidden=false;$('#liveStage').style.height='112px';
  if(manual){run.until=performance.now()+6000;announce(clip.summary)}
  const frames=clip.frames;
  $('#reviewSeek').max=frames.length-1;$('#reviewPlay').textContent='Pausa';
  let i=clip.start;
  function tick(){
   draw(i);
   if(i===frames.length-1){halt();return}
   const delay=Math.min(800,2*(frames[i+1].time-frames[i].time));i++;timer=setTimeout(tick,delay)
  }
  tick()
 }
 $('#reviewPlay').onclick=()=>timer?halt():play();
 $('#reviewSeek').oninput=e=>{halt();draw(+e.target.value)};
 $('#clipList').onchange=play;
 $('#reviewClose').onclick=hide;
 $('#showClips').onclick=play;
 function record(a,t,key,w,h){
  if(!$('#autoReplay').checked||t-a.captured<150)return;
  if(a.focusAt!=null&&t>a.focusAt+2600)return;
  a.captured=t;
  const c=run.canvas,scale=Math.min(1,540/Math.max(w,h));
  c.width=Math.round(w*scale);c.height=Math.round(h*scale);
  const g=c.getContext('2d');
  if(camera.style.transform){g.translate(c.width,0);g.scale(-1,1)}
  g.drawImage(run.source||camera,0,0,c.width,c.height);g.drawImage(overlay,0,0,c.width,c.height);
  a.frames.push({time:t-a.start,key,src:c.toDataURL('image/jpeg',.69)});
  if(a.frames.length>60)a.frames.shift()
 }
 function finish(speak){
  const a=run.attempt;run.attempt=null;
  if(!a||a.last-a.start<450||a.n<3)return;
  const sec=(a.last-a.start)/1000,pct=100*a.good/a.n;
  const issues=Object.keys(a.counts).filter(k=>a.counts[k]>=2).sort((k,j)=>a.counts[j]-a.counts[k]);
  const primary=a.focus||issues[0],issue=CTModes.hand.ISS[primary];
  const item={date:Date.now(),sec,pct,clean:sec*pct/100,issues,view:run.view};
  const prev=run.prev;run.prev=item;
  const trend=prev&&pct-prev.pct>5?'Mejoraste la línea. ':'';
  const summary=trend+(issue?issue.t+'. '+issue.c:'Buena línea. Sin errores repetidos.');
  CT.liveLog?.save(item,summary,a);
  run.count++;
  $('#attemptPanel').hidden=false;
  $('#attemptPhase').textContent='Descanso · Intento '+run.count+' · '+sec.toFixed(1)+' s · '+Math.round(pct)+'% en línea';
  $('#attemptSummary').textContent=summary;
  if($('#memory').checked&&sec>=1){
   history.push(item);history=history.slice(-200);progress();
   try{localStorage.setItem(storage,JSON.stringify(history))}catch{$('#pattern').textContent='No se pudo guardar en este dispositivo.'}
  }
  if(speak){
   $('#frameState').textContent='Descanso';$('#liveMsg').textContent='Intento terminado';
   run.until=performance.now()+6000;announce(summary)}
  if(speak&&a.frames.length&&$('#autoReplay').checked){
   const start=Math.max(0,a.frames.findIndex(f=>f.time>=(a.focusAt??a.start)-a.start-950));
   clips.unshift({frames:a.frames,start,n:run.count,summary});clips=clips.slice(0,3);
   $('#clipList').innerHTML=clips.map(c=>'<option>Intento '+c.n+' · 0,5×</option>').join('');
   $('#showClips').hidden=false;play(false)
  }
 }
 function sample(r,t,w,h,standing){
  if(!run)return;
  let a=run.attempt;
  if(a&&t-a.last>1100&&(standing||r?.on||t-a.last>4500)){finish(standing);a=null}
  if(!r?.on){
   paint(null,null,w,h);
   return
  }
  if(!a){
   hide();run.until=0;window.speechSynthesis?.cancel();
   a=run.attempt={start:t,last:t,n:0,good:0,counts:{},frames:[],captured:-Infinity}
  }
  a.last=t;a.n++;
  const key=priority(r.is,t-a.start);
  if(!key)a.good++;
  r.is.forEach(k=>a.counts[k]=(a.counts[k]||0)+1);
  if(key!==a.pending){a.pending=key;a.since=t}
  if(key&&!a.focus&&t-a.since>=420){a.focus=key;a.focusAt=a.since}
  paint(r,key,w,h);
  if(t-a.start>=450&&a.n>=3){
   $('#attemptPanel').hidden=false;$('#attemptPhase').textContent='Intento '+(run.count+1)+' · En vertical';$('#attemptSummary').textContent=''
  }
  try{record(a,t,key,w,h)}catch{$('#autoReplay').checked=false;$('#soundInfo').textContent='Replay no disponible en este navegador.'}
  try{CT.liveLog?.frame(a,t,key,w,h)}catch{}
  return key
 }
 function source(video){
  if(!run||!$('#autoReplay').checked)return video;
  const image=run.source||(run.source=document.createElement('canvas'));
  if(image.width!==video.videoWidth||image.height!==video.videoHeight){
   image.width=video.videoWidth;image.height=video.videoHeight
  }
  image.getContext('2d').drawImage(video,0,0);return image
 }
 function begin(view,say){
  announce=say;run={view,count:0,canvas:document.createElement('canvas')};
  $('#attemptPanel').hidden=true;$('#legendLive').hidden=false;$('#autoReplay').disabled=true;
 }
 function end(){
  if(!run)return;
  finish(false);run=null;hide();clips=[];overlay.width=1;$('#clipList').innerHTML='';
  $('#showClips').hidden=true;$('#legendLive').hidden=true;$('#autoReplay').disabled=false;
  if(!$('#attemptPanel').hidden)$('#attemptPhase').textContent=$('#attemptPhase').textContent.replace('Descanso','Último intento')
 }
 progress();
 window.Training={source,summarizing:t=>t<run?.until,progress,priority,phrase,sample,begin,end}
})();
