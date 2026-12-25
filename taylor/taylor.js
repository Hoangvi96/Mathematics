/* ==========================================================
   Khai triển Taylor — các mô phỏng
   1. xây từng bậc: mỗi bậc khớp thêm một đạo hàm
   2. phòng thí nghiệm Taylor: chọn hàm, bậc n, tâm a
   3. phần dư thật so với chặn Lagrange (thang log)
   4. 1/(1+x²) và đĩa hội tụ trong mặt phẳng phức
   5. e^(−1/x²): phẳng hơn mọi đa thức tại 0
   6. máy tính tính sin x, eˣ thế nào: giảm khoảng + vài số hạng
   7. con lắc: chu kỳ thật so với các xấp xỉ Taylor
   ========================================================== */
const TY = (() => {
  const PI = Math.PI;
  const facts = [1]; for (let k = 1; k <= 170; k++) facts[k] = facts[k - 1] * k;
  // hệ số Taylor c_k = f^(k)(a)/k!, k = 0..N
  const FN = {
    sin: { f: Math.sin, co: (a, N) => Array.from({ length: N + 1 }, (_, k) => Math.sin(a + k * PI / 2) / facts[k]), R: () => Infinity },
    cos: { f: Math.cos, co: (a, N) => Array.from({ length: N + 1 }, (_, k) => Math.cos(a + k * PI / 2) / facts[k]), R: () => Infinity },
    exp: { f: Math.exp, co: (a, N) => Array.from({ length: N + 1 }, (_, k) => Math.exp(a) / facts[k]), R: () => Infinity },
    ln: { f: x => x > -1 ? Math.log1p(x) : NaN, amin: -0.9,
      co: (a, N) => Array.from({ length: N + 1 }, (_, k) => k === 0 ? Math.log1p(a) : (k % 2 ? 1 : -1) / (k * (1 + a) ** k)), R: a => 1 + a },
    inv: { f: x => 1 / (1 + x * x), R: a => Math.hypot(1, a),
      co: (a, N) => { const q0 = 1 + a * a, q1 = 2 * a, c = [1 / q0]; if (N >= 1) c[1] = -q1 * c[0] / q0; for (let k = 2; k <= N; k++) c[k] = -(q1 * c[k - 1] + c[k - 2]) / q0; return c; } },
    flat: { f: x => x === 0 ? 0 : Math.exp(-1 / (x * x)), R: a => Math.abs(a),
      co: (a, N) => {
        if (Math.abs(a) < 1e-9) return new Array(N + 1).fill(0);
        // u(t) = −1/(a+t)², g = e^u thoả g' = u'g
        const u = [], g = []; for (let k = 0; k <= N; k++) u[k] = -((k % 2 ? -1 : 1) * (k + 1)) / a ** (k + 2);
        g[0] = Math.exp(u[0]); for (let k = 1; k <= N; k++) { let s = 0; for (let j = 1; j <= k; j++) s += j * u[j] * g[k - j]; g[k] = s / k; }
        return g;
      } },
  };
  const pev = (c, n, a, x) => { let s = 0; const t = x - a; for (let k = n; k >= 0; k--) s = s * t + c[k]; return s; };
  const agm = (a, b) => { for (let i = 0; i < 30 && Math.abs(a - b) > 1e-15 * a; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return a; };
  const periodRatio = th => 1 / agm(1, Math.cos(th / 2));
  return { FN, pev, facts, agm, periodRatio };
})();

document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\R": "\\mathbb{R}",
    "\\dd": "\\,\\mathrm{d}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange, Axes, piTicks } = FX;
  const { FN, pev, facts } = TY;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 2) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const SUP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };
  const sup = n => String(n).split("").map(ch => SUP[ch] || ch).join("");
  // số khoa học kiểu Việt: 1,4·10⁻¹¹
  function sci(x, d = 1) {
    if (x === 0) return "0"; if (!isFinite(x)) return "∞";
    const s = x < 0 ? "−" : ""; x = Math.abs(x);
    let e = Math.floor(Math.log10(x));
    if (e >= -2 && e < 4) return s + vn(x, clamp(2 - e, 0, 4));
    let m = x / 10 ** e; if (+m.toFixed(d) >= 10) { m /= 10; e++; }
    return s + vn(m, d) + "·10" + sup(e);
  }
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.draw(C.ctx, C.w, C.h, 0); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h, dt); } });
    fit(); C.resize(); return C;
  }
  // vẽ đồ thị, ngắt nét ở chỗ không xác định, kẹp giá trị quá lớn
  function curve(ctx, ax, f, { color = COL.ink, lw = 2, dash = null, alpha = 1, x0 = ax.x0, x1 = ax.x1 } = {}) {
    const n = Math.max(240, ax.W | 0), span = ax.y1 - ax.y0, lo = ax.y0 - 3 * span, hi = ax.y1 + 3 * span;
    ax.clip(ctx); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.lineJoin = "round";
    ctx.beginPath(); let pen = false;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = f(x);
      if (!isFinite(y)) { pen = false; continue; }
      const px = ax.X(x), py = ax.Y(clamp(y, lo, hi));
      pen ? ctx.lineTo(px, py) : ctx.moveTo(px, py); pen = true;
    }
    ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.restore();
  }
  const dot = (ctx, x, y, r, col, fill = true) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = col; ctx.fill(); } else { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); } };
  const piX = (a, b) => piTicks(a, b, PI);
  const tk = n => (a, b) => FX.autoTicks(a, b, n).map(v => [v, String(v).replace(".", ",").replace("-", "−")]);
  const fname = { sin: "sin x", cos: "cos x", exp: "eˣ", ln: "ln(1+x)", inv: "1/(1+x²)", flat: "e^(−1/x²)" };

  /* ---------- 1. xây từng bậc ---------- */
  (() => {
    let fk = "sin", a = 0.5, n = 1, zoom = false, anim = 1;
    const VIEW = { sin: [-4, 5, -2, 2], exp: [-3, 3, -1, 6], ln: [-1.2, 3, -2.5, 1.8] };
    const pal = () => [COL.c2, COL.c3, COL.c4, COL.red, COL.c5, COL.gold, COL.c1];
    btnGroup("#w-build [data-f]", "f", v => { fk = v; a = clamp(a, -0.6, 3); });
    bindRange("w1-a", v => vn(v, 2), v => { a = v; });
    $("w1-plus").addEventListener("click", () => { n = (n + 1) % 7; anim = 0; });
    $("w1-minus").addEventListener("click", () => { n = Math.max(0, n - 1); anim = 1; });
    $("w1-zoom").addEventListener("click", e => { zoom = !zoom; e.target.classList.toggle("on", zoom); });
    canvas("build-cv", [400, 400], {
      step(dt) { anim = Math.min(1, anim + dt * 2.2); },
      draw(ctx, w, h) {
        const F = FN[fk], aa = fk === "ln" ? Math.max(a, -0.6) : a, c = F.co(aa, 6), fa = F.f(aa);
        let [x0, x1, y0, y1] = VIEW[fk];
        if (zoom) { const s = 0.25; const hx = (x1 - x0) * s / 2, hy = (y1 - y0) * s / 2; x0 = aa - hx; x1 = aa + hx; y0 = fa - hy; y1 = fa + hy; }
        const chipH = 58, ax = new Axes({ x0, x1, y0, y1, pad: [10, 10, 24, 34], rect: C => ({ x: 0, y: 0, w: C.w, h: C.h - chipH }), xticks: fk === "sin" && !zoom ? piX : tk(w < 520 ? 5 : 8), yticks: tk(4) });
        ax.layout({ w, h }); ax.draw(ctx);
        const P = pal();
        for (let k = 0; k < n; k++) curve(ctx, ax, x => pev(c, k, aa, x), { color: P[k], lw: 1.4, alpha: 0.35 });
        curve(ctx, ax, F.f, { color: COL.c1, lw: 2.6 });
        // đa thức hiện tại hiện dần từ bậc trước sang
        const e = anim * anim * (3 - 2 * anim);
        curve(ctx, ax, x => (n ? pev(c, n - 1, aa, x) : 0) * (1 - e) + pev(c, n, aa, x) * e, { color: P[n], lw: 2.6 });
        dot(ctx, ax.X(aa), ax.Y(fa), 5, COL.ink);
        label(ctx, fname[fk], ax.L + 8, ax.T + 14, { color: COL.c1, size: 13, weight: 700 });
        label(ctx, "P" + "₀₁₂₃₄₅₆"[n] + "(x)", ax.L + 8, ax.T + 32, { color: P[n], size: 13, weight: 700 });
        // hàng chip: đạo hàm nào đã khớp
        const nar = w < 520, names = nar ? ["f", "f′", "f″", "f‴", "f⁽⁴⁾", "f⁽⁵⁾", "f⁽⁶⁾"] : ["giá trị", "độ dốc", "độ cong", "đạo hàm 3", "đạo hàm 4", "đạo hàm 5", "đạo hàm 6"];
        const gap = 5, cw = (w - 16 - gap * 6) / 7, cy = h - chipH + 8;
        for (let k = 0; k <= 6; k++) {
          const x = 8 + k * (cw + gap), on = k <= n;
          ctx.fillStyle = on ? rgba(P[k], 0.2) : COL.grid; ctx.strokeStyle = on ? P[k] : COL.faint; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.roundRect(x, cy, cw, 42, 7); ctx.fill(); ctx.stroke();
          label(ctx, names[k], x + cw / 2, cy + 16, { size: nar ? 11 : 11.5, align: "center", weight: 700, color: on ? P[k] : COL.muted });
          label(ctx, on ? "✓ " + vn(c[k] * facts[k], nar ? 1 : 2) : "chưa", x + cw / 2, cy + 33, { size: nar ? 10.5 : 11, align: "center", color: on ? COL.ink : COL.muted });
        }
        setHTML($("w1-stat"), `bậc ${n} · khớp ${n + 1} đạo hàm đầu tại a = ${vn(aa, 2)}`);
      },
    });
  })();

  /* ---------- 2. phòng thí nghiệm Taylor ---------- */
  (() => {
    let fk = "sin", n = 5, a = 0, eps = 0.01;
    const VIEW = { sin: [-7, 7, -2.2, 2.2], cos: [-7, 7, -2.2, 2.2], exp: [-4, 4, -1.5, 8], ln: [-1.5, 4, -3, 2.2], inv: [-4, 4, -0.8, 1.6], flat: [-3, 3, -0.5, 1.4] };
    btnGroup("#w-lab [data-f]", "f", v => { fk = v; });
    btnGroup("#w-lab [data-e]", "e", v => { eps = +v; });
    bindRange("w2-n", v => String(v), v => { n = v; });
    bindRange("w2-a", v => vn(v, 2), v => { a = v; });
    canvas("lab-cv", [380, 420], {
      draw(ctx, w, h) {
        const F = FN[fk], aa = F.amin !== undefined ? Math.max(a, F.amin) : a, c = F.co(aa, n), R = F.R(aa);
        const [x0, x1, y0, y1] = VIEW[fk];
        const ax = new Axes({ x0, x1, y0, y1, pad: [12, 10, 30, 38], xticks: fk === "sin" || fk === "cos" ? piX : tk(w < 520 ? 5 : 8), yticks: tk(4) }).layout({ w, h });
        // vùng sai số < ε quanh a
        const N = Math.max(300, ax.W | 0), dx = (x1 - x0) / N, err = x => Math.abs(F.f(x) - pev(c, n, aa, x));
        let lo = aa, hi = aa;
        if (err(aa) < eps) { while (lo - dx > x0 - 50 && err(lo - dx) < eps) lo -= dx; while (hi + dx < x1 + 50 && err(hi + dx) < eps) hi += dx; }
        ax.clip(ctx); ctx.fillStyle = rgba(COL.c3, 0.14); ctx.fillRect(ax.X(lo), ax.T, ax.X(hi) - ax.X(lo), ax.H); ctx.restore();
        ax.draw(ctx);
        // bán kính hội tụ
        if (isFinite(R)) {
          ctx.save(); ctx.strokeStyle = COL.red; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
          for (const xr of [aa - R, aa + R]) if (xr > x0 && xr < x1) { const px = ax.X(xr); ctx.beginPath(); ctx.moveTo(px, ax.T); ctx.lineTo(px, ax.T + ax.H); ctx.stroke(); }
          ctx.setLineDash([]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ax.X(Math.max(x0, aa - R)), ax.T + ax.H - 1); ctx.lineTo(ax.X(Math.min(x1, aa + R)), ax.T + ax.H - 1); ctx.stroke(); ctx.restore();
        }
        curve(ctx, ax, F.f, { color: COL.c1, lw: 2.6 });
        curve(ctx, ax, x => pev(c, n, aa, x), { color: COL.c2, lw: 2.2 });
        dot(ctx, ax.X(aa), ax.Y(F.f(aa)), 5, COL.ink);
        label(ctx, fname[fk], ax.L + 8, ax.T + 14, { color: COL.c1, size: 13, weight: 700 });
        label(ctx, "Pₙ, n = " + n, ax.L + 8, ax.T + 31, { color: COL.c2, size: 13, weight: 700 });
        label(ctx, isFinite(R) ? "R = " + vn(R, 2) : "R = ∞", ax.L + ax.W - 6, ax.T + 14, { color: isFinite(R) ? COL.red : COL.muted, size: 12.5, weight: 700, align: "right" });
        const ok = err(aa) < eps, fx = v => vn(v, 2);
        setHTML($("w2-stat"), (ok ? `sai số &lt; ${String(eps).replace(".", ",")} trên [${fx(lo)}; ${fx(hi)}]` : "sai số lớn ngay tại a") + ` · ${isFinite(R) ? "hội tụ trên (" + fx(aa - R) + "; " + fx(aa + R) + ")" : "hội tụ trên cả ℝ"}`);
      },
    });
  })();

  /* ---------- 3. phần dư và chặn Lagrange ---------- */
  (() => {
    let fk = "exp", n = 4, xp = 2;
    btnGroup("#w-rem [data-f]", "f", v => { fk = v; });
    bindRange("w3-n", v => String(v), v => { n = v; });
    bindRange("w3-x", v => vn(v, 2), v => { xp = v; });
    const coef = (k) => fk === "exp" ? 1 / facts[k] : Math.sin(k * PI / 2) / facts[k];
    // phần dư thật = đuôi chuỗi, cộng trực tiếp cho chính xác
    function tail(x) {
      let t = 1; for (let k = 1; k <= n + 1; k++) t *= x / k; let s = 0;
      for (let k = n + 1; k < n + 140; k++) { const ck = fk === "exp" ? 1 : Math.round(Math.sin(k * PI / 2)); s += ck * t; t *= x / (k + 1); }
      return s;
    }
    const bound = x => (fk === "exp" ? Math.exp(Math.max(0, x)) : 1) * Math.abs(x) ** (n + 1) / facts[n + 1];
    const YT = [[-15, "10⁻¹⁵"], [-10, "10⁻¹⁰"], [-5, "10⁻⁵"], [0, "1"]];
    canvas("rem-cv", [340, 380], {
      draw(ctx, w, h) {
        const ax = new Axes({ x0: -6, x1: 6, y0: -16.5, y1: 3, yticks: YT, pad: [12, 10, 26, 46] }).layout({ w, h });
        ax.draw(ctx);
        const lg = v => v > 0 ? Math.log10(v) : -40;
        ax.clip(ctx); ctx.fillStyle = rgba(COL.c4, 0.07); ctx.fillRect(ax.L, ax.Y(-13.5), ax.W, ax.Y(-16.5) - ax.Y(-13.5)); ctx.restore();
        curve(ctx, ax, x => lg(bound(x)), { color: COL.c2, lw: 2.2, dash: [6, 4] });
        curve(ctx, ax, x => lg(Math.abs(tail(x))), { color: COL.c1, lw: 2.4 });
        ax.clip(ctx); ctx.strokeStyle = COL.ink; ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(ax.X(xp), ax.T); ctx.lineTo(ax.X(xp), ax.T + ax.H); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
        const Rv = tail(xp), B = bound(xp);
        if (Math.abs(Rv) > 0) dot(ctx, ax.X(xp), ax.Y(clamp(lg(Math.abs(Rv)), -16.5, 3)), 4.5, COL.c1);
        const nar = w < 520;
        label(ctx, nar ? "|Rₙ(x)|" : "|Rₙ(x)| thật", ax.L + 8, ax.Y(-11.2), { color: COL.c1, size: 12.5, weight: 700 });
        label(ctx, nar ? "chặn Lagrange" : "chặn Lagrange " + (fk === "exp" ? "e^max(0,x)·|x|ⁿ⁺¹/(n+1)!" : "|x|ⁿ⁺¹/(n+1)!"), ax.L + 8, ax.Y(-11.2) + 17, { color: COL.c2, size: 12.5, weight: 700 });
        label(ctx, "dưới đây: giới hạn của số thực máy tính", ax.L + ax.W - 6, ax.Y(-16.5) - 5, { size: 10.5, align: "right" });
        let extra = "";
        if (fk === "exp" && Math.abs(xp) > 0.05 && Math.abs(Rv) > 1e-12 * Math.max(1, Math.exp(xp))) {
          const q = Rv * facts[n + 1] / xp ** (n + 1), xi = Math.log(q);
          if (q > 0) extra = ` · ξ = ${vn(xi, 3)}, tức ξ/x = ${vn(xi / xp, 3)}`;
        }
        setHTML($("w3-stat"), `x = ${vn(xp, 2)}: |Rₙ| = ${sci(Math.abs(Rv))} ≤ ${sci(B)}${extra}`);
      },
    });
  })();

  /* ---------- 4. 1/(1+x²) và mặt phẳng phức ---------- */
  (() => {
    let n = 10, a = 0;
    bindRange("w4-n", v => String(v), v => { n = v; });
    bindRange("w4-a", v => vn(v, 2), v => { a = v; });
    canvas("cplx-cv", [560, 380], {
      draw(ctx, w, h) {
        const F = FN.inv, c = F.co(a, n), R = F.R(a), nar = w < 620;
        const r1 = nar ? { x: 0, y: 0, w, h: h * 0.5 } : { x: 0, y: 0, w: w * 0.55, h };
        const r2 = nar ? { x: 0, y: h * 0.5, w, h: h * 0.5 } : { x: w * 0.55, y: 0, w: w * 0.45, h };
        // trên trục thực
        const ax = new Axes({ x0: -3, x1: 3, y0: -0.6, y1: 1.5, pad: [12, 10, 24, 38], rect: () => r1, yticks: tk(4), xticks: tk(6) }).layout({ w, h });
        ax.clip(ctx); ctx.fillStyle = rgba(COL.c3, 0.12); ctx.fillRect(ax.X(a - R), ax.T, ax.X(a + R) - ax.X(a - R), ax.H); ctx.restore();
        ax.draw(ctx);
        curve(ctx, ax, F.f, { color: COL.c1, lw: 2.6 });
        curve(ctx, ax, x => pev(c, n, a, x), { color: COL.c2, lw: 2 });
        dot(ctx, ax.X(a), ax.Y(F.f(a)), 4.5, COL.ink);
        label(ctx, "trục thực: 1/(1+x²) và Pₙ", ax.L + 8, ax.T + 13, { size: 12, weight: 700, color: COL.ink });
        // mặt phẳng phức
        const pad = 22, W2 = r2.w - 2 * pad, H2 = r2.h - 2 * pad - 8, sc = Math.min(W2 / 6.4, H2 / 4.4), cx = r2.x + r2.w / 2, cy = r2.y + pad + 8 + H2 / 2;
        const X = u => cx + u * sc, Y = v => cy - v * sc;
        ctx.save(); ctx.beginPath(); ctx.rect(r2.x + 4, r2.y + 4, r2.w - 8, r2.h - 8); ctx.clip();
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1;
        for (let u = -3; u <= 3; u++) { ctx.beginPath(); ctx.moveTo(X(u), Y(-2.2)); ctx.lineTo(X(u), Y(2.2)); ctx.stroke(); }
        for (let v = -2; v <= 2; v++) { ctx.beginPath(); ctx.moveTo(X(-3.2), Y(v)); ctx.lineTo(X(3.2), Y(v)); ctx.stroke(); }
        ctx.strokeStyle = COL.axis; ctx.beginPath(); ctx.moveTo(X(-3.2), Y(0)); ctx.lineTo(X(3.2), Y(0)); ctx.moveTo(X(0), Y(-2.2)); ctx.lineTo(X(0), Y(2.2)); ctx.stroke();
        ctx.fillStyle = rgba(COL.c3, 0.16); ctx.strokeStyle = COL.c3; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(X(a), Y(0), R * sc, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = COL.c3; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X(a - R), Y(0)); ctx.lineTo(X(a + R), Y(0)); ctx.stroke();
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(a), Y(0)); ctx.lineTo(X(0), Y(1)); ctx.stroke(); ctx.setLineDash([]);
        for (const s of [1, -1]) { const px = X(0), py = Y(s), r = 6; ctx.strokeStyle = COL.red; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(px - r, py - r); ctx.lineTo(px + r, py + r); ctx.moveTo(px + r, py - r); ctx.lineTo(px - r, py + r); ctx.stroke();
          label(ctx, s > 0 ? "i" : "−i", px + 9, py + 4, { color: COL.red, size: 13, weight: 700, italic: true }); }
        dot(ctx, X(a), Y(0), 4.5, COL.ink);
        ctx.restore();
        label(ctx, "mặt phẳng phức: cực ±i, đĩa hội tụ", r2.x + r2.w / 2, r2.y + 16, { size: 12, weight: 700, color: COL.ink, align: "center" });
        label(ctx, "Re", X(3.2) - 4, Y(0) - 6, { size: 11, align: "right", italic: true });
        label(ctx, "Im", X(0) + 6, Y(2.2) + 10, { size: 11, italic: true });
        setHTML($("w4-stat"), `a = ${vn(a, 2)} · R = √(1 + a²) = ${vn(R, 3)} · hội tụ trên (${vn(a - R, 2)}; ${vn(a + R, 2)})`);
      },
    });
  })();

  /* ---------- 5. e^(−1/x²) phẳng hơn mọi đa thức ---------- */
  (() => {
    let s = 0, n = 6;
    const Lof = s => 2 * Math.pow(0.04, s);
    bindRange("w5-z", v => "L = " + vn(Lof(v), 3), v => { s = v; });
    bindRange("w5-n", v => String(v), v => { n = v; });
    const f = FN.flat.f;
    canvas("flat-cv", [340, 360], {
      draw(ctx, w, h) {
        const L = Lof(s), top = Math.max(f(L), L ** n) * 1.15;
        const ax = new Axes({ x0: -L, x1: L, y0: -top * 0.08, y1: top, pad: [12, 10, 26, 64], xticks: [[-L, sci(-L, 2)], [0, "0"], [L, sci(L, 2)]], yticks: [[0, "0"], [top / 1.15, sci(top / 1.15)]] }).layout({ w, h });
        ax.draw(ctx);
        curve(ctx, ax, x => Math.abs(x) ** n, { color: COL.c2, lw: 2, dash: [6, 4] });
        curve(ctx, ax, () => 0, { color: COL.red, lw: 2.2 });
        curve(ctx, ax, f, { color: COL.c1, lw: 2.8 });
        label(ctx, "e^(−1/x²)", ax.L + 8, ax.T + 14, { color: COL.c1, size: 13, weight: 700 });
        label(ctx, "|x|" + sup(n), ax.L + 8, ax.T + 31, { color: COL.c2, size: 13, weight: 700 });
        label(ctx, "chuỗi Taylor tại 0: ≡ 0", ax.L + 8, ax.T + 48, { color: COL.red, size: 12.5, weight: 700 });
        setHTML($("w5-stat"), `tại x = ${vn(L, 3)}: f = ${sci(f(L))}, xⁿ = ${sci(L ** n)}, f/xⁿ = ${sci(f(L) / L ** n)}`);
      },
    });
  })();

  /* ---------- 6. máy tính tính sin x, eˣ ---------- */
  (() => {
    let fk = "sin", x = 10, M = 25;
    btnGroup("#w-calc [data-f]", "f", v => { fk = v; });
    bindRange("w6-x", v => vn(v, 2), v => { x = v; });
    const sinS = (r, m) => { let s = 0, t = r; for (let j = 0; j < m; j++) { s += t; t *= -r * r / ((2 * j + 2) * (2 * j + 3)); } return s; };
    const cosS = (r, m) => { let s = 0, t = 1; for (let j = 0; j < m; j++) { s += t; t *= -r * r / ((2 * j + 1) * (2 * j + 2)); } return s; };
    const expS = (r, m) => { let s = 0, t = 1; for (let j = 0; j < m; j++) { s += t; t *= r / (j + 1); } return s; };
    function reduce() {
      if (fk === "sin") { const k = Math.round(x / (PI / 2)), r = x - k * PI / 2, q = ((k % 4) + 4) % 4;
        const g = m => q === 0 ? sinS(r, m) : q === 1 ? cosS(r, m) : q === 2 ? -sinS(r, m) : -cosS(r, m);
        return { k, r, q, g, txt: `x = ${k}·π/2 + r, r = ${vn(r, 4)} → sin x = ${["sin r", "cos r", "−sin r", "−cos r"][q]}` }; }
      const k = Math.round(x / Math.LN2), r = x - k * Math.LN2;
      return { k, r, g: m => 2 ** k * expS(r, m), txt: `x = ${k}·ln 2 + r, r = ${vn(r, 4)} → eˣ = 2${sup(k)}·eʳ` };
    }
    canvas("calc-cv", [380, 380], {
      draw(ctx, w, h) {
        const truth = fk === "sin" ? Math.sin(x) : Math.exp(x), red = reduce();
        const errOf = v => { const e = Math.abs(v - truth) / (fk === "exp" ? truth : 1); return e > 0 ? Math.log10(e) : -17; };
        const naive = m => fk === "sin" ? sinS(x, m) : expS(x, m);
        const ax = new Axes({ x0: 0.5, x1: M + 0.5, y0: -17, y1: 8, pad: [34, 10, 30, 46], xticks: [1, 5, 10, 15, 20, 25].map(v => [v, String(v)]),
          yticks: [[-15, "10⁻¹⁵"], [-10, "10⁻¹⁰"], [-5, "10⁻⁵"], [0, "1"], [5, "10⁵"]] }).layout({ w, h });
        ax.draw(ctx);
        ax.clip(ctx); ctx.strokeStyle = COL.c3; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(ax.L, ax.Y(-10)); ctx.lineTo(ax.L + ax.W, ax.Y(-10)); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
        const bw = Math.max(2, ax.W / M * 0.36);
        let needN = 0, needR = 0;
        for (let m = 1; m <= M; m++) {
          const e1 = clamp(errOf(naive(m)), -17, 8), e2 = clamp(errOf(red.g(m)), -17, 8);
          if (!needN && e1 < -10) needN = m; if (!needR && e2 < -10) needR = m;
          const px = ax.X(m);
          ctx.fillStyle = rgba(COL.c2, 0.75); ctx.fillRect(px - bw - 1, ax.Y(e1), bw, ax.Y(-17) - ax.Y(e1));
          ctx.fillStyle = rgba(COL.c1, 0.85); ctx.fillRect(px + 1, ax.Y(e2), bw, ax.Y(-17) - ax.Y(e2));
        }
        const nar = w < 520;
        label(ctx, red.txt, 8, 15, { size: nar ? 11 : 12.5, weight: 600, color: COL.ink });
        label(ctx, "■ cộng thẳng chuỗi tại x", ax.L + 8, ax.T + 14, { size: 11.5, color: COL.c2, weight: 700 });
        label(ctx, "■ sau khi giảm khoảng", ax.L + 8, ax.T + 30, { size: 11.5, color: COL.c1, weight: 700 });
        label(ctx, "10⁻¹⁰", ax.L + ax.W - 4, ax.Y(-10) - 4, { size: 11, color: COL.c3, align: "right", weight: 700 });
        label(ctx, "số số hạng", ax.L + ax.W, ax.T + ax.H + 26, { size: 11, align: "right", italic: true });
        setHTML($("w6-stat"), `${fk === "sin" ? "sin" : "exp"}(${vn(x, 2)}) · cần ${needR || "> 25"} số hạng sau giảm khoảng, cộng thẳng: ${needN || "> 25"}`);
      },
    });
  })();

  /* ---------- 7. con lắc ---------- */
  (() => {
    let th0 = 1, t = 0, s = { th: 1, om: 0 }, w0 = PI;   // T₀ = 2 s
    bindRange("w7-t", v => vn(v, 2) + " rad", v => { th0 = v; t = 0; s = { th: v, om: 0 }; });
    $("w7-re").addEventListener("click", () => { t = 0; s = { th: th0, om: 0 }; });
    const acc = th => -w0 * w0 * Math.sin(th);
    function rk4(h) {
      const { th, om } = s;
      const k1 = [om, acc(th)], k2 = [om + h / 2 * k1[1], acc(th + h / 2 * k1[0])], k3 = [om + h / 2 * k2[1], acc(th + h / 2 * k2[0])], k4 = [om + h * k3[1], acc(th + h * k3[0])];
      s.th += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); s.om += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    }
    canvas("pend-cv", [500, 380], {
      step(dt) { const N = 20; for (let i = 0; i < N; i++) rk4(dt / N); t += dt; },
      draw(ctx, w, h) {
        const nar = w < 620;
        const r1 = nar ? { x: 0, y: 0, w, h: h * 0.46 } : { x: 0, y: 0, w: w * 0.42, h };
        const r2 = nar ? { x: 0, y: h * 0.46, w, h: h * 0.54 } : { x: w * 0.42, y: 0, w: w * 0.58, h };
        const cx = r1.x + r1.w / 2, cy = r1.y + r1.h / 2, Lp = Math.min(r1.w, r1.h) * 0.4;
        const lin = th0 * Math.cos(w0 * t);
        ctx.strokeStyle = COL.faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, Lp, 0, TAU); ctx.stroke();
        const bob = (th, col, dash) => { const bx = cx + Lp * Math.sin(th), by = cy + Lp * Math.cos(th);
          ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
          dot(ctx, bx, by, 9, col, !dash); };
        bob(lin, COL.c2, [5, 4]); bob(s.th, COL.c1);
        dot(ctx, cx, cy, 3.5, COL.ink);
        label(ctx, "thật", r1.x + 8, r1.y + 16, { color: COL.c1, size: 12.5, weight: 700 });
        label(ctx, "sin θ ≈ θ", r1.x + 8, r1.y + 33, { color: COL.c2, size: 12.5, weight: 700 });
        label(ctx, "t = " + vn(t, 1) + " s", r1.x + r1.w - 8, r1.y + 16, { size: 12, align: "right" });
        // T/T₀ theo biên độ
        const ax = new Axes({ x0: 0, x1: 3.1, y0: 0.95, y1: 2.0, pad: [14, 12, 28, 40], rect: () => r2, xticks: [[0, "0"], [PI / 4, "π/4"], [PI / 2, "π/2"], [3 * PI / 4, "3π/4"]], yticks: [1, 1.25, 1.5, 1.75, 2].map(v => [v, vn(v, 2)]) }).layout({ w, h });
        ax.draw(ctx);
        const T2 = x => 1 + x * x / 16, T4 = x => 1 + x * x / 16 + 11 * x ** 4 / 3072;
        curve(ctx, ax, () => 1, { color: COL.c2, lw: 1.8, dash: [6, 4] });
        curve(ctx, ax, T2, { color: COL.c4, lw: 1.8 });
        curve(ctx, ax, T4, { color: COL.c3, lw: 1.8 });
        curve(ctx, ax, TY.periodRatio, { color: COL.c1, lw: 2.6, x1: 3.09 });
        const Tr = TY.periodRatio(th0);
        dot(ctx, ax.X(th0), ax.Y(Math.min(2, Tr)), 5, COL.c1);
        const lx = ax.L + 8; let ly = ax.T + 13;
        for (const [txt, col] of [["T/T₀ thật", COL.c1], ["1 + θ₀²/16", COL.c4], ["+ 11θ₀⁴/3072", COL.c3], ["1 (sin θ ≈ θ)", COL.c2]]) { label(ctx, txt, lx, ly, { color: col, size: 11.5, weight: 700 }); ly += 15; }
        label(ctx, "biên độ θ₀ (rad)", ax.L + ax.W, ax.T + ax.H - 14, { size: 11, align: "right", italic: true });
        setHTML($("w7-stat"), `θ₀ = ${vn(th0, 2)} rad · T/T₀ = ${vn(Tr, 4)} · bậc 2: ${vn(T2(th0), 4)} · bậc 4: ${vn(T4(th0), 4)}`);
      },
    });
  })();
});
