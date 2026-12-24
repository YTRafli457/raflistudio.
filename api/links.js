import {auth,same,read} from '../lib/core.js'
import {lookup} from 'node:dns/promises'
import {request} from 'node:https'
import {BlockList} from 'node:net'
const reserved=new BlockList()
for(const range of ['0.0.0.0/8','10.0.0.0/8','100.64.0.0/10','127.0.0.0/8','169.254.0.0/16','172.16.0.0/12','192.0.0.0/24','192.0.2.0/24','192.88.99.0/24','192.168.0.0/16','198.18.0.0/15','198.51.100.0/24','203.0.113.0/24','224.0.0.0/3']){
 const [net,bits]=range.split('/');reserved.addSubnet(net,+bits)
}
async function check(value){
 try{
  const url=new URL(value)
  if(url.protocol!=='https:'||url.port||url.username||url.password||!/[.][a-z]{2,}$/i.test(url.hostname))return 'Lewati'
  const {address}=await lookup(url.hostname,{family:4})
  if(reserved.check(address))return 'Lewati'
  return await new Promise(resolve=>{
   const req=request(url,{method:'HEAD',family:4,agent:false,lookup:(_,opts,cb)=>cb(null,address,4),signal:AbortSignal.timeout(5000)},r=>{
    const code=r.statusCode;r.destroy()
    resolve([404,410].includes(code)?'Tidak ditemukan ('+code+')':code>=200&&code<300?'Aktif':code>=300&&code<400?'Dialihkan · cek tujuan':'Cek manual ('+code+')')
   })
   req.on('error',()=>resolve('Cek manual'));req.end()
  })
 }catch(e){return e.code==='ENOTFOUND'?'Domain tidak ditemukan':'Cek manual'}
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private,no-store')
 if(req.method!=='POST'||!same(req)||!auth(req))return res.status(403).json({error:'Masuk sebagai admin.'})
 const d=await read()
 const links=[...new Set([...d.links.map(l=>l.url),...d.works.flatMap(w=>w.media.filter(m=>m.type==='link').map(m=>m.src))])].filter(x=>x?.startsWith('https://'))
 const offset=Number.isSafeInteger(req.body?.offset)&&req.body.offset>=0?req.body.offset:0
 const rows=await Promise.all(links.slice(offset,offset+5).map(async url=>({url,status:await check(url)})))
 res.json({rows,total:links.length})
}
