import {cloudId,getFile} from '../lib/cloud.js';
import {get} from '@vercel/blob';
import {Readable} from 'node:stream';
import {valid,read,types,auth,refs,visible} from '../lib/core.js';
// Temporary resized copies only. The access check below runs even on a cache hit.
const previews=new Map();
async function resize(id,width){
 const key=id+':'+width;
 if(previews.has(key))return previews.get(key);
 const obj=cloudId(id)?await getFile(id):await get('karya/'+id,{access:'private'});
 if(!obj?.stream)return;
 if(Number(obj.headers.get('content-length'))>18000000){await obj.stream.cancel();return}
 try{
  const {default:sharp}=await import('sharp');
  const bytes=await new Response(obj.stream).arrayBuffer();
  const out=await sharp(Buffer.from(bytes),{limitInputPixels:48000000}).rotate().resize(width,Math.round(width*1.5),{fit:'inside',withoutEnlargement:true}).webp({quality:84}).toBuffer();
  if(previews.size>=16)previews.delete(previews.keys().next().value);
  previews.set(key,out);
  return out
 }catch{return}
}
async function markImage(id,width,logo){
 const key='mark:'+id+':'+width+':'+logo
 if(previews.has(key))return previews.get(key)
 const bytes=async name=>{
  const obj=cloudId(name)?await getFile(name):await get('karya/'+name,{access:'private'})
  if(!obj?.stream)throw Error('Missing file')
  return Buffer.from(await new Response(obj.stream).arrayBuffer())
 }
 const {default:sharp}=await import('sharp')
 const picture=await sharp(await bytes(id),{limitInputPixels:48000000}).rotate().resize(width,width*2,{fit:'inside',withoutEnlargement:true}).toBuffer({resolveWithObject:true})
 const {width:w,height:h}=picture.info
 const side=Math.max(1,Math.min(180,Math.round(Math.min(w,h)*.16)))
 const gap=Math.floor(side*.2)
 const fallback=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="256" height="256"><rect width="48" height="48" rx="12" fill="#baff40"/><path fill="#0d1009" d="M5 34 14 12h16l-3 7h-9l-6 15zm11 0 5-12h11l-3 7h-4l-2 5zm12 0 9-22h7l-9 22z"/></svg>')
 const badge=async data=>sharp(data,{limitInputPixels:48000000}).resize(side,side,{fit:'contain',background:'#0000'}).png().toBuffer()
 let input
 try{input=await badge(logo?await bytes(logo.split('=')[1]):fallback)}catch{input=await badge(fallback)}
 const out=await sharp(picture.data).composite([{input,left:w-side-gap,top:h-side-gap}]).webp({quality:84}).toBuffer()
 if(previews.size>=16)previews.delete(previews.keys().next().value)
 previews.set(key,out)
 return out
}

export default async function handler(req,res){
 const id=req.query?.id;
 if(!['GET','HEAD'].includes(req.method)||!valid(id))return res.status(404).end();
 try{
  const admin=auth(req);const route='/api/media?id='+id;
  const site=(!admin||req.query.wm==='1')?visible(await read()):null;
  if(!admin&&!refs(site).has(route))return res.status(404).end();
  if(site?.features?.watermark&&/\.(jpg|png|webp)$/.test(id)&&site.works.some(w=>[w.thumbnail,w.before,w.after,w.cover,...w.media.map(m=>m.src),...(w.bts||[]).map(t=>t.photo)].includes(route))){
   const out=await markImage(id,['260','480','900'].includes(req.query.w)?Number(req.query.w):2048,site.brandImage);
   res.setHeader('Cache-Control','private,no-store');res.setHeader('Content-Type','image/webp');res.setHeader('Content-Length',out.length);
   return res.end(req.method==='HEAD'?undefined:out)
  }
  if(['260','480','900'].includes(req.query?.w)&&/\.(jpg|png|webp)$/.test(id)){
   const out=await resize(id,Number(req.query.w));
   if(out){
    res.setHeader('Cache-Control',admin?'private,no-store':'private,max-age=90,must-revalidate');
    res.setHeader('Content-Type','image/webp');res.setHeader('Content-Length',out.length);
    return res.end(req.method==='HEAD'?undefined:out)
   }
  }
  const range=req.headers.range;
  const blob=cloudId(id)?await getFile(id,/^bytes=\d+-\d*$/.test(range)?range:null):await get('karya/'+id,{access:'private',headers:range&&/^bytes=\d+-\d*$/.test(range)?{Range:range}:{}});
  if(!blob?.stream)return res.status(404).end();
  const cr=blob.headers.get('content-range');
  if(cr){res.statusCode=206;res.setHeader('Content-Range',cr)}
  res.setHeader('Accept-Ranges','bytes');
  res.setHeader('Content-Type',types[id.split('.')[1]]);
  res.setHeader('Cache-Control',admin?'private, no-store':'private,max-age=90,must-revalidate');
  const len=blob.headers.get('content-length');
  if(len)res.setHeader('Content-Length',len);
  res.setHeader('X-Content-Type-Options','nosniff');
  if(req.method==='HEAD'){await blob.stream.cancel();return res.end()}
  const stream=Readable.fromWeb(blob.stream);
  stream.on('error',()=>res.destroy());stream.pipe(res)
 }catch{if(!res.headersSent)res.status(503).end()}
}
