/* ==========================================================
   Bài 1 — Chuỗi Fourier: các widget tương tác
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\ca": "\\htmlClass{sym sym-a}{a_{#1}}",
    "\\cb": "\\htmlClass{sym sym-b}{b_{#1}}",
    "\\cS": "\\htmlClass{sym sym-S}{S_{#1}}",
    "\\cn": "\\htmlClass{sym sym-n}{n}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, arrow, label, rgba, Axes, piTicks, btnGroup, bindRange } = FX;
  const $ = s => document.querySelector(s);
  const SUB = n => String(n).split("").map(d => "₀₁₂₃₄₅₆₇₈₉"[d]).join("");
  const wrap = x => ((x + PI) % TAU + TAU) % TAU - PI;

  /* ---------- các hàm mẫu + hệ số tính số ---------- */
  const drawn = new Float64Array(256);
  for (let i = 0; i < 256; i++) { const x = -PI + (i + 0.5) * TAU / 256; drawn[i] = 0.9 * Math.exp(-(((x + 1.4) / 0.55) ** 2)) + (x > 0.6 && x < 2.2 ? -0.7 : 0) + 0.25 * Math.sin(3 * x); }
  const TG = {
    square: x => (wrap(x) >= 0 ? 1 : -1),
    saw: x => wrap(x) / PI,
    tri: x => 1 - 2 * Math.abs(wrap(x)) / PI,
    pulse: x => (Math.abs(wrap(x)) < PI / 4 ? 1 : 0),
    draw: x => drawn[Math.min(255, Math.floor((wrap(x) + PI) / TAU * 256))],
  };
  const YR = { square: [-1.5, 1.5], saw: [-1.5, 1.5], tri: [-1.5, 1.5], pulse: [-0.45, 1.35], draw: [-1.5, 1.5] };
  const M = 1024, cache = {};
  function coeffs(key, Nmax = 64, force = false) {
    if (cache[key] && !force) return cache[key];
    const a = new Float64Array(Nmax + 1), b = new Float64Array(Nmax + 1), f = TG[key];
    for (let k = 0; k < M; k++) { const x = -PI + (k + 0.5) * TAU / M, v = f(x);
      for (let n = 0; n <= Nmax; n++) { a[n] += v * Math.cos(n * x); b[n] += v * Math.sin(n * x); } }
    for (let n = 0; n <= Nmax; n++) { a[n] *= 2 / M; b[n] *= 2 / M; }
    return (cache[key] = { a, b });
  }
  const partial = (c, N) => x => { let s = c.a[0] / 2; for (let n = 1; n <= N; n++) s += c.a[n] * Math.cos(n * x) + c.b[n] * Math.sin(n * x); return s; };

  /* ---------- W1: một sóng sin ---------- */
  {
    const cv = $("#sine-cv"), C = makeCanvas(cv); let A = 1, n = 1, ph = 0, tau = 0;
    bindRange("w1-A", v => v.toFixed(2), v => A = v);
    bindRange("w1-n", v => v, v => n = v);
    bindRange("w1-p", v => (v < 0 ? "−" : "") + Math.abs(v).toFixed(2), v => ph = v);
    const ax = new Axes({ x0: 0, x1: 2 * TAU, y0: -1.35, y1: 1.35, xticks: (a, b) => piTicks(a, b, PI), yticks: [-1, 0, 1], xlabel: "x",
      rect: C => ({ x: C.h * 0.95, y: 0, w: C.w - C.h * 0.95, h: C.h }) });
    register(cv, { resize() { C.resize(); }, step(dt) {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); ax.layout(C); ax.draw(ctx);
      tau = (tau + dt * 0.9) % (2 * TAU);
      const s = ax.H / (ax.y1 - ax.y0), cx = h * 0.47, cy = ax.Y(0), th = n * tau + ph, px = cx + A * s * Math.cos(th), py = cy - A * s * Math.sin(th);
      ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - 1.25 * s, cy); ctx.lineTo(cx + 1.25 * s, cy); ctx.moveTo(cx, cy - 1.25 * s); ctx.lineTo(cx, cy + 1.25 * s); ctx.stroke();
      ctx.strokeStyle = rgba(COL.c3, 0.6); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, A * s, 0, TAU); ctx.stroke();
      arrow(ctx, cx, cy, px - cx, py - cy, COL.ink, 2, 8);
      ax.fn(ctx, x => A * Math.sin(n * x + ph), { color: COL.c3, lw: 2.5 });
      const qx = ax.X(tau), qy = ax.Y(A * Math.sin(th));
      ctx.setLineDash([4, 4]); ctx.strokeStyle = COL.red; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(qx, qy); ctx.stroke(); ctx.setLineDash([]);
      for (const [x, y] of [[px, py], [qx, qy]]) { ctx.fillStyle = COL.red; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); }
      $("#w1-stat").textContent = `y = ${A.toFixed(2)}·sin(${n}x ${ph < 0 ? "−" : "+"} ${Math.abs(ph).toFixed(2)})`;
    } });
  }

  /* ---------- W2: bàn trộn sóng (+ âm thanh) ---------- */
  {
    const K = 8, b = new Float64Array(K + 1), HUESET = { light: ["#2a78d6", "#e0782b", "#2fa36b", "#8b5cf6", "#d64545", "#0f9b8e", "#b8890b", "#c2410c"],
      dark: ["#4cc9f0", "#ffa94d", "#5be37d", "#b794ff", "#ff5d8f", "#2ee6c5", "#ffd84d", "#ff8a5c"],
      academia: ["#2f5d8a", "#b25a1e", "#4f7a3a", "#6f4a8e", "#a3352b", "#2f7f73", "#9a7212", "#8a5a3c"] }, hue = i => HUESET[FX.theme][i];
    const grid = $("#mix-sliders"), inputs = [];
    for (let n = 1; n <= K; n++) {
      const col = document.createElement("div"); col.className = "col"; col.style.setProperty("--c", hue(n - 1)); addEventListener("themechange", () => col.style.setProperty("--c", hue(n - 1)));
      col.innerHTML = `<label><span class="sym-b">b${SUB(n)}</span><input type="range" min="-1.3" max="1.3" step="0.01" value="0"><output>0</output></label>`;
      grid.appendChild(col); const inp = col.querySelector("input"), out = col.querySelector("output");
      inp.addEventListener("input", () => { b[n] = +inp.value; out.textContent = b[n].toFixed(2); updWave(); }); inputs[n] = [inp, out];
    }
    const PRE = { square: n => (n % 2 ? 4 / (PI * n) : 0), saw: n => 2 / (PI * n) * (n % 2 ? 1 : -1), tri: n => (n % 2 ? 8 / (PI * PI * n * n) * ((n - 1) / 2 % 2 ? -1 : 1) : 0), one: n => (n === 1 ? 1 : 0), zero: () => 0 };
    function preset(p) { for (let n = 1; n <= K; n++) { b[n] = PRE[p](n); inputs[n][0].value = b[n]; inputs[n][1].textContent = b[n].toFixed(2); } updWave(); }
    document.querySelectorAll("#w-mix [data-preset]").forEach(bt => bt.addEventListener("click", () => preset(bt.dataset.preset)));
    // âm thanh
    let actx = null, osc = null, gain = null;
    function wave() { const re = new Float32Array(K + 1), im = new Float32Array(K + 1); for (let n = 1; n <= K; n++) im[n] = b[n]; return actx.createPeriodicWave(re, im); }
    function updWave() { if (!osc) return; const on = [...b].some(v => Math.abs(v) > 1e-6);
      if (on) osc.setPeriodicWave(wave()); gain.gain.setTargetAtTime(on ? 0.12 : 0, actx.currentTime, 0.03); } // mọi bₙ = 0 → im lặng
    $("#mix-play").addEventListener("click", e => {
      const btn = e.currentTarget;
      if (osc) { gain.gain.setTargetAtTime(0, actx.currentTime, 0.05); const o = osc; setTimeout(() => o.stop(), 200); osc = null; btn.textContent = "🔊 Nghe thử"; return; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { btn.textContent = "Trình duyệt không hỗ trợ âm thanh"; return; }
      actx = actx || new AC(); if (actx.state === "suspended") actx.resume(); if (![...b].some(v => Math.abs(v) > 1e-6)) preset("square");
      osc = actx.createOscillator(); gain = actx.createGain(); gain.gain.value = 0; osc.frequency.value = 220; osc.setPeriodicWave(wave());
      osc.connect(gain).connect(actx.destination); osc.start(); gain.gain.setTargetAtTime(0.12, actx.currentTime, 0.05); btn.textContent = "⏹ Dừng";
    });
    preset("square");
    const cv = $("#mix-cv"), C = makeCanvas(cv);
    const ax = new Axes({ x0: -TAU, x1: TAU, y0: -1.6, y1: 1.6, xticks: (a, c) => piTicks(a, c, PI), yticks: [-1, 0, 1], xlabel: "x" });
    register(cv, { resize() { C.resize(); }, step() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); ax.layout(C); ax.draw(ctx); let cnt = 0;
      for (let n = 1; n <= K; n++) if (Math.abs(b[n]) > 1e-3) { cnt++; ax.fn(ctx, x => b[n] * Math.sin(n * x), { color: hue(n - 1), lw: 1.4, alpha: 0.45 }); }
      ax.fn(ctx, x => { let s = 0; for (let n = 1; n <= K; n++) s += b[n] * Math.sin(n * x); return s; }, { color: COL.ink, lw: 2.8 });
      $("#w2-stat").textContent = `${cnt} sóng thành phần`;
    } });
  }

  /* ---------- W3: máy đo độ giống ---------- */
  {
    const cv = $("#det-cv"), C = makeCanvas(cv); let tg = "square", bs = "sin", n = 1;
    bindRange("w3-n", v => v, v => n = v);
    btnGroup("#w-detect [data-tg]", "tg", v => tg = v);
    btnGroup("#w-detect [data-bs]", "bs", v => bs = v);
    const top = new Axes({ x0: -PI, x1: PI, y0: -1.5, y1: 1.5, xticks: piTicks, yticks: [-1, 0, 1], rect: C => ({ x: 0, y: 0, w: C.w, h: C.h * 0.5 }), pad: [14, 12, 22, 38] });
    const bot = new Axes({ x0: -PI, x1: PI, y0: -1.3, y1: 1.3, xticks: piTicks, yticks: [-1, 0, 1], xlabel: "x", rect: C => ({ x: 0, y: C.h * 0.5, w: C.w, h: C.h * 0.5 }), pad: [14, 12, 24, 38] });
    register(cv, { resize() { C.resize(); }, step() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); top.layout(C); bot.layout(C); top.draw(ctx); bot.draw(ctx);
      const f = TG[tg], g = bs === "sin" ? x => Math.sin(n * x) : x => Math.cos(n * x), p = x => f(x) * g(x), gc = bs === "sin" ? COL.c2 : COL.c1;
      top.fn(ctx, f, { color: COL.ink, lw: 2.5 }); top.fn(ctx, g, { color: gc, lw: 2 });
      bot.fn(ctx, x => Math.max(0, p(x)), { fill: rgba(COL.c3, 0.28) }); bot.fn(ctx, x => Math.min(0, p(x)), { fill: rgba(COL.red, 0.25) });
      bot.fn(ctx, p, { color: COL.ink, lw: 1.6 });
      const nm = `${bs}(${n}x)`; label(ctx, "f(x)  và  " + nm, top.L + 8, top.T + 12, { color: COL.ink, weight: 600 });
      label(ctx, "f(x) · " + nm, bot.L + 8, bot.T + 12, { color: COL.ink, weight: 600 });
      let S = 0; const Ns = 4000; for (let k = 0; k < Ns; k++) S += p(-PI + (k + 0.5) * TAU / Ns); S *= TAU / Ns / PI;
      const sym = bs === "sin" ? "b" : "a", cls = bs === "sin" ? "sym-b" : "sym-a";
      $("#w3-stat").textContent = `${sym}${SUB(n)} = ${S.toFixed(3)}`;
      let msg;
      if (bs === "sin" && n === 0) msg = "sin(0·x) = 0 ở mọi nơi, nên không đo được gì. Hãy chọn n ≥ 1.";
      else if (Math.abs(S) < 0.005) msg = `≈ 0: phần xanh và phần đỏ triệt tiêu nhau. Hàm f <b>không chứa</b> sóng ${nm}.`;
      else msg = `Hàm f có chứa sóng ${nm} với hệ số <b>${S.toFixed(3)}</b>.` + (bs === "cos" && n === 0 ? " (Với n = 0, a₀/2 là giá trị trung bình của f.)" : "");
      $("#w3-read").innerHTML = `<span class="${cls}"><b>${sym}${SUB(n)}</b></span> = (1/π)∫ f(x)·${nm} dx = <b>${S.toFixed(3)}</b>. ${msg}`;
    } });
  }

  /* ---------- W4: tổng riêng + phổ + tự vẽ ---------- */
  {
    const cv = $("#par-cv"), C = makeCanvas(cv); let tg = "square", N = 5, drawing = false, lastI = -1, lastY = 0;
    bindRange("w4-N", v => v, v => N = v);
    btnGroup("#w-partial [data-pt]", "pt", v => { tg = v; cv.style.cursor = v === "draw" ? "crosshair" : "default"; cv.classList.toggle("touch-draw", v === "draw"); });
    const top = new Axes({ x0: -PI, x1: PI, y0: -1.5, y1: 1.5, xticks: piTicks, rect: C => ({ x: 0, y: 0, w: C.w, h: C.h * 0.62 }), pad: [14, 12, 22, 38], xlabel: "x" });
    const bot = new Axes({ x0: -0.7, x1: 40.7, y0: 0, y1: 1.4, xticks: [0, 5, 10, 15, 20, 25, 30, 35, 40], rect: C => ({ x: 0, y: C.h * 0.62, w: C.w, h: C.h * 0.38 }), pad: [16, 12, 24, 38], xlabel: "tần số n" });
    function paint(e) {
      const r = cv.getBoundingClientRect(), x = top.invX(e.clientX - r.left), y = Math.max(-1.4, Math.min(1.4, top.invY(e.clientY - r.top)));
      const i = Math.max(0, Math.min(255, Math.floor((x + PI) / TAU * 256)));
      if (lastI < 0) drawn[i] = y; else { const a = Math.min(lastI, i), bb = Math.max(lastI, i); for (let k = a; k <= bb; k++) { const t = bb === a ? 1 : (k - lastI) / (i - lastI); drawn[k] = lastY + (y - lastY) * t; } }
      lastI = i; lastY = y; coeffs("draw", 64, true);
    }
    cv.addEventListener("pointerdown", e => { if (tg !== "draw") return; drawing = true; lastI = -1; cv.setPointerCapture(e.pointerId); paint(e); });
    cv.addEventListener("pointermove", e => { if (drawing) paint(e); });
    ["pointerup", "pointercancel"].forEach(t => cv.addEventListener(t, () => { drawing = false; }));
    register(cv, { resize() { C.resize(); }, step() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); [top.y0, top.y1] = YR[tg]; top.layout(C); bot.layout(C);
      const c = coeffs(tg), f = TG[tg], S = partial(c, N);
      top.draw(ctx); top.fn(ctx, f, { color: COL.ink, lw: 2.2, alpha: 0.55 }); top.fn(ctx, S, { color: COL.c4, lw: 2.6 });
      let err = 0; for (let k = 0; k < 512; k++) { const x = -PI + (k + 0.5) * TAU / 512; err += (f(x) - S(x)) ** 2; } err = Math.sqrt(err / 512);
      label(ctx, `S${SUB(N)}(x)`, top.L + 8, top.T + 12, { color: COL.c4, weight: 700 });
      if (tg === "draw") label(ctx, "✏️ kéo chuột trên vùng này để vẽ f(x)", top.L + top.W - 8, top.T + 12, { color: COL.muted, align: "right" });
      const amps = []; for (let n = 0; n <= 40; n++) amps.push(n === 0 ? Math.abs(c.a[0] / 2) : Math.hypot(c.a[n], c.b[n]));
      bot.y1 = Math.max(0.2, Math.max(...amps) * 1.15); bot.yticks = FX.autoTicks(0, bot.y1, 2); bot.draw(ctx);
      const bw = Math.max(2, bot.W / 41 * 0.6);
      amps.forEach((A, n) => { ctx.fillStyle = n <= N ? COL.c4 : rgba(COL.c4, 0.18); const x = bot.X(n), y = bot.Y(A); ctx.fillRect(x - bw / 2, y, bw, bot.Y(0) - y); });
      $("#w4-stat").textContent = `N = ${N} · sai số RMS = ${err.toFixed(3)}`;
    } });
  }

  /* ---------- W5: bánh răng Fourier (1D) ---------- */
  {
    const cv = $("#epi-cv"), C = makeCanvas(cv); let tg = "square", K = 4, tau = 0, hist = [];
    bindRange("w5-K", v => v, v => { K = v; hist = []; });
    btnGroup("#w-epi [data-et]", "et", v => { tg = v; hist = []; });
    function terms() { const c = coeffs(tg), out = []; for (let n = 1; n <= 64 && out.length < K; n++) { const A = Math.hypot(c.a[n], c.b[n]); if (A > 1e-3) out.push({ n, A, ph: Math.atan2(c.a[n], c.b[n]) }); } return out; }
    register(cv, { resize() { C.resize(); hist = []; }, step(dt) {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); tau += dt * 1.1;
      const s = (h / 2 - 22) / 1.35, cx = Math.min(w * 0.22, h * 0.55), cy = h / 2, x0 = cx + 1.45 * s, T = terms();
      let px = cx, py = cy;
      for (const t of T) { const r = t.A * s, th = t.n * tau + t.ph;
        ctx.strokeStyle = rgba(COL.c4, 0.35); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.stroke();
        const nx = px + r * Math.cos(th), ny = py - r * Math.sin(th); ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke(); px = nx; py = ny; }
      hist.unshift([tau, py]); const PX = 110; // px trên một đơn vị tau: vị trí theo thời gian, không theo số khung hình
      const hx = t => x0 + (tau - t) * PX; while (hist.length > 2 && hx(hist[hist.length - 2][0]) > w) hist.pop();
      ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(w, cy); ctx.stroke();
      // hàm gốc mờ + sóng vẽ ra
      ctx.strokeStyle = rgba(COL.ink, 0.25); ctx.lineWidth = 2; ctx.beginPath();
      hist.forEach(([t], i) => { const x = hx(t), y = cy - TG[tg](t) * s; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
      ctx.strokeStyle = COL.c4; ctx.lineWidth = 2.4; ctx.beginPath(); hist.forEach(([t, y], i) => { const x = hx(t); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
      ctx.setLineDash([4, 4]); ctx.strokeStyle = COL.red; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x0, py); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = COL.red; ctx.beginPath(); ctx.arc(px, py, 4.5, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x0, py, 4.5, 0, TAU); ctx.fill();
      $("#w5-stat").textContent = `${T.length} vòng tròn: n = ${T.map(t => t.n).join(", ")}`;
    } });
  }

  /* ---------- W6: vẽ bằng vòng tròn (2D) ---------- */
  {
    const cv = $("#draw-cv"), C = makeCanvas(cv), MP = 256; let K = 40, showC = true, curve = [], terms = [], c0 = [0, 0], tau = 0, trace = [], drawing = false, stroke = [];
    bindRange("w6-K", v => v, v => { K = v; trace = []; });
    $("#w6-circ").addEventListener("change", e => showC = e.target.checked);
    function resample(pts, closed = true) {
      const P = closed ? [...pts, pts[0]] : pts, L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
      const tot = L[L.length - 1], out = []; let j = 1;
      for (let k = 0; k < MP; k++) { const s = tot * k / MP; while (j < L.length - 1 && L[j] < s) j++; const t = (s - L[j - 1]) / (L[j] - L[j - 1] || 1); out.push([P[j - 1][0] + (P[j][0] - P[j - 1][0]) * t, P[j - 1][1] + (P[j][1] - P[j - 1][1]) * t]); }
      return out;
    }
    function setCurve(pts) {
      curve = resample(pts); const re = new Float64Array(MP), im = new Float64Array(MP); curve.forEach(([x, y], k) => { re[k] = x; im[k] = y; });
      FX.fft(re, im); terms = [];
      for (let i = 0; i < MP; i++) { const m = i < MP / 2 ? i : i - MP, cr = re[i] / MP, ci = im[i] / MP; if (m === 0) c0 = [cr, ci]; else terms.push({ m, cr, ci, r: Math.hypot(cr, ci) }); }
      terms.sort((a, b) => b.r - a.r); trace = []; tau = 0;
    }
    const PRE = {
      heart: () => { const p = []; for (let i = 0; i < 400; i++) { const t = i / 400 * TAU; p.push([16 * Math.sin(t) ** 3 / 19, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 19 - 0.08]); } return p; },
      star: () => { const p = []; for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 0.36 : 0.85; p.push([r * Math.cos(a), r * Math.sin(a) + 0.05]); } return p; },
      square: () => [[-0.65, -0.65], [0.65, -0.65], [0.65, 0.65], [-0.65, 0.65]],
    };
    btnGroup("#w-draw [data-dp]", "dp", v => setCurve(PRE[v]()));
    setCurve(PRE.heart());
    const S = () => Math.min(C.w, C.h) / 2 * 0.92, toN = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - C.w / 2) / S(), (e.clientY - r.top - C.h / 2) / S()]; };
    cv.style.cursor = "crosshair"; cv.classList.add("touch-draw");
    cv.addEventListener("pointerdown", e => { drawing = true; stroke = [toN(e)]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => { if (drawing) stroke.push(toN(e)); });
    ["pointerup", "pointercancel"].forEach(t => cv.addEventListener(t, () => { if (!drawing) return; drawing = false; if (stroke.length > 15) { setCurve(stroke); document.querySelectorAll("#w-draw [data-dp]").forEach(b => b.classList.remove("on")); } stroke = []; }));
    register(cv, { resize() { C.resize(); trace = []; }, step(dt) {
      const { ctx, w, h } = C, s = S(), X = v => w / 2 + v * s, Y = v => h / 2 + v * s; ctx.clearRect(0, 0, w, h);
      if (drawing) { ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.5; ctx.beginPath(); stroke.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke();
        label(ctx, "thả chuột để máy tính vẽ lại", 12, 22, { color: COL.c2, weight: 600 }); return; }
      ctx.setLineDash([3, 5]); ctx.strokeStyle = rgba(COL.ink, 0.25); ctx.lineWidth = 1.5; ctx.beginPath(); curve.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
      const prev = tau; tau += dt / 9; if (tau >= 1) { tau -= 1; trace = []; }
      let px = c0[0], py = c0[1]; const kk = Math.min(K, terms.length);
      for (let i = 0; i < kk; i++) { const t = terms[i], a = TAU * t.m * tau, nx = px + t.cr * Math.cos(a) - t.ci * Math.sin(a), ny = py + t.cr * Math.sin(a) + t.ci * Math.cos(a);
        if (showC && t.r * s > 0.8) { ctx.strokeStyle = rgba(COL.c4, 0.22); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(X(px), Y(py), t.r * s, 0, TAU); ctx.stroke(); }
        ctx.strokeStyle = rgba(COL.ink, 0.55); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(px), Y(py)); ctx.lineTo(X(nx), Y(ny)); ctx.stroke(); px = nx; py = ny; }
      trace.push([px, py]);
      ctx.strokeStyle = COL.c4; ctx.lineWidth = 2.6; ctx.lineJoin = "round"; ctx.beginPath(); trace.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke();
      ctx.fillStyle = COL.red; ctx.beginPath(); ctx.arc(X(px), Y(py), 4.5, 0, TAU); ctx.fill();
      $("#w6-stat").textContent = `${kk} / ${terms.length} kim`;
    } });
  }

  /* ---------- W7: phương trình nhiệt ---------- */
  {
    const cv = $("#heat-cv"), C = makeCanvas(cv), NM = 60; let prof = "pulse", b = new Float64Array(NM + 1), t = 0, playing = false;
    const PROF = { pulse: x => (Math.abs(x - PI / 2) < 0.35 ? 1 : 0), step: x => (x < PI / 2 ? 1 : 0),
      rough: x => 0.6 * Math.sin(x) + 0.25 * Math.sin(7 * x) + 0.18 * Math.sin(13 * x) + 0.12 * Math.sin(23 * x) };
    function setProf(p) { prof = p; t = 0; b = new Float64Array(NM + 1); const Ms = 2048;
      for (let k = 0; k < Ms; k++) { const x = (k + 0.5) * PI / Ms, v = PROF[p](x); for (let n = 1; n <= NM; n++) b[n] += v * Math.sin(n * x); }
      for (let n = 1; n <= NM; n++) b[n] *= 2 / Ms; }
    setProf("pulse");
    btnGroup("#w-heat [data-hp]", "hp", setProf);
    const playBtn = $("#heat-play");
    playBtn.addEventListener("click", () => { playing = !playing; if (playing && t > 2.4) t = 0; playBtn.textContent = playing ? "⏸ Dừng" : "▶ Chạy"; });
    $("#heat-reset").addEventListener("click", () => { t = 0; });
    const u = x => { let s = 0; for (let n = 1; n <= NM; n++) s += b[n] * Math.exp(-n * n * t) * Math.sin(n * x); return s; };
    const top = new Axes({ x0: 0, x1: PI, y0: -0.35, y1: 1.25, xticks: piTicks, xlabel: "vị trí x dọc thanh", yticks: [0, 0.5, 1], rect: C => ({ x: 0, y: 0, w: C.w, h: C.h * 0.6 }), pad: [14, 16, 22, 38] });
    const bot = new Axes({ x0: 0.3, x1: 30.7, y0: 0, y1: 1, xticks: [1, 5, 10, 15, 20, 25, 30], rect: C => ({ x: 0, y: C.h * 0.6, w: C.w, h: C.h * 0.4 }), pad: [16, 16, 24, 38], xlabel: "tần số n" });
    register(cv, { resize() { C.resize(); }, step(dt) {
      if (playing) { t += dt * 0.06; if (t > 2.5) { playing = false; playBtn.textContent = "▶ Chạy"; } }
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); top.layout(C); bot.layout(C); top.draw(ctx);
      // dải màu nhiệt dưới đường cong
      top.fn(ctx, x => Math.max(0, u(x)), { fill: rgba(COL.red, 0.12), n: 300 });
      top.fn(ctx, PROF[prof], { color: COL.ink, lw: 1.5, dash: [4, 4], alpha: 0.45 });
      top.fn(ctx, u, { color: COL.red, lw: 2.6, n: 300 });
      label(ctx, "nhiệt độ u(x, t)", top.L + 8, top.T + 12, { color: COL.red, weight: 600 });
      const amps = []; for (let n = 1; n <= 30; n++) amps.push(Math.abs(b[n]) * Math.exp(-n * n * t));
      let m0 = 0; for (let n = 1; n <= 30; n++) m0 = Math.max(m0, Math.abs(b[n])); bot.y1 = m0 * 1.15 || 1; bot.yticks = [0]; bot.draw(ctx);
      const bw = Math.max(2, bot.W / 31 * 0.6);
      amps.forEach((A, i) => { const n = i + 1, x = bot.X(n), y0 = bot.Y(0), y = bot.Y(A);
        ctx.fillStyle = rgba(COL.c2, 0.15); ctx.fillRect(x - bw / 2, bot.Y(Math.abs(b[n])), bw, y0 - bot.Y(Math.abs(b[n])));
        ctx.fillStyle = COL.c2; ctx.fillRect(x - bw / 2, y, bw, y0 - y); });
      label(ctx, "biên độ |bₙ|·e^(−n²t)  (phần mờ: lúc đầu)", bot.L + 8, bot.T + 4, { color: COL.c2, weight: 600 });
      $("#w7-stat").textContent = `t = ${t.toFixed(3)}`;
    } });
  }
});
