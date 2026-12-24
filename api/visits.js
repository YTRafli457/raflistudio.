import {get,put,BlobPreconditionFailedError} from '@vercel/blob';
import {auth,same,read,visible} from '../lib/core.js';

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
   const audience={device:{},country:{},source:{},events:{}};
   for(let i=0;i<30;i++)for(const [key,group] of Object.entries(audience)){
    for(const [label,value] of Object.entries(days[day(i)]?.[key]||{}))group[label]=(group[label]||0)+value
   }
   const rankings=new Map();
   for(let i=0;i<30;i++)for(const [id,entry] of Object.entries(days[day(i)]?.works||{})){
    const total=rankings.get(id)||{id,views:0,plays:0};
    total.views+=entry.views;total.plays+=entry.plays;rankings.set(id,total)
   }
   return res.json({audience,rankings:[...rankings.values()],days:Array.from({length:30},(_,i)=>({date:day(i),views:days[day(i)]?.views||0,visits:days[day(i)]?.visits||0}))})
  }
  const body=req.body;
  if(req.method!=='POST'||req.headers['sec-fetch-site']!=='same-origin'||req.headers['x-studio']!=='view'||typeof body?.start!=='boolean')return res.status(400).end();
  if(auth(req)||process.env.VERCEL_ENV==='preview'||req.headers.dnt==='1')return res.status(204).end();
  const event=body.event
  if(event&&!['Showreel','Voice Booth','Pesan jasa','WhatsApp','Email','CV','Kartu digital','FAQ','Kontak','Audio karya','Bagikan'].includes(event))return res.status(400).end()
  const play=body.play===true,id=body.work;
  if(id||play){
   if(typeof id!=='string'||!/^[a-z0-9_-]{1,70}$/i.test(id)||Object.hasOwn(Object.prototype,id))return res.status(400).end();
   const work=visible(await read()).works.find(w=>w.id===id);
   if(!work||play&&!work.media.some(m=>['audio','video'].includes(m.type)))return res.status(204).end()
  }
  for(let i=0;i<3;i++){
   const {days,etag}=await counts(),today=day();
   for(const d of Object.keys(days))if(d<day(29))delete days[d];
   const row=days[today]??={visits:0,views:0};
   if(event){row.events??={};row.events[event]=(row.events[event]||0)+1}
   else if(!play){
    row.views++;if(body.start)row.visits++;
    const ua=req.headers['user-agent']||'',cc=req.headers['x-vercel-ip-country'];
    const device=/ipad|tablet|Android(?!.*Mobile)/i.test(ua)?'Tablet':/Mobile|iPhone/i.test(ua)?'HP':ua?'Desktop':'Lainnya';
    const source=['Instagram','Google','Facebook','TikTok','YouTube','LinkedIn','X','Internal','Langsung','Lainnya'].includes(body.source)?body.source:'Lainnya';
    for(const [key,label] of Object.entries({device,country:/^[A-Z]{2}$/.test(cc)?cc:'??',source})){
     const group=row[key]??={};group[label]=(group[label]||0)+1
    }
   }
   if(id&&!event){
    row.works??={};
    const work=row.works[id]??={views:0,plays:0};
    work[play?'plays':'views']++
   }
   try{
    await put(key,JSON.stringify(days),{access:'private',contentType:'application/json',addRandomSuffix:false,...(etag?{allowOverwrite:true,ifMatch:etag}:{allowOverwrite:false})});
    return res.status(204).end()
   }catch(err){if(!(err instanceof BlobPreconditionFailedError)&&etag)throw err}
  }
  res.status(503).end()
 }catch{res.status(503).json({error:'Statistik belum bisa dimuat.'})}
}
