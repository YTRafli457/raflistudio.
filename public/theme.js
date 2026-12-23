(()=>{
 const root=document.documentElement;
 let saved;
 try{saved=localStorage.getItem('rafli-color')}catch{}
 const apply=v=>{root.dataset.theme=v;const btn=document.getElementById('mode');if(btn)btn.title=btn.ariaLabel=v==='light'?'Pakai mode gelap':'Pakai mode terang'};
 apply(saved==='light'?'light':'dark');
 document.addEventListener('DOMContentLoaded',()=>{apply(root.dataset.theme);document.getElementById('mode')?.addEventListener('click',()=>{apply(root.dataset.theme==='light'?'dark':'light');try{localStorage.setItem('rafli-color',root.dataset.theme)}catch{}window.dispatchEvent(new Event('palette'))})});
})();

try{
 if(location.pathname==='/'&&!location.hash&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem('studio-intro')){
  sessionStorage.setItem('studio-intro','1');document.documentElement.classList.add('first-look')
 }
}catch{}
