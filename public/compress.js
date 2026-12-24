import {decodeImage} from './image-editor.js'
const formats={audio:['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4'],video:['video/webm;codecs=vp8,opus','video/mp4','video/webm']}
const ext={'audio/webm':'weba','audio/mp4':'m4a','audio/ogg':'ogg','video/webm':'webm','video/mp4':'mp4','image/webp':'webp'}
export async function compress(file,small,progress,signal){
 const kind=file.type.split('/')[0]
 if(!file.size||file.size>60*1048576)throw Error('Gunakan file hingga 60 MB.')
 const canvas=document.createElement('canvas')
 function resize(w,h,limit){
  const k=Math.min(1,limit/Math.max(w,h))
  canvas.width=Math.max(1,Math.round(w*k));canvas.height=Math.max(1,Math.round(h*k))
 }
 const finish=blob=>{
  if(!blob?.size)throw Error('Hasil kosong. Coba format lain.')
  if(blob.size>=file.size)throw Error('File asli lebih kecil atau sama. Gunakan file asli.')
  return new File([blob],'rafli-'+Date.now()+'.'+ext[blob.type],{type:blob.type})
 }
 if(kind==='image'){
  if(file.type==='image/gif')throw Error('GIF animasi tidak dikompres agar gerakannya terjaga.')
  const img=await decodeImage(file)
  resize(img.naturalWidth,img.naturalHeight,small?1280:2048)
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
  return finish(await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',small?.68:.84)))
 }
 const type=formats[kind]?.find(t=>window.MediaRecorder?.isTypeSupported(t))
 if(!type)throw Error('Browser ini tidak mendukung kompresi format tersebut.')
 const audio=new AudioContext(),player=document.createElement(kind),url=URL.createObjectURL(file)
 player.playsInline=true;player.preload='auto'
 const dest=audio.createMediaStreamDestination(),stream=dest.stream
 let raf,timer,rec
 try{
  await audio.resume()
  await new Promise((resolve,reject)=>{
   player.onloadeddata=resolve;player.onerror=()=>reject(Error('Format media tidak bisa dibaca.'));player.src=url
   timer=setTimeout(()=>reject(Error('Media tidak dapat dibuka.')),25000)
  })
  clearTimeout(timer)
  if(signal.aborted)throw Error('Dibatalkan.')
  audio.createMediaElementSource(player).connect(dest)
  if(kind==='video'){
   resize(player.videoWidth,player.videoHeight,small?854:1280)
   const ctx=canvas.getContext('2d')
   const draw=()=>{ctx.drawImage(player,0,0,canvas.width,canvas.height);raf=requestAnimationFrame(draw)}
   draw();stream.addTrack(canvas.captureStream(25).getVideoTracks()[0])
  }
  rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:small?750000:1900000,audioBitsPerSecond:small?64000:112000})
  return finish(await new Promise((resolve,reject)=>{
   const parts=[]
   rec.ondataavailable=e=>parts.push(e.data)
   rec.onstop=()=>resolve(new Blob(parts,{type:type.split(';')[0]}))
   rec.onerror=()=>reject(Error('Kompresi gagal.'))
   player.onended=()=>{if(rec.state==='recording')rec.stop()}
   player.onerror=()=>reject(Error('Gagal membaca rekaman.'))
   player.ontimeupdate=()=>progress(Number.isFinite(player.duration)?Math.floor(100*player.currentTime/player.duration)+'%':Math.floor(player.currentTime)+' detik')
   signal.addEventListener('abort',()=>reject(Error('Dibatalkan.')),{once:true})
   rec.start(1000);player.play().catch(reject)
  }))
 }finally{
  if(rec?.state==='recording')rec.stop()
  cancelAnimationFrame(raf);clearTimeout(timer);player.pause();stream.getTracks().forEach(t=>t.stop())
  URL.revokeObjectURL(url);await audio.close()
 }
}
