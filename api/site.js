import {revisions,previous,snapshot,trim} from '../lib/revisions.js';
import {auth,clean,read,same,save,signed,equal,visible,sameVersion} from '../lib/core.js';
import {BlobPreconditionFailedError} from '@vercel/blob';
const attempts=new Map();
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 const fail=(status,error)=>res.status(status).json({error});
 const conflict=()=>fail(409,'Versi di server berubah. Isianmu masih ada di tab ini.');
 try{
  if(req.method==='GET'){
   if(req.query?.session==='1')return res.json({admin:auth(req)});
   const admin=auth(req)&&req.query?.studio==='1';
   if(req.query?.studio==='1'&&!admin)return fail(401,'Silakan masuk.');
   if(admin&&req.query.history){
    if(req.query.history==='list')return res.json({items:(await revisions()).slice(0,10)});
    const old=await previous(req.query.history);
    return old?res.json(clean(old)):fail(404,'Versi tidak ada lagi.')
   }
   const data=await read();return res.status(200).json({...admin?data:visible(data),admin})
  }
  if(req.method!=='POST'||!same(req))return fail(403,'Akses ditolak.');
  const body=req.body||{};
  if(body.action==='login'){
   const ip=req.headers['x-vercel-forwarded-for']||req.headers['x-real-ip']||'unknown';
   if(attempts.size>5000)attempts.clear();
   let counter=attempts.get(ip);
   if(!counter||Date.now()>counter.until){counter={count:0,until:Date.now()+90000};attempts.set(ip,counter)}
   if(++counter.count>10)return fail(429,'Terlalu banyak percobaan. Tunggu 90 detik.');
   if(!equal(body.code,process.env.KODE_ADMIN))return fail(401,'Kode masuk belum cocok. Periksa KODE_ADMIN di Vercel.');
   attempts.delete(ip);const end=Date.now()+86400000;
   res.setHeader('Set-Cookie','__Host-rafli='+end+'.'+signed(end)+'; Path=/; Max-Age=86400; HttpOnly; SameSite=Strict; Secure');
   return res.json({ok:true})
  }
  if(body.action==='logout'){
   res.setHeader('Set-Cookie','__Host-rafli=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Strict');
   return res.json({ok:true})
  }
  if(!auth(req))return fail(401,'Sesi berakhir. Silakan masuk lagi.');
  if(process.env.VERCEL_ENV==='preview')return fail(403,'Pratinjau hanya untuk membaca.');
  if(body.action==='validate') {try{return res.json(clean(body.data))}catch(e){return fail(400,e.message)}}
  if(body.action!=='save')return fail(400,'Perintah tidak dikenal.');
  let data;
  try{data=clean(body)}catch(e){return fail(400,e.message)}
  const before=await read();
  if(!sameVersion(body.version,before.version))return conflict();
  const labels={works:'Karya',trash:'Sampah',services:'Jasa',faq:'FAQ',clients:'Klien',features:'Visual',reel:'Showreel',reelLive:'Showreel',homeOrder:'Urutan beranda',categories:'Kategori',links:'Akun sosial',fileGroups:'Folder',folders:'Folder',demos:'Suara',testimonials:'Testimoni',timeline:'Perjalanan',honors:'Penghargaan',objects:'Hero',software:'Aplikasi',maintenance:'Maintenance'}
  const areas=[...new Set(Object.keys(data).filter(k=>JSON.stringify(data[k])!==JSON.stringify(before[k])).map(k=>labels[k]||'Pengaturan'))]
  data.activity=[{time:Date.now(),areas,added:data.works.filter(w=>!before.works.some(x=>x.id===w.id)).length,removed:before.works.filter(w=>!data.works.some(x=>x.id===w.id)).length},...(before.activity||[])].slice(0,100)
  const revision=await snapshot(before);
  let saved;
  try{saved=await save(data,before.version)}
  catch(error){if(error instanceof BlobPreconditionFailedError)await trim(revision).catch(()=>{});throw error}
  await trim(saved?null:revision).catch(()=>console.warn('history cleanup pending'));
  return saved?res.json({...saved,admin:true}):conflict()
 }catch(e){
  if(e instanceof BlobPreconditionFailedError)return conflict();
  console.error('site',e.name);return fail(503,'Penyimpanan sedang tidak tersedia. Coba lagi sebentar.')
 }
}
