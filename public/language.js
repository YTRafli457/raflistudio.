const dictionary={
 'Dibuat dengan':'Made with',
 'Ke konten':'Skip to content','Portofolio kreatif':'Creative portfolio','Lihat karya':'View work','Hubungi aku':'Contact me','Kembali ke atas ↑':'Back to top ↑',
 'Navigasi utama':'Main navigation','Navigasi':'Navigation','Ganti tema':'Switch theme','Pakai mode gelap':'Use dark mode','Pakai mode terang':'Use light mode',
 'Objek kreatif':'Creative objects','Ganti fokus visual':'Next object','Kamera DSLR':'DSLR camera','Mikrofon studio':'Studio microphone','Stiker meme':'Meme sticker',
 'Terbuka untuk proyek baru':'Available for new projects','Slot proyek terbatas':'Limited availability','Belum menerima proyek baru':'Currently booked',
 'Aku Rafli. Aku bercerita lewat suara, desain, dan lensa. Sesekali, lewat meme juga.':'I’m Rafli. I tell stories through voice, design, and photography. Sometimes through memes, too.',
 'Aku suka mencari cara berbeda untuk menyampaikan satu cerita. Kadang aku mulai dari intonasi sebuah karakter, kadang dari satu foto atau potongan video. Di sini aku mengumpulkan hasilnya.':'I like exploring different ways to tell a story. Sometimes I start with a character’s voice, sometimes with a photo or a clip. This is where I share the results.',
 'Eksplorasi':'Explore','bidang.':'disciplines.','Kata':'Client','mereka.':'feedback.','Demo':'Voice','suara.':'demos.',
 'Punya ide?':'Have an idea?','Yuk, ngobrol!':'Let’s talk!','Yuk,':'Let’s','ngobrol.':'talk.',
 'Ceritakan proyekmu, dari konsep visual sampai karakter yang butuh suara.':'Tell me about your project, from a visual concept to a character who needs a voice.',
 'Kirim pesan':'Send a message','Nama':'Name','Pesan':'Message','(opsional)':'(optional)','Salin email':'Copy email',
 'Aku butuh voice over untuk video 30 detik…':'I need a voice-over for a 30-second video…','Buka langsung di WhatsApp Web ↗':'Open WhatsApp Web ↗',
 'Lihat karya ↗':'View work ↗','Hubungi aku ↓':'Contact me ↓','Perjalanan kreatif':'Creative journey','Filosofi kreatif':'Creative philosophy','Keahlian':'Skills','Software dan alat':'Tools and software','Pengalaman':'Experience','Pencapaian':'Achievements','Kolaborasi':'Collaborations','Informasi tambahan':'More about me',
 'Semua subkategori':'All subcategories','Semua tag':'All tags','Urutan studio':'Studio order','Judul A–Z':'Title A–Z','Tahun terbaru':'Newest first','Tahun terlama':'Oldest first','Cari karya':'Search work','Cari judul atau kata kunci…':'Search titles or keywords…','Subkategori':'Subcategory','Urutan':'Sort by','Kotak':'Grid','Daftar':'List',
 'Belum ada karya yang cocok.':'No matches.','Hapus filter ↗':'Clear filters ↗','Belum ada karya yang dipublikasikan.':'No work published yet.',
 '← Kembali ke portofolio':'← Back to portfolio','← Sebelumnya':'← Previous','Berikutnya →':'Next →','Karya':'Related','terkait':'work','Tahun':'Year','Peran':'Role','Klien':'Client','Alat':'Tools','Konsep':'Concept','Latar belakang & konsep':'Background & concept','Tujuan':'Goal','Proses kreatif':'Creative process',
 'Putar':'Play','Jeda':'Pause','Posisi audio':'Seek','Volume audio':'Audio volume','Galeri layar penuh':'Full-screen gallery','Tutup':'Close','Buka tautan':'Open link',
 'Kok nemu':'How did you','sih?':'find me?','Lima klik. Resmi jadi detektif studio.':'Five clicks. You’re officially a studio detective.',
 'Halaman ini':'This page','hilang sinyal.':'lost its signal.','Tautannya mungkin sudah berubah atau halamannya sudah dihapus.':'The link may have changed or the page may have been removed.','Kembali ke beranda':'Back home','Lihat karya →':'View work →'
};
function translate(value){
 const key=value.trim();
 let en=Object.hasOwn(dictionary,key)?dictionary[key]:null;
 if(/^Pesan akan terbuka di aplikasi/.test(key))en='Review your message in the app, then press Send there.';
 if(!en)en=key.replace(/^(\d+) karya/,(_,n)=>n+(n==='1'?' project':' projects')).replace(/ pengikut$/,' followers').replace(/^Perbesar /,'Zoom in on ').replace(/^Hubungi via /,'Contact via ');
 return value.replace(key,()=>en)
}
const button=document.querySelector('.language');
let lang=new URLSearchParams(location.search).get('lang');
try{lang=lang||localStorage.getItem('studio-locale')}catch{}
export const en=lang==='en';
if(button){
 button.textContent=en?'ID':'EN';button.setAttribute('aria-label',en?'Bahasa Indonesia':'Switch to English');
 button.onclick=()=>{
  const next=en?'id':'en',u=new URL(location.href);
  try{localStorage.setItem('studio-locale',next);u.searchParams.delete('lang')}catch{u.searchParams.set('lang',next)}
  if(u.href===location.href)location.reload();else location.assign(u.href)
 };
 if(en){
  document.documentElement.lang='en';
  for(const el of document.querySelectorAll('[data-en]'))if(el.dataset.en)el.textContent=el.dataset.en;
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
   const n=walker.currentNode;
   if(n.nodeValue.trim()&&!n.parentElement.closest('script,style,blockquote,figcaption,.tile strong,.demo button,[data-en]:not([data-en=""])'))n.nodeValue=translate(n.nodeValue)
  }
  for(const attr of ['alt','placeholder','aria-label','title'])for(const el of document.querySelectorAll('['+attr+']'))el.setAttribute(attr,translate(el.getAttribute(attr)));
  if(document.querySelector('.lost'))document.title='404 · Page not found — Rafli Studio';
 }
}
