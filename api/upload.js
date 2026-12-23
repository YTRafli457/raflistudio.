import {auth,same} from '../lib/core.js';
import {cloudId,sendFile,signUpload} from '../lib/cloud.js';
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 const fail=(n,error)=>res.status(n).json({error});
 if(process.env.VERCEL_ENV==='preview'||req.method!=='POST'||!same(req)||!auth(req))return fail(403,'Silakan masuk lagi.');
 const id=req.query?.id;
 if(!cloudId(id))return fail(400,'Identitas file tidak valid.');
 try{
  if(req.body?.action==='sign'){
   const size=req.body.size;
   if(!Number.isSafeInteger(size)||size<=4*1024*1024||size>60*1024*1024)return fail(413,'Ukuran file tidak sesuai.');
   return res.json(signUpload(id))
  }
  if(!Buffer.isBuffer(req.body)||!req.body.length||req.body.length>4*1024*1024)return fail(400,'File kosong atau tidak valid.');
  await sendFile(id,req.body);
  return res.json({ok:true})
 }catch(err){
  const bad=err?.http_code===400;
  return fail(bad?400:502,bad?'Cloudinary menolak format atau ukuran file.':'Gagal mengunggah ke Cloudinary. Periksa konfigurasi dan koneksi.')
 }
}
