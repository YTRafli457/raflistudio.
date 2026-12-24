import {catalog,mark} from './tool-icons.js';
import {details,icons} from './model.js';
import {logos} from './logos.js';
export const e=(s='')=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const opt=(id,text,sel)=>`<option value="${e(id)}" ${id===sel?'selected':''}>${e(text)}</option>`;
export const glyph=k=>Object.hasOwn(icons,k)?icons[k]:e(k||'✳');
export const external='target="_blank" rel="noopener noreferrer"';
export function social(l){
 const path=Object.hasOwn(logos,l.icon)?logos[l.icon]:'';
 const followers=l.count!==''&&l.count!=null?`<small>${Number(l.count).toLocaleString('id-ID')} ${l.icon==='youtube'?'subscriber':'pengikut'}</small>`:'';
 const name=l.user&&l.icon!=='youtube'&&!l.user.startsWith('@')&&['tiktok','instagram','x','threads'].includes(l.icon)?'@'+l.user:l.user;
 return `<a class="social" href="${e(l.url)}" ${external}><i>${l.customIcon?`<img width="28" height="28" style="object-fit:contain" alt="" src="${e(l.customIcon)}">`:path?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`:'↗'}</i><span><b>${e(l.title)}</b>${name?`<small>${e(name)}</small>`:''}</span>${followers}<span aria-hidden="true">↗</span></a>`
}
function thumbnail(src,sizes){
 if(src==='/camera.webp'||src==='/mic.webp'){
  const camera=src==='/camera.webp',small=src.replace('.webp','-sm.webp');
  return 'src="'+src+'" srcset="'+small+' '+(camera?520:258)+'w, '+src+' '+(camera?790:440)+'w" sizes="'+(camera?'(max-width:740px) 64vw, 34vw':'(max-width:740px) 32vw, 18vw')+'"'
 }
 if(!src?.startsWith('/api/media?id=')||!/(jpg|png|webp)$/.test(src))return 'src="'+e(src)+'"';
 const path=e(src)+'&amp;w=';
 return 'src="'+path+'900" srcset="'+path+'260 260w, '+path+'480 480w, '+path+'900 900w" sizes="'+sizes+'"'
}
export const cover=w=>w.cover||w.after||w.media.find(m=>m.type==='image')?.src;
export function category(w,d){
 const c=d.categories.find(c=>c.id===w.category);
 return [c?.name,c?.subs.find(s=>s.id===w.sub)?.name].filter(Boolean).map(e).join(' / ')
}
export function appLogo(t){
 return t.src?`<img width="26" height="26" loading="lazy" src="${e(t.src)}&amp;w=260" alt="">`:mark(t.key)
}
export function workApps(w,d){
 return (w.apps||[]).map(key=>{
  if(Object.hasOwn(catalog,key))return {key,name:catalog[key].name};
  return d.software?.find(t=>!t.hidden&&!t.key&&'custom:'+t.id===key)
 }).filter(Boolean)
}
function appRow(w,d,mini=false){
 const apps=workApps(w,d);
 if(!apps.length)return '';
 if(mini)return `<span class="minitools" aria-label="${e(apps.map(t=>t.name).join(', '))}">${apps.slice(0,4).map(t=>`<span title="${e(t.name)}">${appLogo(t)}</span>`).join('')}${apps.length>4?'+'+(apps.length-4):''}</span>`;
 return `<section class="made"><h2>Dibuat dengan</h2><ul>${apps.map(t=>`<li>${appLogo(t)}<span>${e(t.name)}</span></li>`).join('')}</ul></section>`
}
export function tile(w,d){
 const src=w.thumbnail||cover(w);
 return `<a class="tile" data-cat="${w.category}" data-sub="${w.sub}" data-tags="${e(JSON.stringify(w.tags))}" data-year="${e(w.year)}" data-words="${e([w.title,w.desc,...w.tags].join(' '))}" href="/works/${w.id}">
 <div class="pic">${src?`<img ${thumbnail(src,'(max-width:740px) 89vw, 40vw')} alt="${e(w.title)}" loading="lazy" >`:`<strong>${glyph(d.categories.find(c=>c.id===w.category)?.icon)}</strong>`}</div>
 <div class="headline"><div><span class="kind">${category(w,d)}</span><strong data-en="${e(w.titleEn)}">${e(w.title)}</strong>${appRow(w,d,true)}</div><span class="go">→</span></div></a>`
}
export function objectStyle(o){
 return `left:${o.x}%;top:${o.y}%;width:${o.size}%;--angle:${o.angle}deg;opacity:${o.opacity/100};z-index:${o.z};--dist:${o.float}px;--speed:${o.speed}s`
}
export const object=(o,i)=>`<div class="prop ${o.mobile?'':'no-mobile'} ${o.desktop?'':'no-desktop'}" data-i="${i}" data-depth="${o.depth}" style="${objectStyle(o)};--i:${i}" ${o.hidden?'hidden':''}><div><img ${thumbnail(o.src,o.size<35?'(max-width:740px) 32vw, 18vw':'(max-width:740px) 75vw, 36vw')} alt="${e(o.label)}" draggable="false" fetchpriority="${i===0?'high':'auto'}"></div></div>`;
export function medium(m,i,w){
 const title=e(m.label||w.title),src=e(m.src);
 if(m.type==='image')return `<button class="photo" aria-label="Perbesar ${title}"><img src="${src}" alt="${title}" loading="${i?'lazy':'eager'}"></button>`;
 if(m.type==='audio')return `<div class="sound">${w.cover?`<img src="${e(w.cover)}" alt="">`:''}<div><b>${title}</b><div class="track"><button type="button" aria-label="Putar" class="play circle">▶</button><div class="wave"><canvas width="1000" height="100"></canvas><input aria-label="Posisi audio" type="range" min="0" max="1000" value="0"></div></div><div class="time"><output>0:00 / –:––</output><label>Volume <input aria-label="Volume audio" type="range" min="0" max="1" step=".05" value="1"></label></div><audio preload="metadata" controls src="${src}"></audio></div></div>`;
 if(m.type==='video')return `<video playsinline controls preload="metadata" ${w.cover?`poster="${e(w.cover)}"`:''} aria-label="${title}" src="${src}"></video>`;
 let youtube='';
 try{
 const u=new URL(m.src);
 const code=u.hostname==='youtu.be'?u.pathname.slice(1):/^(www\.|m\.)?youtube\.com$/.test(u.hostname)?(u.searchParams.get('v')||u.pathname.split('/')[2]):'';
 if(/^[\w-]{11}$/.test(code))youtube=`<iframe src="https://www.youtube-nocookie.com/embed/${code}" title="${title}" loading="lazy" allowfullscreen></iframe>`
 }catch{}
 return youtube+`<a class="btn" href="${src}" ${external}>${e(m.label||'Buka tautan')} ↗</a>`
}
export function detail(w,d){
 return `<article class="project" data-work="${e(w.id)}">
 <div class="eyebrow">${category(w,d)}</div><h1 data-en="${e(w.titleEn)}">${e(w.title)}</h1>
 ${w.tags.length?`<div class="chips">${w.tags.map(t=>`<a href="/works?tag=${encodeURIComponent(t)}">${e(t)}</a>`).join('')}</div>`:''}
 ${w.desc?`<p class="lead" data-en="${e(w.descEn)}">${e(w.desc)}</p>`:''}
 ${appRow(w,d)}
 ${w.before&&w.after?`<figure class="compare" style="--split:50%">
 <img loading="lazy" src="${e(w.after)}" alt="After · ${e(w.title)}">
 <img loading="lazy" src="${e(w.before)}" alt="Before · ${e(w.title)}">
 <span>Before</span><span>After</span><i aria-hidden="true">↔</i>
 <input type="range" min="0" max="100" value="50" aria-label="Before / After">
 </figure>`:''}
 ${w.cover&&!w.media.some(m=>['image','video','audio'].includes(m.type))?`<img src="${e(w.cover)}" alt="${e(w.title)}">`:''}
 <div class="media">${w.media.map((m,i)=>`<figure>${medium(m,i,w)}${m.label&&['image','video'].includes(m.type)?`<figcaption>${e(m.label)}</figcaption>`:''}</figure>`).join('')}</div>
 ${w.steps?.length?`<h2>Project <em>Timeline.</em></h2><ol class="milestones">${w.steps.map((t,i)=>`<li><small>${i+1} · ${e(t.when)}</small><h3>${e(t.title)}</h3><p>${e(t.info)}</p></li>`).join('')}</ol>`:''}
 ${w.bts?.length?`<h2>Behind <em>the Scenes.</em></h2><div class="media backstage">${w.bts.map(t=>`<figure><h3>${e(t.title)}</h3><p>${e(t.info)}</p>${t.photo?medium({type:'image',src:t.photo,label:t.title},1,w):''}${t.video?`<video controls playsinline preload="metadata" src="${e(t.video)}"></video>`:''}</figure>`).join('')}</div>`:''}
 ${Object.entries(details).map(([k,label])=>w[k]?`<div class="fact"><b>${label}</b><p>${e(w[k])}</p></div>`:'').join('')}
 </article>`
}
export const lightbox=`<dialog id="lightbox" aria-label="Galeri layar penuh"><div><button aria-label="Sebelumnya">←</button><span></span><button aria-label="Berikutnya">→</button><button aria-label="Tutup">×</button></div><img alt=""></dialog>`;
