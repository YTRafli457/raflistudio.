import {list} from '@vercel/blob';
import {cloud} from './cloud.js';

const count=n=>Number.isFinite(n)&&n>=0?n:null;
async function cloudUsage(){
 const report=await cloud().api.usage({timeout:9000});
 const used=count(report.credits?.usage),limit=count(report.credits?.limit);
 if(used===null||!limit)throw Error('Missing credit data');
 return {used,limit,storage:count(report.storage?.usage),bandwidth:count(report.bandwidth?.usage),transforms:count(report.transformations?.usage)}
}
async function blobUsage(){
 let used=0,cursor;
 for(let page=0;page<100;page++){
  const result=await list({limit:1000,cursor});
  for(const item of result.blobs){
   if(count(item.size)===null)throw Error('Missing object size');
   used+=item.size
  }
  if(!result.hasMore)return {used,limit:1_000_000_000};
  if(!result.cursor||result.cursor===cursor)break;
  cursor=result.cursor
 }
 throw Error('Incomplete inventory')
}
let cached,loading;
export async function usage(refresh=false){
 if(cached&&Date.now()-cached.at<(refresh?15000:180000))return cached;
 if(!loading)loading=Promise.allSettled([cloudUsage(),blobUsage()]).then(([a,b])=>{
  cached={at:Date.now(),cloud:a.value??null,blob:b.value??null};
  return cached
 }).finally(()=>{loading=null});
 return loading
}
