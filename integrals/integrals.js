/* 16 mô phỏng: Riemann, tích luỹ, khối tròn xoay, cột hộp, Fubini,
   đổi thứ tự, toạ độ cực, lát ngang, nêm cầu, dây, rèm, công, hình chiếu lực,
   mặt phẳng tiếp xúc, diện tích mái và dòng hạt xuyên mặt. */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, { "\\dd": "\\,d" });
  MML.init();
  const { COL: C, makeCanvas, register, label, rgba, arrow } = FX;
  const $ = id => document.getElementById(id);
  const { PI, sin, cos, sqrt, hypot, abs, min, max } = Math, TAU = 2*PI;
  const vn = (x,d=3) => (abs(x)<.5*10**-d ? 0 : x).toFixed(d).replace(".",",").replace("-","−");
  const seq = (n,f) => Array.from({length:n+1},(_,i)=>f(i/n,i));
  const circle = (p,r=1) => seq(80,t=>p(r*cos(t*TAU),r*sin(t*TAU)));
  const square = p => [p(0,0),p(1,0),p(1,1),p(0,1)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function path(c,pts,color=C.axis,lw=1,fill=null) {
    c.beginPath();
    pts.forEach(([x,y],i)=>i ? c.lineTo(x,y) : c.moveTo(x,y));
    if(fill){c.closePath(); c.fillStyle=fill; c.fill();}
    if(color){c.strokeStyle=color; c.lineWidth=lw; c.stroke();}
  }
  function dash(c,a,b,color=C.muted) {
    c.setLineDash([4,4]); path(c,[a,b],color); c.setLineDash([]);
  }
  function point(c,[x,y],color=C.red,r=4) {
    c.fillStyle=color; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill();
  }
  function vector(c,[x,y],[u,v],color,width=2) {
    arrow(c,x,y,u-x,v-y,color,width,width*3.2);
  }
  function text(c,s,x,y,color=C.muted,align="center",size=12) {
    label(c,s,x,y,{color,align,size,weight:600});
  }
  // Trái là hình, phải là đại lượng đang cộng. Trên điện thoại xếp dọc.
  function pair(c,w,h,main,detail) {
    const wide=w>=520, x=wide?Math.round(w*.56):0, y=wide?0:h-186;
    c.save();c.beginPath();c.rect(0,0,x||w,y||h);c.clip();
    main(x||w,y||h);c.restore();
    path(c,wide?[[x,18],[x,h-18]]:[[16,y],[w-16,y]],C.line);
    c.save(); c.translate(x,y); detail(w-x,h-y); c.restore();
  }
  function plot(c,w,h,title,f,end,peak,axis="x",color=C.c1,low=0,fill="fill",left="0",right="1",start=0,stop=1) {
    const L=42, R=w-22, T=47, B=h-29;
    const p=(x,y)=>[L+x*(R-L),B-(y-low)/(peak-low)*(B-T)];
    text(c,title,w/2,23,C.ink);
    for(let i=0;i<=4;i++) {
      const y=low+(peak-low)*i/4;
      path(c,[p(0,y),p(1,y)],C.grid);
      path(c,[p(i/4,low),p(i/4,peak)],C.grid);
    }
    if(fill==="signed"){
      for(const sign of [1,-1]){
        const part=t=>sign*max(0,sign*f(t));
        path(c,[p(0,0),...seq(120,t=>p(t*end,part(t*end))),p(end,0)],null,1,rgba(sign===1?C.c1:C.red,.24));
      }
    }else if(fill==="fill"){
      path(c,[p(0,0),...seq(90,t=>p(t*end,f(t*end))),p(end,0)],null,1,rgba(color,.17));
    }
    path(c,[p(0,0),p(1,0)],C.axis);
    path(c,[p(0,low),p(0,peak)],C.axis);
    path(c,seq(100,t=>{const x=start+(stop-start)*t;return p(x,f(x));}),color,2.3);
    const q=p(end,f(end));
    dash(c,p(end,0),q,C.red); point(c,q);
    text(c,vn(peak,Number.isInteger(peak)?0:2),L-6,T+4,C.muted,"right",11);
    if(low<0)text(c,vn(low,Number.isInteger(low)?0:1),L-6,B+4,C.muted,"right",11);
    text(c,left,L,B+18); text(c,axis,(L+R)/2,B+18); text(c,right,R,B+18);
    return p;
  }
  // Phép chiếu trực giao, cùng một tỉ lệ trên cả ba trục.
  function camera(w,h,view,points,pitch=.48) {
    const {angle,tilt,zoom}=view;
    pitch=max(-1.54,min(1.54,pitch+tilt));
    const raw=([x,y,z])=>[x*cos(angle)-y*sin(angle),
      (x*sin(angle)+y*cos(angle))*sin(pitch)-z*cos(pitch)];
    const pts=points.map(raw), xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]);
    const k=zoom*min((w-56)/(max(...xs)-min(...xs)),(h-78)/(max(...ys)-min(...ys)));
    const ox=w/2-k*(min(...xs)+max(...xs))/2, oy=h/2-k*(min(...ys)+max(...ys))/2;
    return (...xyz)=>{const [u,v]=raw(xyz);return [ox+u*k,oy+v*k];};
  }
  function mesh(c,p,n=10) {
    for(let i=0;i<=n;i++) {
      path(c,seq(n,t=>p(t,i/n)),rgba(C.c1,.6),.9);
      path(c,seq(n,t=>p(i/n,t)),rgba(C.c4,.62),.9);
    }
  }
  const roof=window.MMLCover.integralRoof;
  // Gom các cột theo độ cao ở từng nấc 0,01. Với lát h, mỗi cột góp min(h, z).
  const slices=Array.from({length:101},()=>({area:0,volume:0}));
  const slopes=new Float64Array(200*200);
  const areas=new Map();
  function prepareRoof(){
    const n=400, count=new Uint32Array(101), sum=new Float64Array(101);
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const z=roof.sample((2*i+1)/n-1,(2*j+1)/n-1)[0];
      const k=Math.floor(100*z);
      count[k]++; sum[k]+=z;
    }
    let above=n*n, below=0;
    slices.forEach((slice,i)=>{
      slice.area=4*above/(n*n);
      slice.volume=4*(below+above*i/100)/(n*n);
      above-=count[i]; below+=sum[i];
    });
    for(let i=0;i<200;i++)for(let j=0;j<200;j++){
      const [,dx,dy]=roof.sample((i+.5)/100-1,(j+.5)/100-1);
      slopes[i*200+j]=dx*dx+dy*dy;
    }
  }
  function roofArea(a) {
    if(!areas.has(a)){
      let total=0;
      for(const slope of slopes)total+=sqrt(1+a*a*slope);
      areas.set(a,total*4/slopes.length);
    }
    return areas.get(a);
  }
  prepareRoof();

  function demo(id,draw,options={}) {
    const get=name=>$("w"+id+"-"+name), cv=get("cv"), box=makeCanvas(cv);
    const slider=get("range"), play=get("play"), mode=get("mode"), alt=get("alt");
    const s={v:+slider.value,m:mode?[...mode.children].findIndex(b=>b.getAttribute("aria-pressed")==="true"):0,
      flip:false,angle:options.angle??.64,tilt:0,zoom:1,grid:true,time:0};
    const first=+slider.min,last=+slider.max,step=+slider.step;
    let running=false, elapsed=0, dirty=true;
    const stat=get("stat"), outputs=Array.from(get("values").querySelectorAll("b"));
    function refresh() {
      const values=draw(box.ctx,box.w,box.h,s);
      for(const [i,el] of [stat,...outputs].entries()) {
        if(el.textContent!==values[i])el.textContent=values[i];
      }
      dirty=false;
    }
    function set(v) {
      slider.value=v; s.v=+slider.value;
      get("out").textContent=options.format?.(s.v)??s.v;
      slider.setAttribute("aria-valuetext",get("out").textContent);
      dirty=true;
    }
    function toggle(on) {
      running=on; play.textContent=on?"Tạm dừng":s.v===last?"Chạy lại":"Chạy";
      play.classList.toggle("on",on);
    }
    slider.oninput=()=>{set(slider.value);toggle(false);refresh();};
    play.onclick=()=>{if(!running && s.v===last)set(first);elapsed=0;toggle(!running);};
    if(mode) for(const [i,b] of Array.from(mode.children).entries()){
      b.onclick=()=>{
        s.m=i; dirty=true;
        if(section)section.parentElement.style.display=i?"":"none";
        for(const btn of mode.children)btn.setAttribute("aria-pressed",btn===b);
        refresh();
      };
    }
    if(alt)alt.onclick=()=>{s.flip=!s.flip;alt.setAttribute("aria-pressed",s.flip);refresh();};
    const section=get("section");
    if(section){
      section.oninput=()=>{
        s.y=section.value/100;
        get("position").textContent=vn(s.y,2);
        section.setAttribute("aria-valuetext",vn(s.y,2));
        refresh();
      };
      s.y=0;
      get("position").textContent=vn(s.y,2);
    }
    const rain=get("rain");
    if(rain)rain.onclick=()=>{
      s.rain=!s.rain;
      rain.setAttribute("aria-pressed",s.rain);
      refresh();
    };
    const tools=document.createElement("div");
    tools.className="view-controls";
    cv.after(tools);
    const speed=document.createElement("select");
    speed.setAttribute("aria-label","Tốc độ hoạt ảnh");
    for(const rate of [.25,.5,1,2]){
      speed.add(new Option(vn(rate,rate===.25?2:rate===.5?1:0)+"×",rate,false,rate===1));
    }
    tools.append(speed);
    if(options.rotate) {
      const reset=get("reset");
      const action=(name,title,fn)=>{
        const b=document.createElement("button");
        b.className="btn";b.textContent=name;b.title=title;b.setAttribute("aria-label",title);
        b.onclick=()=>{fn(b);dirty=true;};
        tools.append(b);
        return b;
      };
      const zoom=ratio=>s.zoom=max(.6,min(2.6,s.zoom*ratio));
      action("−","Thu nhỏ",()=>zoom(1/1.2));
      action("+","Phóng to",()=>zoom(1.2));
      action("Lưới","Hiện lưới",b=>{s.grid=!s.grid;b.setAttribute("aria-pressed",s.grid);}).setAttribute("aria-pressed","true");
      tools.append(reset);
      reset.onclick=()=>{s.angle=options.angle;s.tilt=0;s.zoom=1;dirty=true;};
      cv.title="Kéo để xoay và nghiêng. Dùng phím mũi tên, +, − hoặc Home.";
      cv.classList.add("rotate");
      const tilt=value=>s.tilt=min(1.2,max(-2.2,value));
      MML.grabTouch(cv);
      let drag;
      cv.onpointerdown=e=>{
        const rect=cv.getBoundingClientRect();
        if(e.button!==0 || (rect.width<520 ? e.clientY>rect.bottom-186 : e.clientX>rect.left+rect.width*.56))return;
        drag=[e.clientX,e.clientY,s.angle,s.tilt];
        cv.setPointerCapture(e.pointerId);
      };
      cv.onpointermove=e=>{
        if(!drag)return;
        const dx=e.clientX-drag[0],dy=e.clientY-drag[1];
        s.angle=drag[2]+dx*.012;tilt(drag[3]+dy*.009);dirty=true;
      };
      cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=()=>drag=null;
      cv.onkeydown=e=>{
        switch(e.key){
          case "Home": reset.click();break;
          case "ArrowLeft": s.angle-=.12;break;
          case "ArrowRight": s.angle+=.12;break;
          case "ArrowUp": tilt(s.tilt-.12);break;
          case "ArrowDown": tilt(s.tilt+.12);break;
          case "+": case "=": zoom(1.2);break;
          case "-": zoom(1/1.2);break;
          default:return;
        }
        e.preventDefault();dirty=true;
      };
    } else { play.after(speed); tools.remove(); }
    function resize(){
      cv.style.height=(cv.clientWidth<520?444:336)+"px";
      box.resize(); refresh();
    }
    addEventListener("themechange",()=>dirty=true);
    set(s.v);toggle(options.auto && !reduced.matches);
    register(cv,{resize,step(dt){
      dt*=Number(speed.value);
      if(running){
        elapsed+=dt;
        const interval=(options.seconds||7)*step/(last-first);
        if(elapsed>=interval){
          set(min(last,s.v+step*Math.floor(elapsed/interval)));
          elapsed%=interval;
          if(s.v>=last)toggle(false);
        }
      }
      if(options.motion && running){s.time+=dt;dirty=true;}
      if(dirty)refresh();
    }});
    resize();
  }
  const percent=v=>vn(v/100,2);


  demo(1,(c,w,h,{v:n,m,flip})=>{
    c.clearRect(0,0,w,h);
    const f=x=>x*x-Number(flip), dx=2/n, exact=8/3-2*Number(flip);
    const sums=[0,.5,1].map(a=>{
      let total=0;
      for(let k=0;k<n;k++)total+=f((k+a)*dx)*dx;
      return total;
    });
    pair(c,w,h,(W,H)=>{
      const p=(x,y)=>[32+x*(W-54)/2,H-35-(y+Number(flip))*(H-86)/4];
      text(c,flip?"y = x² − 1":"y = x²",W/2,24,C.ink);
      for(let i=0;i<=4;i++){
        const y=i-Number(flip);
        path(c,[p(0,y),p(2,y)],y?C.grid:C.axis);
        text(c,vn(y,0),24,p(0,y)[1]+4,C.muted,"right");
      }
      for(let k=0;k<n;k++){
        const x=k*dx,t=x+m*dx/2,y=f(t),color=y<0?C.red:C.c1;
        path(c,[p(x,0),p(x,y),p(x+dx,y),p(x+dx,0)],rgba(color,.78),.9,rgba(color,.23));
      }
      path(c,seq(120,t=>p(2*t,f(2*t))),C.c2,2.4);
      for(let k=0;k<n;k++){
        const t=(k+m/2)*dx;
        point(c,p(t,f(t)),C.c2,n>25?1.5:3);
      }
      for(let x=0;x<=2;x++)text(c,String(x),p(x,0)[0],H-13);
    },(W,H)=>{
      text(c,"Cùng "+n+" cột, ba cách lấy mẫu",W/2,24,C.ink);
      const scale=max(...sums.map(a=>abs(a-exact)));
      const x=a=>W/2+(W/2-24)*a/scale;
      const y=i=>54+i*(H-96)/3;
      sums.forEach((a,i)=>{
        const col=i===m?C.c1:C.muted;
        text(c,["Đầu trái","Trung điểm","Đầu phải"][i],18,y(i),col,"left");
        text(c,vn(a,5),W-18,y(i),col,"right");
        path(c,[[x(-scale),y(i)+10],[x(scale),y(i)+10]],C.grid,7);
        path(c,[[x(0),y(i)+10],[x(a-exact),y(i)+10]],a<exact?C.red:C.c3,7);
        point(c,[x(0),y(i)+10],C.ink,3);
      });
      text(c,"Thiếu "+vn(scale),20,H-15,C.red,"left");
      text(c,"Thừa "+vn(scale),W-20,H-15,C.c3,"right");
    });
    return [flip?"∫₀² (x² − 1) dx":"∫₀² x² dx",vn(sums[m],5),flip?"2/3":"8/3",vn(abs(sums[m]-exact),5)];
  });

  demo(7,(c,w,h,view)=>{
    const {v,m}=view;
    c.clearRect(0,0,w,h);
    const s=v/100, A=x=>m?1.5*x*x:x+.5, V=m?s**3/2:(s*s+s)/2;
    pair(c,w,h,(W,H)=>{
      const P=camera(W,H,view,[...square((x,y)=>[x,y,0]),...square((x,y)=>[x,y,x+y])]);
      const base=(x,y)=>P(x,y,0), top=(x,y)=>P(x,y,x+y);
      const b=x=>m?x:1;
      const part=(p,t)=>[p(0,0),p(t,0),p(t,b(t)),p(0,b(0))];
      path(c,part(base,1),C.axis,1,rgba(C.axis,.1));
      path(c,part(base,s),C.c1,1,rgba(C.c1,.26));
      if(view.grid)for(let i=0;i<=10;i++){
        const t=i/10;
        path(c,[top(t,0),top(t,b(t))],rgba(C.c4,.6));
        path(c,[top(m?t:0,t),top(1,t)],rgba(C.c4,.6));
      }
      for(const y of [()=>0,b]){
        path(c,[base(0,y(0)),base(s,y(s)),top(s,y(s)),top(0,y(0))],C.c1,1,rgba(C.c1,.15));
      }
      path(c,part(top,s),C.c1,1.5,rgba(C.c1,.22));
      path(c,[base(s,0),base(s,b(s)),top(s,b(s)),top(s,0)],C.red,2,rgba(C.c2,.42));
      point(c,base(s,0));
      text(c,"z = x + y",W/2,21,C.ink);
      text(c,m?"0 ≤ y ≤ x":"0 ≤ y ≤ 1",W/2,H-12);
    },(W,H)=>plot(c,W,H,m?"A(x) = 3x²/2":"A(x) = x + 1/2",A,s,1.5));
    return ["x = "+vn(s,2),vn(A(s)),vn(V,4),m?"1/2":"1"];
  },{rotate:true,angle:-1.05,format:percent});

  demo(2,(c,w,h,{v:n,m})=>{
    c.clearRect(0,0,w,h);
    let sum=0,count=0;
    pair(c,w,h,(W,H)=>{
      const R=min(W-48,H-76)/2, p=(x,y)=>[W/2+x*R,H/2-y*R];
      text(c,m?"Lưới cực":"Lưới vuông",W/2,22,C.ink);
      if(!m){
        for(let j=0;j<n;j++)for(let i=0;i<n;i++){
          const x=-1+2*(i+.5)/n,y=1-2*(j+.5)/n,q=x*x+y*y;
          if(q>1)continue;
          const [u,v]=p(x-1/n,y+1/n), side=2*R/n;
          c.fillStyle=rgba(C.c1,.08+.68*q);
          c.fillRect(u,v,side-.5,side-.5);
          sum+=q*4/n**2; count++;
        }
      }else{
        for(let i=0;i<n;i++){
          const r=(i+.5)/n;
          const ring=(u,t)=>p(u*cos(t*TAU),u*sin(t*TAU));
          path(c,[...seq(128,t=>ring((i+1)/n,t)),...seq(128,t=>ring(i/n,1-t))],
            rgba(C.axis,.45),.6,rgba(C.c1,.08+.68*r*r));
          sum+=TAU*r**3/n; count+=2*n;
        }
        for(let i=0;i<2*n;i++)path(c,[p(0,0),p(cos(PI*i/n),sin(PI*i/n))],rgba(C.grid,.72),.65);
        for(const i of [1,n-1]){
          const edge=(r,t)=>p(r*cos((2+t)*PI/n),r*sin((2+t)*PI/n));
          path(c,[...seq(12,t=>edge(i/n,t)),...seq(12,t=>edge((i+1)/n,1-t))],C.red,1.7,rgba(C.c2,.65));
        }
      }
      path(c,circle(p),C.c2,2);
      text(c,m?n+" vành · "+2*n+" góc":n+" × "+n+" ô",W/2,H-12);
    },(W,H)=>{
      const p=plot(c,W,H,"Đóng góp theo bán kính",r=>TAU*r**3,1,TAU,"r",C.c4);
      if(m)for(let i=0;i<n;i++){
        const y=TAU*((i+.5)/n)**3;
        path(c,[p(i/n,0),p(i/n,y),p((i+1)/n,y),p((i+1)/n,0)],C.c1,.7,rgba(C.c1,.1));
      }
    });
    return ["∬ r² dA  =  π/2",String(count),vn(sum,5),vn(abs(sum-PI/2),5)];
  });


  demo(3,(c,w,h,view)=>{
    const {v,m,angle}=view;
    c.clearRect(0,0,w,h);
    const z=v/100, f=[t=>slices[Math.round(t*100)].area,t=>1+t,t=>(1-t)**2/2][m];
    const total=[slices[v].volume,z+z*z/2,(1-(1-z)**3)/6][m];
    pair(c,w,h,(W,H)=>{
      const bounds=[...square((x,y)=>[x,y,0]),...square((x,y)=>[x,y,1])];
      const P=camera(W,H,view,m?bounds:bounds.map(([x,y,z])=>[2*x-1,2*y-1,z]),m ? .48 : .65);
      if(!m){
        const floor=square((x,y)=>P(2*x-1,2*y-1,0));
        path(c,floor,C.axis,1,rgba(C.c1,.1));
        for(const d of [-1,1])for(const edge of [u=>[u,d],u=>[d,u]]){
          const wall=seq(40,t=>{
            const [x,y]=edge(2*t-1);
            return P(x,y,min(z,roof.sample(x,y)[0]));
          });
          path(c,[P(...edge(-1),0),...wall,P(...edge(1),0)],rgba(C.c1,.45),1,rgba(C.c1,.12));
        }
        roof.draw(c,C,P,angle,1,z,view.grid);
      }
      else {
        const slice=t=>m===1?square((x,y)=>P(x,y,t)):[P(0,0,t),P(1-t,0,t),P(0,1-t,t)];
        const floor=slice(0), roof=slice(1);
        path(c,floor,C.c1,1.4,rgba(C.c1,.1));
        floor.forEach((p,i)=>dash(c,p,roof[i],C.axis));
        path(c,roof,C.axis);
        for(let i=0;i<14;i++){
          const a=i/14,b=min((i+1)/14,z),bottom=slice(a);
          if(a>=z){if(view.grid)path(c,bottom,C.line,.7);continue;}
          const top=slice(b);
          bottom.forEach((p,j)=>{
            const k=(j+1)%bottom.length;
            path(c,[p,bottom[k],top[k],top[j]],view.grid?rgba(C.c1,.37):null,.8,rgba(C.c1,m===1 ? .1+a*.38 : .17));
          });
        }
        path(c,slice(z),C.red,2,rgba(C.c2,.42));
        point(c,slice(z)[0]);
      }
      text(c,["h(x, y) ≥ z","ρ = 1 + z","x + y ≤ 1 − z"][m],W/2,22,C.ink);
      text(c,"z = "+vn(z,2),W/2,H-11,C.red);
    },(W,H)=>plot(c,W,H,["Diện tích lát ngang A(z)","M′(z) = 1 + z","A(z) = (1 − z)²/2"][m],f,z,[4,2,.5][m],"z"));
    return [m===1?"Khối lượng (kg)":"Thể tích",vn(f(z),m?3:2),vn(total,4),["2","3/2","1/6"][m]];
  },{rotate:true,angle:-.38,format:percent});

  const arc=t=>t*hypot(1,2*t)/2+Math.asinh(2*t)/4;
  demo(4,(c,w,h,{v,m})=>{
    c.clearRect(0,0,w,h);
    const t=v/100, speed=u=>hypot(1,2*u), f=u=>m?(1+u)*speed(u):speed(u);
    const mass=arc(t)+(speed(t)**3-1)/12;
    pair(c,w,h,(W,H)=>{
      const r=min(W-78,H-94), p=(x,y)=>[(W-r)/2+x*r,H/2+(.5-y)*r-5];
      text(c,"r(t) = (t, t²)",W/2,21,C.ink);
      for(let i=0;i<=5;i++){
        path(c,[p(0,i/5),p(1,i/5)],i?C.grid:C.axis);
        path(c,[p(i/5,0),p(i/5,1)],i?C.grid:C.axis);
      }
      path(c,seq(100,u=>p(u,u*u)),C.axis,2);
      for(let i=0;i<10;i++){
        const x=i/10,b=min(t,x+.1);
        if(b>x)path(c,seq(10,q=>{const u=x+q*(b-x);return p(u,u*u);}),C.c1,m?3+6*x:4);
        point(c,p(x,x*x),x<=t?C.c4:C.axis,3);
      }
      const q=p(t,t*t), d=.16/speed(t);
      const a=p(t-d,t*t-2*t*d), b=p(t+d,t*t+2*t*d);
      dash(c,p(t,0),q);vector(c,a,b,C.red,2.4);point(c,q);
      const X=u=>22+(W-44)*arc(u)/arc(1);
      path(c,[[X(0),H-25],[X(1),H-25]],C.line,4);
      path(c,[[X(0),H-25],[X(t),H-25]],C.c1,4);
      for(let i=0;i<=10;i++)point(c,[X(i/10),H-25],C.c4,2.8);
      point(c,[X(t),H-25]);
    },(W,H)=>plot(c,W,H,m?"(1 + t) √(1 + 4t²)":"Tốc độ  √(1 + 4t²)",f,t,m?5:2.5,"t"));
    return [m?"ρ = 1 + t":"ρ = 1",vn(speed(t)),vn(arc(t),4),vn(m?mass:arc(t),4)];
  },{format:percent});

  demo(5,(c,w,h,{v,m,flip})=>{
    c.clearRect(0,0,w,h);
    const sign=flip?-1:1, u=v/100, a=sign*TAU*u;
    const field=(x,y)=>m?[x,y]:[-y,x];
    pair(c,w,h,(W,H)=>{
      const R=min(W-64,(H-68)/1.26)/2, p=(x,y)=>[W/2+R*x,H/2-R*y];
      text(c,m?"F = (x, y)":"F = (−y, x)",W/2,22,C.ink);
      for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
        const x=i*.28,y=j*.28,[dx,dy]=field(x,y);
        vector(c,p(x-.08*dx,y-.08*dy),p(x+.08*dx,y+.08*dy),rgba(C.c3,.63),1.2);
      }
      path(c,circle(p),C.axis,2);
      path(c,seq(160,t=>p(cos(a*t),sin(a*t))),C.c1,4);
      const x=cos(a),y=sin(a),[dx,dy]=field(x,y);
      const q=p(x,y), length=.25;
      const offset=flip&&!m ? .09 : 0;
      vector(c,p(x*(1-offset)+sign*y*length,y*(1-offset)-sign*x*length),p(x*(1-offset),y*(1-offset)),C.red,3);
      vector(c,q,p(x+dx*length,y+dy*length),C.c3,3);
      point(c,q,C.ink,3);
      text(c,flip?"Thuận chiều kim đồng hồ":"Ngược chiều kim đồng hồ",W/2,H-11);
    },(W,H)=>{
      const center=W/2, y=H*.53, l=min(W*.27,H*.22);
      text(c,"Lực và chiều chuyển động",center,24,C.ink);
      vector(c,[center,y],[center+l,y],C.c3,3);
      const dir=m?sign*PI/2:flip?PI:0;
      vector(c,[center,y+12],[center+l*cos(dir),y+12-l*sin(dir)],C.red,3);
      text(c,"Lực",center+l,y-10,C.c3);
      text(c,"Tiếp tuyến",m?center-10:center+(flip?-l:l),m?y-sign*l+6:y+31,C.red,m?"right":"center");
      text(c,m?"Vuông góc":flip?"Ngược chiều":"Cùng chiều",center,H-13);
    });
    return [vn(2*u,2)+"π rad",vn(TAU*u),m?"0":flip?"−1":"+1",vn(m?0:a,4)];
  },{auto:true,format:v=>v+" %",seconds:9});


  demo(6,(c,w,h,view)=>{
    const {v,m,angle,time,flip,rain,y:section}=view;
    c.clearRect(0,0,w,h);
    const a=v/100, sign=flip?-1:1, flow=rain?-1:1;
    const area=m?roofArea(a):hypot(1,.5,a), base=m?4:1;
    const z=(x,y)=>m?a*roof.sample(x,y)[0]:a*x+y/2;
    const at=t=>m?2*t-1:t;
    pair(c,w,h,(W,H)=>{
      const bounds=[...square((x,y)=>[at(x),at(y),0]),
        ...square((x,y)=>[at(x),at(y),m?max(.85,a):max(.8,a)*x+y/2])];
      const x=m ? .2 : .5, y=m?section:.5;
      const [,dx,dy]=roof.sample(x,y);
      const nx=m?-a*dx:-a, ny=m?-a*dy:-.5;
      const scale=(m ? .7 : .65)/hypot(1,nx,ny);
      const tip=d=>[x+d*scale*nx,y+d*scale*ny,z(x,y)+d*scale];
      const P=camera(W,H,view,[...bounds,tip(-1),tip(1)],.56), top=(x,y)=>P(x,y,z(x,y));
      const floor=square((x,y)=>P(at(x),at(y),0));
      path(c,floor,C.c2,1.6,rgba(C.c2,.18));
      if(m){
        roof.draw(c,C,P,angle,a,null,view.grid);
        roof.profile(c,C,P,a,section);
      }
      else{
        floor.forEach((p,i)=>dash(c,p,square(top)[i],C.axis));
        path(c,square(top),C.c1,1.5,rgba(C.c1,.21));
        if(view.grid)mesh(c,top);
      }
      for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){
        const x=m?(i-2)*.4:.1+.2*i,y=m?(j-2)*.4:.1+.2*j;
        if(m && abs(y-section)<.13)continue;
        const [u,v]=top(x,y),off=flow*(.5-(time*.55+i*.37+j*.29)%1)*38;
        vector(c,[u,v+off+7*flow],[u,v+off-7*flow],C.c3,1.55);
      }
      const origin=top(x,y);
      vector(c,origin,P(...tip(sign)),C.red,3);
      point(c,origin);
      text(c,m?"z = a h(x, y)":"z = ax + y/2",W/2,22,C.ink);
      text(c,flip?"Pháp tuyến hướng xuống":"Pháp tuyến hướng lên",W/2,H-11,C.red);
    },(W,H)=>{
      const r=min(W-50,(H-72)*2)/2, x=W/2-r, y=H-37;
      text(c,m?"Lát đỏ tại y = "+vn(section,2):"Mặt cắt tại y = 0",W/2,22,C.ink);
      const p=t=>[x+2*r*t,y-(H-87)*z(at(t),m?section:0)/2];
      for(let i=0;i<=6;i++){
        const q=p(i/6);
        dash(c,q,[q[0],y],C.axis);
        vector(c,[q[0],q[1]+7*flow],[q[0],q[1]-14*flow],C.c3,1.65);
      }
      path(c,[[x,y],[x+2*r,y]],C.c2,5);
      path(c,seq(96,p),m?C.red:C.c1,2.5);
      if(m)point(c,p(.6),C.ink,4);
      text(c,"Hình chiếu xuống đáy",W/2,H-12,C.c2);
    });
    return [rain?"F = (0, 0, −1)":"F = (0, 0, 1)",vn(area,4),vn(base,4),vn(flow*sign*base,4)];
  },{rotate:true,angle:-.38,format:percent,motion:true});

  // Đạo hàm của diện tích có dấu.
  demo(8,(c,w,h,{v,m})=>{
    c.clearRect(0,0,w,h);
    const x=v/100, f=t=>m?cos(TAU*t):2*t-1, A=t=>m?sin(TAU*t)/TAU:t*t-t;
    pair(c,w,h,(W,H)=>{
      plot(c,W,H,m?"f(t) = cos(2πt)":"f(t) = 2t − 1",f,x,1,"t",C.c1,-1,"signed");
    },(W,H)=>{
      const p=plot(c,W,H,m?"A(x) = sin(2πx)/(2π)":"A(x) = x² − x",A,x,.25,"x",C.c4,-.3,"none");
      const tangent=t=>p(t,A(x)+(t-x)*f(x));
      path(c,[tangent(max(0,x-.16)),tangent(min(1,x+.16))],C.red,2.3);
      point(c,p(x,A(x)));
    });
    return ["A′(x) = f(x)",vn(f(x)),vn(A(x),4),vn(f(x))];
  },{format:percent});

  // Khối tròn xoay. Tại mỗi x, phần đã quét là một hình quạt.
  demo(9,(c,w,h,s)=>{
    c.clearRect(0,0,w,h);
    const t=s.v/100, f=x=>s.m?x*x:x, end=t*TAU, V=PI/(s.m?5:3);
    pair(c,w,h,(W,H)=>{
      const space=(x,a)=>[x,f(x)*cos(a),f(x)*sin(a)];
      const P=camera(W,H,s,[[0,0,0],...seq(60,q=>space(1,q*TAU))],.35);
      const p=(x,a)=>P(...space(x,a));
      const ring=(x,angle)=>seq(64,q=>p(x,angle*q));
      path(c,ring(1,TAU),C.axis);
      dash(c,P(0,0,0),P(1,0,0));
      for(let i=0;i<36;i++){
        const u=end*i/36,d=end/36;
        path(c,[...seq(20,x=>p(x,u)),...seq(20,x=>p(1-x,u+d))],
          s.grid?rgba(C.c1,.29):null,.7,rgba(C.c1,.18));
      }
      if(s.grid)for(let k=1;k<10;k++)path(c,ring(k/10,end),rgba(C.c4,.52));
      path(c,[P(1,0,0),...ring(1,end)],C.c1,1.4,rgba(C.c1,.14));
      path(c,[P(1,0,0),...seq(48,x=>p(x,end))],C.red,2,rgba(C.c2,.44));
      text(c,"Góc quét "+vn(2*t,2)+"π",W/2,22,C.ink);
      text(c,"Quay quanh trục x",W/2,H-10);
    },(W,H)=>{
      plot(c,W,H,"Diện tích quạt tại x",x=>PI*t*f(x)**2,1,PI,"x",C.c1);
    });
    return ["V = "+(s.m?"π/5":"π/3"),vn(end,2),vn(t*V,4),vn(V,4)];
  },{format:v=>vn(2*v/100,2)+"π",rotate:true,angle:-.36});

  // Trên mỗi ô dùng chiều cao tại tâm. Sắp cột theo chiều nhìn.
  demo(10,(c,w,h,s)=>{
    c.clearRect(0,0,w,h);
    const n=s.v, d=2/n, f=(x,y)=>roof.sample(x,y)[0]+(x*x+y*y)/4;
    const heights=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>
      f(-1+(i+.5)*d,-1+(j+.5)*d)));
    const sum=heights.reduce((a,row)=>a+row.reduce((u,v)=>u+v,0),0)*d*d;
    pair(c,w,h,(W,H)=>{
      const P=camera(W,H,s,[-1,1].flatMap(x=>[-1,1].flatMap(y=>[[x,y,0],[x,y,1.25]])),.72);
      const right=sin(s.angle)>0, front=cos(s.angle)>0;
      const face=(ps,col,alpha)=>path(c,ps,s.grid?rgba(C.ink,.4):null,.55,rgba(col,alpha));
      for(let i=0;i<n;i++)for(let j=0;j<n;j++){
        const u=right?i:n-1-i, v=front?j:n-1-j, x=u*d-1, y=v*d-1, z=heights[u][v];
        const X=x+(right?d:0), Y=y+(front?d:0);
        const top=square((a,b)=>P(x+a*d,y+b*d,z));
        const side=(a,b)=>[P(...a,0),P(...b,0),P(...b,z),P(...a,z)];
        face(side([X,y],[X,y+d]),C.c4,.83);
        face(side([x,Y],[x+d,Y]),C.c1,.85);
        face(top,v===(n-1)/2?C.c2:z>.8?C.c3:C.c1,.94);
      }
      if(s.grid)mesh(c,(u,v)=>P(2*u-1,2*v-1,f(2*u-1,2*v-1)),16);
      text(c,n+" × "+n+" cột",W/2,21,C.ink);
      text(c,"Hàng cam tại y = 0",W/2,H-10,C.c2);
    },(W,H)=>{
      const p=plot(c,W,H,"Mặt cắt giữa khối",t=>f(2*t-1,0),1,1.3,"x",C.c1,0,"none","−1");
      for(let i=0;i<n;i++){
        const z=heights[i][(n-1)/2];
        path(c,[p(i/n,0),p(i/n,z),p((i+1)/n,z),p((i+1)/n,0)],C.c2,1,rgba(C.c2,.24));
      }
    });
    return ["V = 8/3",String(n*n),vn(sum,5),vn(abs(sum-8/3),5)];
  },{rotate:true,angle:-.56});

  demo(11,(c,w,h,{m,v})=>{
    c.clearRect(0,0,w,h);
    const t=v/100, lo=x=>m?x:x*x, hi=x=>m?sqrt(x):x;
    const area=m?2*t**1.5/3-t*t/2:t*t/2-t**3/3;
    pair(c,w,h,(W,H)=>{
      const r=min(W-64,H-80), p=(x,y)=>[W/2+r*(x-.5),H/2+r*(.5-y)];
      const q=(x,y)=>m?p(y,x):p(x,y);
      text(c,m?"Giữ y cố định":"Giữ x cố định",W/2,21,C.ink);
      path(c,[p(0,1),p(0,0),p(1,0)],C.axis);
      const strip=a=>[...seq(100,x=>q(a*x,lo(a*x))),...seq(100,x=>q(a*x,hi(a*x))).reverse()];
      path(c,strip(1),C.c1,1.8,rgba(C.c1,.1));
      path(c,strip(t),null,1,rgba(C.c1,.3));
      const a=q(t,lo(t)),b=q(t,hi(t));
      dash(c,q(t,0),a);path(c,[a,b],C.red,3);point(c,a);point(c,b);
      text(c,"y = x",...p(.29,.48),C.c1);
      text(c,"y = x²",...p(.78,.33),C.c1);
      text(c,"0",p(0,0)[0]-10,p(0,0)[1]+13);
      text(c,"x",p(1,0)[0]+9,p(1,0)[1]+4);
      text(c,"y",p(0,1)[0]-12,p(0,1)[1]+4);
      text(c,m?"y ≤ x ≤ √y":"x² ≤ y ≤ x",W/2,H-10,C.red);
    },(W,H)=>plot(c,W,H,m?"Độ dài √y − y":"Độ dài x − x²",x=>hi(x)-lo(x),t,.25,m?"y":"x"));
    return [m?"dx dy":"dy dx",vn(lo(t)),vn(hi(t)),vn(area,4)];
  },{format:percent});


  // Nêm cầu: thay vị trí giữa hai cực, giữ nguyên các độ mở.
  demo(12,(c,w,h,s)=>{
    c.clearRect(0,0,w,h);
    const phi=PI*s.v/100, d=PI/12, span=PI/4, inner=.55;
    const volume=t=>span*(1-inner**3)/3*(cos(t-d)-cos(t+d));
    const xyz=(r,p,q)=>[r*sin(p)*cos(q),r*sin(p)*sin(q),r*cos(p)];
    const center=1.05;
    pair(c,w,h,(W,H)=>{
      const shift=xyz(s.flip ? .76 : 0,phi,center);
      const corner=(r,u,v)=>xyz(r,phi+(2*u-1)*d,center+(v-.5)*span).map((x,i)=>x+shift[i]);
      const bounds=[];
      for(let j=0;j<12;j++)bounds.push(...seq(12,i=>xyz(1,PI*i,TAU*j/12-s.angle)));
      bounds.push(...square((u,v)=>corner(1,u,v)));
      const P=camera(W,H,s,bounds,.34);
      const sp=(r,p,q)=>P(...xyz(r,p,q));
      if(s.grid){
        for(let i=1;i<8;i++)path(c,seq(72,t=>sp(1,PI*i/8,t*TAU)),rgba(C.c1,.28));
        for(let i=0;i<12;i++)path(c,seq(40,t=>sp(1,PI*t,i*PI/6)),rgba(C.c1,.23));
      }
      path(c,seq(72,t=>sp(1,PI/2,t*TAU)),C.axis);
      dash(c,P(0,0,-1),P(0,0,1));
      const pt=(r,u,v)=>P(...corner(r,u,v));
      if(s.flip)for(const i of [0,1])for(const j of [0,1]){
        dash(c,sp(1,phi+(2*i-1)*d,center+(j-.5)*span),pt(1,i,j),C.axis);
      }
      const patch=(fn,col)=>{
        const border=[...seq(18,t=>fn(t,0)),...seq(18,t=>fn(1,t)),
          ...seq(18,t=>fn(1-t,1)),...seq(18,t=>fn(0,1-t))];
        path(c,border,col,1.25,rgba(col,.25));
      };
      patch((u,v)=>pt(inner,u,v),C.c4);
      for(const i of [0,1]){
        patch((u,v)=>pt(inner+(1-inner)*u,i,v),C.c1);
        patch((u,v)=>pt(inner+(1-inner)*u,v,i),C.c2);
      }
      patch((u,v)=>pt(1,u,v),C.red);
      vector(c,P(0,0,0),pt(1,.5,.5),C.red,2);
      text(c,"φ = "+vn(s.v/100,2)+"π",W/2,20,C.ink);
      text(c,"0,55 ≤ r ≤ 1",W/2,H-10);
    },(W,H)=>{
      const p=plot(c,W,H,"Thể tích theo góc φ",t=>volume(PI*t),s.v/100,.12,"φ",C.c4,0,"none","0","π",d/PI,1-d/PI);
      dash(c,p(.5,0),p(.5,volume(PI/2)));
    });
    return ["Δθ = π/4",vn(sin(phi)),vn(volume(phi),5),vn(volume(PI/2),5)];
  },{rotate:true,angle:-.15,format:v=>vn(v/100,2)+"π"});

  demo(13,(c,w,h,s)=>{
    c.clearRect(0,0,w,h);
    const t=s.v/100, height=u=>s.m?1:1+.6*cos(PI*u);
    pair(c,w,h,(W,H)=>{
      const space=(u,z)=>[cos(PI*u),sin(PI*u),z];
      const P=camera(W,H,s,seq(48,u=>space(u,0)).concat(seq(48,u=>space(u,height(u)))),.38);
      const p=(u,k=0)=>P(...space(u,k*height(u)));
      path(c,seq(80,u=>p(u)),C.axis,2);
      path(c,seq(80,u=>p(u,1)),C.axis,1.4);
      for(let i=0;i<60;i++){
        const a=i*t/60,b=(i+1)*t/60;
        path(c,[p(a),p(b),p(b,1),p(a,1)],null,1,rgba(C.c1,.24+.3*a));
        if(s.grid&&i%3===0)path(c,[p(a),p(a,1)],rgba(C.c1,.7));
      }
      if(s.grid)for(let i=1;i<5;i++)path(c,seq(60,u=>p(u*t,i/5)),rgba(C.c4,.5));
      path(c,seq(80,u=>p(u*t,1)),C.c1,2);
      path(c,seq(80,u=>p(u*t)),C.c4,2.2);
      path(c,[p(t),p(t,1)],C.red,3);point(c,p(t,1));
      text(c,"Rèm trên nửa đường tròn",W/2,21,C.ink);
      text(c,"Chiều cao "+vn(height(t)),W/2,H-10,C.red);
    },(W,H)=>plot(c,W,H,"Trải phẳng theo độ dài cung",height,t,1.8,"s",C.c1,0,"fill","0","π"));
    return ["ds = dt",vn(PI*t),vn(height(t)),vn(PI*t+(s.m?0:.6*sin(PI*t)),4)];
  },{rotate:true,angle:.45,format:v=>vn(v/100,2)+"π"});

  // Tại điểm chuyển động, chiếu lực lên tiếp tuyến đơn vị.
  demo(14,(c,w,h,{v,m})=>{
    c.clearRect(0,0,w,h);
    const t=v/100, fy=m?0:-1, speed=hypot(1,2*t), rate=x=>1+2*x*fy;
    pair(c,w,h,(W,H)=>{
      const r=min(W-82,H-90)/1.38;
      const p=(x,y)=>[W/2+r*(x-.6),H/2+r*(.45-y)];
      const a=p(t,t*t), k=rate(t)/(speed*speed);
      const b=p(t+.33,t*t+.33*fy), foot=p(t+.33*k,t*t+.66*t*k);
      for(let i=0;i<5;i++)for(let j=0;j<5;j++){
        vector(c,p(i/4,j/4),p(i/4+.09,j/4+.09*fy),rgba(C.c3,.46),1.2);
      }
      path(c,seq(80,u=>p(u,u*u)),C.c1,2.7);
      const tangent=u=>p(t+u/speed,t*t+2*u*t/speed);
      dash(c,tangent(-.38),tangent(.45),C.muted);
      dash(c,b,foot,C.c4);
      vector(c,a,b,C.c3,3);vector(c,a,foot,C.red,3);point(c,a,C.ink);
      text(c,"F = "+(m?"(1, 0)":"(1, −1)"),W/2,21,C.c3);
      text(c,"Hình chiếu lên tiếp tuyến",W/2,H-10,C.red);
    },(W,H)=>plot(c,W,H,m?"dW/dt = 1":"dW/dt = 1 − 2t",rate,t,1,"t",C.c1,-1,"signed"));
    return ["r(t) = (t, t²)",vn(rate(t)/speed),vn(rate(t)),vn(t+fy*t*t,4)];
  },{format:percent});


  // Phóng đại một ô quanh điểm cố định rồi so với mặt phẳng tiếp xúc.
  demo(15,(c,w,h,s)=>{
    c.clearRect(0,0,w,h);
    const side=(101-s.v)/100, x=.2, y=0, [z,dx,dy]=roof.sample(x,y);
    const flat=(u,v)=>z+dx*(u-x)+dy*(v-y);
    const actual=(u,v)=>roof.sample(u,v)[0];
    const patch=(u,v,f)=>{
      const X=x+side*(u-.5),Y=y+side*(v-.5);
      return [X,Y,f(X,Y)];
    };
    let area=0;
    const n=48;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const X=x+side*((i+.5)/n-.5),Y=y+side*((j+.5)/n-.5);
      const [,a,b]=roof.sample(X,Y);
      area+=hypot(1,a,b)*side*side/(n*n);
    }
    const approx=hypot(1,dx,dy)*side*side;
    const border=(P,f)=>[...seq(30,t=>P(...patch(t,0,f))),...seq(30,t=>P(...patch(1,t,f))),
      ...seq(30,t=>P(...patch(1-t,1,f))),...seq(30,t=>P(...patch(0,1-t,f)))];
    pair(c,w,h,(W,H)=>{
      const P=camera(W,H,s,[...square((u,v)=>[2*u-1,2*v-1,0]),...square((u,v)=>[2*u-1,2*v-1,1])],.62);
      roof.draw(c,C,P,s.angle,1,null,s.grid);
      path(c,border(P,actual),C.red,2.4,rgba(C.c2,.42));
      point(c,P(x,y,z),C.ink);
      text(c,"Ô trên mái gợn",W/2,21,C.ink);
      text(c,"Cạnh đáy "+vn(side,2)+" m",W/2,H-10,C.red);
    },(W,H)=>{
      const outline=[...square((u,v)=>patch(u,v,flat)),...square((u,v)=>patch(u,v,actual))];
      const P=camera(W,H,{...s,zoom:1},outline,.62);
      path(c,border(P,actual),C.c1,2,rgba(C.c1,.24));
      if(s.grid)mesh(c,(u,v)=>P(...patch(u,v,actual)),8);
      path(c,border(P,flat),C.red,1.7,rgba(C.c2,.21));
      const q=P(...patch(0,0,flat));
      vector(c,q,P(...patch(1,0,flat)),C.red);
      vector(c,q,P(...patch(0,1,flat)),C.red);
      point(c,P(x,y,z),C.ink,3);
      text(c,"Phóng to ô đang chọn",W/2,21,C.ink);
      text(c,"Hình bình hành tiếp xúc",W/2,H-10,C.red);
    });
    return ["P(0,2 ; 0)",vn(area,5),vn(approx,5),vn(100*abs(approx/area-1),2)+" %"];
  },{rotate:true,angle:-.65,format:v=>vn((101-v)/100,2)});

  // 16 × 16 đường đi thẳng đứng. Mỗi hạt chỉ cắt đồ thị một lần.
  const random=MML.seeded(256);
  const drops=Array.from({length:256},(_,i)=>{
    const x=(i%16+.5)/8-1, y=(Math.floor(i/16)+.5)/8-1;
    return {x,y,z:roof.sample(x,y)[0],delay:random()};
  });
  demo(16,(c,w,h,s)=>{
    c.clearRect(0,0,w,h);
    const t=s.v/100, direction=s.m?1:-1;
    const sign=direction*(s.flip?-1:1);
    const particles=drops.map(({x,y,z,delay})=>{
      const height=(s.m?0:1)+direction*(2*t-delay);
      return {x,y,height,passed:direction*(height-z)>=0};
    });
    const count=particles.filter(p=>p.passed).length;
    pair(c,w,h,(W,H)=>{
      const P=camera(W,H,s,[-.4,1.4].flatMap(z=>square((x,y)=>[x*2-1,y*2-1,z])),.38);
      const rain=above=>{
        for(const {x,y,height,passed} of particles){
          if((s.m?passed:!passed)!==above)continue;
          const color=passed?C.c2:C.c1, q=P(x,y,height);
          path(c,[P(x,y,height-direction*.055),q],rgba(color,.55),1);
          point(c,q,color,1.9);
        }
      };
      c.save();c.beginPath();c.rect(0,30,W,H-60);c.clip();
      rain(false);
      c.globalAlpha=.69;
      roof.draw(c,C,P,s.angle,1,null,s.grid);
      c.globalAlpha=1;rain(true);
      c.restore();
      text(c,s.m?"Dòng đi lên":"Dòng đi xuống",W/2,21,C.ink);
      text(c,s.flip?"Pháp tuyến xuống":"Pháp tuyến lên",W/2,H-10,C.red);
    },(W,H)=>{
      const size=min(W-50,H-68), d=size/16;
      text(c,"Nhìn từ trên xuống",W/2,21,C.ink);
      particles.forEach(({passed},i)=>{
        const x=(W-size)/2+i%16*d,y=(H-size)/2+Math.floor(i/16)*d;
        c.fillStyle=rgba(passed?C.c2:C.c1,passed ? .87 : .24);c.fillRect(x,y,d-1,d-1);
      });
      text(c,"Ô cam đã có hạt đi qua",W/2,H-10,C.c2);
    });
    return ["256 hạt",String(count),String(256-count),sign>0?"+4":"−4"];
  },{rotate:true,angle:-.45,format:v=>vn(v/50,2),seconds:8,auto:true});
});
