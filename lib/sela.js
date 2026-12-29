import {featureTour} from './sela-features.js'
import {moodPreview} from './sela-moods.js'
import {github,selaHead} from './seo.js'
const support='https://trakteer.id/rafli_firdaus11'
const icon='<svg class="logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h4l3-9 5 18 3-9h5" stroke-width="2.8"/></svg>'
const tr=(en,id)=>`<span lang="en">${en}</span><span lang="id">${id}</span>`
const stable=github+'/releases/download/v1.0.1/SELA-Lyrics-1.0.1-x64-Setup.exe'
// The old CMS default predates the stable installer. Preserve custom button text.
const downloadLabel=d=>d.selaLabel==='Download versi Beta • Windows 11'?'':d.selaLabel||''
const note=(d,e)=>{
 if(!d.selaNote)return ''
 const old=d.selaNote==='Download di Github jika file diatas eror.'
 if(old&&d.selaDownloads===false)return ''
 return '<p class="admin">'+(old?tr('If the download fails, try GitHub Releases.','Jika unduhan gagal, coba lewat GitHub Releases.'):e(d.selaNote))+'</p>'
}
// Enable only after confirming public installation for this product on Microsoft Store.
const storePublished=true
const storeUrl='https://apps.microsoft.com/detail/9NPMQRCMTDKJ'
const storeMark='<svg width="20" height="20" viewBox="0 0 21 21" fill="currentColor" aria-hidden="true"><path d="M0 0h10v10H0zM11 0h10v10H11zM0 11h10v10H0zM11 11h10v10H11z"/></svg>'
function action(d,e,published){
 if(d.selaDownloads===false)return '<a class="primary download" aria-disabled="true">'+tr('Downloads paused','Unduhan dijeda')+'</a>'
 const exe='<a class="'+(published?'secondary':'primary')+' download" href="'+stable+'">'+(downloadLabel(d)?e(downloadLabel(d)):tr('Download EXE · GitHub','Unduh EXE · GitHub'))+' ↓</a>'
 const label=tr('Get it from Microsoft Store','Dapatkan dari Microsoft Store')
 const store=published
  ? `<a class="primary store" href="${storeUrl}" target="_blank" rel="noopener noreferrer">${storeMark}<span>${label}<small style="color:#462464;font-weight:700">${tr('Recommended','Direkomendasikan')}</small></span></a>`
  : `<button class="store" type="button" disabled>${storeMark}<span>${label}<small>${tr('Coming Soon','Segera Hadir')}</small></span></button>`
 return `<div class="downloadOptions">${published?store+exe:exe+store}</div>`
}

const guidance=(d,hero=false)=>`<div class="downloadInfo">
<div class="quickLinks">
<a href="#whats-new">${icon}${tr('What’s new','Lihat yang baru')}</a>
<a href="#pasang"><svg class="logo" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 2.8c-.8.3-1 .8-1 1.6m0 3v.2"/></svg>${tr('Installation help','Bantuan instalasi')}</a>
</div>
<div class="counter" ${hero?'id="count" role="status"':''} ${d.selaStats===false?'hidden':''}></div>
<p class="signature">${tr('The GitHub EXE isn’t digitally signed yet.','File EXE dari GitHub belum ditandatangani secara digital.')} <a href="${github}/blob/v1.0.1/SIGNING.md" target="_blank" rel="noopener noreferrer">${tr('Check SHA-256','Cek SHA-256')} ↗</a></p>
<p class="thanks" role="status" hidden><strong>${tr('Welcome to SELA Lyrics!','Selamat datang di SELA Lyrics!')}</strong>
${tr('Thanks for downloading. Once it’s installed, play your favorite song and press F11 for fullscreen.','Terima kasih sudah mengunduh. Setelah terpasang, putar lagu favoritmu dan tekan F11 untuk layar penuh.')}
<a href="#pasang">${tr('See installation steps','Lihat cara memasang')} ›</a></p></div>`
const faq=[
 ['What is SELA Lyrics?','Apa itu SELA Lyrics?','A free Windows app by Rafli Studio that shows lyrics in time with your music. Between lines, the screen can show just the background or a ♪ symbol.','Aplikasi Windows gratis dari Rafli Studio yang menampilkan lirik mengikuti musik. Saat lirik kosong, kamu bisa memilih latar saja atau simbol ♪.'],
 ['Is it free?','Apakah SELA Lyrics gratis?','Yes. No subscription or ads from SELA Lyrics. Supporting Rafli Studio is optional.','Gratis, tanpa langganan atau iklan internal. Dukungan untuk Rafli Studio bersifat sukarela.'],
 ['Do I need Spotify Premium?','Harus pakai Spotify Premium?','No. SELA Lyrics reads the Windows media session when your player shares one. Each player sets its own playback terms.','Tidak. SELA Lyrics membaca sesi media Windows yang dibagikan pemutar. Ketentuan pemutaran mengikuti layanan masing-masing.'],
 ['Where does music play?','Musik diputar di mana?','Your streaming app keeps playing. You can also open a local audio file in SELA Lyrics.','Musik tetap diputar di aplikasi asal. File audio lokal juga bisa dibuka di SELA Lyrics.'],
 ['How do I adjust visuals in fullscreen?','Bagaimana cara mengatur tampilan saat layar penuh?','Move the mouse to reveal controls, even after Spotify starts. Press Q and choose Effects & motion or Smart Mix. Switch sections at the top of the panel while you watch the lyrics. F11 toggles fullscreen.','Gerakkan mouse untuk menampilkan kontrol, termasuk setelah Spotify mulai memutar lagu. Tekan Q, lalu pilih Efek & gerak atau Smart Mix. Ganti kategori di atas panel sambil melihat lirik. Tekan F11 untuk beralih layar penuh.'],
 ['Can I import a visualizer?','Bisa impor template sendiri?','SELA supports its own .sela templates and compatible .viz files. A conversion report highlights effects that may look different.','SELA mendukung template .sela dan file .viz yang kompatibel. Laporan konversi menunjukkan efek yang tampilannya mungkin berbeda.'],
 ['What does Windows audio analysis hear?','Suara apa yang dianalisis?','Optional Windows audio analysis follows the default output, so other apps can affect the visuals. SELA Lyrics processes it in memory without saving or uploading recordings.','Analisis audio Windows bersifat opsional dan mengikuti keluaran suara utama. Suara aplikasi lain bisa memengaruhi visual. SELA Lyrics memproses audio di memori tanpa menyimpan atau mengunggah rekaman.'],
 ['Why are lyrics missing?','Mengapa lirik tidak muncul?','SELA Lyrics searches LRCLIB automatically. Check the title and artist if no match appears, or open a timed .lrc file. Your file takes priority.','SELA Lyrics otomatis mencari lirik di LRCLIB. Jika lirik belum muncul, periksa judul dan artis atau buka file .lrc. SELA Lyrics mengutamakan file yang kamu pilih.'],
 ['What leaves my device?','Data apa yang dikirim?','Automatic search sends the title, artist and available album and duration to LRCLIB. Open local audio and its .lrc together to use your lyrics from the start. Your audio stays on your device.','Pencarian otomatis mengirim judul, artis, serta album dan durasi yang tersedia ke LRCLIB. Buka audio lokal dan .lrc bersamaan untuk memakai lirik sendiri sejak awal. Audio tetap di perangkat.'],
 ['Can I use a TV?','Bisa dipakai di TV?','Connect your TV, choose Extend in Windows, then select the TV under Settings → Displays. Multiple displays have been tested in simulation only.','Hubungkan TV, pilih Extend di Windows, lalu centang TV di Pengaturan → Layar. Pengujian beberapa layar sejauh ini memakai simulasi.'],
 ['Who plays the ads?','Dari mana asal iklan?','Your music service may play ads. SELA Lyrics never skips or mutes them.','Layanan musik dapat memutar iklan. SELA Lyrics tidak melewati atau membisukan iklan tersebut.'],
 ['Is the code open?','Apakah kodenya terbuka?','Yes. Source code and license are available on GitHub under GPL-3.0-only.','Ya, kode sumber tersedia di GitHub dengan lisensi GPL-3.0-only.'],
 ['Is there an Android app?','Sudah ada versi Android?','Windows is the current focus. Android is a future idea.','Saat ini fokusnya Windows. Android masih dalam rencana jangka panjang.']
]
export const selaPage=(d,e,published=storePublished)=>`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${selaHead(d,published?storeUrl:undefined)}
<link rel="stylesheet" href="/sela-assets/page.css?v=101-store"></head>
<body>
<nav><div class="wrap">
<a aria-label="SELA Lyrics" class="brand" href="#top">${icon}sela</a><a href="/" class="studio">Rafli Studio ↗</a>
<a class="featureNav" href="#features">${tr('Features','Fitur')}</a><a href="#gallery">${tr('Gallery','Galeri')}</a><a href="#faq">FAQ</a>
<button id="lang" aria-label="English / Indonesia">ID</button><a href="#download" class="navcta">${tr('Download','Unduh')} ↓</a></div></nav>
<main class="wrap" id="top"><header aria-labelledby="sela-heading">
<div><div class="eyebrow"><i></i> ${tr('OFFICIAL RELEASE','RILIS RESMI')}　/　WINDOWS X64</div>
<h1 id="sela-heading">${d.selaTitle?e(d.selaTitle):'SELA Lyrics <br><em>1.0.1</em>'}</h1>
<p class="tagline">${tr('Your music. Your lyrics. Your vibe.','Musikmu. Lirikmu. Suasanamu.')}</p>
<p class="intro">${d.selaIntro?e(d.selaIntro):tr('See lyrics in sync with Spotify or local music on Windows. Choose a look for each song or spread the words across multiple screens.','Ikuti lirik lagu dari Spotify atau file lokal di Windows. Pilih tampilan untuk tiap lagu atau bentangkan lirik ke beberapa layar.')}</p>
<div id="unduh" data-enabled="${d.selaDownloads!==false}" data-stable="${d.selaDownloads===false?'':stable}" data-label="${e(downloadLabel(d))}">
<div class="row">${action(d,e,published)}
<a class="coffee" href="${support}" target="_blank" rel="noopener noreferrer"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 21 3 12C-2 6 6-1 12 6c6-7 14 0 9 6Z"/></svg>${tr("Support on Trakteer","Dukung via Trakteer")} ↗</a></div>
${guidance(d,true)}</div></div>
<div id="demo"><div id="scene" data-style="kinetic">
<div class="orb"></div><div class="orb second"></div><div class="glints"></div><div class="rings"></div>
<div class="stagehead"><b aria-label="SELA Lyrics">${icon}sela</b><small id="styleName">Kinetic</small></div>
<div id="words"></div><div class="stagefoot"><button type="button" id="toggle" aria-label="Pause demo"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path class="demoPlay" d="M6 3.6v16.8L21 12Z"/><path class="demoPause" d="M5 4h5v16H5zm9 0h5v16h-5z"/></svg></button><div class="rail"><i></i></div><small id="lineNo">01 / 05</small></div></div>
<div id="modes">${['Kinetic','Dream','Karaoke','Brat','DJ','Pulse','Random'].map(k=>`<button data-mode="${k.toLowerCase()}">${k}</button>`).join('')}</div>
<div class="caption">${tr('Interactive simulation · original text · no audio','Simulasi interaktif · teks orisinal · tanpa audio')}</div></div></header>
${featureTour(tr,icon)}
<section id="whats-new">
<div class="eyebrow"><i></i>SELA LYRICS　/　1.0.1</div>
<div class="newMix">
<div class="releaseCopy">
<h2>${tr('A logo with <em>a little personality.</em>','Logo kecil, <em>banyak ekspresi.</em>')}</h2>
<p class="releaseIntro">${tr('A wave when you open the app, a tear for a ballad or a silent cheer for a big chorus. Try all five expressions here.','Saat kamu membuka aplikasi, logo SELA melambai. Saat balada diputar, ia bisa meneteskan air mata. Pilih salah satu dari lima ekspresi untuk melihat gerakannya.')}</p>
<p id="preset">${tr('<strong>Also in 1.0.1</strong> · Windows now lets you choose where to save a mix preset. SELA confirms when your file is ready.','<strong>Pembaruan lain di 1.0.1</strong> · Kamu sekarang bisa memilih folder penyimpanan preset mix di Windows. SELA memberi tahu saat file berhasil disimpan.')}</p>
<a class="releaseLink" href="${github}/releases/tag/v1.0.1">${tr('Full release notes','Catatan rilis lengkap')} ↗</a>
</div>
<div class="faceGuide"><h3 id="mood-title">${tr('Try the corner logo','Coba ekspresi logo di pojok')}</h3>
${moodPreview(tr)}
<p>${tr('Auto uses the genre, title and available audio energy. If the player shares little information, you might just see a wave, wink or glance.','Mode otomatis memperkirakan suasana dari genre, judul, dan energi audio yang tersedia. Kalau informasi lagunya terbatas, logo bisa saja hanya melambai, berkedip, atau melirik.')}</p>
<p>${tr('Pick one yourself in <strong>Settings → General → Logo mood</strong>. The logo occasionally naps from 10 pm to 5 am, local time.','Atur sendiri di <strong>Pengaturan → Umum → Suasana logo</strong>. Logo sesekali tidur pukul 22.00–04.59 mengikuti jam PC.')}</p></div>
</div>
</section>
<section id="gallery"><div class="eyebrow">02　/　${tr('APP GALLERY','GALERI APLIKASI')}</div>
<h2>${tr('Inside <em>SELA Lyrics.</em>','Lihat <em>gayanya.</em>')}</h2>
<p>${tr('SELA Lyrics running in Edge tests on Windows with original demo lyrics.','Tampilan SELA Lyrics saat diuji di Edge pada Windows dengan lirik demo orisinal.')}</p>
<div class="gallery">${[['album','Aura'],['editorial','Video 3 · Editorial'],['brat','Brat'],['studio','Studio']].map(([file,title])=>`<figure><img loading="lazy" decoding="async" width="${file==='studio'?1130:1280}" height="${file==='studio'?780:720}" src="/sela-assets/${file}.webp?v=100" alt="SELA Lyrics · ${title}"><figcaption>${title}</figcaption></figure>`).join('')}</div></section>
<section id="displays"><div class="eyebrow">03　/　${tr('MULTIPLE DISPLAYS','BEBERAPA LAYAR')}</div>
<h2>${tr('One song. <em>Three screens.</em>','Satu lagu. <em>Tiga layar.</em>')}</h2>
<div class="screens"><b>Your</b><b>own</b><b>rhythm.</b></div>
<div class="row"><button id="split" aria-pressed="true">Split</button><button id="normal" aria-pressed="false">Normal</button><small>${tr('Layout simulation','Simulasi tata letak')}</small></div>
<p id="layoutInfo"></p>
<div class="highlights">
<div><h3>${tr('Mirror or split','Salin atau bagi lirik')}</h3><p>${tr('Repeat the full line on a TV or share the words across monitors, as in the demo above. Sequential mode gives each screen a different line.','Tampilkan lirik yang sama di TV atau bagi kata ke beberapa monitor seperti simulasi di atas. Mode Berurutan menampilkan baris berbeda di tiap layar.')}</p></div>
<div><h3>${tr('A wider canvas','Bentangkan tampilan')}</h3><p>${tr('Stretch one scene across displays placed side by side or stacked vertically. Adjust the gap to account for the screen frames.','Rentangkan satu tampilan di beberapa layar yang berjajar atau bertumpuk. Sesuaikan jarak gambar dengan tebal bingkai monitor.')}</p></div>
<div><h3>${tr('Fine-tune each screen','Atur tiap layar')}</h3><p>${tr('Give each screen its own theme, font and effect. If one display lags, adjust its timing by up to two seconds in either direction.','Pilih tema, font, dan efek untuk tiap layar. Jika satu layar tertinggal, sesuaikan waktunya hingga dua detik lebih awal atau lebih lambat.')}</p></div>
</div><p>${tr('Use SELA Lyrics on your own desktop, in a multi-monitor setup, on a TV, in a video, at a café or on a campus stage. Choose Extend in your Windows display settings. Public shows, cafés and shared videos may require separate music and lyric rights.','Untuk mendengarkan sendiri di desktop, banyak monitor, TV di kafe, produksi video, atau panggung kampus. Pilih Extend di pengaturan layar Windows. Acara, kafe, dan video publik dapat memerlukan izin musik dan lirik tersendiri.')}</p>
<details class="proof"><summary>${tr('See the three-window test','Lihat hasil uji tiga jendela')}</summary>
<div>${['Kota','menyalakan','lampu'].map((word,i)=>`<img loading="lazy" decoding="async" src="/sela-assets/display-${i}.webp?v=100" width="900" height="560" alt="${i+1} · ${word}">`).join('')}</div>
<p>${tr('Original demo text split across three Edge windows during a Windows test.','Teks demo orisinal yang dibagi ke tiga jendela Edge saat pengujian Windows.')}</p></details></section>
<section id="download"><div class="eyebrow">04　/　${tr('DOWNLOAD','UNDUH')}</div><h2>${tr('Get <em>SELA Lyrics.</em>','Unduh <em>SELA Lyrics.</em>')}</h2>
<p id="version">1.0.1 · Windows x64</p><div class="row">${action(d,e,published)}<a hidden id="msi">MSI ↗</a><a href="${github}/releases" ${d.selaDownloads===false?'hidden':''} id="releases">GitHub Releases ↗</a></div>
${guidance(d)}
${note(d,e)}
<div class="install" id="pasang"><div><h3>${published?tr('Install the GitHub EXE','Cara memasang EXE dari GitHub'):tr('Install on Windows','Cara memasang')}</h3>
<p>${tr('Start with Windows 11 x64 and Edge WebView2. Windows 10 22H2 x64 is still a test target.','Gunakan Windows 11 x64 dengan Edge WebView2. Windows 10 22H2 x64 masih menjadi target pengujian.')}</p>
<ol>
<li>${tr('Close SELA Lyrics. If you have 1.0.0, you can install 1.0.1 without removing your app data.','Tutup SELA Lyrics. Jika sudah memakai 1.0.0, kamu bisa memasang 1.0.1 tanpa menghapus data aplikasi.')}</li>
<li>${tr('Download the 1.0.1 installer. The installer is unsigned and Windows may show a warning. Keep Windows protection on.','Unduh file EXE versi 1.0.1. Installer belum ditandatangani secara digital sehingga Windows bisa menampilkan peringatan. Biarkan proteksi Windows aktif.')} <a class="releaseLink" href="${github}/blob/v1.0.1/SIGNING.md">${tr('Verify SHA-256','Periksa SHA-256')} ↗</a></li>
<li>${tr('If the SHA-256 matches, run the installer. Open SELA Lyrics from Start and check Settings → Updates for 1.0.1.','Jika SHA-256 cocok, jalankan installer. Buka SELA Lyrics lewat Start. Cek tulisan 1.0.1 di Pengaturan → Pembaruan.')}</li>
<li>${tr('Open Settings → General to choose your language, startup sound and what appears between lyrics.','Untuk mengganti bahasa, buka Settings → General → Language → Indonesia. Suara pembuka dan tampilan saat lirik kosong juga ada di sini.')}</li></ol></div>
<div><h3>${tr('Version history','Riwayat versi')}</h3><p><a href="${github}/releases/tag/v1.0.1">${tr('Read the release notes','Baca catatan rilis')} ↗</a></p><div id="history"></div></div></div></section>
<section id="faq"><div class="eyebrow">05　/　FAQ</div><h2>${tr('Good to <em>know.</em>','Sebelum <em>mencoba.</em>')}</h2>
${faq.map(([a,b,c,f])=>`<details><summary>${tr(a,b)}</summary><p>${tr(c,f)}</p></details>`).join('')}</section>
<section class="end"><div><h3>Open source · GPL-3.0</h3><p>${tr('Explore the source, contribute a change or tell us what you’d like to see.','Pelajari kode, kirim kontribusi, atau usulkan fitur yang kamu inginkan.')}</p><div class="row"><a href="${github}">GitHub ↗</a><a href="${github}/blob/main/LICENSE">GPL ↗</a><a href="${github}/issues/new">${tr('Issues & ideas','Bug & ide')} ↗</a></div></div>
<div><h3>Support SELA Lyrics</h3><p>${tr('Help Rafli Studio keep SELA Lyrics free. Support is always optional.','Bantu Rafli Studio menjaga SELA Lyrics tetap gratis. Dukungan sepenuhnya sukarela.')}</p><a class="support" href="${support}" target="_blank" rel="noopener noreferrer">Trakteer ↗</a></div></section>
<footer><a href="#top" aria-label="SELA Lyrics" class="brand">${icon}sela</a><a href="https://sela-lyrics-rafli.vercel.app/">${tr("Web player","Pemutar web")} ↗</a><a href="/">Rafli Studio ↗</a></footer></main><script defer src="/sela-player.js?v=101-stats"></script></body></html>`
// Only the aggregate leaves the server. Never treat missing analytics as zero.
let storeCache
async function storeInstalls(){
 const {MS_TENANT_ID:tenant,MS_CLIENT_ID:client_id,MS_CLIENT_SECRET:client_secret}=process.env
 if(!tenant||!client_id||!client_secret||!/^[a-z0-9.-]+$/i.test(tenant))return null
 if(storeCache?.expires>Date.now())return storeCache.value
 const resource='https://manage.devcenter.microsoft.com'
 const signal=AbortSignal.timeout(4000)
 try{
  const auth=await fetch('https://login.microsoftonline.com/'+tenant+'/oauth2/token',{
   method:'POST',redirect:'error',signal,
   body:new URLSearchParams({client_id,client_secret,resource,grant_type:'client_credentials'})
  })
  if(!auth.ok)throw Error()
  const token=(await auth.json()).access_token
  if(!token)throw Error()
  const applicationId='9NPMQRCMTDKJ'
  const params=new URLSearchParams({applicationId,startDate:'2026-12-01',endDate:new Date().toISOString().slice(0,10),groupby:'date',aggregationLevel:'month'})
  const report=await fetch(resource+'/v1.0/my/analytics/installs?'+params,{
   headers:{Authorization:'Bearer '+token},redirect:'error',signal
  })
  if(!report.ok)throw Error()
  const data=await report.json(),rows=data.Value??data.value
  if(!Array.isArray(rows)||!rows.length||data.NextLink||data.nextLink||data['@odata.nextLink']||(data.TotalCount??data.totalCount)>rows.length)throw Error()
  let value=0
  for(const row of rows){
   const n=row.successfulInstallCount
   if(row.applicationId?.toUpperCase()!==applicationId||!Number.isSafeInteger(n)||n<0)throw Error()
   value+=n
  }
  if(!Number.isSafeInteger(value))throw Error()
  storeCache={value,expires:Date.now()+3600000}
  return value
 }catch{
  storeCache={value:null,expires:Date.now()+60000}
  return null
 }
}
export async function releaseInfo(req,res,d){
 if(req.method!=='GET')return res.status(405).end()

 res.setHeader('X-Robots-Tag','noindex')
 res.setHeader('Cache-Control','public, s-maxage=60, stale-while-revalidate=120')
 const repo=github.slice('https://github.com/'.length)
 if(!repo)return res.json({exe:null})
 if(!/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+$/.test(repo))return res.status(500).json({error:'repository'})
 try{
 let count=0,latest=null,history=[]
 for(let page=1;page<=20;page++){
 const r=await fetch('https://api.github.com/repos/'+repo+'/releases?per_page=100&page='+page,{headers:{Accept:'application/vnd.github+json','User-Agent':'SELA-site'},signal:AbortSignal.timeout(7000)})
 if(r.status===404)return res.json({public:false,exe:null})
 if(!r.ok)throw Error()
 const rows=await r.json()
 for(const release of rows){
 if(release.draft||release.prerelease)continue
 const files=release.assets.filter(a=>a.state==='uploaded'&&/\.(exe|msi)$/i.test(a.name)&&a.browser_download_url.startsWith(github+'/releases/download/')&&/^[\w.-]+\/[\w.%+-]+\.(?:exe|msi)$/i.test(a.browser_download_url.slice((github+'/releases/download/').length)))
 count+=files.reduce((n,f)=>n+f.download_count,0)
 const file=ext=>files.find(a=>a.name.toLowerCase().endsWith(ext))?.browser_download_url
 if(files.length&&!/-r\d+$/i.test(release.tag_name))history.push({tag:release.tag_name,date:release.published_at,notes:(release.body||'').split(/\r?\n\s*\r?\n/,1)[0].replaceAll('**','').slice(0,400)})
 if(file('.exe')&&(!latest||latest.date<release.published_at))latest={size:files.find(f=>f.name.toLowerCase().endsWith('.exe')).size,exe:file('.exe'),msi:file('.msi'),tag:release.tag_name,date:release.published_at}
 }
 if(rows.length<100){
 const installs=d.selaStats===false?null:await storeInstalls()
 return res.json({public:true,history:history.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,10),...(d.selaDownloads===false?{}:latest),count:d.selaStats===false?undefined:count,...(installs===null?{}:{storeInstalls:installs})})
 }
 }
 throw Error()
 }catch{res.setHeader('Cache-Control','no-store');return res.status(503).json({error:'unavailable'})}
}
