/* Enhanced Skill Floor — gravity, ball-to-ball collisions, drag and throw. */
(() => {
  const original = document.getElementById("skillBubbleStage");
  if (!original) return;
  const stage = original.cloneNode(true);
  original.replaceWith(stage);
  const bubbles = [...stage.querySelectorAll(".skill-bubble")];
  const filters = [...document.querySelectorAll(".skill-filter")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const detail = document.createElement("div");
  detail.className = "skill-detail";
  detail.id = "skillDetail";
  detail.setAttribute("aria-live","polite");
  detail.innerHTML = '<div><strong>Explore my toolkit</strong><p>Select a bubble to see where I have applied that skill. Drag and throw bubbles to play with the physics.</p></div><span>24 SKILLS · INTERACTIVE FLOOR</span>';
  stage.insertAdjacentElement("afterend",detail);

  const projectMap = {
    "JavaScript":"ShopMart · Blog Platform · RecipeHub · Dynamic API Client",
    "React":"ShopMart · TaskFlow · ReflectAI · Wisdom Bot",
    "Java":"Core programming practice and backend learning",
    "Spring Boot":"Wisdom Bot — Geeta Edition",
    "Python":"Programming practice and problem-solving",
    "HTML5":"Portfolio · RecipeHub · responsive web interfaces",
    "CSS3":"Portfolio · RecipeHub · responsive UI work",
    "Node.js":"ShopMart · Blog Platform · TaskFlow APIs",
    "Express":"ShopMart · Blog Platform · TaskFlow APIs",
    "MongoDB":"ShopMart · Blog Platform · TaskFlow",
    "MySQL":"Database coursework and SQL practice",
    "SQLite":"Database practice",
    "Firebase":"ReflectAI — Private Journal",
    "REST APIs":"Blog Platform · TaskFlow · Dynamic API Client",
    "Git":"All project repositories",
    "GitHub":"Project version control and collaboration",
    "Postman":"API testing and debugging",
    "VS Code":"Development workflow",
    "IntelliJ IDEA":"Java and Spring Boot learning",
    "SQL":"Database coursework and query practice",
    "OOP":"Java and programming fundamentals",
    "DSA":"Problem-solving practice",
    "Responsive Design":"Portfolio · ShopMart · RecipeHub",
    "API Integration":"ReflectAI · Dynamic API Client · Blog Platform"
  };
  const palette=["#b49aff","#58cfc0","#e9c66e","#72aef4","#9bd76d","#ef91bd"];
  const items=bubbles.map((el,i)=>{
    const scale=Math.max(.82,Math.min(1.22,Number(el.dataset.size)||1));
    const diameter=(innerWidth<680?76:94)*scale;
    el.style.width=diameter+"px";el.style.height=diameter+"px";
    el.style.setProperty("--bubble-color",palette[i%palette.length]);
    return {el,r:diameter/2,x:0,y:0,vx:(Math.random()-.5)*2.2,vy:0,hidden:false,drag:false,ready:false};
  });
  let W=0,H=0,floor=0,raf=0,last=0,active=null,pointer=null,previous=null,filter="all",selected=null;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function size(){
    const rect=stage.getBoundingClientRect();W=rect.width;H=rect.height;floor=H-(innerWidth<680?78:42);
    items.forEach((b,i)=>{
      if(!b.ready){const col=(i*0.61803398875)%1;b.x=b.r+col*(W-2*b.r);b.y=-b.r-(i*30);b.ready=true;}
      b.x=clamp(b.x,b.r,W-b.r);b.y=clamp(b.y,b.r,floor-b.r);
      b.el.style.transform=`translate3d(${b.x-b.r}px,${b.y-b.r}px,0)`;
    });
  }
  function choose(b){
    selected=b;
    items.forEach(x=>x.el.classList.toggle("is-selected",x===b));
    const name=b?.el.dataset.skill||"Explore my toolkit";
    const copy=b?(projectMap[name]||"Used in learning and project practice."):"Select a bubble to explore.";
    detail.innerHTML="";
    const wrap=document.createElement("div"),strong=document.createElement("strong"),p=document.createElement("p"),tag=document.createElement("span");
    strong.textContent=name;p.textContent=copy;tag.textContent=b?"SKILL SELECTED":"24 SKILLS · INTERACTIVE FLOOR";
    wrap.append(strong,p);detail.append(wrap,tag);
  }
  function frame(now){
    raf=0;const dt=Math.min((now-last)/16.67||1,2);last=now;
    if(!reduce){
      for(const b of items){if(b.hidden||b.drag)continue;b.vy+=.16*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
        if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)*.82}if(b.x>W-b.r){b.x=W-b.r;b.vx=-Math.abs(b.vx)*.82}
        if(b.y<b.r){b.y=b.r;b.vy=Math.abs(b.vy)*.72}
        if(b.y>floor-b.r){b.y=floor-b.r;b.vy=-Math.max(.7,Math.abs(b.vy)*.68);b.vx*=.985}
      }
      for(let pass=0;pass<2;pass++)for(let i=0;i<items.length;i++){const a=items[i];if(a.hidden)continue;for(let j=i+1;j<items.length;j++){const b=items[j];if(b.hidden)continue;let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=a.r+b.r;if(!d||d>=min)continue;const nx=dx/d,ny=dy/d,push=(min-d)*.52;a.x-=nx*push;a.y-=ny*push;b.x+=nx*push;b.y+=ny*push;const rel=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rel<0){const impulse=-(1.42)*rel/2;a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny;}}}
      for(const b of items){if(b.hidden)continue;b.vx*=.994;b.vy*=.995;b.el.style.transform=`translate3d(${b.x-b.r}px,${b.y-b.r}px,0)`;}
    }
    if(!reduce)raf=requestAnimationFrame(frame);
  }
  function start(){cancelAnimationFrame(raf);last=performance.now();if(!reduce)raf=requestAnimationFrame(frame);}
  items.forEach(b=>{
    b.el.addEventListener("pointerdown",e=>{if(b.hidden)return;active=b;pointer=e.pointerId;b.drag=true;b.el.classList.add("is-dragging");previous={x:e.clientX,y:e.clientY,t:performance.now()};b.el.setPointerCapture(pointer);choose(b);e.preventDefault();});
    b.el.addEventListener("pointermove",e=>{if(active!==b||pointer!==e.pointerId)return;const r=stage.getBoundingClientRect(),t=performance.now(),dt=Math.max(1,t-previous.t);b.x=clamp(e.clientX-r.left,b.r,W-b.r);b.y=clamp(e.clientY-r.top,b.r,floor-b.r);b.vx=clamp((e.clientX-previous.x)/dt*16,-28,28);b.vy=clamp((e.clientY-previous.y)/dt*16,-28,28);previous={x:e.clientX,y:e.clientY,t};b.el.style.transform=`translate3d(${b.x-b.r}px,${b.y-b.r}px,0)`;});
    const release=()=>{if(active!==b)return;b.drag=false;b.el.classList.remove("is-dragging");active=null;pointer=null;};
    b.el.addEventListener("pointerup",release);b.el.addEventListener("pointercancel",release);
    b.el.addEventListener("click",()=>choose(b));
  });
  filters.forEach(btn=>btn.addEventListener("click",()=>{
    filters.forEach(x=>x.classList.toggle("active",x===btn));filter=btn.dataset.filter;
    items.forEach(b=>{b.hidden=filter!=="all"&&!b.el.dataset.category.split(" ").includes(filter);b.el.classList.toggle("is-hidden",b.hidden);if(b.hidden&&selected===b)choose(null);});
  }));
  let priorScroll=scrollY;addEventListener("scroll",()=>{if(reduce)return;const delta=scrollY-priorScroll;priorScroll=scrollY;if(Math.abs(delta)>3)items.forEach(b=>{if(!b.hidden&&!b.drag)b.vy-=Math.min(8,Math.abs(delta)*.035);});},{passive:true});
  addEventListener("resize",size,{passive:true});document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelAnimationFrame(raf);else start();});
  size();start();
})();
