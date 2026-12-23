// Keep native pointer shapes for links, text selection and assistive settings.
const root=document.documentElement;
const pointer=matchMedia('(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference) and (forced-colors:none)');
const glow=document.createElement('div'),line=document.createElement('div');
glow.id='mouse-light';line.id='read-progress';
const cursorEnabled=document.body.dataset.cursor!=='off';
for(const el of (cursorEnabled?[glow,line]:[line])){el.setAttribute('aria-hidden','true');document.body.append(el)}
let card=null,frame=0,last=null;
function clearCard(){
 if(card){card.classList.remove('tilted');card.style.removeProperty('--tiltX');card.style.removeProperty('--tiltY');card=null}
}
function reset(){
 cancelAnimationFrame(frame);frame=0;last=null;clearCard();glow.classList.remove('on')
}
function draw(){
 frame=0;
 if(!last)return;
 const {clientX:x,clientY:y,target}=last;
 const next=target.closest('.cards .tile');
 if(card!==next)clearCard();
 if(next){
  card=next;
  const r=card.getBoundingClientRect();
  const angle=t=>(Math.max(-1,Math.min(1,t*2-1))*5).toFixed(2)+'deg';
  card.style.setProperty('--tiltX',angle(1-(y-r.top)/r.height));
  card.style.setProperty('--tiltY',angle((x-r.left)/r.width));
  card.classList.add('tilted')
 }
 if(!cursorEnabled)return;
 glow.style.transform='translate3d('+x+'px,'+y+'px,0)';
 glow.classList.add('on');
 glow.classList.toggle('active',!!target.closest('a,button,summary'))
}
document.addEventListener('pointermove',ev=>{
 if(!pointer.matches||ev.pointerType!=='mouse'||root.classList.contains('motion-paused')||ev.target.closest('input,textarea,select,video,audio,dialog')){
  if(last)reset();return
 }
 last=ev;if(!frame)frame=requestAnimationFrame(draw)
},{passive:true});
root.addEventListener('pointerleave',reset);
window.addEventListener('blur',reset);
pointer.addEventListener('change',reset);
document.querySelector('#motion')?.addEventListener('click',reset);
let pending=false;
function progress(){
 pending=false;
 const max=root.scrollHeight-innerHeight;
 line.style.transform='scaleX('+(max>0?Math.min(1,Math.max(0,scrollY/max)):0)+')'
}
function queue(){if(!pending){pending=true;requestAnimationFrame(progress)}}
window.addEventListener('scroll',()=>{clearCard();queue()},{passive:true});
window.addEventListener('resize',queue);
window.addEventListener('pageshow',queue);
if('ResizeObserver' in window)new ResizeObserver(queue).observe(document.body);
progress();

const toggle=document.querySelector('#sound-fx');
let sound=false,ctx;
try{sound=localStorage.getItem('studio-fx')==='on'}catch{}
function sync(){
 toggle.setAttribute('aria-pressed',String(sound));
 const en=root.lang==='en';
 toggle.title=toggle.ariaLabel=en?(sound?'Mute sound effects':'Enable sound effects'):(sound?'Matikan efek suara':'Aktifkan efek suara')
}
function tone(up){
 try{
  ctx??=new AudioContext();
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  const t=ctx.currentTime;
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(up?540:490,t);
  osc.frequency.exponentialRampToValueAtTime(up?810:365,t+.065);
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.048,t+.006);
  gain.gain.exponentialRampToValueAtTime(.0001,t+.105);
  osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+.11)
 }catch{sound=false;sync()}
}
if(toggle){
 sync();
 document.addEventListener('click',ev=>{
  const control=ev.target.closest('button,a,summary');
  if(!control)return;
  if(control===toggle){
   sound=!sound;if(sound)tone(true);
   try{localStorage.setItem('studio-fx',sound?'on':'off')}catch{}
   sync();return
  }
  if(sound&&!control.closest('.sound,#egg,.demo')&&![...document.querySelectorAll('audio,video')].some(m=>!m.paused))tone(false)
 },true)
}
