export const fields={
 name:'Nama lengkap',intro:'Judul perkenalan',about:'Deskripsi personal',journey:'Perjalanan kreatif',philosophy:'Filosofi kreatif',skills:'Keahlian',tools:'Software dan alat',experience:'Pengalaman',awards:'Pencapaian',collabs:'Kolaborasi',extra:'Informasi tambahan'
};
export const details={year:'Tahun',role:'Peran',client:'Klien',tools:'Alat',concept:'Latar belakang & konsep',goal:'Tujuan',process:'Proses kreatif'};
export const settings={brand:'Nama situs',header:'Nama di header',tagline:'Tagline',title:'Judul hero',bio:'Perkenalan singkat',email:'Email',whatsapp:'WhatsApp dengan kode negara',footer:'Footer',meta:'Judul SEO',description:'Deskripsi SEO'};
export const sections={hero:'Hero',selected:'Selected Works',explore:'Eksplorasi bidang',social:'Media sosial',contact:'Kontak',foot:'Footer'};
export const icons={design:'✳',voice:'◖',photo:'◉',video:'▶',motion:'✦',audio:'♫',creative:'☺',web:'↗'};
export const prefix='/api/media?id=';
export const initial=(i,src='')=>{
 const [label,x,y,size,angle,z,speed,float,depth]=[
  ['Kamera DSLR',38,44,74,-12,3,7,9,10],
  ['Mikrofon studio',77,65,38,18,4,5.8,13,21],
  ['Poster',78,23,29,12,4,8.5,11,7],
  ['Stiker meme',16,74,19,-16,5,4.8,13,26],
  ['Objek baru',50,50,28,0,6,6,10,14]
 ][i]||[];
 return {kind:i,label,src,x,y,size,angle,z,speed,float,depth,opacity:100,hidden:false,desktop:true,mobile:true}
};
export const limits={x:[0,100],y:[0,100],size:[5,105],angle:[-180,180],z:[0,40],speed:[2,30],float:[0,35],depth:[0,50],opacity:[0,100]};
export const publicWorks=d=>d.works.filter(w=>{const c=d.categories.find(c=>c.id===w.category);return w.status==='published'&&(!w.publishAt||Date.parse(w.publishAt+':00+07:00')<=Date.now())&&c&&!c.hidden&&(!w.sub||c.subs.some(s=>!s.hidden&&s.id===w.sub))});
export const getIcon=url=>{try{let host=new URL(url).hostname.split('.');return host.at(-2)||'other'}catch{return 'other'}};
export function username(url){try{const u=new URL(url);let a=u.pathname.split('/').filter(Boolean);return ['instagram','tiktok','youtube','facebook','x','threads','github','behance'].includes(getIcon(url))&&a.length&&(!['watch','channel','share','profile.php'].includes(a[0]))?(a[0]==='c'||a[0]==='user'?a[1]:a[0])||'':''}catch{return ''}}

export const availability={hidden:'Sembunyikan status',open:'Terbuka untuk proyek baru',limited:'Slot proyek terbatas',closed:'Belum menerima proyek baru'};

export const homeBlocks={hero:'Perkenalan & visual utama',demo:'Demo suara',selected:'Selected Works',explore:'Eksplorasi bidang',tools:'Tools I Use',timeline:'Creative Journey',honors:'Certificates & Awards',reviews:'Testimoni',showreel:'Showreel',services:'Jasa & harga',clients:'Klien',faq:'FAQ',contact:'Kontak',social:'Media sosial'};
export const defaultOrder=()=>Object.keys(homeBlocks);
