export async function rateCard(d){
 const entries=d.services.filter(x=>x.live&&x.title.trim())
 if(!entries.length)throw Error('Isi nama jasa dan centang Tampilkan di beranda dulu.')
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d'),images=[]
 canvas.width=1240;canvas.height=1754
 const ink='#f3f6ef',lime=d.color||'#b9ff4c'
 let y=0
 function page(){
  if(y)finish()
  c.fillStyle='#0b100e';c.fillRect(0,0,1240,1754)
  c.fillStyle=lime;c.font='bold 32px sans-serif';c.fillText('RAFLI STUDIO    /    DAFTAR JASA',76,110)
  c.fillStyle=ink;c.font='bold 75px sans-serif';c.fillText('Rate Card',76,218)
  c.font='25px sans-serif';c.fillText(location.host,76,1685);c.fillText(String(images.length+1),1100,1685)
  y=302
 }
 function finish(){images.push(Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.9).split(',')[1]),x=>x.charCodeAt(0)))}
 function line(s,font,color,step){
  if(y>1580)page()
  c.font=font;c.fillStyle=color;c.fillText(s,76,y);y+=step
 }
 function write(value,font,color,step){
  for(const paragraph of value.split('\n')){
   let s=''
   for(const char of paragraph){
    c.font=font
    if(c.measureText(s+char).width>1080){
     const cut=s.lastIndexOf(' ')>15?s.lastIndexOf(' '):s.length
     line(s.slice(0,cut),font,color,step);s=s.slice(cut).trimStart()
    }
    s+=char
   }
   line(s,font,color,step)
  }
 }
 page()
 for(const r of entries){
  if(y>1340)page()
  write(r.title,'bold 42px sans-serif',ink,56)
  if(r.price)write('Mulai dari '+r.price,'bold 31px sans-serif',lime,48)
  if(r.info)write(r.info,'30px sans-serif','#ced7cf',41)
  y+=56
 }
 finish()
 const parts=[],offsets=[0];let size=0
 function add(s){const bytes=typeof s==='string'?new TextEncoder().encode(s):s;parts.push(bytes);size+=bytes.length}
 function obj(body,stream){
  offsets.push(size);add((offsets.length-1)+' 0 obj\n<< '+body)
  if(stream){add(' /Length '+stream.length+' >>\nstream\n');add(stream);add('\nendstream')}else add(' >>')
  add('\nendobj\n')
 }
 add('%PDF-1.4\n')
 obj('/Type /Catalog /Pages 2 0 R')
 obj('/Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+']')
 images.forEach((bytes,i)=>{
  const n=3+i*3
  obj('/Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /I '+(n+2)+' 0 R >> >> /Contents '+(n+1)+' 0 R')
  obj('','q 595 0 0 842 0 0 cm /I Do Q')
  obj('/Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',bytes)
 })
 const start=size
 add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
 for(const n of offsets.slice(1))add(String(n).padStart(10,'0')+' 00000 n \n')
 add('trailer\n<< /Root 1 0 R /Size '+offsets.length+' >>\nstartxref\n'+start+'\n%%EOF')
 const a=document.createElement('a')
 a.download='Rate-Card-Rafli.pdf';a.href=URL.createObjectURL(new Blob(parts,{type:'application/pdf'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
