import {get,put} from '@vercel/blob';
import {randomBytes} from 'node:crypto';
import {auth,same,read} from '../lib/core.js';
export default async function cv(req,res){
 res.setHeader('Cache-Control','private, no-store');
 try{
  if(req.method==='POST'){
   if(!auth(req)||!same(req)||process.env.VERCEL_ENV==='preview')return res.status(403).json({error:'Masuk ke admin produksi dahulu.'});
   const raw=req.body?.pdf;
   if(typeof raw!=='string'||raw.length>4200000)return res.status(400).json({error:'PDF maksimal 3 MB.'});
   const data=Buffer.from(raw,'base64');
   if(data.length>3145728||!data.subarray(0,5).equals(Buffer.from('%PDF-'))||!data.subarray(-2048).includes('%%EOF'))return res.status(400).json({error:'Pilih berkas PDF yang valid.'});
   const id=randomBytes(16).toString('hex');
   await put('portfolio/cv/'+id+'.pdf',data,{access:'private',addRandomSuffix:false,contentType:'application/pdf'});
   return res.json({id})
  }
  if(req.method!=='GET')return res.status(405).end();
  const d=await read();
  const id=auth(req)&&req.query.id?req.query.id:(!d.maintenance&&d.showCV?d.cv:'');
  if(typeof id!=='string'||!/^[a-f0-9]{32}$/.test(id))return res.status(404).end();
  const pdf=await get('portfolio/cv/'+id+'.pdf',{access:'private'});
  if(!pdf?.stream)return res.status(404).end();
  res.setHeader('Content-Type','application/pdf');
  res.setHeader('Content-Disposition','attachment; filename="CV-Rafli-Firdaus.pdf"');
  return res.end(Buffer.from(await new Response(pdf.stream).arrayBuffer()))
 }catch{return res.status(503).json({error:'CV tidak dapat diproses.'})}
}
