// Owner-triggered. Never submit previews, maintenance pages or private links.
import {base,root} from './lib/seo.js'
const key=process.env.INDEXNOW_KEY||''
if(!/^[a-zA-Z0-9-]{8,128}$/.test(key))throw Error('Configure the public INDEXNOW_KEY first.')
const groups=Map.groupBy([base+'/',root],url=>new URL(url).origin)
for(const [origin,urlList] of groups){
 const keyLocation=origin+'/'+key+'.txt'
 const options={redirect:'error',signal:AbortSignal.timeout(20000)}
 const publicKey=await fetch(keyLocation,options)
 if(!publicKey.ok||(await publicKey.text()).trim()!==key)throw Error('Check the verification file on '+origin)
 for(const url of urlList){
  const r=await fetch(url,options)
  if(r.status!==200||/noindex/i.test(r.headers.get('x-robots-tag')||'')||!(await r.text()).includes('rel="canonical" href="'+url+'"'))throw Error('Check visibility before submission '+url)
 }
 const response=await fetch('https://api.indexnow.org/indexnow',{...options,method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host:new URL(origin).hostname,key,keyLocation,urlList})})
 console.log('IndexNow',origin,'HTTP',response.status)
 if(![200,202].includes(response.status))process.exitCode=1
}
