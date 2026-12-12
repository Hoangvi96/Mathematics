/* ==========================================================
   Chứng minh không dùng lời — các hình động
   1. tổng các số lẻ          5. chuỗi 1/4 + 1/16 + …
   2. số tam giác             6. tổng lập phương (Nicomachus)
   3. Pythagoras              7. diện tích hình tròn
   4. AM–GM                   8. arctan 1/2 + arctan 1/3
   9. tam giác của Curry (hình vẽ nói dối)
   Quy ước màu: a xanh dương · b xanh lá · c cam · n tím
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\ca": "\\htmlClass{sym sym-a}{a}",
    "\\cb": "\\htmlClass{sym sym-b}{b}",
    "\\cc": "\\htmlClass{sym sym-c}{c}",
    "\\cn": "\\htmlClass{sym sym-n}{n}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, bindRange } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 1) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const PAL = () => [COL.c1, COL.c3, COL.c2, COL.c4, COL.c5, COL.gold, COL.red];
  const polyFill = (ctx, pts, fill, line, lw = 1.2) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); } };
  const seg = (ctx, x0, y0, x1, y1, col, lw = 1.5, dash) => { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); };
  // khung toạ độ: vùng [x0,x1]×[y0,y1] (y hướng lên) vừa khít canvas
  const fitBox = (w, h, x0, x1, y0, y1, pad = 28) => { const s = Math.min((w - 2 * pad) / (x1 - x0), (h - 2 * pad) / (y1 - y0));
    const ox = w / 2 - s * (x0 + x1) / 2, oy = h / 2 + s * (y0 + y1) / 2; return { s, X: x => ox + s * x, Y: y => oy - s * y }; };

  // điều khiển phát / tua dùng chung
  function player(n, { period = 6, hold = 1.2, ping = false } = {}) {
    const tEl = $(`w${n}-t`), bt = $(`w${n}-play`); let playing = true, ph = 0;
    const setBtn = () => { bt.textContent = playing ? "Đang phát" : "Phát"; bt.classList.toggle("on", playing); };
    bt.addEventListener("click", () => { playing = !playing; if (playing && +tEl.value >= 0.999 && !ping) ph = 0; setBtn(); });
    tEl.addEventListener("input", () => { playing = false; setBtn(); });
    return { get t() { return +tEl.value; }, set t(v) { tEl.value = v; },
      tick(dt) { if (!playing) return; ph += dt; const L = period + hold;
        let t; if (ping) { const c = ph % (2 * L); t = c < hold ? 0 : c < L ? (c - hold) / period : c < L + hold ? 1 : 1 - (c - L - hold) / period; }
        else { const c = ph % (L + hold); t = c < period ? c / period : 1; }
        tEl.value = clamp(t, 0, 1); } };
  }
  function widget(n, cvId, sizes, draw, opts) {
    const cv = $(cvId), C = makeCanvas(cv), ctx = C.ctx, fit = fitH(cv, ...sizes), P = opts ? player(n, opts) : null;
    const redraw = () => { ctx.clearRect(0, 0, C.w, C.h); draw(ctx, C.w, C.h, P ? P.t : 0); };
    register(cv, { resize: () => { fit(); C.resize(); redraw(); }, step(dt) { if (P) P.tick(dt); redraw(); } });
    fit(); C.resize(); return { redraw, P };
  }

  /* ---------- 1. tổng các số lẻ ---------- */
  (() => {
    let n = 6, W;
    W = widget(1, "odd-cv", [340, 340], (ctx, w, h, t) => {
      const nar = w < 560, m = t * n, { s, X, Y } = fitBox(nar ? w : w * 0.72, h, 0, n, 0, n, 26), pal = PAL();
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = Math.max(i, j) + 1, a = clamp(m - (k - 1), 0, 1);
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.strokeRect(X(i), Y(j + 1), s, s);
        if (a > 0) { ctx.globalAlpha = a; ctx.fillStyle = rgba(pal[(k - 1) % pal.length], 0.55); ctx.fillRect(X(i) + 1, Y(j + 1) + 1, s - 2, s - 2); ctx.globalAlpha = 1; } }
      const done = Math.floor(m + 1e-9);
      if (!nar) for (let k = 1; k <= done; k++) label(ctx, `+ ${2 * k - 1}`, X(n) + 12, Y(k - 0.5) + 4, { size: 12, weight: 700, color: pal[(k - 1) % pal.length] });
      const terms = []; for (let k = 1; k <= Math.min(done, 5); k++) terms.push(2 * k - 1);
      setHTML($("w1-stat"), done ? `${terms.join(" + ")}${done > 5 ? " + … + " + (2 * done - 1) : ""} = ${done * done} = ${done}²` : "");
    }, { period: 5, hold: 1.4 });
    bindRange("w1-n", null, v => { n = v; W && W.redraw(); });
  })();

  /* ---------- 2. số tam giác ---------- */
  (() => {
    let n = 6, W;
    W = widget(2, "tri-cv", [340, 340], (ctx, w, h, t) => {
      const e = ease(t), { s, X, Y } = fitBox(w, h, -0.2, 2 * n + 1.7, -0.2, n + 1.2, 18);
      const cA = [n / 2, (n + 1) / 2], C0 = [cA[0] + n + 1.5, cA[1]], Cc = [C0[0] + (cA[0] - C0[0]) * e, C0[1] + (cA[1] - C0[1]) * e], th = PI * e;
      const tf = p => { const dx = p[0] - cA[0], dy = p[1] - cA[1], c = Math.cos(th), sn = Math.sin(th); return [Cc[0] + dx * c - dy * sn, Cc[1] + dx * sn + dy * c]; };
      // khung chữ nhật đích
      ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = rgba(COL.c4, 0.6); ctx.lineWidth = 1.4; ctx.strokeRect(X(0), Y(n + 1), n * s, (n + 1) * s); ctx.restore();
      for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
        ctx.fillStyle = rgba(COL.c1, 0.5); ctx.fillRect(X(i) + 1, Y(j + 1) + 1, s - 2, s - 2);
        const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(tf).map(p => [X(p[0]), Y(p[1])]);
        polyFill(ctx, q, rgba(COL.c2, 0.5), null); }
      label(ctx, `n = ${n}`, X(n / 2), Y(-0.2) + 14, { align: "center", size: 12, color: COL.c4, weight: 600 });
      if (e > 0.98) label(ctx, `n + 1 = ${n + 1}`, X(n) + 8, Y((n + 1) / 2) + 4, { size: 12, color: COL.c4, weight: 600 });
      setHTML($("w2-stat"), `2 × (1 + 2 + … + ${n}) = ${n} × ${n + 1} = ${n * (n + 1)}, nên tổng = ${n * (n + 1) / 2}`);
    }, { period: 3.5, hold: 1.4, ping: true });
    bindRange("w2-n", null, v => { n = v; W && W.redraw(); });
  })();

  /* ---------- 3. Pythagoras ---------- */
  (() => {
    let r = 0.55, W;
    W = widget(3, "pyth-cv", [360, 360], (ctx, w, h, t) => {
      const e = ease(t), a = r / (1 + r), b = 1 / (1 + r), { s, X, Y } = fitBox(w, h, -0.12, 1.12, -0.08, 1.08, 20);
      const P = p => [X(p[0]), Y(p[1])], sh = (pts, d) => pts.map(p => [p[0] + d[0] * e, p[1] + d[1] * e]);
      ctx.fillStyle = rgba(COL.faint, 0.35); ctx.fillRect(X(0), Y(1), s, s);
      // phần trống: c² (đầu) và a², b² (cuối)
      const fa = 1 - e, fb = e;
      if (fa > 0.02) polyFill(ctx, [[a, 0], [1, a], [b, 1], [0, b]].map(P), rgba(COL.c2, 0.28 * fa), rgba(COL.c2, fa), 2);
      if (fb > 0.02) { polyFill(ctx, [[0, 0], [a, 0], [a, a], [0, a]].map(P), rgba(COL.c1, 0.28 * fb), rgba(COL.c1, fb), 2);
        polyFill(ctx, [[a, a], [1, a], [1, 1], [a, 1]].map(P), rgba(COL.c3, 0.28 * fb), rgba(COL.c3, fb), 2); }
      const T = [sh([[0, 0], [a, 0], [0, b]], [0, a]), [[a, 0], [1, 0], [1, a]], sh([[1, a], [1, 1], [b, 1]], [-b, 0]), sh([[b, 1], [0, 1], [0, b]], [a, -b])];
      T.forEach(tr => polyFill(ctx, tr.map(P), rgba(COL.muted, 0.42), COL.ink, 1.4));
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; ctx.strokeRect(X(0), Y(1), s, s);
      ctx.globalAlpha = fa; if (fa > 0.05) label(ctx, "c²", X(0.5), Y(0.5) + 8, { align: "center", size: 24, weight: 700, color: COL.c2 }); ctx.globalAlpha = fb;
      if (fb > 0.05) { label(ctx, "a²", X(a / 2), Y(a / 2) + 7, { align: "center", size: 20, weight: 700, color: COL.c1 }); label(ctx, "b²", X((1 + a) / 2), Y((1 + a) / 2) + 8, { align: "center", size: 24, weight: 700, color: COL.c3 }); }
      ctx.globalAlpha = 1;
      // nhãn cạnh hình vuông lớn
      label(ctx, "a", X(a / 2), Y(0) + 16, { align: "center", size: 13, weight: 700, color: COL.c1 }); label(ctx, "b", X(a + b / 2), Y(0) + 16, { align: "center", size: 13, weight: 700, color: COL.c3 });
      label(ctx, "b", X(0) - 10, Y(b / 2) + 4, { align: "center", size: 13, weight: 700, color: COL.c3 }); label(ctx, "a", X(0) - 10, Y(b + a / 2) + 4, { align: "center", size: 13, weight: 700, color: COL.c1 });
      setHTML($("w3-stat"), `a : b = ${vn(r, 2)} · a² + b² = ${vn(a * a * 100, 1)}% + ${vn(b * b * 100, 1)}% = c² = ${vn((a * a + b * b) * 100, 1)}% hình vuông lớn`);
    }, { period: 2.6, hold: 1.6, ping: true });
    bindRange("w3-r", x => vn(x, 2), v => { r = v; W && W.redraw(); });
  })();

  /* ---------- 4. AM–GM ---------- */
  (() => {
    let a = 3, b = 1.5, W;
    W = widget(4, "amgm-cv", [340, 340], (ctx, w, h) => {
      const S = a + b, { s, X, Y } = fitBox(w, h, -0.1 * S, 1.1 * S, -0.06 * S, 1.06 * S, 22), P = p => [X(p[0]), Y(p[1])];
      const R = [[0, a, 0, b], [a, S, 0, a], [b, S, a, S], [0, b, b, S]];
      const cols = [COL.c1, COL.c3, COL.c1, COL.c3];
      R.forEach((q, i) => { polyFill(ctx, [[q[0], q[2]], [q[1], q[2]], [q[1], q[3]], [q[0], q[3]]].map(P), rgba(cols[i], 0.3), COL.ink, 1.4);
        label(ctx, "ab", X((q[0] + q[1]) / 2), Y((q[2] + q[3]) / 2) + 5, { align: "center", size: 14, weight: 700, color: COL.ink }); });
      const lo = Math.min(a, b), hi = Math.max(a, b);
      if (hi - lo > 1e-6) polyFill(ctx, [[lo, lo], [hi, lo], [hi, hi], [lo, hi]].map(P), rgba(COL.c2, 0.45), COL.c2, 2);
      if (hi - lo > 0.35) label(ctx, "(a−b)²", X((lo + hi) / 2), Y((lo + hi) / 2) + 4, { align: "center", size: 11, weight: 700, color: COL.ink });
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; ctx.strokeRect(X(0), Y(S), S * s, S * s);
      label(ctx, "a", X(a / 2), Y(0) + 16, { align: "center", size: 13, weight: 700, color: COL.c1 }); label(ctx, "b", X(a + b / 2), Y(0) + 16, { align: "center", size: 13, weight: 700, color: COL.c3 });
      setHTML($("w4-stat"), `(a+b)² = ${vn(S * S, 2)} = 4ab + (a−b)² = ${vn(4 * a * b, 2)} + ${vn((a - b) ** 2, 2)} · (a+b)/2 = ${vn(S / 2, 2)} ≥ √(ab) = ${vn(Math.sqrt(a * b), 2)}`);
    });
    bindRange("w4-a", x => vn(x, 2), v => { a = v; W && W.redraw(); });
    bindRange("w4-b", x => vn(x, 2), v => { b = v; W && W.redraw(); });
  })();

  /* ---------- 5. chuỗi 1/4 + 1/16 + … ---------- */
  widget(5, "geo-cv", [340, 340], (ctx, w, h, t) => {
    const K = 8, m = t * K, { s, X, Y } = fitBox(w, h, 0, 1, 0, 1, 22), cols = [COL.c2, COL.c1, COL.c4];
    let sum = 0;
    for (let k = 1; k <= K; k++) { const a = clamp(m - (k - 1), 0, 1); if (a <= 0) break; const L = 2 ** -(k - 1), q = L / 2;
      // ba ô của hình chữ L thứ k: trên trái, trên phải, dưới phải
      const cells = [[0, q], [q, q], [q, 0]]; ctx.globalAlpha = a;
      cells.forEach((c, i) => { ctx.fillStyle = rgba(cols[i], 0.6); ctx.fillRect(X(c[0]), Y(c[1] + q), q * s, q * s); ctx.strokeStyle = COL.ink; ctx.lineWidth = 1; ctx.strokeRect(X(c[0]), Y(c[1] + q), q * s, q * s); });
      if (k <= 3) label(ctx, "1/" + 4 ** k, X(q / 2), Y(q * 1.5) + 5, { align: "center", size: 16 - 3 * k, weight: 700, color: COL.ink });
      ctx.globalAlpha = 1; if (a >= 1) sum += 4 ** -k; }
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; ctx.strokeRect(X(0), Y(1), s, s);
    setHTML($("w5-stat"), `phần màu cam: ${vn(sum, 5)} → 1/3 = 0,33333`);
  }, { period: 6, hold: 1.6 });

  /* ---------- 6. tổng lập phương ---------- */
  (() => {
    let n = 5, W;
    const T = k => k * (k + 1) / 2;
    W = widget(6, "cube-cv", [360, 360], (ctx, w, h, t) => {
      const N = T(n), m = t * n, nar = w < 560, { s, X, Y } = fitBox(nar ? w : w * 0.72, h, 0, N, 0, N, 22), pal = PAL();
      let sum = 0, done = 0;
      for (let k = 1; k <= n; k++) { const a = clamp(m - (k - 1), 0, 1); if (a <= 0) break;
        const p = T(k - 1), q = T(k), col = pal[(k - 1) % pal.length]; ctx.globalAlpha = a;
        polyFill(ctx, [[0, p], [p, p], [p, 0], [q, 0], [q, q], [0, q]].map(v => [X(v[0]), Y(v[1])]), rgba(col, 0.45), COL.ink, 1.4);
        ctx.strokeStyle = rgba(COL.ink, 0.5); ctx.lineWidth = 0.8;
        for (let x = k; x < q - 1e-9; x += k) { ctx.beginPath(); ctx.moveTo(X(x), Y(p)); ctx.lineTo(X(x), Y(q)); ctx.stroke(); }
        for (let y = k; y < p - 1e-9; y += k) { ctx.beginPath(); ctx.moveTo(X(p), Y(y)); ctx.lineTo(X(q), Y(y)); ctx.stroke(); }
        if (!nar) label(ctx, `${k}³ = ${k ** 3}`, X(N) + 12, Y((p + q) / 2) + 4, { size: 12, weight: 700, color: col });
        ctx.globalAlpha = 1; if (a >= 1) { sum += k ** 3; done = k; } }
      const terms = []; for (let k = 1; k <= done; k++) terms.push(k + "³");
      setHTML($("w6-stat"), done ? `${terms.join(" + ")} = ${sum} = ${T(done)}² = (1 + … + ${done})²` : "");
    }, { period: 6, hold: 1.6 });
    bindRange("w6-n", null, v => { n = v; W && W.redraw(); });
  })();

  /* ---------- 7. diện tích hình tròn ---------- */
  (() => {
    let n = 12, W;
    W = widget(7, "circ-cv", [360, 360], (ctx, w, h, t) => {
      const e = ease(t), D = TAU / n, R = Math.min((w - 40) / PI, (h - 60) / 2.2), L = R * D, cx = w / 2, cy = h / 2;
      const total = (n / 2) * L + L / 2, x0 = cx - total / 2, yb = cy + R / 2; // y màn hình hướng xuống
      const wrap = x => { while (x > PI) x -= TAU; while (x < -PI) x += TAU; return x; };
      for (let i = 0; i < n; i++) {
        const phA = i * D + D / 2, Ax = cx, Ay = cy; let phB, Bx, By; const m = Math.floor(i / 2);
        if (i % 2 === 0) { phB = PI / 2; Bx = x0 + (m + 0.5) * L; By = yb - R; } else { phB = -PI / 2; Bx = x0 + (m + 1) * L; By = yb; }
        const ph = phA + wrap(phB - phA) * e, px = Ax + (Bx - Ax) * e, py = Ay + (By - Ay) * e;
        ctx.beginPath(); ctx.moveTo(px, py); for (let k = 0; k <= 12; k++) { const a = ph - D / 2 + D * k / 12; ctx.lineTo(px + R * Math.cos(a), py + R * Math.sin(a)); } ctx.closePath();
        ctx.fillStyle = rgba(i % 2 ? COL.c3 : COL.c1, 0.45); ctx.fill(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 0.8; ctx.stroke(); }
      if (e > 0.97) { seg(ctx, x0 + L / 2, yb + 14, x0 + total, yb + 14, COL.c2, 1.6); label(ctx, "≈ πr (nửa chu vi)", (x0 + L / 2 + x0 + total) / 2, yb + 30, { align: "center", size: 12, weight: 700, color: COL.c2 });
        seg(ctx, x0 - 10, yb, x0 - 10, yb - R, COL.c4, 1.6); label(ctx, "r", x0 - 18, yb - R / 2 + 4, { align: "right", size: 13, weight: 700, color: COL.c4 }); }
      // diện tích hình bình hành gần đúng so với hình tròn
      setHTML($("w7-stat"), `${n} hình quạt · chiều cao thật r·cos(π/${n}) = ${vn(Math.cos(PI / n), 4)}·r · diện tích luôn đúng bằng πr²`);
    }, { period: 3, hold: 1.6, ping: true });
    bindRange("w7-n", null, v => { n = v; W && W.redraw(); });
  })();

  /* ---------- 8. arctan 1/2 + arctan 1/3 ---------- */
  widget(8, "atan-cv", [360, 360], (ctx, w, h, t) => {
    const { s, X, Y } = fitBox(w, h, -0.4, 3.6, -0.4, 3.6, 16), P = p => [X(p[0]), Y(p[1])], D = 180 / PI;
    for (let i = 0; i <= 3; i++) { seg(ctx, X(i), Y(0), X(i), Y(3.4), COL.grid, 1); seg(ctx, X(0), Y(i), X(3.4), Y(i), COL.grid, 1); }
    seg(ctx, X(0), Y(0), X(3.5), Y(0), COL.axis, 1.4); seg(ctx, X(0), Y(0), X(0), Y(3.5), COL.axis, 1.4);
    const O = [0, 0], A = [2, 1], B = [1, 3], s1 = ease(t * 3), s2 = ease(t * 3 - 1), s3 = ease(t * 3 - 2);
    const arcAt = (c, a0, a1, r, col, txt, rr) => { ctx.beginPath(); ctx.arc(X(c[0]), Y(c[1]), r, -a1, -a0); ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
      const am = (a0 + a1) / 2; label(ctx, txt, X(c[0]) + rr * Math.cos(am), Y(c[1]) - rr * Math.sin(am) + 4, { align: "center", size: 13, weight: 700, color: col }); };
    if (s1 > 0) { ctx.globalAlpha = s1; polyFill(ctx, [O, [2, 0], A].map(P), rgba(COL.c1, 0.18), null); seg(ctx, X(0), Y(0), X(2), Y(1), COL.c1, 2.6);
      arcAt(O, 0, Math.atan(0.5), s * 1.1, COL.c1, "arctan ½", s * 1.55); ctx.globalAlpha = 1; }
    if (s2 > 0) { ctx.globalAlpha = s2; polyFill(ctx, [O, A, B].map(P), rgba(COL.c2, 0.2), COL.c2, 2.2);
      const u = [-1 / Math.sqrt(5) * 0.28, 2 / Math.sqrt(5) * 0.28], v = [-2 / Math.sqrt(5) * 0.28, -1 / Math.sqrt(5) * 0.28];
      polyFill(ctx, [[2 + v[0], 1 + v[1]], [2 + v[0] + u[0], 1 + v[1] + u[1]], [2 + u[0], 1 + u[1]], A].map(P), null, COL.c2, 1.4);
      label(ctx, "√5", X(1) + 10, Y(0.5) + 16, { size: 12, weight: 700, color: COL.c2 }); label(ctx, "√5", X(1.5) + 10, Y(2) + 4, { size: 12, weight: 700, color: COL.c2 });
      arcAt(O, Math.atan(0.5), Math.atan(3), s * 0.75, COL.c2, "45°", s * 1.05); ctx.globalAlpha = 1; }
    if (s3 > 0) { ctx.globalAlpha = s3; polyFill(ctx, [O, [0, 3], B].map(P), rgba(COL.c3, 0.18), null); seg(ctx, X(0), Y(0), X(1), Y(3), COL.c3, 2.6);
      arcAt(O, Math.atan(3), PI / 2, s * 1.55, COL.c3, "arctan ⅓", s * 2.0); ctx.globalAlpha = 1; }
    [[O, "O"], [A, "A(2, 1)"], [B, "B(1, 3)"]].forEach(([p, nm]) => { ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 4, 0, TAU); ctx.fillStyle = COL.ink; ctx.fill();
      label(ctx, nm, X(p[0]) + 8, Y(p[1]) - 8, { size: 12, weight: 600, color: COL.ink }); });
    setHTML($("w8-stat"), t > 0.99 ? `arctan ½ + 45° + arctan ⅓ = ${vn(Math.atan(0.5) * D, 2)}° + 45° + ${vn(Math.atan(1 / 3) * D, 2)}° = 90°` : "");
  }, { period: 6, hold: 2 });

  /* ---------- 9. tam giác của Curry ---------- */
  (() => {
    let lens = false, W;
    const PIECES = [ // [màu, đỉnh ở cách xếp 1, độ dời sang cách xếp 2]
      ["red", [[0, 0], [8, 0], [8, 3]], [5, 2]],
      ["c1", [[8, 3], [13, 3], [13, 5]], [-8, -3]],
      ["c3", [[8, 0], [13, 0], [13, 2], [10, 2], [10, 1], [8, 1]], [0, 0]],
      ["c2", [[8, 1], [10, 1], [10, 2], [13, 2], [13, 3], [8, 3]], [-3, -1]],
    ];
    const bt = $("w9-ex");
    bt.addEventListener("click", () => { lens = !lens; bt.textContent = "Phóng đại độ lệch: " + (lens ? "bật" : "tắt"); bt.classList.toggle("on", lens); W.redraw(); });
    function scene(ctx, X, Y, e, lw) {
      for (let i = 0; i <= 13; i++) seg(ctx, X(i), Y(0), X(i), Y(5), COL.grid, 1);
      for (let j = 0; j <= 5; j++) seg(ctx, X(0), Y(j), X(13), Y(j), COL.grid, 1);
      PIECES.forEach(([c, pts, d]) => polyFill(ctx, pts.map(p => [X(p[0] + d[0] * e), Y(p[1] + d[1] * e)]), rgba(COL[c], 0.55), COL.ink, lw));
      seg(ctx, X(0), Y(0), X(13), Y(5), COL.ink, lw * 0.9, [6, 4]);
      if (e > 0.98) { ctx.strokeStyle = COL.red; ctx.lineWidth = lw * 1.6; ctx.strokeRect(X(7), Y(1), X(8) - X(7), Y(0) - Y(1)); }
    }
    W = widget(9, "curry-cv", [270, 340], (ctx, w, h, t) => {
      const e = ease(t), nar = w < 560, { X, Y } = fitBox(w, h, -0.3, 13.3, -0.3, 5.6, 16);
      scene(ctx, X, Y, e, 1.3);
      if (e > 0.98) label(ctx, "ô bị mất", X(7.5), Y(0) + 15, { align: "center", size: 12, weight: 700, color: COL.red });
      if (lens) { // kính lúp quanh chỗ gãy của "cạnh huyền"
        const c = [8 - 3 * e, 3 - e], M = 7, r = Math.min(w, h) * (nar ? 0.2 : 0.24), lx = nar ? w - r - 8 : X(2.6), ly = nar ? r + 8 : Y(3.9), sc = (X(1) - X(0)) * M;
        ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, r, 0, TAU); ctx.fillStyle = COL.bg || "#fbf7ee"; ctx.fill(); ctx.clip();
        ctx.fillStyle = rgba(COL.faint, 0.9); ctx.fillRect(lx - r, ly - r, 2 * r, 2 * r);
        scene(ctx, x => lx + (x - c[0]) * sc, y => ly - (y - c[1]) * sc, e, 2.2);
        ctx.restore(); ctx.beginPath(); ctx.arc(lx, ly, r, 0, TAU); ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(X(c[0]), Y(c[1]), 8, 0, TAU); ctx.stroke();
        label(ctx, "phóng to 7 lần", lx, ly + r + 14, { align: "center", size: 11, weight: 600, color: COL.ink }); }
      setHTML($("w9-stat"), `độ dốc đỏ 3/8 = 0,375 · xanh 2/5 = 0,400 · ${e < 0.5 ? "cạnh huyền lõm vào: diện tích 32" : "cạnh huyền phồng ra: 33 trừ một ô = 32"}`);
    }, { period: 2.6, hold: 2, ping: true });
  })();
});
