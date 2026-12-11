/* ==========================================================
   Hàm Gamma — các widget tương tác
   1. những đường cong nối các chấm n! (và tính lồi của logarit)
   2. diện tích dưới tˣ⁻¹e⁻ᵗ = Γ(x)
   3. Γ trên cả trục số: cực, đổi dấu, 1/Γ
   4. phương pháp Laplace và công thức Stirling
   5. thể tích quả cầu n chiều
   6. đạo hàm cấp phân số
   Quy ước màu: Γ cam · x xanh lá · n! xanh dương · tˣ⁻¹e⁻ᵗ tím
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\cG": "\\htmlClass{sym sym-gam}{\\Gamma}",
    "\\cx": "\\htmlClass{sym sym-xx}{x}",
    "\\cfac": "\\htmlClass{sym sym-fac}{#1!}",
    "\\cig": "\\htmlClass{sym sym-ig}{t^{x-1}e^{-t}}",
  });
  MML.init();

  const { COL, PI, makeCanvas, register, label, rgba, Axes, btnGroup, bindRange } = FX;
  const $ = id => document.getElementById(id);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const fmt = (v, d = 2) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace(".", ",").replace("-", "−");
  const sci = v => { if (!isFinite(v)) return "∞"; if (Math.abs(v) < 1e5 && Math.abs(v) >= 1e-3) return fmt(v, 4); const e = Math.floor(Math.log10(Math.abs(v))); return fmt(v / 10 ** e, 4) + "·10<sup>" + e + "</sup>"; };
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const dot = (ctx, x, y, r, fill, line) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * PI); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line) { ctx.strokeStyle = line; ctx.lineWidth = 1.5; ctx.stroke(); } };

  /* ---------- Γ bằng xấp xỉ Lanczos (g = 7, 9 hệ số) + công thức phản xạ ---------- */
  const LG = 7, LP = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function gamma(x) {
    if (x < 0.5) { const s = Math.sin(PI * x); return Math.abs(s) < 1e-14 ? Infinity : PI / (s * gamma(1 - x)); }
    x -= 1; let a = LP[0]; const t = x + LG + 0.5; for (let i = 1; i < 9; i++) a += LP[i] / (x + i);
    return Math.sqrt(2 * PI) * t ** (x + 0.5) * Math.exp(-t) * a;
  }
  function lgamma(x) { // x > 0
    if (x < 0.5) return Math.log(PI / Math.abs(Math.sin(PI * x))) - lgamma(1 - x);
    x -= 1; let a = LP[0]; const t = x + LG + 0.5; for (let i = 1; i < 9; i++) a += LP[i] / (x + i);
    return 0.5 * Math.log(2 * PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  const rgamma = x => (x <= 0 && Math.abs(x - Math.round(x)) < 1e-12) ? 0 : 1 / gamma(x);
  // vẽ một hàm có thể có cực: ngắt nét khi giá trị nhảy quá xa hoặc không hữu hạn
  function curve(ctx, ax, f, a, b, { color, lw = 2.4, dash = null, n = 600 } = {}) {
    ax.clip(ctx); ctx.beginPath(); let pen = false; const lim = (ax.y1 - ax.y0) * 3;
    for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x);
      if (!isFinite(y) || Math.abs(y) > lim + Math.abs(ax.y1) + Math.abs(ax.y0)) { pen = false; continue; }
      const px = ax.X(x), py = ax.Y(clamp(y, ax.y0 - lim, ax.y1 + lim)); pen ? ctx.lineTo(px, py) : ctx.moveTo(px, py); pen = true; }
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.lineJoin = "round"; ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }
  const FACT = [1, 1, 2, 6, 24, 120];

  /* ---------- 1. nối các chấm ---------- */
  (() => {
    const C = makeCanvas($("dots-cv")), stat = $("w1-stat");
    let X = 0.5, c = 0;
    bindRange("w1-x", v => fmt(v), v => X = v); bindRange("w1-c", v => fmt(v), v => c = v);
    const f = x => gamma(x + 1) * (1 + c * Math.sin(PI * x));
    const main = new Axes({ x0: -0.2, x1: 4.4, y0: 0, y1: 30, xlabel: "x", rect: C => ({ x: 0, y: 0, w: C.w * 0.66, h: C.h }) });
    const side = new Axes({ x0: 0, x1: 4.4, y0: -0.4, y1: 3.6, pad: [26, 12, 24, 34], xlabel: "x", rect: C => ({ x: C.w * 0.66, y: 0, w: C.w * 0.34, h: C.h }) });
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h);
      main.layout(C).draw(ctx); side.layout(C).draw(ctx);
      if (c !== 0) curve(ctx, main, x => gamma(x + 1), -0.2, 4.4, { color: rgba(COL.c2, 0.35), lw: 1.5, dash: [5, 4] });
      curve(ctx, main, f, -0.2, 4.4, { color: c === 0 ? COL.c2 : COL.c4, lw: 2.6 });
      for (let n = 0; n <= 4; n++) { dot(ctx, main.X(n), main.Y(FACT[n]), 5.5, COL.c1, COL.ink); label(ctx, `${n}! = ${FACT[n]}`, main.X(n) + 8, main.Y(FACT[n]) - 8, { color: COL.c1, size: 12, weight: 700 }); }
      const v = f(X); ctx.setLineDash([3, 4]); ctx.strokeStyle = COL.c3; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(main.X(X), main.Y(0)); ctx.lineTo(main.X(X), main.Y(clamp(v, 0, 30))); ctx.stroke(); ctx.setLineDash([]);
      dot(ctx, main.X(X), main.Y(clamp(v, 0, 30)), 6, COL.c3, COL.ink);
      // ln f và chỗ không lồi
      label(ctx, "ln của đường cong", side.L + 4, side.T - 10, { size: 11.5, weight: 700 });
      const N = 220, xs = [], ys = []; for (let i = 0; i <= N; i++) { const x = 0.02 + 4.36 * i / N; xs.push(x); ys.push(Math.log(f(x))); }
      side.poly(ctx, xs, ys, { color: c === 0 ? COL.c2 : COL.c4, lw: 2 });
      let bad = 0; side.clip(ctx);
      for (let i = 1; i < N; i++) { const d2 = ys[i + 1] - 2 * ys[i] + ys[i - 1]; if (d2 < -1e-9) { bad++; dot(ctx, side.X(xs[i]), side.Y(ys[i]), 2.4, COL.red); } }
      ctx.restore();
      label(ctx, bad ? "có chỗ cong xuống ✗" : "lồi trên cả đoạn ✓", side.L + side.W, side.T + side.H - 8, { size: 11.5, weight: 700, align: "right", color: bad ? COL.red : COL.c3 });
      setHTML(stat, `x = ${fmt(X)} → ${c === 0 ? "x! = Γ(x+1)" : "f(x)"} = ${fmt(v, 4)}${Math.abs(X - 0.5) < 0.006 && c === 0 ? " = √π/2" : ""}`);
    }
    register(C.cv.closest(".widget"), { step() { draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 2. diện tích dưới tˣ⁻¹e⁻ᵗ ---------- */
  (() => {
    const C = makeCanvas($("int-cv")), read = $("w2-read"), stat = $("w2-stat"), nxt = $("w2-next");
    let x = 2.5;
    bindRange("w2-x", v => fmt(v), v => x = v);
    const g = (t, x) => t <= 0 ? (x < 1 ? Infinity : x === 1 ? 1 : 0) : Math.exp((x - 1) * Math.log(t) - t);
    function area(x) { // ∫₀¹ đổi biến t = s^p với p = 4/x ⇒ p·s³·e^{−s^p}, trơn; ∫₁^∞ bằng Simpson tới 80
      const simpson = (f, a, b, n) => { let s = f(a) + f(b); const h = (b - a) / n; for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; };
      const p = 4 / x; return simpson(s => p * s ** 3 * Math.exp(-(s ** p)), 0, 1, 600) + simpson(t => g(t, x), 1, 80, 4000);
    }
    const ax = new Axes({ x0: 0, x1: 14, y0: 0, y1: 1, xlabel: "t" });
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h);
      const pk = s => s > 1 ? g(s - 1, s) : 1.2;
      ax.y1 = Math.max(0.6, pk(x), nxt.checked ? pk(x + 1) : 0) * 1.18; ax.layout(C).draw(ctx);
      ax.fn(ctx, t => Math.min(g(t, x), ax.y1 * 1.5), { fill: rgba(COL.c4, 0.2) });
      ax.fn(ctx, t => Math.min(g(t, x), ax.y1 * 1.5), { color: COL.c4, lw: 2.4 });
      if (nxt.checked) ax.fn(ctx, t => g(t, x + 1), { color: COL.c2, lw: 1.8, dash: [6, 4] });
      if (x > 1) { ctx.setLineDash([3, 4]); ctx.strokeStyle = COL.c3; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ax.X(x - 1), ax.Y(0)); ctx.lineTo(ax.X(x - 1), ax.Y(g(x - 1, x))); ctx.stroke(); ctx.setLineDash([]);
        label(ctx, `đỉnh t = x − 1 = ${fmt(x - 1)}`, ax.X(x - 1) + 6, ax.Y(g(x - 1, x)) - 8, { color: COL.c3, size: 11.5, weight: 600 }); }
      const A = area(x), G = gamma(x), G1 = gamma(x + 1);
      setHTML(read, `Diện tích (tích phân số) = <b>${fmt(A, 6)}</b> · Γ(${fmt(x)}) (Lanczos) = <b>${fmt(G, 6)}</b>` + (nxt.checked ? ` · Γ(x+1) = ${fmt(G1, 6)}, và Γ(x+1)/Γ(x) = <b>${fmt(G1 / G, 4)}</b> = x` : ""));
      setHTML(stat, `Γ(${fmt(x)}) = ${fmt(G, 4)}`);
    }
    register(C.cv.closest(".widget"), { step() { draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 3. Γ trên cả trục số ---------- */
  (() => {
    const cv = $("real-cv"); cv.classList.add("touch-draw");
    const C = makeCanvas(cv), stat = $("w3-stat"), inv = $("w3-inv"), sl = $("w3-x"), out = $("w3-x-out");
    let x = -1.5;
    const setX = v => { if (Math.abs(v - Math.round(v)) < 0.02 && v <= 0) v = Math.round(v) + (v < Math.round(v) ? -0.02 : 0.02); x = clamp(v, -4.8, 4.8); sl.value = x; out.textContent = fmt(x); };
    sl.addEventListener("input", () => setX(+sl.value)); setX(x);
    const ax = new Axes({ x0: -5, x1: 5, y0: -6, y1: 6, xlabel: "x", xgrid: true });
    let drag = false; const fromE = e => { const r = cv.getBoundingClientRect(); setX(ax.invX(e.clientX - r.left)); };
    cv.addEventListener("pointerdown", e => { drag = true; cv.setPointerCapture(e.pointerId); fromE(e); });
    cv.addEventListener("pointermove", e => { if (drag) fromE(e); });
    cv.addEventListener("pointerup", () => drag = false); cv.addEventListener("pointercancel", () => drag = false);
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); ax.layout(C).draw(ctx);
      ax.clip(ctx); ctx.setLineDash([4, 5]); ctx.strokeStyle = rgba(COL.red, 0.5); ctx.lineWidth = 1;
      for (let k = 0; k >= -4; k--) { ctx.beginPath(); ctx.moveTo(ax.X(k), ax.T); ctx.lineTo(ax.X(k), ax.T + ax.H); ctx.stroke(); } ctx.setLineDash([]); ctx.restore();
      if (inv.checked) curve(ctx, ax, rgamma, -5, 5, { color: COL.c4, lw: 2, n: 800 });
      curve(ctx, ax, gamma, -5, 5, { color: COL.c2, lw: 2.6, n: 2000 });
      for (let n = 1; n <= 4; n++) dot(ctx, ax.X(n), ax.Y(FACT[n - 1]), 4.5, COL.c1, COL.ink);
      dot(ctx, ax.X(0.5), ax.Y(Math.sqrt(PI)), 4, COL.c3); label(ctx, "√π", ax.X(0.5) - 6, ax.Y(Math.sqrt(PI)) - 9, { color: COL.c3, size: 12, weight: 700, align: "right" });
      // chuỗi đệ quy x → x+1 → … → vùng x > 0
      const chain = [x]; while (chain[chain.length - 1] <= 0) chain.push(chain[chain.length - 1] + 1);
      const Y = v => ax.Y(clamp(v, -6.4, 6.4));
      for (let i = 0; i + 1 < chain.length; i++) { const a = chain[i], b = chain[i + 1], ya = Y(gamma(a)), yb = Y(gamma(b)), mx = (ax.X(a) + ax.X(b)) / 2, my = Math.min(ya, yb) - 28;
        ctx.beginPath(); ctx.moveTo(ax.X(b), yb); ctx.quadraticCurveTo(mx, my, ax.X(a), ya); ctx.strokeStyle = rgba(COL.c3, 0.85); ctx.lineWidth = 1.4; ctx.stroke();
        label(ctx, `÷ ${fmt(a)}`, mx, my + 6, { color: COL.c3, size: 11, weight: 700, align: "center" }); }
      chain.forEach((v, i) => dot(ctx, ax.X(v), Y(gamma(v)), i ? 4 : 7, i ? COL.faint : COL.c3, COL.ink));
      const G = gamma(x);
      const den = chain.slice(0, -1).map(v => fmt(v)).join("·");
      setHTML(stat, chain.length > 1 ? `Γ(${fmt(x)}) = Γ(${fmt(chain[chain.length - 1])}) / (${den}) = ${fmt(G, 4)}` : `Γ(${fmt(x)}) = ${fmt(G, 4)}`);
    }
    register(cv.closest(".widget"), { step() { draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 4. Laplace và Stirling ---------- */
  (() => {
    const C = makeCanvas($("stir-cv")), read = $("w4-read"), stat = $("w4-stat");
    let n = 5;
    bindRange("w4-n", v => v, v => n = v);
    const ax = new Axes({ x0: -4, x1: 4, y0: 0, y1: 1.08, xlabel: "(t − n)/√n" });
    const FB = [1n]; for (let i = 1; i <= 100; i++) FB.push(FB[i - 1] * BigInt(i));
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); ax.layout(C).draw(ctx);
      const sq = Math.sqrt(n), f = s => { const t = n + s * sq; return t <= 0 ? 0 : Math.exp(n * Math.log(t / n) - (t - n)); };
      ax.fn(ctx, f, { fill: rgba(COL.c2, 0.15) });
      ax.fn(ctx, s => Math.exp(-s * s / 2), { color: COL.ink, lw: 1.6, dash: [6, 4] });
      ax.fn(ctx, f, { color: COL.c2, lw: 2.6 });
      label(ctx, "tⁿe⁻ᵗ / (nⁿe⁻ⁿ)", ax.L + 8, ax.T + 14, { color: COL.c2, size: 12.5, weight: 700 });
      label(ctx, "hình chuông e^(−s²/2)", ax.L + 8, ax.T + 32, { color: COL.muted, size: 12 });
      const ex = FB[n].toString(), lnSt = 0.5 * Math.log(2 * PI * n) + n * (Math.log(n) - 1), lnEx = lgamma(n + 1), ratio = Math.exp(lnEx - lnSt);
      const show = s => s.length <= 22 ? s : s[0] + "," + s.slice(1, 5) + "·10<sup>" + (s.length - 1) + "</sup>";
      const st = Math.exp(lnSt), stS = n <= 15 ? fmt(st, 1) : sci(st);
      setHTML(read, `n! = <b>${show(ex)}</b>${ex.length > 22 ? ` (${ex.length} chữ số)` : ""} · Stirling: ${stS}<br>Tỉ số n! / Stirling = <b>${fmt(ratio, 6)}</b> · dự đoán 1 + 1/(12n) = ${fmt(1 + 1 / (12 * n), 6)}`);
      setHTML(stat, `sai số Stirling ${fmt((1 - 1 / ratio) * 100, 3)}%`);
    }
    register(C.cv.closest(".widget"), { step() { draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 5. quả cầu n chiều ---------- */
  (() => {
    const C = makeCanvas($("ball-cv")), stat = $("w5-stat"), lg = $("w5-log");
    let R = 1; bindRange("w5-r", v => fmt(v), v => R = v);
    const N = 20, V = n => Math.exp((n / 2) * Math.log(PI) - lgamma(n / 2 + 1) + n * Math.log(R)), S = n => n * V(n) / R;
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h);
      const vs = Array.from({ length: N }, (_, i) => V(i + 1)), ss = vs.map((v, i) => (i + 1) * v / R);
      const useLog = lg.checked, tr = v => useLog ? Math.log10(v) : v;
      const all = [...vs, ...ss].map(tr), ymax = Math.max(...all), ymin = useLog ? Math.min(...all) : 0;
      const ax = new Axes({ x0: 0.3, x1: N + 0.7, y0: useLog ? Math.floor(ymin) : 0, y1: useLog ? Math.ceil(ymax) : ymax * 1.15, xlabel: "số chiều n",
        xticks: Array.from({ length: N }, (_, i) => [i + 1, String(i + 1)]), yticks: useLog ? (a, b) => { const o = []; for (let k = Math.ceil(a); k <= b; k++) o.push([k, "10^" + k]); return o; } : null });
      ax.layout(C).draw(ctx);
      const bw = ax.W / (N + 0.4) * 0.36, base = ax.Y(ax.y0);
      let iv = 0, is = 0; vs.forEach((v, i) => { if (v > vs[iv]) iv = i; if (ss[i] > ss[is]) is = i; });
      for (let i = 0; i < N; i++) { const x = ax.X(i + 1);
        ctx.fillStyle = i === iv ? COL.c2 : rgba(COL.c2, 0.55); ctx.fillRect(x - bw - 1, ax.Y(tr(vs[i])), bw, base - ax.Y(tr(vs[i])));
        ctx.fillStyle = i === is ? COL.c1 : rgba(COL.c1, 0.45); ctx.fillRect(x + 1, ax.Y(tr(ss[i])), bw, base - ax.Y(tr(ss[i]))); }
      label(ctx, "■ thể tích V", ax.L + ax.W - 8, ax.T + 14, { color: COL.c2, size: 12.5, weight: 700, align: "right" });
      label(ctx, "■ diện tích mặt cầu S", ax.L + ax.W - 8, ax.T + 32, { color: COL.c1, size: 12.5, weight: 700, align: "right" });
      setHTML(stat, `V lớn nhất ở n = ${iv + 1} (${fmt(vs[iv], 3)}) · S lớn nhất ở n = ${is + 1} (${fmt(ss[is], 3)})`);
    }
    register(C.cv.closest(".widget"), { step() { draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 6. đạo hàm cấp phân số ---------- */
  (() => {
    const C = makeCanvas($("frac-cv")), stat = $("w6-stat");
    let a = 0.5, m = 2;
    bindRange("w6-a", v => fmt(v), v => a = v); btnGroup("#w-frac [data-fm]", "fm", v => m = +v);
    const D = (al, x) => x <= 0 ? (m - al > 0 ? 0 : (m - al === 0 ? gamma(m + 1) : NaN)) : gamma(m + 1) * rgamma(m + 1 - al) * x ** (m - al);
    const ax = new Axes({ x0: 0, x1: 2, y0: 0, y1: 5, xlabel: "x" });
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h);
      ax.y1 = Math.max(...[0, 0.5, 1, 1.5, 2].map(al => D(al, 2))) * 1.12; ax.layout(C).draw(ctx);
      [0, 0.5, 1, 1.5, 2].forEach(al => { curve(ctx, ax, x => D(al, x), 0.0005, 2, { color: rgba(COL.muted, 0.45), lw: 1.2, n: 300 });
        if (al === 0 || al === 2) label(ctx, al ? "α = 2: f″" : "α = 0: f", ax.X(al ? 1.25 : 1.55), ax.Y(D(al, al ? 1.25 : 1.55)) + (al ? -8 : 16), { size: 11, align: "right" }); });
      curve(ctx, ax, x => D(a, x), 0.0005, 2, { color: COL.c4, lw: 2.8, n: 400 });
      const co = gamma(m + 1) * rgamma(m + 1 - a), pw = m - a;
      setHTML(stat, `D<sup>${fmt(a)}</sup> x${m > 1 ? "<sup>" + m + "</sup>" : ""} = ${fmt(co, 4)} · x<sup>${fmt(pw)}</sup>`);
    }
    register(C.cv.closest(".widget"), { step() { draw(); }, resize() { C.resize(); draw(); } });
  })();
});
