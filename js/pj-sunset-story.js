/* PJ Golden Hour: scroll-synced sunlight and one-time, reversible-safe chapter motion.
   No external dependencies; no scroll hijacking, no analytics or other integrations changed. */
"use strict";
(() => {
  const root=document.documentElement;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const home=document.body.classList.contains("pj-story-home");
  const quote=document.body.classList.contains("pj-story-quote");
  const palette=["238,157,79","235,136,66","202,90,88","177,101,138","111,114,178"];
  const tones=["gold","amber","afterglow","dusk","twilight"];
  const progress=document.createElement("div");
  progress.className="pj-sky-progress";progress.setAttribute("aria-hidden","true");document.body.append(progress);
  const main=document.querySelector("main");
  const chapters=main?Array.from(main.children).filter(el=>el.matches("section,.content-grid,.info-band,.pricing-info,.faq,.cta-box,.price-grid,.pricing-table-wrap,.contact-layout,.contact-next,.contact-information,.pj-enquiry-section,.portfolio-showcase,.portfolio-grid,.pj-review-section,.review-section,.steps,.other,.hero,.grid")):[];
  chapters.forEach((el,index)=>{
    if(!el.dataset.pjTone)el.dataset.pjTone=tones[Math.min(4,Math.floor(index*5/Math.max(1,chapters.length)))];
  });
  const scene=document.querySelector(".golden-hour-scene");
  const hero=document.querySelector(".signature-hero");
  let queued=false,priorTone="";
  const toneRGB={gold:palette[0],amber:palette[1],afterglow:palette[2],dusk:palette[3],twilight:palette[4],warm:"240,184,117"};
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function update(){
    queued=false;
    const top=window.scrollY||0,h=window.innerHeight||1,range=Math.max(1,root.scrollHeight-h);
    root.style.setProperty("--pj-progress",(clamp(top/range,0,1)*100).toFixed(2)+"%");
    let tone="gold";
    for(const chapter of chapters){
      const r=chapter.getBoundingClientRect();
      if(r.top<=h*.40&&r.bottom>=0)tone=chapter.dataset.pjTone||tone;
    }
    if(tone!==priorTone){
      root.style.setProperty("--pj-story-rgb",toneRGB[tone]||palette[0]);priorTone=tone;
    }
    if(reduced.matches||document.hidden)return;
    if(hero){
      const r=hero.getBoundingClientRect();root.style.setProperty("--pj-hero-drift",(r.bottom>0?clamp(-r.top*.045,0,28):28)+"px");
    }
    if(scene){
      const r=scene.getBoundingClientRect();
      if(r.bottom>0&&r.top<h){const mobile=innerWidth<=740;root.style.setProperty("--pj-sun-height",(clamp((h/2-(r.top+r.height/2))*.06,mobile?-13:-27,mobile?13:27))+"px")}
    }
  }
  const requestUpdate=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
  addEventListener("scroll",requestUpdate,{passive:true});addEventListener("resize",requestUpdate,{passive:true});
  document.addEventListener("visibilitychange",requestUpdate);reduced.addEventListener?.("change",requestUpdate);
  if("ResizeObserver" in window&&main)new ResizeObserver(requestUpdate).observe(main);
  requestUpdate();
  if(reduced.matches||!("IntersectionObserver" in window))return;
  const selector=home?".golden-hour-copy,.section-heading,.service-entry,.work-card,.engine-visual,.engine-copy,.signature-price,.testimonial-grid,.faq-heading,.signature-faq details,.resource-list a,.final-cta .wrap":quote?".hero,.step,.other,.grid>.card,main.card":".page>h1,.page>.page-intro,.page>.contact-hero,.page>.portfolio-showcase,.page>.pricing-table-wrap,.page>.content-grid>.panel,.page>.price-grid>.price,.page>.info-band,.page>.pricing-info,.page>.cta-box,.page>.faq,.page>.contact-layout,.page>.contact-information,.page>.contact-next,.page>.pj-enquiry-section,.portfolio-card,.real-project";
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      if(!reduced.matches){entry.target.style.setProperty("--pj-story-delay",Math.min(Number(entry.target.dataset.pjOrder||0)%3,2)*65+"ms");entry.target.classList.add("pj-story-arrive")}
      observer.unobserve(entry.target);
    }
  },{threshold:.08,rootMargin:"0px 0px -5% 0px"});
  document.querySelectorAll(selector).forEach((element,index)=>{element.dataset.pjOrder=String(index);observer.observe(element)});
})();
