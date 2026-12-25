/* Gentle pointer depth and scroll atmosphere — no motion on touch/reduced-motion */
(() => {
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
 const hero=document.querySelector('.cinematic-hero');
 const visual=hero?.querySelector('.hero-visual-space');
 if(!hero||reduce||!fine)return;
 let tx=0,ty=0,x=0,y=0,raf=0;
 hero.addEventListener('pointermove',e=>{
  const r=hero.getBoundingClientRect();
  tx=((e.clientX-r.left)/r.width-.5);
  ty=((e.clientY-r.top)/r.height-.5);
  if(!raf)raf=requestAnimationFrame(function tick(){
   x+=(tx-x)*.075;y+=(ty-y)*.075;
   hero.style.setProperty('--apple-pointer-x',(x*10).toFixed(2)+'px');
   hero.style.setProperty('--apple-pointer-y',(y*8).toFixed(2)+'px');
   if(visual)visual.style.transform='translate3d('+(x*-9).toFixed(2)+'px,'+(y*-7).toFixed(2)+'px,0)';
   if(Math.abs(tx-x)+Math.abs(ty-y)>.001)raf=requestAnimationFrame(tick);else raf=0;
  });
 },{passive:true});
 hero.addEventListener('pointerleave',()=>{tx=0;ty=0;if(visual)visual.style.transform=''});
})();
