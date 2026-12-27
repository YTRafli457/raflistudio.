// Inline the app's five SVG gestures. Native radio controls also work without scripts.
const drawings=[
 `<g transform="translate(-6 0)"><g class="look" fill="currentColor" stroke="none"><rect x="5.9" y="8.35" width="3.35" height="7.3" rx="1.675"/><rect x="14.75" y="8.35" width="3.35" height="7.3" rx="1.675"/></g>
 <g class="palm" fill="currentColor" stroke-width=".35"><path d="M27.4 11.2 25.8 9q-.65-1 .32-1.27.46-.1.85.4l1.19 1.12-1-4.11q-.26-1.27.91-1.1.37.06.5.68l.83 3.35-.23-4.56q-.04-1.19 1.03-.93.43.1.45.8l.28 4.5.63-3.96q.15-.98 1.03-.73.56.19.4 1.09l-.54 4.05 1.21-2.78q.43-.9 1.08-.41.37.3.12 1.02l-1.21 4c-.76 2.9-1.97 3.9-4.02 3.34-.98-.27-1.59-1.07-2.23-2.3Z"/>
 <path d="M34.9 1.8q1.25.46 1.77 1.73M35.5.28q2.05.68 2.8 2.8" stroke-width=".58" fill="none"/></g></g>`,
 `<g class="mood cry">
  <path d="M3 9q3 0 5-3m8 0q2 3 5 3M4 12q2.5 2 5 0m6 0q2.5 2 5 0M9 19q3-4 6 0"/>
  <g fill="#94d9ff" stroke="none"><path d="M5 13q-4 6 0 6t0-6"/><path d="M19 13q-4 6 0 6t0-6"/></g>
 </g>`,
 `<g class="mood cheer">
  <path stroke-width="2.3" d="M3 11q2.8-6.5 6 0m6 0q3-6.5 6 0M7 15q5 8 10 0"/>
  <path stroke="#ffa6cf" stroke-width="2.6" d="M2 15h1.5m17 0H22"/>
 </g>`,
 `<g class="mood shout">
  <path stroke-width="2.25" d="M4 5l5 3-5 2m16-5-5 3 5 2"/>
  <g class="mouth"><path fill="currentColor" d="M7 14q0-2 5-2t5 2q0 7-5 7t-5-7Z"/><path stroke="#fe80b9" stroke-width="2.8" d="M10 19q2-1.2 4 0"/></g>
  <path class="soundLines" d="M1 14h2m-1 5 2-1m17-4h2m-3 4 2 1"/>
 </g>`,
 `<g class="mood sleep">
  <path stroke-width="2.2" d="M2 12q3 4 6 0m5 0q3 4 6 0"/>
  <ellipse cx="10.5" cy="18" rx="1.3" ry="1.7" fill="currentColor" stroke="none"/>
  <path class="snore" stroke-width="1.45" d="M12 4h3l-3 4h3m3-7h4l-4 5h4"/>
 </g>`
]
const expressions=[
 ['Hi','Hai','A familiar wave at startup and between expressions.','Lambaian saat SELA dibuka dan di sela ekspresi lain.'],
 ['Teary','Galau','A little tear for a sad ballad.','Setetes air mata untuk balada yang sendu.'],
 ['Happy','Gembira','A bouncing smile for an upbeat pop song.','Senyum yang ikut melompat saat lagu pop ceria diputar.'],
 ['Cheering','Teriak','For high energy tracks like hardstyle. The shout is silent.','Saat musik sekencang hardstyle, SELA ikut berteriak tanpa suara.'],
 ['Sleep','Tidur','An occasional nap from 10 pm to 5 am, by your PC clock. Playback continues.','Sesekali tertidur pukul 22.00–04.59 mengikuti jam PC. Musik tetap berjalan.']
]
export function moodPreview(tr){
 return `<div class="moodPreview" role="group" aria-labelledby="mood-title">
 ${expressions.map(([en,id,desc,ket],i)=>`
 <input class="faceChoice" type="radio" name="sela-face" id="face-${i}" aria-describedby="face-note-${i}" ${i===0?'checked':''}>
 <label for="face-${i}">${tr(en,id)}</label>
 <div class="faceStage">
 <div class="faceArt"><svg width="90" height="90" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[i]}</svg></div>
 <p id="face-note-${i}">${tr(desc,ket)}</p>
 </div>`).join('')}
 </div>`
}
