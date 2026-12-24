const logo=document.querySelector('header .logo'),egg=document.querySelector('#egg');
if(egg){
 let hits=0,timer;
 logo.addEventListener('click',ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
  ev.preventDefault();scrollTo({top:0,behavior:'instant'});
  clearTimeout(timer);timer=setTimeout(()=>hits=0,1300);
  if(++hits<5)return;
  hits=0;
  const image=egg.querySelector('img');
  image.src=image.dataset.image;
  egg.showModal();
  egg.querySelector('audio')?.play().catch(()=>{})
 });
 egg.querySelector('button').onclick=()=>egg.close();
 egg.oncancel=egg.onclose=()=>{const a=egg.querySelector('audio');if(a){a.pause();a.currentTime=0}}
}
for(const button of document.querySelectorAll('[data-take]')){
 button.onclick=()=>{
  for(const el of document.querySelectorAll('[data-take]'))el.setAttribute('aria-pressed',String(button===el));
  for(const el of document.querySelectorAll('[data-recording]')){
   el.hidden=el.dataset.recording!==button.dataset.take;
   if(el.hidden)el.querySelector('audio').pause()
  }
 }
}
const article=document.querySelector('article[data-work]');
function count(play=false){
 if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return;
 const now=Date.now();let start=true;
 if(!play)try{start=now-Number(sessionStorage.getItem('studio-last')||0)>1800000;sessionStorage.setItem('studio-last',String(now))}catch{}
 fetch('/api/visits',{method:'POST',keepalive:true,referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json','X-Studio':'view'},body:JSON.stringify({start,work:article?.dataset.work,play})}).catch(()=>{})
}
if(document.prerendering)document.addEventListener('prerenderingchange',()=>count(),{once:true});else count()

for(const media of article?.querySelectorAll('audio,video')||[]){
 let counted=false;
 media.addEventListener('playing',()=>{if(!counted){counted=true;count(true)}});
 media.addEventListener('ended',()=>{counted=false})
}
