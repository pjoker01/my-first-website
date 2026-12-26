/* Signature design deliberately uses a static ambient background. */
const toggle=document.getElementById("menuToggle"),drawer=document.getElementById("drawer"),backdrop=document.getElementById("drawerBackdrop"),close=document.getElementById("drawerClose");function menu(open){drawer.classList.toggle("open",open);backdrop.classList.toggle("open",open);toggle.setAttribute("aria-expanded",open);drawer.setAttribute("aria-hidden",!open);document.body.style.overflow=open?"hidden":""}toggle.onclick=()=>menu(true);close.onclick=()=>menu(false);backdrop.onclick=()=>menu(false);document.querySelectorAll(".drawer-nav a").forEach(a=>a.onclick=()=>menu(false));addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)});document.querySelectorAll('a[href$=".html"]').forEach(a=>a.addEventListener("click",e=>{const href=a.getAttribute("href");if(!href.startsWith("#")&&!a.target&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&e.button===0){/* preserve native navigation */}}));

// PJ Assistant opens inside the current page instead of navigating away.
(function(){
  const assistantUrl="https://assistant.pjwebdev.online/assistant?embed=true";
  const modal=document.createElement("div");
  modal.className="assistant-modal";
  modal.innerHTML='<div class="assistant-modal-backdrop"></div><section class="assistant-panel" role="dialog" aria-modal="true" aria-label="PJ Assistant"><div class="assistant-head"><div class="assistant-head-title"><span class="assistant-head-icon">✦</span><span>PJ Assistant</span></div><button class="assistant-close" type="button" aria-label="Close PJ Assistant">×</button></div><iframe class="assistant-frame" title="PJ Assistant" data-src="'+assistantUrl+'"></iframe></section>';
  document.body.appendChild(modal);
  const frame=modal.querySelector(".assistant-frame");
  function openAssistant(e){e.preventDefault();if(!frame.getAttribute("src"))frame.src=frame.dataset.src;modal.classList.add("open");document.body.dataset.assistantOpen="1";}
  function closeAssistant(){modal.classList.remove("open");document.body.dataset.assistantOpen="0";}
  window.addEventListener("message",function(event){if(event.origin==="https://assistant.pjwebdev.online"&&event.data&&event.data.type==="pj-assistant-close")closeAssistant();});
  document.querySelectorAll('a[href="'+assistantUrl+'"],a[data-assistant]').forEach(a=>a.addEventListener("click",openAssistant));
  modal.querySelector(".assistant-close").addEventListener("click",closeAssistant);
  modal.querySelector(".assistant-modal-backdrop").addEventListener("click",closeAssistant);
  addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("open"))closeAssistant()});
})();

