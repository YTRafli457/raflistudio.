import {catalog} from '../public/tool-icons.js';
import {get,put,head} from '@vercel/blob';
import {createHmac,timingSafeEqual} from 'node:crypto';
const NAME='portfolio/studio-v2.json';
export const types={jpg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',weba:'audio/webm',mp3:'audio/mpeg',m4a:'audio/mp4',wav:'audio/wav',ogg:'audio/ogg',mp4:'video/mp4',webm:'video/webm'};
const idRE=/^(?:cl-)?[a-f0-9]{32}\.(jpg|png|webp|gif|weba|mp3|m4a|wav|ogg|mp4|webm)$/;
export const valid=id=>typeof id==='string'&&idRE.test(id);
export function equal(a,b){
 if(!a||!b||typeof a!=='string'||typeof b!=='string')return false;
 const aa=Buffer.from(a),bb=Buffer.from(b);
 return aa.length===bb.length&&timingSafeEqual(aa,bb);
}
export function signed(end){return createHmac('sha256',process.env.KODE_ADMIN).update('rafli-admin:'+end).digest('base64url')}
export function auth(req){
 if(!process.env.KODE_ADMIN)return false;
 const m=(req.headers.cookie||'').match(/(?:^|;\s*)__Host-rafli=(\d{13})\.([a-zA-Z0-9_-]{43})(?:;|$)/);
 return !!m&&Number(m[1])>Date.now()&&equal(m[2],signed(m[1]));
}
export function same(req){return req.headers['x-rafli']==='admin'&&(!req.headers['sec-fetch-site']||req.headers['sec-fetch-site']==='same-origin')}
import {categories,tags} from './seed.js';
import {defaultOrder,availability,fields,settings,sections,details,initial,limits,publicWorks,getIcon,username,prefix} from '../public/model.js';
export function migrate(d={}){
 const works=(d.works||[]).map((w,i)=>{
  const category=['voice','creative','design','photo','video','video','creative'][w.category];
  const sub=w.category===2&&/poster/i.test(w.title)?'design0':({0:'voice11',1:'creative0',5:'video8'}[w.category]||'');
  return {...w,id:'project-'+(i+1),category,sub,status:'published',tags:[],featured:false,media:[{type:w.type,src:w.src,label:''}]}
 });
 const poster=works.find(w=>w.sub==='design0'&&w.type==='image');
 if(poster&&works.length===1)poster.featured=true;
 const links=(d.links||[]).map(a=>({...a,icon:getIcon(a.url),user:username(a.url),count:'',hidden:false}));
 return {schema:2,categories,tags,works,links,hidden:[],objects:[initial(0,'/camera.webp'),initial(1,'/mic.webp'),initial(2,poster?.src||'/poster.svg'),initial(3,'/smile.svg')],
  name:'Muhammad Rafli Firdaus',header:'Rafli Firdaus',brand:'Rafli Studio',title:'Muhammad Rafli Firdaus',tagline:'Portofolio kreatif',
  bio:d.bio||'Aku Rafli. Aku bercerita lewat suara, desain, dan lensa. Sesekali, lewat meme juga.',
  about:d.about||'Aku suka mencari cara berbeda untuk menyampaikan satu cerita. Kadang aku mulai dari intonasi sebuah karakter, kadang dari satu foto atau potongan video. Di sini aku mengumpulkan hasilnya.',
  intro:'About Me',footer:'Muhammad Rafli Firdaus',description:'Portofolio kreatif Muhammad Rafli Firdaus. Desain, suara, fotografi, video, dan humor.'}
}
// The download can carry W/"…" after content encoding. Blob head() and
// put() return the strong write token. Never send a download token to ifMatch.
const revision=tag=>typeof tag==='string'?tag.replace(/^(legacy:)?W\/(?=")/,'$1'):'';
export const sameVersion=(a,b)=>Boolean(revision(a))&&revision(a)===revision(b);
async function doc(name){
 const obj=await get(name,{access:'private',useCache:false});
 if(!obj)return null;
 if(!obj.stream||!obj.blob.etag)throw Error('Data belum terbaca');
 return [await new Response(obj.stream).json(),revision(obj.blob.etag)]
}
// Seed an empty contact once. After a Studio save, even a blank address is intentional.
function contactDefaults(data){
 for(const key of ['services','clients','faq','trash','folders','activity'])data[key]??=[]
 data.fileGroups??={};data.features??={};
 for(const k of ['transitions','masonry','playlist','dynamic','inquiry'])data.features[k]??=true;
 for(const w of data.works){w.steps??=[];w.bts??=[]}
 data.edits??=[];
 data.fx??={enabled:true,volume:48,custom:false,audio:''};
 data.cursorGlow??=true;
 data.homeOrder??=defaultOrder();
 for(const key of ['timeline','honors','showreel','services','clients','faq'])if(!data.homeOrder.includes(key))data.homeOrder.splice(Math.max(0,data.homeOrder.indexOf('reviews')),0,key);
 data.timeline??=[];data.honors??=[];
 data.glow??=100;data.color??='#b9ff4c';data.cv??='';
 data.availability??='hidden';
 data.testimonials??=[];
 data.software??=[];
 data.demos??=[];
 data.egg??={enabled:true,image:'',audio:''};
 const email=process.env.STUDIO_INITIAL_CONTACT_EMAIL?.trim();
 if(!data.emailConfigured&&!data.email&&email&&/^[^\s@?#]+@[^\s@?#]+\.[^\s@?#]+$/.test(email))data.email=email;
 return data
}
export async function read(){
 const current=await doc(NAME);
 if(current){if(current[0].schema!==2)throw Error('Versi data tidak sesuai');return contactDefaults({...current[0],version:current[1]})}
 const legacy=await doc('portfolio/site.json');
 if(!legacy)throw Error('Snapshot tidak ada');
 return contactDefaults({...migrate(legacy[0]),version:'legacy:'+legacy[1]})
}
export async function save(data,version){
 let opts={allowOverwrite:false};
 if(!version.startsWith('legacy:')){
  const {etag}=await head(NAME);
  // Check again in case a writer committed between read() and head().
  if(!sameVersion(version,etag)||etag.startsWith('W/'))return null;
  opts={allowOverwrite:true,ifMatch:etag}
 }
 const result=await put(NAME,JSON.stringify(data),{access:'private',contentType:'application/json',addRandomSuffix:false,...opts});
 return {...data,version:revision(result.etag)}
}
function check(pass,msg='Isian tidak valid.'){if(!pass)throw Error(msg)}
function str(v='',max=120,required=false){
 check(typeof v==='string'&&v.length<=max&&(!required||v.trim()),'Isi semua kolom wajib dan periksa panjang teks.');return v.trim()
}
function id(v){check(typeof v==='string'&&/^[a-z0-9_-]{1,70}$/i.test(v),'ID tidak valid.');return v}
function list(v,n,fn){
 check(Array.isArray(v)&&v.length<=n,'Maksimal '+n+' entri.');return v.map(fn)
}
function unique(arr){check(new Set(arr.map(x=>x.id)).size===arr.length,'Ada ID ganda.');return arr}
function url(u,contact=false){
 const val=str(u,1600,true);let x;
 try{x=new URL(val)}catch{throw Error('Gunakan alamat lengkap https://')}
 check((x.protocol==='https:'||contact&&/^mailto:[^\s?@]+@[^\s?@]+$/i.test(val))&&!x.username&&!x.password,'Periksa tautan HTTPS.');return x.href
}
function file(u,type='image'){
 if(!u)return '';
 const f=String(u).slice(prefix.length);
 check(valid(f)&&u===prefix+f&&types[f.split('.')[1]].startsWith(type+'/'),'Format media tidak cocok.');
 return u
}
const strings=(values,keys,n)=>Object.fromEntries(keys.map(k=>[k,str(values[k],n)]));
const taglist=arr=>[...new Set(list(arr,250,t=>str(t,64,true)))];
function recipe(t){
 const src=file(t.src),original=['/camera.webp','/mic.webp'].includes(t.original)?t.original:file(t.original)
 check(src&&original&&src!==original,'Versi gambar tidak valid.')
 const r=t.state, state={}
 for(const [k,min,max] of [['zoom',.1,12],['ratio',.00001,100000],['angle',-180,180],['fx',0,100],['fy',0,100],['x',-2,2],['y',-2,2],['limit',1,4096],['width',0,8192],['sharp',0,100],['bright',0,200],['contrast',0,200],['sat',0,250],['quality',1,100]]){
  check(Number.isFinite(r[k])&&r[k]>=min&&r[k]<=max,'Nilai editor tidak valid.');state[k]=r[k]
 }
 check(['cover','contain'].includes(r.fit)&&['png','jpeg','webp'].includes(r.format)&&/^#[a-f0-9]{6}$/i.test(str(r.matte,7)))
 for(const key of ['flipX','flipY','alpha'])state[key]=r[key]===true
 return {id:src.slice(prefix.length).split('.')[0],src,original,state:{...state,fit:r.fit,format:r.format,preset:str(r.preset,20),matte:r.matte}}
}
export function clean(d){
 check(d.schema===2,'Muat ulang admin untuk versi terbaru.');
 const c={schema:2,emailConfigured:true,...strings(d,Object.keys(settings),500),...strings(d,Object.keys(fields),5000)};
 for(const k of ['selaLive','selaDownloads','selaStats'])c[k]=d[k]!==false;
 for(const [k,n] of Object.entries({selaTitle:90,selaIntro:500,selaNote:350,selaLabel:48}))c[k]=str(d[k],n);
 for(const k of ['header','brand','title','name'])c[k]=str(d[k],120,true);
 check(!c.email||/^[^\s@?#]+@[^\s@?#]+\.[^\s@?#]+$/.test(c.email),'Alamat email tidak valid.');
 c.whatsapp=c.whatsapp.replace(/[+ ()-]/g,'');
 check(!c.whatsapp||/^[1-9]\d{6,15}$/.test(c.whatsapp),'Gunakan nomor dengan kode negara, misalnya 62.');
 c.edits=unique(list(d.edits??[],1800,recipe));c.brandImage=file(d.brandImage);c.banner=file(d.banner);
 c.cardLive=d.cardLive===true;c.cardRole=str(d.cardRole,110);
 c.socialTitle=str(d.socialTitle,110);c.socialDesc=str(d.socialDesc,250);c.noIndex=d.noIndex===true;
 c.bioEn=str(d.bioEn,500);c.aboutEn=str(d.aboutEn,5000);
 c.software=unique(list(d.software??[],60,t=>{
  const key=str(t.key,60),src=file(t.src)||'';
  check(key?Object.hasOwn(catalog,key)&&!src:!!src,'Pilih logo aplikasi atau unggah gambar untuk logo kustom.');
  return {id:id(t.id),key,src,name:str(t.name,70,true),hidden:t.hidden===true}
 }));
 c.demos=unique(list(d.demos??[],16,t=>{
  const audio=file(t.audio,'audio'),live=t.live===true;
  check(!live||audio,'Pilih rekaman sebelum menayangkan demo.');
  return {id:id(t.id),title:str(t.title,80,true),genre:str(t.genre,50),line:str(t.line,400),audio,live}
 }));
 c.egg={enabled:d.egg?.enabled===true,image:file(d.egg?.image)||'',audio:file(d.egg?.audio,'audio')||''};
 const fx=d.fx||{};
 c.fx={enabled:fx.enabled!==false,volume:fx.volume??48,custom:fx.custom===true,audio:file(fx.audio,'audio')||''};
 check(Number.isInteger(c.fx.volume)&&c.fx.volume>=0&&c.fx.volume<=100,'Pilih volume 0–100%.');
 check(!c.fx.custom||c.fx.audio,'Unggah suara kustom dulu.');
 c.cursorGlow=d.cursorGlow!==false;
 const order=defaultOrder();
 c.homeOrder=d.homeOrder?[...d.homeOrder]:order;
 for(const key of ['timeline','honors','showreel','services','clients','faq'])if(!c.homeOrder.includes(key))c.homeOrder.push(key);
 c.color=d.color??'#b9ff4c'; c.glow=d.glow??100;
 check(typeof c.color==='string'&&/^#[0-9a-f]{6}$/i.test(c.color)&&Number.isInteger(c.glow)&&c.glow>=0&&c.glow<=200,'Periksa tema.');
 c.maintenance=d.maintenance===true;
 c.notice=str(d.notice,400);
 c.cv=str(d.cv,36);check(!c.cv||/^[a-f0-9]{32}$/.test(c.cv),'ID CV tidak valid.');
 c.showCV=d.showCV===true;
 for(const key of ['timeline','honors']){
  c[key]=unique(list(d[key]??[],100,t=>{
   const photo=file(t.photo);
   check(key!=='honors'||photo||!t.live,'Tambahkan gambar sertifikat sebelum ditayangkan.');
   return {id:id(t.id),title:str(t.title,120,true),when:str(t.when,50),info:str(t.info,1200),photo,live:t.live===true}
  }))
 }
 check(Array.isArray(c.homeOrder)&&c.homeOrder.length===order.length&&order.every(k=>c.homeOrder.includes(k)),'Periksa urutan beranda.');
 c.availability=d.availability??'hidden';
 check(typeof c.availability==='string'&&Object.hasOwn(availability,c.availability),'Pilih status proyek.');
 c.testimonials=unique(list(d.testimonials??[],50,t=>({id:id(t.id),name:str(t.name,90,true),role:str(t.role,140),quote:str(t.quote,1000,true),photo:file(t.photo),rating:["1","2","3","4","5"].includes(t.rating)?t.rating:"",published:t.published===true})));
 c.hidden=list(d.hidden,40,k=>{check([...Object.keys(fields),...Object.keys(sections),'portrait'].includes(k));return k});
 for(const k of ['portrait','favicon','og'])c[k]=file(d[k]);
 c.categories=unique(list(d.categories,100,x=>({id:id(x.id),name:str(x.name,80,true),icon:str(x.icon,32),hidden:!!x.hidden,
   subs:unique(list(x.subs,100,s=>({id:id(s.id),name:str(s.name,80,true),hidden:!!s.hidden})))})));
 c.tags=taglist(d.tags);
 c.links=list(d.links,40,a=>{
  const count=String(a.count??'');check(/^\d{0,13}$/.test(count),'Pengikut harus berupa angka tanpa pemisah.');
  return {customIcon:file(a.customIcon),title:str(a.title,60,true),icon:str(a.icon,40),user:str(a.user,100),count,url:url(a.url,true),hidden:!!a.hidden}
 });
 c.objects=list(d.objects,18,o=>{
  const src=['/camera.webp','/mic.webp','/smile.svg','/poster.svg'].includes(o.src)?o.src:file(o.src);
  check(src,'Pilih gambar objek.');check(Number.isInteger(o.kind)&&o.kind>=0&&o.kind<=4);
  const out={src,kind:o.kind,label:str(o.label,90,true),hidden:!!o.hidden,mobile:!!o.mobile,desktop:!!o.desktop};
  for(const [k,[lo,hi]] of Object.entries(limits)){const n=o[k];check(Number.isFinite(n)&&n>=lo&&n<=hi);out[k]=n}
  return out
 });
 c.features=Object.fromEntries(['transitions','masonry','playlist','dynamic','inquiry'].map(k=>[k,d.features?.[k]!==false]))
 c.features.watermark=d.features?.watermark===true
 c.reel=file(d.reel,'video');c.reelPoster=file(d.reelPoster);c.reelTitle=str(d.reelTitle,100);c.reelLive=d.reelLive===true
 check(!c.reelLive||c.reel,'Unggah video showreel dulu.')
 for(const key of ['services','clients','faq']){
  c[key]=unique(list(d[key]??[],80,t=>{
   const photo=file(t.photo)
   check(key!=='clients'||!t.live||photo,'Pilih logo klien sebelum ditayangkan.')
   return {id:id(t.id),title:str(t.title,130,true),info:str(t.info,1200,key==='faq'),price:str(t.price,60),photo,live:t.live===true}
  }))
 }
 c.folders=unique(list(d.folders??[],150,t=>({id:id(t.id),name:str(t.name,70,true)})))
 c.fileGroups=Object.fromEntries(Object.entries(d.fileGroups||{}).filter(([key,folder])=>valid(key)&&c.folders.some(f=>f.id===folder)))
 check(Array.isArray(d.works)&&Array.isArray(d.trash??[])&&d.works.length<=400&&(!d.trash||d.trash.length<=400),'Maksimal 400 karya dan 400 di sampah.')
 const allWorks=unique(list([...d.works,...(d.trash||[])],800,w=>{
  const cat=c.categories.find(x=>x.id===w.category);
  check(cat&&(!w.sub||cat.subs.some(x=>x.id===w.sub)),'Kategori masih digunakan. Pindahkan karya dahulu.');
  check(['published','draft','hidden'].includes(w.status));
  const media=list(w.media,60,m=>{
   check(['image','video','audio','link'].includes(m.type));const src=m.type==='link'?url(m.src):file(m.src,m.type);
   check(src,'Media belum lengkap.');return {src,type:m.type,label:str(m.label,180)}
  });
  const cover=file(w.cover),desc=str(w.desc,8000);
  const before=file(w.before),after=file(w.after),publishAt=str(w.publishAt,16);
  check(!publishAt||(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(publishAt)&&Number.isFinite(Date.parse(publishAt+':00+07:00'))&&new Date(publishAt+'Z').toISOString().slice(0,16)===publishAt),'Tanggal tayang tidak valid.');
  check(!!before===!!after,'Lengkapi kedua gambar Before & After atau lepas keduanya.');
  check(media.length||desc||cover||before,'Tambahkan isi atau media terlebih dahulu.');
  const apps=[...new Set(list(w.apps??[],96,key=>{
   check(typeof key==='string'&&(Object.hasOwn(catalog,key)||c.software.some(t=>!t.key&&'custom:'+t.id===key)),'Periksa pilihan aplikasi di karya.');
   return key
  }))];
  const steps=unique(list(w.steps??[],50,t=>({id:id(t.id),title:str(t.title,100,true),when:str(t.when,60),info:str(t.info,800)})))
  const bts=unique(list(w.bts??[],40,t=>({id:id(t.id),title:str(t.title,120,true),info:str(t.info,1000),photo:file(t.photo),video:file(t.video,'video')})))
  return {steps,bts,deletedAt:Number.isSafeInteger(w.deletedAt)?w.deletedAt:0,seoTitle:str(w.seoTitle,110),seoDesc:str(w.seoDesc,250),thumbnail:file(w.thumbnail),before,after,publishAt,apps,id:id(w.id),title:str(w.title,160,true),titleEn:str(w.titleEn,160),descEn:str(w.descEn,8000),status:w.status,featured:!!w.featured,category:cat.id,sub:w.sub||'',tags:taglist(w.tags),desc,cover,media,...strings(w,Object.keys(details),4000)}
 }));
 c.works=allWorks.slice(0,d.works.length);c.trash=allWorks.slice(d.works.length)
 c.tags=taglist([...new Set([...c.tags,...c.works.flatMap(w=>w.tags)])]);
 check(Buffer.byteLength(JSON.stringify(c))<3000000,'Data teks melebihi batas 3 MB.');
 return c
}
export function refs(d){
 return new Set([d.reel,d.reelPoster,...(d.clients||[]).map(t=>t.photo),d.brandImage,d.banner,...(d.links||[]).map(l=>l.customIcon),...(d.edits||[]).map(t=>t.original),...(d.timeline||[]).map(t=>t.photo),...(d.honors||[]).map(t=>t.photo),...(d.testimonials||[]).map(t=>t.photo),d.fx?.audio,...(d.software||[]).map(t=>t.src),d.egg?.audio,d.egg?.image,...(d.demos||[]).map(a=>a.audio),d.portrait,d.og,d.favicon,...d.objects.map(o=>o.src),...[...d.works,...(d.trash||[])].flatMap(w=>[w.thumbnail,w.before,w.after,w.cover,...(w.bts||[]).flatMap(t=>[t.photo,t.video]),...w.media.map(m=>m.src)])].filter(s=>s?.startsWith(prefix)))
}
export function visible(d){
 if(d.maintenance)return {maintenance:true,notice:d.notice,brand:d.brand,color:d.color,glow:d.glow,objects:[],works:[]};
 const works=publicWorks(d),on=k=>!d.hidden.includes(k);
 const categories=d.categories.filter(c=>works.some(w=>w.category===c.id)).map(c=>({...c,subs:c.subs.filter(s=>works.some(w=>w.category===c.id&&w.sub===s.id))}));
 const blocked=new Set([...d.works,...(d.trash||[])].filter(w=>!works.includes(w)).flatMap(w=>[w.thumbnail,w.before,w.after,w.cover,...(w.bts||[]).flatMap(t=>[t.photo,t.video]),...w.media.map(x=>x.src)]).filter(Boolean));
 for(const w of works)for(const url of [w.thumbnail,w.before,w.after,w.cover,...(w.bts||[]).flatMap(t=>[t.photo,t.video]),...w.media.map(x=>x.src)])blocked.delete(url);
 const out={...d,works,categories,testimonials:(d.testimonials||[]).filter(t=>t.published===true).map(t=>({...t,photo:blocked.has(t.photo)?"":t.photo})),tags:[...new Set(works.flatMap(w=>w.tags))],links:on('social')?d.links.filter(a=>!a.hidden):[],
 objects:on('hero')?d.objects.filter(o=>!o.hidden&&(o.mobile||o.desktop)&&!blocked.has(o.src)):[]};
 for(const k of ['portrait','favicon','og','brandImage','banner'])if(blocked.has(out[k]))out[k]='';
 for(const k of [...Object.keys(fields),'portrait'])if(!on(k))out[k]='';
 if(!on('contact'))out.email=out.whatsapp='';
 out.fx={enabled:d.fx.enabled,volume:d.fx.volume,audio:d.fx.enabled&&d.fx.custom&&!blocked.has(d.fx.audio)?d.fx.audio:''};
 out.software=(d.software||[]).filter(t=>!t.hidden&&!blocked.has(t.src));
 out.works=works.map(w=>({...w,apps:(w.apps||[]).filter(k=>Object.hasOwn(catalog,k)||out.software.some(t=>'custom:'+t.id===k))}));
 out.demos=(d.demos||[]).filter(a=>a.live&&a.audio&&!blocked.has(a.audio));
 out.egg=d.egg?.enabled?{enabled:true,audio:blocked.has(d.egg.audio)?'':d.egg.audio,image:blocked.has(d.egg.image)?'':d.egg.image}:null;
 if(!on('about'))out.aboutEn='';
 for(const key of ['timeline','honors'])out[key]=(d[key]||[]).filter(t=>t.live&&!blocked.has(t.photo));
 if(!out.cardLive)delete out.cardRole;
 delete out.trash;delete out.fileGroups;delete out.folders;delete out.activity
 for(const key of ['services','clients','faq'])out[key]=(d[key]||[]).filter(t=>t.live&&!blocked.has(t.photo))
 if(!d.reelLive||blocked.has(d.reel)){delete out.reel;delete out.reelTitle;delete out.reelPoster}
 if(blocked.has(d.reelPoster))delete out.reelPoster
 delete out.edits;
 out.links=out.links.map(l=>blocked.has(l.customIcon)?{...l,customIcon:''}:l);
 const used=refs(out);
 out.placements=Object.fromEntries((d.edits||[]).filter(t=>used.has(t.src)).map(({src,state})=>[src,{fit:state.fit,x:state.fx,y:state.fy}]));
 delete out.notice;delete out.cv;out.showCV=!!(d.cv&&d.showCV);
 delete out.emailConfigured;delete out.version;
 return out
}

