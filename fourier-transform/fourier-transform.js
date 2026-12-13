/* ==========================================================
   Bài 2 — Biến đổi Fourier: các widget tương tác
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\cft": "\\htmlClass{sym sym-ft}{f(#1)}",
    "\\cfh": "\\htmlClass{sym sym-fh}{\\hat f(#1)}",
    "\\cxi": "\\htmlClass{sym sym-xi}{\\xi}",
    "\\cker": "\\htmlClass{sym sym-ker}{e^{-2\\pi i \\xi t}}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, arrow, label, rgba, Axes, autoTicks, fft, fft2, btnGroup, bindRange } = FX;
  const $ = s => document.querySelector(s);
  const sinc = x => (Math.abs(x) < 1e-9 ? 1 : Math.sin(PI * x) / (PI * x));
  const fmt = (v, d = 2) => v.toFixed(d).replace("-", "−");
  function randn(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }
  function seeded(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- phổ liên tục gần đúng bằng FFT: t ∈ [−8, 8), N = 1024 ---------- */
  const NS = 1024, T0 = -8, DT = 16 / NS;
  function spectrum(f) {
    const re = new Float64Array(NS), im = new Float64Array(NS);
    for (let n = 0; n < NS; n++) re[n] = f(T0 + n * DT);
    fft(re, im);
    const xi = [], mag = [];
    for (let j = 0; j < NS; j++) { const k = (j + NS / 2) % NS, kk = k < NS / 2 ? k : k - NS, s = kk % 2 ? -1 : 1;  // pha (−1)^k do t bắt đầu ở −8
      xi.push(kk / 16); mag.push(Math.hypot(re[k], im[k]) * DT); void s; }
    return { xi, mag };
  }

  /* ---------- W1: kéo dài chu kỳ ---------- */
  {
    const cv = $("#lim-cv"), C = makeCanvas(cv); let T = 4;
    bindRange("w1-T", v => (T = 1.5 * Math.pow(16, v / 100)).toFixed(1) + " s");
    const top = new Axes({ x0: -12, x1: 12, y0: -0.25, y1: 1.35, yticks: [0, 1], xlabel: "t (giây)", rect: C => ({ x: 0, y: 0, w: C.w, h: C.h * 0.42 }), pad: [14, 14, 22, 36] });
    const bot = new Axes({ x0: -4, x1: 4, y0: -0.3, y1: 1.15, yticks: [0, 0.5, 1], xlabel: "ξ (Hz)", rect: C => ({ x: 0, y: C.h * 0.42, w: C.w, h: C.h * 0.58 }), pad: [16, 14, 24, 36] });
    register(cv, { resize() { C.resize(); }, step() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); top.layout(C); bot.layout(C); top.draw(ctx); bot.draw(ctx);
      const pulse = t => { const u = ((t + T / 2) % T + T) % T - T / 2; return Math.abs(u) < 0.5 ? 1 : 0; };
      top.fn(ctx, pulse, { fill: rgba(COL.c1, 0.12), n: top.W * 2 }); top.fn(ctx, pulse, { color: COL.c1, lw: 2, n: top.W * 2 });
      bot.fn(ctx, sinc, { color: COL.ink, lw: 1.5, dash: [5, 4], alpha: 0.5 });
      const nMax = Math.floor(4 * T);
      for (let n = -nMax; n <= nMax; n++) { const x = n / T, y = sinc(x), px = bot.X(x);
        ctx.strokeStyle = COL.c2; ctx.lineWidth = Math.max(1, Math.min(2.5, 40 / T)); ctx.beginPath(); ctx.moveTo(px, bot.Y(0)); ctx.lineTo(px, bot.Y(y)); ctx.stroke();
        if (T < 12) { ctx.fillStyle = COL.c2; ctx.beginPath(); ctx.arc(px, bot.Y(y), 3, 0, TAU); ctx.fill(); } }
      label(ctx, "chuỗi xung, chu kỳ T", top.L + 8, top.T + 12, { color: COL.c1, weight: 600 });
      label(ctx, "phổ: vạch tại n/T (cam) · biến đổi Fourier của 1 xung (đứt nét)", bot.L + 8, bot.T + 4, { color: COL.c2, weight: 600 });
      $("#w1-stat").textContent = `T = ${T.toFixed(1)} s · vạch cách nhau 1/T = ${(1 / T).toFixed(3)} Hz`;
    } });
  }

  /* ---------- W2: máy quấn ---------- */
  {
    const cv = $("#wind-cv"), C = makeCanvas(cv), TT = 3, NSM = 1500;
    const SIG = { one: t => 1 + Math.cos(TAU * 3 * t), two: t => 1 + 0.5 * Math.cos(TAU * 2 * t) + 0.5 * Math.cos(TAU * 5 * t) };
    let sg = "one", xi = 1.2, playing = false; const curve = {};
    function com(g, x) { let a = 0, b = 0; for (let k = 0; k < NSM; k++) { const t = (k + 0.5) * TT / NSM, v = g(t), th = -TAU * x * t; a += v * Math.cos(th); b += v * Math.sin(th); } return [a / NSM, b / NSM]; }
    for (const k in SIG) { const arr = []; for (let i = 0; i <= 700; i++) { const [a, b] = com(SIG[k], i / 100); arr.push(Math.hypot(a, b)); } curve[k] = arr; }
    const sl = $("#w2-xi"), out = $("#w2-xi-out"); const setXi = v => { xi = v; sl.value = v; out.textContent = v.toFixed(2) + " Hz"; };
    sl.addEventListener("input", () => setXi(+sl.value)); setXi(1.2);
    btnGroup("#w-wind [data-ws]", "ws", v => sg = v);
    const pb = $("#w2-play"); pb.addEventListener("click", () => { playing = !playing; pb.textContent = playing ? "⏸ Dừng" : "▶ Quét"; });
    const top = new Axes({ x0: 0, x1: TT, y0: -0.1, y1: 2.2, yticks: [0, 1, 2], xticks: [0, 0.5, 1, 1.5, 2, 2.5, 3], xlabel: "t (giây)", rect: C => ({ x: 0, y: 0, w: C.w, h: 118 }), pad: [12, 14, 22, 36] });
    const right = new Axes({ x0: 0, x1: 7, y0: 0, y1: 1.1, xticks: [0, 1, 2, 3, 4, 5, 6, 7], yticks: [0, 0.5, 1], xlabel: "ξ (Hz)", xgrid: true,
      rect: C => { const s = Math.min(C.w * 0.46, C.h - 124); return { x: s + 16, y: 124, w: C.w - s - 16, h: C.h - 124 }; }, pad: [18, 14, 24, 36] });
    register(cv, { resize() { C.resize(); }, step(dt) {
      if (playing) { let v = xi + dt * 0.35; if (v > 7) v = 0; setXi(v); }
      const { ctx, w, h } = C, g = SIG[sg]; ctx.clearRect(0, 0, w, h); top.layout(C); right.layout(C); top.draw(ctx);
      top.fn(ctx, g, { color: COL.c1, lw: 2 });
      label(ctx, "f(t)", top.L + 8, top.T + 12, { color: COL.c1, weight: 700 });
      // mặt phẳng quấn
      const s = Math.min(w * 0.46, h - 124), cx = s / 2 + 8, cy = 124 + s / 2, R = s / 2 / 2.25;
      ctx.strokeStyle = COL.faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - s / 2 + 6, cy); ctx.lineTo(cx + s / 2 - 6, cy); ctx.moveTo(cx, cy - s / 2 + 6); ctx.lineTo(cx, cy + s / 2 - 6); ctx.stroke();
      ctx.strokeStyle = COL.line; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
      ctx.strokeStyle = rgba(COL.c4, 0.85); ctx.lineWidth = 1.4; ctx.beginPath();
      for (let k = 0; k <= 1200; k++) { const t = k * TT / 1200, v = g(t), th = -TAU * xi * t, x = cx + v * R * Math.cos(th), y = cy - v * R * Math.sin(th); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
      const [a, b] = com(g, xi), mx = cx + a * R, my = cy - b * R;
      arrow(ctx, cx, cy, mx - cx, my - cy, COL.red, 2, 8); ctx.fillStyle = COL.red; ctx.beginPath(); ctx.arc(mx, my, 6, 0, TAU); ctx.fill();
      label(ctx, `quấn ${xi.toFixed(2)} vòng/giây`, cx - s / 2 + 10, 124 + 16, { color: COL.c4, weight: 600 });
      label(ctx, "● trọng tâm", cx - s / 2 + 10, 124 + 32, { color: COL.red, weight: 600 });
      // đồ thị |trọng tâm| theo ξ
      right.draw(ctx); const arr = curve[sg];
      right.poly(ctx, arr.map((_, i) => i / 100), arr, { fill: rgba(COL.c2, 0.12) }); right.poly(ctx, arr.map((_, i) => i / 100), arr, { color: COL.c2, lw: 2.2 });
      const px = right.X(xi), m = Math.hypot(a, b);
      ctx.strokeStyle = COL.c3; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px, right.T); ctx.lineTo(px, right.T + right.H); ctx.stroke();
      ctx.fillStyle = COL.red; ctx.beginPath(); ctx.arc(px, right.Y(m), 5, 0, TAU); ctx.fill();
      label(ctx, "|trọng tâm| theo tốc độ quấn ξ", right.L + 8, right.T - 4, { color: COL.c2, weight: 600 });
      $("#w2-stat").textContent = `ξ = ${xi.toFixed(2)} Hz · |trọng tâm| = ${m.toFixed(3)}`;
    } });
  }

  /* ---------- W3: các cặp tín hiệu – phổ ---------- */
  const PAIRS = {
    gauss: { f: t => Math.exp(-PI * t * t), tr: [-4, 4], d: "Hàm Gauss biến thành chính nó: cả hai bên đều là \"quả chuông\" $e^{-\\pi x^2}$." },
    rect: { f: t => (Math.abs(t) < 0.5 ? 1 : 0), tr: [-4, 4], d: "Xung vuông có cạnh sắc nên cần rất nhiều tần số cao. Phổ là hàm sinc với các gợn kéo dài mãi." },
    sinc: { f: t => sinc(t), tr: [-4, 4], d: "Ngược lại, hàm sinc có phổ là một xung vuông: chỉ chứa tần số trong khoảng $|\\xi|<\\tfrac12$. (Các gợn nhỏ ở mép do ta chỉ lấy tín hiệu trong 16 giây.)" },
    cos: { f: t => Math.cos(TAU * 3 * t), tr: [-2, 2], d: "Một sóng cos 3 Hz cho đúng hai gai tại ±3 Hz. Nửa âm là \"bóng gương\" của nửa dương." },
    two: { f: t => Math.cos(TAU * 2 * t) + 0.5 * Math.cos(TAU * 5 * t), tr: [-2, 2], d: "Hai sóng cộng lại: trong miền thời gian khó nhìn ra, nhưng phổ tách rõ hai tần số 2 Hz và 5 Hz, với gai 5 Hz cao bằng một nửa." },
    damp: { f: t => Math.exp(-Math.abs(t)) * Math.cos(TAU * 4 * t), tr: [-3, 3], d: "Dao động 4 Hz tắt dần (như tiếng chuông) cho đỉnh phổ quanh ±4 Hz, có bề rộng. Tắt càng nhanh, đỉnh càng bè." },
    chirp: { f: t => (t >= 0 && t < 6 ? Math.cos(TAU * (t + 0.4 * t * t)) * Math.sin(PI * t / 6) : 0), tr: [-1, 7], d: "Tần số tăng dần từ 1 Hz lên khoảng 5,8 Hz. Phổ trải đều trên cả dải đó, nhưng <b>không cho biết</b> tần số nào xuất hiện trước. Muốn biết \"lúc nào, tần số nào\", người ta dùng phổ đồ (spectrogram)." },
  };
  function pairPlot(cv, getF, getTr, statFn) {
    const C = makeCanvas(cv);
    const L = new Axes({ x0: -4, x1: 4, y0: -1.2, y1: 1.2, xlabel: "t", rect: C => ({ x: 0, y: 0, w: C.w * 0.5, h: C.h }), pad: [16, 12, 24, 36] });
    const R = new Axes({ x0: -8, x1: 8, y0: 0, y1: 1.1, xlabel: "ξ", rect: C => ({ x: C.w * 0.5, y: 0, w: C.w * 0.5, h: C.h }), pad: [16, 12, 24, 40], xticks: [-8, -6, -4, -2, 0, 2, 4, 6, 8] });
    let key = null, sp = null;
    register(cv, { resize() { C.resize(); }, step() {
      const f = getF(), k = f.key; if (k !== key) { key = k; sp = spectrum(f.f); }
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); L.layout(C); R.layout(C);
      [L.x0, L.x1] = getTr(); let mn = 0, mx = 0; for (let i = 0; i <= 400; i++) { const v = f.f(L.x0 + (L.x1 - L.x0) * i / 400); mn = Math.min(mn, v); mx = Math.max(mx, v); }
      const pad = (mx - mn) * 0.12 || 0.5; L.y0 = mn - pad; L.y1 = mx + pad; L.yticks = autoTicks(L.y0, L.y1, 3); L.xticks = autoTicks(L.x0, L.x1, 5); L.draw(ctx);
      L.fn(ctx, f.f, { color: COL.c1, lw: 2, n: 800 }); if (f.env) L.fn(ctx, f.env, { color: COL.c1, lw: 1.2, dash: [4, 4], alpha: 0.5 });
      const m = Math.max(...sp.mag); R.y1 = m * 1.15; R.yticks = autoTicks(0, R.y1, 3); R.draw(ctx);
      R.poly(ctx, sp.xi, sp.mag, { fill: rgba(COL.c2, 0.15) }); R.poly(ctx, sp.xi, sp.mag, { color: COL.c2, lw: 2 });
      label(ctx, "f(t)", L.L + 8, L.T + 4, { color: COL.c1, weight: 700 }); label(ctx, "|f̂(ξ)|", R.L + 8, R.T + 4, { color: COL.c2, weight: 700 });
      statFn && statFn();
    } });
  }
  {
    let sg = "gauss"; const read = $("#w3-read");
    const upd = () => { read.innerHTML = PAIRS[sg].d; MML.renderMath(read); };
    btnGroup("#pair-bar [data-sg]", "sg", v => { sg = v; upd(); }); upd();
    pairPlot($("#pair-cv"), () => ({ key: sg, f: PAIRS[sg].f }), () => PAIRS[sg].tr, () => { $("#w3-stat").textContent = $("#pair-bar .on").textContent; });
  }

  /* ---------- W4: nguyên lý bất định ---------- */
  {
    let sigma = 0.5, f0 = 3;
    bindRange("w4-s", v => (sigma = 0.08 * Math.pow(2.5 / 0.08, v / 100)).toFixed(2) + " s");
    bindRange("w4-f", v => v.toFixed(1) + " Hz", v => f0 = v);
    pairPlot($("#unc-cv"), () => ({ key: sigma.toFixed(4) + "/" + f0, f: t => Math.exp(-t * t / (2 * sigma * sigma)) * Math.cos(TAU * f0 * t), env: t => Math.exp(-t * t / (2 * sigma * sigma)) }), () => [-4, 4], () => {
      const dtw = sigma / Math.SQRT2, dxw = 1 / (2 * Math.SQRT2 * PI * sigma);
      $("#w4-stat").textContent = `Δt (đường bao) ≈ ${dtw.toFixed(2)} s · Δξ (mỗi đỉnh phổ) ≈ ${dxw.toFixed(2)} Hz · tích = ${(dtw * dxw).toFixed(4)} = 1/(4π)`;
    });
  }

  /* ---------- W5: bộ lọc ---------- */
  {
    const cv = $("#filt-cv"), C = makeCanvas(cv), N = 512, dt = 4 / N; let mode = "low", fc = 3, noiseLv = 0.5, seed = 7, noise = new Float64Array(N);
    const clean = new Float64Array(N); for (let n = 0; n < N; n++) { const t = n * dt; clean[n] = Math.sin(TAU * 1 * t) + 0.6 * Math.sin(TAU * 6 * t); }
    const genNoise = () => { const r = seeded(seed); for (let n = 0; n < N; n++) noise[n] = randn(r); }; genNoise();
    bindRange("w5-fc", v => v.toFixed(1) + " Hz", v => fc = v);
    bindRange("w5-noise", v => v.toFixed(2), v => noiseLv = v);
    btnGroup("#w-filter [data-fk]", "fk", v => mode = v);
    $("#w5-new").addEventListener("click", () => { seed++; genNoise(); });
    const keep = x => (mode === "low" ? x <= fc : mode === "high" ? x >= fc : Math.abs(x - 6) <= Math.max(0.5, fc / 2));
    const ts = Array.from({ length: N }, (_, n) => n * dt);
    const A1 = new Axes({ x0: 0, x1: 4, y0: -2.6, y1: 2.6, yticks: [-2, 0, 2], xticks: [0, 1, 2, 3, 4], rect: C => ({ x: 0, y: 0, w: C.w, h: C.h * 0.31 }), pad: [16, 14, 20, 36] });
    const A2 = new Axes({ x0: 0, x1: 32, y0: 0, y1: 1, xticks: [0, 4, 8, 12, 16, 20, 24, 28, 32], xlabel: "ξ (Hz)", rect: C => ({ x: 0, y: C.h * 0.31, w: C.w, h: C.h * 0.35 }), pad: [18, 14, 24, 36] });
    const A3 = new Axes({ x0: 0, x1: 4, y0: -2.6, y1: 2.6, yticks: [-2, 0, 2], xticks: [0, 1, 2, 3, 4], xlabel: "t (giây)", rect: C => ({ x: 0, y: C.h * 0.66, w: C.w, h: C.h * 0.34 }), pad: [18, 14, 24, 36] });
    register(cv, { resize() { C.resize(); }, step() {
      const sig = new Float64Array(N); for (let n = 0; n < N; n++) sig[n] = clean[n] + noiseLv * noise[n];
      const re = Float64Array.from(sig), im = new Float64Array(N); fft(re, im);
      const xs = [], mags = []; for (let k = 0; k <= N / 2; k++) { xs.push(k / 4); mags.push(Math.hypot(re[k], im[k]) * 2 / N); }
      let kept = 0; for (let k = 0; k < N; k++) { const kk = k <= N / 2 ? k : N - k; if (keep(kk / 4)) { if (k <= N / 2) kept++; } else { re[k] = 0; im[k] = 0; } }
      fft(re, im, true);
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); A1.layout(C); A2.layout(C); A3.layout(C);
      A1.draw(ctx); A1.poly(ctx, ts, sig, { color: COL.ink, lw: 1.3, alpha: 0.6 }); label(ctx, "tín hiệu đo được (có nhiễu)", A1.L + 8, A1.T + 4, { color: COL.ink, weight: 600 });
      A2.y1 = Math.max(1.1, Math.max(...mags) * 1.1); A2.yticks = autoTicks(0, A2.y1, 2); A2.draw(ctx);
      A2.clip(ctx); ctx.fillStyle = rgba(COL.c3, 0.13);
      if (mode === "low") ctx.fillRect(A2.X(0), A2.T, A2.X(fc) - A2.X(0), A2.H);
      else if (mode === "high") ctx.fillRect(A2.X(fc), A2.T, A2.X(32) - A2.X(fc), A2.H);
      else { const hw = Math.max(0.5, fc / 2); ctx.fillRect(A2.X(6 - hw), A2.T, A2.X(6 + hw) - A2.X(6 - hw), A2.H); }
      ctx.restore();
      const bw = Math.max(1.5, A2.W / 129 * 0.7);
      xs.forEach((x, i) => { ctx.fillStyle = keep(x) ? COL.c2 : rgba(COL.c2, 0.25); const y = A2.Y(mags[i]); ctx.fillRect(A2.X(x) - bw / 2, y, bw, A2.Y(0) - y); });
      label(ctx, "phổ |f̂(ξ)| · vùng xanh = được giữ lại", A2.L + 8, A2.T + 2, { color: COL.c2, weight: 600 });
      A3.draw(ctx); A3.poly(ctx, ts, sig, { color: COL.ink, lw: 1, alpha: 0.18 }); A3.poly(ctx, ts, Array.from(re), { color: COL.c1, lw: 2.4 });
      label(ctx, "sau khi lọc", A3.L + 8, A3.T + 4, { color: COL.c1, weight: 600 });
      const desc = mode === "low" ? `giữ ξ ≤ ${fc.toFixed(1)} Hz` : mode === "high" ? `giữ ξ ≥ ${fc.toFixed(1)} Hz` : `giữ 6 ± ${Math.max(0.5, fc / 2).toFixed(1)} Hz`;
      $("#w5-stat").textContent = `${desc} · ${kept}/${N / 2 + 1} tần số`;
    } });
  }

  /* ---------- W6: Fourier 2D và nén ảnh ---------- */
  {
    const n = 128, NN = n * n, cA = $("#img-a"), cB = $("#img-b"), cC = $("#img-c");
    const CA = makeCanvas(cA), CB = makeCanvas(cB), CC = makeCanvas(cC);
    let img = new Float64Array(NN), Fre, Fim, mag, sorted, pct = 5, kind = "letter";
    function makeImage(k) {
      const oc = document.createElement("canvas"); oc.width = oc.height = n; const g = oc.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, n, n); g.fillStyle = "#000"; g.strokeStyle = "#000";
      if (k === "letter") { g.font = `bold 84px ${FX.FONT}`; g.textBaseline = "middle"; g.fillText("F", 10, 62); g.lineWidth = 6; g.beginPath(); g.arc(92, 40, 20, 0, TAU); g.stroke(); g.fillRect(70, 82, 44, 30); }
      else if (k === "face") { g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 52, 0, TAU); g.stroke(); g.beginPath(); g.arc(46, 50, 8, 0, TAU); g.arc(82, 50, 8, 0, TAU); g.fill(); g.beginPath(); g.arc(64, 66, 30, 0.15 * PI, 0.85 * PI); g.stroke(); }
      const d = g.getImageData(0, 0, n, n).data;
      for (let i = 0; i < NN; i++) img[i] = d[i * 4] / 255;
      if (k === "stripes") for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) img[y * n + x] = 0.5 + 0.25 * Math.sin(TAU * (8 * x + 3 * y) / n) + 0.25 * Math.sin(TAU * (-5 * x + 12 * y) / n);
      Fre = Float64Array.from(img); Fim = new Float64Array(NN); fft2(Fre, Fim, n);
      mag = new Float64Array(NN); for (let i = 0; i < NN; i++) mag[i] = Math.hypot(Fre[i], Fim[i]);
      // ảnh thực ⇒ |F(k)| = |F(−k)| về lý thuyết; dùng trung bình của cặp để luôn giữ/bỏ cả cặp cùng lúc
      for (let i = 0; i < NN; i++) { const y = i / n | 0, x = i % n, j = ((n - y) % n) * n + (n - x) % n; if (j > i) { const m = (mag[i] + mag[j]) / 2; mag[i] = mag[j] = m; } }
      sorted = Float64Array.from(mag).sort().reverse();
    }
    function blit(C, data, rgb) { const oc = document.createElement("canvas"); oc.width = oc.height = n; const g = oc.getContext("2d"), id = g.createImageData(n, n);
      for (let i = 0; i < NN; i++) { const [r, gg, b] = rgb(data, i); id.data[i * 4] = r; id.data[i * 4 + 1] = gg; id.data[i * 4 + 2] = b; id.data[i * 4 + 3] = 255; }
      g.putImageData(id, 0, 0); C.ctx.imageSmoothingEnabled = false; C.ctx.clearRect(0, 0, C.w, C.h); C.ctx.drawImage(oc, 0, 0, C.w, C.h); }
    function rgbOf(c, fb = [0, 0, 0]) { // "#rrggbb" hoặc "rgb(r, g, b[, a])" → [r, g, b]
      if (c[0] === "#") { const h = parseInt(c.slice(1), 16); return [h >> 16, h >> 8 & 255, h & 255]; }
      const m = c.match(/\d+(\.\d+)?/g); return m && !(m.length > 3 && +m[3] === 0) ? m.slice(0, 3).map(Number) : fb; }
    function render() {
      const K = Math.max(1, Math.round(NN * pct / 100)), thr = sorted[K - 1];
      const re = new Float64Array(NN), im = new Float64Array(NN); let kept = 0; for (let i = 0; i < NN; i++) if (mag[i] >= thr) { re[i] = Fre[i]; im[i] = Fim[i]; kept++; }
      fft2(re, im, n, true);
      const gray = (a, i) => { const v = Math.max(0, Math.min(1, a[i])) * 255; return [v, v, v]; };
      blit(CA, img, gray); blit(CC, re, gray);
      const lmax = Math.log(1 + sorted[0]);
      // màu phổ theo giao diện: nền canvas → mực (hệ số bị bỏ), nền → cam COL.c2 (hệ số được giữ)
      const bg = rgbOf(getComputedStyle(cB).backgroundColor, [255, 255, 255]), ink = rgbOf(COL.muted), keep = rgbOf(COL.c2);
      const lerp = (A, B, t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t];
      blit(CB, mag, (a, i) => { const y = i / n | 0, x = i % n, j = ((y + n / 2) % n) * n + (x + n / 2) % n, v = Math.log(1 + a[j]) / lmax;
        return a[j] >= thr ? lerp(bg, keep, Math.min(1, v * 1.4 + 0.25)) : lerp(bg, ink, 0.8 * v); });
      $("#w6-stat").textContent = `giữ ${kept.toLocaleString("vi-VN")} / ${NN.toLocaleString("vi-VN")} hệ số`;
      $("#img-c-cap").textContent = `Dựng lại từ ${pct < 1 ? pct.toFixed(2) : pct.toFixed(1)}% hệ số`;
    }
    bindRange("w6-k", v => (pct = 0.1 * Math.pow(1000, v / 100)).toFixed(pct < 1 ? 2 : 1) + "%", () => { if (mag) render(); });
    btnGroup("#w-img [data-im]", "im", k => { kind = k; makeImage(k); render(); });
    makeImage("letter"); render();
    register(cA, { resize() { CA.resize(); CB.resize(); CC.resize(); render(); }, step() {} });
    addEventListener("themechange", () => setTimeout(() => { if (mag) render(); }, 0)); // chờ CSS nền canvas đổi xong
  }

  /* ---------- W7: máy phân tích phổ âm thanh ---------- */
  {
    const cv = $("#aud-cv"), C = makeCanvas(cv); let actx = null, an = null, out = null, srcs = [], data = null, playing = "";
    const NAMES = { sine: "nốt La 220 Hz (sin)", square: "sóng vuông 220 Hz", sawtooth: "răng cưa 220 Hz", chord: "hợp âm Đô trưởng (262, 330, 392 Hz)" };
    function stop() { // giảm âm lượng trong ~30 ms rồi mới dừng để không nghe tiếng "tách"
      srcs.forEach(([o, g]) => { const t = actx.currentTime; g.gain.setTargetAtTime(0, t, 0.01); try { o.stop(t + 0.06); } catch (e) {} }); srcs = []; playing = ""; $("#w7-stat").textContent = "đã dừng"; }
    function play(kind) {
      if (kind === "stop" && !actx) return; // chưa phát gì thì không cần tạo AudioContext
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { $("#w7-stat").textContent = "trình duyệt không hỗ trợ âm thanh"; return; }
      if (!actx) { actx = new AC(); an = actx.createAnalyser(); an.fftSize = 8192; an.smoothingTimeConstant = 0.6; out = actx.createGain(); out.gain.value = 0.12; out.connect(an); an.connect(actx.destination); data = new Float32Array(an.frequencyBinCount); }
      actx.resume(); stop(); if (kind === "stop") return;
      const freqs = kind === "chord" ? [261.63, 329.63, 392.0] : [220];
      for (const fr of freqs) { const o = actx.createOscillator(), g = actx.createGain(); o.type = kind === "chord" ? "sine" : kind; o.frequency.value = fr; const vol = kind === "chord" ? 0.45 : kind === "sine" ? 0.9 : 0.35; g.gain.value = 0; g.gain.setTargetAtTime(vol, actx.currentTime, 0.01); o.connect(g).connect(out); o.start(); srcs.push([o, g]); }
      playing = kind; $("#w7-stat").textContent = "đang phát: " + NAMES[kind];
    }
    document.querySelectorAll("#w-audio [data-snd]").forEach(b => b.addEventListener("click", () => play(b.dataset.snd)));
    const ax = new Axes({ x0: 0, x1: 2000, y0: -110, y1: -10, xticks: [0, 220, 440, 660, 880, 1100, 1320, 1540, 1760, 1980], yticks: [-100, -70, -40], xlabel: "tần số (Hz)", ylabel: "dB", xgrid: true, pad: [14, 14, 24, 42] });
    register(cv, { resize() { C.resize(); }, step() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); ax.layout(C); ax.draw(ctx);
      if (!an || !playing) { label(ctx, "Bấm một nút bên dưới để phát âm thanh và xem phổ", ax.L + ax.W / 2, ax.T + ax.H / 2, { color: COL.muted, size: 14, align: "center" }); return; }
      an.getFloatFrequencyData(data); const bin = actx.sampleRate / an.fftSize, xs = [], ys = [];
      for (let i = 0; i * bin <= 2000; i++) { xs.push(i * bin); ys.push(Math.max(-110, isFinite(data[i]) ? data[i] : -110)); }
      ax.clip(ctx); ctx.beginPath(); ctx.moveTo(ax.X(0), ax.Y(-110)); xs.forEach((x, i) => ctx.lineTo(ax.X(x), ax.Y(ys[i]))); ctx.lineTo(ax.X(xs[xs.length - 1]), ax.Y(-110)); ctx.closePath();
      ctx.fillStyle = rgba(COL.c2, 0.2); ctx.fill(); ctx.restore(); ax.poly(ctx, xs, ys, { color: COL.c2, lw: 1.8 });
    } });
  }
});
