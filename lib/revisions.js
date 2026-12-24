import {list,get,put,del} from '@vercel/blob';
import {randomUUID} from 'node:crypto';
const prefix='portfolio/history/';
export async function revisions(){
 const {blobs}=await list({prefix,limit:100});
 return blobs.filter(b=>/^portfolio\/history\/\d{13}-[a-f0-9-]{36}\.json$/.test(b.pathname)).map(b=>b.pathname.slice(prefix.length)).sort().reverse();
}
export async function previous(id){
 if(typeof id!=='string'||!/^\d{13}-[a-f0-9-]{36}\.json$/.test(id))return null;
 const obj=await get(prefix+id,{access:'private',useCache:false});
 return obj?.stream?new Response(obj.stream).json():null
}
export async function snapshot(before){
 const id=Date.now()+'-'+randomUUID()+'.json';
 await put(prefix+id,JSON.stringify(before),{access:'private',contentType:'application/json',addRandomSuffix:false});
 return id
}
export async function trim(failed){
 if(failed)return del(prefix+failed);
 const expired=(await revisions()).slice(10);
 if(expired.length)await del(expired.map(id=>prefix+id))
}
