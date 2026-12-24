import {v2 as sdk} from 'cloudinary';
import {valid,types} from './core.js';

const folder='raflistudio/karya/';
const access='authenticated';
export const cloudId=id=>valid(id)&&id.startsWith('cl-');
export function cloud(){
 const [cloud_name,api_key,api_secret]=['CLOUD_NAME','API_KEY','API_SECRET'].map(k=>process.env['CLOUDINARY_'+k]?.trim());
 if(!cloud_name||!api_key||!api_secret)throw Error('Missing Cloudinary configuration');
 sdk.config({cloud_name,api_key,api_secret,secure:true});
 return sdk
}
function asset(id){
 if(!cloudId(id))throw Error('Invalid ID');
 const ext=id.split('.')[1];
 const resource_type=types[ext].startsWith('image/')?'image':'video';
 return {resource_type,type:access,public_id:folder+id.replace('.','_')}
}
function options(id){
 const ext=id.split('.')[1];
 const formats={weba:'webm,weba',jpg:'jpg,jpeg',m4a:'m4a,mp4,aac',ogg:'ogg,oga,ogv'}[ext]||ext;
 return {...asset(id),overwrite:'false',allowed_formats:formats}
}
export function signUpload(id){
 const client=cloud(),{cloud_name,api_key,api_secret}=client.config();
 const {resource_type,...params}=options(id);
 params.timestamp=Math.floor(Date.now()/1000);
 return {url:'https://api.cloudinary.com/v1_1/'+encodeURIComponent(cloud_name)+'/'+resource_type+'/upload',
 fields:{...params,api_key,signature:client.utils.api_sign_request(params,api_secret)}}
}
export function sendFile(id,buffer){
 return new Promise((resolve,reject)=>{
  const stream=cloud().uploader.upload_stream({...options(id),overwrite:false,timeout:50000},
   (err,result)=>err?reject(err):result?.public_id===asset(id).public_id&&result.bytes===buffer.length?resolve():reject(Error('Incomplete upload')));
  stream.once('error',reject);stream.end(buffer)
 })
}
export async function getFile(id,range){
 const {public_id,...opts}=asset(id);
 const url=cloud().url(public_id,{...opts,sign_url:true,secure:true});
 const r=await fetch(url,{headers:range?{Range:range}:{},redirect:'error'});
 if(!r.ok){await r.body?.cancel();if(r.status===404)return null;throw Error('Cloud delivery failed')}
 return {stream:r.body,headers:r.headers}
}
export async function removeFile(id){
 const {public_id,...opts}=asset(id);
 const r=await cloud().uploader.destroy(public_id,{...opts,invalidate:true});
 if(!['ok','not found'].includes(r.result))throw Error('Delete failed')
}
export async function cloudList(kind,cursor){
 const r=await cloud().api.resources({resource_type:kind,type:access,prefix:folder,max_results:500,next_cursor:cursor||undefined});
 const files=[];
 for(const item of r.resources){
  const id=item.public_id.slice(folder.length).replace('_','.');
  if(cloudId(id)&&asset(id).public_id===item.public_id&&asset(id).resource_type===kind)files.push({id,size:item.bytes,date:item.created_at})
 }
 return {files,cursor:r.next_cursor?kind+':'+r.next_cursor:kind==='image'?'video:':'blob:'}
}
