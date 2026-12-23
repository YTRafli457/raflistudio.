import {usage} from '../lib/usage.js';
import {cloudId,cloudList,removeFile} from '../lib/cloud.js';
import {list,del} from '@vercel/blob';
import {valid,read,refs,auth,same,types,sameVersion} from '../lib/core.js';
export default async function handler(req,res){
 res.setHeader('Cache-Control','private,no-store');
 const fail=(n,error)=>res.status(n).json({error});
 if(!auth(req)||!same(req))return fail(403,'Silakan masuk lagi.');
 try{
  if(req.method==='GET'&&req.query?.usage==='1')return res.json(await usage(req.query.refresh==='1'));
  const data=await read(),used=refs(data);
  if(req.method==='GET'){
   const token=String(req.query?.cursor||'image:'),pos=token.indexOf(':');
   const kind=token.slice(0,pos),next=token.slice(pos+1);
   if(!['image','video','blob'].includes(kind))return fail(400,'Halaman tidak valid.');
   let items,cursor,warning;
   if(kind==='blob'){
    const r=await list({prefix:'karya/',limit:100,cursor:next||undefined});
    items=r.blobs.map(b=>({id:b.pathname.slice(6),size:b.size,date:b.uploadedAt})).filter(f=>valid(f.id)&&!cloudId(f.id));
    cursor=r.hasMore?'blob:'+r.cursor:''
   }else{
    try{({files:items,cursor}=await cloudList(kind,next))}
    catch{items=[];cursor='blob:';warning='Sebagian media Cloudinary tidak dapat dimuat. Coba lagi nanti.'}
   }
   const files=items.map(f=>({...f,type:types[f.id.split('.')[1]].split('/')[0],src:'/api/media?id='+f.id,used:used.has('/api/media?id='+f.id)}));
   return res.json({files,cursor,warning})
  }
  const id=req.body?.id;
  if(req.method!=='POST'||process.env.VERCEL_ENV==='preview'||!valid(id))return fail(400,'Periksa permintaan.');
  if(!sameVersion(req.body.version,data.version)||used.has('/api/media?id='+id))return fail(409,'File masih dipakai atau data berubah. Muat ulang studio.');
  if(cloudId(id))await removeFile(id);else await del('karya/'+id);return res.json({ok:true})
 }catch{return fail(503,'Pustaka tidak tersedia. Coba lagi sebentar.')}
}
