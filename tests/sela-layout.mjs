import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright'
import {selaPage} from '../lib/sela.js'
import {windows,android,version,bytes,youtubeMusic} from '../lib/sela-release.js'

mkdirSync('screens',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage({reducedMotion:'reduce'})
 const errors=[]
 page.setDefaultTimeout(9000)
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>{
  const {origin,pathname}=new URL(r.request().url())
  if(origin!=='https://rafli.test')return r.abort()
  if(pathname==='/')return r.fulfill({contentType:'text/html; charset=utf-8',body:selaPage({},String,undefined,true)})
  if(pathname==='/sela/releases')return r.fulfill({json:{public:true,tag:'v1.1.0',exe:windows.replaceAll(version,'1.1.0'),count:23,history:[]}})
  if(!/^\/(sela-assets\/)?[\w.-]+$/.test(pathname))return r.abort()
  return r.fulfill({path:resolve('public',pathname.slice(1))})
 })
 await page.goto('https://rafli.test/')
 await page.evaluate(()=>document.fonts.ready)
 for(const [width,height] of [[1440,900],[768,1024],[390,844],[320,660]]){
  await page.setViewportSize({width,height})
  for(const lang of ['en','id']){
   if(await page.getAttribute('html','lang')!==lang)await page.click('#lang')
   assert.equal(await page.getAttribute('html','lang'),lang)
   for(const selector of ['nav .studio','footer a[href="https://rafli.studio/"]']){
    const link=page.locator(selector)
    assert.equal(await link.getAttribute('href'),'https://rafli.studio/')
    assert(await link.isVisible())
    const box=await link.boundingBox()
    assert(box.x>=0&&box.x+box.width<=width+1)
   }
   assert((await page.textContent('#count')).includes('23'))
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width+' '+lang)
   assert.deepEqual(await page.locator('a.download').evaluateAll(a=>a.map(e=>e.href)),[windows,windows])
   assert.deepEqual(await page.locator('.androidFiles a').evaluateAll(a=>a.map(e=>e.href)),[android('Player'),youtubeMusic])
   const files=await page.locator('.androidFiles').boundingBox()
   const guide=await page.locator('#android-install').boundingBox()
   assert(guide&&guide.y>=files.y+files.height)
   assert.equal(await page.locator('.androidGuide li:visible').count(),3)
   assert.equal(await page.locator('.androidGuide h3').innerText(),lang==='id'?'Cara pasang di Android':'How to install on Android')
   assert((await page.textContent('#version')).includes((bytes/1048576).toFixed(2)))
   for(const link of await page.locator('.downloadOptions a,.androidFiles a,.quickLinks a').all()){
    const box=await link.boundingBox()
    assert(box&&box.width>0&&box.x>=0&&box.x+box.width<=width+1,await link.innerText())
   }
   if(lang==='id'&&[390,1440].includes(width)){
    await page.evaluate(()=>window.scrollTo(0,0))
    await page.screenshot({path:'screens/intro-'+width+'.png'})
    for(const anchor of ['android','android-install']){
     const section=page.locator('#'+anchor)
     await section.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}))
     const nav=await page.locator('nav').boundingBox()
     assert((await section.boundingBox()).y>=nav.y+nav.height,anchor+' covered by header')
     await page.screenshot({path:'screens/'+anchor+'-'+width+'.png'})
    }
    await page.locator('#whats-new').screenshot({path:'screens/new-'+width+'.png'})
   }
  }
 }
 assert.deepEqual(errors,[])
 console.log('Bilingual desktop and mobile downloads verified with a stale release feed.')
}finally{await browser.close()}
