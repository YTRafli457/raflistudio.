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
const voiceButtons=[...document.querySelectorAll('[data-take]')]
if(voiceButtons.length){
 const voices=()=>voiceButtons.filter(b=>!b.hidden)
 document.querySelector('#genre').onchange=ev=>{
  for(const b of voiceButtons)b.hidden=!!ev.target.value&&b.dataset.genre!==ev.target.value
  voices()[0]?.click()
 }
 document.querySelector('#shuffleVoice').onclick=()=>{
  let pool=voices()
  if(pool.length>1)pool=pool.filter(b=>b.getAttribute('aria-pressed')!=='true')
  const button=pool[Math.floor(Math.random()*pool.length)]
  button.click()
  const section=document.querySelector('[data-recording="'+button.dataset.take+'"]')
  section.querySelector('audio').currentTime=0
  if(section.querySelector('audio').paused)section.querySelector('.play').click()
 }
}
const shareCard=document.querySelector('#shareCard')
if(shareCard)shareCard.onclick=async()=>{
 const url=location.origin+'/card'
 try{if(navigator.share)await navigator.share({title:document.title,url})
 else{await navigator.clipboard.writeText(url);shareCard.textContent='Tautan disalin ✓'}}
 catch(e){if(e.name!=='AbortError')shareCard.textContent=url}
}

const article=document.querySelector('article[data-work]');
function referral(){
 const utm=new URLSearchParams(location.search).get('utm_source')
 const host=(utm|| (document.referrer?new URL(document.referrer).hostname:'')).toLowerCase();
 if(!host)return 'Langsung'
 if(host===location.hostname)return 'Internal'
 for(const [name,re] of [['Instagram',/instagram|^ig$/],['Facebook',/facebook|^fb$/],['Google',/google/],['TikTok',/tiktok/],['YouTube',/youtu/],['LinkedIn',/linkedin/],['X',/twitter|^x$|^x.com$|^t.co$/]])if(re.test(host))return name
 return 'Lainnya'
}
function count(play=false){
 if(window.self!==window.top)return;
 if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return;
 const now=Date.now();let start=true;
 if(!play)try{start=now-Number(sessionStorage.getItem('studio-last')||0)>1800000;sessionStorage.setItem('studio-last',String(now))}catch{}
 fetch('/api/visits',{method:'POST',keepalive:true,referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json','X-Studio':'view'},body:JSON.stringify({start,source:referral(),work:article?.dataset.work,play})}).catch(()=>{})
}
if(document.prerendering)document.addEventListener('prerenderingchange',()=>count(),{once:true});else count()

for(const media of article?.querySelectorAll('audio,video')||[]){
 let counted=false;
 media.addEventListener('playing',()=>{if(!counted){counted=true;count(true)}});
 media.addEventListener('ended',()=>{counted=false})
}
