import './experience.js';
import {en} from './language.js';
import './interactions.js';
import './extras.js';
import {players} from './player.js';
import {floaters} from './art.js';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const header=$('header'),nav=$('#nav'),hamburger=$('#hamburger');
function menu(open){nav.classList.toggle('open',open);hamburger.setAttribute('aria-expanded',String(open))}
hamburger.onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#hamburger'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
if(document.body.dataset.preview)document.addEventListener('submit',ev=>{ev.preventDefault();ev.stopImmediatePropagation()},true);
function track(){
 header.classList.toggle('scrolled',scrollY>6);
 const contact=$('#nav a[href="#kontak"]');
 if(contact){
 const rect=$('#kontak').getBoundingClientRect();
 const inView=rect.top<innerHeight*.56&&rect.bottom>innerHeight*.35;
 contact.classList.toggle('active',inView);$('nav [aria-current]').classList.toggle('active',!inView)
 }
}
addEventListener('scroll',track,{passive:true});track();
if($('#copy'))$('#copy').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(b.dataset.mail);b.textContent=en?'Email copied ✓':'Email disalin ✓'}catch{b.textContent=en?'Copy failed. Please retry.':'Gagal menyalin. Coba lagi.'}};
if($('.stage'))floaters($('.stage'));
if($('.signal'))import('./signal.js').then(({animateSignal})=>animateSignal($('.signal')));
players(document);
const enter=(el,i=0)=>{
 if(reduced.matches||!el.animate)return;
 el.animate([{opacity:0,translate:'0 24px',filter:'blur(6px)'},{opacity:1,translate:'0 0',filter:'none'}],{duration:700,delay:Math.min(i,3)*65,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})
};
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>{let i=0;for(const item of entries)if(item.isIntersecting){io.unobserve(item.target);enter(item.target,i++)}});
 all('.reveal,.collection .tile,.media figure').forEach(e=>io.observe(e))
}
if($('#gallery')){
 const gallery=$('#gallery'),cards=all('.tile'),params=new URLSearchParams(location.search),q=$('#q'),sort=$('#sort'),tag=$('#tag'),sub=$('#sub');
 let cat=all('#filters a').find(a=>a.dataset.key===params.get('cat'))?.dataset.key||'';
 const assign=(el,key)=>{el.value=params.get(key)||'';if(el.selectedIndex<0)el.value=''};
 q.value=params.get('q')||'';assign(sort,'sort');assign(tag,'tag');assign(sub,'sub');
 const subs=all('#sub option[data-parent]');
 function render(animate=true){
  const options=subs.filter(o=>o.dataset.parent===cat),old=sub.value;
  sub.replaceChildren(sub.options[0],...options);sub.hidden=!options.length;
  if(options.some(o=>o.value===old))sub.value=old;
  all('#filters a').forEach(a=>a.setAttribute('aria-current',a.dataset.key===cat?'true':'false'));
  const list=cards.filter(c=>(!cat||c.dataset.cat===cat)&&(!sub.value||c.dataset.sub===sub.value)&&(!tag.value||JSON.parse(c.dataset.tags).includes(tag.value))&&(c.dataset.words+' '+c.textContent).toLowerCase().includes(q.value.trim().toLowerCase()));
  if(sort.value==='az')list.sort((a,b)=>a.querySelector('.headline strong').textContent.localeCompare(b.querySelector('.headline strong').textContent,'id'));
  else if(sort.value)list.sort((a,b)=>((+a.dataset.year||0)-(+b.dataset.year||0))*(sort.value==='old'?1:-1));
  gallery.replaceChildren(...list);$('#count').textContent=list.length+(en?(list.length===1?' project':' projects'):' karya');$('#empty').hidden=!!list.length;
  if(animate)list.slice(0,12).forEach(enter);
  const p=new URLSearchParams();
  for(const [k,v] of Object.entries({cat,sub:sub.value,q:q.value,sort:sort.value,tag:tag.value}))if(v)p.set(k,v);
  if(window.self===window.top)history.replaceState(null,'','/works'+(p.size?'?'+p:''))
 }
 all('#filters a').forEach(a=>a.onclick=e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();cat=a.dataset.key;sub.value='';tag.value='';render()});
 sub.onchange=tag.onchange=sort.onchange=()=>render();
 q.oninput=()=>render(false);
 for(const id of ['grid','list'])$('#'+id).onclick=()=>{
  gallery.classList.toggle('list',id==='list');all('.layout button').forEach(b=>{b.classList.toggle('chosen',b.id===id);b.setAttribute('aria-pressed',String(b.id===id))});[...gallery.children].slice(0,8).forEach(enter)
 };
 render(false)
}
if(location.hash==='#tentang')location.replace('/about');
if(location.hash.startsWith('#karya/')){
 const a=['Voice Actor','Meme','Desain Grafis','Fotografi','Videografi','Video Editing','Lainnya'].map(encodeURIComponent).indexOf(location.hash.slice(7));
 location.replace('/works?cat='+(['voice','creative','design','photo','video','video','creative'][a]||''))
}

const letter=$('#letter');
if(letter){
 const brief=$('#brief');
 brief.oninput=()=>brief.setCustomValidity('');
 letter.onsubmit=event=>{
  event.preventDefault();
  if(!brief.value.trim()){
   brief.setCustomValidity(en?'Please enter your message.':'Tulis pesanmu dulu.');brief.reportValidity();return
  }
  const via=(event.submitter||letter.querySelector('button')).dataset;
  const name=$('#sender').value.trim(),reply=$('#reply').value.trim();
  const message=[(en?'Hi Rafli, I’m ':'Halo Rafli, aku ')+name+'.','',brief.value.trim()];
  if($('#service')){
   const fields=[['Jasa',$('#service').selectedOptions[0].text],['Anggaran',$('#budget').value],['Target',$('#due').value]]
   message.push('',...fields.filter(x=>x[1]).map(x=>x.join(' · ')))
  }
  if(reply)message.push('',(en?'Reply to: ':'Email untuk balasan: ')+reply);
  const body=encodeURIComponent(message.join('\r\n'));
  if(via.web)location.assign('https://web.whatsapp.com/send?phone='+via.web+'&text='+body);
  else if(via.wa)location.assign('https://wa.me/'+via.wa+'?text='+body);
  else location.href='mailto:'+via.email+'?subject='+encodeURIComponent((en?'Collaboration with ':'Kolaborasi dengan ')+name)+'&body='+body
 };
 $('#direct').hidden=true;
 letter.hidden=false
}
