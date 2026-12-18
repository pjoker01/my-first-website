/* PJ cinematic scroll choreography — progressive enhancement, reduced-motion aware. */
(function(){
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body=document.body;
  var progress=document.createElement('div');
  progress.className='pj-scroll-progress';
  progress.setAttribute('aria-hidden','true');
  progress.innerHTML='<span></span>';
  body.appendChild(progress);
  var bar=progress.firstElementChild;
  var sections=Array.prototype.slice.call(document.querySelectorAll('.home-main > section, .home-strip, .pj-innovation, .page-footer'));
  sections.forEach(function(section,index){
    if(!section.classList.contains('pj-cinematic-hero'))section.classList.add('pj-reveal');
    var children=section.querySelectorAll('.home-service,.home-solution,.home-project,.home-price,.home-feature-row,.home-faq-list details,.home-strip-item,.pj-testimonial-card');
    Array.prototype.forEach.call(children,function(card,i){
      card.classList.add('pj-reveal');
      card.setAttribute('data-pj-delay',String(i%4));
    });
    if(index>0&&!section.querySelector('.pj-scene-glow')&&section.classList.contains('home-section')){
      var glow=document.createElement('span');glow.className='pj-scene-glow';glow.setAttribute('aria-hidden','true');section.appendChild(glow);
    }
  });
  if(reduce){sections.forEach(function(section){section.classList.add('is-visible');section.querySelectorAll('.pj-reveal').forEach(function(node){node.classList.add('is-visible')})});return;}
  body.classList.add('pj-cinematic-ready');
  if('IntersectionObserver' in window){
    var observer=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
      });
    },{threshold:.12,rootMargin:'0px 0px -7% 0px'});
    document.querySelectorAll('.pj-reveal').forEach(function(node){observer.observe(node)});
  }else{
    document.querySelectorAll('.pj-reveal').forEach(function(node){node.classList.add('is-visible')});
  }
  var ticking=false;
  function update(){
    var max=document.documentElement.scrollHeight-window.innerHeight;
    bar.style.width=(max>0?Math.min(100,window.scrollY/max*100):0)+'%';
    ticking=false;
  }
  function onScroll(){if(!ticking){ticking=true;window.requestAnimationFrame(update)}}
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll,{passive:true});
  update();
  // Gentle pointer parallax on the hero artwork; never interferes with touch or scrolling.
  var visual=document.querySelector('.pj-orbit-visual');
  if(visual&&window.matchMedia('(hover:hover) and (pointer:fine)').matches){
    var frame=0;
    visual.addEventListener('pointermove',function(event){
      if(frame)return;
      frame=window.requestAnimationFrame(function(){
        var rect=visual.getBoundingClientRect();
        var x=(event.clientX-rect.left)/rect.width-.5;
        var y=(event.clientY-rect.top)/rect.height-.5;
        visual.style.setProperty('--pj-pointer-x',(x*10).toFixed(2)+'px');
        visual.style.setProperty('--pj-pointer-y',(y*8).toFixed(2)+'px');
        visual.querySelectorAll('.pj-holo-card').forEach(function(card,i){
          card.style.translate=(x*(i===0?7:12)).toFixed(1)+'px '+(y*(i===0?5:8)).toFixed(1)+'px';
        });
        frame=0;
      });
    });
    visual.addEventListener('pointerleave',function(){
      visual.querySelectorAll('.pj-holo-card').forEach(function(card){card.style.translate=''});
    });
  }
})();
