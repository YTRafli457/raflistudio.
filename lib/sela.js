export const selaPage=(d,e)=>`<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SELA — Lirik di layar Windows</title>
<style>
*{box-sizing:border-box}html{scroll-behavior:smooth;color-scheme:dark}body{margin:0;background:#080d0c;color:#f0f8f2;font:16px/1.55 system-ui;--lime:#8afab0}main,nav,footer{width:min(1160px,90%);margin:auto}nav,footer,.flex{display:flex;align-items:center;gap:22px;flex-wrap:wrap}nav,footer{padding:24px 0}nav{border-bottom:1px solid #ffffff18}a{color:inherit;text-decoration:none}nav b{margin-right:auto;font-size:26px;letter-spacing:-1px}i,small,a:hover{color:var(--lime)}small{font:12px monospace;letter-spacing:.12em}header{display:grid;grid-template-columns:44% 52%;gap:4%;align-items:center;padding:9vh 0 11vh}h1,h2,h3{line-height:1.05;letter-spacing:-.055em;margin:.3em 0}h1{font-size:clamp(54px,6.8vw,96px)}h2{font-size:clamp(34px,4vw,58px)}h3{font-size:27px}p,details,footer{color:#aabbb2}p{max-width:52ch}button,.cta{display:inline-flex;align-items:center;justify-content:center;font:inherit;cursor:pointer;border:1px solid #ffffff29;background:transparent;color:white;border-radius:60px;padding:10px 18px}.cta{border:none;background:var(--lime);color:#06150b;font-weight:650;padding:16px 23px;margin-top:14px}.cta:hover{color:#000;background:#c6ffd7}.cta[aria-disabled=true]{background:#233b2f;color:#cfe5d6;cursor:default}#count{font-size:14px;margin-top:10px}#demo{border-radius:26px;overflow:hidden;background:#0e1615;border:1px solid #ffffff1c;box-shadow:0 24px 100px #00ff8010}#stage{height:clamp(270px,34vw,480px);display:grid;place-content:center;position:relative;background:#10322e;isolation:isolate;transition:background 1s}#stage:before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 30% 24%,#63f5996e,transparent 58%),linear-gradient(130deg,#080e124a,#02071190);z-index:-1}#words{font-size:clamp(32px,4.8vw,73px);line-height:1.04;letter-spacing:-.06em;font-weight:850;text-align:center;padding:0 7%;text-wrap:balance}#words span{display:inline-block;animation:in .54s both cubic-bezier(.2,.86,.3,1.14)}@keyframes in{from{opacity:0;transform:translateY(32px) rotate(-7deg) scale(.7);filter:blur(8px)}}#stage.dream #words{font:italic clamp(36px,5vw,75px)/1 Georgia;letter-spacing:-.035em}#stage.dream span{animation:drift 1.6s both}@keyframes drift{from{opacity:0;transform:translateY(12px);filter:blur(10px)}}#stage.karaoke span{animation:light 3s both}@keyframes light{0%{opacity:.45}12%,50%{color:#a9ffbe;opacity:1}100%{color:white}}#demo .flex{padding:14px;gap:8px}#demo button{font-size:14px;padding:8px 12px}button[aria-pressed=true]{background:#d9ffe6;color:#0c271b}#toggle{margin-left:auto}section{border-top:1px solid #ffffff21;padding:70px 0}.features{display:grid;grid-template-columns:repeat(3,1fr);gap:36px;margin-top:32px}article{border-top:1px solid #30433b;padding-top:23px}article h3{margin-top:22px}details{padding:20px 0;border-bottom:1px solid #ffffff1a}summary{cursor:pointer;color:white;font-weight:600}footer{justify-content:space-between;font-size:14px}[hidden]{display:none!important}
@media(max-width:800px){header,.features{grid-template-columns:1fr}header{padding:45px 0;gap:36px}nav{gap:14px;font-size:14px}section{padding:42px 0}#demo .flex{gap:4px}#demo button{padding:7px 8px;font-size:13px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
[hidden]{display:none!important} nav{flex-wrap:wrap}li{margin:1rem 0}#download{max-width:100%;overflow-wrap:anywhere}</style>
<nav><a href="/">← Rafli Studio</a><b><i>∿</i> sela</b><a href="#fitur">Fitur</a><a href="#faq">FAQ</a><a href="#unduh">Unduh ↓</a></nav>
<main><header><div><small>SELA DESKTOP　 /　 WINDOWS X64</small>
<h1 style="overflow-wrap:anywhere">${d.selaTitle?e(d.selaTitle):'Lirik yang<br><i>ikut hidup.</i>'}</h1>
<p style="overflow-wrap:anywhere">${e(d.selaIntro||'SELA menampilkan lirik mengikuti lagu yang kamu putar. Pilih jendela kecil saat bekerja atau biarkan satu baris memenuhi layar.')}</p>
<div id="unduh" data-enabled="${d.selaDownloads!==false}" data-label="${e(d.selaLabel||'Unduh untuk Windows')}">
<a class="cta" id="download" aria-disabled="true">${d.selaDownloads===false?'Unduhan dijeda':'Memeriksa rilis…'}</a>
<div id="count" role="status" ${d.selaStats===false?'hidden':''}></div><a id="msi" hidden>Unduh MSI ↗</a>
<p style="overflow-wrap:anywhere">${e(d.selaNote)}</p>
<a href="#pasang">Cara pasang ↓</a>　<a id="source" hidden href="https://github.com/YTRafli457/sela-desktop">GitHub ↗</a></div></div>
<div id="demo"><div id="stage"><div id="words"></div></div>
<div class="flex"><button data-mode="kinetic">Kinetic</button><button data-mode="dream">Dream</button><button data-mode="karaoke">Karaoke</button><button id="toggle">Jeda</button></div></div></header>
<section id="fitur"><small>01　 /　 FITUR</small><h2>Dari meja kerja ke layar penuh.</h2>
<div class="features"><article><small>01　 /　 WINDOWS</small><h3>Ikuti pemutar</h3><p>Baca judul, artis, posisi, dan sampul dari sesi media aktif jika pemutar menyediakannya. Kontrol musik tetap ada di aplikasi asal.</p></article><article><small>02　 /　 IMMERSIVE</small><h3>Fokus ke lirik</h3><p>Tekan F11 untuk menyembunyikan antarmuka. Pilih warna per baris, gerak berantai per kata, atau mode minimal berlatar hitam.</p></article><article><small>03　 /　 STUDIO</small><h3>Racik gaya sendiri</h3><p>Campur animasi, sesuaikan tipografi, dan simpan preset. Impor berkas LRC untuk memilih versi lirik yang tepat.</p></article></div></section>
<section id="pasang"><small>02　 /　 INSTALASI</small><h2>Cara pasang di Windows 11</h2>
<ol><li>Unduh installer .exe untuk Windows x64. Pilih MSI jika diperlukan. Cukup pasang salah satunya.</li>
<li>Buka installer dan ikuti petunjuk sampai selesai. Versi 0.3.0 belum ditandatangani secara digital. Jika Windows memblokirnya, jangan matikan proteksi.</li>
<li>Buka SELA, putar lagu di Spotify, lalu pilih <strong>Ikuti Windows</strong>. Tekan F11 untuk layar penuh dan Esc untuk kembali.</li></ol></section>
<section id="faq"><small>03　 /　 FAQ</small><h2>Sebelum mengunduh</h2>
<details open><summary>Apakah perlu Spotify Premium?</summary><p>SELA memakai sesi media Windows. Fitur ini tidak membutuhkan akun Spotify Developer atau Premium. Ketersediaan data tergantung pemutar.</p></details>
<details><summary>Bagaimana kalau lirik tidak cocok?</summary><p>Pilih file .lrc di Sinkron dan atur selisih waktunya. SELA memperkirakan waktu kata bila lirik hanya berisi waktu baris. Lagu instrumental bisa ditampilkan tanpa teks.</p></details>
<details><summary>Apa yang dikirim ke internet?</summary><p>Pencarian LRCLIB memakai judul, artis, dan bila tersedia album serta durasi. Kamu bisa menonaktifkan pencarian saat mengikuti Windows. Analisis file audio lokal berjalan di perangkat.</p></details>
<details><summary>Komputer apa yang dibutuhkan?</summary><p>Target aplikasi adalah Windows 11 x64 dengan Microsoft Edge WebView2. Pratinjau di halaman ini menggunakan teks contoh tanpa audio.</p></details></section></main>
<footer><span>SELA　 /　 Rafli Studio</span><a href="https://sela-lyrics-rafli.vercel.app/">Coba pemutar web ↗</a></footer>
<script defer src="/sela-player.js"></script></html>`
export async function releaseInfo(req,res,d){
 if(req.method!=='GET')return res.status(405).end()

 res.setHeader('Cache-Control','public, s-maxage=60, stale-while-revalidate=120')
 const repo='YTRafli457/sela-desktop'
 if(!repo)return res.json({exe:null})
 if(!/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+$/.test(repo))return res.status(500).json({error:'repository'})
 try{
 let count=0,latest=null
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
 if(file('.exe')&&(!latest||latest.date<release.published_at))latest={exe:file('.exe'),msi:file('.msi'),tag:release.tag_name,date:release.published_at}
 }
 if(rows.length<100)return res.json({public:true,...(d.selaDownloads===false?{}:latest),count:d.selaStats===false?undefined:count})
 }
 throw Error()
 }catch{res.setHeader('Cache-Control','no-store');return res.status(503).json({error:'unavailable'})}
}
