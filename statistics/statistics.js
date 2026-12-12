/* ==========================================================
   Thống kê — các mô phỏng
   1. chia cho n hay n − 1        5. bình phương tối thiểu
   2. khoảng tin cậy              6. hợp lý cực đại
   3. Glivenko–Cantelli, DKW      7. bootstrap
   4. p-value
   Quy ước màu: n tím · θ xanh dương · θ̂ cam · dữ liệu xanh lá
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\cn": "\\htmlClass{sym sym-n}{n}",
    "\\cth": "\\htmlClass{sym sym-th}{\\theta}",
    "\\chat": "\\htmlClass{sym sym-hat}{\\hat\\theta}",
    "\\cx": "\\htmlClass{sym sym-x}{x}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 1) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const pct = (x, d = 1) => vn(100 * x, d) + "%";
  const seg = (ctx, x0, y0, x1, y1, col, lw = 1.5, dash) => { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); };
  const phi = x => Math.exp(-x * x / 2) / Math.sqrt(TAU);
  const erf = x => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x);
    return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
  const Phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
  const gauss = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * Math.random()); };
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.draw(C.ctx, C.w, C.h); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h); } });
    fit(); C.resize(); return C;
  }
  const axes = (L, R, T, B, x0, x1, y0, y1) => ({ X: x => L + (x - x0) / (x1 - x0) * (R - L), Y: y => B - (y - y0) / (y1 - y0) * (B - T),
    ix: X => x0 + (X - L) / (R - L) * (x1 - x0), iy: Y => y0 + (B - Y) / (B - T) * (y1 - y0), L, R, T, B });

  /* ---------- 1. chia cho n hay n − 1 ---------- */
  (() => {
    const TMAX = 3000;
    let n = 3, T, sA, sB, hist, tau;
    const reset = () => { T = 0; sA = 0; sB = 0; hist = []; tau = 0; };
    reset();
    canvas("bessel-cv", [300, 320], {
      step(dt) {
        tau += dt; const target = Math.min(TMAX, Math.round(TMAX * Math.min(1, tau / 8) ** 2));
        while (T < target) { const x = Array.from({ length: n }, gauss), m = x.reduce((a, b) => a + b) / n, ss = x.reduce((a, b) => a + (b - m) ** 2, 0);
          sA += ss / n; sB += ss / (n - 1); T++; if (T % 5 === 0 || T < 50) hist.push([T, sA / T, sB / T]); }
        if (tau > 11) reset();
      },
      draw(ctx, w, h) {
        const A = axes(44, w - 14, 14, h - 30, 0, TMAX, 0, 1.6);
        [0, 0.5, 1, 1.5].forEach(y => { seg(ctx, A.L, A.Y(y), A.R, A.Y(y), COL.grid, 1); label(ctx, vn(y, 1), A.L - 6, A.Y(y) + 4, { align: "right", size: 11 }); });
        for (let t = 0; t <= TMAX; t += 1000) label(ctx, String(t), A.X(t), A.B + 17, { align: "center", size: 11 });
        label(ctx, "số mẫu đã lấy", A.R, A.B + 17, { align: "right", size: 11, color: COL.muted });
        seg(ctx, A.L, A.Y(1), A.R, A.Y(1), COL.c3, 1.6, [6, 4]);
        seg(ctx, A.L, A.Y((n - 1) / n), A.R, A.Y((n - 1) / n), COL.c2, 1.6, [6, 4]);
        label(ctx, "σ² = 1", A.L + 8, A.Y(1) - 6, { size: 12, weight: 700, color: COL.c3 });
        label(ctx, `(n − 1)/n = ${vn((n - 1) / n, 3)}`, A.L + 8, A.Y((n - 1) / n) + 16, { size: 12, weight: 700, color: COL.c2 });
        [[1, COL.c2, "chia cho n"], [2, COL.c3, "chia cho n − 1"]].forEach(([j, col, t]) => {
          ctx.beginPath(); hist.forEach((r, i) => { const x = A.X(r[0]), y = A.Y(Math.min(1.6, r[j])); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
          ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
          if (hist.length) { const r = hist[hist.length - 1]; label(ctx, t, A.X(r[0]) - 4, A.Y(r[j]) + (j === 1 ? 18 : -8), { align: "right", size: 12, weight: 700, color: col }); } });
        setHTML($("w1-stat"), T ? `n = ${n} · ${T} mẫu · ÷n: ${vn(sA / T, 3)} · ÷(n−1): ${vn(sB / T, 3)}` : "");
      },
    });
    bindRange("w1-n", null, v => { n = v; reset(); });
    $("w1-re").addEventListener("click", reset);
  })();

  /* ---------- 2. khoảng tin cậy ---------- */
  (() => {
    const MU = 50, SD = 10, K = 100, Z = { 80: 1.2816, 95: 1.96, 99: 2.5758 };
    let n = 20, lvl = 95, list, tot, hit, acc;
    const reset = () => { list = []; tot = 0; hit = 0; acc = 0; };
    reset();
    const one = () => { const m = MU + SD / Math.sqrt(n) * gauss(), e = Z[lvl] * SD / Math.sqrt(n), ok = Math.abs(m - MU) <= e;
      list.push([m, e, ok]); if (list.length > K) list.shift(); tot++; if (ok) hit++; };
    for (let i = 0; i < K; i++) one();
    canvas("ci-cv", [360, 380], {
      step(dt) { acc += dt * 14; while (acc >= 1) { acc--; one(); } },
      draw(ctx, w, h) {
        const R = (3.2 + Z[lvl]) * SD / Math.sqrt(n), A = axes(14, w - 14, 10, h - 30, MU - R, MU + R, 0, K), rh = (A.B - A.T) / K;
        const st = R > 20 ? 10 : R > 8 ? 5 : R > 4 ? 2 : 1;
        for (let x = Math.ceil((MU - R) / st) * st; x <= MU + R; x += st) { seg(ctx, A.X(x), A.T, A.X(x), A.B, COL.grid, 1); label(ctx, String(x), A.X(x), A.B + 17, { align: "center", size: 11 }); }
        list.forEach(([m, e, ok], i) => { const y = A.T + (K - list.length + i + 0.5) * rh, col = ok ? COL.c4 : COL.red;
          seg(ctx, A.X(m - e), y, A.X(m + e), y, ok ? rgba(col, 0.7) : col, ok ? Math.max(1, rh * 0.55) : Math.max(1.6, rh * 0.7));
          ctx.beginPath(); ctx.arc(A.X(m), y, Math.max(1.3, rh * 0.4), 0, TAU); ctx.fillStyle = ok ? COL.c3 : COL.red; ctx.fill(); });
        seg(ctx, A.X(MU), A.T - 4, A.X(MU), A.B, COL.c1, 2.2);
        label(ctx, "μ = 50", A.X(MU) + 6, A.T + 10, { size: 12, weight: 700, color: COL.c1 });
        const miss = list.filter(r => !r[2]).length;
        setHTML($("w2-stat"), `${K - miss}/${K} khoảng gần nhất chứa μ · tổng cộng ${pct(hit / tot, 1)} trên ${tot} khoảng · độ rộng ±${vn(Z[lvl] * SD / Math.sqrt(n), 2)}`);
      },
    });
    bindRange("w2-n", null, v => { n = v; reset(); for (let i = 0; i < K; i++) one(); });
    btnGroup("#w-ci [data-lvl]", "lvl", v => { lvl = +v; reset(); for (let i = 0; i < K; i++) one(); });
  })();

  /* ---------- 3. Glivenko–Cantelli ---------- */
  (() => {
    const F = x => 0.6 * Phi((x + 1) / 0.6) + 0.4 * Phi((x - 1.5) / 0.8);
    const draw1 = () => Math.random() < 0.6 ? -1 + 0.6 * gauss() : 1.5 + 0.8 * gauss();
    let pool, n = 20;
    const fresh = () => { pool = Array.from({ length: 2600 }, draw1); };
    fresh();
    canvas("gc-cv", [320, 340], {
      draw(ctx, w, h) {
        const A = axes(36, w - 12, 12, h - 30, -3.5, 4.5, 0, 1), xs = pool.slice(0, n).sort((a, b) => a - b), eps = Math.sqrt(Math.log(40) / (2 * n));
        [0, 0.25, 0.5, 0.75, 1].forEach(y => { seg(ctx, A.L, A.Y(y), A.R, A.Y(y), COL.grid, 1); label(ctx, vn(y, 2), A.L - 5, A.Y(y) + 4, { align: "right", size: 11 }); });
        for (let x = -3; x <= 4; x++) label(ctx, String(x).replace("-", "−"), A.X(x), A.B + 17, { align: "center", size: 11 });
        // dải DKW quanh F_n
        const stepPts = [[-3.5, 0]]; xs.forEach((x, i) => { stepPts.push([x, i / n]); stepPts.push([x, (i + 1) / n]); }); stepPts.push([4.5, 1]);
        ctx.beginPath(); stepPts.forEach(([x, y], i) => i ? ctx.lineTo(A.X(x), A.Y(Math.min(1, y + eps))) : ctx.moveTo(A.X(x), A.Y(Math.min(1, y + eps))));
        for (let i = stepPts.length - 1; i >= 0; i--) ctx.lineTo(A.X(stepPts[i][0]), A.Y(Math.max(0, stepPts[i][1] - eps)));
        ctx.closePath(); ctx.fillStyle = rgba(COL.c1, 0.13); ctx.fill();
        // dữ liệu
        if (n <= 400) xs.forEach(x => seg(ctx, A.X(x), A.B, A.X(x), A.B - 6, COL.c3, 1.2));
        ctx.beginPath(); for (let i = 0; i <= 240; i++) { const x = -3.5 + 8 * i / 240; i ? ctx.lineTo(A.X(x), A.Y(F(x))) : ctx.moveTo(A.X(x), A.Y(F(x))); }
        ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.beginPath(); stepPts.forEach(([x, y], i) => i ? ctx.lineTo(A.X(x), A.Y(y)) : ctx.moveTo(A.X(x), A.Y(y))); ctx.strokeStyle = COL.c1; ctx.lineWidth = 1.8; ctx.stroke();
        let D = 0, at = [0, 0, 0]; xs.forEach((x, i) => { const f = F(x); for (const e of [i / n, (i + 1) / n]) if (Math.abs(e - f) > D) { D = Math.abs(e - f); at = [x, e, f]; } });
        seg(ctx, A.X(at[0]), A.Y(at[1]), A.X(at[0]), A.Y(at[2]), COL.red, 3);
        label(ctx, "F", A.X(3.1), A.Y(F(3.1)) + 18, { size: 14, weight: 700, color: COL.c2, italic: true });
        label(ctx, "Fₙ", A.X(-2.6), A.Y(0.3), { size: 14, weight: 700, color: COL.c1, italic: true });
        setHTML($("w3-stat"), `n = ${n} · sai lệch lớn nhất ${vn(D, 3)} · bề rộng dải DKW ±${vn(eps, 3)}`);
      },
    });
    bindRange("w3-n", x => String(Math.round(10 ** x)), v => n = Math.round(10 ** v));
    $("w3-re").addEventListener("click", fresh);
  })();

  /* ---------- 4. p-value ---------- */
  (() => {
    const E = 2000, NB = 20;
    let d = 0, n = 30, ps = [], acc = 0;
    const run = () => { ps = Array.from({ length: E }, () => { const z = d * Math.sqrt(n) + gauss(); return 2 * (1 - Phi(Math.abs(z))); }); };
    canvas("pv-cv", [300, 320], {
      step(dt) { acc += dt; if (acc > 1.2) { acc = 0; run(); } },
      draw(ctx, w, h) {
        if (!ps.length) run();
        const c = new Array(NB).fill(0); ps.forEach(p => c[Math.min(NB - 1, Math.floor(p * NB))]++);
        const ym = Math.max(160, ...c) * 1.1, A = axes(44, w - 12, 14, h - 30, 0, 1, 0, ym);
        const st = ym > 1200 ? 500 : ym > 400 ? 200 : 50;
        for (let y = 0; y <= ym; y += st) { seg(ctx, A.L, A.Y(y), A.R, A.Y(y), COL.grid, 1); label(ctx, String(y), A.L - 5, A.Y(y) + 4, { align: "right", size: 11 }); }
        for (let i = 0; i <= 10; i += 2) label(ctx, vn(i / 10, 1), A.X(i / 10), A.B + 17, { align: "center", size: 11 });
        c.forEach((v, i) => { ctx.fillStyle = i === 0 ? rgba(COL.red, 0.8) : rgba(COL.c1, 0.5); ctx.fillRect(A.X(i / NB) + 1, A.Y(v), A.X(1 / NB) - A.X(0) - 2, A.B - A.Y(v)); });
        seg(ctx, A.L, A.Y(E / NB), A.R, A.Y(E / NB), COL.c2, 1.6, [6, 4]);
        label(ctx, "nếu không có hiệu ứng", A.R - 4, A.Y(E / NB) - 6, { align: "right", size: 12, weight: 700, color: COL.c2 });
        label(ctx, "p < 0,05", A.X(0.055), A.Y(c[0]) - 6, { size: 12, weight: 700, color: COL.red });
        label(ctx, "p-value", A.R, A.B + 17, { align: "right", size: 11, color: COL.muted });
        const sig = ps.filter(p => p < 0.05).length / E, pow = 1 - Phi(1.96 - d * Math.sqrt(n)) + Phi(-1.96 - d * Math.sqrt(n));
        setHTML($("w4-stat"), `${pct(sig, 1)} thí nghiệm có p < 0,05 · ${d ? "lực kiểm định lý thuyết " + pct(pow, 1) : "đúng ra phải là 5%"}`);
      },
    });
    bindRange("w4-d", x => vn(x, 2), v => { d = v; run(); });
    bindRange("w4-n", null, v => { n = v; run(); });
  })();

  /* ---------- 5. bình phương tối thiểu ---------- */
  (() => {
    let pts, sq = true, drag = -1, A = null;
    const fresh = () => { const b = 0.4 + Math.random() * 0.5, a = 1 + Math.random() * 2;
      pts = Array.from({ length: 12 }, (_, i) => { const x = 0.6 + i * 0.8 + Math.random() * 0.5; return [x, Math.max(0.3, Math.min(9.7, a + b * x + 1.1 * gauss()))]; }); };
    fresh();
    const fit = () => { const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
      let sxy = 0, sxx = 0, syy = 0; pts.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; });
      const b = sxy / sxx, a = my - b * mx; return { a, b, r: sxy / Math.sqrt(sxx * syy), sse: pts.reduce((s, [x, y]) => s + (y - a - b * x) ** 2, 0) }; };
    const C = canvas("reg-cv", [340, 360], {
      draw(ctx, w, h) {
        const s = Math.min((w - 50) / 10, (h - 40) / 10), L = (w - 10 * s) / 2 + 10; A = axes(L, L + 10 * s, 10, 10 + 10 * s, 0, 10, 0, 10);
        for (let i = 0; i <= 10; i += 2) { seg(ctx, A.X(i), A.T, A.X(i), A.B, COL.grid, 1); seg(ctx, A.L, A.Y(i), A.R, A.Y(i), COL.grid, 1);
          label(ctx, String(i), A.X(i), A.B + 16, { align: "center", size: 11 }); label(ctx, String(i), A.L - 6, A.Y(i) + 4, { align: "right", size: 11 }); }
        const { a, b, r, sse } = fit();
        ctx.save(); ctx.beginPath(); ctx.rect(A.L, A.T, A.R - A.L, A.B - A.T); ctx.clip();
        if (sq) pts.forEach(([x, y]) => { const yh = a + b * x, e = y - yh, side = Math.abs(e) * s, dir = x > 7 ? -1 : 1;
          ctx.fillStyle = rgba(COL.c2, 0.13); ctx.strokeStyle = rgba(COL.c2, 0.5); ctx.lineWidth = 1;
          const x0 = dir > 0 ? A.X(x) : A.X(x) - side, y0 = Math.min(A.Y(y), A.Y(yh)); ctx.fillRect(x0, y0, side, side); ctx.strokeRect(x0, y0, side, side); });
        pts.forEach(([x, y]) => seg(ctx, A.X(x), A.Y(y), A.X(x), A.Y(a + b * x), rgba(COL.c2, 0.9), 1.2));
        seg(ctx, A.X(0), A.Y(a), A.X(10), A.Y(a + 10 * b), COL.c2, 2.6);
        ctx.restore();
        pts.forEach(([x, y], i) => { ctx.beginPath(); ctx.arc(A.X(x), A.Y(y), i === drag ? 8 : 6, 0, TAU); ctx.fillStyle = COL.c3; ctx.fill(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.2; ctx.stroke(); });
        setHTML($("w5-stat"), `y = ${vn(a, 2)} + ${vn(b, 2)}·x · tổng bình phương sai số ${vn(sse, 2)} · hệ số tương quan r = ${vn(r, 2)}`);
      },
    });
    const cv = C.cv; MML.grabTouch(cv);
    const pos = e => { const R = cv.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; };
    cv.addEventListener("pointerdown", e => { if (!A) return; const [mx, my] = pos(e); let best = 24, bi = -1;
      pts.forEach(([x, y], i) => { const d = Math.hypot(A.X(x) - mx, A.Y(y) - my); if (d < best) { best = d; bi = i; } });
      if (bi >= 0) { drag = bi; cv.setPointerCapture(e.pointerId); e.preventDefault(); } });
    cv.addEventListener("pointermove", e => { if (drag < 0) return; const [mx, my] = pos(e);
      pts[drag] = [Math.max(0.1, Math.min(9.9, A.ix(mx))), Math.max(0.1, Math.min(9.9, A.iy(my)))]; });
    const up = () => drag = -1; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.style.cursor = "grab";
    const bt = $("w5-sq"); bt.addEventListener("click", () => { sq = !sq; bt.classList.toggle("on", sq); bt.textContent = "Hình vuông sai số: " + (sq ? "bật" : "tắt"); });
    $("w5-re").addEventListener("click", fresh);
  })();

  /* ---------- 6. hợp lý cực đại ---------- */
  (() => {
    const NMAX = 1000;
    let th = 0.3, n, k, acc, hold;
    const reset = () => { n = 0; k = 0; acc = 0; hold = 0; };
    reset();
    canvas("mle-cv", [300, 320], {
      step(dt) {
        if (n >= NMAX) { hold += dt; if (hold > 2.5) reset(); return; }
        acc += dt * Math.max(4, n * 0.9); while (acc >= 1 && n < NMAX) { acc--; n++; if (Math.random() < th) k++; }
      },
      draw(ctx, w, h) {
        const A = axes(16, w - 16, 26, h - 30, 0, 1, 0, 1.08);
        seg(ctx, A.L, A.B, A.R, A.B, COL.axis, 1.2);
        for (let i = 0; i <= 10; i += 2) label(ctx, vn(i / 10, 1), A.X(i / 10), A.B + 17, { align: "center", size: 11 });
        label(ctx, "θ", A.R, A.B + 30, { align: "right", size: 12, color: COL.c1, weight: 700, italic: true });
        const hat = n ? k / n : 0.5, se = n ? Math.sqrt(Math.max(hat * (1 - hat), 1e-4) / n) : 0.5;
        if (n) { ctx.fillStyle = rgba(COL.c2, 0.16); ctx.fillRect(A.X(Math.max(0, hat - 1.96 * se)), A.T, A.X(Math.min(1, hat + 1.96 * se)) - A.X(Math.max(0, hat - 1.96 * se)), A.B - A.T); }
        const ll = t => (k ? k * Math.log(t) : 0) + (n - k ? (n - k) * Math.log(1 - t) : 0), M = ll(Math.min(0.9999, Math.max(1e-4, hat)));
        ctx.beginPath(); for (let i = 1; i < 400; i++) { const t = i / 400, y = A.Y(Math.exp(ll(t) - M)); i > 1 ? ctx.lineTo(A.X(t), y) : ctx.moveTo(A.X(t), y); }
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; ctx.stroke();
        seg(ctx, A.X(th), A.T - 10, A.X(th), A.B, COL.c1, 2);
        label(ctx, "θ thật", A.X(th) + (th > 0.8 ? -6 : 6), A.T - 2, { align: th > 0.8 ? "right" : "left", size: 12, weight: 700, color: COL.c1 });
        if (n) { seg(ctx, A.X(hat), A.T, A.X(hat), A.B, COL.c2, 2, [5, 4]); label(ctx, "θ̂", A.X(hat) + 6, A.T + 30, { size: 14, weight: 700, color: COL.c2 }); }
        setHTML($("w6-stat"), `${n} lần tung, ${k} ngửa · θ̂ = ${vn(hat, 3)} ± ${vn(1.96 * se, 3)}`);
      },
    });
    bindRange("w6-p", x => vn(x, 2), v => { th = v; reset(); });
    $("w6-re").addEventListener("click", reset);
  })();

  /* ---------- 7. bootstrap ---------- */
  (() => {
    const N = 25, BMAX = 4000, TRUE_MED = Math.exp(2.5);
    let data, meds, last, acc;
    const median = a => { const s = a.slice().sort((x, y) => x - y); return s[(s.length - 1) >> 1]; };
    const fresh = () => { data = Array.from({ length: N }, () => Math.exp(2.5 + 0.6 * gauss())).sort((a, b) => a - b); meds = []; last = []; acc = 0; };
    fresh();
    canvas("boot-cv", [320, 340], {
      step(dt) {
        if (meds.length >= BMAX) return;
        acc += dt * Math.min(400, 6 + meds.length * 0.8);
        while (acc >= 1 && meds.length < BMAX) { acc--; last = Array.from({ length: N }, () => Math.floor(Math.random() * N)); meds.push(median(last.map(i => data[i]))); }
      },
      draw(ctx, w, h) {
        const xmax = Math.max(45, data[N - 1] * 1.05), A = axes(16, w - 16, 0, h - 30, 0, xmax, 0, 1), y1 = 30, y2 = 72;
        seg(ctx, A.L, A.B, A.R, A.B, COL.axis, 1.2);
        for (let x = 0; x <= xmax; x += 10) label(ctx, String(x), A.X(x), A.B + 17, { align: "center", size: 11 });
        label(ctx, "triệu đồng / tháng", A.R, A.B - 8, { align: "right", size: 11, color: COL.muted });
        label(ctx, "mẫu gốc", A.L, y1 - 10, { size: 11, color: COL.muted });
        data.forEach(x => { ctx.beginPath(); ctx.arc(A.X(x), y1, 4, 0, TAU); ctx.fillStyle = rgba(COL.c3, 0.7); ctx.fill(); });
        label(ctx, "một mẫu lấy lại (có hoàn lại)", A.L, y2 - 8, { size: 11, color: COL.muted });
        const cnt = {}; last.forEach(i => { cnt[i] = (cnt[i] || 0) + 1; });
        Object.entries(cnt).forEach(([i, c]) => { for (let j = 0; j < c; j++) { ctx.beginPath(); ctx.arc(A.X(data[i]), y2 + 4 + j * 7, 3.2, 0, TAU); ctx.fillStyle = COL.c4; ctx.fill(); } });
        // biểu đồ trung vị bootstrap
        const top = y2 + 52, NB = 60, c = new Array(NB).fill(0); meds.forEach(m => c[Math.min(NB - 1, Math.floor(m / xmax * NB))]++);
        const mx = Math.max(1, ...c), sc = (A.B - top) / mx;
        c.forEach((v, i) => { ctx.fillStyle = rgba(COL.c4, 0.55); ctx.fillRect(A.X(i * xmax / NB) + 0.5, A.B - v * sc, A.X(xmax / NB) - A.X(0) - 1, v * sc); });
        const m0 = median(data);
        seg(ctx, A.X(TRUE_MED), top - 10, A.X(TRUE_MED), A.B, COL.c1, 2);
        label(ctx, "trung vị thật", A.X(TRUE_MED) + 6, top - 2, { size: 11, weight: 700, color: COL.c1 });
        let lo = 0, hi = 0;
        if (meds.length > 40) { const s = meds.slice().sort((a, b) => a - b); lo = s[Math.floor(0.025 * s.length)]; hi = s[Math.floor(0.975 * s.length)];
          for (const v of [lo, hi]) seg(ctx, A.X(v), top + 10, A.X(v), A.B, COL.c2, 2, [5, 4]); }
        setHTML($("w7-stat"), `${meds.length} lần lấy lại · trung vị mẫu ${vn(m0, 1)} · khoảng 95%: ${meds.length > 40 ? `[${vn(lo, 1)}; ${vn(hi, 1)}]` : "…"} · trung vị thật ${vn(TRUE_MED, 1)}`);
      },
    });
    $("w7-re").addEventListener("click", fresh);
  })();
});
