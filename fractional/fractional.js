/* ==========================================================
   Giải tích cấp phân số — các widget tương tác
   1. Dᵅ sin: phép quay iᵅ
   2. tích phân Riemann–Liouville như trung bình có trọng số của quá khứ
   3. Riemann–Liouville và Caputo trên f = c + x
   4. trọng số Grünwald–Letnikov và độ hội tụ
   5. phương trình tắt dần cấp α và hàm Mittag-Leffler
   Quy ước màu: α tím · D cam · I xanh dương · nhân (x−t)ᵅ⁻¹ xanh lá
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\cA": "\\htmlClass{sym sym-al}{\\alpha}",
    "\\cD": "\\htmlClass{sym sym-dop}{D}",
    "\\cI": "\\htmlClass{sym sym-iop}{I}",
    "\\cK": "\\htmlClass{sym sym-ker}{(x-t)^{\\alpha-1}}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, Axes, piTicks, btnGroup, bindRange, arrow } = FX;
  const $ = id => document.getElementById(id);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const fmt = (v, d = 2) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace(".", ",").replace("-", "−");
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const dot = (ctx, x, y, r, fill, line) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line) { ctx.strokeStyle = line; ctx.lineWidth = 1.5; ctx.stroke(); } };

  /* ---------- Γ (Lanczos g = 7) ---------- */
  const LP = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function gamma(x) {
    if (x < 0.5) { const s = Math.sin(PI * x); return Math.abs(s) < 1e-14 ? Infinity : PI / (s * gamma(1 - x)); }
    x -= 1; let a = LP[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += LP[i] / (x + i);
    return Math.sqrt(2 * PI) * t ** (x + 0.5) * Math.exp(-t) * a;
  }
  function lgamma(x) {
    if (x < 0.5) return Math.log(PI / Math.abs(Math.sin(PI * x))) - lgamma(1 - x);
    x -= 1; let a = LP[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += LP[i] / (x + i);
    return 0.5 * Math.log(2 * PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  const rgamma = x => (x <= 0 && Math.abs(x - Math.round(x)) < 1e-12) ? 0 : 1 / gamma(x);
  const simpson = (f, a, b, n) => { if (b <= a) return 0; let s = f(a) + f(b); const h = (b - a) / n; for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; };
  // Iᵅ f(x) = 1/Γ(α+1) ∫₀^{xᵅ} f(x − u^{1/α}) du   (đổi biến u = (x−t)ᵅ, hết kỳ dị)
  function RLint(f, a, x, n = 240, jumps = []) {
    if (x <= 0) return 0;
    const g = u => f(x - u ** (1 / a)), U = x ** a;
    // tách đoạn tại các điểm nhảy của f để Simpson chính xác
    const cuts = jumps.filter(t => t > 0 && t < x).map(t => (x - t) ** a).sort((p, q) => p - q), pts = [0, ...cuts, U];
    let s = 0; const eps = 1e-9 * U; for (let i = 0; i + 1 < pts.length; i++) s += simpson(g, pts[i] + (i ? eps : 0), pts[i + 1] - (i + 2 < pts.length ? eps : 0), Math.max(8, Math.round(n * (pts[i + 1] - pts[i]) / U) * 2));
    return s / gamma(a + 1);
  }

  /* ---------- 1. Dᵅ sin ---------- */
  (() => {
    const C = makeCanvas($("phase-cv")), stat = $("w1-stat");
    let a = 0.5, w = 1;
    bindRange("w1-a", v => fmt(v), v => a = v); bindRange("w1-w", v => fmt(v), v => w = v);
    const ax = new Axes({ x0: 0, x1: 4 * PI, y0: -2.2, y1: 2.2, xticks: (p, q) => piTicks(p, q, PI), xlabel: "x", rect: C => ({ x: 0, y: 0, w: C.w * 0.7, h: C.h }) });
    const names = ["sin", "cos", "−sin", "−cos"];
    function draw() {
      const { ctx, w: W, h } = C; ctx.clearRect(0, 0, W, h); ax.layout(C).draw(ctx);
      for (let k = 0; k < 4; k++) { ax.fn(ctx, x => Math.sin(w * x + k * PI / 2), { color: rgba(COL.muted, 0.45), lw: 1.2, dash: k ? [5, 4] : null }); }
      ax.fn(ctx, x => Math.sin(w * x), { color: COL.c1, lw: 1.8 });
      ax.fn(ctx, x => w ** a * Math.sin(w * x + a * PI / 2), { color: COL.c4, lw: 2.8 });
      label(ctx, "sin ωx", ax.L + 6, ax.T + 14, { color: COL.c1, size: 12.5, weight: 700 });
      label(ctx, "Dᵅ sin ωx", ax.L + 6, ax.T + 32, { color: COL.c4, size: 12.5, weight: 700 });
      // vòng tròn iᵅ
      const cx = W * 0.85, cy = h * 0.5, R = Math.min(W * 0.11, h * 0.32);
      ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - R - 14, cy); ctx.lineTo(cx + R + 14, cy); ctx.moveTo(cx, cy - R - 14); ctx.lineTo(cx, cy + R + 14); ctx.stroke();
      ctx.strokeStyle = COL.line; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
      [["f", R + 6, 4, "left"], ["f′", 0, -R - 8, "center"], ["f″", -R - 6, 4, "right"], ["f‴", 0, R + 16, "center"]].forEach(([s, dx, dy, al]) => label(ctx, s, cx + dx, cy + dy, { size: 12, color: COL.muted, align: al, italic: true }));
      const th = a * PI / 2;
      ctx.strokeStyle = rgba(COL.c4, 0.5); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, R * 0.32, 0, -th, true); ctx.stroke();
      arrow(ctx, cx, cy, R * Math.cos(th), -R * Math.sin(th), COL.c4, 2.6, 10);
      label(ctx, "iᵅ", cx + (R + 12) * Math.cos(th) - 4, cy - (R + 12) * Math.sin(th) + 4, { color: COL.c4, size: 14, weight: 700, align: "center" });
      label(ctx, `góc ${fmt(a * 90, 0)}°`, cx, cy + R + 36, { size: 12, align: "center", color: COL.c4, weight: 600 });
      const k = Math.round(a);
      setHTML(stat, Math.abs(a - k) < 0.005 ? `α = ${k}: D${k ? "<sup>" + k + "</sup>" : "⁰"} sin = ${names[k % 4]}` : `Dᵅ sin ωx = ${fmt(w ** a, 3)} · sin(ωx + ${fmt(a * 90, 1)}°)`);
    }
    register(C.cv.closest(".widget"), { step() { draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 2. tích phân Riemann–Liouville ---------- */
  (() => {
    const cv = $("kernel-cv"); cv.classList.add("touch-draw");
    const C = makeCanvas(cv), stat = $("w2-stat"), sl = $("w2-x");
    let a = 0.5, X = 4, kind = "step", cache = null;
    bindRange("w2-a", v => fmt(v), v => { a = v; cache = null; }); bindRange("w2-x", v => fmt(v), v => X = v);
    btnGroup("#w-kernel [data-kf]", "kf", v => { kind = v; cache = null; });
    const F = { step: t => (t >= 1 && t < 3 ? 1 : 0), one: () => 1, cos: t => Math.cos(2 * t) };
    const J = { step: [1, 3], one: [], cos: [] };
    const top = new Axes({ x0: 0, x1: 6, y0: 0, y1: 1.6, pad: [22, 12, 22, 38], xlabel: "t", rect: C => ({ x: 0, y: 0, w: C.w, h: C.h * 0.36 }) });
    const bot = new Axes({ x0: 0, x1: 6, y0: -1, y1: 3, pad: [14, 12, 24, 38], xlabel: "x", rect: C => ({ x: 0, y: C.h * 0.36, w: C.w, h: C.h * 0.64 }) });
    const curveRL = () => { if (cache) return cache; const xs = [], ys = []; const f = F[kind];
      for (let i = 0; i <= 150; i++) { const x = 6 * i / 150; xs.push(x); ys.push(RLint(f, a, x, 160, J[kind])); } return cache = { xs, ys }; };
    let drag = false; const fromE = e => { const r = cv.getBoundingClientRect(); X = clamp(bot.invX(e.clientX - r.left), 0.2, 6); sl.value = X; $("w2-x-out").textContent = fmt(X); };
    cv.addEventListener("pointerdown", e => { drag = true; cv.setPointerCapture(e.pointerId); fromE(e); });
    cv.addEventListener("pointermove", e => { if (drag) fromE(e); });
    cv.addEventListener("pointerup", () => drag = false); cv.addEventListener("pointercancel", () => drag = false);
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h);
      const K = t => (X - t) ** (a - 1) / gamma(a);
      top.y1 = Math.max(1.2, K(0) * 1.15, a < 1 ? 1.6 : 0); top.layout(C).draw(ctx);
      label(ctx, "trọng số (x − t)ᵅ⁻¹ / Γ(α)", top.L + 6, top.T - 8, { size: 12, weight: 700, color: COL.c3 });
      top.clip(ctx); ctx.beginPath(); ctx.moveTo(top.X(0), top.Y(0));
      for (let i = 0; i <= 300; i++) { const t = X * i / 300 * (1 - 1e-4); ctx.lineTo(top.X(t), top.Y(Math.min(K(t), top.y1 * 2))); }
      ctx.lineTo(top.X(X), top.Y(a < 1 ? top.y1 * 2 : K(X - 1e-9))); ctx.lineTo(top.X(X), top.Y(0)); ctx.closePath();
      ctx.fillStyle = rgba(COL.c3, 0.22); ctx.fill(); ctx.strokeStyle = COL.c3; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      ctx.setLineDash([3, 4]); ctx.strokeStyle = COL.faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(top.X(X), top.T); ctx.lineTo(top.X(X), bot.T + bot.H); ctx.stroke(); ctx.setLineDash([]);
      // ô dưới
      const f = F[kind], { xs, ys } = curveRL();
      bot.y0 = Math.min(-0.2, ...ys, kind === "cos" ? -1.1 : 0) - 0.15; bot.y1 = Math.max(1.4, ...ys) * 1.08; bot.layout(C).draw(ctx);
      bot.fn(ctx, f, { color: COL.c1, lw: 2, n: 1200 });
      bot.poly(ctx, xs, ys, { color: COL.c2, lw: 2.8 });
      const v = RLint(f, a, X, 400, J[kind]);
      dot(ctx, bot.X(X), bot.Y(v), 6, COL.c2, COL.ink);
      label(ctx, "f", bot.L + 6, bot.T + 12, { color: COL.c1, size: 13, weight: 700, italic: true });
      label(ctx, "Iᵅ f", bot.L + 22, bot.T + 12, { color: COL.c2, size: 13, weight: 700 });
      let ex = "";
      if (kind === "one") ex = ` (đúng: xᵅ/Γ(α+1) = ${fmt(X ** a / gamma(a + 1), 4)})`;
      setHTML(stat, `I<sup>${fmt(a)}</sup>f(${fmt(X)}) = ${fmt(v, 4)}${ex}`);
    }
    register(cv.closest(".widget"), { step() { draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 3. Riemann–Liouville và Caputo ---------- */
  (() => {
    const C = makeCanvas($("rlc-cv")), stat = $("w3-stat");
    let a = 0.5, c = 1;
    bindRange("w3-a", v => fmt(v), v => a = v); bindRange("w3-c", v => fmt(v), v => c = v);
    const ax = new Axes({ x0: 0, x1: 3, y0: -1.4, y1: 4, xlabel: "x" });
    const cap = x => x ** (1 - a) * rgamma(2 - a), diff = x => c * x ** (-a) * rgamma(1 - a), rl = x => cap(x) + diff(x);
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); ax.layout(C).draw(ctx);
      ax.fn(ctx, x => c + x, { color: rgba(COL.c1, 0.55), lw: 1.8 });
      ax.fn(ctx, x => diff(Math.max(x, 1e-4)), { color: COL.c2, lw: 1.4, dash: [5, 4], n: 400 });
      ax.fn(ctx, cap, { color: COL.c3, lw: 2.6 });
      ax.fn(ctx, x => rl(Math.max(x, 1e-4)), { color: COL.c2, lw: 2.6, n: 400 });
      const items = [["f = c + x", COL.c1], ["Riemann–Liouville", COL.c2], ["Caputo", COL.c3], ["chênh lệch c·x⁻ᵅ/Γ(1−α)", COL.c2]];
      items.forEach(([s, col], i) => label(ctx, s, ax.L + ax.W - 8, ax.T + ax.H - 22 - (3 - i) * 16, { color: col, size: 12, weight: 700, align: "right" }));
      setHTML(stat, `x = 1: RL ${fmt(rl(1), 3)} · Caputo ${fmt(cap(1), 3)}`);
    }
    register(C.cv.closest(".widget"), { step() { draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 4. Grünwald–Letnikov ---------- */
  (() => {
    const C = makeCanvas($("gl-cv")), stat = $("w4-stat"), read = $("w4-read");
    let a = 0.5, N = 20;
    bindRange("w4-a", v => fmt(v), v => a = v); bindRange("w4-n", v => v, v => N = v);
    const weights = (a, n) => { const w = [1]; for (let k = 1; k <= n; k++) w.push(w[k - 1] * (1 - (a + 1) / k)); return w; };
    const K = 30;
    function draw() {
      const { ctx, w: W, h } = C; ctx.clearRect(0, 0, W, h);
      const w = weights(a, K), mx = Math.max(0.3, ...w.slice(1).map(Math.abs)) * 1.15;
      const ax = new Axes({ x0: -0.7, x1: K + 0.7, y0: -mx, y1: Math.max(1.12, mx), xlabel: "k", xticks: [0, 5, 10, 15, 20, 25, 30] });
      ax.layout(C).draw(ctx);
      const bw = Math.max(2, ax.W / (K + 1.4) * 0.62);
      ax.clip(ctx);
      for (let k = 0; k <= K; k++) { const y = w[k]; ctx.fillStyle = y >= 0 ? COL.c2 : COL.c1;
        const y0 = ax.Y(0), y1 = ax.Y(clamp(y, ax.y0, ax.y1)); ctx.fillRect(ax.X(k) - bw / 2, Math.min(y0, y1), bw, Math.max(1, Math.abs(y1 - y0))); }
      const frac = Math.abs(a - Math.round(a)) > 0.01;
      if (frac) for (let k = 2; k <= K; k++) { const v = k ** (-a - 1) * rgamma(-a); if (Math.abs(v) < mx * 1.2) dot(ctx, ax.X(k), ax.Y(v), 2.6, COL.c4); }
      ctx.restore();
      const nz = w.filter(v => Math.abs(v) > 1e-12).length;
      label(ctx, frac ? "α không nguyên: mọi trọng số đều khác 0 (đuôi ~ k^(−α−1))" : `α = ${Math.round(a)}: chỉ ${nz} trọng số khác 0`, ax.L + ax.W - 6, ax.T + 14, { size: 12.5, weight: 700, align: "right", color: frac ? COL.c4 : COL.c3 });
      // tính Dᵅ x² tại x = 1
      const hh = 1 / N, wn = weights(a, N); let s = 0; for (let k = 0; k <= N; k++) s += wn[k] * (1 - k * hh) ** 2;
      const gl = s / hh ** a, exact = 2 * rgamma(3 - a), err = Math.abs(gl - exact);
      setHTML(read, `D<sup>${fmt(a)}</sup>x² tại x = 1 với N = ${N} bước: <b>${fmt(gl, 6)}</b> · đúng: Γ(3)/Γ(3−α) = <b>${fmt(exact, 6)}</b> · sai số ${err < 1e-9 ? "0" : err.toExponential(2).replace(".", ",").replace("e-", "·10<sup>−") + "</sup>"}`);
      setHTML(stat, `w₁…w₃: ${fmt(w[1], 3)}; ${fmt(w[2], 3)}; ${fmt(w[3], 3)}`);
    }
    register(C.cv.closest(".widget"), { step() { draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 5. Mittag-Leffler ---------- */
  (() => {
    const C = makeCanvas($("ml-cv")), stat = $("w5-stat"), read = $("w5-read");
    let a = 0.6, sol = null;
    const T = 15, M = 1500, h = T / M;
    // Eα(−tᵅ) = Σ (−1)ᵏ t^{αk} / Γ(αk+1); số hạng lớn nhất cỡ eᵗ ≤ e¹⁵, nên double vẫn đủ chính xác (~10⁻⁹)
    const ML = (a, t) => { if (t <= 0) return 1; const L = Math.log(t); let s = 0;
      for (let k = 0; k < 6000; k++) { const lt = k * a * L - lgamma(a * k + 1), term = Math.exp(lt); s += k % 2 ? -term : term; if (k * a > 3 * t + 30 && lt < -40) break; }
      return s; };
    function solve(a) { const y = new Float64Array(M + 1); for (let n = 0; n <= M; n++) y[n] = ML(a, n * h); return y; }
    bindRange("w5-a", v => fmt(v), v => { a = v; sol = null; });
    const ax = new Axes({ x0: 0, x1: T, y0: -1.05, y1: 1.08, xlabel: "t" });
    function draw() {
      const { ctx, w, h: H } = C; ctx.clearRect(0, 0, w, H); ax.layout(C).draw(ctx);
      if (!sol) sol = solve(a);
      ax.fn(ctx, t => Math.exp(-t), { color: rgba(COL.muted, 0.6), lw: 1.4, dash: [6, 4] });
      ax.fn(ctx, t => Math.cos(t), { color: rgba(COL.muted, 0.45), lw: 1.2, dash: [6, 4] });
      label(ctx, "e⁻ᵗ", ax.X(1.2) + 4, ax.Y(Math.exp(-1.2)) - 4, { size: 12, color: COL.muted });
      label(ctx, "cos t", ax.X(PI * 2) + 4, ax.Y(1) + 14, { size: 12, color: COL.muted });
      if (a < 0.995) ax.fn(ctx, t => t < 0.3 ? NaN : t ** (-a) * rgamma(1 - a), { color: COL.c1, lw: 1.6, dash: [2, 4] });
      const xs = [], ys = []; for (let n = 0; n <= M; n += 2) { xs.push(n * h); ys.push(sol[n]); }
      ax.poly(ctx, xs, ys, { color: COL.c4, lw: 2.8 });
      const at = t => sol[Math.round(t / h)];
      setHTML(read, `y(1) = <b>${fmt(at(1), 4)}</b> (e⁻¹ = 0,3679) · y(5) = <b>${fmt(at(5), 4)}</b> (e⁻⁵ = 0,0067) · y(15) = <b>${fmt(at(15), 4)}</b>` + (a < 0.995 ? ` · đuôi t⁻ᵅ/Γ(1−α) tại 15: ${fmt(15 ** -a * rgamma(1 - a), 4)}` : ""));
      setHTML(stat, a < 0.99 ? "tắt dần, đuôi luỹ thừa" : a <= 1.01 ? "α = 1: hàm mũ e⁻ᵗ" : a < 1.995 ? "dao động tắt dần" : "α = 2: cos t");
    }
    register(C.cv.closest(".widget"), { step() { draw(); }, resize() { C.resize(); draw(); } });
  })();
});
