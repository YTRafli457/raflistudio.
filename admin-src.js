import {compress} from './public/compress.js'
import {root as selaUrl} from './lib/domains.js'
import {editImage,decodeImage} from './public/image-editor.js';
import {playClick,stopClick} from './public/click.js';
import {catalog,mark} from './public/tool-icons.js';
import {reconcile,chooseLocal} from './lib/reconcile.js';

import {homeBlocks,defaultOrder,availability,fields,details,settings,sections,icons,initial,limits,publicWorks,prefix} from './public/model.js';
import {logos} from './public/logos.js';
import {appLogo,e,opt,object,objectStyle,category,social,detail} from './public/view.js';
import {players} from './public/player.js';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
import {rateCard} from './public/ratecard.js'
const tabs={home:'Ringkasan',sela:'SELA Lyrics',experience:'Visual & Showreel',services:'Jasa & Harga',clients:'Klien',faq:'FAQ',calendar:'Kalender konten',trash:'Sampah',activity:'Aktivitas',checker:'Cek tautan',analytics:'Analitik',history:'Riwayat versi',seo:'SEO Manager',digital:'Kartu digital',compressor:'Kompres media',order:'Urutan beranda',works:'Karya',cats:'Kategori & tag',library:'Pustaka media',social:'Media sosial',extras:'Voice Booth & bahasa',toolkit:'Tools I Use',reviews:'Testimoni',hero:'Visual hero',about:'About Me',timeline:'Creative Journey',honors:'Certificates & Awards',settings:'Pengaturan',studio:'Tema, CV & Backup'};
const states={draft:'Draf',published:'Publik',hidden:'Disembunyikan'};
const mime={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','audio/webm':'weba','audio/mpeg':'mp3','audio/mp4':'m4a','audio/wav':'wav','audio/ogg':'ogg','video/mp4':'mp4','video/webm':'webm'};
const uid=()=>crypto.randomUUID().replaceAll('-','');
let d,original,tab='home',editing=-1,index=0,busy=false,dirty=false,timer,files=[],target,query='',filter='',group='';
function note(message,err=false){
 clearTimeout(timer);const box=$('#msg');box.textContent=message;box.hidden=false;box.classList.toggle('err',err);timer=setTimeout(()=>box.hidden=true,err?8500:3600)
}
function change(value=true){dirty=value;draftChange(value);$('#dirty').textContent=value?'Belum disimpan':''}
window.onbeforeunload=ev=>{if(dirty){ev.preventDefault();ev.returnValue=true}};
async function api(body,url='/api/site'){
 const r=await fetch(url,{method:body?'POST':'GET',headers:{'x-rafli':'admin','content-type':'application/json'},cache:'no-store',body:body?JSON.stringify(body):undefined});
 if(r.status===401){$('#studio').hidden=true;$('#login').hidden=false}
 const json=await r.json();if(!r.ok)throw Object.assign(Error(json.error||'Gagal memuat data.'),{status:r.status});return json
}
async function run(fn){
 if(busy)return;busy=true;$('#editor').inert=true;$('#login').inert=true;
 try{await fn()}catch(err){note(err.message||'Periksa sambungan internetmu.',true)}
 finally{busy=false;$('#editor').inert=false;$('#login').inert=false}
}
function accept(data){initStudio(data);
 original=structuredClone(data);d=data;change(false);$('#login').hidden=true;$('#studio').hidden=false
}
async function start(){
 if(dirty&&d&&original){
  $('#login').hidden=true;$('#studio').hidden=false;
  note('Sudah masuk lagi. Isianmu tetap ada. Tekan Simpan untuk melanjutkan.');return
 }
 const target=new URLSearchParams(location.search).get('panel')
 accept(await api(null,'/api/site?studio=1'));page(Object.hasOwn(tabs,target)?target:'home')
}
$('#login').onsubmit=ev=>{ev.preventDefault();run(async()=>{await api({action:'login',code:$('#code').value});$('#code').value='';await start()})};
$('#logout').onclick=()=>{if(confirm('Keluar dan hapus semua draf lokal di perangkat ini?'))run(async()=>{await api({action:'logout'});$('#sitePreview').close();clearTimeout(draftTimer);await draftOp('clear').catch(()=>{});change(false);location.reload()})};
function discard(){
 if(dirty&&!confirm('Tinggalkan perubahan yang belum disimpan?'))return false;
 d=structuredClone(original);change(false);return true
}
function page(next){
 if(!discard())return;
 $('#sitePreview').close();tab=next;index=0;editing=-1;query=filter=group='';render();scrollTo({top:0,behavior:'instant'})
}
const bind=(path,v)=>{const keys=path.split('.'),final=keys.pop();keys.reduce((obj,k)=>obj[k],d)[final]=v};
const get=path=>path.split('.').reduce((obj,k)=>obj?.[k],d);
const btn=(a,label,value='',cls='')=>`<button type="button" class="${cls}" data-act="${a}" data-v="${e(value)}">${e(label)}</button>`;
const text=(path,name,kind='text',required=false,more='')=>{
 const attr=`data-path="${path}" ${required?'required':''} ${more}`;
 return `<label>${e(name)}${required?' *':''}${kind==='textarea'?`<textarea rows="4" ${attr}>${e(get(path))}</textarea>`:`<input type="${kind}" value="${e(get(path))}" ${attr}>`}</label>`
};
const check=(path,name)=>`<label class="check"><input type="checkbox" data-path="${path}" ${get(path)?'checked':''}>${e(name)}</label>`;
const visibility=k=>`<label class="check"><input type="checkbox" data-vis="${k}" ${d.hidden.includes(k)?'':'checked'}>Tampilkan ${e(sections[k]||fields[k]||'foto profil')}</label>`;
const select=(path,name,opts)=>`<label>${name}<select data-path="${path}">${Object.entries(opts).map(([id,t])=>opt(id,t,get(path))).join('')}</select></label>`;
const groupById=a=>Object.fromEntries(a.map(t=>[t.id,t.name]));
const move=(path,i)=>`<div class="row">${i?btn('up','↑ Naik',path+':'+i):''}${i<get(path).length-1?btn('down','↓ Turun',path+':'+i):''}${btn('delete','Hapus',path+':'+i,'danger')}</div>`;
const safe=src=>{try{return new URL(src).protocol==='https:'}catch{return false}};
function imageButton(path,src){
 if(!src||!(/\.(png|webp|jpg|gif)$/i.test(src)))return ''
 const edit=d.edits?.find(t=>t.src===src)
 return btn('imageEdit','Sunting gambar',path)+(edit&&!path.startsWith('library:')?btn('imageRestore','Pulihkan asli',path):'')
}
function useCase(path){
 if(path==='portrait'||path.startsWith('testimonials.'))return 'profile'
 if(path.startsWith('objects.'))return 'floating'
 if(['favicon','brandImage'].includes(path)||/^(software|links)\./.test(path))return 'logo'
 if(['banner','og'].includes(path))return path
 if(path.endsWith('.thumbnail'))return 'card'
 if(path.endsWith('.cover')){
  const work=get(path.slice(0,-6))
  return work.media.some(m=>m.type==='video')?'video':work.media.some(m=>m.type==='audio')||work.category==='voice'?'audio':'card'
 }
 return 'gallery'
}
async function openImage(path,src){
 const lib=path.startsWith('library:'),kind=useCase(path),edit=d.edits?.find(t=>t.src===src),source=edit?.original||src
 await editImage({src:source,kind,lib,recipe:edit?.state,
  restore(){
   if(lib){
    const i=files.findIndex(f=>f.src===source)
    const tile=$('.lib')?.children[i]
    if(tile){tile.scrollIntoView({block:'center'});tile.style.outline='2px solid var(--ink)';note('Gambar asli ditandai di pustaka.')}
    else{const a=document.createElement('a');a.href=source;a.download='original.'+source.split('.').pop();a.click()}
    return
   }
   bind(path,source);change();render();note('Gambar asli dipilih. Simpan perubahan.')
  },
  async commit(file,state){
   if(d.edits?.length>=1800)throw Error('Batas versi gambar tercapai.')
   const id='cl-'+uid()+'.'+mime[file.type]
   await uploadCloud(id,file)
   const result=prefix+id
   ;(d.edits??=[]).push({id:id.split('.')[0],original:source,src:result,state:{...state}})
   if(!lib)bind(path,result)
   change();render();note('Versi baru diunggah. Tekan Simpan perubahan untuk menyimpan pengaturan dan pilihan gambar.')
  }
 })
}

function fileBox(path,name,accept='image'){
 const src=get(path);
 return `<div class="asset">${src?`<img alt="${e(name)}" src="${e(src)}">`:''}<div><b>${e(name)}</b><div class="row"><label class="upload">Unggah<input type="file" data-upload="${path}" accept="${accept==='prop'?'image/png,image/webp':'image/*'}"></label>${btn('pick','Pustaka',path)}${imageButton(path,src)}${src&&accept!=='prop'?btn('clear','Lepas',path):''}</div></div></div>`
}
const fmt=n=>n===null?'—':n>0&&n<0.01?'<0,01':n.toLocaleString('id-ID',{maximumFractionDigits:2});
function bytes(n){
 if(n===null)return '—';
 const unit=n>=1e9?3:n>=1e6?2:n>=1000?1:0;
 return fmt(n/1000**unit)+' '+['B','KB','MB','GB'][unit]
}
function meter(title,item,cloud){
 if(!item)return `<div class="pane"><b>${title}</b><p>Data belum tersedia. Coba perbarui lagi nanti.</p></div>`;
 const {used,limit}=item,pc=used*100/limit;
 const value=cloud?fmt:bytes;
 const note=pc>=100?'Batas tercapai':pc>=95?'Hampir habis':pc>=80?'Mendekati batas':'';
 const className=pc>=95?'critical':pc>=80?'warning':'';
 const percent=pc>0&&pc<.01?'&lt;0,01':fmt(Math.floor(pc*100)/100);
 return `<div class="pane quota ${className}">
 <div class="quotahead"><b>${title}</b><strong>${percent}%</strong></div>
 <progress value="${Math.min(100,pc)}" max="100" aria-label="Pemakaian ${title}"></progress>
 <span>${value(used)} dari ${value(limit)}${cloud?' kredit':''}</span>
 <b>Sisa ${value(Math.max(0,limit-used))}${cloud?' kredit':''}</b>
 ${note?`<strong role="alert">${note}. ${cloud?'Cek penggunaan kredit Cloudinary.':'Cek kuota tim di Vercel.'}</strong>`:''}
 ${cloud?`<dl><dt>Penyimpanan</dt><dd>${bytes(item.storage)}</dd><dt>Bandwidth</dt><dd>${bytes(item.bandwidth)}</dd><dt>Transformasi</dt><dd>${fmt(item.transforms)}</dd></dl>
 <small>Kredit dipakai bersama untuk file, bandwidth, dan pemrosesan media.</small>`:
 '<small>Perkiraan dari ukuran file dan data situs di penyimpanan ini. Kuota 1 GB paket Hobby dibagi dengan proyek lain dalam tim.</small>'}
 </div>`
}
async function loadUsage(refresh=false){
 const box=$('#usage'),button=$('#refreshUsage'),stamp=$('#usageTime');
 if(!box||button.disabled)return;
 button.disabled=true;stamp.textContent='Memeriksa pemakaian…';
 try{
  const data=await api(null,'/api/library?usage=1'+(refresh?'&refresh=1':''));
  box.innerHTML=meter('Cloudinary',data.cloud,true)+meter('Vercel Blob',data.blob,false);
  stamp.textContent='Dicek '+new Date(data.at).toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB · Laporan penyedia bisa terlambat.'
 }catch{stamp.textContent='Pemeriksaan gagal. Coba lagi nanti.'}
 finally{button.disabled=false}
}
const draftDB=new Promise((resolve,reject)=>{
 const req=indexedDB.open('rafli-admin-drafts',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('drafts')
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
})
draftDB.catch(()=>{})
let draftId=uid(),draftTimer,editSeq=0
async function draftOp(method,...args){
 const db=await draftDB
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('drafts',method==='getAll'?'readonly':'readwrite')
  const op=tx.objectStore('drafts')[method](...args)
  tx.oncomplete=()=>resolve(op.result)
  tx.onabort=()=>reject(tx.error)
 })
}
async function writeDraft(){
 clearTimeout(draftTimer)
 if(!dirty||!d)return
 const seq=editSeq
 try{
  await draftOp('put',{key:draftId,time:Date.now(),tab,editing,index,local:d,base:original},draftId)
  if(dirty&&seq===editSeq)$('#dirty').textContent='Draf lokal ✓'
 }catch{if(dirty)$('#dirty').textContent='Draf gagal · simpan manual'}
}
function draftChange(value){
 clearTimeout(draftTimer);editSeq++;queuePreview()
 if(value)draftTimer=setTimeout(writeDraft,500)
 else{draftOp('delete',draftId).catch(()=>{});draftId=uid()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)writeDraft()})
window.addEventListener('pagehide',writeDraft)
const stamp=n=>new Date(+n).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB'
async function recoveries(){
 const el=$('#localDrafts')
 try{
  const rows=(await draftOp('getAll')).sort((a,b)=>b.time-a.time)
  if(!rows.length)return
  el.innerHTML='<h3>Draf di perangkat ini</h3>'+rows.map((r,i)=>`<div class="pane">${e(tabs[r.tab])} · ${stamp(r.time)}<div class="row"><button type="button" data-resume="${i}">Lanjutkan</button><button type="button" data-drop="${i}">Hapus draf</button></div></div>`).join('')
  el.onclick=async ev=>{
   const {resume,drop}=ev.target.dataset
   if(drop!=null&&confirm('Hapus draf lokal ini?')){await draftOp('delete',rows[drop].key);el.replaceChildren();recoveries()}
   if(resume!=null){
    const r=rows[resume]
    if(r.base.version!==original.version&&!confirm('Situs sudah berubah sejak draf dibuat. Periksa perbedaan saat menyimpan. Lanjutkan?'))return
    original=r.base;d=r.local;draftId=r.key;tab=r.tab;editing=r.editing;index=r.index;change();render()
   }
  }
 }catch{el.textContent='Penyimpanan draf lokal tidak tersedia.'}
}
async function versions(){
 const box=$('#snapshots')
 try{
  const {items}=await api(null,'/api/site?studio=1&history=list')
  box.innerHTML=items.length?items.map(id=>`<div class="row">${stamp(id.split('-')[0])} ${btn('revision','Muat sebagai draf',id)}</div>`).join(''):'Riwayat tersedia setelah penyimpanan berikutnya.'
 }catch{box.textContent='Riwayat belum bisa dimuat.'}
}
function seo(){
 return `<div class="pane"><h3>Google</h3>${text('meta','Judul beranda')}${text('description','Deskripsi','textarea')}${check('noIndex','Minta mesin pencari agar tidak mengindeks situs')}
 <div class="pane"><small>rafli.studio</small><h3 id="seoTitle"></h3><p id="seoText"></p></div></div>
 <div class="pane"><h3>Media sosial</h3>${text('socialTitle','Judul saat dibagikan','text',false,'maxlength="110"')}${text('socialDesc','Deskripsi saat dibagikan','textarea',false,'maxlength="250"')}${fileBox('og','Gambar Open Graph')}
 <div class="pane"><b id="ogTitle"></b><p id="ogText"></p></div></div>
 <p>Pratinjau bersifat perkiraan. Judul dan deskripsi per karya dapat diatur di Edit karya.</p>`
}
function seoPreview(){
 const title=(d.meta||d.name||d.header)+' — '+d.brand,desc=(d.description||d.bio||'').slice(0,200)
 $('#seoTitle').textContent=title;$('#seoText').textContent=desc
 $('#ogTitle').textContent=d.socialTitle||title;$('#ogText').textContent=d.socialDesc||desc
}
function digital(){
 return `<div class="pane">${check('cardLive','Terbitkan kartu digital di /card')}
 ${text('cardRole','Profesi / tagline','text',false,'maxlength="110"')}
 <p>Menampilkan nama, foto profil dan kontak publik. QR mengarah ke alamat kartu tetap. Pindai setelah kartu diterbitkan.</p>
 <img width="220" height="220" src="/contact-qr.svg" alt="QR kartu digital"><div class="row"><a href="/card" target="_blank">Buka kartu ↗</a><a href="/contact-qr.svg" download="QR-Rafli.svg">Unduh QR</a></div></div>`
}
function audienceStats(groups){
 if(!groups)return ''
 const names=new Intl.DisplayNames(['id'],{type:'region'})
 return '<h3>Tampilan halaman · 30 hari</h3><div class="cols">'+Object.entries({device:'Perangkat',country:'Negara',source:'Sumber kunjungan'}).map(([k,label])=>{
  const list=Object.entries(groups[k]||{}).sort((a,b)=>b[1]-a[1])
  return `<div class="pane"><b>${label}</b>${list.map(([key,n])=>`<p>${e(k==='country'?(key==='??'?'Tidak diketahui':names.of(key)):key)} · ${fmt(n)}</p>`).join('')||'<p>Belum ada data.</p>'}</div>`
 }).join('')+'</div><small>Sumber yang tidak terdeteksi masuk Langsung. Data agregat sejak fitur aktif.</small>'
}
let previewSeq=0,liveTimer
function queuePreview(){
 clearTimeout(liveTimer)
 if($('#sitePreview').open)liveTimer=setTimeout(()=>previewSite(true),700)
}
async function previewSite(refresh=false){
 const dlg=$('#sitePreview'),frame=$('#liveFrame'),choose=$('#livePage')
 if(!dlg.open){
  if(refresh===true)return;
  choose.innerHTML=[['home','Beranda'],['works','Karya'],['about','About Me'],...(d.cardLive?[['card','Kartu digital']]:[]),...d.works.map(w=>['works/'+w.id,w.title||'Tanpa judul'])].map(([v,l])=>opt(v,l,'')).join('')
  choose.value=tab==='works'?(editing>=0?'works/'+d.works[editing].id:'works'):tab==='about'?'about':tab==='digital'&&d.cardLive?'card':'home'
  if(matchMedia('(min-width:1150px)').matches){
   dlg.show();document.body.classList.add('sidePreview')
  }else dlg.showModal()
 }
 const seq=++previewSeq
 $('#liveStatus').textContent='Memuat…'
 try{
  const r=await fetch('/api/page?route='+encodeURIComponent(choose.value),{method:'POST',headers:{'content-type':'application/json','x-rafli':'admin'},body:JSON.stringify(d)})
  if(seq!==previewSeq)return
  if(!r.ok&&r.status!==503)throw Error(r.status===400?await r.text():'Pratinjau gagal. Cek sesi admin.')
  const html=await r.text()
  if(!html.startsWith('<!doctype html>'))throw Error('Tidak dapat memuat halaman.')
  if(seq!==previewSeq)return
  frame.srcdoc=html;$('#liveStatus').textContent='Draf · belum diterbitkan'
 }catch(err){$('#liveStatus').textContent=err.message;frame.srcdoc=''}
}
$('#livePage').onchange=()=>previewSite()
$('#liveSize').onchange=ev=>$('#liveFrame').style.width=ev.target.value
$('#liveClose').onclick=()=>$('#sitePreview').close()
$('#sitePreview').onclose=()=>{document.body.classList.remove('sidePreview');clearTimeout(liveTimer);previewSeq++;$('#liveFrame').srcdoc=''}
$('#liveFrame').onload=()=>{
 const frame=$('#liveFrame')
 frame.contentDocument?.addEventListener('click',ev=>{
  const link=ev.target.closest('a');if(!link||link.closest('#filters'))return
  ev.preventDefault()
  const url=new URL(link.getAttribute('href'),location.origin)
  if(url.origin!==location.origin)return
  if(link.hash){frame.contentDocument.getElementById(link.hash.slice(1))?.scrollIntoView();return}
  const route=url.pathname.slice(1)||'home'
  if([...$('#livePage').options].some(o=>o.value===route)){$('#livePage').value=route;previewSite()}
 },true)
}

function compressor(){
 return `<div class="pane"><p>Buat salinan lebih kecil dari foto, audio, atau video hingga 60 MB. Biarkan aplikasi terbuka selama kompresi audio atau video berlangsung sesuai durasinya.</p>
 <label>File<input type="file" accept="image/*,video/*,audio/*" id="shrinkFile"></label>
 <label>Ukuran<select id="shrinkLevel"><option value="normal">Seimbang</option><option value="small">Hemat ruang</option></select></label>
 <button type="button" id="shrinkStart">Kompres</button> <button type="button" id="shrinkStop" hidden>Batal</button>
 <p id="shrinkStatus" role="status"></p><div id="shrinkOutput"></div></div>`
}
let compression
function setupCompressor(){
 const start=$('#shrinkStart'),stop=$('#shrinkStop'),out=$('#shrinkOutput'),status=$('#shrinkStatus')
 start.onclick=async()=>{
  const f=$('#shrinkFile').files[0];if(!f)return note('Pilih file dulu.',true)
  compression?.abort()
  const ctl=compression=new AbortController()
  out.replaceChildren();start.disabled=true;stop.hidden=false;status.textContent='Memproses…'
  stop.onclick=()=>ctl.abort()
  try{
   const result=await compress(f,$('#shrinkLevel').value==='small',v=>status.textContent='Kompresi · '+v,ctl.signal)
   if(ctl.signal.aborted)return
   const url=URL.createObjectURL(result)
   ctl.signal.addEventListener('abort',()=>URL.revokeObjectURL(url))
   status.textContent=bytes(f.size)+' → '+bytes(result.size)+' · '+Math.round((1-result.size/f.size)*100)+'% lebih kecil'
   out.innerHTML=sample({src:url,type:result.type.split('/')[0]})+`<div class="row"><a href="${url}" download="${result.name}">Unduh hasil</a><button type="button">Simpan ke pustaka</button></div>`
   out.querySelector('button').onclick=()=>run(async()=>{await uploadFiles('library',{files:[result]});note('Salinan tersimpan di pustaka.');out.querySelector('button').disabled=true})
  }catch(err){status.textContent=err.message}
  finally{start.disabled=false;stop.hidden=true}
 }
}

function home(){
 const pub=publicWorks(d);
 return `${d.maintenance?'<p class="warn">Maintenance aktif. Buka Tema, CV &amp; Backup untuk membuka situs kembali.</p>':""}<div class="metrics">${Object.entries({'Total karya':d.works.length,'Kategori':d.categories.length,'Tayang':pub.length,'Draf':d.works.filter(w=>w.status==='draft').length,'Pilihan tayang':pub.filter(w=>w.featured).length,'Akun sosial':d.links.length}).map(([name,n])=>`<div><strong>${n}</strong>${name}</div>`).join('')}</div>
 <div class="row">${btn('new','+ Tambah karya','','primary')}${btn('tab','Kelola kategori','cats')}${btn('tab','Ganti visual','hero')}</div>
 <div class="row"><b>Status proyek</b> ${d.availability==='hidden'?'Disembunyikan':e(availability[d.availability])} ${btn('tab','Ubah status','settings')}</div>
 <div id="localDrafts"></div><h3>Statistik pengunjung</h3><div id="visits" role="status">Memuat statistik…</div>
 <section class="storage"  aria-label="Penyimpanan">
 <div class="quotahead"><h3>Penyimpanan</h3><button type="button" id="refreshUsage">Perbarui</button></div>
 <div id="usage"></div><small id="usageTime" role="status"></small></section>
 <p>Perubahan berlaku setelah kamu tekan Simpan. Kategori kosong atau tersembunyi tidak muncul di halaman publik. Draf hanya bisa dilihat setelah masuk ke studio.</p>
 <h3>Karya pilihan di beranda</h3>${pub.filter(w=>w.featured).map(w=>btn('edit',w.title,d.works.indexOf(w))).join(' ')||'<p>Centang Karya pilihan saat mengedit karya yang sudah tayang.</p>'}`
}
function worklist(){
 const pub=publicWorks(d);
 return `<div class="row">${btn('new','+ Tambah karya','','primary')}<label class="upload">Unggah massal<input type="file" id="bulkFiles" multiple accept="image/*,audio/*,video/*"></label><input id="find"  type="search" placeholder="Cari karya" aria-label="Cari karya" value="${e(query)}">
 <select id="filter" aria-label="Status">${Object.entries({'':'Semua status',...states,featured:'Pilihan'}).map(([k,v])=>opt(k,v,filter)).join('')}</select>
 <select id="group" aria-label="Kategori">${Object.entries({'':'Semua kategori',...groupById(d.categories)}).map(([k,v])=>opt(k,v,group)).join('')}</select></div>
 ${d.works.map((w,i)=>`<div class="pane item" data-index="${i}" data-sort="${i}"><span data-handle title="Geser untuk mengurutkan">⠿</span><strong>${e(w.title)}</strong><p>${category(w,d)} · ${w.publishAt&&w.status==='published'&&Date.parse(w.publishAt+':00+07:00')>Date.now()?'Terjadwal · '+e(w.publishAt.replace('T',' '))+' WIB':states[w.status]}${w.status==='published'&&!pub.includes(w)&&(!w.publishAt||Date.parse(w.publishAt+':00+07:00')<=Date.now())?' (kategori disembunyikan)':''}${w.featured?' · ★ Pilihan':''}</p><div class="row">${btn('edit','Edit karya',i)}${btn('duplicate','Duplikat',i)}${i?btn('first','Jadikan pertama',i):''}${move('works',i)}</div></div>`).join('')}<p id="noresults">Belum ada karya yang cocok.</p>`
}
function search(){
 let n=0;
 for(const row of all('.item')){
  const w=d.works[row.dataset.index];
  row.hidden=!!((group&&w.category!==group)||(filter&&(filter==='featured'?!w.featured:w.status!==filter))||![w.title,w.desc,...w.tags].join(' ').toLowerCase().includes(query.toLowerCase()));if(!row.hidden)n++
 }
 $('#noresults').hidden=!!n
}
function sample(m){
 const src=e(m.src);return m.type==='image'?`<img src="${src}" loading="lazy" alt="Pratinjau">`:m.type==='audio'||m.type==='video'?`<${m.type} controls preload="none" src="${src}"></${m.type}>`:''
}
function pickApps(w){
 const chosen=w.apps||[];
 const custom=d.software.filter(t=>!t.key).map(t=>({...t,key:'custom:'+t.id}));
 const allApps=[...custom,...Object.entries(catalog).map(([key,t])=>({...t,key}))];
 const option=t=>`<button type="button" data-act="workApp" data-v="${e(t.key)}" aria-pressed="${chosen.includes(t.key)}">${appLogo(t)}${e(t.name)}${t.hidden?' (tersembunyi)':''}</button>`;
 const selected=chosen.map(key=>allApps.find(t=>t.key===key)).filter(Boolean);
 return `<div class="pane" id="workApps"><strong>Dibuat dengan</strong>
 <p>Pilih beberapa aplikasi sesuai urutan yang diinginkan. Klik lagi untuk melepas. Logo kustom bisa ditambahkan melalui Tools I Use.</p>
 <div class="appmarks">${selected.map(option).join('')}</div>
 <details><summary>Pilih aplikasi</summary>
 ${[...new Set(allApps.map(t=>t.group))].map(g=>`<h4>${e(g||'Logo kustom')}</h4><div class="appmarks">${allApps.filter(t=>t.group===g).map(option).join('')}</div>`).join('')}</details></div>`
}
function project(){
 const p='works.'+editing,w=get(p),c=d.categories.find(c=>c.id===w.category);
 return `<div class="row">${btn('back','← Daftar karya')}${btn('preview','Pratinjau karya')}</div>
 ${text(p+'.title','Judul','text',true,'maxlength="160"')}
 <div class="cols">${select(p+'.category','Kategori',groupById(d.categories))}${select(p+'.sub','Subkategori',{'':'Tanpa subkategori',...groupById(c?.subs||[])})}
 ${select(p+'.status','Status',states)}${check(p+'.featured','★ Karya pilihan di beranda')}</div>
 ${text(p+'.publishAt','Jadwal tayang (WIB, opsional)','datetime-local')}
 <small>Pilih status Publik dan simpan. Karya akan terlihat mulai waktu ini. Kosongkan untuk langsung tayang.</small>
 <section class="pane"><h3>Before &amp; After</h3><p>Gunakan dua gambar dengan rasio dan posisi objek yang sama.</p>
 <div class="cols">${fileBox(p+'.before','Before · Sebelum')}${fileBox(p+'.after','After · Sesudah')}</div></section>
 ${c?.hidden||c?.subs.some(s=>s.id===w.sub&&s.hidden)?'<p class="warn">Kategori disembunyikan. Aktifkan agar karya publik bisa tampil.</p>':''}
 ${text(p+'.desc','Deskripsi','textarea')}
 <details><summary>SEO karya</summary>${text(p+'.seoTitle','Judul pencarian','text',false,'maxlength="110"')}${text(p+'.seoDesc','Deskripsi pencarian','textarea',false,'maxlength="250"')}</details>
 <details><summary>English</summary>${text(p+'.titleEn','Judul (EN)')}${text(p+'.descEn','Deskripsi (EN)','textarea')}</details>
 <label>Tag, pisahkan dengan koma<input id="tags" value="${e(w.tags.join(', '))}"></label>
 <div class="row tags">${d.tags.map((t,i)=>btn('tag',t,i,w.tags.includes(t)?'active':'')).join('')}</div>
 ${pickApps(w)}${processFields(w,p)}
 ${fileBox(p+'.thumbnail','Thumbnail kartu (opsional)')}${fileBox(p+'.cover','Sampul karya / audio / video')}
 <div class="pane"><h3>Isi proyek</h3><p>Pilih beberapa media sekaligus. Maksimal 60 MB per file. JPG, PNG, GIF, WebP, MP3, M4A, WAV, OGG, MP4 atau WebM.</p>
 <div class="row"><label class="upload">Unggah media<input type="file" multiple data-upload="${p}.media" accept="image/*,audio/*,video/*"></label>${btn('pick','Pustaka',p+'.media')}${btn('link','+ Tautan atau YouTube')}</div>
 ${w.media.map((m,i)=>`<div class="medium">${sample(m)}${m.type==='image'?imageButton(p+'.media.'+i+'.src',m.src):''}${m.type==='link' ?text(p+'.media.'+i+'.src','URL HTTPS','url',true):''}${text(p+'.media.'+i+'.label','Keterangan / teks alternatif')}${move(p+'.media',i)}</div>`).join('')}</div>
 <details class="pane"><summary>Detail tambahan</summary>${Object.entries(details).map(([k,v],i)=>text(p+'.'+k,v,i<4?'text':'textarea')).join('')}</details>${btn('preview','Lihat sebelum menyimpan')}`
}
function cats(){
 return `<p>Subkategori kosong otomatis tersembunyi dari publik. Untuk menghapus kelompok yang masih dipakai, pindahkan karyanya dahulu.</p>
 <div class="row">${btn('cat','+ Kategori','','primary')}<select id="choose" aria-label="Pilih kategori">${d.categories.map((c,i)=>opt(i,c.name||'Kategori baru',index)).join('')}</select></div>
 ${d.categories[index]?categoryEditor():''}
 <div class="pane"><h3>Tag</h3><p>Perubahan nama atau penghapusan tag juga berlaku untuk karya yang memakainya.</p>
 <div class="row"><input id="newtag" placeholder="Nama tag" aria-label="Nama tag baru">${btn('addtag','Tambah tag')}</div>
 ${d.tags.map((t,i)=>`<div class="row"><input aria-label="Nama tag ${i+1}" value="${e(t)}" data-rename="${i}">${btn('deltag','Hapus tag',i,'danger')}</div>`).join('')}</div>`
}
function categoryEditor(){
 const p='categories.'+index,c=get(p);
 return `<div class="pane">${text(p+'.name','Kategori','text',true)}${select(p+'.icon','Ikon',Object.fromEntries(Object.entries(icons).map(([k,v])=>[k,v+' '+k])))}${check(p+'.hidden','Sembunyikan kategori')}${move('categories',index)}
 <h3>Subkategori</h3>${btn('sub','+ Subkategori')}
 ${c.subs.map((s,i)=>`<div class="subrow">${text(p+'.subs.'+i+'.name','Nama '+(i+1),'text',true)}${check(p+'.subs.'+i+'.hidden','Sembunyikan')}${move(p+'.subs',i)}</div>`).join('')}</div>`
}
function socials(){
 return `<p>Perbarui angka pengikut secara manual. Kosongkan jika belum tahu. Gunakan username sesuai profil aslinya.</p>${btn('network','+ Tambah akun','','primary')}
 ${d.links.map((a,i)=>{
 const p='links.'+i;
 return `<div class="pane">${text(p+'.title','Nama platform','text',true)}${text(p+'.url','URL profil','url',true)}
 <div class="cols">${select(p+'.icon','Ikon',{'other':'Tautan',...Object.fromEntries(Object.keys(logos).map(k=>[k,k]))})}${text(p+'.user','Username')}${text(p+'.count','Pengikut / pelanggan','number',false,'min="0" step="1"')}${check(p+'.hidden','Sembunyikan akun')}</div>
 ${fileBox(p+'.customIcon','Ikon sosial kustom')}<div id="network${i}">${card(a)}</div>${move('links',i)}</div>`}).join('')}`
}
function card(a){return social({...a,url:safe(a.url)?a.url:'#'})}
function toolkit(){
 const chosen=new Set(d.software.map(t=>t.key));
 const groups=[...new Set(Object.values(catalog).map(a=>a.group))];
 return `<p>Pilih aplikasi yang kamu gunakan. Setelah disimpan, logo tampil di beranda dan About Me. Daftar kosong otomatis disembunyikan.</p>
 ${btn('customTool','+ Unggah logo kustom','','primary')}
 <details class="pane" id="toolPicker" ${d.software.length?'':'open'}><summary>Pilih logo aplikasi (${Object.keys(catalog).length})</summary>
 ${groups.map(group=>`<h4>${e(group)}</h4><div class="appmarks">${Object.entries(catalog).filter(([,a])=>a.group===group).map(([k,a])=>`<button type="button" data-act="addTool" data-v="${k}" ${chosen.has(k)?'disabled':''}>${mark(k)}${e(a.name)}${chosen.has(k)?' ✓':''}</button>`).join('')}</div>`).join('')}</details>
 <h3>Aplikasi pilihan (${d.software.length})</h3>
 ${d.software.map((t,i)=>{const path='software.'+i;
 return `<div class="pane appitem">${t.key?mark(t.key):fileBox(path+'.src','Logo kustom · PNG atau WebP transparan disarankan')}
 ${text(path+'.name','Nama aplikasi','text',true,'maxlength="70"')}${check(path+'.hidden','Sembunyikan')}${move('software',i)}</div>`}).join('')}`
}
function about(){
 return fileBox('portrait','Foto profil')+visibility('portrait')+Object.entries(fields).map(([k,v],i)=>`<div class="pane">${text(k,v,i>1?'textarea':'text',k==='name')}${k!=='name'&&k!=='intro'?visibility(k):''}</div>`).join('')
}
function audioBox(path){
 const src=get(path);
 return `<div class="row">${src?`<audio style="max-width:100%" controls preload="none" src="${e(src)}"></audio>`:''}
 <label class="upload">Unggah audio<input type="file" accept="audio/*" data-upload="${path}"></label>${btn('pick','Pustaka',path)}${src?btn('clear','Lepas',path):''}</div>`
}
function extras(){
 return `<h3>Interactive Voice Booth</h3><p>Gunakan rekaman pendek milikmu. Centang hanya sampel yang siap tampil di beranda.</p>
 ${btn('demo','+ Tambah demo','','primary')}
 ${d.demos.map((a,i)=>{
 const k='demos.'+i;
 return `<div class="pane">${text(k+'.title','Nama demo','text',true,'maxlength="80"')}${text(k+'.genre','Karakter / gaya','text',false,'maxlength="50"')}${text(k+'.line','Naskah pendek','textarea',false,'maxlength="400"')}${audioBox(k+'.audio')}${check(k+'.live','Tampilkan di beranda')}${move('demos',i)}</div>`
 }).join('')}
 <h3>Kejutan lima klik</h3><p>Klik logo di beranda lima kali. Gambar dan suara yang diaktifkan dapat diakses publik.</p>
 ${check('egg.enabled','Aktifkan kejutan')}${fileBox('egg.image','Gambar meme (bawaan stiker senyum)')}${audioBox('egg.audio')}
 <h3>English</h3><p>Isi terjemahan profil bila perlu. Terjemahan karya ada di editor masing-masing karya.</p>
 ${text('bioEn','Perkenalan singkat (EN)','textarea')}${text('aboutEn','About Me (EN)','textarea')}`
}
async function visits(){
 const el=$('#visits');if(!el)return;
 try{
  const {days,rankings:rows=[],audience}=await api(null,'/api/visits');
  const total=(n,k)=>days.slice(0,n).reduce((a,b)=>a+b[k],0);
  const week=days.slice(0,7).reverse(),peak=Math.max(1,...week.map(d=>d.visits));
  el.innerHTML=`<div class="metrics">${[[1,'Hari ini'],[7,'7 hari'],[30,'30 hari']].map(([n,l])=>`<div>${l}<strong>${fmt(total(n,'visits'))}</strong>kunjungan<br>${fmt(total(n,'views'))} tampilan</div>`).join('')}</div>
  <div class="week">${week.map(d=>`<div><b>${fmt(d.visits)}</b><i style="height:${Math.round(65*d.visits/peak)}px"></i>${d.date.slice(8)}/${d.date.slice(5,7)}</div>`).join('')}</div>
  <p>Kunjungan per hari (WIB). Sesi baru setelah 30 menit tanpa membuka halaman di tab ini. Angka perkiraan sejak fitur aktif, tanpa sesi admin.</p>${chart(days,audience?.events)}${rankings(rows)}${audienceStats(audience)}`
 }catch{el.textContent='Statistik belum tersedia. Coba lagi nanti.'}
}
function historyEditor(){
 const awards=tab==='honors';
 return `<p>Urutkan entri sesuai tampilan yang kamu inginkan. Centang untuk menayangkan di beranda.</p>
 ${btn('milestone',awards?'+ Tambah sertifikat atau penghargaan':'+ Tambah perjalanan','','primary')}
 ${d[tab].map((t,i)=>{
  const p=tab+'.'+i;
  return `<div class="pane">${text(p+'.title','Judul','text',true,'maxlength="120"')}
  ${text(p+'.when','Tahun atau periode','text',false,'maxlength="50"')}
  ${text(p+'.info',awards?'Penerbit atau keterangan':'Cerita singkat','textarea',false,'maxlength="1200"')}
  ${awards?fileBox(p+'.photo','Gambar sertifikat atau penghargaan'):''}
  ${check(p+'.live','Tampilkan di beranda')}${move(tab,i)}</div>`
 }).join('')}`
}
function studioOptions(){
 return `<section class="pane"><h3>Download CV</h3>
 <p>PDF maksimal 3 MB. Periksa informasi pribadi sebelum membuka akses publik.</p>
 <div class="row"><label class="upload">Unggah PDF<input type="file" id="cvUpload" accept="application/pdf,.pdf"></label>
 ${d.cv?`<a href="/api/cv?id=${e(d.cv)}">Periksa PDF ↓</a>${btn('detachCV','Lepas CV')}`:''}</div>
 ${check('showCV','Tampilkan tombol di beranda dan About Me')}</section>
 <section class="pane"><h3>Theme Customizer</h3>
 ${text('color','Warna aksen','color',false,'style="height:48px"')}
 <label>Intensitas glow <output id="power">${d.glow}%</output><input type="range" min="0" max="200" data-path="glow" value="${d.glow}"></label>
 <div id="swatch" style="border-radius:16px;padding:30px;text-align:center;background:radial-gradient(ellipse,color-mix(in srgb,${d.color} ${d.glow*.22}%,transparent),transparent 75%)"><b style="color:${d.color}">Rafli Studio</b></div>
 ${btn('defaultTheme','Kembalikan hijau awal')}</section>
 <section class="pane"><h3>Maintenance Mode</h3>
 ${check('maintenance','Tutup situs publik sementara')}
 ${text('notice','Pesan untuk pengunjung','textarea',false,'maxlength="400"')}
 <p>Admin tetap bisa diakses di /admin. Matikan dan simpan untuk membuka situs kembali.</p></section>
 <section class="pane"><h3>Backup &amp; Restore</h3>
 <p>Cadangan JSON berisi konten tersimpan, pengaturan dan referensi berkas. Media, PDF dan statistik disimpan terpisah. Simpan cadangan secara pribadi karena memuat draf dan kontak.</p>
 <div class="row">${btn('backup','Unduh cadangan JSON')}<label class="upload">Pulihkan JSON<input type="file" id="restoreFile" accept=".json,application/json"></label></div></section>`
}
function backup(){
 const {version,admin,...data}=original;
 const url=URL.createObjectURL(new Blob([JSON.stringify({format:'rafli-1',created:new Date().toISOString(),data})],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='Rafli-Studio-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
async function restore(file){
 if(dirty)throw Error('Simpan atau batalkan perubahan sebelum memulihkan.');
 if(file.size>4100000)throw Error('Cadangan terlalu besar.');
 let parsed;try{parsed=JSON.parse(await file.text())}catch{}
 if(parsed?.format!=='rafli-1'||parsed.data?.schema!==2)throw Error('Cadangan Rafli Studio tidak valid.');
 const next=await api({action:'validate',data:parsed.data});
 if(!confirm('Muat '+next.works.length+' karya dari cadangan? Salinan data saat ini akan diunduh. Periksa isi dan pengaturan sebelum menekan Simpan.'))return;
 backup();d={...next,version:original.version,admin:true};editing=-1;index=0;change();render();note('Periksa hasil pemulihan. Tekan Simpan untuk menerapkan.')
}
async function uploadCV(file){
 if(file.size>3145728)throw Error('PDF maksimal 3 MB.');
 const pdf=await new Promise((resolve,reject)=>{
  const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=()=>reject(Error('PDF gagal dibaca.'));reader.readAsDataURL(file)
 });
 const result=await api({pdf},'/api/cv');
 d.cv=result.id;change();render();note('PDF siap. Centang opsi tampilkan dan simpan untuk menerbitkan.')
}
function rankings(rows){
 const scores=new Map(rows.map(r=>[r.id,r]));
 const list=key=>{
  const ranked=d.works.map(w=>({title:w.title,count:scores.get(w.id)?.[key]||0})).filter(x=>x.count).sort((a,b)=>b.count-a.count);
  return ranked.length?'<ol>'+ranked.map(r=>`<li>${e(r.title)} · <b>${fmt(r.count)}</b></li>`).join('')+'</ol>':'<p>Belum ada aktivitas.</p>'
 };
 return `<h3>Analytics karya · 30 hari</h3><div class="cols"><div class="pane"><b>Paling sering dibuka</b>${list('views')}</div><div class="pane"><b>Paling sering diputar</b>${list('plays')}</div></div>
 <small>Sejak fitur aktif. Pemutaran audio dan video di detail karya dihitung sekali hingga selesai. Sematan eksternal seperti YouTube tidak dihitung.</small>`
}

function reviews(){
 return `<p>Gunakan ulasan asli dengan izin pemberi ulasan. Hanya entri yang dicentang untuk tayang dan sudah disimpan yang muncul di beranda.</p>
 ${btn('review','+ Tambah testimoni','','primary')}
 ${d.testimonials.map((t,i)=>{
 const path='testimonials.'+i;
 return `<div class="pane">${text(path+'.name','Nama yang boleh ditampilkan','text',true,'maxlength="90"')}
 ${text(path+'.role','Peran, organisasi, atau proyek (opsional)','text',false,'maxlength="140"')}
 ${fileBox(path+'.photo','Foto pengulas (opsional)')}
 <label>Rating dari pengulas<select data-path="${path}.rating">
 <option value="">Tanpa rating</option>
 ${[5,4,3,2,1].map(n=>`<option value="${n}" ${Number(t.rating)===n?'selected':''}>${'★'.repeat(n)}${'☆'.repeat(5-n)} · ${n}/5</option>`).join('')}
 </select></label>
 ${text(path+'.quote','Isi ulasan','textarea',true,'maxlength="1000"')}
 ${check(path+'.published','Tampilkan di beranda')}${move('testimonials',i)}</div>`
 }).join('')||'<p>Belum ada testimoni. Bagian ini otomatis disembunyikan dari beranda.</p>'}`
}
function orderEditor(){
 return `<p>Atur bagian beranda dari atas ke bawah. Bagian kosong atau tersembunyi akan dilewati. Menu navigasi dan footer tetap di tempatnya.</p>
 <ol class="orderList">${d.homeOrder.map((key,i)=>`<li class="pane" data-sort="${i}"><span data-handle title="Geser untuk mengurutkan">⠿</span><strong>${i+1}. ${homeBlocks[key]}</strong><div class="row">
 ${i?btn('raise','Ke atas',key)+btn('shiftUp','↑ Naik',key):''}
 ${i<d.homeOrder.length-1?btn('shiftDown','↓ Turun',key):''}</div></li>`).join('')}</ol>
 ${btn('defaultOrder','Kembalikan urutan awal')}`
}
// Only the short mono sample leaves the browser, even for a longer recording.
async function clickFile(file){
 if(!file?.size||file.size>5*1024*1024)throw Error('Pilih audio hingga 5 MB.');
 const rate=44100;
 const decoded=await new OfflineAudioContext(1,rate,rate).decodeAudioData(await file.arrayBuffer()).catch(()=>{throw Error('Audio tidak terbaca. Coba MP3 atau WAV.')});
 const n=Math.min(rate,decoded.length);
 if(!n)throw Error('Audio kosong.');
 const bytes=new ArrayBuffer(44+n*2),v=new DataView(bytes);
 const label=(p,s)=>[...s].forEach((c,i)=>v.setUint8(p+i,c.charCodeAt(0)));
 const short=(p,x)=>v.setUint16(p,x,true),long=(p,x)=>v.setUint32(p,x,true);
 label(0,'RIFF');long(4,36+n*2);label(8,'WAVEfmt ');long(16,16);short(20,1);short(22,1);
 long(24,rate);long(28,rate*2);short(32,2);short(34,16);label(36,'data');long(40,n*2);
 const channels=Array.from({length:decoded.numberOfChannels},(_,i)=>decoded.getChannelData(i));
 for(let i=0;i<n;i++){
  let x=0;for(const ch of channels)x+=ch[i];
  v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,x/channels.length))*32767),true)
 }
 const id='cl-'+uid()+'.wav';
 await uploadCloud(id,new File([bytes],'klik.wav',{type:'audio/wav'}));
 d.fx.audio=prefix+id;d.fx.custom=true;change();render();
 note((decoded.length>rate?'Diambil 1 detik pertama. ':'Efek siap. ')+'Coba pratinjau, lalu simpan perubahan.')
}
function fxPanel(){
 const f=d.fx;
 return `<div class="pane" id="fxPanel"><strong>Efek suara klik</strong>
 ${check('fx.enabled','Sediakan tombol suara untuk pengunjung')}
 <p>Suara awalnya mati. Pengunjung bisa mengaktifkannya lewat ikon speaker. Pilihan mereka tersimpan di browser.</p>
 <label>Volume <output id="fxVol">${f.volume}%</output><input type="range" min="0" max="100" step="1" data-path="fx.volume" value="${f.volume}"></label>
 <p>MP3, WAV, M4A, atau OGG hingga 5 MB. Hanya 1 detik pertama yang diunggah. Gunakan klip yang boleh diputar di situs publik.</p>
 <div class="row"><label class="upload">${f.audio?'Ganti':'Unggah'} suara kustom<input type="file" id="fxFile" accept="audio/*"></label>
 ${f.audio?btn('removeFx','Lepas file'):''}</div>
 ${f.audio?check('fx.custom','Gunakan suara kustom (hapus centang untuk suara bawaan)'):'Suara bawaan'}
 <div class="row">${btn('tryFx','▶ Pratinjau suara','','primary')}</div></div>`
}
function prefs(){
 return `${fxPanel()}<div class="pane"><strong>Efek kursor</strong>${check('cursorGlow','Aktifkan cahaya dan lingkaran kursor')}<p>Berlaku untuk semua pengunjung yang memakai mouse. Efek 3D kartu tetap aktif.</p></div>
 <div class="pane">${select('availability','Status proyek',availability)}<p>Tampil di beranda dan bagian kontak. Pesan tetap bisa masuk saat kamu sedang sibuk.</p></div>
 <div class="pane">${Object.entries(settings).map(([k,v])=>text(k,v,['bio','description'].includes(k)?'textarea':k==='email'?'email':'text',['header','brand','title'].includes(k))).join('')}</div>
 ${fileBox('portrait','Foto profil')}${fileBox('brandImage','Logo situs')}${fileBox('banner','Banner beranda')}${fileBox('favicon','Favicon')}${fileBox('og','Gambar saat tautan dibagikan')}
 <h3>Bagian yang ditampilkan</h3>${Object.keys(sections).map(visibility).join('')}<p>Pilih Karya untuk menandai pilihan di beranda.</p>`
}
const labels={x:'Horizontal (%)',y:'Vertikal (%)',size:'Ukuran (%)',angle:'Rotasi (°)',z:'Lapisan',speed:'Durasi (detik)',float:'Gerakan (px)',depth:'Paralaks',opacity:'Opasitas (%)'};
let phone=false;
function hero(){
 const p='objects.'+index,o=get(p);
 return `<div class="row">${btn('addobj','+ Tambah objek','','primary')}${btn('screen',phone?'Lihat desktop':'Lihat HP')}
 <select id="choose" aria-label="Pilih objek">${d.objects.map((a,i)=>opt(i,a.label,index)).join('')}</select></div>
 <p>Geser objek di pratinjau atau atur dengan slider. Gunakan PNG atau WebP transparan. Kamera dan mikrofon bawaan adalah ilustrasi.</p>
 <div class="heroedit"><div class="sample ${phone?'phone':''}"><div class="board">${d.objects.map(object).join('')}</div></div>
 ${o?`<div>${text(p+'.label','Nama objek','text',true)}${fileBox(p+'.src','Gambar','prop')}${check(p+'.hidden','Nonaktifkan')}${check(p+'.desktop','Desktop')}${check(p+'.mobile','HP')}
 ${Object.entries(limits).map(([k,[min,max]])=>`<label>${labels[k]} <output id="out${k}">${o[k]}</output><input id="range${k}" data-path="${p}.${k}" type="range" value="${o[k]}" min="${min}" max="${max}" step="${k==='speed'?'.1':'1'}"></label>`).join('')}
 ${btn('reset','Reset posisi')}${move('objects',index)}</div>`:''}</div>`
}
function showObj(){
 const o=d.objects[index],el=$('.prop[data-i="'+index+'"]');if(!el)return;
 el.setAttribute('style',objectStyle(o)+';--i:'+index);el.hidden=o.hidden||!(phone?o.mobile:o.desktop);
 for(const k in limits){$('#out'+k).value=o[k];$('#range'+k).value=o[k]}
}
function drag(){
 const board=$('.board');
 all('.prop').forEach((el,i)=>{
  el.classList.toggle('current',index===i);
  el.hidden=d.objects[i].hidden||!(phone?d.objects[i].mobile:d.objects[i].desktop);
  el.onpointerdown=event=>{
   if(i!==index){index=i;render();return}
   event.preventDefault();el.setPointerCapture(event.pointerId);
   const box=board.getBoundingClientRect(),o=d.objects[i],x=o.x,y=o.y;
   el.onpointermove=ev=>{
    o.x=Math.min(100,Math.max(0,Math.round(x+100*(ev.clientX-event.clientX)/box.width)));
    o.y=Math.min(100,Math.max(0,Math.round(y+100*(ev.clientY-event.clientY)/box.height)));
    showObj();change()
   };el.onlostpointercapture=()=>el.onpointermove=null
  }
 })
}
async function loadLibrary(path){
 target=path;const picker=$('#picker'),area=path?picker:$('#panel');
 area.innerHTML='<p>Memuat pustaka…</p>';if(path)picker.showModal();
 const entries=[];let cursor='',warning='';
 try{
  do{
   const page=await api(null,'/api/library?cursor='+encodeURIComponent(cursor));
   warning=page.warning||warning;entries.push(...page.files);cursor=page.cursor
  }while(cursor);
  if(!path&&tab!=='library')return;
  entries.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
  files=entries.filter(f=>path==='reel'||path.endsWith('.video')?f.type==='video':path.endsWith('.audio')?f.type==='audio':!path||path.endsWith('.media')||f.type==='image'&&(!path.startsWith('objects.')||/\.(webp|png|jpg)$/.test(f.id)));
  area.innerHTML=`${!path?libraryFolders():""}${path?btn('close','Tutup'):'<label class="upload">Unggah file<input type="file" multiple data-upload="library" accept="image/*,audio/*,video/*"></label>'}
  ${warning?`<p role="alert">${e(warning)}</p>`:''}<p>${files.length} file · ${(files.reduce((s,f)=>s+f.size,0)/1048576).toFixed(2)} MB. File yang dipakai, termasuk di draf, tidak dapat dihapus.</p>
  <div class="lib">${files.map((f,i)=>`<div class="pane">${sample(f)}${!path&&f.type==='image'?imageButton('library:'+i,f.src):''}<small>${e(f.id.slice(0,8))} · ${e(f.id.split('.').pop().toUpperCase())} · ${Math.ceil(f.size/1024).toLocaleString('id-ID')} KB</small>
  ${path?'':'<select aria-label="Folder file" data-file-group="'+e(f.id)+'">'+folderMenu(d.fileGroups[f.id])+'</select>'}${path?btn('reuse','Pilih file',i):f.used?'Sedang dipakai':btn('remove','Hapus permanen',i,'danger')}</div>`).join('')}</div>`
 }catch(err){area.textContent=err.message;if(path)area.insertAdjacentHTML('beforeend',btn('close','Tutup'))}
}
function selaPanel(){
 return `<div class="pane"><h3>SELA Lyrics</h3>
 <p><a href="${selaUrl}" target="_blank" rel="noopener">Lihat halaman SELA Lyrics ↗</a></p>
 ${check('selaLive','Publikasikan halaman dan tampilkan di navigasi')}
 ${text('selaTitle','Judul halaman','text',false,'maxlength="90" placeholder="Lirik yang ikut hidup."')}
 ${text('selaIntro','Deskripsi aplikasi','textarea',false,'maxlength="500"')}
 ${text('selaNote','Catatan versi atau pengumuman','textarea',false,'maxlength="350"')}
 <h3>Distribusi Windows</h3>
 ${check('selaDownloads','Aktifkan unduhan setelah rilis publik tersedia')}
 ${check('selaStats','Tampilkan jumlah unduhan')}
 ${text('selaLabel','Teks tombol','text',false,'maxlength="48" placeholder="Unduh untuk Windows"')}
 <p>Installer EXE dan MSI mengikuti rilis stabil terbaru di <a href="https://github.com/YTRafli457/SELA-Lyrics/releases" target="_blank" rel="noopener">GitHub Releases ↗</a>. Tanpa EXE publik, tombol menampilkan Segera hadir. Statistik menjumlahkan unduhan installer dari seluruh rilis stabil.</p></div>`
}
function initStudio(data){
 for(const k of ['selaLive','selaDownloads','selaStats'])data[k]??=true

 for(const key of ['services','clients','faq','trash','folders','activity'])data[key]??=[]
 data.fileGroups??={};data.features??={}
 for(const k of ['transitions','masonry','playlist','dynamic','inquiry'])data.features[k]??=true
 for(const w of data.works){w.steps??=[];w.bts??=[]}
 for(const k of defaultOrder())if(!data.homeOrder.includes(k))data.homeOrder.push(k)
 return data
}
function videoBox(path){
 return `<div class="pane">${get(path)?`<video controls playsinline preload="metadata" style="width:100%;max-height:280px" src="${e(get(path))}"></video>`:''}
 <div class="row"><label class="upload">Unggah video<input type="file" data-upload="${path}" accept="video/mp4,video/webm"></label>${btn('pick','Pustaka',path)}${get(path)?btn('clear','Lepas video',path):''}</div></div>`
}
function experience(){
 return `<h3>Pengalaman pengunjung</h3><div class="pane">${Object.entries({dynamic:'Hero interaktif berdasarkan kategori',masonry:'Galeri masonry di Works',transitions:'Transisi halaman',playlist:'Playlist, kecepatan & ulang audio',inquiry:'Formulir kebutuhan proyek',watermark:'Watermark otomatis pada foto karya'}).map(([k,v])=>check('features.'+k,v)).join('')}
 <p>Watermark memakai logo situs pada JPG, PNG, dan WebP di halaman publik. Uji hasilnya sesudah menyimpan. Berkas asli tetap ada di pustaka.</p></div>
 <h3>Cinematic Showreel</h3>${text('reelTitle','Judul video','text',false,'maxlength="100"')}${videoBox('reel')}${fileBox('reelPoster','Poster video')}${check('reelLive','Tampilkan video di beranda')}`
}
function offerings(){
 const key=tab,service=key==='services',client=key==='clients'
 return `<p>${service?'Tulis harga lengkap termasuk mata uang dan satuan, misalnya Rp150.000 / desain. PDF hanya memuat jasa yang dicentang.':client?'Gunakan hanya logo klien yang mengizinkan publikasi.':'Pertanyaan dan jawaban yang dicentang tampil di beranda.'}</p>
 <div class="row">${btn('offer','+ Tambah entri','','primary')}${service?btn('rates','Unduh Rate Card PDF'):''}</div>
 ${d[key].map((t,i)=>{
  const p=key+'.'+i
  return `<div class="pane">${text(p+'.title',client?'Nama klien':service?'Nama jasa':'Pertanyaan','text',true,'maxlength="130"')}
  ${client?fileBox(p+'.photo','Logo klien'):text(p+'.info',service?'Deskripsi':'Jawaban','textarea',!service,'maxlength="1200"')}
  ${service?text(p+'.price','Harga mulai dari','text',false,'maxlength="60"'):''}
  ${check(p+'.live','Tampilkan di beranda')}${move(key,i)}</div>`
 }).join('')}`
}
function processFields(w,p){
 return ['steps','bts'].map(k=>`<details><summary>${k==='steps'?'Project Timeline':'Behind the Scenes'} · ${w[k]?.length||0}</summary>
 ${(w[k]||[]).map((t,i)=>{
 const key=p+'.'+k+'.'+i
 return `<div class="pane">${text(key+'.title','Judul','text',true,'maxlength="100"')}
 ${k==='steps'?text(key+'.when','Tanggal / durasi','text',false,'maxlength="60"'):fileBox(key+'.photo','Foto proses')+videoBox(key+'.video')}
 ${text(key+'.info','Keterangan','textarea',false,'maxlength="800"')}${move(p+'.'+k,i)}</div>`
 }).join('')}${btn('addProcess','+ Tambah tahap',k)}</details>`).join('')
}
function trashPanel(){
 return `<p>Pulihkan sebagai draf. Hapus permanen melepas karya dari daftar tanpa menghapus file pustaka.</p>${d.trash.map((w,i)=>`<div class="pane"><b>${e(w.title)}</b><p>${stamp(w.deletedAt)}</p><div class="row">${btn('undelete','Pulihkan',i)}${btn('delete','Hapus permanen','trash:'+i,'danger')}</div></div>`).join('')||'Sampah kosong.'}`
}
function activityPanel(){
 return '<p>100 penyimpanan terakhir · WIB</p>'+d.activity.map(a=>`<div class="pane"><small>${stamp(a.time)}</small><h3>${e(a.areas.join(', ')||'Simpan')}</h3>Ditambah ${a.added} · Dikeluarkan ${a.removed}</div>`).join('')
}
let month=new Date(Date.now()+7*3600000).toISOString().slice(0,7)
function calendarPanel(){
 const [year,m]=month.split('-').map(Number),first=new Date(Date.UTC(year,m-1,1)),offset=(first.getUTCDay()+6)%7,days=new Date(Date.UTC(year,m,0)).getUTCDate()
 const entries=d.works.map((w,i)=>({...w,i})).filter(w=>w.publishAt?.startsWith(month)).sort((a,b)=>a.publishAt.localeCompare(b.publishAt))
 return `<div class="row">${btn('month','←','-1')}<strong>${first.toLocaleString('id-ID',{month:'long',year:'numeric',timeZone:'UTC'})}</strong>${btn('month','→','1')}</div>
 <p>Jadwal WIB · tekan tanggal untuk melihat karya. Hanya karya Publik dengan kategori aktif yang tayang.</p>
 <div class="monthGrid">${'Sen Sel Rab Kam Jum Sab Min'.split(' ').map(s=>'<small>'+s+'</small>').join('')}${'<span></span>'.repeat(offset)}${Array.from({length:days},(_,i)=>{
 const n=entries.filter(w=>Number(w.publishAt.slice(8,10))===i+1).length
 return n?btn('day',String(i+1)+' •',i+1,'primary'):'<span>'+(i+1)+'</span>'
 }).join('')}</div><div id="agenda">${entries.map(w=>`<div class="row" data-date="${Number(w.publishAt.slice(8,10))}">${w.publishAt.slice(8).replace('T',' · ')} · ${states[w.status]} ${btn('edit',w.title,w.i)}</div>`).join('')||'Belum ada jadwal.'}</div>`
}
function statsPanel(){
 return '<div id="visits">Memuat statistik…</div>'
}
function chart(days,events={}){
 const max=Math.max(1,...days.map(x=>x.views))
 return `<h3>Tampilan per hari · 30 hari</h3><div class="spark">${days.slice().reverse().map(r=>`<button type="button" title="${e(r.date)} · ${r.views}" data-act="point" data-v="${e(r.date)} · ${r.views} tampilan · ${r.visits} kunjungan" style="height:${Math.max(3,100*r.views/max)}%"></button>`).join('')}</div><p id="pointLabel">Tekan batang untuk melihat tanggal dan jumlah.</p><h3>Interaksi 30 hari</h3>${Object.entries(events).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<p>${e(k)} · ${v}</p>`).join('')||'<p>Belum ada interaksi.</p>'}<small>Klik kontak dihitung saat membuka opsi pengiriman. Jumlah pesan terkirim tidak dilacak.</small>`
}
function linksPanel(){
 return '<p>Cek tautan HTTPS yang sudah disimpan di karya dan media sosial. Beberapa situs membatasi pemeriksaan otomatis.</p>'+btn('checkLinks','Periksa tautan')+'<div id="checks"></div>'
}
async function scanLinks(){
 const box=$('#checks');box.textContent='Memeriksa…'
 let offset=0
 do{
  const {rows,total}=await api({offset},'/api/links')
  if(!offset)box.textContent=total?'':'Tidak ada tautan HTTPS.'
  for(const r of rows)box.insertAdjacentHTML('beforeend',`<div class="pane"><b>${e(r.status)}</b><p><a href="${e(r.url)}" target="_blank" rel="noopener noreferrer">${e(r.url)}</a></p></div>`)
  offset+=rows.length;if(!rows.length||offset>=total)break
 }while(box.isConnected)
}
function folderMenu(sel,all=false){
 return '<option value="">'+(all?'Semua folder':'Tanpa folder')+'</option>'+d.folders.map(t=>opt(t.id,t.name,sel)).join('')
}
function libraryFolders(){
 return `<div class="row"><input id="folderName" placeholder="Nama folder" maxlength="70"><select aria-label="Filter folder" id="folderSelect">${folderMenu('',true)}<option value="loose">Tanpa folder</option></select>${btn('addFolder','+ Folder')}${btn('renameFolder','Ganti nama')}${btn('dropFolder','Hapus folder')}</div>`
}
function filterFolder(){
 const folder=$('#folderSelect')?.value
 for(const card of all('.lib [data-file-group]')){
  const id=card.dataset.fileGroup
  card.closest('.pane').hidden=!!folder&&(d.fileGroups[id]||'loose')!==folder
 }
}
function enableDrag(){
 let source,over
 for(const handle of all('[data-handle]')){
  handle.onpointerdown=event=>{
   source=handle.closest('[data-sort]');handle.setPointerCapture(event.pointerId);source.classList.add('dragging');event.preventDefault()
  }
  handle.onpointermove=event=>{
   if(!source)return
   const target=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-sort]')
   if(over!==target){over?.classList.remove('dropOver');over=target;over?.classList.add('dropOver')}
   if(event.clientY<70||event.clientY>innerHeight-90)scrollBy(0,event.clientY<70?-24:24)
  }
  handle.onpointercancel=()=>{over?.classList.remove('dropOver');source?.classList.remove('dragging');source=over=null}
  handle.onpointerup=()=>{
   if(source&&over&&source!==over){
    const arr=tab==='order'?d.homeOrder:d.works
    arr.splice(+over.dataset.sort,0,...arr.splice(+source.dataset.sort,1));change();render()
   }
   handle.onpointercancel()
  }
 }
}

function render(){initStudio(d);
 compression?.abort();
 $('#tabs').innerHTML=Object.entries(tabs).map(([id,label])=>btn('tab',label,id,tab===id?'active':'')).join('');
 $('#heading').textContent=tabs[tab];
 const jump=$('#jumpPanel')
 jump.innerHTML=Object.entries(tabs).map(([id,label])=>opt(id,label,tab)).join('')
 jump.onchange=()=>{page(jump.value);jump.value=tab}
 for(const button of all('#fastNav button'))button.setAttribute('aria-pressed',String(button.dataset.v===tab))
 
 $('.savebar').hidden=tab==='home';
 $('#panel').innerHTML=({home,sela:selaPanel,experience,services:offerings,clients:offerings,faq:offerings,calendar:calendarPanel,trash:trashPanel,activity:activityPanel,checker:linksPanel,analytics:statsPanel,seo,digital,compressor,history:()=>'<h3>10 versi terakhir</h3><p>Waktu pencadangan dalam WIB. Pulihkan sebagai draf, periksa, lalu simpan. File media yang dihapus permanen tidak dapat dikembalikan.</p><div id="snapshots">Memuat…</div>',timeline:historyEditor,honors:historyEditor,studio:studioOptions,order:orderEditor,works:editing<0?worklist:project,cats,hero,extras,toolkit,reviews,social:socials,about,settings:prefs,library:()=>''})[tab]();
 if(tab==='seo')seoPreview()
 if(tab==='history')versions()
 if(tab==='compressor')setupCompressor()
 if(tab==='home'){recoveries();visits();$('#refreshUsage').onclick=()=>loadUsage(true);loadUsage()}
 if(tab==='library')loadLibrary('');
 if(tab==='works'&&editing<0)search();
 if(tab==='hero')drag();if(tab==='analytics')visits();if(tab==='order'||tab==='works'&&editing<0)enableDrag()
}
function attach(path,f){
 if(path==='library')return;
 if(path.endsWith('.media'))get(path).push({type:f.type,src:f.src,label:''});
 else bind(path,f.src);
 change()
}
async function uploadCloud(id,file){
 const endpoint='/api/upload?id='+encodeURIComponent(id);
 let url=endpoint,body=file,fields;
 if(file.size>4*1024*1024){
  ({url,fields}=await api({action:'sign',size:file.size},endpoint));
  body=new FormData();
  for(const [k,v] of Object.entries(fields))body.append(k,v);
  body.append('file',file)
 }
 return new Promise((resolve,reject)=>{
  const req=new XMLHttpRequest();
  req.open('POST',url);req.responseType='json';req.timeout=600000;
  if(!fields){req.setRequestHeader('content-type','application/octet-stream');req.setRequestHeader('x-rafli','admin')}
  req.upload.onprogress=ev=>{if(ev.lengthComputable)note('Unggah '+file.name+' · '+Math.round(ev.loaded*100/ev.total)+'%')};
  req.onerror=req.ontimeout=req.onabort=()=>reject(Error('Unggahan terputus. Coba lagi.'));
  req.onload=()=>{
   const r=req.response;
   if(req.status===200&&(fields?r?.public_id===fields.public_id&&r.type==='authenticated'&&r.bytes===file.size:r?.ok))return resolve();
   reject(Error(!fields&&typeof r?.error==='string'?r.error:'Cloudinary menolak unggahan. Periksa ukuran, format, dan batas akun.'))
  };
  req.send(body)
 })
}
async function uploadFiles(path,input,onUploaded){
 for(const f of Array.from(input.files)){
  if(!Object.hasOwn(mime,f.type)||(path==='reel'||path.endsWith('.video')?!f.type.startsWith('video/'):path.endsWith('.audio')?!f.type.startsWith('audio/'):!path.endsWith('.media')&&path!=='library'&&!f.type.startsWith('image/'))||(path.startsWith('objects.')&&!['image/png','image/webp'].includes(f.type)))throw Error('Format file tidak sesuai.');
  if(!f.size||f.size>60*1024*1024)throw Error('File kosong atau lebih dari 60 MB.');
  if(f.type.startsWith('image/'))await decodeImage(f);
  const id='cl-'+uid()+'.'+mime[f.type];
  note('Mengunggah '+f.name+'…');
  await uploadCloud(id,f);
  if(onUploaded)onUploaded(prefix+id,f.type.split('/')[0]);else attach(path,{src:prefix+id,type:f.type.split('/')[0]})
 }
 note('Unggahan selesai. Gunakan file asli atau pilih Sunting gambar.'+(path==='library'?'':' Simpan perubahan untuk menerapkan.'))
}
const tagsFromInput=s=>[...new Set(s.split(',').map(t=>t.trim()).filter(Boolean))];
$('#editor').oninput=ev=>{
 const el=ev.target,path=el.dataset.path;
 if(el.id==='find'){query=el.value;search();return}
 if(el.id==='tags'){get('works.'+editing).tags=tagsFromInput(el.value);change();return}
 if(!path)return;
 bind(path,el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value);change();
 if(tab==='seo')seoPreview();
 if(path==='color'||path==='glow'){
  $('#power').textContent=d.glow+'%';
  $('#swatch b').style.color=d.color;
  $('#swatch').style.background='radial-gradient(ellipse,color-mix(in srgb,'+d.color+' '+d.glow*.22+'%,transparent),transparent 75%)'
 }
 if(path==='fx.volume')$('#fxVol').textContent=el.value+'%';
 if(path.startsWith('links.')){const i=path.split('.')[1];$('#network'+i).innerHTML=card(d.links[i])}
 if(path.startsWith('objects.'))showObj()
};
$('#editor').onchange=ev=>{
 const el=ev.target,{path,rename,vis}=el.dataset;
 if(el.id==='folderSelect'){filterFolder();return}
 if(el.dataset.fileGroup){const id=el.dataset.fileGroup;if(el.value)d.fileGroups[id]=el.value;else delete d.fileGroups[id];change();filterFolder();return}
 if(el.id==='bulkFiles')return run(async()=>{
  const cat=group||d.categories[0]?.id
  if(!cat||d.works.length+el.files.length>400)throw Error('Periksa kategori dan batas 400 karya.')
  if(!confirm('Buat satu draf per file dalam '+d.categories.find(c=>c.id===cat).name+'?'))return
  try{
   for(const file of Array.from(el.files)){
    const w={id:uid(),title:file.name.replace(/\.[^.]+$/,'').slice(0,160)||'Karya',category:cat,sub:'',tags:[],media:[],status:'draft',featured:false,desc:'',cover:''}
    await uploadFiles('library',{files:[file]},(src,type)=>{w.media.push({src,type,label:''});d.works.unshift(w);change()})
   }
  }finally{filter='draft';query='';render()}
 })
 if(el.id==='restoreFile'||el.id==='cvUpload'){
  const file=el.files[0];el.value='';
  if(file)run(()=>el.id==='cvUpload'?uploadCV(file):restore(file));return
 }
 if(el.id==='fxFile'){
  const file=el.files[0];el.value='';
  if(file)run(async()=>{stopClick();note('Menyiapkan suara…');await clickFile(file)});
  return
 }
 if(el.dataset.upload){run(async()=>{try{await uploadFiles(el.dataset.upload,el)}finally{render()}});return}
 if(el.id==='choose'){index=Number(el.value);render()}
 if(el.id==='filter'||el.id==='group'){filter=$('#filter').value;group=$('#group').value;search()}
 if(vis){d.hidden=d.hidden.filter(k=>k!==vis);if(!el.checked)d.hidden.push(vis);change()}
 if(path?.endsWith('.category')){d.works[editing].sub='';render()}
 if(path?.match(/^categories\.\d+\.name/))$('#choose').options[index].textContent=el.value;
 if(rename!==undefined){
  const old=d.tags[rename],next=el.value.trim();
  if(old===next)return;
  if(!next||d.tags.includes(next)){el.value=old;note('Pakai nama tag lain.',true);return}
  d.tags[rename]=next;d.works.forEach(w=>w.tags=w.tags.map(t=>t===old?next:t));change()
 }
};
function removeOrMove(act,key){
 const [p,n]=key.split(':'),i=+n,a=get(p),item=a[i],isCat=p==='categories'||p.endsWith('.subs');
 if(act==='delete'){
  if(p==='works'){
   if(d.trash.length>=400)return note('Kosongkan sebagian sampah dulu.',true)
   if(confirm('Pindahkan karya ke sampah? Tekan Simpan untuk menerapkan.')){d.trash.unshift({...a.splice(i,1)[0],deletedAt:Date.now()});change();render()}return
  }
  if(p==='software'&&[...d.works,...d.trash].some(w=>w.apps?.includes('custom:'+item.id)))return note('Lepas logo dari karya yang memakainya terlebih dahulu.',true);
  if(isCat&&[...d.works,...d.trash].some(w=>p==='categories'?w.category===item.id:w.category===d.categories[index].id&&w.sub===item.id))return note('Masih dipakai. Pindahkan karya ke kategori lain dahulu.',true);
  if(!confirm('Hapus '+(item.name||item.label||item.title||'entri ini')+'? Tekan Simpan untuk menerapkan.'))return;
  a.splice(i,1);if(['categories','objects'].includes(p))index=Math.max(0,Math.min(i,a.length-1))
 }else{
  const to=act==='up'?i-1:i+1;a.splice(to,0,...a.splice(i,1));if(['categories','objects'].includes(p))index=to
 }
 change();render()
}
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-act]');if(!button||busy)return;
 const {act:a,v}=button.dataset,i=+v;
 if(a==='month'){const [y,m]=month.split('-').map(Number);month=new Date(Date.UTC(y,m-1+i,1)).toISOString().slice(0,7);return render()}
 if(a==='day'){for(const r of all('#agenda [data-date]'))r.hidden=r.dataset.date!==v;return}
 if(a==='point')return $('#pointLabel').textContent=v
 if(a==='checkLinks')return run(scanLinks)
 if(a==='rates')return run(()=>rateCard(d))
 if(['addFolder','renameFolder','dropFolder'].includes(a)){
  const id=$('#folderSelect').value,name=$('#folderName').value.trim(),f=d.folders.find(x=>x.id===id)
  if(a!=='addFolder'&&!f)return note('Pilih folder dulu.',true)
  if(a!=='dropFolder'&&!name)return note('Isi nama folder.',true)
  if(a==='addFolder')d.folders.push({id:uid(),name})
  else if(a==='renameFolder')f.name=name
  else{if(!confirm('Hapus folder dan pertahankan semua file?'))return;d.folders=d.folders.filter(x=>x!==f);for(const k in d.fileGroups)if(d.fileGroups[k]===id)delete d.fileGroups[k]}
  change();return render()
 }
 if(a==='duplicate'||a==='undelete'){
  if(d.works.length>=400)return note('Batas 400 karya.',true)
  const w=a==='duplicate'?structuredClone(d.works[i]):d.trash.splice(i,1)[0]
  if(a==='duplicate'){w.id=uid();w.title=('Salinan '+w.title).slice(0,160)}
  d.works.unshift({...w,status:'draft',publishAt:'',deletedAt:0,featured:false});filter='draft';query='';change();render();return note('Draf ditambahkan. Tekan Simpan untuk menyimpan.')
 }
 if(a==='offer'){d[tab].unshift({id:uid(),title:'',info:'',price:'',live:false,photo:''});change();return render()}
 if(a==='addProcess'){d.works[editing][v].push({id:uid(),title:'',info:'',photo:'',video:'',when:''});change();render();$('[data-act=addProcess][data-v='+v+']').closest('details').open=true;return}
 if(a==='sitePreview')return previewSite()
 if(a==='revision')return run(async()=>{
  if(dirty&&!confirm('Ganti draf saat ini?'))return
  const old=await api(null,'/api/site?studio=1&history='+encodeURIComponent(v))
  if(!confirm('Muat versi '+stamp(v.split('-')[0])+' sebagai draf? Belum ada perubahan pada situs publik.'))return
  d={...old,version:original.version,admin:true};tab='studio';editing=-1;index=0;change();render();note('Versi lama dimuat. Periksa pratinjau sebelum menyimpan.')
 })
 if(a==='imageEdit'||a==='imageRestore'){
  const lib=v.startsWith('library:'),src=lib?files[Number(v.split(':')[1])].src:get(v)
  if(a==='imageRestore'){
   const source=d.edits.find(t=>t.src===src)?.original
   if(source){bind(v,source);change();render();note('Gambar asli dipilih. Simpan perubahan.')}
   return
  }
  return run(()=>openImage(v,src))
 }
 if(a==='workApp'){
  const w=d.works[editing],keys=w.apps??=[],pos=keys.indexOf(v);
  if(pos===-1)keys.push(v);else keys.splice(pos,1);
  const old=$('#workApps'),open=old.querySelector('details').open,inside=!!button.closest('details'),top=button.getBoundingClientRect().top;
  old.outerHTML=pickApps(w);
  $('#workApps details').open=open;
  if(inside){
   const next=all('#workApps details button').find(b=>b.dataset.v===v);
   if(next){next.focus({preventScroll:true});scrollBy({top:next.getBoundingClientRect().top-top,behavior:'instant'})}
  }
  change();return
 }
 if(a==='tryFx'){
  if(!d.fx.volume)return note('Naikkan volume untuk mendengar pratinjau.');
  playClick(d.fx.custom?d.fx.audio:'',d.fx.volume).catch(()=>note('Suara gagal diputar.',true));return
 }
 if(a==='removeFx'){stopClick();d.fx.audio='';d.fx.custom=false;change();render();return}
 if(a==='tab')return page(v);
 if(a==='defaultOrder'){d.homeOrder=defaultOrder();change();render();return}
 if(['raise','shiftUp','shiftDown'].includes(a)){
  const from=d.homeOrder.indexOf(v),to=a==='raise'?0:from+(a==='shiftUp'?-1:1);
  if(from<0||to<0||to>=d.homeOrder.length)return;
  d.homeOrder.splice(from,1);d.homeOrder.splice(to,0,v);change();render();
  const row=all('.orderList li')[to];
  (row.querySelector('[data-act="'+a+'"]')||row.querySelector('button')).focus();
  row.scrollIntoView({block:'nearest'});return
 }
 if(a==='customTool'||a==='addTool'){
  const key=a==='addTool'?v:'';
  if(key&&(!Object.hasOwn(catalog,key)||d.software.some(t=>t.key===key)))return;
  if(d.software.length>=60)return note('Maksimal 60 aplikasi.',true);
  d.software.push({id:uid(),key,name:key?catalog[key].name:'',src:'',hidden:false});
  change();render();
  if(key){$('#toolPicker').open=true;note(catalog[key].name+' ditambahkan. Tekan Simpan perubahan.')}
  else $('.appitem:last-child input[type=text]').focus();
  return
 }
 if(a==='back'){if(discard()){editing=-1;render();scrollTo(0,0)}return}
 if(['delete','up','down'].includes(a))return removeOrMove(a,v);
 if(a==='pick')return loadLibrary(v);
 if(a==='close'){button.closest('dialog').close();return}
 if(a==='remove'){
  if(d.edits?.some(t=>t.original===files[i]?.src||t.src===files[i]?.src&&!original.edits?.some(o=>o.src===t.src)))return note('Gambar asli masih diperlukan untuk memulihkan versi.',true);
  if(!confirm('Hapus permanen file yang tidak dipakai ini dari penyimpanan?'))return;
  return run(async()=>{await api({id:files[i].id,version:d.version},'/api/library');note('File dihapus.');await loadLibrary('')})
 }
 if(a==='preview'){
  const w=d.works[editing];
  if(w.media.some(m=>m.type==='link'&&!safe(m.src)))return note('Lengkapi tautan HTTPS sebelum melihat pratinjau.',true);
  const dialog=$('#preview');dialog.innerHTML=btn('close','Tutup')+detail(w,d);dialog.showModal();players(dialog);dialog.scrollTop=0;return
 }
 if(a==='screen'){phone=!phone;return render()}
 if(a==='edit'||a==='new'){
  if((tab!=='works'||editing>=0)&&!discard())return;
  if(!d.categories.length){page('cats');return note('Buat kategori dulu.',true)}
  tab='works';editing=i;
  if(a==='new'){editing=0;d.works.unshift({id:uid(),title:'',category:d.categories[0].id,sub:'',tags:[],media:[],status:'draft',featured:false,desc:'',cover:''});change()}
  render();scrollTo({top:0,behavior:'instant'});return
 }
 switch(a){
  case 'backup':return backup();
  case 'milestone':d[tab].push({id:uid(),title:'',when:'',info:'',photo:'',live:false});break;
  case 'defaultTheme':d.color='#b9ff4c';d.glow=100;break;
  case 'detachCV':d.cv='';d.showCV=false;break;
  case 'first':d.works.unshift(...d.works.splice(i,1));break;
  case 'link':d.works[editing].media.push({type:'link',src:'',label:''});break;
  case 'tag':{const w=d.works[editing],t=d.tags[i];w.tags=w.tags.includes(t)?w.tags.filter(x=>x!==t):[...w.tags,t];break}
  case 'demo':d.demos.unshift({id:uid(),title:'',audio:'',live:false});break;
  case 'review':d.testimonials.unshift({id:uid(),name:'',role:'',quote:'',photo:'',rating:'',published:false});break;
  case 'network':d.links.unshift({title:'',url:'',icon:'instagram',user:'',count:'',hidden:false});break;
  case 'cat':index=d.categories.push({id:uid(),name:'',hidden:false,icon:'creative',subs:[]})-1;break;
  case 'sub':d.categories[index].subs.unshift({id:uid(),name:'',hidden:false});break;
  case 'deltag':{const t=d.tags[i];if(!confirm('Hapus tag '+t+' dari seluruh karya?'))return;d.works.forEach(w=>w.tags=w.tags.filter(x=>x!==t));d.tags.splice(i,1);break}
  case 'addtag':{const name=$('#newtag').value.trim();if(!name||d.tags.includes(name))return note('Masukkan nama tag yang belum ada.',true);d.tags.unshift(name);break}
  case 'reset':{const o=d.objects[index];d.objects[index]={...initial(o.kind,o.src),label:o.label};break}
  case 'addobj':index=d.objects.push(initial(4,'/smile.svg'))-1;break;
  case 'clear':bind(v,'');break;
  case 'reuse':attach(target,files[i]);$('#picker').close();break;
  default:return
 }
 change();render()
});
for(const dialog of [$('#picker'),$('#preview')])dialog.onclose=()=>dialog.replaceChildren();
const captions={...settings,...fields,...details,works:'Karya',links:'Media sosial',objects:'Visual hero',categories:'Kategori',hidden:'Bagian tersembunyi',tags:'Tag',subs:'Subkategori',media:'Media',portrait:'Foto profil',og:'Gambar berbagi',count:'Pengikut',user:'Username',url:'Tautan',label:'Keterangan',status:'Status',desc:'Deskripsi',cover:'Sampul',featured:'Karya pilihan',src:'Berkas',category:'Kategori',sub:'Subkategori'};
function describe(value){
 if(value==null||value==='')return '(kosong)';
 if(typeof value==='boolean')return value?'Ya':'Tidak';
 if(Array.isArray(value))return value.map(v=>typeof v==='string'?v:v.title||v.name||v.label||v.src||'—').join(' · ')||'(kosong)';
 return String(value)
}
function resolveChanges({next,conflicts}){
 return new Promise(resolve=>{
  const dialog=$('#conflict'),box=$('#differences');
  box.replaceChildren();
  const controls=conflicts.map(({path,local,latest},i)=>{
   const f=document.createElement('fieldset'),title=document.createElement('legend');
   title.textContent=path.map(k=>typeof k==='number'?String(k+1):(captions[k]||k)).join(' / ');f.append(title);
   const choices=[latest,local].map((value,n)=>{
    const label=document.createElement('label'),input=document.createElement('input'),span=document.createElement('span'),b=document.createElement('b');
    input.type='radio';input.name='version'+i;input.value=n?'local':'latest';input.required=true;
    b.textContent=n?'Isianmu':'Yang sudah tersimpan';span.append(b,document.createTextNode(describe(value)));
    label.append(input,span);f.append(label);
    if(Array.isArray(value)&&value.some(v=>typeof v==='object')){
     const more=document.createElement('details'),summary=document.createElement('summary'),pre=document.createElement('pre');
     summary.textContent='Periksa rincian daftar';pre.textContent=JSON.stringify(value,null,2);
     more.append(summary,pre);f.append(more)
    }
    return input
   });
   box.append(f);return choices[1]
  });
  $('#conflictForm').onsubmit=ev=>{
   ev.preventDefault();
   if(controls.some((input,i)=>input.checked&&Array.isArray(conflicts[i].local))&&!confirm('Memilih daftar milikmu akan mengganti seluruh daftar tersebut di server. Lanjutkan?'))return;
   controls.forEach((input,i)=>{if(input.checked)chooseLocal(next,conflicts[i])});
   dialog.close('save')
  };
  dialog.returnValue='';
  dialog.onclose=()=>resolve(dialog.returnValue==='save');
  $('#keepEditing').onclick=()=>dialog.close('cancel');
  dialog.showModal();dialog.scrollTop=0
 })
}
async function persist(){
 let base=original,local=d;
 for(let attempt=0;attempt<3;attempt++){
  try{return await api({...local,action:'save'})}
  catch(error){
   if(error.status!==409)throw error;
   if(attempt===2)throw Error('Data masih berubah. Isianmu tetap ada. Coba Simpan lagi sebentar.');
   const latest=await api(null,'/api/site?studio=1');
   const review=reconcile(base,local,latest);
   if(review.conflicts.length&&!await resolveChanges(review))return null;
   base=latest;local=review.next
  }
 }
}

$('#editor').onsubmit=ev=>{
 ev.preventDefault();if(!dirty)return note('Belum ada perubahan.');
 run(async()=>{
  if(d.maintenance&&!original.maintenance&&!confirm('Tutup sementara situs publik? Admin tetap dapat diakses.'))return;
  if(d.showCV&&!d.cv)throw Error('Unggah PDF atau matikan tombol Download CV.');
  note('Menyimpan…');
  const next=await persist();
  if(!next)return note('Belum disimpan. Isianmu tetap ada di sini.');
  accept(next);
  if(tab==='works'){editing=-1;query=filter=group=''}
  if(tab==='hero'||tab==='cats')index=Math.max(0,Math.min(index,(tab==='hero'?d.objects:d.categories).length-1));
  render();note('Perubahan tersimpan ✓')
 })
};
run(async()=>{const info=await api(null,'/api/site?session=1');if(info.admin)await start()})

