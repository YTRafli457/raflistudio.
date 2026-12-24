const time=v=>Number.isFinite(v)?Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0'):'–:––';
export function players(root){
 reviews(root);
 const media=[...root.querySelectorAll('audio,video')];
 for(const m of media)m.onplay=()=>media.forEach(a=>{if(a!==m)a.pause()});
 for(const box of root.querySelectorAll('.sound')){
  const get=k=>box.querySelector(k),audio=get('audio'),play=get('.play'),bar=get('.wave input'),canvas=get('canvas');
  const en=document.documentElement.lang==='en';audio.controls=false;
  const startMeter=spectrum(audio,get(".track"));
  function tick(){
   get('output').textContent=time(audio.currentTime)+' / '+time(audio.duration);
   bar.value=audio.duration?audio.currentTime/audio.duration*1000:0;
   bar.setAttribute('aria-valuetext',get('output').textContent);
   get('.wave').style.setProperty('--pos',bar.value/10+'%')
  }
  let drawn=false;
  async function draw(){
   if(drawn||!window.AudioContext)return;
   drawn=true;
   let context;
   try{
    const r=await fetch(audio.src);if(!r.ok)return;
    const bytes=await r.arrayBuffer();
    context=new AudioContext({sampleRate:12000});
    const samples=await context.decodeAudioData(bytes);
    const ctx=canvas.getContext('2d');ctx.fillStyle='#91ad71';
    const channels=Array.from({length:samples.numberOfChannels},(_,i)=>samples.getChannelData(i));
    for(let i=0;i<200;i++){
     let peak=0;
     for(const data of channels)for(let j=Math.floor(data.length*i/200);j<Math.floor(data.length*(i+1)/200);j++)peak=Math.max(peak,Math.abs(data[j]));
     ctx.fillRect(i*5,50-peak*50,3,Math.max(1,peak*100))
    }
   }catch{canvas.hidden=true}finally{context?.close()}
  }
  play.onclick=async()=>{if(!audio.paused)return audio.pause();try{startMeter();await audio.play();draw()}catch{get('output').textContent=en?'Audio unavailable.':'Audio gagal dimuat.'}};
  audio.addEventListener('play',()=>{play.textContent='II';play.ariaLabel=en?'Pause':'Jeda'});
  audio.onpause=()=>{play.textContent='▶';play.ariaLabel=en?'Play':'Putar'};
  audio.ontimeupdate=audio.ondurationchange=tick;
  bar.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*bar.value/1000};
  get('.time input').oninput=e=>audio.volume=Number(e.target.value);
  if('IntersectionObserver' in window){
   const io=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){io.disconnect();if(!navigator.connection?.saveData)draw()}else if(!box.isConnected)io.disconnect()});io.observe(box)
  }
  tick()
 }
 const dlg=root.querySelector('#lightbox');
 if(!dlg)return;
 const pics=[...root.querySelectorAll('.photo img')];let index=0;
 const show=i=>{
  index=(i+pics.length)%pics.length;const p=pics[index],img=dlg.querySelector('img');
  img.src=p.src;img.alt=p.alt;dlg.querySelector('span').textContent=(index+1)+' / '+pics.length;
  if(!dlg.open)dlg.showModal()
 };
 pics.forEach((p,i)=>p.parentElement.onclick=()=>show(i));
 const [prev,next,close]=dlg.querySelectorAll('button');
 prev.hidden=next.hidden=pics.length<2;prev.onclick=()=>show(index-1);next.onclick=()=>show(index+1);close.onclick=()=>dlg.close();
 dlg.onkeydown=e=>{if(e.key==='ArrowLeft')prev.click();if(e.key==='ArrowRight')next.click()};
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
}

const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let context;
function spectrum(audio,track){
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC||new URL(audio.src).origin!==location.origin)return ()=>{};
 const panel=document.createElement('canvas');
 panel.width=960;panel.height=144;panel.setAttribute('aria-hidden','true');
 panel.style.cssText='width:100%;height:clamp(56px,9vw,90px);display:block;margin:10px 0;mask-image:linear-gradient(90deg,transparent,#000 5% 95%,transparent)';
 const pen=panel.getContext('2d');
 if(!pen)return ()=>{};
 track.before(panel);
 let meter,data,frame;
 function paint(){
  cancelAnimationFrame(frame);
  const active=meter&&!audio.paused&&!audio.ended&&audio.isConnected;
  if(active)meter.getByteFrequencyData(data);
  pen.clearRect(0,0,960,144);
  pen.fillStyle=getComputedStyle(panel).getPropertyValue('--ink').trim();
  const count=panel.clientWidth<400?48:96,step=960/count;
  const bin=i=>Math.round(Math.pow(Math.min(data?.length||512,10000*1024/(context?.sampleRate||48000)),i/count));
  let from=1;
  for(let i=0;i<count;i++){
   let level=0;
   if(active){
    const to=Math.max(from+1,bin(i+1));
    for(let j=from;j<to;j++)level=Math.max(level,data[j]||0);
    from=to;
   }
   const h=5+132*(level/255)**1.6;
   pen.globalAlpha=.32+.68*level/255;
   pen.fillRect(i*step+step*.18,72-h/2,step*.64,h);
  }
  if(active&&!reducedMotion.matches)frame=requestAnimationFrame(paint)
 }
 paint();
 audio.addEventListener('playing',paint);
 audio.addEventListener('pause',paint);
 reducedMotion.addEventListener('change',paint);
 return ()=>{
  try{
   context??=new AC();
   if(context.state!=='running')context.resume().catch(()=>{});
   if(!meter&&context.state!=='closed'){
    const analyser=context.createAnalyser();
    analyser.fftSize=1024;analyser.smoothingTimeConstant=.72;
    data=new Uint8Array(analyser.frequencyBinCount);
    const source=context.createMediaElementSource(audio);
    source.connect(context.destination);source.connect(analyser);
    meter=analyser;
   }
  }catch{panel.hidden=true;panel.style.display='none'}
 }
}

function reviews(root){
 const list=root.querySelector('#testimoni .quotes');
 if(!list||list.dataset.ready)return;
 list.dataset.ready='1';
 const cards=[...list.children],en=document.documentElement.lang==='en';
 const css=document.createElement('style');
 css.textContent=`
 #testimoni .quotes{display:flex;overflow-x:auto;align-items:flex-start;scrollbar-width:thin;scrollbar-color:var(--line) transparent;gap:16px;padding-bottom:14px}
 #testimoni .quotes figure{flex:0 0 min(90%,385px);padding:25px;gap:17px;overflow-wrap:anywhere}
 #testimoni .quotes figure:before{display:none}
 #testimoni figcaption{order:-1;display:grid;grid-template-columns:44px 1fr;column-gap:12px;align-items:center;border:0;margin:0;padding:0}
 #testimoni figcaption:before{content:attr(data-initial);grid-row:1/3;display:grid;place-items:center;background:var(--halo);color:var(--ink);border:1px solid var(--line);border-radius:50%;height:44px;font-weight:800}
 #testimoni blockquote{font-size:16px;line-height:1.65;border-top:1px solid var(--line);padding-top:15px}
 #testimoni .review-toggle{margin-top:16px;padding:9px 17px;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:40px;cursor:pointer}
 `;
 document.head.append(css);
 for(const card of cards)card.querySelector('figcaption').dataset.initial=Array.from(card.querySelector('b').textContent.trim())[0]||'“';
 if(cards.length<2)return;
 const btn=document.createElement('button');
 btn.className='review-toggle';btn.type='button';list.before(btn);
 list.tabIndex=0;
 let paused=reducedMotion.matches,hover=false,frame,last,x=0,direction=1,visible=true;
 function move(now){
  x+=direction*(Math.min(64,now-(last||now))*.03);last=now;
  const limit=list.scrollWidth-list.clientWidth;
  if(x>=limit||x<=0){direction=x>=limit?-1:1;x=Math.max(0,Math.min(limit,x))}
  list.scrollLeft=x;
  frame=requestAnimationFrame(move)
 }
 function update(){
  cancelAnimationFrame(frame);last=0;x=list.scrollLeft;
  btn.hidden=list.scrollWidth<=list.clientWidth;
  btn.textContent=paused?(en?'▶ Play reviews':'▶ Putar ulasan'):(en?'Ⅱ Pause reviews':'Ⅱ Jeda ulasan');
  if(!btn.hidden&&!paused&&!hover&&visible)frame=requestAnimationFrame(move)
 }
 btn.onclick=()=>{paused=!paused;update()};
 list.onmouseenter=()=>{hover=true;update()};
 list.onmouseleave=()=>{hover=false;update()};
 const stop=()=>{paused=true;update()};
 list.onpointerdown=list.onkeydown=stop;
 list.addEventListener('wheel',e=>{if(e.deltaX)stop()},{passive:true});
 reducedMotion.addEventListener('change',stop);
 new ResizeObserver(update).observe(list);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(list);
 update()
}

document.addEventListener('input',ev=>{
 if(ev.target.matches('.compare input'))ev.target.parentElement.style.setProperty('--split',ev.target.value+'%')
})
