/* ==========================================================
   Phương trình vi phân — các widget tương tác
   1. trường hướng, bấm để vẽ nghiệm (tách biến / tuyến tính / Bernoulli / Riccati)
   2. mẹo Bernoulli: logistic y(t) và z = 1/y
   3. nhảy dù: rơi có lực cản bậc hai (Riccati), mở dù
   4. con lắc thật và con lắc điều hoà
   5. lò xo tắt dần + nghiệm phương trình đặc trưng trên mặt phẳng phức
   6. dao động cưỡng bức, đường cong cộng hưởng
   7. Euler và RK4 trên mặt phẳng pha của x″ = −x
   Quy ước màu: nghiệm xanh dương · đạo hàm cam · ω tím · vế phải xanh lá
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\cy": "\\htmlClass{sym sym-y}{y}",
    "\\cdy": "\\htmlClass{sym sym-dy}{y'}",
    "\\cw": "\\htmlClass{sym sym-w}{\\omega}",
    "\\cf": "\\htmlClass{sym sym-f}{f}",
    "\\cq": "\\htmlClass{sym sym-f}{q}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, Axes, btnGroup, bindRange, arrow } = FX;
  const $ = id => document.getElementById(id);
  const fmt = (v, d = 2) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace(".", ",").replace("-", "−");
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const dot = (ctx, x, y, r, fill, line, lw = 1.5) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); } };
  const hline = (ctx, A, y, col, dash = [5, 4]) => { if (y < A.y0 || y > A.y1) return; ctx.save(); ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(A.L, A.Y(y)); ctx.lineTo(A.L + A.W, A.Y(y)); ctx.stroke(); ctx.restore(); };
  // RK4 cho hệ y′ = f(t, y), y là mảng
  function rk4(f, t, y, h) {
    const k1 = f(t, y), y2 = y.map((v, i) => v + h / 2 * k1[i]), k2 = f(t + h / 2, y2), y3 = y.map((v, i) => v + h / 2 * k2[i]),
      k3 = f(t + h / 2, y3), y4 = y.map((v, i) => v + h * k3[i]), k4 = f(t + h, y4);
    return y.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }
  const kick = draw => { addEventListener("themechange", draw); requestAnimationFrame(draw); };

  /* ======================================================
     1. Trường hướng
     ====================================================== */
  (() => {
    const cv = $("field-cv"); if (!cv) return;
    const C = makeCanvas(cv), ctx = C.ctx;
    const P = {
      sep: { f: (x, y) => -2 * x * y, xr: [-3, 3], yr: [-2.5, 2.5], seeds: [[0, 1], [0, 2], [0, -1.2], [0, 0.4], [0, 0]],
        txt: "Tách biến: $\\int dy/y=\\int -2x\\,dx$ cho $y=Ce^{-x^2}$. Mọi nghiệm là một “quả chuông” Gauss, và $y=0$ cũng là một nghiệm." },
      lin: { f: (x, y) => x - y, xr: [-3, 4], yr: [-3, 4], seeds: [[-2, 3.5], [-2, -2], [0, 0], [-1, 1.5], [2, 3.8]],
        txt: "Tuyến tính: thừa số tích phân $e^x$ cho $y=x-1+Ce^{-x}$. Mọi nghiệm bị hút về đường thẳng $y=x-1$." },
      log: { f: (x, y) => y * (1 - y), xr: [-4, 6], yr: [-0.6, 1.8], seeds: [[0, 0.05], [0, 0.5], [0, 1.6], [0, -0.03], [0, 1], [0, 0]],
        txt: "Bernoulli ($n=2$), mô hình logistic với $r=K=1$. Hai nghiệm hằng: $y=1$ hút các nghiệm khác về nó (ổn định), $y=0$ đẩy chúng ra xa (không ổn định)." },
      ric: { f: (x, y) => x * x + y * y, xr: [-3, 3], yr: [-3, 3], seeds: [[0, 0], [0, -1], [0, -2.5], [-1.5, -3]],
        txt: "Riccati: không có nghiệm dạng công thức sơ cấp (Liouville, 1841). Nghiệm qua $(0,0)$ phóng lên vô cực khi $x\\to2{,}0031\\ldots$" },
    };
    let key = "sep", sols = [], last = null;
    const A = new Axes({ pad: [10, 12, 24, 36], xgrid: true, xlabel: "x", ylabel: "y" });
    function solve(x0, y0) {
      const { f, xr, yr } = P[key], h = (xr[1] - xr[0]) / 900, span = yr[1] - yr[0], out = [];
      for (const dir of [-1, 1]) {
        const pts = []; let x = x0, y = [y0];
        for (let i = 0; i < 4000; i++) {
          pts.push([x, y[0]]); if (x < xr[0] || x > xr[1] || y[0] > yr[1] + span || y[0] < yr[0] - span || !isFinite(y[0])) break;
          y = rk4((t, v) => [f(t, v[0])], x, y, dir * h); x += dir * h;
        }
        out.push(dir < 0 ? pts.reverse() : pts);
      }
      return [...out[0], ...out[1].slice(1)];
    }
    function setKey(k) { key = k; const p = P[k]; [A.x0, A.x1] = p.xr; [A.y0, A.y1] = p.yr; sols = p.seeds.map(([x, y]) => solve(x, y)); last = null;
      setHTML($("w1-read"), p.txt); MML.renderMath($("w1-read")); draw(); }
    function draw() {
      const { w, h } = C; if (!w) return; ctx.clearRect(0, 0, w, h); A.layout(C); A.draw(ctx);
      const { f } = P[key], sx = A.W / (A.x1 - A.x0), sy = A.H / (A.y1 - A.y0), nx = Math.max(12, Math.round(A.W / 30)), ny = Math.max(9, Math.round(A.H / 28));
      ctx.strokeStyle = rgba(COL.c2, 0.55); ctx.lineWidth = 1.3; ctx.beginPath();
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const x = A.x0 + (i + 0.5) / nx * (A.x1 - A.x0), y = A.y0 + (j + 0.5) / ny * (A.y1 - A.y0), s = f(x, y);
        let dx = sx, dy = -s * sy; const L = Math.hypot(dx, dy), r = 7; dx *= r / L; dy *= r / L;
        ctx.moveTo(A.X(x) - dx, A.Y(y) - dy); ctx.lineTo(A.X(x) + dx, A.Y(y) + dy);
      }
      ctx.stroke();
      sols.forEach((pts, i) => { const newest = i === sols.length - 1 && last;
        A.poly(ctx, pts.map(p => p[0]), pts.map(p => p[1]), { color: newest ? COL.c4 : COL.c1, lw: newest ? 2.8 : 2 }); });
      if (last) dot(ctx, A.X(last[0]), A.Y(last[1]), 5, COL.c4, "#fff");
      setHTML($("w1-stat"), last ? `y(${fmt(last[0])}) = ${fmt(last[1])}` : "bấm vào hình để thêm nghiệm");
    }
    btnGroup("#w-field [data-ode]", "ode", setKey);
    $("w1-clear").addEventListener("click", () => { sols = []; last = null; draw(); });
    cv.addEventListener("pointerdown", e => { const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (px < A.L || px > A.L + A.W || py < A.T || py > A.T + A.H) return;
      last = [A.invX(px), A.invY(py)]; sols.push(solve(...last)); if (sols.length > 14) sols.shift(); draw(); });
    register(cv, { resize: () => { C.resize(); draw(); }, step() {} });
    setKey("sep"); kick(draw);
  })();

  /* ======================================================
     2. Logistic và z = 1/y
     ====================================================== */
  (() => {
    const cv = $("bern-cv"); if (!cv) return;
    const fit = () => { cv.style.height = (cv.getBoundingClientRect().width < 520 ? 460 : 280) + "px"; }; fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    let r = 0.8, K = 2, y0 = 0.1, tau = 0;
    const T = 12, y = t => K / (1 + (K / y0 - 1) * Math.exp(-r * t));
    const Ay = new Axes({ x0: 0, x1: T, pad: [14, 14, 24, 38], xlabel: "t", ylabel: "y(t)", rect: c => c.w < 520 ? { x: 0, y: 0, w: c.w, h: c.h / 2 } : { x: 0, y: 0, w: c.w / 2, h: c.h } });
    const Az = new Axes({ x0: 0, x1: T, pad: [14, 14, 24, 38], xlabel: "t", ylabel: "z = 1/y", rect: c => c.w < 520 ? { x: 0, y: c.h / 2, w: c.w, h: c.h / 2 } : { x: c.w / 2, y: 0, w: c.w / 2, h: c.h } });
    bindRange("w2-r", v => fmt(v), v => { r = v; });
    bindRange("w2-K", v => fmt(v), v => { K = v; });
    bindRange("w2-y0", v => fmt(v), v => { y0 = v; });
    function draw() {
      const { w, h } = C; if (!w) return; ctx.clearRect(0, 0, w, h);
      Ay.y0 = 0; Ay.y1 = Math.max(K, y0) * 1.15; Az.y0 = 0; Az.y1 = Math.max(1 / K, 1 / y0) * 1.1;
      Ay.layout(C).draw(ctx); Az.layout(C).draw(ctx);
      hline(ctx, Ay, K, COL.c1); label(ctx, "K", Ay.L + Ay.W - 4, Ay.Y(K) - 5, { align: "right", size: 12, weight: 700, color: COL.c1 });
      hline(ctx, Az, 1 / K, COL.c4); label(ctx, "1/K", Az.L + Az.W - 4, Az.Y(1 / K) - 5, { align: "right", size: 12, weight: 700, color: COL.c4 });
      Ay.fn(ctx, y, { color: COL.c1, lw: 2.6 }); Az.fn(ctx, t => 1 / y(t), { color: COL.c4, lw: 2.6 });
      dot(ctx, Ay.X(tau), Ay.Y(y(tau)), 5, COL.c1, "#fff"); dot(ctx, Az.X(tau), Az.Y(1 / y(tau)), 5, COL.c4, "#fff");
      label(ctx, "logistic: chữ S", Ay.L + 10, Ay.T + 30, { size: 12, color: COL.muted });
      label(ctx, "sau khi đổi biến: đường mũ", Az.L + 10, Az.T + 30, { size: 12, color: COL.muted });
      setHTML($("w2-stat"), `y(${fmt(tau, 1)}) = ${fmt(y(tau))} · z = ${fmt(1 / y(tau))}`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) { tau = (tau + dt * 1.6) % T; draw(); } });
  })();

  /* ======================================================
     3. Nhảy dù
     ====================================================== */
  (() => {
    const cv = $("drag-cv"); if (!cv) return;
    const C = makeCanvas(cv), ctx = C.ctx, g = 9.8, H0 = 4000, T = 70, tOpen = 40, cOpen = 22;
    let m = 80, c = 0.25, open = true, tau = 0, data = null;
    const A = new Axes({ x0: 0, x1: T, y0: 0, y1: 80, pad: [12, 14, 24, 40], xlabel: "t (s)", ylabel: "v (m/s)", xgrid: true,
      rect: q => ({ x: 70, y: 0, w: q.w - 70, h: q.h }) });
    function compute() {
      const ts = [0], vs = [0], hs = [H0]; let s = [0, H0], t = 0, dt = 0.02;
      const f = (t, s) => { const cc = open && t >= tOpen ? cOpen : c; return [g - cc / m * s[0] * s[0], -s[0]]; };
      while (t < T - 1e-9) { s = rk4(f, t, s, dt); t += dt; ts.push(t); vs.push(s[0]); hs.push(Math.max(0, s[1])); }
      data = { ts, vs, hs };
    }
    bindRange("w3-m", v => v, v => { m = v; compute(); });
    bindRange("w3-c", v => fmt(v), v => { c = v; compute(); });
    const ck = $("w3-open"); open = ck.checked; ck.addEventListener("change", () => { open = ck.checked; compute(); });
    compute();
    function draw() {
      const { w, h } = C; if (!w) return; ctx.clearRect(0, 0, w, h); A.layout(C); A.draw(ctx);
      const vt = Math.sqrt(m * g / c), vt2 = Math.sqrt(m * g / cOpen);
      A.fn(ctx, t => g * t, { color: COL.muted, lw: 1.4, dash: [5, 4] });
      label(ctx, "rơi tự do v = gt", A.X(6.2), A.Y(66), { size: 11, color: COL.muted });
      hline(ctx, A, vt, COL.c4); label(ctx, `vₜ = ${fmt(vt, 1)} m/s`, A.X(2), A.Y(vt) - 6, { size: 12, weight: 700, color: COL.c4 });
      if (open) { hline(ctx, A, vt2, COL.c3); label(ctx, `dù mở: vₜ = ${fmt(vt2, 1)} m/s`, A.X(tOpen + 1), A.Y(vt2) - 6, { size: 12, weight: 700, color: COL.c3 });
        ctx.save(); ctx.setLineDash([2, 4]); ctx.strokeStyle = COL.c3; ctx.beginPath(); ctx.moveTo(A.X(tOpen), A.T); ctx.lineTo(A.X(tOpen), A.T + A.H); ctx.stroke(); ctx.restore(); }
      A.poly(ctx, data.ts, data.vs, { color: COL.c1, lw: 2.8 });
      const i = Math.min(data.ts.length - 1, Math.round(tau / 0.02)), v = data.vs[i], alt = data.hs[i];
      dot(ctx, A.X(tau), A.Y(v), 5.5, COL.c1, "#fff");
      // cột độ cao
      const bx = 26, top = 18, bot = h - 30;
      ctx.fillStyle = rgba(COL.faint, 0.6); ctx.fillRect(bx - 6, top, 12, bot - top);
      ctx.fillStyle = rgba(COL.c1, 0.25); ctx.fillRect(bx - 6, top + (1 - alt / H0) * (bot - top), 12, alt / H0 * (bot - top));
      dot(ctx, bx, top + (1 - alt / H0) * (bot - top), 6, tau >= tOpen && open ? COL.c3 : COL.c1, "#fff");
      label(ctx, "4000 m", bx, top - 5, { align: "center", size: 10 }); label(ctx, "0", bx, bot + 13, { align: "center", size: 10 });
      label(ctx, `${Math.round(alt)} m`, bx + 12, bot + 13, { size: 11, weight: 700, color: COL.ink });
      setHTML($("w3-stat"), `t = ${fmt(tau, 1)} s · v = ${fmt(v, 1)} m/s (${Math.round(v * 3.6)} km/h)`);
    }
    register(cv, { resize: () => { C.resize(); draw(); }, step(dt) { tau = (tau + dt * 5) % T; draw(); } });
  })();

  /* ======================================================
     4. Con lắc
     ====================================================== */
  (() => {
    const cv = $("pend-cv"); if (!cv) return;
    const fit = () => { cv.style.height = (cv.getBoundingClientRect().width < 520 ? 520 : 300) + "px"; }; fit();
    const C = makeCanvas(cv), ctx = C.ctx, w0 = PI; // T₀ = 2 s
    let th0 = 60, s = null, t = 0, hist = [];
    const agm = (a, b) => { for (let i = 0; i < 40; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return a; };
    const reset = () => { const a = th0 * PI / 180; s = [a, 0, a, 0]; t = 0; hist = []; };
    bindRange("w4-th", v => v + "°", v => { th0 = v; reset(); });
    $("w4-reset").addEventListener("click", reset);
    const f = (_, s) => [s[1], -w0 * w0 * Math.sin(s[0]), s[3], -w0 * w0 * s[2]];
    const A = new Axes({ pad: [12, 14, 24, 40], xlabel: "t (s)", ylabel: "θ (độ)", rect: q => q.w < 520 ? { x: 0, y: q.h * 0.5, w: q.w, h: q.h * 0.5 } : { x: q.w * 0.42, y: 0, w: q.w * 0.58, h: q.h } });
    function draw() {
      const { w, h } = C; if (!w) return; ctx.clearRect(0, 0, w, h);
      const nar = w < 520, ph = nar ? h * 0.5 : h, px = nar ? w / 2 : w * 0.21, py = ph * 0.45, L = nar ? ph * 0.36 : Math.min(h * 0.42, w * 0.17);
      ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(px, py, L, 0, TAU); ctx.stroke();
      const bob = (a, col, lw) => { const x = px + L * Math.sin(a), y = py + L * Math.cos(a);
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke(); dot(ctx, x, y, 11, col, "#fff", 2); };
      bob(s[2], rgba(COL.muted, 0.7), 2); bob(s[0], COL.red, 2.4); dot(ctx, px, py, 4, COL.ink);
      label(ctx, "thật: θ″ = −ω²sin θ", 10, ph - 24, { size: 12, weight: 700, color: COL.red });
      label(ctx, "xấp xỉ: θ″ = −ω²θ", 10, ph - 8, { size: 12, weight: 700, color: COL.muted });
      A.x0 = Math.max(0, t - 10); A.x1 = A.x0 + 10; A.y1 = Math.max(th0 * 1.12, 10); A.y0 = -A.y1; A.layout(C).draw(ctx);
      if (hist.length > 1) { A.poly(ctx, hist.map(p => p[0]), hist.map(p => p[2]), { color: COL.muted, lw: 1.6 }); A.poly(ctx, hist.map(p => p[0]), hist.map(p => p[1]), { color: COL.red, lw: 2.4 }); }
      const k = Math.sin(th0 * PI / 360), ratio = 1 / agm(1, Math.sqrt(1 - k * k));
      setHTML($("w4-stat"), `T / T₀ = ${fmt(ratio, 3)} · con lắc thật chậm hơn ${fmt((ratio - 1) * 100, 1)}%`);
    }
    reset();
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) {
      const n = 8; for (let i = 0; i < n; i++) { s = rk4(f, t, s, dt / n); t += dt / n; }
      hist.push([t, s[0] * 180 / PI, s[2] * 180 / PI]); while (hist.length && hist[0][0] < t - 10.5) hist.shift(); draw(); } });
  })();

  /* ======================================================
     5. Lò xo tắt dần
     ====================================================== */
  (() => {
    const cv = $("osc-cv"); if (!cv) return;
    const fit = () => { cv.style.height = (cv.getBoundingClientRect().width < 520 ? 480 : 300) + "px"; }; fit();
    const C = makeCanvas(cv), ctx = C.ctx, rc = $("w5-c");
    let m = 1, k = 9, c = 1, s = [1, 0], t = 0, hist = [];
    const reset = () => { s = [1, 0]; t = 0; hist = []; };
    bindRange("w5-m", v => fmt(v), v => { m = v; });
    bindRange("w5-k", v => fmt(v, 1), v => { k = v; });
    bindRange("w5-c", v => fmt(v), v => { c = v; });
    $("w5-reset").addEventListener("click", reset);
    $("w5-crit").addEventListener("click", () => { rc.value = Math.min(16, 2 * Math.sqrt(m * k)); rc.dispatchEvent(new Event("input")); reset(); });
    const A = new Axes({ y0: -1.15, y1: 1.15, pad: [12, 14, 24, 34], xlabel: "t", ylabel: "x(t)", rect: q => q.w < 520 ? { x: q.w * 0.22, y: 0, w: q.w * 0.78, h: q.h * 0.58 } : { x: q.w * 0.17, y: 0, w: q.w * 0.55, h: q.h } });
    const Z = new Axes({ x0: -9, x1: 2, y0: -7, y1: 7, pad: [22, 10, 24, 28], xlabel: "Re r", xgrid: true, xticks: [-8, -4, 0], yticks: [-6, -3, 0, 3, 6],
      rect: q => q.w < 520 ? { x: q.w * 0.15, y: q.h * 0.58, w: q.w * 0.7, h: q.h * 0.42 } : { x: q.w * 0.73, y: 0, w: q.w * 0.27, h: q.h } });
    function draw() {
      const { w, h } = C; if (!w) return; ctx.clearRect(0, 0, w, h);
      // lò xo dọc
      const nar = w < 520, hh = nar ? h * 0.58 : h, cx = nar ? w * 0.1 : w * 0.08, top = 16, eq = hh * 0.5, sc = hh * 0.3, y = eq + s[0] * sc, nC = 12;
      ctx.fillStyle = COL.muted; ctx.fillRect(cx - 22, top - 6, 44, 6);
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx, top);
      for (let i = 1; i <= nC; i++) { const yy = top + (y - 22 - top) * i / (nC + 1); ctx.lineTo(cx + (i % 2 ? 11 : -11), yy); }
      ctx.lineTo(cx, y - 22); ctx.lineTo(cx, y - 14); ctx.stroke();
      ctx.fillStyle = COL.c1; ctx.fillRect(cx - 18, y - 14, 36, 28);
      ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = COL.axis; ctx.beginPath(); ctx.moveTo(cx - 30, eq); ctx.lineTo(cx + 30, eq); ctx.stroke(); ctx.restore();
      // x(t)
      A.x0 = Math.max(0, t - 12); A.x1 = A.x0 + 12; A.layout(C).draw(ctx);
      const zeta = c / (2 * Math.sqrt(m * k)), al = c / (2 * m);
      if (zeta < 1 && c > 0) { A.fn(ctx, tt => Math.exp(-al * tt), { color: rgba(COL.c2, 0.6), lw: 1.2, dash: [4, 4] }); A.fn(ctx, tt => -Math.exp(-al * tt), { color: rgba(COL.c2, 0.6), lw: 1.2, dash: [4, 4] }); }
      if (hist.length > 1) A.poly(ctx, hist.map(p => p[0]), hist.map(p => p[1]), { color: COL.c1, lw: 2.4 });
      // nghiệm đặc trưng
      Z.layout(C).draw(ctx); label(ctx, "Im r", Z.L + Z.W - 4, Z.T - 8, { align: "right", size: 11, italic: true });
      ctx.save(); ctx.strokeStyle = COL.axis; ctx.beginPath(); ctx.moveTo(Z.X(0), Z.T); ctx.lineTo(Z.X(0), Z.T + Z.H); ctx.stroke(); ctx.restore();
      const disc = c * c - 4 * m * k, roots = disc < 0 ? [[-al, Math.sqrt(-disc) / (2 * m)], [-al, -Math.sqrt(-disc) / (2 * m)]]
        : [[(-c + Math.sqrt(disc)) / (2 * m), 0], [(-c - Math.sqrt(disc)) / (2 * m), 0]];
      roots.forEach(([re, im]) => { const X = Z.X(Math.max(Z.x0, re)), Y = Z.Y(Math.max(Z.y0, Math.min(Z.y1, im)));
        ctx.strokeStyle = COL.c4; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(X - 6, Y - 6); ctx.lineTo(X + 6, Y + 6); ctx.moveTo(X + 6, Y - 6); ctx.lineTo(X - 6, Y + 6); ctx.stroke();
        if (re < Z.x0) label(ctx, "←", Z.L + 2, Y - 8, { size: 12, color: COL.c4, weight: 700 }); });
      label(ctx, "mr² + cr + k = 0", Z.L + Z.W / 2, Z.T - 8, { align: "center", size: 12, weight: 700, color: COL.c4 });
      const reg = c === 0 ? "không ma sát: dao động điều hoà" : Math.abs(zeta - 1) < 0.015 ? "tắt dần tới hạn" : zeta < 1 ? "dao động tắt dần" : "quá tắt";
      setHTML($("w5-stat"), `ζ = ${fmt(zeta)} · <b>${reg}</b>`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) {
      const f = (_, s) => [s[1], (-c * s[1] - k * s[0]) / m], n = 6;
      for (let i = 0; i < n; i++) { s = rk4(f, t, s, dt / n); t += dt / n; }
      hist.push([t, s[0]]); while (hist.length && hist[0][0] < t - 12.5) hist.shift(); draw(); } });
  })();

  /* ======================================================
     6. Cộng hưởng
     ====================================================== */
  (() => {
    const cv = $("res-cv"); if (!cv) return;
    const fit = () => { cv.style.height = (cv.getBoundingClientRect().width < 520 ? 500 : 300) + "px"; }; fit();
    const C = makeCanvas(cv), ctx = C.ctx, w0 = 2;
    let ratio = 1, zeta = 0.08, s = [0, 0], t = 0, hist = [], peak = 0;
    const amp = (r, z) => 1 / Math.sqrt((1 - r * r) ** 2 + (2 * z * r) ** 2);
    const reset = () => { s = [0, 0]; t = 0; hist = []; peak = 0; };
    bindRange("w6-w", v => fmt(v), v => { ratio = v; reset(); });
    bindRange("w6-z", v => fmt(v), v => { zeta = v; reset(); });
    const Aa = new Axes({ x0: 0, x1: 2.5, y0: 0, pad: [12, 14, 24, 36], xlabel: "ω/ω₀", ylabel: "A", xgrid: true, rect: q => q.w < 520 ? { x: 0, y: 0, w: q.w, h: q.h / 2 } : { x: 0, y: 0, w: q.w * 0.42, h: q.h } });
    const At = new Axes({ pad: [12, 14, 24, 36], xlabel: "t", ylabel: "x(t)", rect: q => q.w < 520 ? { x: 0, y: q.h / 2, w: q.w, h: q.h / 2 } : { x: q.w * 0.42, y: 0, w: q.w * 0.58, h: q.h } });
    function draw() {
      const { w, h } = C; if (!w) return; ctx.clearRect(0, 0, w, h);
      const Ar = amp(ratio, zeta), Amax = zeta < 0.7071 ? 1 / (2 * zeta * Math.sqrt(1 - zeta * zeta)) : 1;
      Aa.y1 = Math.min(Amax * 1.12, 26); Aa.layout(C).draw(ctx);
      ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = COL.c4; ctx.beginPath(); ctx.moveTo(Aa.X(1), Aa.T); ctx.lineTo(Aa.X(1), Aa.T + Aa.H); ctx.stroke(); ctx.restore();
      label(ctx, "ω₀", Aa.X(1) + 4, Aa.T + 12, { size: 12, weight: 700, color: COL.c4 });
      Aa.fn(ctx, r => amp(r, zeta), { color: COL.c2, lw: 2.6 });
      dot(ctx, Aa.X(ratio), Aa.Y(Math.min(Ar, Aa.y1)), 6, COL.c3, "#fff");
      const Y = Math.max(1.3, Ar * 1.15, peak * 1.05); At.y0 = -Y; At.y1 = Y; At.x0 = Math.max(0, t - 30); At.x1 = At.x0 + 30; At.layout(C).draw(ctx);
      At.fn(ctx, tt => Math.cos(ratio * w0 * tt), { color: rgba(COL.c3, 0.7), lw: 1.1, dash: [3, 3] });
      if (hist.length > 1) At.poly(ctx, hist.map(p => p[0]), hist.map(p => p[1]), { color: COL.c1, lw: 2.2 });
      const ph = Math.atan2(2 * zeta * ratio, 1 - ratio * ratio) * 180 / PI;
      setHTML($("w6-stat"), `A = ${fmt(Ar)} × F₀/k · trễ pha ${Math.round(ph)}°`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) {
      const om = ratio * w0, f = (tt, s) => [s[1], -2 * zeta * w0 * s[1] - w0 * w0 * s[0] + w0 * w0 * Math.cos(om * tt)], n = 8, sp = dt * 2;
      for (let i = 0; i < n; i++) { s = rk4(f, t, s, sp / n); t += sp / n; }
      peak = Math.max(peak, Math.abs(s[0])); hist.push([t, s[0]]); while (hist.length && hist[0][0] < t - 30.5) hist.shift(); draw(); } });
  })();

  /* ======================================================
     7. Euler và RK4
     ====================================================== */
  (() => {
    const cv = $("num-cv"); if (!cv) return;
    const C = makeCanvas(cv), ctx = C.ctx;
    let hh = 0.1;
    const A = new Axes({ x0: -3.2, x1: 3.2, y0: -3.2, y1: 3.2, pad: [12, 12, 24, 34], xgrid: true, xlabel: "x", ylabel: "v",
      rect: q => { const s = Math.min(q.w, q.h); return { x: (q.w - s * 1.15) / 2, y: 0, w: s * 1.15, h: s }; } });
    bindRange("w7-h", v => fmt(v), v => { hh = v; draw(); });
    function draw() {
      const { w, h } = C; if (!w) return; ctx.clearRect(0, 0, w, h); A.layout(C).draw(ctx);
      const N = Math.round(20 / hh), f = (_, s) => [s[1], -s[0]];
      let e = [1, 0], r = [1, 0]; const ex = [1], ev = [0], rx = [1], rv = [0];
      for (let i = 0; i < N; i++) { e = [e[0] + hh * e[1], e[1] - hh * e[0]]; r = rk4(f, i * hh, r, hh); ex.push(e[0]); ev.push(e[1]); rx.push(r[0]); rv.push(r[1]); }
      ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.2; ctx.beginPath();
      ctx.ellipse(A.X(0), A.Y(0), A.X(1) - A.X(0), A.Y(0) - A.Y(1), 0, 0, TAU); ctx.stroke(); ctx.restore();
      A.poly(ctx, ex, ev, { color: COL.red, lw: 1.8 }); A.poly(ctx, rx, rv, { color: COL.c1, lw: 2.4 });
      dot(ctx, A.X(ex[N]), A.Y(ev[N]), 5, COL.red, "#fff"); dot(ctx, A.X(rx[N]), A.Y(rv[N]), 5, COL.c1, "#fff");
      label(ctx, "Euler", A.L + 8, A.T + 16, { size: 13, weight: 700, color: COL.red });
      label(ctx, "RK4", A.L + 8, A.T + 34, { size: 13, weight: 700, color: COL.c1 });
      label(ctx, "nghiệm đúng", A.L + 8, A.T + 52, { size: 12, color: COL.muted });
      const En = (ex[N] ** 2 + ev[N] ** 2), Rn = (rx[N] ** 2 + rv[N] ** 2);
      setHTML($("w7-stat"), `${N} bước · năng lượng ở t = 20: Euler × ${fmt(En, En > 100 ? 0 : 2)}, RK4 × ${fmt(Rn, 4)}`);
    }
    register(cv, { resize: () => { C.resize(); draw(); }, step() {} });
    kick(draw);
  })();
});
