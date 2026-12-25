/* Sci-fi motion interactions */
(() => {
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const progress=document.createElement('div');progress.id='scifi-progress';progress.innerHTML='<span></span>';document.body.append(progress);
 const bar=progress.firstElementChild;
 const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;bar.style.width=(max>0?scrollY/max*100:0)+'%'};
 addEventListener('scroll',update,{passive:true});update();
 const hero=document.querySelector('.cinematic-hero');
 if(hero){
  const top=document.createElement('div');top.className='scifi-hud scifi-hud-top';top.innerHTML='<i></i> SYSTEM ONLINE<br>UJ / PORTFOLIO';
  const bottom=document.createElement('div');bottom.className='scifi-hud scifi-hud-bottom';bottom.textContent='AIML • CREATIVE TECHNOLOGY • 2026';
  hero.append(top,bottom);
  if(!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){
   const visual=hero.querySelector('.hero-visual-space');
   hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;hero.style.setProperty('--pointer-x',(x*18)+'px');hero.style.setProperty('--pointer-y',(y*14)+'px');if(visual)visual.style.transform='translate3d('+(x*-12)+'px,'+(y*-9)+'px,0)'},{passive:true});
   hero.addEventListener('pointerleave',()=>{if(visual)visual.style.transform=''});
  }
 }
 if(!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  let last=0;document.addEventListener('pointermove',e=>{const now=performance.now();if(now-last<65||!e.target.closest('.cinematic-hero'))return;last=now;const s=document.createElement('span');s.className='scifi-spark';s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';document.body.append(s);setTimeout(()=>s.remove(),700)},{passive:true});
  document.querySelectorAll('.hero-buttons .btn,.contact-action').forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.transform='translate('+(e.clientX-r.left-r.width/2)*.045+'px,'+(e.clientY-r.top-r.height/2)*.12+'px)'},{passive:true});el.addEventListener('pointerleave',()=>el.style.transform='')});
 }
})();
