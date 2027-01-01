import {selaPage,releaseInfo} from '../lib/sela.js';
import {mark} from '../public/tool-icons.js';
import {logos} from '../public/logos.js';
import {read,visible,auth,same,clean} from '../lib/core.js';
import {missingPage} from '../lib/missing.js';
import {fields,availability} from '../public/model.js';
import {e,external,cover,medium,object,social,glyph,tile,detail,lightbox,opt} from '../public/view.js';
import {base,verification,robots,selaRobots,sitemap,graph,faviconLinks} from '../lib/seo.js';
import {root,selaHost,newPage,siteReady,playerUrl,playerReady} from '../lib/domains.js';
const nav=(path,name,page)=>`<a href="${path}" ${page===path?'class="active" aria-current="page"':''}>${name}</a>`;
const contact=d=>!d.hidden.includes('contact')&&(d.links.length||d.email||d.whatsapp);
function inquiry(d){
 const wa=d.whatsapp,mail=d.email;
 if(!wa&&!mail)return `<section class="block border connect reveal"><h2>Yuk, <em>ngobrol.</em></h2><div class="actions"><a class="btn" href="${e(d.links[0].url)}" ${external}>Hubungi via ${e(d.links[0].title)} ↗</a></div></section>`;
 const icon=path=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
 const envelope=icon('M2 5h20v14H2z M2 6l10 7 10-7');
 return `<section class="block border connect inquiry reveal" aria-labelledby="pitch">
 <div class="pitch">${statusBadge(d)}<h2 id="pitch">Punya ide?<br><em>Yuk, ngobrol!</em></h2>
 <p>Ceritakan proyekmu, dari konsep visual sampai karakter yang butuh suara.</p>
 ${mail?`<button type="button" id="copy" data-mail="${e(mail)}">Salin email</button>`:''}</div>
 <form class="letter" id="letter" hidden>
 <h3>${d.features?.inquiry?'Ceritakan proyekmu':'Kirim pesan'}</h3>
 ${d.features?.inquiry?`<label>Jasa<select id="service"><option value="">Konsultasi umum</option>${(d.services.length?d.services:d.categories).map(t=>`<option value="${t.id}">${e(t.title||t.name)}</option>`).join('')}</select></label>
 <label>Anggaran (opsional)<input id="budget" placeholder="Mis. Rp500.000" maxlength="60"></label>
 <label>Target selesai (opsional)<input type="date" id="due"></label>`:''}
 <label>${icon('M5 21v-2a7 5 0 0 1 14 0v2 M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0')} Nama
 <input id="sender" autocomplete="name" placeholder="Rusdi Barbershop" maxlength="70" required pattern=".*\\S.*"></label>
 <label>${envelope} Email <small>(opsional)</small>
 <input id="reply" type="email" autocomplete="email" placeholder="jmk48group@example.com" maxlength="120"></label>
 <label>${icon('M4 4h16v13H9l-5 4z')} Pesan
 <textarea id="brief" rows="4" maxlength="650" required placeholder="Aku butuh voice over untuk video 30 detik…"></textarea></label>
 <div class="sendways">
 ${wa?`<button class="btn" type="submit" data-wa="${e(wa)}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill="currentColor" stroke="none" d="${logos.whatsapp}"/></svg>WhatsApp ${icon('M5 19L19 5M6 5h13v13')}</button>`:''}
 ${mail?`<button class="btn" type="submit" data-email="${e(mail)}">${envelope} Email ${icon('M5 19L19 5M6 5h13v13')}</button>`:''}
 </div>
 <small>Pesan akan terbuka di aplikasi${wa&&mail?' pilihanmu':wa?' WhatsApp':' email'}. Periksa dulu, lalu tekan Kirim di sana.</small>
 ${wa?`<button class="webchat" type="submit" data-web="${e(wa)}">Buka langsung di WhatsApp Web ↗</button>`:''}
 </form>
 <div id="direct" class="actions">${wa?`<a class="btn" href="https://wa.me/${e(wa)}">WhatsApp ↗</a>`:''}${mail?`<a class="btn" href="mailto:${e(mail)}">Email ↗</a>`:''}</div>
 </section>`
}
function card(d){
 return `<section class="wrap cardWrap"><div class="visitCard">
 <div>${d.portrait?`<img class="headshot" src="${e(d.portrait)}" alt="">`:''}
 <div class="eyebrow">${e(d.brand)}</div><h1>${e(d.name||d.header)}</h1>
 <p>${e(d.cardRole||d.tagline)}</p>
 <div class="cardLinks"><a class="btn" href="/contact.vcf" download="Rafli.vcf">Simpan kontak ↓</a>
 <button class="cvLink" id="shareCard">Bagikan ↗</button></div>
 ${d.whatsapp?`<a class="cvLink" href="https://wa.me/${e(d.whatsapp)}">WhatsApp</a>`:''}
 ${d.email?`<a class="cvLink" href="mailto:${e(d.email)}">Email</a>`:''}
 </div><div><img width="230" height="230" src="/contact-qr.svg" alt="QR kartu Rafli Studio"><p>Pindai untuk membuka kartu</p><a href="/contact-qr.svg" download="Rafli-QR.svg">Unduh QR ↓</a></div>
 </div></section>`
}
function vcard(d){
 const esc=s=>String(s||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[;,]/g,c=>'\\'+c)
 return ['BEGIN:VCARD','VERSION:3.0','N:;'+esc(d.name||d.header)+';;;','FN:'+esc(d.name||d.header),'ORG:'+esc(d.brand),d.cardRole&&'TITLE:'+esc(d.cardRole),d.whatsapp&&'TEL;TYPE=CELL:+'+d.whatsapp,d.email&&'EMAIL:'+esc(d.email),'URL:'+base+'/','END:VCARD'].filter(Boolean).join('\r\n')+'\r\n'
}

function bottom(d){
 const links=d.links.map(social).join('');
 return {
  contact:contact(d)?`<div id="kontak" class="wrap">${inquiry(d)}</div>`:'',
  social:links?`<div class="wrap"><section class="block border reveal"><h2>Find me <em>online.</em></h2><div class="socials">${links}</div></section></div>`:''
 }
}
function end(d,homePage){
 const blocks=homePage?null:bottom(d);
 return `${d.cardLive?'<div class="wrap"><a href="/card" class="cvLink">Kartu digital & QR ↗</a></div>':''}
 ${blocks?blocks.contact+blocks.social:''}
 ${d.hidden.includes('foot')?'':`<footer class="wrap border"><span>© ${new Date().getFullYear()} ${e(d.footer||d.brand)} · ${e(d.brand)}</span><a href="#atas">Kembali ke atas ↑</a></footer>`}`
}
function statusBadge(d){
 if(!d.availability||d.availability==='hidden')return '';
 return `<span class="availability ${d.availability}">${e(availability[d.availability])}</span>`
}
function testimonials(d){
 if(!d.testimonials.length)return '';
 return `<section class="wrap block border reveal" id="testimoni"><h2>Kata <em>mereka.</em></h2>
 <style>
 #testimoni figcaption{position:relative}
 #testimoni figcaption img{position:absolute;left:0;top:0;width:44px;height:44px;object-fit:cover;border-radius:50%;background:var(--surface)}
 #testimoni .stars{display:block;color:var(--ink);font-size:19px;line-height:1;letter-spacing:3px;margin-bottom:13px}
 </style><div class="quotes">${d.testimonials.map(t=>`<figure><blockquote>${t.rating?`<span class="stars" role="img" aria-label="${Number(t.rating)}/5">${'★'.repeat(Number(t.rating))}${'☆'.repeat(5-Number(t.rating))}</span>`:''}${e(t.quote)}</blockquote>
 <figcaption>${t.photo?`<img alt="" width="44" height="44" loading="lazy" src="${e(t.photo)}&amp;w=260">`:''}<b>${e(t.name)}</b>${t.role?`<span>${e(t.role)}</span>`:''}</figcaption></figure>`).join('')}</div></section>`
}
function demo(d){
 if(!d.demos.length)return '';
 return `<section class="block border reveal demo" id="demo"><h2>Voice <em>Booth.</em></h2>
 <div class="boothControls"><label>Karakter / gaya <select id="genre"><option value="">Semua gaya</option>${[...new Set(d.demos.map(a=>a.genre).filter(Boolean))].map(g=>`<option>${e(g)}</option>`).join('')}</select></label><button type="button" id="shuffleVoice">Acak suara ↝</button></div>
 <div class="chips">${d.demos.map((a,i)=>`<button aria-pressed="${i===0}" data-genre="${e(a.genre)}" data-take="${i}">${e(a.title)}</button>`).join('')}</div>
 ${d.demos.map((a,i)=>`<div data-recording="${i}" ${i?'hidden':''}>${a.line?`<p class="voiceLine">${e(a.line)}</p>`:''}${medium({type:'audio',src:a.audio,label:a.title},0,{})}</div>`).join('')}</section>`
}
function surprise(d){
 if(!d.egg)return '';
 return `<dialog id="egg" aria-labelledby="eggtitle"><button class="circle" aria-label="Tutup">×</button>
 <img alt="Meme" data-image="${e(d.egg.image||'/smile.svg')}">
 <h2 id="eggtitle">Kok nemu<em> sih?</em></h2><p>Lima klik. Resmi jadi detektif studio.</p>
 ${d.egg.audio?`<audio preload="none" controls src="${e(d.egg.audio)}"></audio>`:''}</dialog>`
}
const intro=`<div id="intro" aria-hidden="true"><svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12"/>
 <path d="M5 20H9V28H5Z M13 13H17V35H13Z M21 7H25V41H21Z M29 13H33V35H29Z M37 20H41V28H37Z">
 <animate attributeName="d" dur=".75s" fill="freeze" values="M5 20 9 20 9 28 5 28Z M13 13 17 13 17 35 13 35Z M21 7 25 7 25 41 21 41Z M29 13 33 13 33 35 29 35Z M37 20 41 20 41 28 37 28Z;M5 16 9 16 9 32 5 32Z M13 9 17 9 17 39 13 39Z M21 15 25 15 25 33 21 33Z M29 8 33 8 33 40 29 40Z M37 15 41 15 41 33 37 33Z;M14 12 21 12 12 34 5 34Z M14 12 30 12 27 19 12 19Z M21 22 28 22 23 34 16 34Z M21 22 32 22 29 29 19 29Z M37 12 44 12 35 34 28 34Z"/>
 </path></svg><b>RAFLI STUDIO</b></div>`;
function placements(d){
 return Object.entries(d.placements||{}).map(([src,p])=>`img[src^="${src}"],video[poster="${src}"]{object-position:${p.x}% ${p.y}%!important;object-fit:${p.fit}!important}`).join('')
}
function theme(d){
 const color=/^#[0-9a-f]{6}$/i.test(d.color)?d.color:'#b9ff4c',glow=Number(d.glow??100);
 const light=color==='#b9ff4c'?'#397409':`color-mix(in srgb,${color} 48%,black)`;
 const ink=color==='#b9ff4c'?color:`color-mix(in srgb,${color} 68%,white)`;
 return `<style>${placements(d)}:root{--ink:${ink};--lime:${ink};--halo:color-mix(in srgb,${color} ${glow*.11}%,transparent)}
 :root[data-theme=light]{--ink:${light};--lime:${ink};--halo:color-mix(in srgb,${color} ${glow*.2}%,transparent)}
 .aura{opacity:${Math.min(1,glow/100)}}</style>`
}
const cv=d=>d.showCV?'<a class="cvLink" href="/api/cv" download>Download CV ↓</a>':'';
function milestones(d,key){
 const awards=key==='honors',items=d[key];
 if(!items?.length)return '';
 return `<section class="wrap block border reveal" id="${key}"><h2>${awards?'Certificates <em>&amp; Awards.</em>':'Creative <em>Journey.</em>'}</h2>
 <ol class="${awards?'awards':'milestones'}">${items.map(t=>`<li>
 ${awards?`<button class="photo" type="button" aria-label="Perbesar ${e(t.title)}"><img src="${e(t.photo)}" alt="${e(t.title)}" loading="lazy"></button>`:''}
 ${t.when?`<small>${e(t.when)}</small>`:''}<h3>${e(t.title)}</h3>${t.info?`<p>${e(t.info)}</p>`:''}</li>`).join('')}</ol></section>${awards?lightbox:''}`
}
function business(d){
 const section=(name,title,body)=>`<section class="wrap block border reveal" id="${name}"><h2>${title}</h2>${body}</section>`
 const canAsk=d.features?.inquiry&&(d.whatsapp||d.email)
 return {
 showreel:d.reel?section('showreel','Studio <em>Reel.</em>',`<div class="reel">
 <video preload="metadata" playsinline controls src="${e(d.reel)}" ${d.reelPoster?`poster="${e(d.reelPoster)}"`:''}></video>
 <div><strong>${e(d.reelTitle||d.brand)}</strong><button class="cvLink" id="cinema">⛶ Layar penuh</button></div></div>`):'',
 services:d.services?.length?section('services','Jasa &amp; <em>harga.</em>',`<div class="serviceGrid">${d.services.map(t=>`<article><h3>${e(t.title)}</h3><p>${e(t.info)}</p><strong>${t.price?'Mulai '+e(t.price):'Harga sesuai proyek'}</strong>${canAsk?`<a href="#kontak" class="cvLink" data-service="${t.id}">Pesan jasa ↗</a>`:''}</article>`).join('')}</div>`):'',
 clients:d.clients?.length?section('clients','Pernah <em>berkolaborasi.</em>',`<ul class="clientGrid">${d.clients.map(t=>`<li><img width="128" height="64" loading="lazy" src="${e(t.photo)}&amp;w=260" alt=""><span>${e(t.title)}</span></li>`).join('')}</ul>`):'',
 faq:d.faq?.length?section('faq','Sering <em>ditanyakan.</em>',d.faq.map(t=>`<details><summary>${e(t.title)}</summary><p>${e(t.info)}</p></details>`).join('')):''
 }
}
function focusSwitch(d){
 if(!d.features?.dynamic||!d.categories.length)return ''
 return `<label class="focusPick">Jelajahi bidang<select id="fieldPick"><option value="">Semua bidang</option>${d.categories.map(c=>{
 const works=d.works.filter(w=>w.category===c.id)
 const art=works.find(w=>w.thumbnail||cover(w))
 return `<option value="${c.id}" data-img="${e(art?.thumbnail||(art&&cover(art))||'')}" data-n="${works.length}">${e(c.name)}</option>`
 }).join('')}</select></label>`
}

function selaPromo(d){
 if(d.selaLive===false)return '';
 const paused=d.selaDownloads===false;
 return `<section class="selaPromo" aria-labelledby="sela-title">
 <h2 id="sela-title"><img src="/sela-assets/mark.svg" width="32" height="32" alt="">SELA Lyrics</h2>
 <p data-en="Follow lyrics from Spotify or local files. Try video presets on Windows and the web, or use SELA Player with the optional YouTube Music extension on Android.">Ikuti lirik dari Spotify atau file lokal. Coba preset video di Windows dan web, atau coba SELA Player dengan ekstensi YouTube Music di Android.</p>
 ${paused?`<a href="${root}"><span data-en="Explore SELA">Lihat SELA</span> →</a>`:
 `<a href="${root}#download"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>Download SELA</a>`}
 </section>`
}

function home(d){
 const has=d.objects.length,selected=d.works.filter(w=>w.featured);
 const parts=d.title.split(' '),last=parts.length>1?parts.pop():'',first=parts.shift();
 const hero=`${d.banner?`<div class="wrap"><img class="studioBanner" src="${e(d.banner)}" alt="" style="display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:22px"></div>`:''}<div class="scene"><section class="hero wrap ${has?'':'solo'}">
 <div class="words">${d.tagline?`<div class="eyebrow"><svg class="signal" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M1.2 9V15M6.6 5V19M12 1V23M17.4 5.5V18.5M22.8 9V15"/></svg>${e(d.tagline)}</div>`:''}
 <h1><span>${e(first)}</span>${last?`<span>${e(parts.join(' '))} <em>${e(last)}</em></span>`:''}</h1>
 <p id="bio" data-en="${e(d.bioEn)}">${e(d.bio)}</p>${statusBadge(d)}${focusSwitch(d)}<div class="actions"><a class="btn" href="/works">Lihat karya <svg viewBox="0 0 24 24"><path d="M5 19 19 5M5 5h14v14"/></svg></a>${contact(d)?'<a href="#kontak" id="second">Hubungi aku <span>→</span></a>':'<a href="/about">About Me →</a>'}</div>${cv(d)}
 ${selaPromo(d)}</div>
 ${has?`<div class="stage" aria-label="Objek kreatif"><div class="aura"></div><div class="board">${d.objects.map(object).join('')}</div>
 <div class="art-controls"><button id="motion" aria-label="Jeda animasi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14m8-14v14"/></svg></button><button id="shape" title="Ganti fokus visual"><span id="shapeName">${e(d.objects[0].label)}</span><span class="next">→</span></button></div></div>`:''}</section></div>`;
 const blocks={hero,...business(d),...bottom(d),demo:d.demos.length?`<div class="wrap">${demo(d)}</div>`:'',
  selected:!d.hidden.includes('selected')&&selected.length?`<section class="wrap block border reveal" id="karya"><div class="sectiontitle"><h2>Selected <em>Works.</em></h2><a href="/works">View All Works ↗</a></div><div class="cards selected">${selected.map(w=>tile(w,d)).join('')}</div></section>`:'',
  explore:!d.hidden.includes('explore')&&d.categories.length?`<section class="wrap block border reveal"><h2>Eksplorasi <em>bidang.</em></h2><div class="browse">${d.categories.map(c=>`<a href="/works?cat=${c.id}"><span>${glyph(c.icon)}</span>${e(c.name)} <small>${d.works.filter(w=>w.category===c.id).length} karya ↗</small></a>`).join('')}</div></section>`:'',
  timeline:milestones(d,'timeline'),honors:milestones(d,'honors'),tools:toolsList(d),reviews:testimonials(d)};
 return d.homeOrder.map(key=>blocks[key]).join('')

}
function toolsList(d){
 if(!d.software.length)return '';
 return `<section class="wrap block border reveal" id="tools"><h2>Tools <em>I Use.</em></h2>
 <ul class="toolbelt">${d.software.map(t=>`<li>${t.src?`<img width="32" height="32" loading="lazy" src="${e(t.src)}&amp;w=260" alt="">`:mark(t.key)}<span>${e(t.name)}</span></li>`).join('')}</ul></section>`
}
function about(d){
 return `<div class="wrap block profile"><div class="eyebrow">${e(d.intro||'About Me')}</div><h1>${e(d.name||d.header)}</h1>
 ${cv(d)}<div class="profilebody">${d.portrait?`<img src="${e(d.portrait)}" alt="${e(d.name)}">`:''}
 <div>${d.about?`<p class="lead" data-en="${e(d.aboutEn)}">${e(d.about)}</p>`:''}
 ${Object.entries(fields).slice(3).map(([k,name])=>d[k]?`<section class="fact reveal"><h3>${name}</h3><p>${e(d[k])}</p></section>`:'').join('')}
 <div class="actions"><a class="btn" href="/works">Lihat karya ↗</a>${contact(d)?'<a href="#kontak">Hubungi aku ↓</a>':''}</div></div></div></div>`
}
function works(d){
 return `<section class="wrap block collection">
 <div class="sectiontitle"><h1>All <em>Works.</em></h1><div class="layout"><button id="grid" class="chosen" aria-label="Kotak" aria-pressed="true"><svg viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg></button><button id="list" aria-label="Daftar" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button></div></div>
 <div class="chips" id="filters"><a href="/works" data-key="">All Works</a>${d.categories.map(c=>`<a data-key="${c.id}" href="/works?cat=${c.id}">${e(c.name)}</a>`).join('')}</div>
 <div class="search"><input id="q" type="search" aria-label="Cari karya" placeholder="Cari judul atau kata kunci…">
 <select id="sub" hidden aria-label="Subkategori"><option value="">Semua subkategori</option>${d.categories.flatMap(c=>c.subs.map(s=>`<option data-parent="${c.id}" value="${s.id}">${e(s.name)}</option>`)).join('')}</select>
 <select id="tag" aria-label="Tag" ${d.tags.length?'':'hidden'}><option value="">Semua tag</option>${d.tags.map(t=>opt(t,t)).join('')}</select>
 <select id="sort" aria-label="Urutan"><option value="">Urutan studio</option><option value="az">Judul A–Z</option><option value="new">Tahun terbaru</option><option value="old">Tahun terlama</option></select></div>
 <div id="count" role="status">${d.works.length} karya</div>
 <div id="gallery" class="cards${d.features?.masonry?' masonry':''}">${d.works.map(w=>tile(w,d)).join('')}</div>
 <p id="empty" ${d.works.length?'hidden':''}>${d.works.length?'Belum ada karya yang cocok. <a href="/works">Hapus filter ↗</a>':'Belum ada karya yang dipublikasikan.'}</p></section>`
}
function single(d,w){
 const n=d.works.length,i=d.works.indexOf(w);
 const related=d.works.filter(a=>a!==w&&a.category===w.category).slice(0,3);
 return `<div class="wrap block"><a class="back" href="/works">← Kembali ke portofolio</a>${detail(w,d)}
 ${n>1?`<div class="neighbors"><a href="/works/${d.works[(i+n-1)%n].id}">← Sebelumnya</a><a href="/works/${d.works[(i+1)%n].id}">Berikutnya →</a></div>`:''}
 ${related.length?`<h2>Karya <em>terkait</em></h2><div class="cards">${related.map(a=>tile(a,d)).join('')}</div>`:''}</div>${lightbox}`
}
export default async function handler(req,res){
 try{
 res.setHeader('Cache-Control','private, no-store');
 const url=new URL(req.url,'https://local');
 const standalone=req.headers.host?.split(':')[0].toLowerCase()===selaHost;
 const path=url.pathname.replace(/\/+$/,'')||'/';
 let page=path==='/api/page'?String(req.query?.route||'home'):path.slice(1)||'home';
 const redirect=(target,status=308)=>{
  // Vercel can append rewrite parameters while keeping the public pathname.
  url.searchParams.delete('route',page)
  if(standalone&&page==='player')url.searchParams.delete('host',selaHost)
  res.statusCode=status
  res.setHeader('Location',target+url.search)
  res.end()
 }
 if(req.method==='GET'||req.method==='HEAD'){
  if(page==='sela'&&(standalone||siteReady))return redirect(newPage)
  if(standalone&&page==='player')return redirect(playerUrl,playerReady?308:307)
  if(standalone&&page==='home')page='sela'
  else if(standalone&&!['robots.txt','sitemap.xml','sela/releases'].includes(page)){
   if(['about','works','card','contact.vcf'].includes(page)||/^works\/[a-zA-Z0-9_-]+$/.test(page))return redirect(base+'/'+page)
   return res.status(404).end()
  }
 }
 if(page==='robots.txt'){res.setHeader('Content-Type','text/plain; charset=utf-8');return res.end(standalone?selaRobots:robots)}
 let d;
 if(req.method==='POST'){
  if(!auth(req)||!same(req))return res.status(403).end();
  res.setHeader('X-Robots-Tag','noindex');
  try{
   const draft=clean(req.body);
   const work=draft.works.find(w=>page==='works/'+w.id)
   if(work){
    work.status='published';work.publishAt='';
    const cat=draft.categories.find(c=>c.id===work.category);cat.hidden=false;cat.subs.forEach(s=>{if(s.id===work.sub)s.hidden=false})
   }
   d=visible(draft)
  }catch(err){return res.status(400).end(err.message)}
 }else d=visible(await read());
 if(d.noIndex)res.setHeader('X-Robots-Tag','noindex');
 if(!d.maintenance&&page==='contact.vcf'&&d.cardLive){
  res.setHeader('Content-Type','text/vcard; charset=utf-8');res.setHeader('Content-Disposition','attachment; filename="Rafli.vcf"');return res.end(vcard(d))
 }
 if(d.maintenance){
  res.setHeader('Cache-Control','no-store');
  res.statusCode=503;res.setHeader('Retry-After','3600');res.setHeader('Content-Type','text/html; charset=utf-8');
  return res.end(`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(d.brand)} · Maintenance</title><link rel="stylesheet" href="/style.css"><script src="/theme.js"></script>${theme(d)}</head>
  <body style="display:grid;place-items:center;min-height:100svh;background:radial-gradient(ellipse at center,var(--halo),transparent 70%),var(--bg)"><main class="wrap" style="text-align:center;max-width:760px;overflow-wrap:anywhere"><img src="/icon.svg" width="62" alt=""><p>${e(d.brand)}</p><h1 style="font-size:clamp(40px,7vw,84px)">Segera <em>kembali.</em></h1><p>${e(d.notice||'Portofolio sedang diperbarui. Silakan mampir lagi nanti.')}</p></main></body></html>`)
 }
 if(page==='sela'||page==='sela/releases'){
  if(d.selaLive===false){res.statusCode=404;res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(missingPage)}
  if(page==='sela/releases')return releaseInfo(req,res,d)
  res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(selaPage(d,e,undefined,standalone||siteReady))
 }
 if(page==='sitemap.xml'){
  res.setHeader('Content-Type','application/xml; charset=utf-8');return res.end(sitemap(d,standalone))
 }
 const project=d.works.find(w=>page==='works/'+w.id);
 const here=page==='home'?'/':page==='about'?'/about':page==='card'?'/card':'/works';
 const missing=!(page==='card'&&d.cardLive)&&!['home','about','works'].includes(page)&&!project;
 if(missing){
  res.statusCode=404;res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(missingPage)
 }
 const canonical=base+here+(project?'/'+project.id:'');
 const title=project?.seoTitle||(project?.title||(page==='card'?d.name:'')||(page==='home'?d.meta||d.name||d.header:page==='about'?'About Me':'Works'))+' — '+d.brand;
 const desc=(project?.seoDesc||project?.desc||(page==='about'?d.about:'')||d.description||d.bio).slice(0,200);
 const image=(project&&cover(project))||d.og||cover(d.works.find(w=>w.featured)||{media:[]})||d.portrait||'/camera.webp';
 const ld={'@type':project?'CreativeWork':page==='about'?'ProfilePage':'WebPage',name:title,url:canonical,description:desc,image:new URL(image,base).href};
 if(page==='about')ld.mainEntity={'@type':'Person',name:d.name||d.header,sameAs:d.links.map(a=>a.url)};
 const html=`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${e(title)}</title><meta name="description" content="${e(desc)}"><link rel="canonical" href="${canonical}"><meta property="og:type" content="website"><meta property="og:url" content="${canonical}"><meta property="og:site_name" content="${e(d.brand)}"><meta property="og:title" content="${e(page==='home'&&d.socialTitle||title)}"><meta property="og:description" content="${e(page==='home'&&d.socialDesc||desc)}"><meta property="og:image" content="${e(ld.image)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(title)}"><meta name="twitter:description" content="${e(desc)}"><meta name="twitter:image" content="${e(ld.image)}">
 ${d.favicon?`<link rel="icon" href="${e(d.favicon)}">`:faviconLinks()}
 <link rel="preload" href="/manrope.woff2" as="font" type="font/woff2" crossorigin>
 ${verification()}${graph(ld)}
 <script src="/theme.js"></script><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/motion.css"><link rel="stylesheet" href="/studio.css"><link rel="stylesheet" href="/extras.css"><link rel="stylesheet" href="/portfolio.css"><link rel="stylesheet" href="/experience.css">${d.features?.transitions?'<style>@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}::view-transition-old(root){animation:fadeOut .18s ease both}::view-transition-new(root){animation:fadeIn .28s ease both}main{animation:fadeIn .28s ease both}}</style>':''}${theme(d)}<script type="module" src="/site.js"></script></head>
 <body id="atas" data-playlist="${d.features?.playlist?'yes':'no'}" data-logo="${d.features?.watermark?e(d.brandImage||'/icon.svg'):''}" data-cursor="${d.cursorGlow===false?'off':'on'}">${page==='home'?intro+surprise(d):''}<a class="skip" href="#main">Ke konten</a><header><div class="wrap bar"><a href="/" class="logo"><img style="object-fit:contain" src="${e(d.brandImage||'/icon.svg')}" alt="" width="35" height="35">${e(d.header)}<span>.</span></a>
 <nav aria-label="Navigasi utama" id="nav">${nav('/','Home',here)}${nav('/works','Works',here)}${d.selaLive!==false?nav(root,'SELA Lyrics',here):''}${nav('/about','About Me',here)}${contact(d)?'<a href="#kontak">Contact</a>':''}</nav>
 <div class="tools"><button class="language" type="button" aria-label="Switch to English">EN</button>${d.fx.enabled?`<button class="circle" id="sound-fx" data-volume="${d.fx.volume}" data-audio="${e(d.fx.audio)}"  aria-label="Aktifkan efek suara" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="silent" d="m16 10 5 5m0-5-5 5"/><path class="audible" d="M16 9q3 3 0 6M19 6q6 6 0 12"/></svg></button>`:''}<button id="mode" class="circle" aria-label="Ganti tema"><svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/></svg><svg class="moon" viewBox="0 0 24 24"><path d="M21 13A9 9 0 1 1 11 3a7.6 7.6 0 0 0 10 10Z"/></svg></button><button id="hamburger" class="circle" aria-controls="nav" aria-label="Navigasi" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button></div></div></header>
 <main id="main">${page==='card'?card(d):project?single(d,project):page==='about'?about(d)+toolsList(d):page==='works'?works(d):home(d)}</main>${end(d,page==='home')}</body></html>`;

 res.setHeader('Content-Type','text/html; charset=utf-8');const rendered=d.features?.watermark?html.replace(/<(?:img|video)\b[^>]*>/g,tag=>tag.replace(/(\/api\/media\?id=(?:cl-)?[a-f0-9]{32}\.(?:jpg|png|webp))(?=["&])/g,'$1&amp;wm=1')):html
 res.end(req.method==='POST'?rendered.replace('id="atas"','id="atas" data-preview="true"'):rendered)
 }catch(err){console.error('page',err.name);res.status(503).end('Halaman belum dapat dimuat. Silakan coba lagi.')}
}

