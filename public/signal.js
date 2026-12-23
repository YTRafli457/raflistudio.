// A single stroked path, always made of the same five strands.
// Keep their direction and number of cubic segments stable through each bend.
const PI=Math.PI, TAU=PI*2, k=.55228475;
export const loop=9600;
function strand(x,y,...parts){
 const p=[x,y];
 // Subdivide every stroke into eight cubics so a vertical bar bends along
 // the entire new contour, including the short arcs around the corners.
 const divisions={1:[8],2:[4,4],3:[3,2,3],4:[2,2,2,2],6:[1,1,2,2,1,1],7:[1,1,1,1,2,1,1]};
 for(const [i,section] of parts.entries()){
  const count=divisions[parts.length][i];
  const endX=section.at(-2),endY=section.at(-1);
  let a=section.length===6?section[0]:x+(endX-x)/3;
  let b=section.length===6?section[1]:y+(endY-y)/3;
  let c=section.length===6?section[2]:endX+(x-endX)/3;
  let d=section.length===6?section[3]:endY+(y-endY)/3;
  for(let n=count;n>1;n--){
   const u=x+(a-x)/n,v=y+(b-y)/n,m=a+(c-a)/n,q=b+(d-b)/n;
   c+=(endX-c)/n;d+=(endY-d)/n;
   const j=u+(m-u)/n,l=v+(q-v)/n;
   a=m+(c-m)/n;b=q+(d-q)/n;
   x=j+(a-j)/n;y=l+(b-l)/n;
   p.push(u,v,j,l,x,y)
  }
  p.push(a,b,c,d,endX,endY);x=endX;y=endY
 }
 return p
}
function line(x,y,u,v){return strand(x,y,[u,v])}
function mirror(p,axis=12){return p.map((n,i)=>i%2?n:2*axis-n)}
function oval(x,y,rx,ry,side){
 const r=rx*side;
 return strand(x,y-ry,
  [x+k*r,y-ry,x+r,y-k*ry,x+r,y],
  [x+r,y+k*ry,x+k*r,y+ry,x,y+ry])
}
function wave(t){
 const phase=TAU*t/loop;
 return [3.3,6.5,8.3,6.3,3.3].map((h,i)=>{
  const a=h*(.92+.28*Math.sin(phase*9-i*1.32)+.13*Math.sin(phase*14+i*1.6));
  const x=1.2+i*5.4;
  return line(x,12-a,x,12+a)
 })
}
const body=strand(8.3,5.3,[4,5.3],[2.6,5.3,1.5,6.4,1.5,7.8],
 [1.5,12],[1.5,16.2],[1.5,17.6,2.6,18.7,4,18.7],[8.3,18.7]);
function video(t){
 const x=6.6+.42*Math.sin(TAU*t),r=2.8+.36*Math.sin(PI*t);
 return [body,line(x,12-r,x,12+r),strand(x,12-r,[x+4.8,12],[x,12+r]),
  mirror(body,8.3),strand(15.1,9.9,[21.8,6.4],[22.4,6.1,22.6,6.3,22.6,7],
   [22.6,12],[22.6,17],[22.6,17.7,22.4,17.9,21.8,17.6],[15.1,14.1])]
}
const shell=strand(12,3.5,[9,3.5],[7,6.3],[4,6.3],
 [2.6,6.3,1.5,7.4,1.5,8.8],[1.5,18],[1.5,19.4,2.6,20.5,4,20.5],[12,20.5]);
function camera(t){
 const r=4.15-.92*Math.sin(PI*t)**6;
 return [shell,oval(12,13,r,r,-1),oval(12,13,r,r,1),line(18.6,9.55,18.6,9.8),mirror(shell)]
}
const face=oval(12,12,10.45,10.45,-1);
function smile(t){
 const wink=Math.sin(PI*t)**7,grin=.8*Math.sin(PI*t);
 return [face,line(8.4,8.7,8.4,10.5),
  strand(16.7,14.45,[14.5,17.9+grin,9.5,17.9+grin,7.3,14.45]),
  strand(15.6-1.65*wink,8.7+1.1*wink,[15.6,9.6-.65*wink],[15.6+1.65*wink,10.5-.7*wink]),mirror(face)]
}
function mic(t){
 const bounce=.52*Math.sin(2*TAU*t),x=3.75+bounce;
 const arm=strand(x,10.5,[x,15.1,7.45,18.25,12,18.25]);
 const capsule=strand(12,1.65,[9.8,1.65,8.05,3.4,8.05,5.6],[8.05,10.6],
  [8.05,12.8,9.8,14.55,12,14.55]);
 return [arm,capsule,strand(15.75,22.4,[12,22.4],[12,18.25],[12,22.4],[8.25,22.4]),mirror(capsule),mirror(arm)]
}
const frames=[wave,video,camera,smile,mic,wave];
const times=[0,2400,4200,6000,7800,loop],turn=820;
const ease=t=>t*t*t*(10+t*(6*t-15));
export function signalPath(ms){
 const t=ms%loop;
 let i=0;
 while(t>=times[i+1])i++;
 const start=times[i],end=times[i+1];
 const local=(t-start)/(end-start-turn);
 const points=frames[i](i===0?t:Math.min(1,local));
 const blend=(t-end+turn)/turn;
 const target=blend>0?frames[i+1](i===4?t:0):null;
 const mix=blend>0?ease(blend):0;
 return points.map((p,j)=>{
  let d='M';
  for(let n=0;n<p.length;n++){
   const v=target?p[n]+(target[j][n]-p[n])*mix:p[n];
   d+=(n===2?'C':n?' ':'')+Math.round(v*100)/100
  }
  return d
 }).join('')
}
export function animateSignal(icon){
 const path=icon.querySelector('path'),words=icon.closest('.words');
 const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=true,elapsed=0,previous=null,frame=0;
 const tick=now=>{
  if(previous!==null)elapsed=(elapsed+Math.min(80,now-previous))%loop;
  previous=now;path.setAttribute('d',signalPath(elapsed));
  frame=requestAnimationFrame(tick)
 };
 function sync(){
  const active=visible&&!document.hidden&&!reduce.matches&&words.style.visibility!=='hidden'&&!root.classList.contains('motion-paused');
  if(!active){
   cancelAnimationFrame(frame);frame=0;previous=null;
   if(reduce.matches){elapsed=0;path.setAttribute('d',signalPath(0))}
  }else if(!frame)frame=requestAnimationFrame(tick)
 }
 const watcher=new MutationObserver(sync);
 watcher.observe(root,{attributes:true,attributeFilter:['class']});
 watcher.observe(words,{attributes:true,attributeFilter:['style']});
 if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(icon);
 reduce.addEventListener('change',sync);
 document.addEventListener('visibilitychange',sync);
 sync()
}
