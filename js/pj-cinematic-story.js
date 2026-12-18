/* PJ WebGL cinematic cosmos + scroll-story controller.
   Procedural WebGL planet, volumetric-style nebula, starfield and orbital paths.
   No SVG planet illustration or third-party runtime dependency. */
(function(){
 'use strict';
 var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 var canvas=document.createElement('canvas');
 canvas.className='pj-cosmos-canvas';canvas.setAttribute('aria-hidden','true');
 document.body.insertBefore(canvas,document.body.firstChild);
 var gl=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power'})||canvas.getContext('experimental-webgl');
 if(gl){
  var vertex='attribute vec2 p;varying vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var fragment='precision highp float;varying vec2 vUv;uniform vec2 uResolution;uniform float uTime;uniform float uScroll;uniform float uMotion;'+
  'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}'+
  'float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);float n=mix(mix(mix(hash(i.xy),hash(i.xy+vec2(1.,0.)),f.x),mix(hash(i.xy+vec2(0.,1.)),hash(i.xy+vec2(1.,1.)),f.x),f.y),mix(mix(hash(i.xy+i.zz),hash(i.xy+i.zz+vec2(1.,0.)),f.x),mix(hash(i.xy+i.zz+vec2(0.,1.)),hash(i.xy+i.zz+vec2(1.,1.)),f.x),f.y),f.z);return n;}'+
  'float fbm(vec3 p){float v=0.,a=.52;for(int i=0;i<5;i++){v+=noise(p)*a;p*=2.03;a*=.49;}return v;}'+
  'mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}'+
  'void main(){vec2 uv=(vUv-.5)*vec2(uResolution.x/uResolution.y,1.);float t=uTime*uMotion;float scroll=uScroll;'+
  'vec3 col=vec3(.012,.012,.022);float neb=fbm(vec3(uv*3.1+vec2(.0,scroll*.22),t*.018));float cloud=fbm(vec3(uv*5.8+vec2(t*.012,-scroll*.12),2.));'+
  'float haze=smoothstep(.22,.82,neb)*.42+smoothstep(.35,.8,cloud)*.12;col+=vec3(.42,.19,.12)*haze*exp(-abs(uv.y+.06)*2.0);col+=vec3(.17,.12,.20)*haze*.55*exp(-abs(uv.x+.45)*2.);'+
  'vec2 center=vec2(.17*sin(scroll*.9),.06+0.035*cos(scroll*.7));vec2 q=uv-center;float star=0.;vec2 grid= floor((uv+vec2(scroll*.012,0.))*vec2(230.,170.));float rnd=hash(grid);float d=length(fract((uv+vec2(scroll*.012,0.))*vec2(230.,170.))-.5);star+=(1.-smoothstep(0.,.035,d))*step(.996,rnd);float tw=.5+.5*sin(t*1.3+rnd*30.);col+=vec3(1.,.78,.55)*star*(.35+.65*tw);'+
  'vec3 ro=vec3(0.,0.,3.35);vec3 rd=normalize(vec3(q*1.85,-1.95));float a=dot(rd,rd),b=2.*dot(ro,rd),c=dot(ro,ro)-.91;float disc=b*b-4.*a*c;'+
  'if(disc>0.){float dist=(-b-sqrt(disc))/(2.*a);if(dist>0.){vec3 pos=ro+rd*dist;vec3 n=normalize(pos);n.xz=rot(t*.025+scroll*.8)*n.xz;n.xy=rot(.22)*n.xy;float land=fbm(n*5.2+vec3(0.,t*.012,0.));float ridges=fbm(n*13.);float bands=smoothstep(.36,.76,land*.72+ridges*.28);vec3 base=mix(vec3(.19,.075,.10),vec3(.74,.31,.18),bands);base=mix(base,vec3(.92,.59,.32),smoothstep(.58,.88,ridges)*.34);vec3 light=normalize(vec3(-.65,.8,.85));float diff=max(dot(n,light),0.);float rim=pow(1.-max(dot(n,normalize(-rd)),0.),2.4);float shade=.22+.9*diff;base*=shade;col=mix(col,base,1.);col+=vec3(1.,.48,.22)*rim*.32;}}'+
  'float atmo=exp(-abs(length(q)-.96)*23.);col+=vec3(1.,.46,.22)*atmo*.42;'+
  'vec3 rr=rd;rr.xz=rot(-.42+scroll*.14)*rr.xz;float den=dot(vec3(0.,1.,0.),rr);if(abs(den)>.0001){float rt=-ro.y/den;vec3 rp=ro+rr*rt;float radius=length(rp.xz);float ring=exp(-pow((radius-1.24)/.028,2.))+exp(-pow((radius-1.52)/.018,2.))*.65;float fade=(1.-smoothstep(.2,2.5,rt));float stripe=.55+.45*sin(radius*85.+fbm(rp*8.)*9.);col+=vec3(1.,.55,.27)*ring*stripe*fade*.24;}'+
  'float vign=1.-smoothstep(.38,.95,length(uv*vec2(.82,1.)));col*=.64+.36*vign;col=pow(max(col,0.),vec3(.92));gl_FragColor=vec4(col,.92);}';
  function shader(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null;}return s;}
  var vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment);
  if(vs&&fs){var program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
   if(gl.getProgramParameter(program,gl.LINK_STATUS)){
    gl.useProgram(program);var buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    var loc=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    var res=gl.getUniformLocation(program,'uResolution'),time=gl.getUniformLocation(program,'uTime'),scrollLoc=gl.getUniformLocation(program,'uScroll'),motion=gl.getUniformLocation(program,'uMotion');
    var start=performance.now(),scrollValue=0,raf=0;
    function resize(){var dpr=Math.min(window.devicePixelRatio||1,1.35);var w=Math.max(1,Math.floor(innerWidth*dpr)),h=Math.max(1,Math.floor(innerHeight*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);gl.uniform2f(res,w,h);}}
    function draw(now){resize();gl.uniform1f(time,(now-start)/1000);gl.uniform1f(scrollLoc,scrollValue);gl.uniform1f(motion,reduce?0.:1.);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(!reduce)raf=requestAnimationFrame(draw);}
    resize();draw(start);
    window.addEventListener('resize',resize,{passive:true});
    window.addEventListener('scroll',function(){scrollValue=window.scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)*6.28;if(reduce)draw(performance.now());},{passive:true});
    document.addEventListener('visibilitychange',function(){if(document.hidden){cancelAnimationFrame(raf);}else if(!reduce){raf=requestAnimationFrame(draw);}});
   }
  }
 }
 // Scene choreography: each section is treated as a chapter; focus follows the viewport.
 var sections=Array.prototype.slice.call(document.querySelectorAll('.home-main > section, main > section'));
 sections.forEach(function(section,index){
   section.classList.add('pj-story-chapter');
   var head=section.querySelector('.home-section-head,.home-hero-copy,.pj-innovation-copy,.home-cta h2');
   if(head)head.classList.add('pj-story-scene','pj-story-title');
   section.querySelectorAll('.home-service,.home-solution,.home-project,.home-price,.home-feature-row,.home-faq-list details,.home-strip-item,.pj-testimonial-card').forEach(function(card){card.classList.add('pj-story-scene')});
 });
 var progress=document.createElement('div');progress.className='pj-scroll-progress';progress.setAttribute('aria-hidden','true');progress.innerHTML='<span></span>';document.body.appendChild(progress);
 var bar=progress.firstElementChild,ticking=false;
 function update(){
  var vh=innerHeight||1,doc=document.documentElement,max=doc.scrollHeight-vh;
  bar.style.width=(max>0?Math.min(100,scrollY/max*100):0)+'%';
  sections.forEach(function(section){
   var r=section.getBoundingClientRect();var p=Math.max(0,Math.min(1,(vh-r.top)/(vh+r.height)));
   section.style.setProperty('--pj-scene-progress',p.toFixed(3));
   if(r.top<vh*.56&&r.bottom>vh*.44)section.classList.add('pj-story-active');else section.classList.remove('pj-story-active');
  });
  ticking=false;
 }
 function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(update)}}
 window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll,{passive:true});update();
 // Touch devices receive the same depth and lighting without pointer-only effects.
 var visual=document.querySelector('.pj-orbit-visual');
 if(visual&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  visual.addEventListener('pointermove',function(e){var r=visual.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;visual.style.setProperty('--pj-parallax-x',(x*12).toFixed(1)+'px');visual.style.setProperty('--pj-parallax-y',(y*9).toFixed(1)+'px');});
  visual.addEventListener('pointerleave',function(){visual.style.setProperty('--pj-parallax-x','0px');visual.style.setProperty('--pj-parallax-y','0px');});
 }
})();
