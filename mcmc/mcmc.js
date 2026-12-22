/* ==========================================================
   Markov chain Monte Carlo — các mô phỏng
   1. bảy hòn đảo                  4. Metropolis, Gibbs, HMC trong 2 chiều
   2. Metropolis một chiều         5. hồi quy logistic Bayes
   3. bốn xích và R̂                6. khử nhiễu ảnh bằng Gibbs
   Quy ước màu: π đích xanh dương · q đề xuất cam · mẫu x xanh lá · α tím
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\tgt": "\\htmlClass{sym sym-tgt}{\\pi}",
    "\\prp": "\\htmlClass{sym sym-prp}{q}",
    "\\smp": "\\htmlClass{sym sym-smp}{x}",
    "\\acc": "\\htmlClass{sym sym-acc}{\\alpha}",
  });
  MML.init();

  const { COL, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const vn = (x, d = 1) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const int = x => Math.round(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const pct = (x, d = 0) => vn(100 * x, d) + "%";
  const gauss = MML.randn, U = () => 1 - Math.random();          // U ∈ (0; 1] để log không ra −∞
  const seg = (ctx, x0, y0, x1, y1, col, lw = 1.5, dash) => { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); };
  const dot = (ctx, x, y, r, col) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); };
  const path = (ctx, pts, col, lw = 2) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.stroke(); };
  const axes = (L, R, T, B, x0, x1, y0, y1) => ({ X: x => L + (x - x0) / (x1 - x0) * (R - L), Y: y => B - (y - y0) / (y1 - y0) * (B - T), L, R, T, B });
  function canvas(id, [narrow, wide], { step, draw }) {
    const cv = $(id), C = makeCanvas(cv), fit = () => { if (wide) cv.style.height = (cv.getBoundingClientRect().width < 560 ? narrow : wide) + "px"; };
    const paint = () => { C.ctx.clearRect(0, 0, C.w, C.h); draw(C.ctx, C.w, C.h); };
    register(cv, { resize() { fit(); C.resize(); paint(); }, step(dt) { step && step(dt); paint(); } });
    fit(); C.resize(); return C;
  }

  /* ---------- 1. bảy hòn đảo ---------- */
  (() => {
    const P = [1, 2, 3, 4, 5, 6, 7], SUM = 28;
    let at, cnt, T, tau, rate = 3, prop, ok;
    const reset = () => { at = 3; cnt = new Array(7).fill(0); cnt[at] = 1; T = 1; tau = 0; prop = null; ok = false; };
    reset();
    const one = () => { const j = at + (Math.random() < 0.5 ? -1 : 1), r = j < 0 || j > 6 ? 0 : P[j] / P[at];
      prop = [at, j, r]; ok = Math.random() < r; if (ok) at = j; cnt[at]++; T++; };
    canvas("isl-cv", [300, 320], {
      step(dt) { tau += dt * rate; while (tau >= 1) { tau--; one(); } },
      draw(ctx, w, h) {
        const A = axes(14, w - 14, 40, h - 34, 0, 7, 0, 0.32), bw = (A.R - A.L) / 7;
        P.forEach((p, i) => {
          const x = A.L + i * bw, f = cnt[i] / T;
          ctx.fillStyle = rgba(COL.c3, 0.55); ctx.fillRect(x + bw * 0.18, A.Y(Math.min(0.32, f)), bw * 0.64, A.B - A.Y(Math.min(0.32, f)));
          seg(ctx, x + bw * 0.08, A.Y(p / SUM), x + bw * 0.92, A.Y(p / SUM), COL.c1, 3);
          label(ctx, `Đảo ${i + 1}`, x + bw / 2, A.B + 17, { align: "center", size: w < 480 ? 10 : 12 });
          label(ctx, `${p}k dân`, x + bw / 2, A.B + 30, { align: "center", size: w < 480 ? 9 : 11 });
        });
        seg(ctx, A.L, A.B, A.R, A.B, COL.axis, 1);
        const cx = i => A.L + (i + 0.5) * bw;
        if (prop && rate < 10) { const [a, j, r] = prop;
          if (j >= 0 && j <= 6) { seg(ctx, cx(a), 22, cx(j), 22, ok ? COL.c2 : COL.red, 2, ok ? null : [4, 4]);
            label(ctx, `α = ${vn(Math.min(1, r), 2)}`, (cx(a) + cx(j)) / 2, 13, { align: "center", size: 11, weight: 700, color: COL.c4 }); } }
        dot(ctx, cx(at), 22, 8, COL.c2);
        const err = P.reduce((s, p, i) => s + Math.abs(p / SUM - cnt[i] / T), 0) / 2;
        setHTML($("w1-stat"), `${int(T)} ngày · còn lệch ${pct(err, 1)}`);
      },
    });
    btnGroup("#w-isl [data-rate]", "rate", v => { rate = +v; });
    $("w1-re").addEventListener("click", reset);
  })();

  /* ---------- phân phối hai đỉnh dùng ở mục 5 ---------- */
  const mixPdf = x => 0.35 * MML.npdf(x, -2.4, 0.36) + 0.65 * MML.npdf(x, 1.8, 0.81);

  /* tự tương quan → số mẫu hiệu dụng (cộng từng cặp trễ tới khi tổng cặp ≤ 0, theo Geyer) */
  function ess(xs) {
    const n = xs.length, m = xs.reduce((a, b) => a + b, 0) / n, c = k => { let s = 0; for (let i = 0; i + k < n; i++) s += (xs[i] - m) * (xs[i + k] - m); return s / n; };
    const c0 = c(0); if (!(c0 > 0)) return 1;
    let tau = -1; for (let k = 0; k + 1 < n / 3; k += 2) { const g = (c(k) + c(k + 1)) / c0; if (g <= 0) break; tau += 2 * g; }
    return n / Math.max(tau, 1e-3);
  }

  /* ---------- 2. Metropolis một chiều ---------- */
  (() => {
    const NB = 60, X0 = -5.5, X1 = 5.5;
    let sig = 2.5, x, hist, T, na, tr, prop, tau, rate = 400;
    const reset = () => { x = -5; hist = new Array(NB).fill(0); T = 0; na = 0; tr = [x]; prop = null; tau = 0; };
    reset();
    const one = () => { const y = x + sig * gauss(), ok = Math.random() < mixPdf(y) / mixPdf(x); prop = [x, y, ok];
      if (ok) { x = y; na++; } T++; const b = Math.floor((x - X0) / (X1 - X0) * NB); if (b >= 0 && b < NB) hist[b]++; tr.push(x); if (tr.length > 500) tr.shift(); };
    canvas("mh-cv", [420, 440], {
      step(dt) { tau += dt * rate; while (tau >= 1) { tau--; one(); } },
      draw(ctx, w, h) {
        const split = h * 0.6, A = axes(14, w - 14, 14, split - 22, X0, X1, 0, 0.42), bw = (X1 - X0) / NB;
        for (let v = -4; v <= 4; v += 2) label(ctx, String(v).replace("-", "−"), A.X(v), A.B + 15, { align: "center", size: 11 });
        hist.forEach((c, i) => { if (!c) return; const y = A.Y(Math.min(0.42, c / T / bw)); ctx.fillStyle = rgba(COL.c3, 0.5); ctx.fillRect(A.X(X0 + i * bw), y, A.X(bw) - A.X(0) - 1, A.B - y); });
        const curve = f => Array.from({ length: 241 }, (_, i) => { const v = X0 + (X1 - X0) * i / 240; return [A.X(v), A.Y(f(v))]; });
        path(ctx, curve(mixPdf), COL.c1, 2.6);
        const from = prop && rate < 10 ? prop[0] : x, pk = MML.npdf(0, 0, sig * sig), k = Math.min(1, 0.12 / pk);
        path(ctx, curve(v => k * MML.npdf(v, from, sig * sig)), rgba(COL.c2, 0.8), 1.5);
        seg(ctx, A.L, A.B, A.R, A.B, COL.axis, 1);
        if (prop && rate < 10) { const [a, b, ok] = prop, col = ok ? COL.c3 : COL.red, xb = Math.max(A.L, Math.min(A.R, A.X(b)));
          seg(ctx, A.X(a), A.B - 5, xb, A.B - 5, col, 2, ok ? null : [4, 4]); dot(ctx, xb, A.B - 5, 5, col);
          label(ctx, ok ? "nhận" : "từ chối", xb, A.B - 14, { align: xb > w - 60 ? "right" : xb < 60 ? "left" : "center", size: 12, weight: 700, color: col }); }
        dot(ctx, A.X(from), A.B - 5, 5.5, COL.c2);
        label(ctx, "π (đích)", A.X(3), A.Y(mixPdf(2.7)), { size: 12, weight: 700, color: COL.c1 });
        const B = axes(14, w - 14, split + 14, h - 10, 0, 500, X0, X1);
        [-2.4, 1.8].forEach(v => seg(ctx, B.L, B.Y(v), B.R, B.Y(v), COL.grid, 1));
        path(ctx, tr.map((v, i) => [B.X(i), B.Y(Math.max(X0, Math.min(X1, v)))]), COL.c3, 1.3);
        label(ctx, "vết của xích: x theo từng bước (500 bước gần nhất)", B.L, split + 10, { size: 11 });
        setHTML($("w2-stat"), `${int(T)} bước · nhận ${T ? pct(na / T) : "–"}`);
      },
    });
    bindRange("w2-s", v => vn(10 ** v, 2), v => { sig = 10 ** v; reset(); });
    document.querySelectorAll("#w-mh [data-sig]").forEach(b => b.addEventListener("click", () => { const el = $("w2-s"); el.value = Math.log10(+b.dataset.sig); el.dispatchEvent(new Event("input", { bubbles: true })); }));
    btnGroup("#w-mh [data-rate]", "rate", v => { rate = +v; });
    $("w2-re").addEventListener("click", reset);
  })();

  /* ---------- 3. bốn xích và R̂ ---------- */
  (() => {
    const N = 1200, START = [-9, -4, 4, 9]; let d = 1, ch, T, tau;
    // dùng log để điểm xuất phát rất xa không bị tràn số về 0
    const lp = x => { const a = -((x - d) ** 2) / 2, b = -((x + d) ** 2) / 2, m = Math.max(a, b); return m + Math.log(Math.exp(a - m) + Math.exp(b - m)); };
    const reset = () => { ch = START.map(s => [s]); T = 1; tau = 0; };
    reset();
    const one = () => { ch.forEach(c => { const x = c[c.length - 1], y = x + gauss(); c.push(Math.log(U()) < lp(y) - lp(x) ? y : x); }); T++; };
    const rhat = () => { const n = Math.floor(T / 2), cs = ch.map(c => c.slice(T - n)), ms = cs.map(c => c.reduce((a, b) => a + b, 0) / n), g = ms.reduce((a, b) => a + b, 0) / 4;
      const B = n * ms.reduce((s, m) => s + (m - g) ** 2, 0) / 3, W = cs.reduce((s, c, i) => s + c.reduce((q, v) => q + (v - ms[i]) ** 2, 0) / (n - 1), 0) / 4;
      return Math.sqrt(((n - 1) / n * W + B / n) / W); };
    canvas("ch-cv", [300, 320], {
      step(dt) { tau += dt * 200; while (tau >= 1) { tau--; if (T < N) one(); } },
      draw(ctx, w, h) {
        const A = axes(34, w - 12, 12, h - 28, 0, N, -10, 10), cols = [COL.c1, COL.c2, COL.c3, COL.c4];
        ctx.fillStyle = rgba(COL.muted, 0.08); ctx.fillRect(A.L, A.T, A.X(T / 2) - A.L, A.B - A.T);
        for (let v = -8; v <= 8; v += 4) { seg(ctx, A.L, A.Y(v), A.R, A.Y(v), COL.grid, 1); label(ctx, String(v).replace("-", "−"), A.L - 6, A.Y(v) + 4, { align: "right", size: 11 }); }
        for (let t = 0; t <= N; t += 400) label(ctx, String(t), A.X(t), A.B + 17, { align: t === N ? "right" : "center", size: 11 });
        ch.forEach((c, i) => path(ctx, c.map((v, t) => [A.X(t), A.Y(v)]), rgba(cols[i], 0.8), 1.2));
        label(ctx, "phần bỏ đi", A.L + 6, A.B - 6, { size: 11 });
        const r = T > 40 ? rhat() : NaN;
        setHTML($("w3-stat"), T > 40 ? `R̂ = ${vn(r, 3)} · ${r < 1.01 ? "tốt" : r < 1.1 ? "chưa đủ, chạy thêm" : "các xích chưa hoà vào nhau, đừng tin"}` : "");
      },
    });
    bindRange("w3-d", v => vn(v, 1), v => { d = v; reset(); });
    $("w3-re").addEventListener("click", reset);
  })();

  /* ---------- 4. Metropolis, Gibbs, HMC trên phân phối chuẩn hai chiều ---------- */
  (() => {
    let rho = 0.9, alg = "mh", p, pts, trail, tau, info = "";
    const lp = ([x, y]) => -(x * x - 2 * rho * x * y + y * y) / (2 * (1 - rho * rho));
    const grad = ([x, y]) => { const k = 1 - rho * rho; return [-(x - rho * y) / k, -(y - rho * x) / k]; };
    // mỗi hàm trả về [điểm mới, đường đi để vẽ, số lần tính π hoặc đạo hàm]
    const STEP = {
      mh(p) { const q = [p[0] + 0.8 * gauss(), p[1] + 0.8 * gauss()], ok = Math.log(U()) < lp(q) - lp(p); return [ok ? q : p, ok ? [p, q] : [p], 1]; },
      gibbs(p) { const s = Math.sqrt(1 - rho * rho), x = rho * p[1] + s * gauss(), y = rho * x + s * gauss(); return [[x, y], [p, [x, p[1]], [x, y]], 2]; },
      hmc(p) { const eps = 0.7 * Math.sqrt(1 - rho), L = Math.max(1, Math.round((0.5 + Math.random()) * 1.6 / eps));
        let q = [...p], v = [gauss(), gauss()], g = grad(q); const h0 = -lp(q) + (v[0] ** 2 + v[1] ** 2) / 2, tr = [p];
        for (let i = 0; i < L; i++) { v = [v[0] + eps / 2 * g[0], v[1] + eps / 2 * g[1]]; q = [q[0] + eps * v[0], q[1] + eps * v[1]]; g = grad(q); v = [v[0] + eps / 2 * g[0], v[1] + eps / 2 * g[1]]; tr.push(q); }
        const ok = Math.log(U()) < h0 - (-lp(q) + (v[0] ** 2 + v[1] ** 2) / 2); return [ok ? q : p, ok ? tr : [p], L]; },
    };
    const reset = () => { p = [-2.4, -2.4]; pts = [p]; trail = []; tau = 0;
      let q = [0, 0], cost = 0; const N = 6000, xs = []; for (let i = 0; i < N; i++) { const r = STEP[alg](q); q = r[0]; cost += r[2]; xs.push(q[0]); }
      const e = Math.min(1000, 1000 * ess(xs) / N);
      info = `1.000 bước ≈ ${int(e)} mẫu độc lập · ${vn(cost / N, 0)} phép tính/bước`; };
    canvas("alg-cv", [340, 400], {
      step(dt) { tau += dt * 9; while (tau >= 1) { tau--; const [q, tr] = STEP[alg](p); p = q; pts.push(p); if (pts.length > 3000) pts.shift(); trail.push(tr); if (trail.length > 14) trail.shift(); } },
      draw(ctx, w, h) {
        const s = Math.min(w, h) / 7, X = v => w / 2 + v * s, Y = v => h / 2 - v * s;
        [1, 2, 3].forEach(r => { const q = []; for (let i = 0; i <= 90; i++) { const a = TAU * i / 90, u = r * Math.cos(a), v = rho * u + Math.sqrt(1 - rho * rho) * r * Math.sin(a); q.push([X(u), Y(v)]); }
          path(ctx, q, rgba(COL.c1, 0.6), 1.3); });
        pts.forEach(q => dot(ctx, X(q[0]), Y(q[1]), 2, rgba(COL.c3, 0.55)));
        trail.forEach((tr, i) => path(ctx, tr.map(q => [X(q[0]), Y(q[1])]), rgba(COL.c2, 0.15 + 0.85 * (i + 1) / trail.length), 1.6));
        dot(ctx, X(p[0]), Y(p[1]), 5, COL.c2);
        setHTML($("w4-stat"), info);
      },
    });
    btnGroup("#w-alg [data-alg]", "alg", v => { alg = v; reset(); });
    bindRange("w4-r", v => vn(v, 2), v => { rho = v; reset(); });
  })();

  /* ---------- 5. hồi quy logistic Bayes: số giờ học và đậu/trượt ---------- */
  (() => {
    const BASE = [[0.5, 0], [1, 0], [1.5, 0], [2, 0], [2, 1], [2.5, 0], [3, 1], [3.5, 0], [4, 1], [4.5, 1], [5, 1], [5.5, 1]];   // đúng dữ liệu trong đoạn code của bài
    const sg = z => 1 / (1 + Math.exp(-z)), rng = MML.seeded(7);
    const EXTRA = Array.from({ length: 188 }, () => { const x = 6 * rng(); return [x, rng() < sg(0.18 + 1.38 * (x - 3)) ? 1 : 0]; }), JIT = Array.from({ length: 200 }, () => rng());
    let n = 12, x0 = 3, data, th, l, S, T, tau, band = [];
    const lp = (a, b) => { let s = -(a * a + b * b) / 12.5; for (const [x, y] of data) { const z = a + b * (x - 3); s += y * z - Math.log1p(Math.exp(z)); } return s; };
    const one = () => { const k = Math.sqrt(12 / n), a = th[0] + k * gauss(), b = th[1] + k * gauss(), m = lp(a, b); if (Math.log(U()) < m - l) { th = [a, b]; l = m; } T++; if (T > 500) { S.push(th); if (S.length > 12000) S.shift(); } };
    const at = x => { const st = Math.max(1, Math.floor(S.length / 1500)), v = []; for (let i = 0; i < S.length; i += st) v.push(sg(S[i][0] + S[i][1] * (x - 3))); v.sort((a, b) => a - b);
      return [v.reduce((a, b) => a + b, 0) / v.length, v[Math.floor(0.05 * v.length)], v[Math.floor(0.95 * v.length)]]; };
    let q = null; const refresh = () => { band = Array.from({ length: 49 }, (_, i) => [i / 8, ...at(i / 8)]); q = at(x0); };
    const reset = () => { data = BASE.concat(EXTRA).slice(0, n); th = [0, 0]; l = lp(0, 0); S = []; T = 0; tau = 0; for (let i = 0; i < 1500; i++) one(); refresh(); };
    canvas("log-cv", [320, 360], {
      step(dt) { for (let i = 0; i < 40; i++) one(); tau += dt; if (tau > 0.4) { tau = 0; refresh(); } },
      draw(ctx, w, h) {
        const A = axes(44, w - 14, 16, h - 32, 0, 6, -0.06, 1.06);
        [0, 0.25, 0.5, 0.75, 1].forEach(y => { seg(ctx, A.L, A.Y(y), A.R, A.Y(y), COL.grid, 1); label(ctx, pct(y), A.L - 6, A.Y(y) + 4, { align: "right", size: 11 }); });
        for (let x = 0; x <= 6; x++) label(ctx, x === 6 ? "6 giờ" : String(x), A.X(x), A.B + 18, { align: x === 6 ? "right" : "center", size: 11 });
        ctx.beginPath(); band.forEach((r, i) => i ? ctx.lineTo(A.X(r[0]), A.Y(r[3])) : ctx.moveTo(A.X(r[0]), A.Y(r[3]))); for (let i = band.length - 1; i >= 0; i--) ctx.lineTo(A.X(band[i][0]), A.Y(band[i][2]));
        ctx.closePath(); ctx.fillStyle = rgba(COL.c1, 0.13); ctx.fill();
        for (let i = 1; i <= 40; i++) { const [a, b] = S[Math.floor(S.length * i / 41)]; path(ctx, Array.from({ length: 49 }, (_, k) => [A.X(k / 8), A.Y(sg(a + b * (k / 8 - 3)))]), rgba(COL.c3, 0.3), 1); }
        path(ctx, band.map(r => [A.X(r[0]), A.Y(r[1])]), COL.c1, 3);
        data.forEach(([x, y], i) => dot(ctx, A.X(x), A.Y(y) + (n > 12 ? (JIT[i] - 0.5) * 12 : 0), n > 60 ? 2.6 : 5, rgba(COL.c2, n > 60 ? 0.6 : 0.95)));
        seg(ctx, A.X(x0), A.Y(q[1]), A.X(x0), A.Y(q[2]), COL.c4, 4); dot(ctx, A.X(x0), A.Y(q[0]), 6, COL.c4);
        setHTML($("w5-stat"), `học ${vn(x0, 1)} giờ: đậu ${pct(q[0])} · khoảng 90%: ${pct(q[1])} – ${pct(q[2])}`);
      },
    });
    btnGroup("#w-log [data-n]", "n", v => { n = +v; reset(); });
    reset();
    bindRange("w5-x", v => vn(v, 1), v => { x0 = v; q = at(x0); });
  })();

  /* ---------- 6. khử nhiễu ảnh: mô hình Ising + lấy mẫu Gibbs ---------- */
  (() => {
    const N = 72, M = N * N; let beta = 0.9, noise = 0.2, truth, y, x, sum, K, sweeps;
    truth = (() => { const c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d", { willReadFrequently: true });
      g.fillStyle = "#fff"; g.fillRect(0, 0, N, N); g.fillStyle = "#000"; g.font = "bold 92px Georgia, 'Times New Roman', serif"; g.textAlign = "center"; g.fillText("π", N / 2, 58);
      const d = g.getImageData(0, 0, N, N).data; return Int8Array.from({ length: M }, (_, i) => d[4 * i] < 128 ? 1 : -1); })();
    const start = () => { x = Int8Array.from(y); sum = new Float32Array(M); K = 0; sweeps = 0; };
    const corrupt = () => { y = truth.map(v => Math.random() < noise ? -v : v); start(); };
    const sweep = () => { const eta = 0.5 * Math.log((1 - noise) / noise);
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const i = r * N + c, nb = (r ? x[i - N] : 0) + (r < N - 1 ? x[i + N] : 0) + (c ? x[i - 1] : 0) + (c < N - 1 ? x[i + 1] : 0);
        x[i] = Math.random() < 1 / (1 + Math.exp(-2 * (beta * nb + eta * y[i]))) ? 1 : -1; }
      sweeps++; if (sweeps > 20) { for (let i = 0; i < M; i++) sum[i] += x[i]; K++; } };
    const off = document.createElement("canvas"); off.width = off.height = N; const og = off.getContext("2d");
    const blit = (ctx, f, X, Y, s) => { const im = og.createImageData(N, N), v = parseInt(COL.ink.slice(1), 16);
      for (let i = 0; i < M; i++) { im.data[4 * i] = v >> 16; im.data[4 * i + 1] = v >> 8 & 255; im.data[4 * i + 2] = v & 255; im.data[4 * i + 3] = 255 * f(i); }
      og.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(off, X, Y, s, s); ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.strokeRect(X, Y, s, s); };
    const err = f => { let e = 0; for (let i = 0; i < M; i++) if (f(i) !== truth[i]) e++; return e / M; };
    corrupt();
    canvas("img-cv", [160, 270], {
      step() { if (sweeps < 400) sweep(); },
      draw(ctx, w, h) {
        const gap = 12, s = Math.min((w - 4 * gap) / 3, h - 42), x0 = (w - 3 * s - 2 * gap) / 2, m = i => K ? sum[i] / K : x[i];
        [["ảnh gốc", i => truth[i] > 0 ? 1 : 0], ["ảnh nhiễu", i => y[i] > 0 ? 1 : 0], ["trung bình các mẫu", i => (m(i) + 1) / 2]].forEach(([t, f], k) => {
          const X = x0 + k * (s + gap); blit(ctx, f, X, 10, s); label(ctx, t, X + s / 2, s + 28, { align: "center", size: w < 480 ? 10 : 12, weight: 600 }); });
        setHTML($("w6-stat"), `điểm ảnh sai: ${pct(err(i => y[i]), 1)} → ${pct(err(i => m(i) > 0 ? 1 : -1), 1)} · ${sweeps} lượt quét`);
      },
    });
    bindRange("w6-b", v => vn(v, 2), v => { beta = v; start(); });
    bindRange("w6-q", v => pct(v), v => { noise = v; corrupt(); });
    $("w6-re").addEventListener("click", corrupt);
  })();
});
