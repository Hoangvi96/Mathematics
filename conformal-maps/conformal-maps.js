/* ==========================================================
   Ánh xạ bảo giác: 5 widget
   1. phép nhân phức  2. z²  3. hàm mũ
   4. Möbius          5. nghịch đảo
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, { "\\Re": "\\operatorname{Re}", "\\Im": "\\operatorname{Im}" });
  MML.init();
  const { COL, makeCanvas, register, label } = FX;
  const $ = id => document.getElementById(id);
  const vn = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace(".", ",").replace("-", "−");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const mul = ([x,y],[u,v]) => [x*u-y*v,x*v+y*u];
  const div = ([x,y],[u,v]) => { const q=u*u+v*v; return [(x*u+y*v)/q,(y*u-x*v)/q]; };
  const maps = {
    linear(z) { const a=linearScale*Math.cos(linearAngle), b=linearScale*Math.sin(linearAngle); return mul(z,[a,b]); },
    square([x,y]) { return [x*x-y*y,2*x*y]; },
    exp([x,y]) { return [Math.exp(x)*Math.cos(y),Math.exp(x)*Math.sin(y)]; },
    mobius([x,y]) { return div([x-1,y],[x+1,y]); },
    inverse(z) { return div([1,0],z); },
  };
  let linearScale=1.05, linearAngle=32*Math.PI/180, expHeight=4.8, inverseCenter=1;
  const points = { square:[0.72,0.45], mobius:[1.25,0.55] };
  const configs = {
    linear:{ xr:[-1.4,1.4], yr:[-1.3,1.3], wr:[-2.1,2.1], vr:[-2.1,2.1], grid:[-1.2,1.2,-1.2,1.2], step:0.3 },
    square:{ xr:[-1.5,1.5], yr:[-1.35,1.35], wr:[-2.6,2.6], vr:[-2.6,2.6], grid:[-1.4,1.4,-1.2,1.2], step:0.35 },
    exp:{ xr:[-1.2,1.2], yr:[-3.7,3.7], wr:[-3.4,3.4], vr:[-3.4,3.4], grid:[-1.1,1.1,-expHeight/2,expHeight/2], step:0.4 },
    mobius:{ xr:[-0.05,3.1], yr:[-2.0,2.0], wr:[-1.3,1.3], vr:[-1.3,1.3], grid:[0.15,3,-1.8,1.8], step:0.4 },
    inverse:{ xr:[-2.1,2.1], yr:[-1.8,1.8], wr:[-2.3,2.3], vr:[-2.3,2.3], grid:[-1.8,1.8,-1.5,1.5], step:0.4 },
  };
  function panels(w,h) {
    if(w<520){ const H=(h-48)/2; return [{x:13,y:18,w:w-26,h:H},{x:13,y:H+37,w:w-26,h:H}]; }
    const W=(w-45)/2; return [{x:13,y:22,w:W,h:h-40},{x:W+32,y:22,w:W,h:h-40}];
  }
  function projection(rect,xr,yr) { return ([x,y]) => [rect.x+(x-xr[0])/(xr[1]-xr[0])*rect.w, rect.y+rect.h-(y-yr[0])/(yr[1]-yr[0])*rect.h]; }
  function frame(ctx,R,P,title,xr,yr) {
    ctx.strokeStyle=COL.line; ctx.lineWidth=1; ctx.strokeRect(R.x,R.y,R.w,R.h);
    const o=P([0,0]); ctx.save(); ctx.beginPath(); ctx.rect(R.x,R.y,R.w,R.h); ctx.clip();
    ctx.strokeStyle=COL.axis; ctx.beginPath(); ctx.moveTo(o[0],R.y);ctx.lineTo(o[0],R.y+R.h);ctx.moveTo(R.x,o[1]);ctx.lineTo(R.x+R.w,o[1]);ctx.stroke();ctx.restore();
    label(ctx,title,R.x+5,R.y-5,{color:COL.ink,size:11,weight:600});
  }
  function curve(ctx,R,P,fn,a,b,color,weight=1.3){
    ctx.save();ctx.beginPath();ctx.rect(R.x,R.y,R.w,R.h);ctx.clip();ctx.beginPath();
    let prev=null,open=false;
    for(let k=0;k<=150;k++){ const t=a+(b-a)*k/150,z=fn(t),p=z&&P(z),ok=p&&Number.isFinite(p[0])&&Number.isFinite(p[1]);
      if(!ok){open=false;prev=null;continue;}
      if(!open || (prev&&Math.hypot(p[0]-prev[0],p[1]-prev[1])>R.w*0.5)){ctx.moveTo(p[0],p[1]);open=true;}else ctx.lineTo(p[0],p[1]); prev=p;
    }
    ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke();ctx.restore();
  }
  function dot(ctx,p,color,r=5){ctx.beginPath();ctx.arc(p[0],p[1],r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle=COL.ink;ctx.lineWidth=1;ctx.stroke();}
  function draw(id,ctx,w,h){
    const cfg=configs[id], R=panels(w,h), left=projection(R[0],cfg.xr,cfg.yr),right=projection(R[1],cfg.wr,cfg.vr),map=maps[id], g=id==="exp"?[-1.1,1.1,-expHeight/2,expHeight/2]:cfg.grid;
    ctx.clearRect(0,0,w,h);frame(ctx,R[0],left,"mặt phẳng z",cfg.xr,cfg.yr);frame(ctx,R[1],right,"mặt phẳng w = f(z)",cfg.wr,cfg.vr);
    const st=cfg.step;
    for(let x=Math.ceil(g[0]/st)*st;x<=g[1]+1e-6;x+=st){
      const color=Math.abs(x)<1e-6?COL.c1:COL.grid;
      curve(ctx,R[0],left,t=>[x,t],g[2],g[3],color,Math.abs(x)<1e-6?2:1.3);
      curve(ctx,R[1],right,t=>map([x,t]),g[2],g[3],Math.abs(x)<1e-6?COL.c1:COL.c1,Math.abs(x)<1e-6?2:0.9);
    }
    for(let y=Math.ceil(g[2]/st)*st;y<=g[3]+1e-6;y+=st){
      curve(ctx,R[0],left,t=>[t,y],g[0],g[1],Math.abs(y)<1e-6?COL.c2:COL.grid,Math.abs(y)<1e-6?2:1.3);
      curve(ctx,R[1],right,t=>map([t,y]),g[0],g[1],COL.c2,Math.abs(y)<1e-6?2:0.9);
    }
    if(id==="square"||id==="mobius") { const z=points[id],out=map(z);dot(ctx,left(z),COL.red);if(Number.isFinite(out[0])&&Math.abs(out[0])<100)dot(ctx,right(out),COL.red); }
    if(id==="inverse") {
      const c=inverseCenter,r=1;curve(ctx,R[0],left,t=>[c+r*Math.cos(t),r*Math.sin(t)],0,2*Math.PI,COL.red,2.4);
      curve(ctx,R[1],right,t=>{const z=[c+r*Math.cos(t),r*Math.sin(t)]; if(Math.hypot(...z)<0.015)return null;return map(z);},0,2*Math.PI,COL.red,2.4);
    }
  }
  function widget(id){const cv=$(id+"-cv"),C=makeCanvas(cv);function resize(){cv.style.height=(cv.getBoundingClientRect().width<520?350:310)+"px";C.resize();draw(id,C.ctx,C.w,C.h);}register(cv,{resize,step(){draw(id,C.ctx,C.w,C.h);}});resize();return C;}
  const canvases=Object.fromEntries(Object.keys(configs).map(id=>[id,widget(id)]));
  function update(){linearScale=+$('linear-scale').value/100;linearAngle=+$('linear-angle').value*Math.PI/180;expHeight=+$('exp-height').value/100;inverseCenter=+$('inverse-center').value/100;
    $('linear-scale-out').textContent=vn(linearScale);$('linear-angle-out').textContent=vn(linearAngle*180/Math.PI,0)+"°";
    $('exp-height-out').textContent=vn(expHeight,1);$('inverse-center-out').textContent=vn(inverseCenter,2);
    $('linear-stat').textContent="|f′| = "+vn(linearScale);$('square-stat').textContent="|f′| = "+vn(2*Math.hypot(...points.square));
    $('exp-stat').textContent="cao "+vn(expHeight,1);$('mobius-stat').textContent="|f′| = "+vn(2/((points.mobius[0]+1)**2+points.mobius[1]**2));
    $('inverse-stat').textContent=Math.abs(inverseCenter-1)<0.005?"đường tròn qua 0":"tâm "+vn(inverseCenter,2);
  }
  ['linear-scale','linear-angle','exp-height','inverse-center'].forEach(id=>$(id).addEventListener('input',update));
  $('square-origin').onclick=()=>{points.square=[0,0];update();};$('square-regular').onclick=()=>{points.square=[0.72,0.45];update();};
  $('mobius-reset').onclick=()=>{points.mobius=[1.25,0.55];update();};
  for(const id of ['square','mobius']){const C=canvases[id],cv=C.cv;MML.grabTouch(cv);let active=false;
    const move=e=>{const r=cv.getBoundingClientRect(),R=panels(C.w,C.h)[0],cfg=configs[id],px=e.clientX-r.left,py=e.clientY-r.top;
      points[id]=[clamp(cfg.xr[0]+(px-R.x)/R.w*(cfg.xr[1]-cfg.xr[0]),id==='mobius'?0.08:cfg.xr[0],cfg.xr[1]),clamp(cfg.yr[1]-(py-R.y)/R.h*(cfg.yr[1]-cfg.yr[0]),cfg.yr[0],cfg.yr[1])];update();};
    cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),R=panels(C.w,C.h)[0],x=e.clientX-r.left,y=e.clientY-r.top;if(x<R.x||x>R.x+R.w||y<R.y||y>R.y+R.h)return;active=true;cv.setPointerCapture(e.pointerId);move(e);});
    cv.addEventListener('pointermove',e=>{if(active)move(e);});cv.addEventListener('pointerup',()=>active=false);cv.addEventListener('pointercancel',()=>active=false);
  }
  update();
});
