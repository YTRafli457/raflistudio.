// Read-only public check after maintenance, or local fixture with no account access.
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {selaPage} from '../lib/sela.js'
import {robots} from '../lib/seo.js'
import {e} from '../public/view.js'
const app=createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname
 if(path==='/sela'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(selaPage({},e))}
 if(path==='/sela/releases'){res.setHeader('Content-Type','application/json');return res.end('{"public":true,"history":[]}')}
 if(path==='/robots.txt'){res.setHeader('Content-Type','text/plain');return res.end(robots)}
 if(/^\/(sela-assets\/[\w.-]+|sela-player\.js)$/.test(path)){
  try{
   const data=readFileSync('public'+path)
   res.setHeader('Content-Type',({css:'text/css',js:'text/javascript',svg:'image/svg+xml',woff:'font/woff',webp:'image/webp'})[path.split('.').at(-1)]||'application/octet-stream')
   return res.end(data)
  }catch{}
 }
 res.statusCode=404;res.end()
})
await new Promise(ok=>app.listen(0,'127.0.0.1',ok))
const live=process.argv.includes('--production')
const url=live?'https://raflistudio.vercel.app/sela':'http://127.0.0.1:'+app.address().port+'/sela'
try{
 if(live){
  const sitemap=await fetch('https://raflistudio.vercel.app/sitemap.xml')
  if(!sitemap.ok)throw Error('Sitemap unavailable')
  const pages=Array.from((await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g),m=>m[1])
  if(!pages.includes(url)||pages.length>100)throw Error('Check sitemap')
  for(const page of pages){
   if(new URL(page).origin!==new URL(url).origin)throw Error('Sitemap origin')
   const r=await fetch(page,{redirect:'error'})
   const html=await r.text()
   if(!r.ok||r.headers.get('x-robots-tag')?.includes('noindex')||!html.includes('rel="canonical" href="'+page+'"'))throw Error('Inspect '+page)
  }
  console.log('Public URLs with successful response and canonical',pages.length)
 }
 console.log(live?'Production audit':'Fixture audit')
 await promisify(execFile)('npx',['--yes','lighthouse@12.8.2',url,'--quiet','--chrome-flags=--headless --disable-dev-shm-usage','--only-categories=seo,performance','--output=json','--output-path=./lh-sela.json'],{timeout:135000})
 const json=JSON.parse(readFileSync('./lh-sela.json'))
 if(json.runtimeError)throw Error(json.runtimeError.message)
 for(const [k,c] of Object.entries(json.categories)){
  console.log(k,Math.round(100*c.score))
  if(k==='seo')for(const {id} of c.auditRefs){const a=json.audits[id];if(a?.score===0)console.log('Review',id,a.title)}
 }
 for(const k of ['largest-contentful-paint','cumulative-layout-shift','total-blocking-time'])console.log(k,json.audits[k]?.displayValue)
}finally{app.close()}
