"use strict";
(() => {
  const menu=document.querySelector(".signature-menu"), nav=document.querySelector(".signature-nav");
  const setMenu=open=>{nav.classList.toggle("open",open);menu.setAttribute("aria-expanded",String(open));menu.querySelector("span").textContent=open?"Close":"Menu"};
  menu.addEventListener("click",()=>setMenu(menu.getAttribute("aria-expanded")!=="true"));
  nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>setMenu(false)));
  document.addEventListener("keydown",event=>{if(event.key==="Escape"&&menu.getAttribute("aria-expanded")==="true"){setMenu(false);menu.focus()}});
  window.matchMedia("(min-width: 741px)").addEventListener("change",event=>{if(event.matches)setMenu(false)});
  if("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches){
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("in-view");observer.unobserve(entry.target)}}),{threshold:.12});
    document.querySelectorAll(".reveal").forEach(element=>observer.observe(element));
  }
  const launch=document.querySelector("#pj-assistant-launch"), panel=document.querySelector("#pj-assistant-panel"), frame=panel.querySelector("iframe"), close=document.querySelector("#pj-assistant-close");
  launch.addEventListener("click",()=>{if(!frame.getAttribute("src"))frame.src=frame.dataset.src;panel.showModal();launch.setAttribute("aria-expanded","true");close.focus()});
  close.addEventListener("click",()=>panel.close());
  panel.addEventListener("close",()=>{launch.setAttribute("aria-expanded","false");launch.focus()});
  panel.addEventListener("click",event=>{if(event.target===panel)panel.close()});
  window.addEventListener("message",event=>{if(event.origin==="https://assistant.pjwebdev.online" && event.source===frame.contentWindow && event.data?.type==="pj-assistant-close" && panel.open)panel.close()});
  const reviews=document.querySelector("#pj-approved-reviews");
  function el(tag,text,className){const node=document.createElement(tag);if(className)node.className=className;node.textContent=text;return node;}
  function fallback(text){reviews.replaceChildren(el("p",text));reviews.setAttribute("aria-busy","false")}
  const timeout=new AbortController(),timer=setTimeout(()=>timeout.abort(),8000);
  fetch("https://chat.pjwebdev.online/api/reviews?source=website",{signal:timeout.signal,mode:"cors",headers:{"Accept":"application/json"}}).then(response=>{if(!response.ok)throw Error("Reviews unavailable");return response.json()}).then(data=>{
    let list=Array.isArray(data.reviews)?data.reviews:[];
    list=list.filter(review=>review&&typeof review.review_text==="string"&&review.review_text.trim());
    if(!list.length){fallback("No approved customer reviews are published yet. Explore the portfolio while feedback is being collected.");return}
    reviews.replaceChildren();
    list.slice(0,6).forEach(review=>{
      const card=el("article","","testimonial-card"),rating=Math.max(0,Math.min(5,Math.round(Number(review.rating)||0)));
      const stars=el("div","★".repeat(rating),"stars");stars.setAttribute("aria-label",rating+" out of 5 stars");
      card.append(stars,el("p",review.review_text),el("strong",String(review.reviewer_name||"Customer")));
      if(review.business_name)card.append(el("small",String(review.business_name)));
      reviews.append(card);
    });
    reviews.setAttribute("aria-busy","false");
  }).catch(()=>fallback("Customer feedback is temporarily unavailable. You can still explore our completed projects and showcases.")).finally(()=>clearTimeout(timer));
})();
