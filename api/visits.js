import {get,put,BlobPreconditionFailedError} from '@vercel/blob';
import {auth,same} from '../lib/core.js';

// Only aggregate daily counters. Never store network identifiers, full URLs or referrers.
const key='portfolio/visits-v1.json';
const day=(back=0)=>new Date(Date.now()+7*3600000-back*86400000).toISOString().slice(0,10);
async function counts(){
 const obj=await get(key,{access:'private',useCache:false});
 if(!obj||obj.statusCode===404)return {days:{}};
 if(!obj.stream||!obj.blob?.etag)throw Error('Missing version');
 return {days:await new Response(obj.stream).json(),etag:obj.blob.etag.replace(/^W\//,'')}
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private,no-store');
 try{
  if(req.method==='GET'){
   if(!auth(req)||!same(req))return res.status(403).json({error:'Silakan masuk.'});
   const {days}=await counts();
   return res.json({days:Array.from({length:30},(_,i)=>({date:day(i),views:days[day(i)]?.views||0,visits:days[day(i)]?.visits||0}))})
  }
  const body=req.body;
  if(req.method!=='POST'||req.headers['sec-fetch-site']!=='same-origin'||req.headers['x-studio']!=='view'||typeof body?.start!=='boolean')return res.status(400).end();
  if(auth(req)||process.env.VERCEL_ENV==='preview'||req.headers.dnt==='1')return res.status(204).end();
  for(let i=0;i<3;i++){
   const {days,etag}=await counts(),today=day();
   for(const d of Object.keys(days))if(d<day(29))delete days[d];
   const row=days[today]??={visits:0,views:0};
   row.views++;if(body.start)row.visits++;
   try{
    await put(key,JSON.stringify(days),{access:'private',contentType:'application/json',addRandomSuffix:false,...(etag?{allowOverwrite:true,ifMatch:etag}:{allowOverwrite:false})});
    return res.status(204).end()
   }catch(err){if(!(err instanceof BlobPreconditionFailedError)&&etag)throw err}
  }
  res.status(503).end()
 }catch{res.status(503).json({error:'Statistik belum bisa dimuat.'})}
}
