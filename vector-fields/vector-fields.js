/* ==========================================================
   Trường vector — các mô phỏng
   1. dạo chơi trong các trường vector (hạt trôi theo dòng, tự gõ công thức)
   2. đường dòng: Euler và RK4
   3. divergence: thông lượng ra khỏi một vòng tròn nhỏ
   4. curl: bánh xe cánh quạt thả vào dòng chảy
   5. trường bảo toàn: công dọc hai đường đi
   6. định lý Green: cộng lưu số của các ô nhỏ
   7. định luật Gauss trong mặt phẳng
   ========================================================== */

/* ---------- bộ đọc công thức an toàn (không dùng eval) ----------
   Ngữ pháp: biểu thức = hạng (± hạng)* ; hạng = đơn ((*|/) đơn | luỹ thừa)* ;
   đơn = (−|+) đơn | luỹ thừa ; luỹ thừa = nguyên tử (^ đơn)? (nên −x^2 = −(x²)) ;
   nguyên tử = số | x | y | pi | e | hàm(biểu thức) | (biểu thức)
   Cho phép nhân ngầm: 2x, 3sin(x), (x+1)(y−1). Trả về hàm (x, y) => số. */
const VFParse = (() => {
  const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log,
    atan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh };
  function tokenize(s) {
    s = s.replace(/,/g, ".").replace(/[−–]/g, "-").replace(/×|·/g, "*").replace(/\*\*/g, "^").toLowerCase();
    const out = [], re = /\s*(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|[a-z]+|[-+*/^()])/y;
    let i = 0;
    while (i < s.length) {
      if (/\s/.test(s[i])) { i++; continue; }
      re.lastIndex = i; const m = re.exec(s);
      if (!m) throw new Error(`ký tự không hợp lệ: “${s[i]}”`);
      const t = m[1];
      if (/^[xy]{2,}$/.test(t)) out.push(...t.split("")); else out.push(t);   // "xy" là x·y
      i = re.lastIndex;
    }
    return out;
  }
  function parse(src) {
    const T = tokenize(src); let p = 0;
    if (T.length > 200) throw new Error("công thức quá dài");
    const peek = () => T[p], take = () => T[p++];
    const startsAtom = t => t !== undefined && (/^[\d.]/.test(t) || /^[a-z]/.test(t) || t === "(");
    function expr() { let a = term(); while (peek() === "+" || peek() === "-") { const o = take(), b = term(), A = a; a = o === "+" ? (x, y) => A(x, y) + b(x, y) : (x, y) => A(x, y) - b(x, y); } return a; }
    function term() {
      let a = unary();
      for (;;) {
        if (peek() === "*" || peek() === "/") { const o = take(), b = unary(), A = a; a = o === "*" ? (x, y) => A(x, y) * b(x, y) : (x, y) => A(x, y) / b(x, y); }
        else if (startsAtom(peek())) { const b = power(), A = a; a = (x, y) => A(x, y) * b(x, y); }
        else return a;
      }
    }
    function power() { const a = atom(); if (peek() === "^") { take(); const b = unary(); return (x, y) => Math.pow(a(x, y), b(x, y)); } return a; }
    function unary() { if (peek() === "-") { take(); const a = unary(); return (x, y) => -a(x, y); } if (peek() === "+") { take(); return unary(); } return power(); }
    function atom() {
      const t = take();
      if (t === undefined) throw new Error("công thức bị thiếu");
      if (/^[\d.]/.test(t)) { const v = parseFloat(t); if (!isFinite(v)) throw new Error("số không hợp lệ"); return () => v; }
      if (t === "(") { const a = expr(); if (take() !== ")") throw new Error("thiếu dấu “)”"); return a; }
      if (t === "x") return x => x;
      if (t === "y") return (x, y) => y;
      if (t === "pi") return () => Math.PI;
      if (t === "e") return () => Math.E;
      if (FN[t]) { if (take() !== "(") throw new Error(`sau ${t} cần “(”`); const a = expr(); if (take() !== ")") throw new Error("thiếu dấu “)”"); const f = FN[t]; return (x, y) => f(a(x, y)); }
      throw new Error(`không hiểu “${t}”`);
    }
    const f = expr();
    if (p < T.length) throw new Error(`thừa “${T[p]}”`);
    return f;
  }
  return { parse };
})();

document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\vF": "\\mathbf F",
    "\\vn": "\\mathbf n",
    "\\vr": "\\mathbf r",
    "\\vu": "\\mathbf u",
    "\\vE": "\\mathbf E",
    "\\vB": "\\mathbf B",
    "\\dive": "\\operatorname{div}",
    "\\curl": "\\operatorname{curl}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange, arrow } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 2) => { const s = (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d); return s.replace(".", ",").replace("-", "−"); };
  const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
  const vsci = (x, d = 1) => { if (x === 0) return "0"; if (Math.abs(x) >= 1e-3) return vn(x, 4); const e = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** e;
    return vn(m, d) + "·10" + String(e).split("").map(c => SUP[c]).join(""); };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const pos = (cv, e) => { const R = cv.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; };
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.draw(C.ctx, C.w, C.h, 0); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h, dt); } });
    fit(); C.resize(); return C;
  }
  // khung nhìn: hình vuông [−L, L]² (quanh tâm cx, cy) vừa khít canvas
  function view(w, h, L, cx = 0, cy = 0) {
    const s = Math.min(w, h) / (2 * L);
    return { s, w, h, cx, cy, X: x => w / 2 + (x - cx) * s, Y: y => h / 2 - (y - cy) * s, ix: px => cx + (px - w / 2) / s, iy: py => cy + (h / 2 - py) / s, xr: w / (2 * s), yr: h / (2 * s) };
  }
  const D = 1e-4;
  const numDiv = (F, x, y) => (F(x + D, y)[0] - F(x - D, y)[0]) / (2 * D) + (F(x, y + D)[1] - F(x, y - D)[1]) / (2 * D);
  const numCurl = (F, x, y) => (F(x + D, y)[1] - F(x - D, y)[1]) / (2 * D) - (F(x, y + D)[0] - F(x, y - D)[0]) / (2 * D);
  // trung vị độ lớn trên lưới, dùng để chuẩn hoá chiều dài mũi tên và tốc độ hạt
  function typical(F, V) {
    const a = [];
    for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) { const f = F(V.cx + (i / 7 - 1) * V.xr * 0.95, V.cy + (j / 7 - 1) * V.yr * 0.95), m = Math.hypot(f[0], f[1]); if (isFinite(m)) a.push(m); }
    a.sort((p, q) => p - q); return Math.max(1e-6, a[a.length >> 1] || 1);
  }
  // lưới mũi tên
  function arrowGrid(ctx, V, F, sp, mref, col, skip) {
    for (let py = sp / 2; py < V.h; py += sp) for (let px = sp / 2; px < V.w; px += sp) {
      const x = V.ix(px), y = V.iy(py); if (skip && skip(x, y)) continue;
      const f = F(x, y), m = Math.hypot(f[0], f[1]); if (!isFinite(m) || m < 1e-9) continue;
      const L = sp * 0.8 * Math.tanh(m / (1.6 * mref)) + 2, dx = f[0] / m * L, dy = -f[1] / m * L;
      arrow(ctx, px - dx / 2, py - dy / 2, dx, dy, rgba(col, 0.28 + 0.4 * Math.tanh(m / (2 * mref))), 1.2, 4.5);
    }
  }
  // hạt trôi theo dòng (RK2), mỗi hạt để lại một vệt ngắn
  function Particles(n, region) {
    const P = [];
    const spawn = (p, V) => { const r = region ? region(V) : [V.cx - V.xr, V.cx + V.xr, V.cy - V.yr, V.cy + V.yr];
      p.x = r[0] + Math.random() * (r[1] - r[0]); p.y = r[2] + Math.random() * (r[3] - r[2]); p.age = 0; p.life = 1.8 + Math.random() * 3; p.t = []; };
    return {
      reset() { P.length = 0; },
      step(F, V, dt, k) {
        for (let i = 0; i < n; i++) {
          if (!P[i]) { P[i] = {}; spawn(P[i], V); P[i].age = Math.random() * P[i].life; }
          const p = P[i]; p.age += dt;
          const f1 = F(p.x, p.y), mx = p.x + 0.5 * dt * k * f1[0], my = p.y + 0.5 * dt * k * f1[1], f2 = F(mx, my);
          const dx = dt * k * f2[0], dy = dt * k * f2[1];
          if (!isFinite(dx + dy) || Math.hypot(dx, dy) > 0.25 * V.xr) { spawn(p, V); continue; }
          p.x += dx; p.y += dy; p.t.push(p.x, p.y); if (p.t.length > 22) p.t.splice(0, 2);
          if (p.age > p.life || Math.abs(p.x - V.cx) > V.xr * 1.05 || Math.abs(p.y - V.cy) > V.yr * 1.05) spawn(p, V);
        }
      },
      draw(ctx, V, col) {
        ctx.lineWidth = 1.6; ctx.lineCap = "round";
        for (const p of P) {
          if (!p || p.t.length < 4) continue;
          const a = Math.min(1, p.age / 0.4, (p.life - p.age) / 0.4) * 0.75; if (a <= 0) continue;
          ctx.strokeStyle = rgba(col, a); ctx.beginPath(); ctx.moveTo(V.X(p.t[0]), V.Y(p.t[1]));
          for (let j = 2; j < p.t.length; j += 2) ctx.lineTo(V.X(p.t[j]), V.Y(p.t[j + 1])); ctx.stroke();
          ctx.fillStyle = rgba(col, a); ctx.beginPath(); ctx.arc(V.X(p.x), V.Y(p.y), 1.8, 0, TAU); ctx.fill();
        }
      },
    };
  }
  // nền mờ phía sau chữ để chữ không lẫn vào mũi tên
  const plate = (ctx, x, y, w, h) => { ctx.fillStyle = rgba(COL.grid, 0.85); ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill(); };
  const axesCross = (ctx, V) => { ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, V.Y(0)); ctx.lineTo(V.w, V.Y(0)); ctx.moveTo(V.X(0), 0); ctx.lineTo(V.X(0), V.h); ctx.stroke(); };
  const dot = (ctx, x, y, r, col, ring) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); if (ring) { ctx.strokeStyle = ring; ctx.lineWidth = 2; ctx.stroke(); } };
  // tích phân đường của F trên đoạn thẳng a→b: Gauss–Legendre 5 điểm
  const GL = [[0, 128 / 225], [-0.5384693101056831, 0.4786286704993665], [0.5384693101056831, 0.4786286704993665], [-0.9061798459386640, 0.2369268850561891], [0.9061798459386640, 0.2369268850561891]];
  function segWork(F, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay; let s = 0;
    for (const [t, wt] of GL) { const u = (t + 1) / 2, f = F(ax + u * dx, ay + u * dy); s += wt * (f[0] * dx + f[1] * dy); }
    return s / 2;
  }
  // với trường xoáy (−y, x)/r²: công trên một đoạn thẳng đúng bằng góc quét quanh gốc
  function angSweep(ax, ay, bx, by, ox = 0, oy = 0) { let d = Math.atan2(by - oy, bx - ox) - Math.atan2(ay - oy, ax - ox); while (d > PI) d -= TAU; while (d < -PI) d += TAU; return d; }

  /* ---------- 1. dạo chơi trong các trường vector ---------- */
  (() => {
    const cv = $("vf-cv");
    const PRE = {
      uni: { F: () => [1, 0.4], t: "F = (1; 0,4)" },
      src: { F: (x, y) => [x, y], t: "F = (x; y)" },
      vor: { F: (x, y) => [-y, x], t: "F = (−y; x)" },
      sad: { F: (x, y) => [x, -y], t: "F = (x; −y)" },
      dip: { F: (x, y) => { const a = (x + 1) ** 2 + y * y, b = (x - 1) ** 2 + y * y; return [(x + 1) / a - (x - 1) / b, y / a - y / b]; }, t: "nguồn ở (−1; 0), hút ở (1; 0)" },
      spi: { F: (x, y) => [-0.25 * x - y, x - 0.25 * y], t: "F = (−0,25x − y; x − 0,25y)" },
      shr: { F: (x, y) => [y, 0], t: "F = (y; 0)" },
      pen: { F: (x, y) => [y, -Math.sin(x)], t: "F = (y; −sin x), con lắc" },
    };
    let F = PRE.src.F, txt = PRE.src.t, mref = 1, dirty = true, hover = null, err = "";
    const parts = Particles(260);
    const setF = (f, t) => { F = f; txt = t; dirty = true; parts.reset(); err = ""; };
    btnGroup("#w-vf [data-f]", "f", v => setF(PRE[v].F, PRE[v].t));
    function custom() {
      try {
        const p = VFParse.parse($("w1-P").value), q = VFParse.parse($("w1-Q").value);
        const f = (x, y) => [p(x, y), q(x, y)];
        document.querySelectorAll("#w-vf [data-f]").forEach(b => b.classList.remove("on"));
        setF(f, `F = (${$("w1-P").value.trim()}; ${$("w1-Q").value.trim()})`);
      } catch (e) { err = e.message; }
    }
    $("w1-go").addEventListener("click", custom);
    ["w1-P", "w1-Q"].forEach(id => $(id).addEventListener("keydown", e => { if (e.key === "Enter") custom(); }));
    let V = null;
    cv.addEventListener("pointermove", e => { if (V) { const [px, py] = pos(cv, e); hover = [V.ix(px), V.iy(py)]; } });
    cv.addEventListener("pointerdown", e => { if (V) { const [px, py] = pos(cv, e); hover = [V.ix(px), V.iy(py)]; } });
    cv.addEventListener("pointerleave", () => { hover = null; });
    canvas("vf-cv", [340, 420], {
      draw(ctx, w, h, dt) {
        V = view(w, h, 3);
        if (dirty) { mref = typical(F, V); dirty = false; }
        axesCross(ctx, V);
        arrowGrid(ctx, V, F, w < 520 ? 26 : 30, mref, COL.ink);
        if (dt > 0) parts.step(F, V, dt, 0.9 / mref);
        parts.draw(ctx, V, COL.c1);
        if (hover) {
          const [x, y] = hover, f = F(x, y), m = Math.hypot(f[0], f[1]);
          if (isFinite(m) && m > 1e-9) { const L = 40; arrow(ctx, V.X(x), V.Y(y), f[0] / m * L, -f[1] / m * L, COL.c2, 2.6, 8); }
          dot(ctx, V.X(x), V.Y(y), 4, COL.c2);
          const s = `tại (${vn(x, 1)}; ${vn(y, 1)}): F = (${vn(f[0])}; ${vn(f[1])}) · div = ${vn(numDiv(F, x, y))} · curl = ${vn(numCurl(F, x, y))}`;
          setHTML($("w1-stat"), s);
        } else setHTML($("w1-stat"), err ? `<span style="color:var(--red)">Lỗi: ${err}</span>` : txt);
        if (err) label(ctx, "Lỗi công thức: " + err, 10, h - 10, { color: COL.red, size: 12, weight: 600 });
      },
    });
  })();

  /* ---------- 2. đường dòng: Euler và RK4 ---------- */
  (() => {
    const cv = $("sl-cv");
    const FL = {
      rot: { F: (x, y) => [-y, x], T: TAU, inv: (x, y) => Math.hypot(x, y), seed: [2, 0], L: 3.2, name: "bán kính r" },
      pen: { F: (x, y) => [y, -Math.sin(x)], T: 4 * PI, inv: (x, y) => y * y / 2 - Math.cos(x), seed: [0, 1.6], L: 3.6, name: "năng lượng E" },
    };
    let k = "rot", seed = FL.rot.seed.slice(), h = 0.1, R = null, u = 0, V = null;
    function run(F, x, y, T, hh, method) {
      const n = Math.max(1, Math.ceil(T / hh - 1e-9)), st = T / n, pts = [x, y];
      for (let i = 0; i < n; i++) {
        if (method === "e") { const f = F(x, y); x += st * f[0]; y += st * f[1]; }
        else { const a = F(x, y), b = F(x + st / 2 * a[0], y + st / 2 * a[1]), c = F(x + st / 2 * b[0], y + st / 2 * b[1]), d = F(x + st * c[0], y + st * c[1]);
          x += st / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); y += st / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1]); }
        pts.push(x, y);
      }
      return pts;
    }
    const compute = () => { const f = FL[k]; R = { e: run(f.F, seed[0], seed[1], f.T, h, "e"), r: run(f.F, seed[0], seed[1], f.T, h, "r"), ex: run(f.F, seed[0], seed[1], f.T, 0.002, "r") }; };
    btnGroup("#w-sl [data-k]", "k", v => { k = v; seed = FL[k].seed.slice(); compute(); });
    bindRange("w2-h", v => vn(v, 2), v => { h = v; compute(); });
    cv.addEventListener("pointerdown", e => { if (!V) return; const [px, py] = pos(cv, e); seed = [V.ix(px), V.iy(py)]; if (Math.hypot(...seed) < 0.05) seed = [0.3, 0]; compute(); u = 0; });
    const poly = (ctx, pts, col, lw, dash, upto) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.beginPath();
      const m = upto === undefined ? pts.length : Math.min(pts.length, upto);
      for (let i = 0; i < m; i += 2) { const X = V.X(pts[i]), Y = V.Y(pts[i + 1]); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); ctx.setLineDash([]); };
    canvas("sl-cv", [330, 400], {
      step(dt) { u = (u + dt / 5) % 1.15; },
      draw(ctx, w, hh) {
        const f = FL[k]; V = view(w, hh, f.L); if (!R) compute();
        axesCross(ctx, V);
        arrowGrid(ctx, V, f.F, w < 520 ? 28 : 32, typical(f.F, V), COL.muted);
        poly(ctx, R.ex, COL.ink, 1.5, [5, 4]);
        const frac = Math.min(1, u);
        const ne = Math.floor(frac * (R.e.length / 2 - 1)) * 2 + 2, nr = Math.floor(frac * (R.r.length / 2 - 1)) * 2 + 2;
        poly(ctx, R.e, rgba(COL.red, 0.3), 1.6); poly(ctx, R.r, rgba(COL.c3, 0.3), 1.6);
        poly(ctx, R.e, COL.red, 2.4, null, ne); poly(ctx, R.r, COL.c3, 2.4, null, nr);
        if (h >= 0.2) for (let i = 0; i < ne; i += 2) dot(ctx, V.X(R.e[i]), V.Y(R.e[i + 1]), 2.5, COL.red);
        dot(ctx, V.X(R.e[ne - 2]), V.Y(R.e[ne - 1]), 5, COL.red);
        dot(ctx, V.X(R.r[nr - 2]), V.Y(R.r[nr - 1]), 5, COL.c3);
        dot(ctx, V.X(seed[0]), V.Y(seed[1]), 5, COL.ink, COL.gold);
        const sm = w < 520;
        plate(ctx, 4, 4, sm ? 140 : 220, 58);
        label(ctx, "— Euler", 10, 18, { color: COL.red, size: 12.5, weight: 700 });
        label(ctx, "— RK4", 10, 36, { color: COL.c3, size: 12.5, weight: 700 });
        label(ctx, sm ? "- - đường dòng thật" : "- - đường dòng thật (bước rất nhỏ)", 10, 54, { color: COL.ink, size: 12 });
        const I0 = f.inv(seed[0], seed[1]), Ie = f.inv(R.e[R.e.length - 2], R.e[R.e.length - 1]), Ir = f.inv(R.r[R.r.length - 2], R.r[R.r.length - 1]);
        const n = R.e.length / 2 - 1;
        const fmt = k === "rot" ? (a => (a >= 0 ? "+" : "") + (Math.abs(a) >= 1e-3 ? vn(100 * a, 2) + "%" : vsci(100 * a) + "%")) : (a => (a >= 0 ? "+" : "−") + vsci(Math.abs(a)));
        const ch = k === "rot" ? [Ie / I0 - 1, Ir / I0 - 1] : [Ie - I0, Ir - I0];
        setHTML($("w2-stat"), `${n} bước · ${f.name} đổi: Euler ${fmt(ch[0])}, RK4 ${fmt(ch[1])}`);
      },
    });
  })();

  /* ---------- 3. divergence: thông lượng ra khỏi vòng tròn ---------- */
  (() => {
    const cv = $("div-cv");
    const FL = {
      sc: { F: (x, y) => [Math.sin(x), Math.cos(y)], d: (x, y) => Math.cos(x) - Math.sin(y), dm: 2 },
      src: { F: (x, y) => [x, y], d: () => 2, dm: 2 },
      vor: { F: (x, y) => [-y, x], d: () => 0, dm: 1 },
      shr: { F: (x, y) => [y, 0], d: () => 0, dm: 1 },
    };
    let k = "sc", c = [0.5, 0.3], r = 1, drag = false, V = null, mref = 1, dirty = true;
    const parts = Particles(140);
    btnGroup("#w-div [data-k]", "k", v => { k = v; dirty = true; parts.reset(); });
    bindRange("w3-r", v => vn(v, 2), v => r = v);
    const setC = e => { const [px, py] = pos(cv, e); c = [clamp(V.ix(px), -V.xr, V.xr), clamp(V.iy(py), -V.yr, V.yr)]; };
    cv.addEventListener("pointerdown", e => { if (!V) return; drag = true; cv.setPointerCapture(e.pointerId); setC(e); });
    cv.addEventListener("pointermove", e => { if (drag) setC(e); });
    const up = () => drag = false; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    canvas("div-cv", [340, 400], {
      draw(ctx, w, h, dt) {
        const f = FL[k]; V = view(w, h, 2.6); if (dirty) { mref = typical(f.F, V); dirty = false; }
        // nền: dấu và độ lớn của div
        const cs = 12;
        for (let py = 0; py < h; py += cs) for (let px = 0; px < w; px += cs) {
          const d = f.d(V.ix(px + cs / 2), V.iy(py + cs / 2)); if (Math.abs(d) < 1e-9) continue;
          ctx.fillStyle = rgba(d > 0 ? COL.c2 : COL.c1, 0.32 * Math.min(1, Math.abs(d) / f.dm)); ctx.fillRect(px, py, cs, cs);
        }
        axesCross(ctx, V);
        if (dt > 0) parts.step(f.F, V, dt, 0.7 / mref);
        parts.draw(ctx, V, COL.ink);
        // thông lượng qua vòng tròn: quy tắc trung điểm với 360 điểm
        const N = 360; let flux = 0;
        for (let i = 0; i < N; i++) { const t = (i + 0.5) / N * TAU, nx = Math.cos(t), ny = Math.sin(t), q = f.F(c[0] + r * nx, c[1] + r * ny); flux += (q[0] * nx + q[1] * ny) * r * TAU / N; }
        const X = V.X(c[0]), Y = V.Y(c[1]), R = r * V.s;
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X, Y, R, 0, TAU); ctx.stroke();
        // thành phần pháp tuyến trên biên: cam = đi ra, xanh = đi vào
        const M = 24, sc = Math.min(28, 0.45 * R + 10) / Math.max(mref, 1e-6);
        for (let i = 0; i < M; i++) {
          const t = i / M * TAU, nx = Math.cos(t), ny = Math.sin(t), q = f.F(c[0] + r * nx, c[1] + r * ny), fn = q[0] * nx + q[1] * ny;
          const L = clamp(fn * sc, -30, 30), bx = X + R * nx, by = Y - R * ny;
          if (L > 1) arrow(ctx, bx, by, L * nx, -L * ny, COL.c2, 2, 6);
          else if (L < -1) { const a = -L; arrow(ctx, bx + a * nx, by - a * ny, -a * nx, a * ny, COL.c1, 2, 6); }
        }
        dot(ctx, X, Y, 4, COL.ink);
        const area = PI * r * r, dc = f.d(c[0], c[1]);
        setHTML($("w3-stat"), `Φ/(πr²) = ${vn(flux / area, 3)} · div tại tâm = ${vn(dc, 3)}`);
        plate(ctx, 4, 4, 92, 20); plate(ctx, 4, h - 24, 214, 20);
        label(ctx, `Φ = ${vn(flux, 3)}`, 10, 18, { color: COL.ink, size: 12.5, weight: 700 });
        label(ctx, "cam: dòng đi ra · xanh: dòng đi vào", 10, h - 10, { color: COL.muted, size: 11.5 });
      },
    });
  })();

  /* ---------- 4. curl: bánh xe cánh quạt ---------- */
  (() => {
    const cv = $("curl-cv");
    const FL = {
      rig: { F: (x, y) => [-0.5 * y, 0.5 * x], c: () => 1, wrap: false },
      vor: { F: (x, y) => { const q = x * x + y * y; return [-y / q, x / q]; }, c: () => 0, wrap: false, rmin: 0.45 },
      shr: { F: (x, y) => [0.5 * y, 0], c: () => -0.5, wrap: true },
      riv: { F: (x, y) => Math.abs(y) < 2 ? [1.2 * (1 - y * y / 4), 0] : [0, 0], c: (x, y) => Math.abs(y) < 2 ? 0.6 * y : 0, wrap: true, wall: 2 },
    };
    const START = { rig: [1.4, 0], vor: [1.4, 0], shr: [-1.5, 1.2], riv: [-1.5, 1.1] };
    let k = "rig", W = { x: 1.4, y: 0, a: 0, turns: 0 }, drift = true, drag = false, V = null;
    const parts = Particles(170, V => { const f = FL[k]; return f.wall ? [V.cx - V.xr, V.cx + V.xr, -f.wall, f.wall] : [V.cx - V.xr, V.cx + V.xr, V.cy - V.yr, V.cy + V.yr]; });
    const resetW = () => { const s = START[k]; W = { x: s[0], y: s[1], a: 0, turns: 0 }; };
    btnGroup("#w-curl [data-k]", "k", v => { k = v; parts.reset(); resetW(); });
    $("w4-drift").addEventListener("click", e => { drift = !drift; e.target.classList.toggle("on", drift); e.target.textContent = drift ? "Đang thả trôi" : "Đang giữ cố định"; });
    $("w4-reset").addEventListener("click", resetW);
    const place = e => { const [px, py] = pos(cv, e), f = FL[k]; W.x = clamp(V.ix(px), -V.xr + 0.3, V.xr - 0.3); W.y = clamp(V.iy(py), -V.yr + 0.3, V.yr - 0.3);
      if (f.wall) W.y = clamp(W.y, -f.wall + 0.3, f.wall - 0.3); W.turns = 0; };
    cv.addEventListener("pointerdown", e => { if (!V) return; drag = true; cv.setPointerCapture(e.pointerId); place(e); });
    cv.addEventListener("pointermove", e => { if (drag) place(e); });
    const up = () => drag = false; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    const SPEED = 0.8;
    canvas("curl-cv", [340, 400], {
      step(dt) {
        if (!V) return; const f = FL[k];
        const sub = 6, st = dt * SPEED / sub;
        for (let i = 0; i < sub; i++) {
          if (drift && !drag) {
            const a = f.F(W.x, W.y), b = f.F(W.x + st / 2 * a[0], W.y + st / 2 * a[1]), c = f.F(W.x + st / 2 * b[0], W.y + st / 2 * b[1]), d = f.F(W.x + st * c[0], W.y + st * c[1]);
            W.x += st / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); W.y += st / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1]);
            if (f.wrap) { if (W.x > V.xr - 0.2) W.x -= 2 * V.xr - 0.4; if (W.x < -V.xr + 0.2) W.x += 2 * V.xr - 0.4; }
            if (f.rmin) { const rr = Math.hypot(W.x, W.y); if (rr < f.rmin) { W.x *= f.rmin / rr; W.y *= f.rmin / rr; } }
          }
          const om = f.c(W.x, W.y) / 2; W.a += om * st; W.turns += om * st / TAU;
        }
      },
      draw(ctx, w, h, dt) {
        const f = FL[k]; V = view(w, h, 2.6);
        axesCross(ctx, V);
        if (f.wall) { ctx.fillStyle = COL.faint; ctx.fillRect(0, 0, w, V.Y(f.wall)); ctx.fillRect(0, V.Y(-f.wall), w, h - V.Y(-f.wall));
          label(ctx, "bờ sông", 10, V.Y(f.wall) - 6, { size: 11.5 }); }
        arrowGrid(ctx, V, f.F, w < 520 ? 30 : 34, typical(f.F, V), COL.muted, (x, y) => (f.wall && Math.abs(y) >= f.wall) || (f.rmin && Math.hypot(x, y) < 0.3));
        if (dt > 0) parts.step(f.F, V, dt, SPEED);
        parts.draw(ctx, V, COL.c1);
        // bánh xe
        const X = V.X(W.x), Y = V.Y(W.y), R = Math.max(18, 0.32 * V.s);
        ctx.fillStyle = rgba(COL.gold, 0.18); ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X, Y, R, 0, TAU); ctx.fill(); ctx.stroke();
        for (let i = 0; i < 4; i++) { const t = W.a + i * PI / 2, ex = X + R * 1.25 * Math.cos(t), ey = Y - R * 1.25 * Math.sin(t);
          ctx.strokeStyle = i === 0 ? COL.red : COL.ink; ctx.lineWidth = i === 0 ? 3.5 : 2.5; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(ex, ey); ctx.stroke(); }
        dot(ctx, X, Y, 3.5, COL.ink);
        const cu = f.c(W.x, W.y);
        setHTML($("w4-stat"), `curl = ${vn(cu)} → ω = ${vn(cu / 2)} rad/s · đã quay ${vn(W.turns, 2)} vòng`);
        const dir = Math.abs(cu) < 1e-9 ? "không quay" : cu > 0 ? "quay ngược chiều kim đồng hồ" : "quay cùng chiều kim đồng hồ";
        plate(ctx, 4, h - 25, 250, 21);
        label(ctx, "Bánh xe: " + dir, 10, h - 10, { color: COL.ink, size: 12.5, weight: 600 });
      },
    });
  })();

  /* ---------- 5. công dọc hai đường đi ---------- */
  (() => {
    const cv = $("path-cv");
    const FL = {
      grad: { F: (x, y) => [y / 2, x / 2 + Math.cos(y)], f: (x, y) => x * y / 2 + Math.sin(y) },
      rot: { F: (x, y) => [-y / 2, x / 2] },
      vor: { F: (x, y) => { const q = x * x + y * y; return [-y / q, x / q]; }, exact: true },
    };
    let k = "grad", V = null, drag = -1;
    const P = [[-2, -1], [2, 1], [-1.2, 2.2], [1.4, -2.2]];   // A, B, điểm điều khiển 1, điểm điều khiển 2
    btnGroup("#w-path [data-k]", "k", v => k = v);
    const bez = (c, t) => { const a = P[0], b = P[1], s = 1 - t; return [s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]; };
    function work(c) {
      const f = FL[k], N = 600; let s = 0, prev = bez(c, 0), near = Infinity;
      for (let i = 1; i <= N; i++) { const q = bez(c, i / N); s += f.exact ? angSweep(prev[0], prev[1], q[0], q[1]) : segWork(f.F, prev[0], prev[1], q[0], q[1]); near = Math.min(near, Math.hypot(q[0], q[1])); prev = q; }
      return [s, near];
    }
    cv.addEventListener("pointerdown", e => { if (!V) return; const [px, py] = pos(cv, e);
      let best = -1, bd = 22; P.forEach((p, i) => { const d = Math.hypot(V.X(p[0]) - px, V.Y(p[1]) - py); if (d < bd) { bd = d; best = i; } });
      drag = best; if (best >= 0) cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => { if (drag < 0) return; const [px, py] = pos(cv, e); P[drag] = [clamp(V.ix(px), -V.xr + 0.1, V.xr - 0.1), clamp(V.iy(py), -V.yr + 0.1, V.yr - 0.1)]; });
    const up = () => drag = -1; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    canvas("path-cv", [340, 400], {
      draw(ctx, w, h) {
        const f = FL[k]; V = view(w, h, 3);
        if (f.f) {
          // các dải đồng mức của thế vị f
          // nền tô liên tục theo f, cộng các đường đồng mức f = 0,5k (marching squares)
          const cs = 6, st = 0.5, nx = Math.ceil(w / cs) + 1, ny = Math.ceil(h / cs) + 1, G = new Float32Array(nx * ny);
          for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) G[j * nx + i] = f.f(V.ix(i * cs), V.iy(j * cs));
          for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
            const v = G[j * nx + i]; ctx.fillStyle = rgba(v > 0 ? COL.c2 : COL.c1, 0.05 + 0.2 * Math.tanh(Math.abs(v) / 2.5)); ctx.fillRect(i * cs, j * cs, cs, cs);
          }
          ctx.strokeStyle = rgba(COL.ink, 0.3); ctx.lineWidth = 1; ctx.beginPath();
          for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
            const q = [G[j * nx + i], G[j * nx + i + 1], G[(j + 1) * nx + i + 1], G[(j + 1) * nx + i]];
            const cx = [i * cs, (i + 1) * cs, (i + 1) * cs, i * cs], cy = [j * cs, j * cs, (j + 1) * cs, (j + 1) * cs];
            const lo = Math.min(...q), hi = Math.max(...q);
            for (let lv = Math.ceil(lo / st) * st; lv < hi; lv += st) {
              const pts = [];
              for (let e = 0; e < 4; e++) { const a = q[e] - lv, b = q[(e + 1) % 4] - lv;
                if ((a < 0) !== (b < 0)) { const t = a / (a - b); pts.push(cx[e] + t * (cx[(e + 1) % 4] - cx[e]), cy[e] + t * (cy[(e + 1) % 4] - cy[e])); } }
              for (let m = 0; m + 3 < pts.length; m += 4) { ctx.moveTo(pts[m], pts[m + 1]); ctx.lineTo(pts[m + 2], pts[m + 3]); }
            }
          }
          ctx.stroke();
        }
        axesCross(ctx, V);
        arrowGrid(ctx, V, f.F, w < 520 ? 30 : 34, typical(f.F, V), COL.muted, (x, y) => f.exact && Math.hypot(x, y) < 0.25);
        if (k === "vor") { dot(ctx, V.X(0), V.Y(0), 5, COL.red); label(ctx, "lỗ thủng", V.X(0) + 8, V.Y(0) - 8, { color: COL.red, size: 11.5, weight: 600 }); }
        const cols = [COL.c3, COL.c4], res = [];
        [2, 3].forEach((ci, j) => {
          const c = P[ci];
          ctx.strokeStyle = rgba(cols[j], 0.5); ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath();
          ctx.moveTo(V.X(P[0][0]), V.Y(P[0][1])); ctx.lineTo(V.X(c[0]), V.Y(c[1])); ctx.lineTo(V.X(P[1][0]), V.Y(P[1][1])); ctx.stroke(); ctx.setLineDash([]);
          ctx.strokeStyle = cols[j]; ctx.lineWidth = 3; ctx.beginPath();
          for (let i = 0; i <= 80; i++) { const q = bez(c, i / 80); i ? ctx.lineTo(V.X(q[0]), V.Y(q[1])) : ctx.moveTo(V.X(q[0]), V.Y(q[1])); } ctx.stroke();
          const m = bez(c, 0.5), m2 = bez(c, 0.52), tx = V.X(m2[0]) - V.X(m[0]), ty = V.Y(m2[1]) - V.Y(m[1]), tl = Math.hypot(tx, ty) || 1;
          arrow(ctx, V.X(m[0]) - tx / tl * 8, V.Y(m[1]) - ty / tl * 8, tx / tl * 18, ty / tl * 18, cols[j], 3, 11);
          dot(ctx, V.X(c[0]), V.Y(c[1]), 6, COL.faint, cols[j]);
          res.push(work(c));
        });
        dot(ctx, V.X(P[0][0]), V.Y(P[0][1]), 7, COL.ink); dot(ctx, V.X(P[1][0]), V.Y(P[1][1]), 7, COL.ink);
        label(ctx, "A", V.X(P[0][0]) - 18, V.Y(P[0][1]) + 5, { color: COL.ink, size: 14, weight: 700 });
        label(ctx, "B", V.X(P[1][0]) + 10, V.Y(P[1][1]) + 5, { color: COL.ink, size: 14, weight: 700 });
        plate(ctx, 4, 4, 104, 40);
        label(ctx, `W₁ = ${vn(res[0][0], 3)}`, 10, 18, { color: COL.c3, size: 13, weight: 700 });
        label(ctx, `W₂ = ${vn(res[1][0], 3)}`, 10, 36, { color: COL.c4, size: 13, weight: 700 });
        const d = res[0][0] - res[1][0];
        let s = `W₁ − W₂ = ${vn(d, 3)}`;
        if (f.f) s += ` · f(B) − f(A) = ${vn(f.f(...P[1]) - f.f(...P[0]), 3)}`;
        if (f.exact) s += ` = ${vn(d / TAU, 2)} × 2π`;
        if (f.exact && Math.min(res[0][1], res[1][1]) < 0.06) s += " (đường đi sát lỗ thủng)";
        setHTML($("w5-stat"), s);
      },
    });
  })();

  /* ---------- 6. định lý Green: cộng lưu số các ô ---------- */
  (() => {
    const cv = $("green-cv");
    const X0 = -1.7, X1 = 2.3, Y0 = -1.3, Y1 = 1.7;
    const FL = {
      rot: { F: (x, y) => [-y, x], c: () => 2, dref: 2 },
      poly: { F: (x, y) => [-y * y, x * x], c: (x, y) => 2 * x + 2 * y, dref: 5 },
      vor: { F: (x, y) => { const q = x * x + y * y; return [-y / q, x / q]; }, c: () => 0, dref: 3, exact: true },
    };
    let k = "poly", n = 3, V = null;
    btnGroup("#w-green [data-k]", "k", v => k = v);
    bindRange("w6-n", v => `${v}×${v}`, v => n = v);
    const seg = (f, ax, ay, bx, by) => f.exact ? angSweep(ax, ay, bx, by) : segWork(f.F, ax, ay, bx, by);
    const cellCirc = (f, a, b, c, d) => seg(f, a, c, b, c) + seg(f, b, c, b, d) + seg(f, b, d, a, d) + seg(f, a, d, a, c);
    function dbl(f) { const M = 200, hx = (X1 - X0) / M, hy = (Y1 - Y0) / M; let s = 0; for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) s += f.c(X0 + (i + 0.5) * hx, Y0 + (j + 0.5) * hy); return s * hx * hy; }
    const DBL = {}; for (const key in FL) DBL[key] = dbl(FL[key]);
    function circArrow(ctx, x, y, r, ccw, col) {
      ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.beginPath();
      const a0 = 0.3, a1 = TAU - 0.5; ctx.arc(x, y, r, -a1, -a0); ctx.stroke();
      // đầu mũi tên ở cuối cung (theo chiều đi)
      const t = ccw ? a1 : a0, px = x + r * Math.cos(t), py = y - r * Math.sin(t), tx = ccw ? -Math.sin(t) : Math.sin(t), ty = ccw ? -Math.cos(t) : Math.cos(t);
      arrow(ctx, px - tx * 9, py - ty * 9, tx * 12, ty * 12, col, 2, 7);
    }
    canvas("green-cv", [320, 400], {
      draw(ctx, w, h) {
        const f = FL[k]; V = view(w, h, 1.75 + (w < 520 ? 0.35 : 0.25), 0.3, 0.2);
        const hx = (X1 - X0) / n, hy = (Y1 - Y0) / n; let sum = 0;
        const cw = hx * V.s, ch = hy * V.s;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          const a = X0 + i * hx, b = a + hx, c = Y0 + j * hy, d = c + hy, ci = cellCirc(f, a, b, c, d), dens = ci / (hx * hy); sum += ci;
          ctx.fillStyle = rgba(dens > 0 ? COL.c2 : COL.c1, Math.abs(ci) < 1e-9 ? 0 : 0.08 + 0.42 * Math.tanh(Math.abs(dens) / f.dref));
          ctx.fillRect(V.X(a), V.Y(d), cw, ch);
          if (Math.abs(ci) > 1e-6 && Math.min(cw, ch) > 26) circArrow(ctx, V.X(a + hx / 2), V.Y(c + hy / 2), Math.min(cw, ch) * 0.22, ci > 0, dens > 0 ? COL.c2 : COL.c1);
          if (cw > 54 && ch > 44) label(ctx, vn(ci, 2), V.X(a + hx / 2), V.Y(c + hy / 2) + Math.min(cw, ch) * 0.22 + 14, { color: COL.ink, size: 11.5, align: "center", weight: 600 });
        }
        // lưới ô
        ctx.strokeStyle = rgba(COL.ink, 0.35); ctx.lineWidth = 1;
        for (let i = 1; i < n; i++) { ctx.beginPath(); ctx.moveTo(V.X(X0 + i * hx), V.Y(Y0)); ctx.lineTo(V.X(X0 + i * hx), V.Y(Y1)); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(V.X(X0), V.Y(Y0 + i * hy)); ctx.lineTo(V.X(X1), V.Y(Y0 + i * hy)); ctx.stroke(); }
        // biên ngoài, đi ngược chiều kim đồng hồ
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 2.5; ctx.strokeRect(V.X(X0), V.Y(Y1), (X1 - X0) * V.s, (Y1 - Y0) * V.s);
        const mid = [[0.5, 0, 1, 0], [1, 0.5, 0, 1], [0.5, 1, -1, 0], [0, 0.5, 0, -1]];
        for (const [u, v, dx, dy] of mid) arrow(ctx, V.X(X0 + u * (X1 - X0)) - dx * 11, V.Y(Y0 + v * (Y1 - Y0)) + dy * 11, dx * 22, -dy * 22, COL.ink, 3, 11);
        axesCross(ctx, { ...V, w, h });
        if (k === "vor") { dot(ctx, V.X(0), V.Y(0), 4.5, COL.red); }
        const bd = seg(f, X0, Y0, X1, Y0) + seg(f, X1, Y0, X1, Y1) + seg(f, X1, Y1, X0, Y1) + seg(f, X0, Y1, X0, Y0);
        setHTML($("w6-stat"), `tổng ${n * n} ô = ${vn(sum, 3)} · biên ngoài = ${vn(bd, 3)} · ∬curl = ${vn(DBL[k], 3)}`);
      },
    });
  })();

  /* ---------- 7. định luật Gauss trong mặt phẳng ---------- */
  (() => {
    const cv = $("gauss-cv");
    let Q = [{ x: -1, y: 0.4, q: 1 }, { x: 0.9, y: -0.5, q: -1 }, { x: 1.6, y: 1.1, q: 1 }];
    let C = [-0.4, 0.1], R = 1.3, shape = "circ", drag = null, V = null;
    btnGroup("#w-gauss [data-s]", "s", v => shape = v);
    bindRange("w7-R", v => vn(v, 2), v => R = v);
    const add = q => { if (Q.length < 10) Q.push({ x: (Math.random() * 2 - 1) * 2, y: (Math.random() * 2 - 1) * 1.4, q }); };
    $("w7-pos").addEventListener("click", () => add(1));
    $("w7-neg").addEventListener("click", () => add(-1));
    $("w7-clr").addEventListener("click", () => Q = []);
    // trường điện 2D của điện tích điểm: E = q (r − rᵢ) / (2π |r − rᵢ|²)
    const E = (x, y) => { let ex = 0, ey = 0; for (const c of Q) { const dx = x - c.x, dy = y - c.y, d2 = dx * dx + dy * dy; ex += c.q * dx / (TAU * d2); ey += c.q * dy / (TAU * d2); } return [ex, ey]; };
    const curve = t => { const ct = Math.cos(t), st = Math.sin(t);
      if (shape === "ell") return [C[0] + 1.45 * R * ct, C[1] + 0.65 * R * st];
      if (shape === "star") { const r = R * (1 + 0.38 * Math.cos(5 * t)); return [C[0] + r * ct, C[1] + r * st]; }
      return [C[0] + R * ct, C[1] + R * st]; };
    cv.addEventListener("pointerdown", e => { if (!V) return; const [px, py] = pos(cv, e); cv.setPointerCapture(e.pointerId);
      const i = Q.findIndex(c => Math.hypot(V.X(c.x) - px, V.Y(c.y) - py) < 18);
      drag = i >= 0 ? { i } : { c: true, off: [C[0] - V.ix(px), C[1] - V.iy(py)] };
      if (i < 0 && Math.hypot(V.X(C[0]) - px, V.Y(C[1]) - py) > R * V.s * 1.4) { C = [V.ix(px), V.iy(py)]; drag.off = [0, 0]; } });
    cv.addEventListener("pointermove", e => { if (!drag) return; const [px, py] = pos(cv, e), x = clamp(V.ix(px), -V.xr, V.xr), y = clamp(V.iy(py), -V.yr, V.yr);
      if (drag.c) C = [x + drag.off[0], y + drag.off[1]]; else { Q[drag.i].x = x; Q[drag.i].y = y; } });
    const up = () => drag = null; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    canvas("gauss-cv", [340, 400], {
      draw(ctx, w, h) {
        V = view(w, h, 2.5);
        axesCross(ctx, V);
        // mũi tên chỉ hướng, độ đậm theo độ lớn
        const sp = w < 520 ? 24 : 28;
        for (let py = sp / 2; py < h; py += sp) for (let px = sp / 2; px < w; px += sp) {
          const x = V.ix(px), y = V.iy(py); if (Q.some(c => Math.hypot(x - c.x, y - c.y) < 0.18)) continue;
          const f = E(x, y), m = Math.hypot(f[0], f[1]); if (!(m > 1e-6)) continue;
          const L = sp * 0.62, dx = f[0] / m * L, dy = -f[1] / m * L;
          arrow(ctx, px - dx / 2, py - dy / 2, dx, dy, rgba(COL.ink, 0.15 + 0.55 * Math.tanh(m * 4)), 1.2, 4.5);
        }
        // đường cong kín: tô theo dấu E·n (cam: đi ra, xanh: đi vào); thông lượng tính từng đoạn
        const N = 480; let flux = 0, prev = curve(0), onCurve = false;
        for (let i = 1; i <= N; i++) {
          const p = curve(i / N * TAU);
          // thông lượng của q·r̂/(2πr) qua một đoạn thẳng đúng bằng q/(2π) nhân góc nhìn đoạn đó từ điện tích
          for (const c of Q) { flux += c.q * angSweep(prev[0], prev[1], p[0], p[1], c.x, c.y) / TAU; if (Math.hypot(p[0] - c.x, p[1] - c.y) < 0.04) onCurve = true; }
          const mx = (prev[0] + p[0]) / 2, my = (prev[1] + p[1]) / 2, f = E(mx, my), en = f[0] * (p[1] - prev[1]) - f[1] * (p[0] - prev[0]);
          ctx.strokeStyle = en > 0 ? COL.c2 : COL.c1; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(V.X(prev[0]), V.Y(prev[1])); ctx.lineTo(V.X(p[0]), V.Y(p[1])); ctx.stroke();
          prev = p;
        }
        // điện tích bên trong: dùng số vòng quấn (winding number)
        let inside = 0;
        for (const c of Q) {
          let wnd = 0, pr = curve(0); for (let i = 1; i <= 240; i++) { const p = curve(i / 240 * TAU); wnd += angSweep(pr[0], pr[1], p[0], p[1], c.x, c.y); pr = p; }
          if (Math.abs(wnd) > PI) inside += c.q;
        }
        for (const c of Q) {
          const X = V.X(c.x), Y = V.Y(c.y), col = c.q > 0 ? COL.c2 : COL.c1;
          dot(ctx, X, Y, 11, col); label(ctx, c.q > 0 ? "+" : "−", X, Y + 5.5, { color: "#fff", size: 16, weight: 700, align: "center" });
        }
        dot(ctx, V.X(C[0]), V.Y(C[1]), 3, COL.muted);
        plate(ctx, 4, 4, 156, 20);
        label(ctx, `Thông lượng = ${vn(flux, 3)}`, 10, 18, { color: COL.ink, size: 13, weight: 700 });
        setHTML($("w7-stat"), `thông lượng = ${vn(flux, 3)} · tổng điện tích bên trong = ${vn(inside, 0)}` + (onCurve ? " · có điện tích nằm trên đường cong" : ""));
      },
    });
  })();
});
