const $=s=>document.querySelector(s)
const log=event=>{
 if(self!==top||navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return
 fetch('/api/visits',{method:'POST',keepalive:true,referrerPolicy:'no-referrer',headers:{'content-type':'application/json','x-studio':'view'},body:JSON.stringify({start:false,event})}).catch(()=>{})
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('a,button,summary')
 if(!el)return
 if(el.dataset.service&&$('#service')){
  $('#service').value=el.dataset.service;log('Pesan jasa')
 }
 if(el.closest('#faq')&&!el.parentElement.open)log('FAQ')
 if(el.matches('[href="/api/cv"]'))log('CV')
 if(el.matches('[href="/card"]'))log('Kartu digital')
 if(el.id==='shareCard')log('Bagikan')
})
$('#letter')?.addEventListener('submit',ev=>log(ev.submitter?.dataset.email?'Email':'WhatsApp'))
const reel=$('.reel video')
if(reel){
 reel.addEventListener('playing',()=>log('Showreel'),{once:true})
 $('#cinema').onclick=async()=>{
  reel.play().catch(()=>{})
  try{
   if(reel.requestFullscreen)await reel.requestFullscreen()
   else if(reel.webkitEnterFullscreen)reel.webkitEnterFullscreen()
   else throw Error()
  }catch{
   const active=reel.parentElement.classList.toggle('bigReel')
   $('#cinema').textContent=active?'Tutup':'⛶ Layar penuh'
  }
 }
}
const pick=$('#fieldPick')
if(pick){
 const bio=$('#bio'),link=$('.hero .actions a'),stage=$('.hero .stage'),art=document.createElement('img')
 art.className='fieldArt';art.alt='';art.hidden=true;stage?.append(art)
 let copy
 pick.onchange=()=>{
  copy??=bio.textContent
  const option=pick.selectedOptions[0]
  bio.textContent=pick.value?option.text+' · '+option.dataset.n+' karya — '+copy:copy
  link.href=pick.value?'/works?cat='+encodeURIComponent(pick.value):'/works'
  if(option.dataset.img)art.src=option.dataset.img
  art.hidden=!option.dataset.img;stage?.classList.toggle('focusedArt',!art.hidden)
 }
}
const sounds=[...document.querySelectorAll('.sound')]
for(const box of sounds){
 const audio=box.querySelector('audio')
 audio.addEventListener('playing',()=>log(box.closest('.demo')?'Voice Booth':'Audio karya'),{once:true})
 if(document.body.dataset.playlist!=='yes')continue
 const list=()=>sounds.filter(s=>{
  const recording=s.closest('[data-recording]')
  if(!recording)return true
  return !document.querySelector('[data-take="'+recording.dataset.recording+'"]')?.hidden
 })
 const bar=document.createElement('div');bar.className='audioPlus'
 bar.innerHTML='<button type="button" aria-label="Sebelumnya">⏮</button><select aria-label="Playlist"></select><button type="button" aria-label="Selanjutnya">⏭</button><select aria-label="Kecepatan"><option>0.5</option><option>0.75</option><option selected>1</option><option>1.25</option><option>1.5</option><option>2</option></select><button type="button" aria-pressed="false">Ulang</button>'
 box.querySelector('.time').after(bar)
 const [prev,next,repeat]=bar.querySelectorAll('button'),[menu,speed]=bar.querySelectorAll('select')
 function refresh(){
  menu.replaceChildren(...list().map(s=>new Option(s.querySelector('b').textContent,String(sounds.indexOf(s)),false,s===box)))
  prev.hidden=next.hidden=menu.hidden=menu.length<2
 }
 refresh();$('#genre')?.addEventListener('change',refresh)
 function jump(target){
  if(!target)return
  const i=target.closest('[data-recording]')?.dataset.recording
  if(i!=null)document.querySelector('[data-take="'+i+'"]').click()
  else target.scrollIntoView({block:'center'})
  const media=target.querySelector('audio')
  media.currentTime=0;media.playbackRate=audio.playbackRate
  target.querySelector('.audioPlus select:last-of-type').value=speed.value
  if(media.paused)target.querySelector('.play').click()
  refresh()
 }
 const step=n=>jump(list()[(list().indexOf(box)+n+list().length)%list().length])
 prev.onclick=()=>step(-1);next.onclick=()=>step(1)
 menu.onchange=()=>jump(sounds[+menu.value])
 speed.onchange=()=>audio.playbackRate=+speed.value
 repeat.onclick=()=>{audio.loop=!audio.loop;repeat.setAttribute('aria-pressed',audio.loop)}
 audio.addEventListener('ended',()=>{const a=list();if(!audio.loop&&a.indexOf(box)>=0&&a.indexOf(box)<a.length-1)step(1)})
}
