const time=v=>Number.isFinite(v)?Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0'):'–:––';
export function players(root){
 const media=[...root.querySelectorAll('audio,video')];
 for(const m of media)m.onplay=()=>media.forEach(a=>{if(a!==m)a.pause()});
 for(const box of root.querySelectorAll('.sound')){
  const get=k=>box.querySelector(k),audio=get('audio'),play=get('.play'),bar=get('.wave input'),canvas=get('canvas');
  const en=document.documentElement.lang==='en';audio.controls=false;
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
  play.onclick=async()=>{if(!audio.paused)return audio.pause();try{await audio.play();draw()}catch{get('output').textContent=en?'Audio unavailable.':'Audio gagal dimuat.'}};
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
