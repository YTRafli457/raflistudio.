// Render both languages with the page. Selecting a topic uses native radios,
// so the feature descriptions and illustrations work without client scripts.
const topics=[
 {
  id:'sync',label:['Synced lyrics','Lirik sinkron'],icon:'M3 10v4m4-9v14m5-17v20m5-16v12m4-9v6',
  title:['Catch the first word on time.','Pas sejak kata pertama.'],
  lines:[
   ['Play a song in Spotify or another app that shares its playback with Windows. SELA reads the track information and looks for timed lyrics on LRCLIB. Your player keeps playing the music.',
    'Putar lagu di Spotify atau pemutar lain yang membagikan sesi media ke Windows. SELA membaca informasi lagu dan mencari lirik bertanda waktu di LRCLIB. Musik tetap diputar di aplikasi asal.'],
   ['If the words come in late, bring them forward by up to <strong>2 seconds</strong>. If they appear too soon, delay them instead. Each step moves the lyrics by 0.1 seconds without moving the song.',
    'Kalau lirik terlambat, majukan hingga <strong>2 detik</strong>. Kalau muncul terlalu cepat, mundurkan. Setiap geseran mengubah waktu lirik sebesar 0,1 detik tanpa mengubah posisi lagu.'],
   ['Got a better match? Open your own <strong>.lrc</strong> file. SELA gives it priority. You can also open a local audio file and its lyrics together.',
    'Punya versi lirik yang lebih pas? SELA mengutamakan file <strong>.lrc</strong> pilihanmu. Kamu juga bisa membuka audio lokal dan liriknya sekaligus.']
  ]
 },
 {
  id:'type',label:['Text effects','Efek lirik'],icon:'M3 6V4h14v2m-7-2v16m-4 0h8m1-10h6m-3 0v10',
  title:['Give backing vocals their own space.','Beri ruang untuk vokal latar.'],
  lines:[
   ['With <strong>Vocal Echo</strong>, a backing phrase in parentheses can appear four times behind the main line. Set the color, spacing, blur and opacity so the lead stays readable.',
    '<strong>Vocal Echo</strong> mengenali bagian vokal latar dalam tanda kurung. Frasa itu muncul sebagai empat baris gema di belakang lirik utama. Atur warna, jarak, tingkat buram, dan transparansinya.'],
   ['Pick from <strong>15 lyric effects</strong>. Marker highlights the current word, Solo shows one word at a time and Still keeps the line steady.',
    'Pilih dari <strong>15 efek lirik</strong>. Stabilo menyorot kata yang sedang dinyanyikan, mode Per kata menampilkan satu kata setiap kali, dan Tenang menjaga baris tetap diam.'],
   ['Change the font, weight and spacing independently of the background. Scale the lyrics from <strong>50% to 200%</strong> for a desk or a distant TV.',
    'Ganti font, ketebalan, dan jarak huruf tanpa mengganti latar. Ukuran lirik bisa diatur dari <strong>50% sampai 200%</strong> agar terbaca di laptop maupun TV.']
  ]
 },
 {
  id:'theme',label:['Backgrounds','Latar'],icon:'M3 5h18v14H3zM3 16l6-6 6 6 3-3 3 3M16 8h.01',
  title:['Keep the words still while the colors move.','Latar bergerak, lirik tetap tenang.'],
  lines:[
   ['Choose from <strong>44 background options</strong>, including colors from the cover, Rain, eight Video styles, pastel colors, Brat and DJ &amp; Rave.',
    'Ada <strong>44 pilihan latar</strong>, termasuk warna dari sampul lagu, Hujan, delapan gaya Video, palet pastel, Brat, serta DJ &amp; Rave.'],
   ['Layer gradients and filters, then adjust their order and intensity. Choose <strong>Background only</strong> for a moving backdrop with steady lyrics. Reduce motion is also available.',
    'Gabungkan gradasi dan filter, lalu atur urutan serta intensitasnya. Pilih <strong>Hanya latar</strong> agar teks tetap tenang. Opsi Kurangi gerak juga tersedia.'],
   ['Press <strong>F11</strong> for fullscreen. In Pure Immersive, the controls fade away. Move the mouse to bring them back or press <strong>Q</strong> to adjust the look.',
    'Tekan <strong>F11</strong> untuk layar penuh. Dalam Pure Immersive, kontrol akan menghilang. Gerakkan mouse untuk menampilkannya lagi atau tekan <strong>Q</strong> untuk mengatur tampilan.']
  ]
 },
 {
  id:'mix',label:['Smart Mix','Smart Mix'],icon:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-4m4-6c1-1 2-2 4-2h3m-3-3 3 3-3 3',
  title:['Decide what changes with each line.','Atur apa yang berubah tiap baris.'],
  lines:[
   ['Keep a single background and alternate two text effects. Or let the background change with every verse while the font stays the same. Only selected items enter the mix.',
    'Pertahankan satu latar sambil menggilir dua efek teks. Atau ganti latar setiap bagian lagu sambil mempertahankan font. Hanya pilihan yang kamu centang yang masuk ke dalam mix.'],
   ['Choose a sequence, Smart Shuffle or weighted random to see favorites more often. Changes can follow a word, a line, a song, a beat or a timed interval.',
    'Coba mode Berurutan atau Smart Shuffle. Gunakan Acak berbobot agar pilihan favorit lebih sering muncul. Pergantian bisa mengikuti kata, baris, lagu, ketukan, atau interval waktu.'],
   ['Save a <strong>preset for a song</strong>. With automatic recall on, SELA brings that look back the next time it recognizes the track.',
    'Simpan <strong>preset per lagu</strong>. Aktifkan “Gunakan otomatis” agar SELA memakai tampilan itu lagi saat mengenali lagu yang sama.']
  ]
 },
 {
  id:'audio',label:['Visualizer','Visualizer'],icon:'M3 12h3l3-8 6 16 3-8h3',
  title:['Give instrumental tracks a visual rhythm.','Lagu tanpa lirik pun punya visual.'],
  lines:[
   ['Start with <strong>13 built-in templates</strong>. Auto can show a visualizer when lyrics are missing. Hybrid keeps the words above the visuals. Visualizer Only fills the screen with the design.',
    'Mulai dari <strong>13 template bawaan</strong>. Mode Otomatis menampilkan visualizer saat lirik tidak tersedia. Hybrid memadukannya dengan lirik. Mode Hanya visualizer menyembunyikan teks.'],
   ['In the editor, combine a spectrum, waveforms, particles, cover art and gradients. Preview the design in fullscreen or use DJ &amp; Rave for a beat-driven look.',
    'Di editor, susun spektrum, gelombang suara, partikel, sampul, dan gradasi dalam beberapa lapisan. Lihat hasilnya di layar penuh atau pilih DJ &amp; Rave untuk visual yang mengikuti ketukan.'],
   ['Optional <strong>Windows audio analysis</strong> responds to the default output, including other apps. It’s off by default. SELA processes sound in memory without saving a recording.',
    '<strong>Analisis audio Windows</strong> awalnya nonaktif. Saat diaktifkan, visual merespons keluaran suara utama, termasuk suara aplikasi lain. SELA memprosesnya di memori tanpa menyimpan rekaman.']
  ]
 },
 {
  id:'player',label:['Player & poster','Pemutar & poster'],icon:'M4 4h16v16H4zM10 8.5l5 3.5-5 3.5z',
  title:['Control playback and save a song poster.','Kendalikan musik, simpan posternya.'],
  lines:[
   ['See the cover, title, artist and progress together. Play, pause, skip or seek from SELA when the source player supports those controls.',
    'Lihat sampul, judul, artis, dan posisi lagu di satu tempat. Putar, jeda, pindah lagu, atau lompat ke bagian tertentu dari SELA jika pemutar asal mendukungnya.'],
   ['Check the volume label. <strong>SELA</strong> controls local audio and in-app streams. <strong>Windows</strong> changes the main output volume for all apps.',
    'Perhatikan label volume. <strong>SELA</strong> mengatur audio lokal dan streaming di dalam aplikasi. <strong>Windows</strong> mengubah volume keluaran utama untuk semua aplikasi.'],
   ['Use the current cover or choose your own image. Preview the poster with the title, artist and matching colors, then save a <strong>1080 × 1350 PNG</strong>.',
    'Gunakan sampul lagu atau pilih gambar sendiri. Lihat pratinjau poster dengan judul, artis, dan palet warna yang serasi, lalu simpan sebagai <strong>PNG 1080 × 1350</strong>.']
  ]
 }
]
export const featureList=topics.map(t=>t.label[0])
const wave=Array.from({length:73},(_,i)=>{
 const h=6+67*Math.abs(Math.cos(i*.24)*Math.sin(i*.81))+22*Math.abs(Math.sin(i*.12))
 return `<path d="M${3+i*6} ${(55-h/2).toFixed(1)}v${h.toFixed(1)}"/>`
}).join('')
const orbit=Array.from({length:120},(_,i)=>{
 const length=10+46*Math.pow(Math.cos(i*Math.PI/24),2)*Math.abs(Math.sin(i*.74))+7*Math.cos(i*.42)
 return `<path transform="rotate(${i*3})" d="M0 -69v-${length.toFixed(1)}"/>`
}).join('')
function illustration(id,tr,icon){
 if(id==='sync')return `<div class="syncArt">
 <span class="sampleLine">${tr('City lights in bloom','Kota berbunga cahaya')}</span>
 <div class="cueTrack" aria-hidden="true"><svg viewBox="0 0 438 110" preserveAspectRatio="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">${wave}</svg><i></i></div>
 <div class="cueTools" id="cueTools" hidden>
 <div><label for="cue">${tr('Lyric timing','Waktu lirik')}</label><output id="cueValue" for="cue"></output></div>
 <input id="cue" type="range" min="-20" max="20" step="1" value="0" aria-describedby="cueHint">
 <div class="cueScale"><span>−2 ${tr('s · later','dtk · lambat')}</span><button id="cueReset" type="button">Reset</button><span>+2 ${tr('s · earlier','dtk · awal')}</span></div>
 </div>
 <small id="cueHint">${tr('Silent demo · white marks the vocal, mint marks the lyric.','Simulasi tanpa audio · putih untuk vokal, hijau untuk lirik.')}</small>
 </div>`
 if(id==='type')return `<div class="echoArt" aria-hidden="true">${Array.from({length:4},()=>'<b>'+tr('again','lagi')+'</b>').join('')}<strong>${tr('Sing it again','Nyanyi lagi')}</strong></div>`
 if(id==='theme')return `<div class="themeArt" aria-hidden="true"><b>Brat</b><b>Editorial</b><b>Aura</b></div>`
 if(id==='mix')return `<div class="mixArt" aria-hidden="true">${[['Rain','Hujan','Marker','Stabilo'],['Aura','Aura','Echo','Gema'],['Rain','Hujan','Echo','Gema']].map(([a,b,c,d],n)=>`<div><small>0${n+1}</small><i></i><b>${tr(a,b)}</b><span>${tr(c,d)}</span></div>`).join('')}</div>`
 if(id==='audio')return `<div class="orbitArt" aria-hidden="true"><svg viewBox="-145 -145 290 290" stroke="currentColor" stroke-width="2.35" stroke-linecap="round">${orbit}<circle r="60" fill="#14102e" stroke-width="1"/></svg>${icon}</div>`
 return `<div class="posterArt" aria-hidden="true"><div><small>SELA　/　RUANG LIRIK</small>
 <svg viewBox="0 0 180 180"><defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#6346aa"/><stop offset=".7" stop-color="#ffb59f"/></linearGradient></defs>
 <path fill="url(#dusk)" d="M0 0h180v180H0z"/><circle cx="94" cy="97" r="37" fill="#ffdfad"/>
 <path d="M0 110Q36 78 74 108T180 82V180H0Z" fill="#97579c"/><path d="M0 106Q42 101 74 120T180 101V180H0Z" fill="#563983"/><path d="M0 154Q52 113 112 132T180 124V180H0Z" fill="#292044"/></svg>
 <b>Selepas Senja</b><span>Sela Studio</span></div></div>`
}
export function featureTour(tr,icon){
 return `<section id="features" aria-labelledby="featureTitle">
 <div class="eyebrow" id="fitur">01　/　${tr('FEATURES','FITUR UNGGULAN')}</div>
 <h2 id="featureTitle">${tr('One song, <em>many ways to see it.</em>','Satu lagu, <em>banyak tampilan.</em>')}</h2>
 <div class="tour" role="group" aria-labelledby="featureTitle">
 ${topics.map(({id,label,icon:path,title,lines},i)=>`
 <input type="radio" class="topic" name="feature" id="show-${id}" aria-controls="tour-${id}" ${i===0?'checked':''}>
 <label for="show-${id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>${tr(...label)}</label>
 <div id="tour-${id}" class="topicBody" role="region" aria-labelledby="title-${id}">
 <div class="tourArt">${illustration(id,tr,icon)}</div>
 <div class="tourCopy"><h3 id="title-${id}">${tr(...title)}</h3>${lines.map(pair=>'<p>'+tr(...pair)+'</p>').join('')}</div></div>`).join('')}
 </div></section>`
}
