// Resolution-independent canvas transforms shared by preview and export.
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export function dimensions(s,W,H){
 const angle=s.angle*Math.PI/180,c=Math.abs(Math.cos(angle)),t=Math.abs(Math.sin(angle))
 const w=W*c+H*t,h=W*t+H*c,r=s.ratio
 // For cover, fit the rotated viewport inside the source.
 const max=s.fit==='contain'?Math.max(w,h*r):Math.min(W/(c+t/r),H/(t+c/r))
 const natural=max/s.zoom
 const width=clamp(Math.round(s.width||Math.min(natural,s.limit||4096,4096*r,4096)),1,8192)
 const height=Math.max(1,Math.round(width/r))
 return {width,height,angle,natural,max}
}
export function paint(canvas,img,s,preview=false){
 const W=img.naturalWidth,H=img.naturalHeight
 const {width,height,angle,max}=dimensions(s,W,H)
 if(!preview&&(height>8192||width*height>16777216))throw Error('Batasi sisi hingga 8192 px dan luas hingga 16 megapiksel.')
 const scale=preview?Math.min(1,850/Math.max(width,height)):1
 const w=canvas.width=Math.max(1,Math.round(width*scale)),h=canvas.height=Math.max(1,Math.round(height*scale))
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.save()
 if(!s.alpha||s.format==='jpeg'){ctx.fillStyle=s.matte;ctx.fillRect(0,0,w,h)}
 ctx.translate((.5+s.x)*w,(.5+s.y)*h)
 ctx.rotate(angle)
 const k=w*s.zoom/max
 ctx.scale(s.flipX?-k:k,s.flipY?-k:k)
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(img,-W/2,-H/2);ctx.restore()
 if(!(s.sharp||s.bright!==100||s.contrast!==100||s.sat!==100))return
 const image=ctx.getImageData(0,0,w,h),p=image.data
 const sharp=s.sharp/100,src=sharp?p.slice():p
 for(let i=0;i<p.length;i+=4){
  if(!src[i+3])continue
  const l=src[i]*.213+src[i+1]*.715+src[i+2]*.072
  const edge=i<4*w||i>=p.length-4*w||i%(4*w)===0||(i+4)%(4*w)===0
  for(let j=i;j<i+3;j++){
   const add=sharp&&!edge?sharp*(4*src[j]-src[j-4]-src[j+4]-src[j-4*w]-src[j+4*w]):0
   p[j]=((l+(src[j]-l)*s.sat/100+add)*s.bright/100-128)*s.contrast/100+128
  }
 }
 ctx.putImageData(image,0,0)
}
export async function encode(img,state){
 const canvas=document.createElement('canvas')
 paint(canvas,img,state)
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/'+state.format,state.quality/100))
 canvas.width=canvas.height=1
 if(!blob||blob.type!=='image/'+state.format)throw Error('Format tidak didukung browser ini. Coba PNG.')
 if(blob.size>60*1024*1024)throw Error('Hasil melebihi 60 MB. Kurangi resolusi atau kualitas.')
 return blob
}
