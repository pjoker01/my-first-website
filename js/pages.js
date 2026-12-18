const canvas=document.getElementById("space");
if(!canvas){console.warn("PJ pages: #space canvas not found; skipping background animation.");}
else{
  const reduceMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduceMotion){canvas.style.display="none";}
  else{
    const ctx=canvas.getContext("2d");
    let stars=[],shooters=[],w=0,h=0,dpr=1,raf=0,lastFrame=0;
    function resize(){
      dpr=Math.min(window.devicePixelRatio||1,1.5);
      w=window.innerWidth;h=window.innerHeight;
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      canvas.style.width=w+"px";canvas.style.height=h+"px";
      ctx.setTransform(dpr,0,0,dpr,0,0);
      stars=Array.from({length:Math.min(110,Math.floor(w*h/10000))},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.25+.25,p:Math.random()*6.28}));
    }
    function draw(now){
      raf=0;
      if(document.hidden)return;
      if(now-lastFrame<32){raf=requestAnimationFrame(draw);return;}
      lastFrame=now;
      ctx.clearRect(0,0,w,h);
      stars.forEach(s=>{s.p+=.012;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fillStyle="rgba(255,238,201,"+(.18+Math.abs(Math.sin(s.p))*.5)+")";ctx.fill()});
      if(Math.random()<.012)shooters.push({x:w+50,y:Math.random()*h*.7,vx:-7,vy:2.5,len:75,life:1});
      shooters.forEach(s=>{s.x+=s.vx;s.y+=s.vy;s.life-=.025;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x+s.len,s.y-s.len*.22);ctx.strokeStyle="rgba(255,218,160,"+Math.max(0,s.life)*.65+")";ctx.stroke()});
      shooters=shooters.filter(s=>s.life>0&&s.x>-200);
      raf=requestAnimationFrame(draw);
    }
    function start(){if(!document.hidden&&!raf)raf=requestAnimationFrame(draw);}
    function stop(){if(raf){cancelAnimationFrame(raf);raf=0;}}
    resize();
    window.addEventListener("resize",resize,{passive:true});
    document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
    start();
  }
}
const toggle=document.getElementById("menuToggle"),drawer=document.getElementById("drawer"),backdrop=document.getElementById("drawerBackdrop"),close=document.getElementById("drawerClose");function menu(open){drawer.classList.toggle("open",open);backdrop.classList.toggle("open",open);toggle.setAttribute("aria-expanded",open);drawer.setAttribute("aria-hidden",!open);document.body.style.overflow=open?"hidden":""}toggle.onclick=()=>menu(true);close.onclick=()=>menu(false);backdrop.onclick=()=>menu(false);document.querySelectorAll(".drawer-nav a").forEach(a=>a.onclick=()=>menu(false));addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)});document.querySelectorAll('a[href$=".html"]').forEach(a=>a.addEventListener("click",e=>{const href=a.getAttribute("href");if(!href.startsWith("#")){e.preventDefault();document.body.classList.add("leaving");setTimeout(()=>location.href=href,180)}}));

// PJ Assistant opens inside the current page instead of navigating away.
(function(){
  const assistantUrl="https://assistant.pjwebdev.online/assistant?embed=true";
  const modal=document.createElement("div");
  modal.className="assistant-modal";
  modal.innerHTML='<div class="assistant-modal-backdrop"></div><section class="assistant-panel" role="dialog" aria-modal="true" aria-label="PJ Assistant"><div class="assistant-head"><div class="assistant-head-title"><span class="assistant-head-icon">✦</span><span>PJ Assistant</span></div><button class="assistant-close" type="button" aria-label="Close PJ Assistant">×</button></div><iframe class="assistant-frame" title="PJ Assistant" src="'+assistantUrl+'"></iframe></section>';
  document.body.appendChild(modal);
  const frame=modal.querySelector(".assistant-frame");
  function openAssistant(e){e.preventDefault();modal.classList.add("open");document.body.dataset.assistantOpen="1";}
  function closeAssistant(){modal.classList.remove("open");document.body.dataset.assistantOpen="0";}
  window.addEventListener("message",function(event){if(event.origin==="https://assistant.pjwebdev.online"&&event.data&&event.data.type==="pj-assistant-close")closeAssistant();});
  document.querySelectorAll('a[href="'+assistantUrl+'"],a[data-assistant]').forEach(a=>a.addEventListener("click",openAssistant));
  modal.querySelector(".assistant-close").addEventListener("click",closeAssistant);
  modal.querySelector(".assistant-modal-backdrop").addEventListener("click",closeAssistant);
  addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("open"))closeAssistant()});
})();

/* PJ shared cinematic scroll choreography across every public page. */
(function(){
 'use strict';
 var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 var bar=document.querySelector('.pj-global-progress');
 if(!bar&&!document.querySelector('.home-main')){bar=document.createElement('div');bar.className='pj-global-progress';bar.setAttribute('aria-hidden','true');bar.innerHTML='<span></span>';document.body.appendChild(bar);}
 var fill=bar&&bar.firstElementChild,ticking=false;
 function progress(){if(fill){var d=document.documentElement,max=d.scrollHeight-innerHeight;fill.style.width=(max>0?Math.min(100,scrollY/max*100):0)+'%';}ticking=false;}
 function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(progress);}}
 window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll,{passive:true});progress();
 if(reduce)return;
 var selectors=['.page > .page-kicker','.page > h1','.page > .page-intro','.page > .content-grid','.page > .info-band','.page > .pricing-info','.page > .price-grid','.page > .faq','.page > .cta-box','.page > .contact-layout','.page > .contact-next','.home-main > section'];
 document.querySelectorAll(selectors.join(',')).forEach(function(el){el.classList.add('pj-reveal');});
 document.querySelectorAll('.panel,.price,.contact-card,.home-service,.home-solution,.home-project,.home-faq-list details').forEach(function(el,i){el.classList.add('pj-reveal-child');el.style.setProperty('--pj-delay',(Math.min(i%6,5)*65)+'ms');});
 if(!('IntersectionObserver' in window)){document.querySelectorAll('.pj-reveal,.pj-reveal-child').forEach(function(el){el.classList.add('pj-in-view')});return;}
 var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add('pj-in-view');observer.unobserve(entry.target);}});},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 document.querySelectorAll('.pj-reveal,.pj-reveal-child').forEach(function(el){observer.observe(el);});
})();
