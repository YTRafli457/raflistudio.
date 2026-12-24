import {clamp,paint,encode,dimensions} from './image-engine.js'
const size=n=>n>=1048576?(n/1048576).toFixed(2)+' MB':Math.ceil(n/1024)+' KB'
const choices=items=>Object.entries(items).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')
const presets={original:'Rasio asli',free:'Bebas · tarik sudut','1:1':'1:1 · Persegi','4:5':'4:5 · Potret','3:4':'3:4 · Potret','2:3':'2:3 · Foto','3:2':'3:2 · Foto','4:3':'4:3 · Lanskap','16:9':'16:9 · Video','9:16':'9:16 · Vertikal','21:9':'21:9 · Lebar','1200:630':'1200 × 630 · OG',custom:'Kustom'}
const views={edit:'Area crop',full:'Gambar penuh',profile:'Profil bulat',square:'Persegi',desktop:'Desktop',mobile:'HP',card:'Kartu karya',thumb:'Thumbnail'}
const btn=(id,label)=>`<button type="button" id="ed-${id}">${label}</button>`
const range=(key,label,min,max,step=1)=>`<label>${label}<output id="val-${key}"></output><input type="range" min="${min}" max="${max}" step="${step}" data-key="${key}"></label>`
const ratio=r=>{const [a,b]=r.split(':');return a/b}
export async function decodeImage(blob){
 if(!blob.size||blob.size>60*1048576||!/^image\/(jpeg|webp|png|gif)$/.test(blob.type))throw Error('Gunakan JPG, PNG, WebP atau GIF hingga 60 MB.')
 const img=new Image(),url=URL.createObjectURL(blob)
 try{img.src=url;await img.decode()
 if(!img.naturalWidth||img.naturalWidth*img.naturalHeight>48000000)throw Error('Gambar terlalu besar. Maksimal 48 megapiksel.')
 return img
 }finally{URL.revokeObjectURL(url)}
}
export async function editImage({src,kind,lib,recipe,commit,restore}){
 const resp=await fetch(src,{cache:'no-store'})
 if(!resp.ok)throw Error('Gambar asli tidak dapat dibaca.')
 const file=await resp.blob(),img=await decodeImage(file),W=img.naturalWidth,H=img.naturalHeight
 const dlg=document.createElement('dialog')
 dlg.id='imageEditor';dlg.setAttribute('aria-label','Sunting gambar')
 const hint={profile:'Profil · 800 × 800 px disarankan',logo:'Logo · latar transparan',video:'Sampul video',audio:'Sampul audio',card:'Thumbnail karya',floating:'Objek melayang',banner:'Banner beranda',og:'Open Graph · 1200 × 630 px',gallery:'Galeri · rasio asli'}[kind]
 dlg.innerHTML=`<div class="edBar"><strong>Sunting gambar</strong>${btn('undo','↶ Undo')}${btn('redo','↷ Redo')}${btn('reset','Reset')}</div>
 <div class="edMain"><div class="edStage"><div class="edCenter"><div class="edFrame"><canvas></canvas><i></i><b title="Tarik untuk mengubah rasio">↘</b></div></div>
 <div class="edBar"><select aria-label="Pratinjau" id="ed-view">${choices(views)}</select>${btn('compare','Sebelum')}${btn('grid','Grid')}${btn('focus','Fokus')}</div></div>
 <div class="edPanel">
 <strong>${hint}</strong><p>Asli ${W} × ${H} · ${size(file.size)}. Geser untuk memosisikan, cubit untuk zoom. Aktifkan Fokus lalu sentuh bagian penting hasil crop.${file.type==='image/gif'?' GIF akan menjadi gambar diam.':''}</p>
 <label>Rasio crop<select id="ed-preset">${choices(presets)}</select></label>
 <div id="ed-custom"><div class="edPair"><label>Lebar<input type="number" min="1" max="8192" id="ed-a"></label><label>Tinggi<input type="number" min="1" max="8192" id="ed-b"></label></div>
 <div class="edPair">${btn('ratio','Pakai rasio')}${btn('pixels','Pakai piksel')}</div></div>
 <label>Penempatan gambar<select data-key="fit"><option value="cover">Cover · penuhi</option><option value="contain">Contain · muat utuh</option></select></label>
 ${range('zoom','Zoom',.1,12,.01)}${range('angle','Rotasi (°)',-180,180,.1)}
 <div class="edPair">${btn('left','↶ 90°')}${btn('right','↷ 90°')}${btn('flipX','Balik horizontal')}${btn('flipY','Balik vertikal')}</div>
 ${range('fx','Fokus X (%)',0,100)}${range('fy','Fokus Y (%)',0,100)}
 <h3>Warna & detail</h3>${range('bright','Kecerahan',0,200)}${range('contrast','Kontras',0,200)}${range('sat','Saturasi',0,250)}${range('sharp','Ketajaman',0,100)}
 <h3>Ekspor</h3>
 <div class="edPair"><label>Lebar (px)<input type="number" min="1" max="8192" id="ed-width"></label><label>Tinggi (px)<input type="number" min="1" max="8192" id="ed-height"></label></div>
 ${btn('auto','Resolusi otomatis')}<p id="ed-warn"></p>
 <label>Format<select data-key="format"><option value="webp">WebP</option><option value="png">PNG</option><option value="jpeg">JPEG</option></select></label>
 ${range('quality','Kualitas (%)',1,100)}
 <label><input type="checkbox" data-key="alpha"> Pertahankan transparansi</label>
 <label>Warna latar jika tidak transparan<input type="color" data-key="matte"></label>
 <div class="edPair">${btn('measure','Cek ukuran')}${btn('download','Unduh hasil')}</div>
 ${recipe?btn('restore',lib?'Temukan gambar asli':'Pulihkan gambar asli'):''}
 </div></div><div class="edBar"><span role="status"></span>${btn('cancel','Batal')}<button type="button" id="ed-save" class="edSave">Simpan versi</button></div>`
 document.body.append(dlg)
 const q=k=>dlg.querySelector(k),el=id=>q('#ed-'+id),frame=q('.edFrame'),canvas=q('canvas'),msg=q('[role=status]'),view=el('view')
 const initial={preset:'original',ratio:W/H,zoom:1,angle:0,flipX:false,flipY:false,x:0,y:0,fx:50,fy:50,fit:'cover',width:0,limit:4096,bright:100,contrast:100,sat:100,sharp:0,format:'webp',quality:88,alpha:true,matte:'#101410'}
 let s={...initial},before=false,focus=false,grid=true,dirty=false,locked=false,raf=0,cache=null
 const undo=[],redo=[],tips=new Map(),stage=document.createElement('canvas')
 function preset(p){
  const r=p==='original'||p==='free'||p==='custom'?W/H:ratio(p)
  Object.assign(s,{preset:p,ratio:r,zoom:1,x:0,y:0,width:0,limit:p==='1200:630'?1200:kind==='profile'&&p==='1:1'?800:4096})
 }
 preset(({profile:'1:1',logo:'1:1',audio:'1:1',video:'16:9',banner:'16:9',card:'4:3',og:'1200:630',floating:'free'})[kind]||'original')
 if(['logo','floating'].includes(kind))s.fit='contain'
 if(recipe)s={...s,...recipe}
 const dim=()=>dimensions(s,W,H)
 function draw(){
  const mode=before?'full':view.value
  paint(stage,img,before?initial:s,true)
  const r=({profile:1,square:1,desktop:16/9,mobile:9/16,card:1.48,thumb:4/3})[mode]||stage.width/stage.height
  canvas.width=Math.round(850*Math.min(1,r))||1;canvas.height=Math.round(850/Math.max(1,r))||1
  frame.style.setProperty('--ratio',r)
  frame.toggleAttribute('data-grid',grid&&mode==='edit')
  frame.toggleAttribute('data-round',mode==='profile')
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height
  const scale=Math[s.fit==='contain'?'min':'max'](w/stage.width,h/stage.height)
  const dw=stage.width*scale,dh=stage.height*scale
  ctx.drawImage(stage,(w-dw)*s.fx/100,(h-dh)*s.fy/100,dw,dh)
  q('i').hidden=!focus||mode!=='edit';q('i').style.left=s.fx+'%';q('i').style.top=s.fy+'%'
  q('b').hidden=mode!=='edit'||s.preset!=='free'
 }
 function refresh(){
  const {width,height,natural}=dim()
  for(const c of dlg.querySelectorAll('[data-key]')){
   const k=c.dataset.key
   if(c.type==='checkbox')c.checked=s[k];else c.value=s[k]
   if(c.type==='range')q('#val-'+k).textContent=Number(s[k].toFixed(2))
   c.disabled=k==='quality'&&s.format==='png'||k==='alpha'&&s.format==='jpeg'||k==='matte'&&s.alpha
  }
  el('preset').value=s.preset;el('custom').hidden=!['custom','free'].includes(s.preset)
  el('a').value=el('width').value=width;el('b').value=el('height').value=height
  el('warn').textContent=width>natural+1?'Resolusi melebihi piksel sumber. Hasil bisa kurang tajam.':''
  el('undo').disabled=!undo.length;el('redo').disabled=!redo.length
  for(const [k,v] of Object.entries({grid,focus,flipX:s.flipX,flipY:s.flipY,compare:before}))el(k).setAttribute('aria-pressed',v)
  el('compare').textContent=before?'Sesudah':'Sebelum'
  msg.textContent=before?'Asli · '+W+' × '+H:width+' × '+height+' · '+(cache?size(cache.size):s.format.toUpperCase())
  cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)
 }
 function mark(){undo.push({...s});if(undo.length>80)undo.shift();redo.length=0}
 function update(){before=false;dirty=true;cache=null;refresh()}
 function mutate(fn){mark();fn();update()}
 function chooseRatio(px){
  const a=+el('a').value,b=+el('b').value
  if(![a,b].every(n=>Number.isInteger(n)&&n>=1&&n<=8192)||a/b<.025||a/b>40){msg.textContent='Isi 1–8192. Rasio maksimal 40:1 atau 1:40.';return}
  mutate(()=>Object.assign(s,{preset:'custom',ratio:a/b,width:px?a:0,limit:4096}))
 }
 el('ratio').onclick=()=>chooseRatio(false);el('pixels').onclick=()=>chooseRatio(true)
 el('preset').onchange=()=>mutate(()=>{const p=el('preset').value;s.limit=4096;if(p==='custom'||p==='free')s.preset=p;else preset(p);view.value='edit'})
 for(const key of ['width','height'])el(key).onchange=()=>{
  const n=+el(key).value
  if(!Number.isInteger(n)||n<1||n>8192)return refresh()
  mutate(()=>s.width=key==='width'?n:clamp(Math.round(n*s.ratio),1,8192))
 }
 el('auto').onclick=()=>mutate(()=>s.width=0)
 el('undo').onclick=()=>{if(undo.length){redo.push(s);s=undo.pop();update()}}
 el('redo').onclick=()=>{if(redo.length){undo.push(s);s=redo.pop();update()}}
 el('reset').onclick=()=>mutate(()=>{s={...initial};view.value='edit'})
 for(const key of ['flipX','flipY'])el(key).onclick=()=>mutate(()=>s[key]=!s[key])
 for(const k of ['left','right'])el(k).onclick=()=>mutate(()=>{
  s.angle=(s.angle+(k==='left'?-90:90)+540)%360-180
  if(['original','free'].includes(s.preset)){s.ratio=1/s.ratio;s.width=0;s.preset='free'}
 })
 for(const c of dlg.querySelectorAll('[data-key]')){
  let active=false
  c.oninput=()=>{
   if(!active){mark();active=true}
   const key=c.dataset.key
   s[key]=c.type==='checkbox'?c.checked:c.type==='range'?+c.value:c.value
   if(key==='format')s.alpha=s.format!=='jpeg'
   if(key==='fit')Object.assign(s,{zoom:1,x:0,y:0})
   update()
  }
  c.onchange=()=>active=false
 }
 el('grid').onclick=()=>{grid=!grid;refresh()}
 el('focus').onclick=()=>{focus=!focus;before=false;view.value='edit';refresh()}
 el('compare').onclick=()=>{before=!before;refresh()}
 view.onchange=()=>{before=false;refresh()}
 let resize=null
 const distance=()=>{const [a,b]=tips.values();return Math.hypot(a.x-b.x,a.y-b.y)||1}
 const locate=ev=>{
  const box=frame.getBoundingClientRect()
  s.fx=clamp(Math.round(100*(ev.clientX-box.left)/box.width),0,100)
  s.fy=clamp(Math.round(100*(ev.clientY-box.top)/box.height),0,100)
 }
 frame.onpointerdown=ev=>{
  if(view.value!=='edit'||before)return
  frame.setPointerCapture(ev.pointerId)
  if(!tips.size){mark();resize=ev.target===q('b')?{box:frame.getBoundingClientRect(),x:ev.clientX,y:ev.clientY}:null}
  tips.set(ev.pointerId,{x:ev.clientX,y:ev.clientY})
  if(focus&&!resize){locate(ev);update()}
 }
 frame.onpointermove=ev=>{
  const old=tips.get(ev.pointerId);if(!old)return
  const prev=tips.size===2?distance():0
  tips.set(ev.pointerId,{x:ev.clientX,y:ev.clientY})
  if(prev)s.zoom=clamp(s.zoom*distance()/prev,.1,12)
  else if(resize){
   const {box,x,y}=resize;s.ratio=clamp(Math.max(12,box.width+ev.clientX-x)/Math.max(12,box.height+ev.clientY-y),.025,40);s.width=0
  }else if(focus)locate(ev)
  else{
   s.x=clamp(s.x+(ev.clientX-old.x)/frame.clientWidth,-2,2)
   s.y=clamp(s.y+(ev.clientY-old.y)/frame.clientHeight,-2,2)
  }
  update()
 }
 frame.onlostpointercapture=frame.onpointercancel=frame.onpointerup=ev=>tips.delete(ev.pointerId)
 const warn=ev=>{if(dirty||locked){ev.preventDefault();ev.returnValue=''}}
 window.addEventListener('beforeunload',warn)
 return new Promise(resolve=>{
  function close(){cancelAnimationFrame(raf);window.removeEventListener('beforeunload',warn);dlg.close();dlg.remove();resolve()}
  function cancel(){if(!locked&&(!dirty||confirm('Buang suntingan yang belum disimpan?')))close()}
  dlg.oncancel=ev=>{ev.preventDefault();cancel()};el('cancel').onclick=cancel
  for(const id of ['save','download','measure','restore'])if(el(id))el(id).onclick=async()=>{
   if(locked)return
   locked=dlg.inert=true;msg.textContent=id==='save'?'Menyiapkan unggahan…':'Memproses…'
   try{
    if(id==='restore'){if(dirty&&!confirm('Abaikan perubahan dan kembali ke asli?'))return;close();restore();return}
    await new Promise(r=>setTimeout(r,20))
    cache??=await encode(img,s)
    const out=new File([cache],'rafli-'+Date.now()+'.'+(s.format==='jpeg'?'jpg':s.format),{type:cache.type})
    if(id==='save'){msg.textContent='Mengunggah '+size(out.size)+'…';await commit(out,s);close();return}
    if(id==='download'){
     const a=document.createElement('a');a.href=URL.createObjectURL(out);a.download=out.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    }
    refresh();msg.textContent=size(file.size)+' → '+size(out.size)
   }catch(e){msg.textContent=e.message||'Gagal menyimpan versi.'}
   finally{locked=dlg.inert=false}
  }
  dlg.showModal();refresh()
 })
}
