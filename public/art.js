export function floaters(stage,preview=false){
 const board=stage.querySelector('.board'),scene=stage.closest('.scene'),words=scene?.querySelector('.words');
 const motion=stage.querySelector('#motion'),next=stage.querySelector('#shape'),caption=stage.querySelector('#shapeName');
 const pref=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:740px)');
 let paused=pref.matches,raf=0,dx=0,dy=0,x=0,y=0,progress=0,goal=0,off=0,current=-1,items=[],from=0,travel=0;
 const clamp=v=>Math.max(0,Math.min(1,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t)};
 const request=()=>{if(!raf)raf=requestAnimationFrame(draw)};
 function scroll(){goal=travel?clamp((document.querySelector('header').offsetHeight-scene.getBoundingClientRect().top-from)/travel):0;request()}
 function measure(){
  items=[...board.children].filter(o=>!o.hidden&&getComputedStyle(o).display!=='none');
  current=-1;
  if(preview)return;
  const bar=document.querySelector('header').offsetHeight,vh=innerHeight-bar;
  from=mobile.matches?Math.max(0,stage.offsetTop-Math.max(0,vh-stage.offsetHeight)*.35):Math.max(0,scene.firstElementChild.offsetHeight-vh);
  travel=paused||vh<390||!items.length?0:Math.min(840,innerHeight*(mobile.matches?.55:.88));
  scene.toggleAttribute('data-pinned',!!travel);scene.style.setProperty('--pin-top',(bar-from)+'px');scene.style.setProperty('--travel',travel+'px');
  stage.classList.toggle('paused',paused);document.documentElement.classList.toggle('motion-paused',paused);
  motion.querySelector('path').setAttribute('d',paused?'M7 4l12 8-12 8z':'M8 5v14m8-14v14');motion.ariaLabel=document.documentElement.lang==='en'?(paused?'Play animation':'Pause animation'):(paused?'Putar animasi':'Jeda animasi');
  next.hidden=!items.length;
  scroll()
 }
 function draw(){
  raf=0;if(!board.isConnected)return;
  x+=(dx-x)*.14;y+=(dy-y)*.14;progress+= (goal-progress)*.24;
  if(Math.abs(goal-progress)<.001||paused)progress=goal;
  const focus=ease((progress-.06)/.36),fade=ease(progress/.28);
  if(words){
   words.style.transform=fade?'translate3d('+(-45*fade)+'px,-'+(22*fade)+'px,0)':'';
   words.style.opacity=1-fade;words.style.visibility=fade>.999?'hidden':'';
   words.style.filter=fade&&fade<1?'blur('+6*fade+'px)':'';
   const shift=mobile.matches?0:stage.parentElement.offsetWidth/2-stage.offsetLeft-stage.offsetWidth/2;
   stage.style.transform='translate3d('+shift*focus+'px,0,0) scale('+(1+focus*(mobile.matches?.025:.065))+')'
  }
  const idx=items.length?(Math.round(progress*(items.length-1))+off)%items.length:0;
  if(items.length&&current!==idx&&caption){
   current=idx;caption.textContent=String(idx+1).padStart(2,'0')+' / '+items[idx].querySelector('img').alt;
   if(!paused)caption.animate?.([{opacity:.15,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:330})
  }
  items.forEach((el,i)=>{
   const depth=paused?0:+el.dataset.depth;
   const active=(off||progress>.1)&&idx===i;
   el.classList.toggle('focused',!!active);
   const move=mobile.matches?.4:1;
   el.style.setProperty('--px',move*(x*depth+Math.sin(progress*5+i)*depth*focus)+'px');
   el.style.setProperty('--py',move*(y*depth+Math.cos(progress*4+i)*depth*.7*focus)+'px')
  });
  if(Math.abs(dx-x)+Math.abs(dy-y)+Math.abs(goal-progress)>.001)request()
 }
 stage.addEventListener('pointermove',e=>{if(paused||e.pointerType==='touch'||preview)return;
 const box=stage.getBoundingClientRect();dx=2*(e.clientX-box.x)/box.width-1;dy=2*(e.clientY-box.y)/box.height-1;request()});
 stage.onpointerleave=()=>{dx=dy=0;request()};
 if(!preview){
  motion.onclick=()=>{paused=!paused;measure()};next.onclick=()=>{off=(off+1)%Math.max(1,items.length);request()};
  pref.addEventListener('change',e=>{paused=e.matches;measure()});
  addEventListener('scroll',scroll,{passive:true});
  let width=innerWidth;addEventListener('resize',()=>{if(innerWidth!==width||!mobile.matches)measure();width=innerWidth});
  if(window.ResizeObserver)new ResizeObserver(measure).observe(scene.firstElementChild);
  if(window.IntersectionObserver)new IntersectionObserver(([entry])=>stage.classList.toggle('away',!entry.isIntersecting)).observe(stage)
 }
 measure()
}
