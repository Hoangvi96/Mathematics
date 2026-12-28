/* Bảy mô phỏng: cát tuyến, đồ thị đạo hàm, dây chuyền, hai lát đứng,
   mặt phẳng tiếp xúc, hướng leo dốc và hình dạng quanh điểm dừng. */
document.addEventListener("DOMContentLoaded",()=>{
  Object.assign(MML.MACROS,{"\\grad":"\\nabla"});
  MML.init();
  const {COL:C,makeCanvas,register,arrow,rgba,label}=FX;
  const {sin,cos,abs,min,max,sqrt,hypot,PI}=Math, tau=2*PI;
  const {hill}=window.MMLCover;
  const vn=(v,d=2)=>(abs(v)<.5*10**-d?0:v).toFixed(d).replace(".",",").replace("-","−");
  const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  const clamp=(v,a,b)=>max(a,min(b,v));
  const motion=matchMedia("(prefers-reduced-motion: reduce)");

  function line(c,pts,col=C.axis,width=1,fill){
    c.beginPath();
    pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(fill){c.closePath();c.fillStyle=fill;c.fill();}
    if(col){c.strokeStyle=col;c.lineWidth=width;c.stroke();}
  }
  function dash(c,p,q,col=C.muted){
    c.setLineDash([4,4]);line(c,[p,q],col);c.setLineDash([]);
  }
  function dot(c,[x,y],color=C.red,r=4.6){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
    c.strokeStyle=C.grid;c.lineWidth=1.4;c.stroke();
  }
  function vec(c,[x,y],[u,v],col=C.red,width=2.6){
    arrow(c,x,y,u-x,v-y,col,width,8);
  }
  function text(c,txt,x,y,color=C.ink,align="center",size=12){
    label(c,txt,x,y,{color,align,size,weight:600});
  }
  function frame(c,x,y,w,h,draw){
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
    draw(w,h);c.restore();
  }
  function pair(c,w,h,first,second){
    const wide=w>=520, X=wide?Math.round(w*.52):0,Y=wide?0:h/2;
    frame(c,0,0,X||w,Y||h,first);
    line(c,wide?[[X,16],[X,h-16]]:[[16,Y],[w-16,Y]],C.line);
    frame(c,X,Y,w-X,h-Y,second);
  }
  function graph(c,w,h,title,[a,b,lo,hi],curve,options={}){
    const L=39,R=w-17,T=44,B=h-32;
    const p=(x,y)=>[L+(x-a)*(R-L)/(b-a),B-(y-lo)*(B-T)/(hi-lo)];
    const tick=v=>vn(v,Number.isInteger(v)?0:1);
    const color=options.color||C.c1;
    text(c,title,w/2,23,color);
    for(let i=0;i<=4;i++){
      const x=a+(b-a)*i/4, y=lo+(hi-lo)*i/4;
      line(c,[p(x,lo),p(x,hi)],C.grid);
      line(c,[p(a,y),p(b,y)],C.grid);
      if(i%2===0)text(c,tick(x),p(x,lo)[0],B+19,C.muted);
    }
    for(const y of [lo,hi,0]){
      if(y===0&&(lo===0||hi===0))continue;
      text(c,tick(y),L-6,p(a,y)[1]+4,C.muted,"right",11);
    }
    if(lo===0)text(c,"0",L-6,B+4,C.muted,"right",11);
    line(c,[p(a,0),p(b,0)],C.axis);
    line(c,[p(0,lo),p(0,hi)],C.axis);
    const samples=(f,start=a,end=b)=>seq(180,t=>{const x=start+(end-start)*t;return p(x,f(x));});
    c.save();c.beginPath();c.rect(L-4,T-5,R-L+8,B-T+10);c.clip();
    line(c,samples(curve),color,2.45);
    if(options.extra)options.extra(p,samples);
    if(options.at!==undefined){
      const x=options.at,y=curve(x);
      dash(c,p(x,0),p(x,y));
      if(options.slope!==undefined){
        const s=options.slope,r=(b-a)*.21;
        line(c,[p(x-r,y-s*r),p(x+r,y+s*r)],C.red,2.3);
      }
      dot(c,p(x,y));
    }
    c.restore();
    return p;
  }

  // Góc nhìn độc lập với điểm và hướng đang đo.
  function projection(w,h,s,scaleZ,fn,limit){
    const a=s.yaw,b=s.pitch;
    const vertical=(x,y,z)=>(x*sin(a)+y*cos(a))*sin(b)-z*scaleZ*cos(b);
    let lo=0,hi=0;
    for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){
      const x=i*limit/10,y=j*limit/10,v=vertical(x,y,fn(x,y));
      lo=min(lo,v);hi=max(hi,v);
    }
    const k=min((w-36)/(2*limit*(abs(cos(a))+abs(sin(a)))),(h-72)/(hi-lo))*s.zoom;
    return (x,y,z)=>[w/2+k*(x*cos(a)-y*sin(a)),h/2+6+k*(vertical(x,y,z)-(hi+lo)/2)];
  }
  function surface(c,P,s,fn,limit=1.5){
    const n=32,d=2*limit/n;
    const grid=seq(n,v=>seq(n,u=>{
      const x=(2*u-1)*limit,y=(2*v-1)*limit,z=fn(x,y);
      return {p:P(x,y,z),z};
    }));
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=sin(s.yaw)>0?i:n-1-i,y=cos(s.yaw)>0?j:n-1-j;
      const cell=[grid[y][x],grid[y][x+1],grid[y+1][x+1],grid[y+1][x]];
      const z=cell.reduce((v,p)=>v+p.z,0)/4;
      const color=z<-.4?C.c4:z<.12?C.c1:z<.65?C.c5:C.c2;
      const pts=cell.map(v=>v.p);
      line(c,pts,null,0,C.grid);
      line(c,pts,rgba(color,.42),.75,rgba(color,clamp(.34+.1*z,.16,.58)));
      if(s.grid){
        if(i%2===0)line(c,[pts[0],pts[3]],rgba(C.ink,.31),.8);
        if(j%2===0)line(c,[pts[0],pts[1]],rgba(C.ink,.31),.8);
      }
    }
  }
  function highlight(c,pts,color=C.red){
    line(c,pts,C.grid,5);line(c,pts,color,2.5);
  }
  function demo(id,draw,format,opts={}){
    const root=document.getElementById("d"+id), find=q=>root.querySelector(q);
    const cv=find("canvas"), box=makeCanvas(cv);
    const slider=find("input"), play=find(".play"), speed=find("select"), stat=find(".stat");
    const labels=[...root.querySelectorAll(".metrics b")];
    const s={v:+slider.value,mode:opts.mode??0,yaw:opts.angle??-.38,pitch:.46,zoom:1,grid:true};
    let active=false,dirty=true,start=+slider.min,end=+slider.max,t=s.v;
    const set=v=>{
      slider.value=v;s.v=+slider.value;find("output").textContent=format(s.v);
      slider.setAttribute("aria-valuetext",format(s.v));dirty=true;
    };
    const run=on=>{
      active=on;play.textContent=on?"Tạm dừng":s.v===end?"Chạy lại":"Chạy";
      play.classList.toggle("on",on);
    };
    const move=v=>{t=clamp(v,start,end);set(t);run(false);};
    const render=()=>{
      const {ctx:c,w,h}=box;
      c.clearRect(0,0,w,h);c.lineJoin="round";c.lineCap="round";
      const vals=draw(c,w,h,s);
      [stat,...labels].forEach((el,i)=>{if(el.textContent!==vals[i])el.textContent=vals[i];});
      dirty=false;
    };
    slider.oninput=()=>{move(+slider.value);render();};
    play.onclick=()=>{if(!active&&s.v===end){t=start;set(start);}run(!active);};
    const modes=[...root.querySelectorAll(".modes button")];
    modes.forEach((button,i)=>button.onclick=()=>{
      if(button.dataset.target!==undefined)move(+button.dataset.target);
      else{
        modes.forEach(b=>b.setAttribute("aria-pressed",b===button));
        s.mode=i;
        if(id===1&&s.v===end)move(40);
      }
      render();
    });
    if(opts.rotate||opts.pointer){
      cv.classList.add("interactive");
      MML.grabTouch(cv);
      let drag;
      const pick=e=>{
        const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
        if(opts.pointer)opts.pointer(x,y,box.w,box.h,move);
        else{
          s.yaw=drag.yaw+(x-drag.x)*.012;
          s.pitch=clamp(drag.pitch+(y-drag.y)*.009,-1.4,1.4);
          dirty=true;
        }
      };
      cv.onpointerdown=e=>{
        const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
        if(e.button!==0||(box.w<520?y>box.h/2:x>box.w*.52))return;
        drag={x,y,yaw:s.yaw,pitch:s.pitch};cv.setPointerCapture(e.pointerId);pick(e);
      };
      cv.onpointermove=e=>{if(drag)pick(e);};
      cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=()=>drag=null;
    }
    if(opts.rotate){
      const reset=()=>{s.yaw=opts.angle??-.38;s.pitch=.46;s.zoom=1;dirty=true;};
      const zoom=f=>{s.zoom=clamp(s.zoom*f,.65,2.4);dirty=true;};
      find(".in").onclick=()=>zoom(1.2);find(".out").onclick=()=>zoom(1/1.2);
      find(".reset").onclick=reset;
      find(".grid").onclick=e=>{s.grid=!s.grid;e.currentTarget.setAttribute("aria-pressed",s.grid);dirty=true;};
      cv.onkeydown=e=>{
        switch(e.key){
          case "ArrowRight":s.yaw+=.12;break;
          case "ArrowLeft":s.yaw-=.12;break;
          case "ArrowDown":s.pitch=min(1.4,s.pitch+.12);break;
          case "ArrowUp":s.pitch=max(-1.4,s.pitch-.12);break;
          case "+":case "=":zoom(1.2);break;
          case "-":zoom(1/1.2);break;
          case "Home":reset();break;
          default:return;
        }
        e.preventDefault();dirty=true;
      };
    }
    function resize(){
      cv.style.height=(cv.clientWidth<520?462:340)+"px";
      box.resize();render();
    }
    addEventListener("themechange",()=>dirty=true);
    set(t);run(!motion.matches && !!opts.auto);
    register(cv,{resize,step(dt){
      if(active){
        t=min(end,t+(end-start)*dt*Number(speed.value)/(opts.seconds||9));
        if(Math.round(t)!==s.v)set(t);
        if(t===end)run(false);
      }
      if(dirty)render();
    }});
    resize();
  }

  const decimal=v=>vn(v/100,2);
  const graphDrag=(a,b)=>(x,y,w,h,move)=>{
    const width=w<520?w:Math.round(w*.52);
    move(a+(b-a)*clamp((x-39)/(width-56),0,1));
  };
  demo(1,(c,w,h,{v,mode})=>{
    const step=(100-v)/100, kink=mode===2, a=kink?0:1, f=kink?abs:x=>x*x;
    const side=mode===1?-1:1, q=a+side*step;
    const secant=kink?side:2+side*step;
    pair(c,w,h,(W,H)=>{
      graph(c,W,H,kink?"f(x) = |x|":"f(x) = x²",kink?[-1.5,1.5,-.5,2]:[0,2,-1,4],f,{
        extra(p){
          const through=(m,col)=>line(c,[p(a-2,f(a)-2*m),p(a+2,f(a)+2*m)],col,2.3);
          if(!kink)through(2,C.red);
          if(step){
            through(secant,C.c2);
            dash(c,p(a,f(a)),p(q,f(a)));dash(c,p(q,f(a)),p(q,f(q)));
            dot(c,p(q,f(q)),C.c2);
            if(kink){through(-1,C.c4);dot(c,p(-step,step),C.c4);}
          }
          dot(c,p(a,f(a)));
        }
      });
    },(W,H)=>{
      graph(c,W,H,"Độ dốc cát tuyến theo h",[-1,1,kink?-1.5:0,kink?1.5:4],x=>kink?1:2+x,{
        extra(p){
          if(kink){
            line(c,[p(-1,1),p(0,1)],C.grid,4);
            line(c,[p(-1,-1),p(0,-1)],C.c4,2.5);
            dot(c,p(0,1),C.grid);dot(c,p(0,-1),C.grid);
            if(step){dot(c,p(step,1),C.c2);dot(c,p(-step,-1),C.c4);}
          }else{
            dash(c,p(-1,2),p(1,2),C.red);
            dot(c,p(0,2));if(step)dot(c,p(side*step,secant),C.c2);
          }
        }
      });
    });
    return [kink?"a = 0":"a = 1",kink&&step?"±"+vn(step):vn(side*step),!step?"Không xác định":kink?"−1 và 1":vn(secant),kink?"Không có":"2"];
  },v=>vn(1-v/100),{auto:true,seconds:7});

  demo(2,(c,w,h,{v,mode})=>{
    const x=v/100, f=mode?sin:t=>t**3-3*t, d=mode?cos:t=>3*t*t-3;
    pair(c,w,h,(W,H)=>graph(c,W,H,mode?"f(x) = sin x":"f(x) = x³ − 3x",
      [-2,2,-2.5,2.5],f,{at:x,slope:d(x)}),
      (W,H)=>graph(c,W,H,mode?"f′(x) = cos x":"f′(x) = 3x² − 3",
        [-2,2,mode?-1.5:-4,mode?1.5:10],d,{color:C.c4,at:x,extra(p,samples){
          line(c,samples(d,-2,x),C.c2,3.3);
          for(const t of [-1,1])dot(c,p(t*(mode?PI/2:1),0),C.c3,3.5);
        }}));
    return [abs(d(x))<1e-9?"Nằm ngang":d(x)>0?"Đi lên":"Đi xuống",vn(x),vn(f(x)),vn(d(x))];
  },decimal,{auto:true,seconds:12,pointer:graphDrag(-200,200)});

  demo(3,(c,w,h,{v,mode})=>{
    const x=v/100, u=x*x, g=mode?t=>t*t:sin, d=mode?2*u:cos(u);
    pair(c,w,h,(W,H)=>graph(c,W,H,"Bước 1 · u = x²",[-2,2,0,4],t=>t*t,{at:x,slope:2*x}),
      (W,H)=>graph(c,W,H,mode?"Bước 2 · y = u²":"Bước 2 · y = sin u",
        [0,4,mode?0:-1.4,mode?16:1.4],g,{at:u,slope:d,color:C.c4}));
    return ["u = "+vn(u),vn(2*x),vn(d,3),vn(2*x*d,3)];
  },decimal,{pointer:graphDrag(-200,200)});

  const height=(x,y)=>hill(x,y)[0];
  demo(4,(c,w,h,s)=>{
    const t=s.v/100, alongY=s.mode, xy=q=>alongY?[0,q]:[q,0];
    const f=q=>height(...xy(q)), slope=hill(...xy(t))[1+alongY];
    pair(c,w,h,(W,H)=>{
      const P=projection(W,H,s,.81,height,1.5);
      surface(c,P,s,height);
      const cut=q=>P(...xy(q),f(q)), contact=d=>P(...xy(t+d),f(t)+slope*d);
      highlight(c,seq(100,u=>cut(3*u-1.5)),C.c1);
      highlight(c,[contact(-.54),contact(.54)]);
      dot(c,cut(t));
      text(c,alongY?"Giữ x = 0":"Giữ y = 0",W/2,22);
    },(W,H)=>graph(c,W,H,alongY?"Mặt cắt F(0, y)":"Mặt cắt F(x, 0)",
      [-1.5,1.5,-1.5,1.5],f,{at:t,slope}));
    return [alongY?"Theo y":"Theo x",vn(xy(t)[0])+" ; "+vn(xy(t)[1]),vn(f(t),3),vn(slope,3)];
  },decimal,{rotate:true,auto:true,seconds:10});

  // Co cả ba trục cùng tỉ lệ để nhìn được sai số so với độ dài bước.
  demo(5,(c,w,h,s)=>{
    const r=(101-s.v)/100, bad=s.mode===1;
    const g=(x,y)=>x||y?x*y/hypot(x,y):0;
    const flat=(x,y)=>bad?0:1.2*x+.9*y;
    const fn=(x,y)=>bad?g(x,y):(height(r*x,r*y)-.4)/r;
    const actual=t=>fn(t,t), model=t=>flat(t,t);
    pair(c,w,h,(W,H)=>{
      const P=projection(W,H,s,.67,bad?fn:flat,1.06);
      surface(c,P,s,fn,1);
      line(c,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>P(x,y,flat(x,y))),C.c2,1.7,rgba(C.c2,.24));
      highlight(c,seq(70,u=>{const t=2*u-1;return P(t,t,actual(t));}));
      dot(c,P(0,0,0),C.ink);
      text(c,"Phóng đại "+vn(1/r,1)+"×",W/2,22);
    },(W,H)=>graph(c,W,H,"Lát chéo sau phóng đại",[-1,1,bad?-1:-2.5,bad?1:2.5],actual,{
      color:C.red,extra(p,samples){
        line(c,samples(model),C.c2,2);
        dash(c,p(1,model(1)),p(1,actual(1)));
        dot(c,p(1,actual(1)));
      }
    }));
    return [bad?"G(x, y)":"F(x, y)",vn(r),vn(r*abs(actual(1)-model(1)),5),vn(abs(actual(1)-model(1))/sqrt(2),4)];
  },v=>vn((101-v)/100),{rotate:true,angle:-.92});


  // Bản đồ dùng cùng hàm độ cao với các lát đứng. Nội suy đường đồng mức.
  const map=document.createElement("canvas");map.width=map.height=360;
  let mapTheme;
  function terrain(){
    if(mapTheme===C.c1)return map;
    mapTheme=C.c1;
    const c=map.getContext("2d"), n=90;
    const heights=seq(n,y=>seq(n,x=>height(3*x-1.5,1.5-3*y)));
    c.fillStyle=C.grid;c.fillRect(0,0,360,360);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const z=heights[j][i];
      c.fillStyle=rgba(z<0?C.c4:z<.4?C.c1:z<.9?C.c3:C.c2,.15+.19*abs(z));
      c.fillRect(4*i,4*j,4,4);
    }
    for(let step=-9;step<=9;step++){
      const level=step*.2;
      c.beginPath();
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const cell=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];
        let first=true;
        cell.forEach(([x,y],k)=>{
          const [u,v]=cell[(k+1)%4],a=heights[y][x],b=heights[v][u];
          if((a>level)===(b>level))return;
          const t=(level-a)/(b-a), X=(x+(u-x)*t)*4,Y=(y+(v-y)*t)*4;
          if(first)c.moveTo(X,Y);else c.lineTo(X,Y);
          first=!first;
        });
      }
      c.strokeStyle=step===2?C.ink:rgba(C.ink,.36);c.lineWidth=step===2?2.6:1.3;c.stroke();
    }
    return map;
  }
  const steep=Math.atan2(.9,1.2);
  const angle=v=>vn(v/1000,3);
  demo(6,(c,w,h,{v})=>{
    const t=v/1000, rate=u=>1.2*cos(u)+.9*sin(u);
    pair(c,w,h,(W,H)=>{
      const R=min(W-42,H-68)/2;
      const p=(x,y)=>[W/2+R*x/1.5,H/2-R*y/1.5];
      c.drawImage(terrain(),W/2-R,H/2-R,R*2,R*2);
      const o=p(0,0), tip=p(cos(t),sin(t));
      line(c,[p(-.84,1.12),p(.84,-1.12)],rgba(C.ink,.7),1.3);
      vec(c,o,p(1.2,.9),C.c1,4);
      line(c,[o,tip],C.grid,5);vec(c,o,tip,C.red,2.8);
      dot(c,o,C.ink);dot(c,tip,C.red,5);
      text(c,"Bản đồ đồng mức",W/2,20);
      text(c,"∇F",W/2-30,H-9,C.c1);text(c,"Hướng đi",W/2+25,H-9,C.red);
    },(W,H)=>graph(c,W,H,"Độ dốc theo góc θ",[0,6.4,-1.8,1.8],rate,{at:t,color:C.c4,
      extra(p){dot(c,p(steep,1.5),C.c3);dot(c,p(steep+PI,-1.5),C.c3);}}));
    return ["θ = "+angle(v)+" rad",vn(cos(t),3),vn(sin(t),3),vn(rate(t),3)];
  },angle,{auto:true,seconds:15,pointer:(x,y,w,h,move)=>{
    const dx=x-(w<520?w/2:Math.round(w*.52)/2),dy=(w<520?h/4:h/2)-y;
    if(hypot(dx,dy)>5)move(1000*((Math.atan2(dy,dx)+tau)%tau));
  }});

  demo(7,(c,w,h,s)=>{
    const t=s.v/1000, a=s.mode===2?-1:1,b=s.mode===0?2:-2;
    const f=(x,y)=>(a*x*x+b*y*y)/2;
    const curve=u=>f(u*cos(t),u*sin(t)),K=2*curve(1);
    pair(c,w,h,(W,H)=>{
      const P=projection(W,H,s,.51,f,1.3);
      surface(c,P,s,f,1.3);
      highlight(c,seq(80,v=>{const u=2.5*v-1.25;return P(u*cos(t),u*sin(t),curve(u));}));
      dot(c,P(0,0,0),C.ink);
      text(c,["Đáy bát","Yên ngựa","Đỉnh đồi"][s.mode],W/2,21);
    },(W,H)=>graph(c,W,H,"Độ cao dọc lát cắt",[-1.2,1.2,-1.5,1.5],curve,
      {color:C.red,at:0,slope:0}));
    return ["θ = "+angle(s.v)+" rad","0",vn(a*b,0),vn(K,3)];
  },angle,{rotate:true,angle:-.6,mode:1,auto:true,seconds:12});
});
