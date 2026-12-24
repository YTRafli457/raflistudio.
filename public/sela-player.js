
const by=id=>document.getElementById(id)
let index=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
const texts=['Sejenak di sini','Kota mulai menyala','Langit berganti warna','Satu detik lagi']
function show(){by('stage').style.background=['#124232','#2c2165','#733452','#15466d'][index];by('words').replaceChildren()
texts[index].split(' ').forEach((w,j)=>{let e=document.createElement('span');e.textContent=w;e.style.animationDelay=j*.32+'s';by('words').append(e,' ')})}
function switchMode(name){by('stage').className=name;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===name));show()}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>switchMode(b.dataset.mode))
switchMode('kinetic')
function toggle(){by('toggle').textContent=paused?'Putar':'Jeda';by('words').getAnimations({subtree:true}).forEach(a=>paused?a.pause():a.play())}
by('toggle').onclick=()=>{paused=!paused;toggle()};toggle()
setInterval(()=>{if(!document.hidden&&!paused){index=(index+1)%texts.length;show()}},3900)
async function refresh(){
 const a=by('download'),n=by('count')
 try{
 const response=await fetch('/sela/releases',{signal:AbortSignal.timeout(10000)})
 if(!response.ok)throw Error()
 const data=await response.json()
 by('source').hidden=!data.public
 if(by('unduh').dataset.enabled==='false')return
 if(!data.exe){a.textContent='Segera hadir untuk Windows';a.removeAttribute('href');a.setAttribute('aria-disabled','true');by('msi').hidden=true;n.textContent='Jumlah unduhan tersedia setelah rilis publik.';return}
 a.href=data.exe;a.removeAttribute('aria-disabled');a.textContent='↓ '+by('unduh').dataset.label+' · '+data.tag
 n.textContent='Telah diunduh '+new Intl.NumberFormat('id-ID').format(data.count)+' kali'
 by('msi').hidden=!data.msi;if(data.msi)by('msi').href=data.msi
 }catch{if(!a.hasAttribute('href'))a.textContent='Rilis belum tersedia';n.textContent='Statistik belum bisa dimuat.'}
}
if(location.protocol==='file:'){by('download').textContent='Pratinjau · Windows x64';by('count').textContent='Jumlah unduhan tersedia setelah rilis publik.'}else{refresh();setInterval(()=>{if(!document.hidden)refresh()},60000)}
