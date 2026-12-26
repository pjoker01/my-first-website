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

/* Mobile contact hub. Native links remain native, including all preview routes.
   Both contact methods are on demand instead of blocking the content. */
(() => {
  const body=document.body;
  const header=document.querySelector(".signature-header,.topbar,body.pj-story-quote > header");
  if(!header||typeof HTMLDialogElement==="undefined"||!HTMLDialogElement.prototype.showModal)return;
  const mobile=matchMedia("(max-width: 740px)");
  const navToggle=header.querySelector(".signature-menu,.menu-toggle");
  const whatsappSource=document.querySelector(".whatsapp-launch,.wa");
  const waHref=whatsappSource?.href||"https://wa.me/27610140065?text=Hi%20PJ%2C%20I%27d%20like%20to%20discuss%20a%20website.";
  const assistantSrc="https://assistant.pjwebdev.online/assistant?embed=true";
  const talk=document.createElement("button");
  talk.className="pj-mobile-talk";talk.type="button";talk.setAttribute("aria-label","Talk to PJ");talk.setAttribute("aria-haspopup","dialog");talk.setAttribute("aria-controls","pj-mobile-contact-sheet");talk.setAttribute("aria-expanded","false");
  talk.innerHTML='<span class="pj-talk-sun" aria-hidden="true"></span><span>Talk</span>';
  header.insertBefore(talk,navToggle||null);
  const sheet=document.createElement("dialog");
  sheet.id="pj-mobile-contact-sheet";sheet.className="pj-mobile-sheet";sheet.setAttribute("aria-labelledby","pj-mobile-contact-title");
  sheet.innerHTML='<div class="pj-mobile-sheet-head"><strong id="pj-mobile-contact-title">Talk to PJ</strong><button class="pj-mobile-dismiss" type="button" aria-label="Close contact options">×</button></div><div class="pj-mobile-choices"><button class="pj-mobile-action pj-mobile-primary" type="button" data-pj-chat><span>PJ Assistant<small>Ask about your website or SEO</small></span><span class="pj-mobile-arrow" aria-hidden="true">↗</span></button><a class="pj-mobile-action" data-pj-wa target="_blank" rel="noopener noreferrer"><span>WhatsApp<small>Chat directly with PJ</small></span><span class="pj-mobile-arrow" aria-hidden="true">↗</span></a><a class="pj-mobile-action" href="contact.html"><span>Contact details</span><span class="pj-mobile-arrow" aria-hidden="true">↗</span></a></div>';
  const wa=sheet.querySelector("[data-pj-wa]");wa.href=waHref;
  const chat=document.createElement("dialog");
  chat.id="pj-mobile-chat-dialog";chat.className="pj-mobile-chat";chat.setAttribute("aria-labelledby","pj-mobile-chat-title");
  chat.innerHTML='<div class="pj-mobile-sheet-head"><strong id="pj-mobile-chat-title">PJ Assistant</strong><button class="pj-mobile-dismiss" type="button" aria-label="Close PJ Assistant">×</button></div><iframe title="PJ Web Development Assistant" allow="microphone; autoplay; clipboard-write" referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  const frame=chat.querySelector("iframe");
  body.append(sheet,chat);
  const focusTalk=()=>{if(mobile.matches)talk.focus({preventScroll:true})};
  function closeOpenMenu(){
    if(navToggle?.getAttribute("aria-expanded")==="true"){
      const drawerClose=document.querySelector("#drawerClose");
      if(drawerClose&&document.querySelector("#drawer.open"))drawerClose.click();
      else navToggle.click();
    }
  }
  talk.addEventListener("click",()=>{
    closeOpenMenu();
    if(!sheet.open){sheet.showModal();talk.setAttribute("aria-expanded","true");sheet.querySelector(".pj-mobile-dismiss").focus()}
  });
  sheet.querySelector(".pj-mobile-dismiss").addEventListener("click",()=>sheet.close());
  sheet.querySelector("[data-pj-chat]").addEventListener("click",()=>{
    sheet.close();
    if(!frame.hasAttribute("src"))frame.src=assistantSrc;
    if(!chat.open){chat.showModal();chat.querySelector(".pj-mobile-dismiss").focus()}
  });
  chat.querySelector(".pj-mobile-dismiss").addEventListener("click",()=>chat.close());
  wa.addEventListener("click",()=>sheet.close());
  [sheet,chat].forEach(dialog=>{
    dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close()});
    dialog.addEventListener("close",()=>{talk.setAttribute("aria-expanded",String(sheet.open||chat.open));if(!sheet.open&&!chat.open)focusTalk()});
  });
  addEventListener("message",event=>{
    if(event.origin==="https://assistant.pjwebdev.online"&&event.source===frame.contentWindow&&event.data?.type==="pj-assistant-close"&&chat.open)chat.close();
  });
  // Ensure mobile drawer pages include the same primary routes as the homepage.
  const drawer=document.querySelector(".drawer-nav");
  if(drawer){
    const appendRoute=(path,label)=>{
      const existing=[...drawer.querySelectorAll("a[href]")].some(a=>a.getAttribute("href")?.replace(/^\.\/|^\//,"")===path);
      if(existing)return;
      const a=document.createElement("a");a.href=path;a.textContent=label;
      a.addEventListener("click",()=>document.querySelector("#drawerClose")?.click());
      drawer.append(a);
    };
    appendRoute("seo-services-pretoria.html","SEO");
    appendRoute("get-a-website.html","Start a project");
    appendRoute("contact.html","Contact");
    navToggle?.setAttribute("aria-controls","drawer");
    document.querySelector("#drawerClose")?.setAttribute("aria-label","Close menu");
  }
  if(navToggle&&!navToggle.hasAttribute("aria-label"))navToggle.setAttribute("aria-label","Menu");
  body.classList.add("pj-mobile-contact-ready");
})();
