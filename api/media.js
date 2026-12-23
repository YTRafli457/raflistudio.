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
export default async function handler(req,res){
 const id=req.query?.id;
 if(!['GET','HEAD'].includes(req.method)||!valid(id))return res.status(404).end();
 try{
  const admin=auth(req);const route='/api/media?id='+id;
  if(!admin&&!refs(visible(await read())).has(route))return res.status(404).end();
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
