// Exercise the real page handler with a read-only in-memory Blob fixture.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {createServer} from 'node:http'
import {readFileSync,existsSync} from 'node:fs'
import {base,root,verification,sitemap,selaHead} from '../lib/seo.js'
import {siteReady,playerReady,playerUrl,selaHost,newPage,oldPage} from '../lib/domains.js'
registerHooks({resolve(id,ctx,next){
 if(id!=='@vercel/blob')return next(id,ctx)
 const mock='export function get(k){return globalThis.testBlob(k)};export function head(){throw Error()};export const put=head'
 return {url:'data:text/javascript,'+encodeURIComponent(mock),shortCircuit:true}
}})
const {default:handler}=await import('../api/page.js')
const {migrate}=await import('../lib/core.js')
const state=migrate(JSON.parse(readFileSync('tests/snapshot.json','utf8')))
globalThis.testBlob=async k=>k==='portfolio/studio-v2.json'?{stream:new Response(JSON.stringify(state)).body,blob:{etag:'test'}}:null
const server=createServer((req,res)=>{
 req.headers.host=req.headers['x-test-host']||'rafli.studio'
 req.query=Object.fromEntries(new URL(req.url,base).searchParams)
 res.status=s=>{res.statusCode=s;return res}
 res.json=v=>res.end(JSON.stringify(v))
 return handler(req,res)
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const get=async(path,status=200,host='rafli.studio')=>{
 const res=await fetch('http://127.0.0.1:'+server.address().port+path,{headers:{'x-test-host':host},redirect:'manual'})
 const text=await res.text()
 assert.equal(res.status,status,path+' returned '+res.status+' '+text.slice(0,70))
 return {text,headers:res.headers}
}
function checkFavicons(html,dir){
 const head=html.split('</head>')[0]
 const png=dir+'/favicon-96x96.png',ico=dir+'/favicon.ico'
 assert(head.includes(`rel="icon" type="image/png" sizes="96x96" href="${png}"`))
 assert(head.includes(`rel="icon" type="image/x-icon" sizes="16x16 32x32 48x48 96x96" href="${ico}"`))
 const image=readFileSync('public'+png)
 assert.equal(image.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
 assert.deepEqual([image.readUInt32BE(16),image.readUInt32BE(20)],[96,96])
 const icon=readFileSync('public'+ico)
 assert.equal(icon.readUInt16LE(0),0) // Reserved
 assert.equal(icon.readUInt16LE(2),1) // ICO type
 assert.equal(icon.readUInt16LE(4),4)
 for(const [i,size] of [16,32,48,96].entries()){
  const offset=6+16*i
  assert.deepEqual([icon[offset],icon[offset+1]],[size,size])
  assert(icon.readUInt32LE(offset+12)+icon.readUInt32LE(offset+8)<=icon.length)
 }
}
try{
 assert.equal(base,'https://rafli.studio')
 assert.equal(newPage,'https://sela.rafli.studio/')
 assert.equal(root,siteReady?newPage:oldPage)
 const dedicated=(path,status=200)=>get(path,status,selaHost)
 const title='SELA Lyrics – Windows, Web & Android Alpha'
 const {text:html,headers}=await dedicated('/')
 assert.equal((await dedicated('/api/page?route=home')).text,html)
 assert.equal((await dedicated('/sela?utm_source=old',308)).headers.get('location'),newPage+'?utm_source=old')
 assert.equal((await dedicated('/player',playerReady?308:307)).headers.get('location'),playerUrl)
 for(const path of ['/player?route=player','/api/page?route=player']){
  const rewritten=path+'&host='+selaHost+'&utm_source=sela&tag=a&tag=b'
  assert.equal((await dedicated(rewritten,playerReady?308:307)).headers.get('location'),playerUrl+'?utm_source=sela&tag=a&tag=b')
 }
 assert.equal((await dedicated('/player?route=guest&host=other&route=player&host='+selaHost,playerReady?308:307)).headers.get('location'),playerUrl+'?route=guest&host=other')
 assert.equal((await dedicated('/works',308)).headers.get('location'),base+'/works')
 assert.equal((await dedicated('/about',308)).headers.get('location'),base+'/about')
 for(const tag of ['nav','footer']){
  const part=html.match(new RegExp('<'+tag+'[^>]*>([\\s\\S]*?)</'+tag+'>'))[1]
  assert(part.includes('href="'+base+'/"')&&part.includes('Rafli Studio'))
 }
 assert(html.includes('href="'+playerUrl+'"'))
 assert(html.includes('property="og:site_name" content="SELA Lyrics"'))
 assert(html.includes('property="og:url" content="'+newPage+'"'))
 assert(html.includes('property="og:image" content="'+newPage+'sela-assets/'))
 assert((await dedicated('/robots.txt')).text.includes('Sitemap: '+newPage+'sitemap.xml'))
 const productMap=(await dedicated('/sitemap.xml')).text
 assert(productMap.includes('<loc>'+newPage+'</loc>'))
 assert.equal(productMap.split('<loc>').length,2)
 if(siteReady){
  assert.equal((await get('/sela?route=sela',308)).headers.get('location'),newPage)
  assert.equal((await get('/sela?utm_source=studio&route=sela',308)).headers.get('location'),newPage+'?utm_source=studio')
  for(const path of ['/sela','/sela/','/api/page?route=sela']){
   const link=path+(path.includes('?')?'&':'?')+'utm_campaign=launch&q=1'
   assert.equal((await get(link,308)).headers.get('location'),newPage+'?utm_campaign=launch&q=1')
  }
 }else assert((await get('/sela')).text.includes('rel="canonical" href="'+oldPage+'"'))
 assert(!headers.has('x-robots-tag'))
 assert.equal(html.split('<h1').length,2)
 assert(html.includes('<title>'+title+'</title>'))
 for(const marker of ['property="og:title"','name="twitter:title"'])assert(html.includes(marker+' content="'+title+'"'))
 assert(html.includes('rel="canonical" href="'+newPage+'"'))
 assert(html.includes('SELA Lyrics')&&html.includes('Smart Mix')&&html.includes('SELA Lyrics <br><em>1.0.2</em>'))
 assert(!/sela-desktop|0\.5\.3 Beta 1|Total unduhan EXE|Public EXE and MSI downloads/.test(html))
 const ld=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph']
 const appSite=ld.find(x=>x['@type']==='WebSite')
 assert.equal(appSite.name,'SELA Lyrics')
 assert.equal(appSite.url,newPage)
 assert.equal(ld.find(x=>x['@type']==='WebPage').isPartOf['@id'],appSite['@id'])
 assert.equal(ld.find(x=>x['@type']==='Organization').name,'Rafli Studio')
 for(const type of ['Organization','WebSite','SoftwareApplication','BreadcrumbList','WebPage'])assert(ld.some(x=>x['@type']===type))
 assert.equal(ld.find(x=>x['@type']==='SoftwareApplication').name,'SELA Lyrics')
 assert.equal(ld.find(x=>x['@type']==='SoftwareApplication').softwareVersion,'1.0.2')
 assert(ld.find(x=>x.operatingSystem==='Android 10+').downloadUrl.endsWith('/android-v0.7.0-alpha/SELA-Lyrics-Player-0.7.0-Alpha.apk'))
 assert(ld.find(x=>x.operatingSystem==='Windows').downloadUrl.endsWith('/SELA-Lyrics-1.0.2-x64-Setup.exe'))
 assert(ld.find(x=>x.operatingSystem==='Windows').fileSize===String((await import('../lib/sela-release.js')).bytes)+' B')
 const features=ld.find(x=>x['@type']==='SoftwareApplication').featureList
 for(const label of ['Synced lyrics','Vocal Echo','Smart Mix','Visualizer','Multiple displays'])assert(features.includes(label))
 assert(!/ratingValue|aggregateRating|reviewCount|userInteractionCount/.test(html))
 assert(!selaHead({selaDownloads:false}).includes('downloadUrl'))
 for(const [,src] of html.matchAll(/(?:src|href)="(\/[^"]+)"/g))assert(existsSync('public'+src.split('?')[0]),src)
 assert((await get('/robots.txt')).text.includes('Sitemap: '+base+'/sitemap.xml'))
 const {text:xml}=await get('/sitemap.xml')
 const paths=Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g),m=>m[1].slice(base.length))
 assert.equal(paths.includes('/sela'),!siteReady)
 assert(!paths.includes('/card')&&!paths.includes('/admin')&&!xml.includes(newPage))
 for(const path of paths){
  const {text}=await get(path)
  assert(text.includes('rel="canonical" href="'+base+path+'"'),path)
  assert(text.includes('<h1'),path)
 }
 const {text:home}=await get('/')
 checkFavicons(home,'')
 checkFavicons(html,'/sela-assets')
 state.favicon='/api/media?id='+'a'.repeat(32)+'.png'
 const {text:custom}=await get('/')
 assert(custom.includes(`rel="icon" href="${state.favicon}"`))
 assert(!custom.includes('href="/favicon-96x96.png"'))
 state.favicon=''
 assert(home.includes('href="'+root+'"'))
 const download='href="'+root+'#download"'
 assert.equal(home.split(download).length,2)
 assert(home.includes('Download SELA')&&home.includes('Spotify atau file lokal'))
 assert(html.includes('id="download"'))
 assert(!(await get('/about')).text.includes(download))
 state.selaDownloads=false
 const {text:paused}=await get('/')
 assert(!paused.includes(download)&&paused.includes('Lihat SELA'))
 assert(paused.includes('href="'+root+'"'))
 state.selaDownloads=true
 state.cardLive=true
 assert((await get('/sitemap.xml')).text.includes(base+'/card'))
 await get('/card')
 state.selaLive=false
 assert(!(await get('/')).text.includes('selaPromo'))
 await dedicated('/',404)
 if(!siteReady)await get('/sela',404)
 assert(!(await get('/sitemap.xml')).text.includes(oldPage))
 assert(!(await dedicated('/sitemap.xml')).text.includes(newPage))
 state.selaLive=true;state.noIndex=true
 assert.equal((await dedicated('/')).headers.get('x-robots-tag'),'noindex')
 assert(!(await dedicated('/sitemap.xml')).text.includes('<loc>'))
 assert(!sitemap(state).includes('<loc>'))
 state.noIndex=false;state.maintenance=true
 assert.equal((await dedicated('/',503)).headers.get('retry-after'),'3600')
 await get('/robots.txt')
 assert.equal(verification({GOOGLE_SITE_VERIFICATION:'<img src=x>'}),'')
 assert(verification({GOOGLE_SITE_VERIFICATION:'a1234',BING_SITE_VERIFICATION:'a1234'}).includes('msvalidate.01'))
 console.log('OK HTTP, canonical, SSR headings, sitemap, robots, desktop and mobile schema, admin switches, maintenance, verification, assets',paths)
}finally{server.close()}
