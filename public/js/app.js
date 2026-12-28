const contactForm=document.getElementById("contactForm");
const formStatus=document.getElementById("formStatus");
const menuToggle=document.getElementById("menuToggle");
const navLinks=document.getElementById("navLinks");

if(menuToggle&&navLinks){
  menuToggle.addEventListener("click",()=>{
    const isOpen=navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded",String(isOpen));
  });
  document.querySelectorAll(".nav-links a").forEach(link=>link.addEventListener("click",()=>{
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded","false");
  }));
}

// Reveal sections as they enter the viewport.
const revealObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
},{threshold:.12});
document.querySelectorAll(".reveal").forEach(el=>revealObserver.observe(el));

// Interactive eye tracking: the character looks toward the pointer.
const girlStage=document.getElementById("girlStage");
const girlCharacter=document.getElementById("girlCharacter");
const pupils=document.querySelectorAll(".girl-eye i");
if(girlStage&&girlCharacter){
  girlStage.addEventListener("pointermove",event=>{
    const rect=girlStage.getBoundingClientRect();
    const x=((event.clientX-rect.left)/rect.width-.5)*2;
    const y=((event.clientY-rect.top)/rect.height-.5)*2;
    pupils.forEach(pupil=>pupil.style.transform=`translate(${Math.max(-5,Math.min(5,x*5))}px,${Math.max(-4,Math.min(4,y*4))}px)`);
    girlCharacter.style.setProperty("--look-x",x.toFixed(2));
    girlCharacter.style.setProperty("--look-y",y.toFixed(2));
  });
  girlStage.addEventListener("pointerleave",()=>pupils.forEach(pupil=>pupil.style.transform=""));
}

// Subtle ambient star particles, with a reduced-motion fallback.
const canvas=document.getElementById("starfield");
if(canvas){
  const ctx=canvas.getContext("2d");
  const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let stars=[],w=0,h=0,raf=0;
  function resize(){
    const dpr=Math.min(window.devicePixelRatio||1,2);
    w=window.innerWidth;h=window.innerHeight;
    canvas.width=w*dpr;canvas.height=h*dpr;
    canvas.style.width=w+"px";canvas.style.height=h+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
    stars=Array.from({length:Math.min(95,Math.floor(w*h/14000))},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.25+.25,a:Math.random()*.5+.12,s:(Math.random()*.12+.025)}));
    draw();
  }
  function draw(){
    ctx.clearRect(0,0,w,h);
    for(const star of stars){
      ctx.beginPath();ctx.arc(star.x,star.y,star.r,0,Math.PI*2);
      ctx.fillStyle=`rgba(211,198,255,${star.a})`;ctx.fill();
      if(!reduceMotion){star.y-=star.s;if(star.y<0){star.y=h;star.x=Math.random()*w;}}
    }
    if(!reduceMotion)raf=requestAnimationFrame(draw);
  }
  window.addEventListener("resize",resize,{passive:true});
  resize();
  if(reduceMotion)cancelAnimationFrame(raf);
}

if(contactForm){
  contactForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const submitButton=contactForm.querySelector("button[type=submit]");
    const formData=new FormData(contactForm);
    const payload=Object.fromEntries(formData.entries());
    formStatus.textContent="Sending your message...";
    submitButton.disabled=true;
    try{
      const response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const result=await response.json();
      formStatus.textContent=result.message||"Thanks! Your message has been received.";
      if(response.ok&&result.success)contactForm.reset();
    }catch(error){
      formStatus.textContent="Could not send the message right now. Please try again.";
    }finally{
      submitButton.disabled=false;
    }
  });
}


// Floating, bouncing and draggable skill bubbles.
(function initSkillBubbles(){
  const stage=document.getElementById("skillBubbleStage");
  if(!stage)return;
  const bubbles=[...stage.querySelectorAll(".skill-bubble")];
  const filters=[...document.querySelectorAll(".skill-filter")];
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width=0,height=0,raf=0,last=0;
  const items=bubbles.map((el,i)=>({el,x:0,y:0,vx:(Math.random()-.5)*.45,vy:(Math.random()-.5)*.35,r:0,base:0,phase:i*.72,drag:false,hidden:false}));
  function radius(item){return item.el.offsetWidth/2}
  function resize(){
    const rect=stage.getBoundingClientRect();width=rect.width;height=rect.height;
    items.forEach((it,i)=>{it.r=radius(it);if(!it.ready){const cols=Math.max(3,Math.floor(width/(it.r*2+10)));const row=Math.floor(i/cols),col=i%cols;it.x=(col+.5+(row%2)*.12)*(width/cols);it.y=height-((row+.7)*(it.r*1.55))-8;it.base=it.y;it.ready=true;}it.x=Math.max(it.r,Math.min(width-it.r,it.x));it.y=Math.max(it.r,Math.min(height-it.r,it.y));});
  }
  function tick(now){
    const dt=Math.min((now-last)/16.67||1,2);last=now;
    if(!reduced)items.forEach(it=>{
      if(it.drag||it.hidden)return;
      it.vy+=.012*dt;it.x+=it.vx*dt;it.y+=it.vy*dt;
      if(it.x<it.r){it.x=it.r;it.vx=Math.abs(it.vx)*.92}
      if(it.x>width-it.r){it.x=width-it.r;it.vx=-Math.abs(it.vx)*.92}
      if(it.y<it.r){it.y=it.r;it.vy=Math.abs(it.vy)*.88}
      if(it.y>height-it.r-2){it.y=height-it.r-2;it.vy=-Math.max(1.1,Math.abs(it.vy)*.78)}
      it.vx*=.999;it.vy*=.999;
      it.el.style.transform="translate3d("+(it.x-it.r)+"px,"+(it.y-it.r)+"px,0)";
    });
    if(!reduced)raf=requestAnimationFrame(tick);
  }
  function start(){cancelAnimationFrame(raf);last=performance.now();if(!reduced)raf=requestAnimationFrame(tick);else items.forEach(it=>{it.el.style.transform="translate3d("+(it.x-it.r)+"px,"+(it.y-it.r)+"px,0)";});}
  let active=null,pointer=null,prev=null;
  bubbles.forEach((el,index)=>{
    const it=items[index];
    el.addEventListener("pointerdown",e=>{if(it.hidden)return;active=it;pointer=e.pointerId;prev={x:e.clientX,y:e.clientY,t:performance.now()};it.drag=true;el.classList.add("is-dragging");el.setPointerCapture(pointer);e.preventDefault();});
    el.addEventListener("pointermove",e=>{if(active!==it||e.pointerId!==pointer)return;const rect=stage.getBoundingClientRect();it.x=e.clientX-rect.left;it.y=e.clientY-rect.top;const now=performance.now(),dt=Math.max(1,now-prev.t);it.vx=(e.clientX-prev.x)/dt*16;it.vy=(e.clientY-prev.y)/dt*16;prev={x:e.clientX,y:e.clientY,t:now};it.el.style.transform="translate3d("+(it.x-it.r)+"px,"+(it.y-it.r)+"px,0)";});
    const release=()=>{if(active!==it)return;it.drag=false;el.classList.remove("is-dragging");active=null;pointer=null;};
    el.addEventListener("pointerup",release);el.addEventListener("pointercancel",release);
  });
  filters.forEach(btn=>btn.addEventListener("click",()=>{
    filters.forEach(f=>f.classList.toggle("active",f===btn));
    const filter=btn.dataset.filter;
    items.forEach(it=>{const match=filter==="all"||it.el.dataset.category.split(" ").includes(filter);it.hidden=!match;it.el.classList.toggle("is-hidden",!match);});
  }));
  resize();window.addEventListener("resize",resize,{passive:true});start();
  document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelAnimationFrame(raf);else start();});
})();


// Reference-inspired full-page interactions: typing intro and reading progress.
(function initPortfolioPolish(){
 const typed=document.getElementById("typedWord");
 if(typed&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
  const words=["web experiences","full-stack apps","useful interfaces","creative projects"];
  let wi=0,ci=words[0].length,del=true;
  const step=()=>{const word=words[wi];ci+=del?-1:1;typed.textContent=word.slice(0,Math.max(0,ci));
   let delay=del?45:85;if(ci<=0){del=false;wi=(wi+1)%words.length;delay=350}else if(ci>=words[wi].length){del=true;delay=1500}
   window.setTimeout(step,delay);
  };window.setTimeout(step,1800);
 }
 const bar=document.getElementById("readingProgress");
 if(bar){const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;bar.style.width=(max>0?scrollY/max*100:0)+"%"};addEventListener("scroll",update,{passive:true});update();}
 const links=[...document.querySelectorAll(".nav-links a[href^='#']")];
 const sections=links.map(a=>document.querySelector(a.getAttribute("href"))).filter(Boolean);
 if("IntersectionObserver" in window){const activeObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){links.forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+entry.target.id));}}),{rootMargin:"-35% 0px -55% 0px"});sections.forEach(s=>activeObserver.observe(s));}
})();
