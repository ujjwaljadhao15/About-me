/* Premium motion interactions — progressive enhancement only */
(() => {
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const loader=document.getElementById('site-loader');
 const percentNode=document.getElementById('loader-percent');
 const progressNode=document.getElementById('loader-progress');
 let progress=1, loaded=document.readyState==='complete', start=performance.now();
 const paint=()=>{if(percentNode)percentNode.textContent=progress+'%';if(progressNode)progressNode.style.width=progress+'%'};
 paint();
 const finishLoad=()=>{loaded=true};
 if(!loaded)addEventListener('load',finishLoad,{once:true});
 // Show a smooth 1–100 count; hold at 90% until the browser's load event.
 const progressTimer=setInterval(()=>{
   const elapsed=performance.now()-start;
   const target=loaded?100:Math.min(90,1+Math.floor(elapsed/85));
   if(progress<target){progress=Math.min(target,progress+Math.max(1,Math.ceil((target-progress)/5)));paint();}
   if(loaded&&progress>=100&&elapsed>900){clearInterval(progressTimer);setTimeout(()=>loader&&loader.classList.add('is-hidden'),250);}
 },45);
 setTimeout(()=>{loaded=true},12000);
 const cursor=document.querySelector('.custom-cursor');
 if(cursor&&!reduceMotion&&matchMedia('(hover: hover) and (pointer: fine)').matches){let x=innerWidth/2,y=innerHeight/2,raf=0;document.addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;cursor.classList.add('is-visible');if(!raf)raf=requestAnimationFrame(()=>{cursor.style.left=x+'px';cursor.style.top=y+'px';raf=0})},{passive:true});document.addEventListener('pointerover',e=>{if(e.target.closest('a,button,[role="button"],input,textarea'))cursor.classList.add('is-hover')});document.addEventListener('pointerout',e=>{if(e.target.closest('a,button,[role="button"],input,textarea'))cursor.classList.remove('is-hover')});document.addEventListener('pointerleave',()=>cursor.classList.remove('is-visible'))}
 const targets=document.querySelectorAll('.section-title,.about-text,.info-card,.skill-card,.project-card,.contact-info,.contact-form');targets.forEach((el,i)=>el.style.setProperty('--reveal-delay',(i%4)*85+'ms'));
 if(!reduceMotion&&'IntersectionObserver'in window){const observer=new IntersectionObserver((entries,obs)=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');obs.unobserve(entry.target)}}),{threshold:.12,rootMargin:'0px 0px -35px 0px'});targets.forEach(el=>{el.classList.add('reveal');observer.observe(el)})}else targets.forEach(el=>el.classList.add('visible'));
 if(matchMedia('(hover: hover) and (pointer: fine)').matches&&!reduceMotion)document.querySelectorAll('.project-card').forEach(card=>{card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;card.style.setProperty('--pointer-x',px*100+'%');card.style.setProperty('--pointer-y',py*100+'%');card.style.transform='perspective(900px) rotateX('+((.5-py)*7)+'deg) rotateY('+((px-.5)*8)+'deg) translateY(-5px)';card.classList.add('is-tilting')},{passive:true});card.addEventListener('pointerleave',()=>{card.style.transform='';card.classList.remove('is-tilting')})});
})();
