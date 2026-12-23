import fs from 'node:fs';
import http from 'node:http';
import {randomBytes} from 'node:crypto';
import assert from 'node:assert/strict';
process.env.KODE_ADMIN=randomBytes(16).toString('hex');fs.writeFileSync('tests/testkey',process.env.KODE_ADMIN,{mode:0o600});
process.env.BLOB_READ_WRITE_TOKEN='vercel_blob_rw_mock_'+randomBytes(24).toString('hex');
const data=JSON.parse(fs.readFileSync('tests/snapshot.json','utf8'));
let records={'portfolio/site.json':Buffer.from(JSON.stringify(data))},version=1;
for(const [letter,ext,path] of [['a','wav','tests/tone.wav'],['b','webm','tests/fixture.webm'],['c','webp','public/camera.webp'],['d','webp','public/mic.webp'],['e','webp','public/camera.webp']])records['karya/'+letter.repeat(32)+'.'+ext]=fs.readFileSync(path);
records['karya/'+data.works[0].src.split('=')[1]]=fs.readFileSync('public/mic.webp');
import {v2 as cloudinary} from 'cloudinary';
import {Writable} from 'node:stream';
process.env.CLOUDINARY_CLOUD_NAME='mock';
process.env.CLOUDINARY_API_KEY='mock';
process.env.CLOUDINARY_API_SECRET=randomBytes(20).toString('hex');
const assets=new Map();
cloudinary.uploader.upload_stream=(opts,cb)=>{
 assert.equal(opts.type,'authenticated');
 const chunks=[];
 return new Writable({write(chunk,enc,done){chunks.push(chunk);done()},final(done){
  const buf=Buffer.concat(chunks);
  assets.set(opts.public_id,{buf,kind:opts.resource_type});
  cb(null,{public_id:opts.public_id,bytes:buf.length});done()
 }})
};
cloudinary.api.usage=async()=>({credits:{usage:21,limit:25},storage:{usage:1600000000},bandwidth:{usage:5200000000},transformations:{usage:20}});
cloudinary.api.resources=async opts=>({resources:[...assets].filter(([,v])=>v.kind===opts.resource_type).map(([public_id,v])=>({public_id,bytes:v.buf.length,created_at:new Date().toISOString()}))});
cloudinary.uploader.destroy=async id=>({result:assets.delete(id)?'ok':'not found'});
globalThis.fetch=async(url,init={})=>{
 if(new URL(url).hostname==='res.cloudinary.com'){
  const buf=assets.get('raflistudio/'+new URL(url).pathname.split('/raflistudio/')[1])?.buf;
  return buf?new Response(buf,{headers:{'content-length':buf.length}}):new Response(null,{status:404})
 }
 const method=init.method||'GET',path=new URL(url).searchParams.get('pathname')||new URL(url).pathname.substring(1);
 console.log('BLOB',method,path)
 const info=pathname=>({url:'https://mock.private.blob.vercel-storage.com/'+pathname,pathname,size:records[pathname]?.length,uploadedAt:new Date().toISOString(),contentType:'application/json',contentDisposition:'inline',etag:'"v'+version+'"'});
 if(method==='GET'){
  const lookup=new URL(url).searchParams.get('url');
  if(lookup)return Response.json(info(lookup));
  if(!path||path==='list'||path.startsWith('api/blob'))return Response.json({blobs:Object.keys(records).filter(k=>k.startsWith('karya')).map(info),hasMore:false});
  const buf=records[path];if(!buf)return new Response(null,{status:404});
  return new Response(buf,{headers:{etag:'W/"v'+version+'"','content-type':'application/json','content-length':buf.length}})
 }
 if(method==='PUT'){ console.log('keys',Array.from(new URL(url).searchParams.keys()));
  assert(['portfolio/studio-v2.json','portfolio/visits-v1.json'].includes(path));
  const guard=new Headers(init.headers).get('x-if-match');
  if(records[path]&&guard!==info(path).etag)return Response.json({error:{code:'precondition_failed',message:'Stale'}},{status:412});
  records[path]=Buffer.from(await new Response(init.body).arrayBuffer());if(!path.includes('visits'))version++;
  return Response.json(info(path))
 }
 if(method==='POST'&&path.includes('delete'))return Response.json({});
 console.error(method,path);throw Error('unmocked')
};
const fn={};for(const n of ['visits','media','site','library','page','upload'])fn[n]=(await import('../api/'+n+'.js')).default;
const headers=JSON.parse(fs.readFileSync('vercel.json')).headers[0].headers;
http.createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,'http://localhost:4281'),path=url.pathname;
 console.log('REQ',req.method,path);res.on('finish',()=>console.log(res.statusCode,path))
 req.query=Object.fromEntries(url.searchParams);
 for(const {key,value} of headers)res.setHeader(key,value);
 res.status=n=>{res.statusCode=n;return res};res.json=o=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(o))};
 if(req.method==='POST'){const a=[];for await(const f of req)a.push(f);req.body=req.headers['content-type']==='application/octet-stream'?Buffer.concat(a):JSON.parse(Buffer.concat(a))}
 if(path.startsWith('/api/'))return await fn[path.slice(5)](req,res);
 const file='public'+(path==='/admin'?'/admin.html':path);
 if(path!=='/'&&fs.existsSync(file)&&fs.statSync(file).isFile()){
 const ext=file.split('.').pop();
 res.setHeader('content-type',({css:'text/css',html:'text/html',svg:'image/svg+xml',js:'application/javascript',webp:'image/webp',woff2:'font/woff2'})[ext]);return res.end(fs.readFileSync(file))
 }
 await fn.page(req,res)
 }catch(err){console.log(err);res.statusCode=500;res.end()}
}).listen(4281,'127.0.0.1',()=>console.log('local server ready'))
