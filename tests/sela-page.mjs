import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import {selaPage,releaseInfo} from '../lib/sela.js'
const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const html=selaPage({},escape)
assert.match(html,/<\/h1>\s*<p class="tagline"><span lang="en">Your music\. Your lyrics\. Your vibe\.<\/span><span lang="id">Musikmu\. Lirikmu\. Suasanamu\.<\/span><\/p>\s*<p class="intro">/)
assert.equal(html.split('class="tagline"').length,2)
const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
assert.equal(new Set(ids).size,ids.length)
assert(!html.includes('count-note'))
assert(!html.includes('${'))
assert(html.includes('Unduh file EXE versi 1.0.2.'))
for(const [,id] of html.matchAll(/href="#([^"]+)"/g))assert(ids.includes(id),id)
for(const [,file] of html.matchAll(/(?:href|src)="(\/[^"]+)"/g))assert(fs.existsSync('public'+file.split('?')[0]),file)
assert.equal(html.split('href="https://trakteer.id/rafli_firdaus11"').length-1,2)
assert(html.includes('Dukung via Trakteer'))
assert(html.includes('Support on Trakteer'))
assert.equal((html.match(/src="\/sela-assets\/display-/g)||[]).length,3)
assert.equal((html.match(/<details>/g)||[]).length,13)
const legacy=selaPage({selaLabel:'Download versi Beta • Windows 11'},escape)
assert.equal(legacy,html)
const branded=selaPage({selaLabel:'Unduh & pasang'},escape)
assert.equal(branded.split('Unduh &amp; pasang').length-1,3)
const custom=selaPage({selaDownloads:false,selaStats:false,selaLabel:'" <script> ',selaTitle:'<h1>',selaNote:'<img>'},escape)
assert(!custom.includes('<script>')&&!custom.includes('<h1><h1>')&&!custom.includes('<img>'))
assert(custom.includes('data-enabled="false"'))
assert.equal((custom.match(/class="counter"[^>]+hidden/g)||[]).length,2)
const base='https://github.com/YTRafli457/SELA-Lyrics/releases/download/'
function release(tag,date,ext,n,overrides={}){
 const name='SELA.'+ext
 return {published_at:date,tag_name:tag,body:'<test>',assets:[{state:'uploaded',name,size:2100000,download_count:n,browser_download_url:base+tag+'/'+name}],...overrides}
}
async function query(rows,settings={},method='GET',error=false){
 let value,status=200,page=0
 const res={json(data){value=JSON.parse(JSON.stringify(data))},status(code){status=code;return this},end(){},setHeader(){}}
 global.fetch=async url=>{
  assert(url.startsWith('https://api.github.com/repos/YTRafli457/SELA-Lyrics/releases?'))
  assert(url.endsWith('&page='+(++page)))
  return {ok:!error,status:error?503:200,json:async()=>rows.slice((page-1)*100,page*100)}
 }
 await releaseInfo({method},res,settings)
 return {value,status,page}
}
const list=[release('v1','2025-05-01','exe',3),release('v2','2025-06-02','exe',4),release('v3','2025-06-03','msi',5),release('v4','2025-06-04','zip',60),release('v5','2025-06-05','exe',70,{draft:true}),release('v6','2025-06-06','exe',44,{prerelease:true})]
const {value}=await query(list)
assert.equal(value.count,12)
assert.equal(value.tag,'v2')
assert.equal(value.history.length,3)
assert.equal(value.history[0].tag,'v3')
assert.equal((await query(list,{selaDownloads:false})).value.exe,undefined)
assert.equal((await query(list,{selaStats:false})).value.count,undefined)
assert.equal((await query([])).value.count,0)
assert.equal((await query([],{},'POST')).status,405)
assert.equal((await query([],{},'GET',true)).status,503)
assert.equal((await query(Array(101).fill(list[0]))).value.count,303)
console.log('SELA markup, admin switches, API filters, pagination, counts and errors passed')

// Exercise actual client handlers with a small DOM substitute, without a browser or network.
const code=fs.readFileSync('public/sela-player.js','utf8')
function client(snapshot,enabled=true,stored='en',reduced=false,stable=''){
 const el=()=>({textContent:'',hidden:false,dataset:{},style:{setProperty(k,v){this[k]=v}},classList:{toggle(k,v){this[k]=v}},children:[],get childElementCount(){return this.children.length},setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},append(...items){this.children.push(...items)},replaceChildren(...items){this.children=items;this.textContent=items.map(x=>x.textContent).join('')}})
 const nodes=Object.fromEntries(ids.map(id=>[id,el()]))
 nodes.unduh.dataset={enabled:String(enabled),label:'',stable}
 nodes.cue.value='0'
 nodes.cue.focus=()=>{nodes.cue.focused=true}
 nodes.lineNo.previousElementSibling=el()
 const groups={'.counter':[el(),el()],'.download':[el(),el()],'.rail i':[el()],'.screens':[el()],'.screens b':[el(),el(),el()],'[data-mode]':[...html.matchAll(/data-mode="([^"]+)">([^<]+)/g)].map(([,mode,name])=>({...el(),dataset:{mode},textContent:name}))}
 for(const download of groups['.download']){
  download.message={hidden:true}
  download.closest=()=>({querySelector:()=>download.message})
 }
 const document={documentElement:{},querySelectorAll:s=>groups[s],querySelector:s=>groups[s][0],getElementById:id=>nodes[id],createElement:el,addEventListener(){}}
 let timer
 const window={SELA_SNAPSHOT:snapshot,matchMedia:()=>({matches:reduced})}
 const localStorage={getItem(){return stored},setItem(k,v){stored=v}}
 vm.runInNewContext(code,{document,window,localStorage,Intl,Date,setInterval(fn){timer=fn}})
 return {nodes,groups,document,timer,localStorage}
}
const {nodes,groups,document,timer,localStorage}=client(value)
assert.equal(groups['.download'][0].href,value.exe)
assert(groups['.counter'][1].textContent.includes('12 GitHub downloads'))
nodes.lang.onclick()
assert.equal(document.documentElement.lang,'id')
assert.equal(localStorage.getItem(),'id')
assert(groups['.counter'][0].textContent.includes('12 unduhan GitHub'))
nodes.normal.onclick()
assert(groups['.screens b'].every(el=>el.textContent==='Irama milik kita.'))
nodes.split.onclick()
assert.equal(groups['.screens b'][1].textContent,'milik')
assert.equal(groups['[data-mode]'].length,7)
for(const b of groups['[data-mode]']){
 b.onclick()
 assert.equal(b['aria-pressed'],'true')
 assert(nodes.words.children.length>0)
 for(let j=0;j<11;j++)timer()
}
nodes.toggle.onclick()
const previous=nodes.lineNo.textContent
for(let j=0;j<20;j++)timer()
assert.equal(nodes.lineNo.textContent,previous)
assert.equal(client(value,false).groups['.download'][1].href,undefined)
assert.equal(client({...value,exe:'https://example.org/SELA.exe'}).groups['.download'][0].href,undefined)
assert.equal(client(value,true,'id',true).nodes.toggle.dataset.paused,'true')
console.log('SELA client logic passed for 7 modes, pause, language, split, normal, reduced motion and links')

const r3Tag='v0.5.1-beta'
const exeName='SELA-Preview-0.5.1-r3-x64-Setup.exe'
const latest=release(r3Tag,'2026-12-26','exe',1,{body:'SELA 0.5.1 Beta R3\r\n\r\n### Installation'})
Object.assign(latest.assets[0],{name:exeName,browser_download_url:base+r3Tag+'/'+exeName,size:3204003})
latest.assets.push({...latest.assets[0],name:'SHA256SUMS.txt',download_count:9})
const current=(await query([latest,...list])).value
assert.equal(current.history[0].notes,'SELA 0.5.1 Beta R3')
assert.equal(current.count,13)
assert.equal(current.size,3204003)
assert.equal(current.exe,base+r3Tag+'/'+exeName)
for(const language of ['en','id']){
 const site=client(current,true,language)
 assert(site.groups['.download'].every(a=>a.href===current.exe))
 assert(site.nodes.version.textContent.includes(r3Tag))
}
assert(html.includes('SELA Lyrics otomatis mencari lirik di LRCLIB.'))
assert(html.includes('/blob/v1.0.2/SIGNING.md'))
console.log('Both download buttons, language variants, checksum exclusion and R3 release summary OK')

const beta=release('v0.5.3-beta','2026-12-26T15:30:00Z','exe',2)
const setup='SELA-Lyrics-0.5.3-Beta-x64-Setup.exe'
Object.assign(beta.assets[0],{name:setup,browser_download_url:base+beta.tag_name+'/'+setup,size:3299133})
const live=(await query([latest,beta])).value
assert.equal(live.count,3)
assert.equal(live.exe,base+'v0.5.3-beta/'+setup)
for(const lang of ['id','en'])assert(client(live,true,lang).groups['.download'].every(a=>a.href===live.exe))
console.log('0.5.3 Beta links and retained installer totals passed')

const official=release('v1.0.0','2026-12-27T08:43:00Z','exe',1000,{body:'Welcome to **SELA Lyrics**!\n\n### More'})
const stable='SELA-Lyrics-1.0.0-x64-Setup.exe'
const url=base+'v1.0.0/'+stable
Object.assign(official.assets[0],{name:stable,browser_download_url:url,size:3339517})
official.assets.push({state:'uploaded',name:'SHA256SUMS.txt',browser_download_url:base+'v1.0.0/SHA256SUMS.txt',download_count:111})
const ready=(await query([latest,beta,official])).value
assert.equal(ready.tag,'v1.0.0')
assert.equal(ready.count,1003)
assert.equal(ready.history[0].notes,'Welcome to SELA Lyrics!')
assert.equal((html.match(/href="#whats-new"/g)||[]).length,2)
assert.equal((html.match(/href="#pasang"/g)||[]).length,4)
assert(!html.includes(url))
assert(!custom.includes(url))
assert(!/SELA Preview|0\.5\.3 Beta|PREVIEW/.test(html))
for(const term of ['Lihat yang baru','Bantuan instalasi','belum ditandatangani secara digital','Terima kasih sudah mengunduh','Saat lirik kosong'])assert(html.includes(term))
for(const lang of ['id','en']){
 const {groups}=client(ready,true,lang)
 for(const a of groups['.download']){
  assert.equal(a.href,url)
  assert(a.message.hidden)
  a.onclick()
  assert(!a.message.hidden)
 }
 for(const counter of groups['.counter']){
  assert.equal(counter.children[1].textContent,lang==='id'?'1.003':'1,003')
  assert.equal(counter.textContent,lang==='id'?'1.003 unduhan GitHub':'1,003 GitHub downloads')
  assert(!counter.children.some(child=>child.href))
 }
}
const blocked=client(ready,false).groups['.download'][0]
blocked.onclick()
assert(blocked.message.hidden)
console.log('Official stable EXE, both welcome messages, installation and release links, real totals and disabled downloads passed')

const rev=release('v1.0.2','2026-12-30T19:00:00Z','exe',9)
const revFile='SELA-Lyrics-1.0.2-x64-Setup.exe'
const revURL=base+rev.tag_name+'/'+revFile
Object.assign(rev.assets[0],{name:revFile,browser_download_url:revURL})
const oldBuild=release('v1.0.0-r2','2026-12-27T12:00:00Z','exe',16,{body:'Internal revision R2'})
const revised=(await query([official,oldBuild,rev,beta])).value
assert(!/\br2\b/i.test(html+JSON.stringify(revised.history)))
assert(html.includes('1.0.2')&&!html.includes('100-r2'))
assert.equal(revised.count,1027)
assert.equal(revised.tag,'v1.0.2')
assert.equal(revised.exe,revURL)
assert.equal(html.split('href="'+revURL+'"').length,3)
assert(!custom.includes(revURL))
for(const lang of ['id','en']){
 for(const record of [revised,ready,{...ready,tag:'v1.0.1'},{...ready,tag:oldBuild.tag_name,history:[{tag:oldBuild.tag_name,notes:oldBuild.body}]}]){
  const {groups,nodes}=client(record,true,lang,false,revURL)
  assert(groups['.download'].every(a=>a.href===revURL))
  assert(nodes.version.textContent.includes('1.0.2'))
  assert(!nodes.version.textContent.includes('false'))
  assert(!nodes.history.children.some(x=>/\br2\b/i.test(x.textContent)))
 }
}
assert.equal((html.match(/name="sela-face"/g)||[]).length,5)
for(let i=0;i<5;i++){
 assert(html.includes('for="face-'+i+'"'))
 assert(ids.includes('face-note-'+i))
}
for(const t of ['22.00–04.59','10 pm to 5 am','Suasana logo','Logo mood','FITUR UNGGULAN','Vocal Echo','Smart Mix','Hanya visualizer','Pemutar & poster','Galau','Gembira','Teriak','Tidur','Hai','Pembaruan','1.0.2'])assert(html.includes(t),t)
console.log('Verified both 1.0.2 links with stale and current API results and all five expressions')
assert(!/presetGuide|presetHelp|Export a preset|Cara ekspor preset|Ekspor sekarang|Export current|Impor JSON|Import JSON|1\.1\.0|Ⅱ/.test(html))
assert.equal((html.match(/name="feature"/g)||[]).length,6)
for(const key of ['sync','type','theme','mix','audio','player']){
 assert(ids.includes('show-'+key)&&ids.includes('tour-'+key)&&ids.includes('title-'+key))
 assert(html.includes('for="show-'+key+'"'))
 const copy=html.split('id="tour-'+key+'"')[1].split('class="tourCopy">')[1].split('</div>')[0]
 for(const lang of ['en','id'])assert.equal(copy.split('lang="'+lang+'"').length-1,4)
}
const clock=client(ready,true,'id',true).nodes
assert.equal(clock.cueValue.textContent,'Tepat waktu')
for(let i=-20;i<=20;i++){
 clock.cue.value=String(i);clock.cue.oninput()
 assert.equal(clock['tour-sync'].style['--cue'],(50-2.1*i)+'%')
 assert.equal(clock.cue['aria-valuetext'],clock.cueValue.textContent)
 assert.equal(clock.cueReset.disabled,i===0)
 if(i)assert(clock.cueValue.textContent.endsWith(i>0?'lebih awal':'lebih lambat'))
}
clock.lang.onclick()
assert.equal(clock.cueValue.textContent,'2.0 s earlier')
clock.cueReset.onclick()
assert.equal(clock.cueValue.textContent,'On time')
assert(clock.cue.focused)
console.log('Feature tour, 41 positions, bilingual timing, no preset tutorial or unreleased features')
const oldNote={selaNote:'Download di Github jika file diatas eror.'}
assert(selaPage(oldNote,escape).includes('Jika unduhan gagal, coba lewat GitHub Releases.'))
assert(!selaPage({...oldNote,selaDownloads:false},escape).includes('Jika unduhan gagal'))
assert(selaPage({selaNote:'<catatan>'},escape).includes('&lt;catatan&gt;'))

// Store availability is independent of GitHub release updates. Check both placements.
const product='https://apps.microsoft.com/detail/9NPMQRCMTDKJ'
for(const published of [false,true]){
 const page=selaPage({},escape,published)
 const buttons=[...page.matchAll(/<div class="downloadOptions">(.+?)<\/div>/g)].map(m=>m[1])
 assert.equal(buttons.length,2)
 for(const pair of buttons){
  assert(pair.includes('lang="en">Get it from Microsoft Store</span>'))
  assert(pair.includes('lang="id">Dapatkan dari Microsoft Store</span>'))
  assert(pair.includes('href="'+revURL+'"'))
  if(published){
   assert(pair.startsWith('<a class="primary store" href="'+product+'"'))
   assert(pair.includes('class="secondary download"'))
   assert(!/disabled|Coming Soon|Segera Hadir/.test(pair))
  }else{
   assert(pair.startsWith('<a class="primary download"'))
   assert(pair.includes('<button class="store" type="button" disabled>'))
   assert(pair.includes('lang="en">Coming Soon</span><span lang="id">Segera Hadir</span>'))
   assert(!page.includes(product))
  }
 }
 assert.equal(page.includes('"installUrl":"'+product+'"'),published)
 const paused=selaPage({selaDownloads:false},escape,published)
 assert(!paused.includes(product)&&!paused.includes(revURL)&&!paused.includes('downloadOptions'))
}
const links=client(revised,true,'en',false,revURL)
for(const label of ['Download EXE · GitHub ↓','Unduh EXE · GitHub ↓']){
 assert(links.groups['.download'].every(a=>a.textContent===label&&a.href===revURL))
 links.nodes.lang.onclick()
}
console.log('Microsoft Store pending/live, primary action, bilingual EXE fallback and pause passed')

for(const lang of ['id','en']){
 const result=client({...value,storeInstalls:5},true,lang)
 for(const counter of result.groups['.counter'])assert.equal(counter.textContent,lang==='id'?'17 unduhan & instalasi':'17 downloads & installs')
}

for(const feature of ['SELA Capture','9:16','1:1','Tidal','Bloom','Scarlet','Encore','19 efek lirik','19 lyric effects','Android Alpha','Pemutar web','kunci sementara','2.89 MiB'])assert(html.includes(feature),feature)
assert(!html.includes('Android is a future idea'))
assert.equal((html.match(/href="#android"/g)||[]).length,2)
const apk=base+'android-v0.7.0-alpha/SELA-Lyrics-Player-0.7.0-Alpha.apk'
const eapk='https://github.com/Abhishek890/Eco-Youtube_Music/releases/download/vba0fa73/Youtube_music-ba0fa73.eapk'
for(const link of [apk,eapk]){
 assert.equal(html.split('href="'+link+'"').length,2)
 assert(!custom.includes(link))
}
assert(!html.includes('SELA-Lyrics-Android-0.7.0-Alpha.apk'))
assert(html.indexOf('href="'+apk+'"')<html.indexOf('href="'+eapk+'"'))
for(const label of ['Cara pasang di Android','How to install on Android','Ekstensi → Impor .eapk','Impor dan aktifkan YouTube Music','Cari → YouTube Music']){
 assert(html.indexOf(label)>html.indexOf('href="'+eapk+'"'),label)
}
assert(html.includes('5.04 MiB'))
const archived=release('v1.1.0','2026-12-31','exe',5,{prerelease:true})
archived.assets[0].name='SELA-Lyrics-1.1.0-x64-Setup.exe'
const corrected=(await query([archived,rev])).value
assert.equal(corrected.count,14)
assert.deepEqual(corrected.history.map(h=>h.tag),['v1.0.2'])
assert.equal(corrected.tag,'v1.0.2')
assert(!custom.includes('releases/download/'))
const mob=release('android-v0.7.0-alpha','2026-12-31','apk',12,{prerelease:true})
const combined=(await query([mob,rev])).value
assert.equal(combined.count,9)
assert.equal(combined.tag,'v1.0.2')
assert.equal(combined.history.length,1)
console.log('Verified Windows 1.0.2, web player and SELA Player and YouTube Music extension. Windows totals exclude test APKs.')

const entries=[
 {tag:'v1.0.2',date:'2026-12-31',notes:'Release A'},
 {tag:'v1.0.1',date:'2026-12-27',notes:'Release B'},
 {tag:'v1.0.0',date:'2026-12-27',notes:''},
 {tag:'v0.5.1-beta-r3',date:'2026-12-26',notes:'Filtered'}
]
const ui=client({history:entries},true,'id')
for(const language of ['id','en','id']){
 const blocks=ui.nodes.history.children
 assert.equal(blocks.length,3)
 blocks.forEach((block,index)=>{
  assert.equal(block.children.length,2)
  const [heading,note]=block.children
  assert(heading.textContent.startsWith(entries[index].tag+' · '))
  assert.equal(note.textContent,entries[index].notes||(language==='id'?'Belum ada catatan untuk rilis ini.':'No notes on this release.'))
 })
 ui.nodes.lang.onclick()
}
assert.equal(client({history:[]}).nodes.history.childElementCount,0)
console.log('SELA release headings stay paired with their own notes in both languages')
