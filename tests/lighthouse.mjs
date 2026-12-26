// Non-production benchmark on the release branch. No account access or changes to live content.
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
try{
 await promisify(execFile)('npx',['--yes','lighthouse@12.8.2','http://127.0.0.1:'+app.address().port+'/sela','--quiet','--chrome-flags=--headless --disable-dev-shm-usage','--only-categories=seo,performance','--output=json','--output-path=./lh-sela.json'],{timeout:135000})
 const json=JSON.parse(readFileSync('./lh-sela.json'))
 if(json.runtimeError)throw Error(json.runtimeError.message)
 for(const [k,c] of Object.entries(json.categories)){
  console.log(k,Math.round(100*c.score))
  if(k==='seo')for(const {id} of c.auditRefs){const a=json.audits[id];if(a?.score===0)console.log('Review',id,a.title)}
 }
 for(const k of ['largest-contentful-paint','cumulative-layout-shift','total-blocking-time'])console.log(k,json.audits[k]?.displayValue)
}finally{app.close()}
