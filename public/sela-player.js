(() => {
 'use strict'
 const by=id=>document.getElementById(id)
 const all=selector=>Array.from(document.querySelectorAll(selector))
 const snap=window.SELA_SNAPSHOT
 const form=by('unduh').dataset
 const allowed=form.enabled!=='false'
 const languageKey='rafli.sela.lang'
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
 let lang='en',data=null,failure=false,loading=false,split=true
 if(/^id(?:-|$)/i.test(window.navigator?.language||''))lang='id'
 try{
  const stored=localStorage.getItem(languageKey)
  if(stored==='en'||stored==='id')lang=stored
 }catch{}
 const t=(en,id)=>lang==='id'?id:en
 const date=str=>str&&!Number.isNaN(Date.parse(str))?new Intl.DateTimeFormat(lang==='id'?'id-ID':'en-GB',{dateStyle:'medium'}).format(new Date(str)):''
 const safe=url=>typeof url==='string'&&/^https:\/\/github\.com\/YTRafli457\/SELA-Lyrics\/releases\/download\/[\w.-]+\/[\w.%+-]+\.(?:exe|msi)$/i.test(url)
 function releases(){
  // Keep the verified installer reachable while fetching download totals.
  const pinned=safe(form.stable)
  const url=pinned?form.stable:data?.exe
  const matches=!pinned||data?.exe===url
  const version=pinned?(form.version||url.split('/').at(-2).replace(/^v/,'')):data?.tag
  const bytes=pinned?Number(form.bytes)||(matches?data?.size:0):data?.size
  const enabled=allowed&&safe(url)
  const label=enabled?(form.label||t('Download EXE · GitHub','Unduh EXE · GitHub'))+' ↓':
   !allowed?t('Downloads paused','Unduhan dijeda'):failure?t('Release unavailable','Rilis tidak terjangkau'):
   !data?t('Checking releases…','Memeriksa rilis…'):t('No installer yet','Installer belum tersedia')
  for(const el of all('.download')){
   if(enabled)el.href=url
   else el.removeAttribute('href')
   el.setAttribute('aria-disabled',String(!enabled))
   el.textContent=label
  }
  const msi=by('msi')
  msi.hidden=!(enabled&&!pinned&&safe(data?.msi))
  if(!msi.hidden)msi.href=data.msi
  else msi.removeAttribute('href')
  by('releases').hidden=!allowed
  by('version').textContent=enabled?[version,'Windows x64',matches?date(data?.date):'',bytes?'EXE '+(bytes/1048576).toFixed(2)+' MiB':''].filter(Boolean).join('   ·   '):label
  for(const counter of all('.counter')){
   if(counter.hidden)continue
   const combined=Number.isSafeInteger(data?.storeInstalls)&&data.storeInstalls>=0
   const number=Number.isSafeInteger(data?.count)&&data.count>=0?data.count+(combined?data.storeInstalls:0):null
   if(!Number.isSafeInteger(number)||number<0){
    counter.textContent=failure?t('Count temporarily unavailable','Jumlah unduhan belum tersedia'):''
    continue
   }
   const lead=document.createElement('span'),amount=document.createElement('strong')
   const unit=document.createElement('span'),status=document.createElement('span')
   lead.textContent=''
   amount.textContent=new Intl.NumberFormat(lang==='id'?'id-ID':'en').format(number)
   unit.textContent=combined?t(' downloads & installs',' unduhan & instalasi'):t(number===1?' GitHub download':' GitHub downloads',' unduhan GitHub')
   status.textContent=(snap?.asOf?' · '+t('Snapshot','Cuplikan')+' '+date(snap.asOf):'')+
     (failure?' · '+t('last known','data terakhir'):'')
   counter.title=combined?t('GitHub installer downloads + successful Microsoft Store installs','Unduhan installer GitHub + instalasi berhasil dari Microsoft Store'):t('Windows installer downloads on GitHub','Total unduhan installer Windows di GitHub')
   counter.replaceChildren(lead,amount,unit,status)
  }
  const history=by('history')
  history.replaceChildren()
  for(const version of data?.history||[]){
   if(/-r\d+$/i.test(version.tag))continue
   const entry=document.createElement('article')
   const text=document.createElement('p'),name=document.createElement('h4')
   name.textContent=[version.tag,date(version.date)].filter(Boolean).join(' · ')
   text.textContent=version.notes||t('No notes on this release.','Belum ada catatan untuk rilis ini.')
   entry.append(name,text)
   history.append(entry)
  }
  if(failure&&!data)history.textContent=t('Could not reach GitHub.','GitHub belum dapat dijangkau.')
 }
 // A click is a welcome cue, never a locally counted or confirmed transfer.
 for(const link of all('.download')){
  link.onclick=()=>{
   if(!allowed||!safe(link.href))return
   const message=link.closest('#unduh,#download').querySelector('.thanks')
   message.hidden=false
  }
 }
 async function fetchReleases(){
  if(snap){data=snap;releases();return}
  if(loading||document.hidden)return
  loading=true
  try{
   const response=await fetch('/sela/releases',{signal:AbortSignal.timeout(12000)})
   if(!response.ok)throw Error()
   const next=await response.json()
   if(!next||next.error||typeof next.public!=='boolean')throw Error()
   data=next;failure=false
  }catch{failure=true}
  finally{releases();loading=false}
 }
 const lines=[
  ['City lights in bloom','Kota berbunga cahaya'],
  ['Under violet skies','Di bawah langit ungu'],
  ['Every step leaves color','Langkah kita berwarna'],
  ['Echo through the night','Gema melukis malam'],
  ['One more sunrise','Satu lagi mentari']
 ]
 const scene=by('scene'),words=by('words'),toggle=by('toggle'),modes=all('[data-mode]')
 const choices=['kinetic','dream','karaoke','brat','dj']
 let selected='kinetic',style=selected,i=0,step=0,paused=reduced.matches,visible=true
 function draw(){
  if(selected==='random'){
   const next=choices.filter(s=>s!==style)
   style=next[Math.floor(Math.random()*next.length)]
  }else style=selected
  scene.dataset.style=style
  by('styleName').textContent=(selected==='random'?'Mix · ':'')+modes.find(b=>b.dataset.mode===style).textContent
  const line=style==='pulse'?t('Music will be back shortly.','Musik segera kembali.'):t(...lines[i])
  words.replaceChildren()
  line.split(' ').forEach((word,n)=>{
   const s=document.createElement('span')
   s.textContent=word
   s.style.setProperty('--i',n)
   words.append(s)
  })
  by('lineNo').textContent=style==='pulse'?t('Break','Jeda'):('0'+(i+1)+' / 05')
  by('lineNo').previousElementSibling.hidden=style==='pulse'
  for(const b of modes)b.setAttribute('aria-pressed',String(b.dataset.mode===selected))
  tick()
 }
 function tick(){
  Array.from(words.children).forEach((s,n)=>s.classList.toggle('lit',style==='karaoke'?n<=Math.floor(step*words.childElementCount/10):n===words.childElementCount-1))
  document.querySelector('.rail i').style.width=((i+step/10)/lines.length*100)+'%'
 }
 function play(){
  scene.classList.toggle('stopped',paused)
  toggle.dataset.paused=String(paused)
  toggle.setAttribute('aria-label',paused?t('Play demo','Putar demo'):t('Pause demo','Jeda demo'))
 }
 for(const b of modes)b.onclick=()=>{selected=b.dataset.mode;step=0;draw()}
 toggle.onclick=()=>{paused=!paused;play()}
 reduced.addEventListener?.('change',e=>{if(e.matches){paused=true;play()}})
 setInterval(()=>{
  if(paused||!visible||document.hidden||style==='pulse')return
  if(++step===10){step=0;i=(i+1)%lines.length;draw()}else tick()
 },340)
 function display(){
  by('split').setAttribute('aria-pressed',String(split))
  by('normal').setAttribute('aria-pressed',String(!split))
  document.querySelector('.screens').classList.toggle('normal',!split)
  const three=t('Your own rhythm.','Irama milik kita.')
  all('.screens b').forEach((el,j)=>el.textContent=split?three.split(' ')[j]:three)
  by('layoutInfo').textContent=split?t('Split shares one line across displays, in order.','Split membagi satu baris lirik ke beberapa layar secara berurutan.'):t('Normal repeats the entire line on every screen.','Normal menampilkan baris yang sama di setiap layar.')
 }
 by('split').onclick=()=>{split=true;display()}
 by('normal').onclick=()=>{split=false;display()}
 // The reference vocal stays put. A positive offset advances the lyric.
 const cue=by('cue'),reset=by('cueReset')
 function showTiming(){
  const ticks=Number(cue.value)
  const amount=(Math.abs(ticks)/10).toFixed(1).replace('.',t('.',','))
  const label=ticks===0?t('On time','Tepat waktu'):
   ticks>0?t(amount+' s earlier',amount+' dtk lebih awal'):t(amount+' s later',amount+' dtk lebih lambat')
  by('cueValue').textContent=label
  cue.setAttribute('aria-valuetext',label)
  by('tour-sync').style.setProperty('--cue',(50-ticks*2.1)+'%')
  reset.disabled=ticks===0
 }
 cue.oninput=showTiming
 reset.onclick=()=>{cue.value='0';showTiming();cue.focus()}
 by('cueTools').hidden=false
 function translate(){
  document.documentElement.lang=lang
  by('lang').textContent=t('ID','EN')
  by('lang').title=t('Bahasa Indonesia','English')
  document.title='SELA Lyrics – Desktop Lyrics Visualizer for Windows'
  releases();display();draw();play();showTiming()
 }
 by('lang').onclick=()=>{
  lang=t('id','en')
  try{localStorage.setItem(languageKey,lang)}catch{}
  translate()
 }
 translate()
 fetchReleases()
 if(!snap){
  setInterval(fetchReleases,60000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)fetchReleases()})
 }
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(items=>{
   for(const entry of items){
    if(entry.target===scene)visible=entry.isIntersecting
    else if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target)}
   }
  })
  observer.observe(scene)
  if(!reduced.matches)for(const card of all('section'))observer.observe(card)
 }
})()
