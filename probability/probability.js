/* ==========================================================
   Xác suất — các mô phỏng
   1. Bayes và 1000 người        5. giới hạn trung tâm
   2. Chebyshev                  6. nhị thức → Poisson
   3. luật số lớn                7. bước ngẫu nhiên, Pólya
   4. bảng Galton
   Quy ước màu: n tím · μ xanh dương · σ cam · X̄ₙ xanh lá
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\cn": "\\htmlClass{sym sym-n}{n}",
    "\\cmu": "\\htmlClass{sym sym-mu}{\\mu}",
    "\\csig": "\\htmlClass{sym sym-s}{\\sigma}",
    "\\cX": "\\htmlClass{sym sym-x}{\\bar X_n}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 1) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const pct = (x, d = 1) => vn(100 * x, d) + "%";
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const seg = (ctx, x0, y0, x1, y1, col, lw = 1.5, dash) => { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); };
  const phi = x => Math.exp(-x * x / 2) / Math.sqrt(TAU);
  const erf = x => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x);
    return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
  const Phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
  const gauss = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * Math.random()); };
  const lgam = (() => { const L = [0]; for (let i = 1; i <= 400; i++) L[i] = L[i - 1] + Math.log(i); return n => L[n]; })();
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.resize && opts.resize(); opts.draw(C.ctx, C.w, C.h); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h); } });
    fit(); C.resize(); return C;
  }
  // trục: vùng vẽ [L, R]×[T, B] trên màn hình, dữ liệu [x0,x1]×[y0,y1]
  const axes = (L, R, T, B, x0, x1, y0, y1) => ({ X: x => L + (x - x0) / (x1 - x0) * (R - L), Y: y => B - (y - y0) / (y1 - y0) * (B - T), L, R, T, B });

  /* ---------- 1. Bayes ---------- */
  (() => {
    let p = 1, se = 90, fp = 9;
    canvas("bayes-cv", [275, 360], {
      draw(ctx, w, h) {
        const nar = w < 560, cols = nar ? 40 : 50, rows = 1000 / cols, legH = nar ? 44 : 28;
        const cs = Math.min((w - 8) / cols, (h - legH - 10) / rows), x0 = (w - cs * cols) / 2, y0 = 4;
        const S = Math.round(10 * p), SP = Math.round(S * se / 100), H = 1000 - S, HP = Math.round(H * fp / 100);
        const kind = i => i < SP ? 0 : i < S ? 1 : i < S + HP ? 2 : 3;
        const fills = [rgba(COL.red, 0.85), rgba(COL.red, 0.25), rgba(COL.c2, 0.6), rgba(COL.faint, 0.45)];
        for (let i = 0; i < 1000; i++) { const k = kind(i), x = x0 + (i % cols) * cs, y = y0 + Math.floor(i / cols) * cs;
          ctx.fillStyle = fills[k]; ctx.fillRect(x + 1, y + 1, cs - 2, cs - 2);
          if (k === 0 || k === 2) { ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.3; ctx.strokeRect(x + 1, y + 1, cs - 2, cs - 2); } }
        const items = [[0, `bệnh, dương tính: ${SP}`], [1, `bệnh, âm tính: ${S - SP}`], [2, `khoẻ, dương tính: ${HP}`], [3, `khoẻ, âm tính: ${H - HP}`]];
        const yl = y0 + rows * cs + 18;
        items.forEach(([k, t], j) => { const col = nar ? j % 2 : j, row = nar ? j >> 1 : 0, cw = nar ? w / 2 : w / 4, x = 8 + col * cw, y = yl + row * 20;
          ctx.fillStyle = fills[k]; ctx.fillRect(x, y - 10, 12, 12); if (k === 0 || k === 2) { ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.3; ctx.strokeRect(x, y - 10, 12, 12); }
          label(ctx, t, x + 18, y, { size: 12, color: COL.ink }); });
        const exact = (p / 100 * se / 100) / (p / 100 * se / 100 + (1 - p / 100) * fp / 100);
        setHTML($("w1-stat"), `${SP + HP} người dương tính, chỉ ${SP} người bệnh thật: P(bệnh | +) ≈ ${pct(exact)}`);
      },
    });
    bindRange("w1-p", x => vn(x, 1) + "%", v => p = v);
    bindRange("w1-se", x => x + "%", v => se = v);
    bindRange("w1-fp", x => vn(x, 1) + "%", v => fp = v);
  })();

  /* ---------- 2. Chebyshev ---------- */
  (() => {
    let dist = "normal", k = 2;
    const r3 = Math.sqrt(3);
    const D = {
      normal: { pdf: phi, tail: k => 2 * (1 - Phi(k)), ymax: 0.45 },
      unif: { pdf: x => Math.abs(x) <= r3 ? 1 / (2 * r3) : 0, tail: k => Math.max(0, 1 - k / r3), ymax: 0.45 },
      exp: { pdf: x => x >= -1 ? Math.exp(-(x + 1)) : 0, tail: k => Math.exp(-(k + 1)) + (k < 1 ? 1 - Math.exp(-(1 - k)) : 0), ymax: 1.05 },
      three: { tail: k => 1 / (k * k), ymax: 1.05 },
    };
    canvas("cheb-cv", [320, 340], {
      draw(ctx, w, h) {
        const nar = w < 560, bw = nar ? 96 : 150, A = axes(20, w - bw - 20, 16, h - 34, -4.5, 4.5, 0, D[dist].ymax), d = D[dist];
        seg(ctx, A.L, A.B, A.R, A.B, COL.axis, 1.2);
        for (let i = -4; i <= 4; i++) { seg(ctx, A.X(i), A.B, A.X(i), A.B + 4, COL.axis, 1); if (nar && i % 2) continue; label(ctx, i ? (i > 0 ? i + "σ" : "−" + -i + "σ") : "μ", A.X(i), A.B + 17, { align: "center", size: 11, color: i ? COL.muted : COL.c1, weight: i ? 400 : 700 }); }
        if (dist === "three") {
          const pk = 1 / (2 * k * k), p0 = 1 - 1 / (k * k);
          [[-k, pk, true], [0, p0, false], [k, pk, true]].forEach(([x, m, tail]) => { if (m <= 0) return;
            ctx.fillStyle = tail ? rgba(COL.c2, 0.75) : rgba(COL.c1, 0.55); ctx.fillRect(A.X(x) - 5, A.Y(m), 10, A.B - A.Y(m));
            label(ctx, vn(m, 3), A.X(x), A.Y(m) - 6, { align: "center", size: 11, color: COL.ink }); });
        } else {
          const N = 360; ctx.beginPath(); ctx.moveTo(A.X(-4.5), A.B);
          for (let i = 0; i <= N; i++) { const x = -4.5 + 9 * i / N; ctx.lineTo(A.X(x), A.Y(Math.min(d.pdf(x), d.ymax))); }
          ctx.lineTo(A.X(4.5), A.B); ctx.closePath(); ctx.fillStyle = rgba(COL.c1, 0.15); ctx.fill();
          for (const s of [-1, 1]) { ctx.beginPath(); const a = s < 0 ? -4.5 : k, b = s < 0 ? -k : 4.5; ctx.moveTo(A.X(a), A.B);
            for (let i = 0; i <= 120; i++) { const x = a + (b - a) * i / 120; ctx.lineTo(A.X(x), A.Y(Math.min(d.pdf(x), d.ymax))); }
            ctx.lineTo(A.X(b), A.B); ctx.closePath(); ctx.fillStyle = rgba(COL.c2, 0.6); ctx.fill(); }
          ctx.beginPath(); for (let i = 0; i <= N; i++) { const x = -4.5 + 9 * i / N; const y = A.Y(Math.min(d.pdf(x), d.ymax)); i ? ctx.lineTo(A.X(x), y) : ctx.moveTo(A.X(x), y); }
          ctx.strokeStyle = COL.c1; ctx.lineWidth = 2; ctx.stroke();
        }
        for (const s of [-1, 1]) seg(ctx, A.X(s * k), A.T, A.X(s * k), A.B, COL.c2, 1.4, [5, 4]);
        // cột so sánh
        const tail = d.tail(k), bound = Math.min(1, 1 / (k * k)), bx = w - bw + 6, bT = 30, bB = h - 34, bh = bB - bT, cw = (bw - 26) / 2;
        seg(ctx, bx - 4, bB, w - 8, bB, COL.axis, 1.2);
        [[tail, COL.c2, "thật"], [bound, COL.ink, "1/k²"]].forEach(([v, col, t], j) => { const x = bx + j * (cw + 8);
          ctx.fillStyle = rgba(col, j ? 0.25 : 0.7); ctx.fillRect(x, bB - v * bh, cw, v * bh); ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.strokeRect(x, bB - v * bh, cw, v * bh);
          label(ctx, pct(v, v < 0.1 ? 2 : 1), x + cw / 2, bB - v * bh - 6, { align: "center", size: 11, weight: 700, color: col });
          label(ctx, t, x + cw / 2, bB + 17, { align: "center", size: 12, color: COL.ink, weight: 600 }); });
        setHTML($("w2-stat"), `P(|X − μ| ≥ ${vn(k, 2)}σ) = ${pct(tail, 2)} ≤ 1/k² = ${pct(bound, 1)}`);
      },
    });
    btnGroup("#w-cheb [data-dist]", "dist", v => dist = v);
    bindRange("w2-k", x => vn(x, 2), v => k = v);
  })();

  /* ---------- 3. luật số lớn ---------- */
  (() => {
    const K = 8, NMAX = 1e5, RUN = 8, HOLD = 3;
    const SRC = {
      coin: { draw: () => Math.random() < 0.5 ? 1 : 0, mu: 0.5, sd: 0.5, y: [0, 1], name: "đồng xu" },
      die: { draw: () => 1 + Math.floor(6 * Math.random()), mu: 3.5, sd: Math.sqrt(35 / 12), y: [1, 6], name: "xúc xắc" },
      cauchy: { draw: () => Math.tan(PI * (Math.random() - 0.5)), mu: 0, sd: null, y: [-5, 5], name: "Cauchy" },
    };
    let src = "coin", n, sums, paths, tau;
    const reset = () => { n = 0; tau = 0; sums = new Float64Array(K); paths = Array.from({ length: K }, () => []); };
    reset();
    canvas("lln-cv", [320, 360], {
      step(dt) {
        tau += dt; const target = Math.min(NMAX, Math.round(10 ** (5 * Math.min(1, tau / RUN))));
        const S = SRC[src];
        while (n < target) { n++; for (let i = 0; i < K; i++) sums[i] += S.draw();
          if (n <= 30 || n % Math.ceil(n * 0.01) === 0) for (let i = 0; i < K; i++) paths[i].push([n, sums[i] / n]); }
        if (tau > RUN + HOLD) reset();
      },
      draw(ctx, w, h) {
        const S = SRC[src], A = axes(44, w - 14, 14, h - 34, 0, 5, S.y[0], S.y[1]);
        for (let e = 0; e <= 5; e++) { seg(ctx, A.X(e), A.T, A.X(e), A.B, COL.grid, 1); label(ctx, e ? "10" + "⁰¹²³⁴⁵"[e] : "1", A.X(e), A.B + 17, { align: "center", size: 11 }); }
        const yt = src === "die" ? [1, 2, 3, 4, 5, 6] : src === "coin" ? [0, 0.25, 0.5, 0.75, 1] : [-5, -2.5, 0, 2.5, 5];
        yt.forEach(y => { seg(ctx, A.L, A.Y(y), A.R, A.Y(y), COL.grid, 1); label(ctx, vn(y, y % 1 ? 2 : 0), A.L - 6, A.Y(y) + 4, { align: "right", size: 11 }); });
        label(ctx, "n", A.R, A.B + 30, { align: "right", size: 12, color: COL.c4, weight: 700 });
        if (S.sd) { ctx.beginPath(); for (let i = 0; i <= 100; i++) { const e = 5 * i / 100; ctx.lineTo(A.X(e), A.Y(Math.min(S.y[1], S.mu + 2 * S.sd / Math.sqrt(10 ** e)))); }
          for (let i = 100; i >= 0; i--) { const e = 5 * i / 100; ctx.lineTo(A.X(e), A.Y(Math.max(S.y[0], S.mu - 2 * S.sd / Math.sqrt(10 ** e)))); }
          ctx.closePath(); ctx.fillStyle = rgba(COL.c1, 0.12); ctx.fill(); }
        seg(ctx, A.L, A.Y(S.mu), A.R, A.Y(S.mu), COL.c1, 1.6, [6, 4]);
        label(ctx, src === "cauchy" ? "tâm 0 (không có kỳ vọng)" : "μ = " + vn(S.mu, 1), A.R - 4, A.Y(S.mu) - 6, { align: "right", size: 12, weight: 700, color: COL.c1 });
        ctx.save(); ctx.beginPath(); ctx.rect(A.L, A.T, A.R - A.L, A.B - A.T); ctx.clip();
        paths.forEach((P, i) => { ctx.beginPath(); P.forEach(([m, v], j) => { const x = A.X(Math.log10(m)), y = A.Y(v); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
          ctx.strokeStyle = rgba(i % 2 ? COL.c3 : COL.c4, 0.8); ctx.lineWidth = 1.4; ctx.stroke(); });
        ctx.restore();
        const cur = Array.from(sums, s => s / Math.max(1, n)), lo = Math.min(...cur), hi = Math.max(...cur);
        setHTML($("w3-stat"), `${S.name} · n = ${n.toLocaleString("vi-VN")} · ${K} trung bình nằm trong [${vn(lo, 3)}; ${vn(hi, 3)}]`);
      },
    });
    btnGroup("#w-lln [data-src]", "src", v => { src = v; reset(); });
    $("w3-re").addEventListener("click", reset);
  })();

  /* ---------- 4. bảng Galton ---------- */
  (() => {
    let R = 12, q = 0.5, balls, counts, N, acc;
    const CAP = 2500;
    const reset = () => { balls = []; counts = new Array(R + 1).fill(0); N = 0; acc = 0; };
    reset();
    let G = null;
    canvas("galton-cv", [400, 420], {
      step(dt) {
        acc += dt * 45;
        while (acc >= 1 && N + balls.length < CAP) { acc -= 1; const bits = []; for (let j = 0; j < R; j++) bits.push(Math.random() < q ? 1 : 0); balls.push({ bits, u: -Math.random() * 0.3 }); }
        if (N + balls.length >= CAP) acc = 0;
        for (const b of balls) b.u += dt * 7;
        balls = balls.filter(b => { if (b.u >= R + 1) { counts[b.bits.reduce((a, c) => a + c, 0)]++; N++; return false; } return true; });
      },
      draw(ctx, w, h) {
        const dx = Math.min((w - 20) / (R + 2), 40), cx = w / 2, y0 = 22, dy = Math.min(dx * 0.85, (h * 0.46) / R), yB = y0 + R * dy + 6, Hb = h - yB - 22;
        G = { dx, cx, y0, dy };
        for (let j = 0; j < R; j++) for (let i = 0; i <= j; i++) { ctx.beginPath(); ctx.arc(cx + (i - j / 2) * dx, y0 + j * dy, 2.6, 0, TAU); ctx.fillStyle = COL.muted; ctx.fill(); }
        const mean = R * q, sd = Math.sqrt(R * q * (1 - q)), mx = Math.max(1, ...counts), scale = Hb / Math.max(mx, N * phi(0) / sd, 1);
        for (let k = 0; k <= R; k++) { const x = cx + (k - R / 2) * dx, hh = counts[k] * scale;
          ctx.fillStyle = rgba(COL.c1, 0.55); ctx.fillRect(x - dx * 0.42, h - 22 - hh, dx * 0.84, hh);
          seg(ctx, x - dx / 2, yB, x - dx / 2, h - 22, COL.grid, 1); }
        seg(ctx, cx - (R / 2 + 0.5) * dx, h - 22, cx + (R / 2 + 0.5) * dx, h - 22, COL.axis, 1.4);
        if (N > 20) { ctx.beginPath(); for (let i = 0; i <= 200; i++) { const k = -0.5 + (R + 1) * i / 200, y = h - 22 - N * phi((k - mean) / sd) / sd * scale; i ? ctx.lineTo(cx + (k - R / 2) * dx, y) : ctx.moveTo(cx + (k - R / 2) * dx, y); }
          ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.2; ctx.stroke(); }
        for (const b of balls) { if (b.u < 0) continue; const j = Math.min(R, Math.floor(b.u)), f = b.u - j; let r = 0; for (let i = 0; i < Math.min(j, R); i++) r += b.bits[i];
          let x, y; if (j < R) { const r2 = r + b.bits[j]; x = cx + ((r + (r2 - r) * f) - (j + f) / 2) * dx; y = y0 + (j + f) * dy - dy * 0.55 - Math.sin(PI * f) * dy * 0.35; }
          else { x = cx + (r - R / 2) * dx; y = y0 + R * dy - dy * 0.55 + f * (h - 22 - counts[r] * scale - (y0 + R * dy - dy * 0.55)); }
          ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); ctx.fillStyle = COL.red; ctx.fill(); }
        let s = 0; counts.forEach((c, k) => s += c * k);
        setHTML($("w4-stat"), `${N} bi · vị trí trung bình ${N ? vn(s / N, 2) : "–"} (lý thuyết nq = ${vn(mean, 2)})`);
      },
    });
    bindRange("w4-rows", null, v => { R = v; reset(); });
    bindRange("w4-q", x => vn(x, 2), v => { q = v; reset(); });
    $("w4-re").addEventListener("click", reset);
  })();

  /* ---------- 5. giới hạn trung tâm ---------- */
  (() => {
    const BASE = {
      exp: { draw: () => -Math.log(1 - Math.random()), mu: 1, sd: 1, pdf: x => x >= 0 ? Math.exp(-x) : 0, r: [-0.3, 4] },
      bimodal: { draw: () => (Math.random() < 0.5 ? -2 : 2) + 0.5 * gauss(), mu: 0, sd: Math.sqrt(4.25), pdf: x => 0.5 * (phi((x + 2) / 0.5) + phi((x - 2) / 0.5)) / 0.5, r: [-3.5, 3.5] },
      bern: { draw: () => Math.random() < 0.1 ? 1 : 0, mu: 0.1, sd: 0.3, atoms: [[0, 0.9], [1, 0.1]], r: [-0.4, 1.4] },
      unif: { draw: () => Math.random(), mu: 0.5, sd: Math.sqrt(1 / 12), pdf: x => x >= 0 && x <= 1 ? 1 : 0, r: [-0.3, 1.3] },
    };
    const NB = 64, LO = -4, HI = 4, BW = (HI - LO) / NB, CAP = 60000;
    let base = "exp", n = 1, hist, N;
    const reset = () => { hist = new Float64Array(NB); N = 0; };
    reset();
    canvas("clt-cv", [360, 380], {
      step() {
        const B = BASE[base], m = Math.max(1, Math.floor(6000 / n)), k = Math.min(m, CAP - N);
        for (let s = 0; s < k; s++) { let t = 0; for (let i = 0; i < n; i++) t += B.draw(); const z = (t / n - B.mu) / (B.sd / Math.sqrt(n)), b = Math.floor((z - LO) / BW); if (b >= 0 && b < NB) hist[b]++; N++; }
      },
      draw(ctx, w, h) {
        const A = axes(16, w - 16, 16, h - 30, LO, HI, 0, 0.62), B = BASE[base];
        seg(ctx, A.L, A.B, A.R, A.B, COL.axis, 1.2);
        for (let i = -3; i <= 3; i++) label(ctx, i ? String(i).replace("-", "−") : "0", A.X(i), A.B + 17, { align: "center", size: 11 });
        for (let b = 0; b < NB; b++) { const d = N ? hist[b] / (N * BW) : 0, y = A.Y(Math.min(d, 0.62));
          ctx.fillStyle = rgba(COL.c3, 0.6); ctx.fillRect(A.X(LO + b * BW) + 0.5, y, A.X(LO + (b + 1) * BW) - A.X(LO + b * BW) - 1, A.B - y); }
        ctx.beginPath(); for (let i = 0; i <= 200; i++) { const x = LO + (HI - LO) * i / 200; i ? ctx.lineTo(A.X(x), A.Y(phi(x))) : ctx.moveTo(A.X(x), A.Y(phi(x))); }
        ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.2; ctx.stroke();
        label(ctx, "𝒩(0, 1)", A.X(1.25), A.Y(phi(1.25)) - 8, { size: 13, weight: 700, color: COL.c2 });
        // khung nhỏ: phân phối ban đầu
        const iw = Math.min(150, w * 0.3), ih = 80, ix = 18, iy = 18, I = axes(ix + 6, ix + iw - 6, iy + 18, iy + ih - 8, B.r[0], B.r[1], 0, 1.05);
        ctx.fillStyle = rgba(COL.faint, 0.5); ctx.fillRect(ix, iy, iw, ih); ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.strokeRect(ix, iy, iw, ih);
        label(ctx, "phân phối ban đầu", ix + 6, iy + 13, { size: 11, color: COL.muted });
        if (B.atoms) B.atoms.forEach(([x, p]) => { ctx.fillStyle = COL.c1; ctx.fillRect(I.X(x) - 3, I.Y(p), 6, I.B - I.Y(p)); });
        else { const mx = base === "bimodal" ? 0.42 : 1; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const x = B.r[0] + (B.r[1] - B.r[0]) * i / 120, y = I.Y(B.pdf(x) / mx); i ? ctx.lineTo(I.X(x), y) : ctx.moveTo(I.X(x), y); }
          ctx.strokeStyle = COL.c1; ctx.lineWidth = 1.8; ctx.stroke(); }
        seg(ctx, I.L, I.B, I.R, I.B, COL.axis, 1);
        setHTML($("w5-stat"), `${N.toLocaleString("vi-VN")} lần lấy trung bình của n = ${n} biến, đã chuẩn hoá`);
      },
    });
    btnGroup("#w-clt [data-base]", "base", v => { base = v; reset(); });
    bindRange("w5-n", null, v => { n = v; reset(); });
  })();

  /* ---------- 6. nhị thức → Poisson ---------- */
  (() => {
    let n = 10, lam = 3;
    canvas("pois-cv", [320, 340], {
      draw(ctx, w, h) {
        const p = Math.min(1, lam / n), Km = Math.min(400, Math.ceil(lam + 4 * Math.sqrt(lam) + 3));
        const bin = k => k > n ? 0 : p >= 1 ? (k === n ? 1 : 0) : Math.exp(lgam(n) - lgam(k) - lgam(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
        const poi = k => Math.exp(-lam + k * Math.log(lam) - lgam(k));
        let ym = 0; for (let k = 0; k <= Km; k++) ym = Math.max(ym, bin(k), poi(k));
        const A = axes(40, w - 12, 14, h - 32, -0.7, Km + 0.7, 0, ym * 1.12), bw = Math.max(2, (A.X(1) - A.X(0)) * 0.7);
        seg(ctx, A.L, A.B, A.R, A.B, COL.axis, 1.2);
        const st = Km > 24 ? 5 : Km > 12 ? 2 : 1;
        for (let k = 0; k <= Km; k += st) label(ctx, String(k), A.X(k), A.B + 17, { align: "center", size: 11 });
        label(ctx, "k", A.R, A.B + 30, { align: "right", size: 12, weight: 700 });
        for (let k = 0; k <= Km; k++) { const v = bin(k); ctx.fillStyle = rgba(COL.c1, 0.55); ctx.fillRect(A.X(k) - bw / 2, A.Y(v), bw, A.B - A.Y(v)); }
        for (let k = 0; k <= Km; k++) { ctx.beginPath(); ctx.arc(A.X(k), A.Y(poi(k)), 4, 0, TAU); ctx.fillStyle = COL.c2; ctx.fill(); }
        label(ctx, `■ nhị thức B(${n}; ${vn(p, 3)})`, A.R - 4, A.T + 12, { align: "right", size: 12, weight: 700, color: COL.c1 });
        label(ctx, `● Poisson(${vn(lam, 1)})`, A.R - 4, A.T + 30, { align: "right", size: 12, weight: 700, color: COL.c2 });
        let tv = 0, ps = 0; for (let k = 0; k <= Math.max(n, Km); k++) { const q = k <= 400 ? poi(k) : 0; ps += q; tv += Math.abs(bin(k) - q); } tv = (tv + Math.max(0, 1 - ps)) / 2;
        setHTML($("w6-stat"), `khoảng cách giữa hai phân phối: ${vn(tv, 4)}${lam > n ? " · cần λ ≤ n" : ""}`);
      },
    });
    bindRange("w6-n", null, v => n = v);
    bindRange("w6-l", x => vn(x, 1), v => lam = v);
  })();

  /* ---------- 7. bước ngẫu nhiên ---------- */
  (() => {
    const M = 400, SMAX = 1e5, RUN = 9, HOLD = 3, SHOW = 3000;
    let dim = 2, pos, back, S, curve, tau, path, bb;
    const reset = () => { pos = new Int32Array(M * 3); back = new Uint8Array(M); S = 0; curve = []; tau = 0; path = [[0, 0, 0]]; bb = [-4, 4, -4, 4]; };
    reset();
    const stepOne = (a, i) => { const r = Math.floor(Math.random() * 2 * dim), ax = r >> 1; a[i + ax] += r & 1 ? 1 : -1; };
    canvas("walk-cv", [560, 380], {
      step(dt) {
        tau += dt; const target = Math.min(SMAX, Math.round(10 ** (5 * Math.min(1, tau / RUN))));
        if (target > S) { const ds = target - S;
          for (let m = 0; m < M; m++) { if (back[m]) continue; const i = 3 * m;
            for (let s = 0; s < ds; s++) { stepOne(pos, i); if (!pos[i] && !pos[i + 1] && !pos[i + 2]) { back[m] = 1; break; } } }
          while (path.length <= Math.min(target, SHOW)) { const q = path[path.length - 1].slice(); stepOne(q, 0); path.push(q); }
          S = target; let c = 0; for (let m = 0; m < M; m++) c += back[m]; curve.push([S, c / M]); }
        if (tau > RUN + HOLD) reset();
      },
      draw(ctx, w, h) {
        const nar = w < 560, gap = 14, Lw = nar ? w : w * 0.44, Lh = nar ? h * 0.48 : h, Rx = nar ? 0 : Lw + gap, Ry = nar ? Lh + gap : 0;
        // bên trái: một bước ngẫu nhiên
        ctx.fillStyle = rgba(COL.faint, 0.35); ctx.fillRect(4, 4, Lw - 8, Lh - 8);
        const pr = q => dim === 1 ? [path.indexOf(q), q[0]] : dim === 2 ? [q[0], q[1]] : [q[0] + 0.5 * q[2], q[1] + 0.32 * q[2]];
        const pts = path.map((q, i) => dim === 1 ? [i, q[0]] : pr(q));
        let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity]; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        if (dim === 1) { x0 = 0; x1 = Math.max(x1, 50); } const pad = 3; bb = [x0 - pad, x1 + pad, y0 - pad, y1 + pad];
        const sx = (Lw - 24) / (bb[1] - bb[0]), sy = (Lh - 24) / (bb[3] - bb[2]), s = dim === 1 ? null : Math.min(sx, sy);
        const TX = dim === 1 ? x => 12 + (x - bb[0]) * sx : x => Lw / 2 + (x - (bb[0] + bb[1]) / 2) * s;
        const TY = dim === 1 ? y => Lh - 12 - (y - bb[2]) * sy : y => Lh / 2 - (y - (bb[2] + bb[3]) / 2) * s;
        if (dim === 1) seg(ctx, TX(0), TY(0), TX(bb[1]), TY(0), COL.axis, 1);
        ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(TX(x), TY(y)) : ctx.moveTo(TX(x), TY(y)));
        ctx.strokeStyle = rgba(COL.c4, 0.75); ctx.lineWidth = 1.1; ctx.stroke();
        ctx.beginPath(); ctx.arc(TX(pts[0][0]), TY(pts[0][1]), 5, 0, TAU); ctx.fillStyle = COL.red; ctx.fill();
        const e = pts[pts.length - 1]; ctx.beginPath(); ctx.arc(TX(e[0]), TY(e[1]), 4, 0, TAU); ctx.fillStyle = COL.ink; ctx.fill();
        label(ctx, dim === 1 ? "vị trí theo thời gian" : dim === 2 ? "một đường đi trên lưới" : "hình chiếu của đường đi 3 chiều", 12, 20, { size: 11, color: COL.muted });
        // bên phải: tỉ lệ đã quay về
        const A = axes(Rx + 40, (nar ? w : w) - 12, Ry + 14, (nar ? h : h) - 30, 0, 5, 0, 1);
        for (let e2 = 0; e2 <= 5; e2++) { seg(ctx, A.X(e2), A.T, A.X(e2), A.B, COL.grid, 1); label(ctx, e2 ? "10" + "⁰¹²³⁴⁵"[e2] : "1", A.X(e2), A.B + 17, { align: "center", size: 11 }); }
        [0, 0.25, 0.5, 0.75, 1].forEach(y => { seg(ctx, A.L, A.Y(y), A.R, A.Y(y), COL.grid, 1); label(ctx, (100 * y) + "%", A.L - 5, A.Y(y) + 4, { align: "right", size: 11 }); });
        const lim = dim === 3 ? 0.3405 : 1; seg(ctx, A.L, A.Y(lim), A.R, A.Y(lim), COL.c2, 1.6, [6, 4]);
        label(ctx, dim === 3 ? "giới hạn ≈ 34%" : "giới hạn 100%", A.R - 4, A.Y(lim) + (dim === 3 ? -6 : 16), { align: "right", size: 12, weight: 700, color: COL.c2 });
        ctx.beginPath(); curve.forEach(([m, f], i) => { const x = A.X(Math.log10(m)), y = A.Y(f); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
        ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.4; ctx.stroke();
        label(ctx, "số bước", A.R, A.B + 30, { align: "right", size: 11, color: COL.muted });
        const f = curve.length ? curve[curve.length - 1][1] : 0;
        setHTML($("w7-stat"), `${dim} chiều · ${M} người đi · ${pct(f, 1)} đã quay về gốc sau ${S.toLocaleString("vi-VN")} bước`);
      },
    });
    btnGroup("#w-walk [data-dim]", "dim", v => { dim = +v; reset(); });
    $("w7-re").addEventListener("click", reset);
  })();
});
