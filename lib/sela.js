const github='https://github.com/YTRafli457/sela-desktop'
const support='https://trakteer.id/rafli_firdaus11'
const root='https://raflistudio.vercel.app/sela'
const icon='<svg class="logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h4l3-9 5 18 3-9h5" stroke-width="2.8"/></svg>'
const tr=(en,id)=>`<span lang="en">${en}</span><span lang="id">${id}</span>`
const faq=[
 ['What is SELA?','Apa itu SELA?','A Windows companion that turns timed lyrics into full-screen typography.','Aplikasi pendamping Windows yang mengubah lirik bertanda waktu menjadi visual layar penuh.'],
 ['Is it free?','Apakah SELA gratis?','Yes. No subscription or ads from SELA. Supporting Rafli Studio is optional.','Gratis, tanpa langganan atau iklan internal. Dukungan untuk Rafli Studio bersifat sukarela.'],
 ['Do I need Spotify Premium?','Harus pakai Spotify Premium?','No. SELA reads the Windows media session when your player shares one. Each player sets its own playback terms.','Tidak. SELA membaca sesi media Windows yang dibagikan pemutar. Ketentuan pemutaran mengikuti layanan masing-masing.'],
 ['Where does music play?','Musik diputar di mana?','Your streaming app keeps playing. You can also open a local audio file in SELA.','Musik tetap diputar di aplikasi asal. File audio lokal juga bisa dibuka di SELA.'],
 ['Why are lyrics missing?','Mengapa lirik tidak muncul?','SELA searches LRCLIB automatically. Check the title and artist if no match appears, or open a timed .lrc file. Your file takes priority.','SELA otomatis mencari lirik di LRCLIB. Jika lirik belum muncul, periksa judul dan artis atau buka file .lrc. SELA mengutamakan file yang kamu pilih.'],
 ['What leaves my device?','Data apa yang dikirim?','Automatic search sends the title, artist and available album and duration to LRCLIB. Open local audio and its .lrc together to use your lyrics from the start. Your audio stays on your device.','Pencarian otomatis mengirim judul, artis, serta album dan durasi yang tersedia ke LRCLIB. Buka audio lokal dan .lrc bersamaan untuk memakai lirik sendiri sejak awal. Audio tetap di perangkat.'],
 ['Can I use a TV?','Bisa dipakai di TV?','Connect your TV, choose Extend in Windows, then select the TV under Settings → Displays. Multiple displays have been tested in simulation only.','Hubungkan TV, pilih Extend di Windows, lalu centang TV di Pengaturan → Layar. Pengujian beberapa layar sejauh ini memakai simulasi.'],
 ['Who plays the ads?','Dari mana asal iklan?','Your music service may play ads. SELA never skips or mutes them.','Layanan musik dapat memutar iklan. SELA tidak melewati atau membisukan iklan tersebut.'],
 ['Is the code open?','Apakah kodenya terbuka?','Yes. Source code and license are available on GitHub under GPL-3.0-only.','Ya, kode sumber tersedia di GitHub dengan lisensi GPL-3.0-only.'],
 ['Is there an Android app?','Sudah ada versi Android?','Windows is the current focus. Android is a future idea.','Saat ini fokusnya Windows. Android masih dalam rencana jangka panjang.']
]
export const selaPage=(d,e)=>`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SELA — Immersive Music &amp; Lyrics Visualizer · Rafli Studio</title>
<meta name="description" content="Feel every lyric. Try SELA, a free open-source Windows lyric visualizer by Rafli Studio. Explore animated typography and download the public installer.">
<link rel="canonical" href="${root}"><link rel="icon" href="/sela-assets/mark.svg"><meta property="og:url" content="${root}"><meta property="og:type" content="website">
<meta property="og:title" content="SELA — Feel every lyric"><meta property="og:description" content="Your music. Your lyrics. Your vibe. A visualizer for Windows by Rafli Studio.">
<meta property="og:image" content="https://raflistudio.vercel.app/sela-assets/album.webp"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/sela-assets/page.css"></head>
<body itemscope itemtype="https://schema.org/SoftwareApplication">
<meta itemprop="name" content="SELA"><meta itemprop="operatingSystem" content="Windows"><meta itemprop="applicationCategory" content="MultimediaApplication">
<nav><div class="wrap">
<a class="brand" href="#top">${icon}sela</a><a href="/" class="studio">Rafli Studio ↗</a>
<a href="#features">${tr('Features','Fitur')}</a><a href="#gallery">${tr('Gallery','Galeri')}</a><a href="#faq">FAQ</a>
<button id="lang" aria-label="English / Indonesia">ID</button><a href="#download" class="navcta">${tr('Download','Unduh')} ↓</a></div></nav>
<main class="wrap" id="top"><header>
<div><div class="eyebrow"><i></i> WINDOWS X64　/　OPEN SOURCE</div>
<h1>${d.selaTitle?e(d.selaTitle):tr("Don't just hear it.<br><em>Feel every lyric.</em>","Dengar lagunya.<br><em>Rasakan liriknya.</em>")}</h1>
<p class="tagline">${tr('Your music. Your lyrics. Your vibe.','Musikmu. Lirikmu. Suasanamu.')}</p>
<p class="intro">${d.selaIntro?e(d.selaIntro):tr('Bring the words of your favorite songs to life, right on your Windows desktop.','Hidupkan setiap kata dari lagu favoritmu di layar Windows.')}</p>
<div id="unduh" data-enabled="${d.selaDownloads!==false}" data-label="${e(d.selaLabel||'')}">
<div class="row"><a class="primary download" aria-disabled="true">${tr('Checking releases…','Memeriksa rilis…')}</a><a href="#features">${tr('Explore features','Jelajahi fitur')} ↘</a></div>
<div class="countRow"><div class="counter" id="count" role="status" ${d.selaStats===false?'hidden':''}></div>
<a class="coffee" href="${support}" target="_blank" rel="noopener noreferrer"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 21 3 12C-2 6 6-1 12 6c6-7 14 0 9 6Z"/></svg>${tr("Support on Trakteer","Dukung via Trakteer")} ↗</a></div></div></div>
<div id="demo"><div id="scene" data-style="kinetic">
<div class="orb"></div><div class="orb second"></div><div class="glints"></div><div class="rings"></div>
<div class="stagehead"><b>${icon}sela</b><small id="styleName">Kinetic</small></div>
<div id="words"></div><div class="stagefoot"><button type="button" id="toggle" aria-label="Pause">Ⅱ</button><div class="rail"><i></i></div><small id="lineNo">01 / 05</small></div></div>
<div id="modes">${['Kinetic','Dream','Karaoke','Brat','DJ','Pulse','Random'].map(k=>`<button data-mode="${k.toLowerCase()}">${k}</button>`).join('')}</div>
<div class="caption">${tr('Interactive simulation · original text · no audio','Simulasi interaktif · teks orisinal · tanpa audio')}</div></div></header>
<section id="features"><div id="fitur" class="eyebrow">01　/　${tr('THE EXPERIENCE','PENGALAMAN')}</div>
<h2>${tr('Make every line <em>yours.</em>','Tiap baris, <em>gayamu.</em>')}</h2><div class="bento">
<article class="mainTile"><div class="timing"><span>−2s</span><i></i><b>0</b><i></i><span>+2s</span></div>
<h3>${tr('A little earlier. Or later.','Majukan atau mundurkan.')}</h3><p>${tr('Fine-tune the lyrics in 0.1-second steps while the song keeps its place.','Geser waktu lirik per 0,1 detik tanpa mengubah posisi lagu.')}</p></article>
<article><div class="letters">Aa<span>Aa</span></div><h3>${tr('Mix backgrounds and lyrics','Padukan latar dan efek lirik')}</h3><p>${tr('Choose from 41 backgrounds and 12 lyric effects. Rotate them line by line and scale the text from 50% to 200%.','Centang pilihanmu dari 41 latar dan 12 efek lirik. Keduanya berganti tiap baris. Atur ukuran huruf dari 50% sampai 200%.')}</p></article>
<article><div class="bars">${Array.from({length:29},(_,i)=>`<i style="height:${20+Math.round(66*Math.abs(Math.sin(i*7.75)*Math.cos(i*.44)))}%"></i>`).join('')}</div>
<h3>${tr('Follow your player','Ikuti pemutarmu')}</h3><p>${tr('Read the active Windows session, including cover art when shared by the player.','Baca sesi Windows aktif, termasuk sampul bila dibagikan pemutar.')}</p></article>
<article class="pink"><div class="swatches"><i></i><i></i><i></i><i></i></div><h3>${tr('The cover sets the mood','Warna dari sampul')}</h3><p>${tr('Use your album colors for lyrics or artwork. Add a little rain for quieter moments.','Gunakan warna album untuk lirik atau poster. Tambahkan hujan untuk suasana tenang.')}</p></article></div></section>
<section id="gallery"><div class="eyebrow">02　/　${tr('APP GALLERY','GALERI APLIKASI')}</div>
<h2>${tr('See it <em>in motion.</em>','Lihat <em>gayanya.</em>')}</h2>
<p>${tr('Preview 0.5.1 · Screenshots from the Windows Edge tests with demo text. The public download is listed separately.','Preview 0.5.1 · Tangkapan uji Edge Windows memakai teks demo. Versi unduhan publik tertera di bawah.')}</p>
<div class="gallery">${[['album','Aura'],['editorial','Video 3 · Editorial'],['brat','Brat'],['studio','Studio']].map(([file,title])=>`<figure><img loading="lazy" src="/sela-assets/${file}.webp" alt="SELA · ${title}"><figcaption>${title}</figcaption></figure>`).join('')}</div></section>
<section id="displays"><div class="eyebrow">03　/　DISPLAY CANVAS　·　PREVIEW</div>
<h2>${tr('One song. <em>Three screens.</em>','Satu lagu. <em>Tiga layar.</em>')}</h2>
<div class="screens"><b>Your</b><b>own</b><b>rhythm.</b></div>
<div class="row"><button id="split" aria-pressed="true">Split</button><button id="normal" aria-pressed="false">Normal</button><small>${tr('Layout simulation','Simulasi tata letak')}</small></div>
<p id="layoutInfo"></p><p>${tr('Use SELA on your own desktop, in a multi-monitor setup, on a TV, in a video, at a café or on a campus stage. The preview targets wired Windows Extend displays. Public shows, cafés and shared videos may require separate music and lyric rights.','Untuk mendengarkan sendiri di desktop, banyak monitor, TV di kafe, produksi video, atau panggung kampus. Preview menargetkan layar kabel Windows Extend. Acara, kafe, dan video publik dapat memerlukan izin musik dan lirik tersendiri.')}</p>
<details class="proof"><summary>${tr('See the three-window test','Lihat hasil uji tiga jendela')}</summary>
<div>${['Kota','menyalakan','lampu'].map((word,i)=>`<img loading="lazy" src="/sela-assets/display-${i}.webp" width="900" height="560" alt="${i+1} · ${word}">`).join('')}</div>
<p>${tr('Original demo text split across three Edge windows during a Windows test.','Teks demo orisinal yang dibagi ke tiga jendela Edge saat pengujian Windows.')}</p></details></section>
<section id="download"><div class="eyebrow">04　/　DOWNLOAD</div><h2>${tr('Get <em>SELA.</em>','Unduh <em>SELA.</em>')}</h2>
<p id="version"></p><div class="row"><a class="download primary" aria-disabled="true">${tr('Checking…','Memeriksa…')}</a><a hidden id="msi">MSI ↗</a><a href="${github}/releases" id="releases">GitHub Releases ↗</a></div>
<div class="counter" ${d.selaStats===false?'hidden':''}></div>
${d.selaStats===false?'':'<small>'+tr('Public EXE and MSI downloads, including repeats. Counts can lag and do not measure active users.','Total unduhan EXE dan MSI rilis publik termasuk unduhan berulang. Angka bisa terlambat dan tidak mengukur pengguna aktif.')+'</small>'}
${d.selaNote?'<p class="admin">'+e(d.selaNote)+'</p>':''}
<div class="install" id="pasang"><div><h3>${tr('Install on Windows','Cara memasang')}</h3>
<p>${tr('Start with Windows 11 x64 and Edge WebView2. Windows 10 22H2 x64 is still a test target.','Gunakan Windows 11 x64 dengan Edge WebView2. Windows 10 22H2 x64 masih menjadi target pengujian.')}</p>
<ol><li>${tr('Download the EXE. SELA Preview 0.5.1 Beta R3 installs separately from 0.5.0.','Unduh file EXE. SELA Preview 0.5.1 Beta R3 terpasang terpisah dari 0.5.0.')}</li><li>${tr('This beta is unsigned. Check the SHA-256 before installation. Keep Windows protection on.','Installer beta ini belum ditandatangani secara digital. Periksa SHA-256 sebelum memasang. Biarkan proteksi Windows aktif.')} <a href="${github}/blob/v0.5.1-beta/SIGNING.md">${tr('Verification guide','Panduan verifikasi')} ↗</a></li><li>${tr('Open SELA Preview from Start, then play a track in a compatible app. Press F11 for fullscreen.','Buka SELA Preview dari menu Start, lalu putar lagu di Spotify atau pemutar lain yang didukung. Tekan F11 untuk layar penuh.')}</li></ol></div>
<div><h3>${tr('Version history','Riwayat versi')}</h3><div id="history"></div><p><a href="${github}/releases/tag/v0.5.1-beta">${tr('Read the full R3 release notes','Baca catatan lengkap R3')} ↗</a></p></div></div></section>
<section id="faq"><div class="eyebrow">05　/　FAQ</div><h2>${tr('Good to <em>know.</em>','Sebelum <em>mencoba.</em>')}</h2>
${faq.map(([a,b,c,f])=>`<details><summary>${tr(a,b)}</summary><p>${tr(c,f)}</p></details>`).join('')}</section>
<section class="end"><div><h3>Open source · GPL-3.0</h3><p>${tr('Explore the source, contribute a change or tell us what you’d like to see.','Pelajari kode, kirim kontribusi, atau usulkan fitur yang kamu inginkan.')}</p><div class="row"><a href="${github}">GitHub ↗</a><a href="${github}/blob/main/LICENSE">GPL ↗</a><a href="${github}/issues/new">${tr('Issues & ideas','Bug & ide')} ↗</a></div></div>
<div><h3>Support SELA</h3><p>${tr('Help Rafli Studio keep SELA free. Support is always optional.','Bantu Rafli Studio menjaga SELA tetap gratis. Dukungan sepenuhnya sukarela.')}</p><a class="support" href="${support}" target="_blank" rel="noopener noreferrer">Trakteer ↗</a></div></section>
<footer><a href="#top" class="brand">${icon}sela</a><a href="https://sela-lyrics-rafli.vercel.app/">${tr("Web player","Pemutar web")} ↗</a><a href="/">Rafli Studio ↗</a></footer></main><script defer src="/sela-player.js"></script></body></html>`
export async function releaseInfo(req,res,d){
 if(req.method!=='GET')return res.status(405).end()

 res.setHeader('Cache-Control','public, s-maxage=60, stale-while-revalidate=120')
 const repo='YTRafli457/sela-desktop'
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
 const files=release.assets.filter(a=>a.state==='uploaded'&&/\.(exe|msi)$/i.test(a.name)&&a.browser_download_url.startsWith('https://github.com/'+repo+'/releases/download/'))
 count+=files.reduce((n,f)=>n+f.download_count,0)
 const file=ext=>files.find(a=>a.name.toLowerCase().endsWith(ext))?.browser_download_url
 if(files.length)history.push({tag:release.tag_name,date:release.published_at,notes:(release.body||'').split(/\r?\n\s*\r?\n/,1)[0].slice(0,400)})
 if(file('.exe')&&(!latest||latest.date<release.published_at))latest={size:files.find(f=>f.name.toLowerCase().endsWith('.exe')).size,exe:file('.exe'),msi:file('.msi'),tag:release.tag_name,date:release.published_at}
 }
 if(rows.length<100)return res.json({public:true,history:history.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,10),...(d.selaDownloads===false?{}:latest),count:d.selaStats===false?undefined:count})
 }
 throw Error()
 }catch{res.setHeader('Cache-Control','no-store');return res.status(503).json({error:'unavailable'})}
}
