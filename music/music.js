/* ==========================================================
   Âm nhạc và Toán học — các mô phỏng (có tiếng, dùng Web Audio)
   1. tần số và bàn phím         5. thang N phần bằng nhau
   2. tỉ số và tiếng phách       6. đồng hồ ℤ₁₂
   3. hoạ âm, âm sắc             7. nhịp Euclid
   4. vòng quãng năm
   Quy ước màu: f xanh dương · r cam · n tím · cent xanh lá
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\cf": "\\htmlClass{sym sym-f}{f}",
    "\\cr": "\\htmlClass{sym sym-r}{r}",
    "\\cn": "\\htmlClass{sym sym-n}{n}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 1) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const sgn = (x, d = 2) => (x >= 0 ? "+" : "−") + vn(Math.abs(x), d);
  const cents = r => 1200 * Math.log2(r);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const seg = (ctx, x0, y0, x1, y1, col, lw = 1.5, dash) => { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); };
  const LET = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
  const VN = ["Đô", "Đô♯", "Rê", "Mi♭", "Mi", "Fa", "Fa♯", "Son", "La♭", "La", "Si♭", "Si"];
  const C4 = 440 * 2 ** (-9 / 12);
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.draw(C.ctx, C.w, C.h); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h); } });
    fit(); C.resize(); return C;
  }
  const pos = (cv, e) => { const R = cv.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; };

  /* ---------- âm thanh ---------- */
  let AC = null, master = null;
  const audio = () => { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.5; master.connect(AC.destination); }
    if (AC.state === "suspended") AC.resume(); return AC; };
  const waves = new Map();
  const waveOf = amps => { const key = amps.map(a => a.toFixed(3)).join(","); if (waves.has(key)) return waves.get(key);
    const re = new Float32Array(amps.length + 1), im = new Float32Array(amps.length + 1); amps.forEach((a, i) => im[i + 1] = a);
    const w = AC.createPeriodicWave(re, im); waves.set(key, w); return w; };
  // phát một nốt: tần số f, các hệ số hoạ âm amps, bắt đầu sau `at` giây, dài `dur` giây, âm lượng g
  function tone(f, { amps = [1], at = 0, dur = 1.2, g = 0.25 } = {}) {
    const ac = audio(), t0 = ac.currentTime + 0.02 + at, o = ac.createOscillator(), v = ac.createGain();
    if (amps.length === 1) o.type = "sine"; else o.setPeriodicWave(waveOf(amps));
    o.frequency.value = f; v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(g, t0 + 0.03);
    v.gain.setValueAtTime(g, t0 + Math.max(0.05, dur - 0.25)); v.gain.exponentialRampToValueAtTime(0.0005, t0 + dur);
    o.connect(v).connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function click(strong) { const ac = audio(), t0 = ac.currentTime + 0.01, o = ac.createOscillator(), v = ac.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(strong ? 900 : 1500, t0); o.frequency.exponentialRampToValueAtTime(strong ? 420 : 1100, t0 + 0.08);
    const g = strong ? 0.5 : 0.08; v.gain.setValueAtTime(g, t0); v.gain.exponentialRampToValueAtTime(0.0005, t0 + (strong ? 0.14 : 0.05));
    o.connect(v).connect(master); o.start(t0); o.stop(t0 + 0.2); }
  const SOFT = [1, 0.45, 0.25, 0.14, 0.08];

  /* ---------- 1. tần số và bàn phím ---------- */
  (() => {
    let lf = Math.log2(440), keys = [];
    const LO = -36, HI = 24; // A1 … A6, tính theo nửa cung từ A4
    const C = canvas("tone-cv", [280, 300], {
      draw(ctx, w, h) {
        const f = 2 ** lf, wy = 70, amp = 44, T = 0.01;
        seg(ctx, 10, wy, w - 10, wy, COL.grid, 1);
        ctx.beginPath(); for (let i = 0; i <= 600; i++) { const x = 10 + (w - 20) * i / 600, y = wy - amp * Math.sin(TAU * f * T * i / 600); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = COL.c1; ctx.lineWidth = 2; ctx.stroke();
        label(ctx, "10 mili giây", w - 12, wy + amp + 16, { align: "right", size: 11, color: COL.muted });
        // bàn phím: phím trắng chia đều; vị trí theo log tần số
        const kx = 10, kw = w - 20, ky = 150, kh = h - ky - 30, whites = [];
        for (let s = LO; s <= HI; s++) { const pc = ((s + 9) % 12 + 12) % 12; if (![1, 3, 6, 8, 10].includes(pc)) whites.push(s); }
        const ww = kw / whites.length, X = s => { // tâm phím theo chỉ số nửa cung
          const i = whites.indexOf(s); if (i >= 0) return kx + (i + 0.5) * ww; return (X(s - 1) + X(s + 1)) / 2; };
        keys = [];
        whites.forEach((s, i) => { ctx.fillStyle = "#fbf8f1"; ctx.fillRect(kx + i * ww, ky, ww, kh); ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.strokeRect(kx + i * ww, ky, ww, kh);
          keys.push([s, kx + i * ww, ky, ww, kh, false]); });
        for (let s = LO; s <= HI; s++) { const pc = ((s + 9) % 12 + 12) % 12; if (![1, 3, 6, 8, 10].includes(pc)) continue; const x = X(s), bw = ww * 0.62;
          ctx.fillStyle = "#2b2722"; ctx.fillRect(x - bw / 2, ky, bw, kh * 0.6); keys.push([s, x - bw / 2, ky, bw, kh * 0.6, true]); }
        for (let s = LO; s <= HI; s++) if ((((s + 9) % 12) + 12) % 12 === 0) label(ctx, "C" + (4 + Math.floor((s + 9) / 12)), X(s), ky + kh - 6, { align: "center", size: w < 560 ? 8 : 10, color: COL.muted });
        // con trỏ tần số
        const sv = 12 * (lf - Math.log2(440)), s0 = Math.floor(sv), fr = sv - s0, mx = clamp(X(clamp(s0, LO, HI)) + (X(clamp(s0 + 1, LO, HI)) - X(clamp(s0, LO, HI))) * fr, kx, kx + kw);
        seg(ctx, mx, ky - 24, mx, ky + kh, COL.red, 2.4);
        ctx.beginPath(); ctx.moveTo(mx - 6, ky - 30); ctx.lineTo(mx + 6, ky - 30); ctx.lineTo(mx, ky - 22); ctx.closePath(); ctx.fillStyle = COL.red; ctx.fill();
        // trục tần số: mỗi quãng tám rộng như nhau
        [55, 110, 220, 440, 880, 1760].forEach(F => { const s = 12 * Math.log2(F / 440); label(ctx, F + " Hz", X(s), ky - 8, { align: "center", size: w < 560 ? 9 : 11, color: COL.c1, weight: 600 }); });
        const n = Math.round(sv), pc = ((n + 9) % 12 + 12) % 12, oct = 4 + Math.floor((n + 9) / 12), dc = 100 * (sv - n);
        setHTML($("w1-stat"), `f = ${vn(f, 1)} Hz · gần ${LET[pc]}${oct} (${VN[pc]}) ${sgn(dc, 0)} cent`);
      },
    });
    const out = $("w1-f-out"), el = $("w1-f");
    bindRange("w1-f", x => vn(2 ** x, 1) + " Hz", v => lf = v);
    $("w1-play").addEventListener("click", () => tone(2 ** lf, { dur: 1.2, g: 0.3 }));
    C.cv.addEventListener("pointerdown", e => { const [x, y] = pos(C.cv, e);
      const hit = keys.filter(k => x >= k[1] && x <= k[1] + k[3] && y >= k[2] && y <= k[2] + k[4]).sort((a, b) => b[5] - a[5])[0]; if (!hit) return;
      lf = Math.log2(440) + hit[0] / 12; el.value = lf; out.textContent = vn(2 ** lf, 1) + " Hz"; tone(2 ** lf, { dur: 0.9, g: 0.3 }); });
    C.cv.style.cursor = "pointer";
  })();

  /* ---------- 2. tỉ số và tiếng phách ---------- */
  (() => {
    let p = 3, q = 2, d = 0, clock = 0;
    const F1 = 220;
    canvas("ratio-cv", [320, 340], {
      step(dt) { clock += dt; },
      draw(ctx, w, h) {
        const r = p / q * 2 ** (d / 1200), f2 = F1 * r, beat = Math.abs(q * f2 - p * F1);
        const rows = [[0.17, F1, COL.c1, "f₁ = " + F1 + " Hz"], [0.42, f2, COL.c2, "f₂ = " + vn(f2, 1) + " Hz"]], A = h * 0.08;
        const win = d && p === 1 && q === 1 ? clamp(2.2 / Math.max(beat, 0.5), 0.03, 1.5) : d ? 0.05 : 2 * q / F1 * 1.0001 + 0.0001;
        const t0 = d ? clock * 0.05 : 0, N = Math.min(3000, Math.max(600, win * F1 * 30));
        rows.forEach(([yy, f, col, t]) => { const y0 = h * yy; seg(ctx, 10, y0, w - 10, y0, COL.grid, 1);
          if (win < 0.1) { ctx.beginPath(); for (let i = 0; i <= N; i++) { const x = 10 + (w - 20) * i / N, y = y0 - A * Math.sin(TAU * f * (t0 + win * i / N)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
            ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke(); }
          else { ctx.fillStyle = rgba(col, 0.35); ctx.fillRect(10, y0 - A, w - 20, 2 * A); }
          label(ctx, t, 12, y0 - A - 6, { size: 12, weight: 700, color: col }); });
        const y0 = h * 0.76, B = h * 0.15; seg(ctx, 10, y0, w - 10, y0, COL.grid, 1);
        ctx.beginPath(); for (let i = 0; i <= N; i++) { const t = t0 + win * i / N, x = 10 + (w - 20) * i / N, y = y0 - B / 2 * (Math.sin(TAU * F1 * t) + Math.sin(TAU * f2 * t)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = COL.c4; ctx.lineWidth = win < 0.1 ? 2 : 0.8; ctx.stroke();
        if (p === 1 && q === 1 && d) { ctx.beginPath(); for (let i = 0; i <= 300; i++) { const t = t0 + win * i / 300, x = 10 + (w - 20) * i / 300; ctx.lineTo(x, y0 - B * Math.abs(Math.cos(PI * (f2 - F1) * t))); }
          ctx.strokeStyle = COL.red; ctx.lineWidth = 2; ctx.stroke(); }
        label(ctx, "tổng hai dao động", 12, y0 - B - 6, { size: 12, weight: 700, color: COL.c4 });
        label(ctx, win >= 0.1 ? vn(win, 2) + " giây" : vn(win * 1000, 1) + " mili giây", w - 12, h - 6, { align: "right", size: 11, color: COL.muted });
        if (!d && !(p === 1 && q === 1)) label(ctx, `lặp lại sau ${q} chu kỳ của f₁ = ${p} chu kỳ của f₂`, w / 2, h - 6, { align: "center", size: 12, color: COL.ink, weight: 600 });
        setHTML($("w2-stat"), `${p} : ${q} = ${vn(cents(p / q), 2)} cent${d ? ` ${sgn(d, 0)} · phách ${vn(beat, 2)} lần/giây` : ""}`);
      },
    });
    btnGroup("#w-ratio [data-r]", "r", v => { [p, q] = v.split("/").map(Number); });
    bindRange("w2-d", x => sgn(x, 0) + " cent", v => d = v);
    $("w2-play").addEventListener("click", () => { const f2 = F1 * p / q * 2 ** (d / 1200);
      tone(F1, { amps: SOFT, dur: 2.6, g: 0.16 }); tone(f2, { amps: SOFT, dur: 2.6, g: 0.16 }); });
  })();

  /* ---------- 3. hoạ âm và âm sắc ---------- */
  (() => {
    const N = 12, F0 = 220, PRE = {
      sine: n => n === 1 ? 1 : 0, saw: n => 1 / n, square: n => n % 2 ? 1 / n : 0, missing: n => n === 1 ? 0 : 1 / n };
    let a = Array.from({ length: N }, (_, i) => PRE.saw(i + 1)), drag = false, G = null;
    const C = canvas("harm-cv", [340, 360], {
      draw(ctx, w, h) {
        const wy = h * 0.22, A = h * 0.15, P = 2; let mx = 1e-9; const S = [];
        for (let i = 0; i <= 500; i++) { const t = P * i / 500; let s = 0; a.forEach((c, k) => s += c * Math.sin(TAU * (k + 1) * t)); S.push(s); mx = Math.max(mx, Math.abs(s)); }
        seg(ctx, 10, wy, w - 10, wy, COL.grid, 1);
        ctx.beginPath(); S.forEach((s, i) => { const x = 10 + (w - 20) * i / 500, y = wy - A * s / mx; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
        ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.2; ctx.stroke();
        label(ctx, "dạng sóng (2 chu kỳ)", 12, wy - A - 6, { size: 11, color: COL.muted });
        const top = h * 0.48, bot = h - 30, bw = (w - 20) / N; G = { top, bot, bw };
        seg(ctx, 10, bot, w - 10, bot, COL.axis, 1.2);
        a.forEach((c, k) => { const x = 10 + k * bw, hh = c * (bot - top); ctx.fillStyle = rgba(COL.c4, 0.55); ctx.fillRect(x + bw * 0.15, bot - hh, bw * 0.7, hh);
          ctx.fillStyle = COL.c4; ctx.fillRect(x + bw * 0.1, bot - hh - 3, bw * 0.8, 4);
          label(ctx, String(k + 1), x + bw / 2, bot + 14, { align: "center", size: 11, weight: 700, color: COL.c4 });
          if (w >= 560) label(ctx, (k + 1) * F0 + "", x + bw / 2, bot + 26, { align: "center", size: 9, color: COL.muted }); });
        label(ctx, "biên độ hoạ âm thứ n", 12, top - 8, { size: 11, color: COL.muted });
        const on = a.map((c, k) => c > 0.02 ? k + 1 : 0).filter(Boolean);
        setHTML($("w3-stat"), `hoạ âm có mặt: ${on.length ? on.slice(0, 8).join(", ") + (on.length > 8 ? ", …" : "") : "không có"} · cao độ nghe được ${F0} Hz (A3)`);
      },
    });
    const cv = C.cv; MML.grabTouch(cv);
    const set = e => { if (!G) return; const [x, y] = pos(cv, e), k = clamp(Math.floor((x - 10) / G.bw), 0, N - 1); a[k] = clamp((G.bot - y) / (G.bot - G.top), 0, 1); };
    cv.addEventListener("pointerdown", e => { const [, y] = pos(cv, e); if (!G || y < G.top - 20) return; drag = true; cv.setPointerCapture(e.pointerId); set(e);
      document.querySelectorAll("#w-harm [data-h]").forEach(b => b.classList.remove("on")); });
    cv.addEventListener("pointermove", e => { if (drag) set(e); });
    cv.addEventListener("pointerup", () => drag = false); cv.addEventListener("pointercancel", () => drag = false);
    btnGroup("#w-harm [data-h]", "h", v => { a = a.map((_, i) => PRE[v](i + 1)); });
    $("w3-play").addEventListener("click", () => { if (a.some(c => c > 0.02)) tone(F0, { amps: a.slice(), dur: 1.6, g: 0.28 }); });
  })();

  /* ---------- 4. vòng quãng năm ---------- */
  (() => {
    const FIFTH = cents(1.5), NAMES = ["C", "G", "D", "A", "E", "B", "F♯", "C♯", "G♯", "D♯", "A♯", "E♯", "B♯"];
    let k = 12, shown = 12;
    const fr = j => C4 * 2 ** (((j * FIFTH) % 1200) / 1200);
    canvas("fifths-cv", [400, 400], {
      step(dt) { shown += (k - shown) * Math.min(1, dt * 5); if (Math.abs(k - shown) < 1e-3) shown = k; },
      draw(ctx, w, h) {
        const cx = w / 2, cy = h / 2 + 4, R1 = Math.min(w, h) / 2 - 30, R0 = R1 * 0.32, dr = (R1 - R0) / 12;
        const P = (c, r) => { const t = c / 1200 * TAU - PI / 2; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
        for (let i = 0; i < 12; i++) { const [x0, y0] = P(i * 100, R0 * 0.7), [x1, y1] = P(i * 100, R1 + 6); seg(ctx, x0, y0, x1, y1, COL.grid, 1);
          const [lx, ly] = P(i * 100, R1 + 18); label(ctx, LET[i], lx, ly + 4, { align: "center", size: 11, color: COL.muted }); }
        // đường xoắn: mỗi quãng năm quay thêm 701,96 cent và ra xa thêm một nấc
        ctx.beginPath(); const M = Math.max(1, Math.ceil(shown * 40));
        for (let i = 0; i <= M; i++) { const s = shown * i / M, [x, y] = P(s * FIFTH, R0 + s * dr); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = rgba(COL.c2, 0.7); ctx.lineWidth = 1.6; ctx.stroke();
        for (let j = 0; j <= Math.floor(shown + 1e-6); j++) { const [x, y] = P(j * FIFTH, R0 + j * dr), last = j === 12;
          ctx.beginPath(); ctx.arc(x, y, last ? 6 : 4.5, 0, TAU); ctx.fillStyle = last ? COL.red : j ? COL.c1 : COL.c3; ctx.fill();
          const [lx, ly] = P(j * FIFTH, R0 + j * dr - 14); label(ctx, NAMES[j], lx, ly + 4, { align: "center", size: 11, weight: 700, color: last ? COL.red : COL.ink }); }
        if (shown > 11.98) { // khe hở 23,46 cent
          ctx.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = P(23.46 * i / 20, R1 + 2); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
          ctx.strokeStyle = COL.red; ctx.lineWidth = 4; ctx.stroke();
          const [x0, y0] = P(0, R0), [x1, y1] = P(0, R1 + 2); seg(ctx, x0, y0, x1, y1, COL.c3, 1.6, [4, 3]);
          const [lx, ly] = P(40, R1 + 2); label(ctx, "lệch 23,46 cent", lx + 10, ly - 10, { size: 12, weight: 700, color: COL.red }); }
        const c = (k * FIFTH) % 1200, dev = c - 100 * Math.round(c / 100);
        setHTML($("w4-stat"), `${k} quãng năm · (3/2)${k > 1 ? "^" + k : ""} ÷ 2^${Math.floor(k * FIFTH / 1200)} = ${vn(2 ** (c / 1200), 5)} · lệch nốt bình quân ${sgn(dev, 2)} cent`);
      },
    });
    $("w4-step").addEventListener("click", () => { k = k >= 12 ? 0 : k + 1; if (k === 0) shown = 0; tone(fr(k), { amps: SOFT, dur: 0.9, g: 0.25 }); });
    $("w4-reset").addEventListener("click", () => { k = 0; shown = 0; tone(fr(0), { amps: SOFT, dur: 0.9, g: 0.25 }); });
    $("w4-cmp").addEventListener("click", () => { const a = C4, b = C4 * 3 ** 12 / 2 ** 19;
      tone(a, { amps: SOFT, dur: 1, g: 0.25 }); tone(b, { amps: SOFT, at: 1.1, dur: 1, g: 0.25 });
      tone(a, { amps: SOFT, at: 2.3, dur: 2.6, g: 0.18 }); tone(b, { amps: SOFT, at: 2.3, dur: 2.6, g: 0.18 }); });
  })();

  /* ---------- 5. thang N phần bằng nhau ---------- */
  (() => {
    const IV = [[1.5, "quãng năm 3/2", "c2"], [4 / 3, "quãng bốn 4/3", "c1"], [1.25, "ba trưởng 5/4", "c3"], [1.2, "ba thứ 6/5", "c4"]];
    let N = 12;
    canvas("tet-cv", [580, 380], {
      draw(ctx, w, h) {
        const nar = w < 560, cw = nar ? w : w * 0.48, ch = nar ? h * 0.56 : h, R = Math.min(cw, ch) / 2 - 26, cx = cw / 2, cy = ch / 2;
        const P = (c, r) => { const t = c / 1200 * TAU - PI / 2; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.strokeStyle = COL.line; ctx.lineWidth = 1.2; ctx.stroke();
        for (let i = 0; i < N; i++) { const [x0, y0] = P(i * 1200 / N, R - 7), [x1, y1] = P(i * 1200 / N, R + 7); seg(ctx, x0, y0, x1, y1, COL.ink, N > 31 ? 0.8 : 1.4); }
        const [ox, oy] = P(0, R); ctx.beginPath(); ctx.arc(ox, oy, 5, 0, TAU); ctx.fillStyle = COL.ink; ctx.fill();
        label(ctx, "1 = 2", ox, oy - 12, { align: "center", size: 11, weight: 700, color: COL.ink });
        const errs = IV.map(([r, t, c]) => { const jc = cents(r), st = 1200 / N, e = Math.round(jc / st) * st - jc, col = COL[c];
          const [x0, y0] = P(jc, R * 0.55), [x1, y1] = P(jc, R + 16); seg(ctx, x0, y0, x1, y1, col, 2.2);
          const [ex, ey] = P(jc + e, R); ctx.beginPath(); ctx.arc(ex, ey, 6, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 1; ctx.stroke();
          return [t, e, col]; });
        label(ctx, N + " phần", cx, cy + 5, { align: "center", size: 18, weight: 700, color: COL.ink });
        // cột sai số
        const bx = nar ? 20 : w * 0.52, by = nar ? ch + 14 : 30, bw = nar ? w - 40 : w * 0.45, rowH = nar ? (h - ch - 30) / 4 : (h - 60) / 4, mid = bx + bw * 0.62, sc = bw * 0.36 / 50;
        seg(ctx, mid, by, mid, by + rowH * 4, COL.axis, 1.2);
        errs.forEach(([t, e, col], i) => { const y = by + i * rowH, ee = clamp(e, -50, 50);
          label(ctx, t, bx, y + rowH * 0.45, { size: 12, weight: 600, color: col });
          ctx.fillStyle = rgba(col, 0.6); ctx.fillRect(Math.min(mid, mid + ee * sc), y + rowH * 0.55, Math.abs(ee) * sc, rowH * 0.3);
          label(ctx, sgn(e, 2) + " cent", mid + (ee >= 0 ? ee * sc + 6 : ee * sc - 6), y + rowH * 0.8, { align: ee >= 0 ? "left" : "right", size: 11, weight: 700, color: COL.ink }); });
        label(ctx, "−50", mid - 50 * sc, by + rowH * 4 + 14, { align: "center", size: 10 }); label(ctx, "+50 cent", mid + 50 * sc, by + rowH * 4 + 14, { align: "center", size: 10 });
        const st = 1200 / N;
        setHTML($("w5-stat"), `N = ${N}: một bước = ${vn(st, 2)} cent · quãng năm sai ${sgn(errs[0][1])} · ba trưởng sai ${sgn(errs[2][1])}`);
      },
    });
    btnGroup("#w-tet [data-n]", "n", v => N = +v);
    const chord = rs => rs.forEach((r, i) => { tone(C4 * r, { amps: SOFT, at: i * 0.35, dur: 2.8 - i * 0.35, g: 0.15 }); });
    $("w5-just").addEventListener("click", () => chord([1, 1.25, 1.5]));
    $("w5-tet").addEventListener("click", () => { const st = 1200 / N; chord([0, cents(1.25), cents(1.5)].map(c => 2 ** (Math.round(c / st) * st / 1200))); });
  })();

  /* ---------- 6. đồng hồ ℤ₁₂ ---------- */
  (() => {
    let S = new Set([0, 4, 7]), anim = null, G = null;
    const name = () => { const a = [...S].sort((x, y) => x - y);
      for (let r = 0; r < 12; r++) { const M = [r, (r + 4) % 12, (r + 7) % 12], m = [r, (r + 3) % 12, (r + 7) % 12];
        if (S.size === 3 && M.every(x => S.has(x))) return VN[r] + " trưởng"; if (S.size === 3 && m.every(x => S.has(x))) return VN[r] + " thứ"; }
      return a.length ? "tập {" + a.join(", ") + "}" : "chưa chọn nốt"; };
    const C = canvas("clock-cv", [360, 380], {
      step(dt) { if (anim) { anim.t += dt / 0.45; if (anim.t >= 1) anim = null; } },
      draw(ctx, w, h) {
        const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 34; G = { cx, cy, R };
        const e = anim ? ease(anim.t) : 1;
        const P = (i, r = R) => { let t = i / 12 * TAU - PI / 2;
          if (anim && anim.kind === "T") t -= anim.dir * (1 - e) * TAU / 12;
          let x = Math.cos(t); const y = Math.sin(t); if (anim && anim.kind === "I") x *= 2 * e - 1; // lật qua trục Đô–Fa♯
          return [cx + r * x, cy + r * y]; };
        const [a0x, a0y] = [cx, cy - R - 14], [a1x, a1y] = [cx, cy + R + 14]; seg(ctx, a0x, a0y, a1x, a1y, rgba(COL.c4, 0.5), 1.4, [5, 4]);
        label(ctx, "trục đảo", cx + 6, cy + R + 12, { size: 10, color: COL.c4 });
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.strokeStyle = COL.line; ctx.lineWidth = 1.2; ctx.stroke();
        const sel = [...S].sort((x, y) => x - y);
        if (sel.length > 1) { ctx.beginPath(); sel.forEach((i, j) => { const [x, y] = P(i); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
          ctx.fillStyle = rgba(COL.c2, 0.18); ctx.fill(); ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.2; ctx.stroke();
          sel.forEach((i, j) => { const k = sel[(j + 1) % sel.length], d = ((k - i) % 12 + 12) % 12 || 12, [x0, y0] = P(i, R * 0.95), [x1, y1] = P(k, R * 0.95);
            label(ctx, String(d), (x0 + x1) / 2 * 0.82 + cx * 0.18, (y0 + y1) / 2 * 0.82 + cy * 0.18 + 4, { align: "center", size: 12, weight: 700, color: COL.c2 }); }); }
        for (let i = 0; i < 12; i++) { const on = S.has(i), [x, y] = anim ? P(i) : P(i), base = !anim;
          const [sx, sy] = base ? [x, y] : [cx + R * Math.cos(i / 12 * TAU - PI / 2), cy + R * Math.sin(i / 12 * TAU - PI / 2)];
          ctx.beginPath(); ctx.arc(sx, sy, 15, 0, TAU); ctx.fillStyle = "#fbf8f1"; ctx.fill(); ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.stroke();
          if (on) { ctx.beginPath(); ctx.arc(x, y, 15, 0, TAU); ctx.fillStyle = COL.c2; ctx.fill(); }
          label(ctx, LET[i], sx, sy + 4, { align: "center", size: 11, weight: 700, color: on && base ? "#fff" : COL.ink });
          const [nx, ny] = [cx + (R + 26) * Math.cos(i / 12 * TAU - PI / 2), cy + (R + 26) * Math.sin(i / 12 * TAU - PI / 2)];
          label(ctx, String(i), nx, ny + 4, { align: "center", size: 10, color: COL.muted }); }
        setHTML($("w6-stat"), `{${[...S].sort((x, y) => x - y).join(", ")}} · ${name()}`);
      },
    });
    const apply = (f, a) => { S = new Set([...S].map(f)); anim = a; };
    $("w6-up").addEventListener("click", () => { apply(x => (x + 1) % 12, { kind: "T", dir: 1, t: 0 }); });
    $("w6-dn").addEventListener("click", () => { apply(x => (x + 11) % 12, { kind: "T", dir: -1, t: 0 }); });
    $("w6-inv").addEventListener("click", () => { apply(x => (12 - x) % 12, { kind: "I", t: 0 }); });
    $("w6-play").addEventListener("click", () => { const a = [...S].sort((x, y) => x - y);
      a.forEach((pc, i) => { tone(C4 * 2 ** (pc / 12), { amps: SOFT, at: i * 0.28, dur: 0.5, g: 0.22 }); tone(C4 * 2 ** (pc / 12), { amps: SOFT, at: a.length * 0.28 + 0.15, dur: 2, g: 0.15 }); }); });
    C.cv.addEventListener("pointerdown", e => { if (!G) return; const [x, y] = pos(C.cv, e);
      for (let i = 0; i < 12; i++) { const px = G.cx + G.R * Math.cos(i / 12 * TAU - PI / 2), py = G.cy + G.R * Math.sin(i / 12 * TAU - PI / 2);
        if (Math.hypot(x - px, y - py) < 20) { if (S.has(i)) S.delete(i); else { S.add(i); tone(C4 * 2 ** (i / 12), { amps: SOFT, dur: 0.6, g: 0.22 }); } anim = null; return; } } });
    C.cv.style.cursor = "pointer";
  })();

  /* ---------- 7. nhịp Euclid ---------- */
  (() => {
    let k = 3, n = 8, rot = 0, playing = false, acc = 0, beat = -1;
    const SPB = 0.17;
    const bjork = (k, n) => { if (k >= n) return Array(n).fill(1); let a = Array.from({ length: k }, () => [1]), b = Array.from({ length: n - k }, () => [0]);
      while (b.length > 1) { const m = Math.min(a.length, b.length), na = []; for (let i = 0; i < m; i++) na.push(a[i].concat(b[i]));
        const rest = a.length > m ? a.slice(m) : b.slice(m); a = na; b = rest; } return [].concat(...a, ...b); };
    const KNOWN = { "3,8": "tresillo (Cuba)", "5,8": "cinquillo (Cuba)", "7,12": "tiếng chuông Tây Phi", "4,12": "chia đều", "3,12": "chia đều", "2,8": "chia đều", "4,8": "chia đều", "4,16": "chia đều" };
    const pat = () => { const K = Math.min(k, n), b = bjork(K, n), r = rot % n; return b.slice(r).concat(b.slice(0, r)); };
    canvas("euclid-cv", [340, 360], {
      step(dt) { if (!playing) return; acc += dt; if (acc >= SPB) { acc -= SPB; if (acc > SPB) acc = 0; beat = (beat + 1) % n; click(pat()[beat] === 1); } },
      draw(ctx, w, h) {
        const P = pat(), cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 30, pt = i => [cx + R * Math.cos(i / n * TAU - PI / 2), cy + R * Math.sin(i / n * TAU - PI / 2)];
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.strokeStyle = COL.line; ctx.lineWidth = 1.2; ctx.stroke();
        const on = P.map((v, i) => v ? i : -1).filter(i => i >= 0);
        if (on.length > 1) { ctx.beginPath(); on.forEach((i, j) => { const [x, y] = pt(i); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
          ctx.fillStyle = rgba(COL.c2, 0.15); ctx.fill(); ctx.strokeStyle = COL.c2; ctx.lineWidth = 2; ctx.stroke(); }
        if (playing && beat >= 0) { const [x, y] = pt(beat); seg(ctx, cx, cy, x, y, rgba(COL.red, 0.6), 2); }
        P.forEach((v, i) => { const [x, y] = pt(i), hit = playing && i === beat; ctx.beginPath(); ctx.arc(x, y, v ? (hit ? 13 : 10) : (hit ? 8 : 6), 0, TAU);
          ctx.fillStyle = v ? (hit ? COL.red : COL.c2) : (hit ? COL.red : "#fbf8f1"); ctx.fill(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.2; ctx.stroke(); });
        const gaps = on.map((i, j) => ((on[(j + 1) % on.length] - i) % n + n) % n || n), s = P.map(v => v ? "x" : ".").join("");
        label(ctx, s, cx, cy + 5, { align: "center", size: n > 12 ? 13 : 16, weight: 700, color: COL.ink });
        const kn = KNOWN[Math.min(k, n) + "," + n];
        setHTML($("w7-stat"), `E(${Math.min(k, n)}, ${n}) · khoảng cách ${gaps.join("–")}${kn ? " · " + kn : ""}`);
      },
    });
    bindRange("w7-k", null, v => k = v);
    bindRange("w7-n", null, v => { n = v; beat = -1; });
    bindRange("w7-r", null, v => rot = v);
    const bt = $("w7-play"); bt.addEventListener("click", () => { playing = !playing; audio(); beat = -1; acc = SPB; bt.textContent = playing ? "Dừng" : "Nghe"; bt.classList.toggle("on", playing); });
  })();
});
