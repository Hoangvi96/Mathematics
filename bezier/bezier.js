/* ==========================================================
   Đường cong Bézier — các widget tương tác
   1. thuật toán de Casteljau (bậc 1–5)
   2. đa thức Bernstein: trọng số của từng điểm
   3. vận tốc (hodograph), độ dài (Gauss–Legendre), diện tích (Green)
   4. ghép hai đoạn bậc ba: C⁰ · G¹ · C¹, lược độ cong
   5. chia đôi liên tiếp
   6. trình chỉnh nhịp cubic-bezier của CSS
   Quy ước màu: Pᵢ xanh dương · t xanh lá · B(t) cam · B′(t) tím
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\ct": "\\htmlClass{sym sym-tt}{t}",
    "\\cP": "\\htmlClass{sym sym-pp}{P_{#1}}",
    "\\cB": "\\htmlClass{sym sym-bz}{B}",
    "\\cBd": "\\htmlClass{sym sym-dd}{B'}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, arrow, label, rgba, btnGroup, bindRange } = FX;
  const $ = id => document.getElementById(id);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const fmt = (v, d = 2) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace(".", ",").replace("-", "−");
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const dot = (ctx, x, y, r, fill, line, lw = 1.5) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); } };
  const SUB = "₀₁₂₃₄₅₆₇₈₉";

  /* ---------- toán ---------- */
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  function levels(P, t) { const L = [P]; while (L[L.length - 1].length > 1) { const p = L[L.length - 1], q = []; for (let i = 0; i + 1 < p.length; i++) q.push(lerp(p[i], p[i + 1], t)); L.push(q); } return L; }
  const bez = (P, t) => { let p = P; while (p.length > 1) { const q = []; for (let i = 0; i + 1 < p.length; i++) q.push(lerp(p[i], p[i + 1], t)); p = q; } return p[0]; };
  const diffPts = P => P.slice(1).map((p, i) => [(P.length - 1) * (p[0] - P[i][0]), (P.length - 1) * (p[1] - P[i][1])]);
  const vel = (P, t) => bez(diffPts(P), t);
  const acc = (P, t) => bez(diffPts(diffPts(P)), t);
  const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
  const bern = (i, n, t) => binom(n, i) * t ** i * (1 - t) ** (n - i);
  function split(P, t) { const L = levels(P, t); return [L.map(l => l[0]), L.map(l => l[l.length - 1]).reverse()]; }
  // Gauss–Legendre 5 điểm trên [0, 1]
  const GX = [0.0469100770306680, 0.2307653449471585, 0.5, 0.7692346550528415, 0.9530899229693319], GW = [0.1184634425280945, 0.2393143352496832, 0.2844444444444444, 0.2393143352496832, 0.1184634425280945];
  function arcLen(P, n = 64) { let s = 0; for (let k = 0; k < n; k++) for (let j = 0; j < 5; j++) { const v = vel(P, (k + GX[j]) / n); s += GW[j] * Math.hypot(v[0], v[1]) / n; } return s; }
  function areaChord(P) { // ½∫(x y′ − y x′) dt với P₀ làm gốc: đa thức bậc 2n−1 ⇒ Gauss 5 điểm đúng tuyệt đối khi n ≤ 5
    let s = 0; for (let j = 0; j < 5; j++) { const p = bez(P, GX[j]), v = vel(P, GX[j]); s += GW[j] * ((p[0] - P[0][0]) * v[1] - (p[1] - P[0][1]) * v[0]); } return s / 2; }

  /* ---------- khung toạ độ: hình chữ nhật thế giới [0, A] × [0, 1], tỉ lệ đều, y hướng xuống ---------- */
  function frame(C, A, pad = 26, box = null) {
    const r = box || { x: 0, y: 0, w: C.w, h: C.h }, S = Math.min((r.w - 2 * pad) / A, r.h - 2 * pad);
    const ox = r.x + (r.w - A * S) / 2, oy = r.y + (r.h - S) / 2;
    return { S, X: x => ox + x * S, Y: y => oy + y * S, inv: (px, py) => [(px - ox) / S, (py - oy) / S] };
  }
  // kéo điểm: getPts() trả về [{p, map}] ; onDrag(index, [x, y])
  function draggable(cv, getPts, onDrag, onEnd) {
    MML.grabTouch(cv); let idx = -1;
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", e => { const [px, py] = pos(e), list = getPts(); let best = e.pointerType === "touch" ? 34 : 22;
      idx = -1; list.forEach((it, i) => { const d = Math.hypot(it.map.X(it.p[0]) - px, it.map.Y(it.p[1]) - py); if (d < best) { best = d; idx = i; } });
      if (idx >= 0) { cv.setPointerCapture(e.pointerId); e.preventDefault(); } });
    cv.addEventListener("pointermove", e => { const [px, py] = pos(e);
      if (idx < 0) { const list = getPts(); cv.style.cursor = list.some(it => Math.hypot(it.map.X(it.p[0]) - px, it.map.Y(it.p[1]) - py) < 22) ? "grab" : ""; return; }
      const it = getPts()[idx]; onDrag(idx, it.map.inv(px, py)); });
    const end = () => { if (idx >= 0 && onEnd) onEnd(); idx = -1; }; cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  }
  const path = (ctx, map, pts) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(map.X(p[0]), map.Y(p[1])) : ctx.moveTo(map.X(p[0]), map.Y(p[1]))); };
  const sample = (P, n = 160, a = 0, b = 1) => Array.from({ length: n + 1 }, (_, i) => bez(P, a + (b - a) * i / n));
  function ctrlPoly(ctx, map, P, col, numbered = true, r = 7) {
    ctx.setLineDash([5, 4]); path(ctx, map, P); ctx.strokeStyle = rgba(col, 0.6); ctx.lineWidth = 1.3; ctx.stroke(); ctx.setLineDash([]);
    P.forEach((p, i) => { dot(ctx, map.X(p[0]), map.Y(p[1]), r, COL.faint, col, 2);
      if (numbered) label(ctx, "P" + SUB[i], map.X(p[0]) + 9, map.Y(p[1]) - 9, { color: col, size: 12.5, weight: 700 }); });
  }
  const LV = () => [COL.c1, COL.c3, COL.c4, COL.gold, COL.red];

  /* ---------- 1. de Casteljau ---------- */
  (() => {
    const C = makeCanvas($("cast-cv")), stat = $("w1-stat"), sl = $("w1-t"), out = $("w1-t-out"), btn = $("w1-play");
    const A = 1.7, PRE = {
      1: [[0.25, 0.8], [1.45, 0.2]],
      2: [[0.2, 0.85], [0.85, 0.08], [1.5, 0.85]],
      3: [[0.15, 0.85], [0.4, 0.1], [1.25, 0.1], [1.55, 0.85]],
      4: [[0.12, 0.85], [0.25, 0.12], [0.85, 0.95], [1.4, 0.08], [1.6, 0.8]],
      5: [[0.1, 0.9], [0.2, 0.15], [0.65, 0.05], [0.95, 0.95], [1.5, 0.9], [1.6, 0.15]],
    };
    let deg = 3, P = PRE[3].map(p => p.slice()), t = 0.4, play = true, dir = 1, map = null;
    const setT = v => { t = v; sl.value = v; out.textContent = fmt(v); };
    sl.addEventListener("input", () => { play = false; btn.textContent = "▶ Chạy"; setT(+sl.value); }); setT(t);
    btn.onclick = () => { play = !play; btn.textContent = play ? "⏸ Dừng" : "▶ Chạy"; };
    btnGroup("#w-cast [data-deg]", "deg", d => { deg = +d; P = PRE[deg].map(p => p.slice()); });
    draggable(C.cv, () => P.map(p => ({ p, map })), (i, q) => { P[i] = [clamp(q[0], 0, A), clamp(q[1], 0, 1)]; });
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); map = frame(C, A, 24);
      path(ctx, map, sample(P)); ctx.strokeStyle = rgba(COL.c2, 0.25); ctx.lineWidth = 4; ctx.stroke();
      path(ctx, map, sample(P, Math.max(2, Math.ceil(160 * t)), 0, t)); ctx.strokeStyle = COL.c2; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.stroke();
      ctrlPoly(ctx, map, P, COL.c1);
      const L = levels(P, t), cols = LV();
      for (let k = 1; k < L.length; k++) { const lv = L[k], last = k === L.length - 1, col = cols[k % cols.length];
        if (!last) { path(ctx, map, lv); ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke(); lv.forEach(p => dot(ctx, map.X(p[0]), map.Y(p[1]), 4.5, col)); }
        else dot(ctx, map.X(lv[0][0]), map.Y(lv[0][1]), 8, COL.c2, COL.ink); }
      label(ctx, `t = ${fmt(t)}`, 14, 22, { color: COL.c3, size: 14, weight: 700 });
      const b = L[L.length - 1][0];
      setHTML(stat, `bậc ${deg} · ${deg} tầng nội suy · B(t) = (${fmt(b[0])}; ${fmt(1 - b[1])})`);
    }
    register(C.cv.closest(".widget"), { step(dt) { if (play) { let v = t + dir * dt * 0.22; if (v > 1) { v = 1; dir = -1; } if (v < 0) { v = 0; dir = 1; } setT(v); } draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 2. Bernstein ---------- */
  (() => {
    const C = makeCanvas($("bern-cv")), stat = $("w2-stat");
    let n = 3, t = 0.35, plot = null;
    const pts = n => Array.from({ length: n + 1 }, (_, i) => { const x = 0.1 + 1.0 * i / n; return [x, i === 0 || i === n ? 0.8 : (i % 2 ? 0.12 : 0.62)]; });
    let P = pts(3);
    btnGroup("#w-bern [data-bn]", "bn", v => { n = +v; P = pts(n); });
    const cols = () => [COL.c1, COL.c2, COL.c3, COL.c4, COL.c5, COL.red, COL.gold];
    C.cv.classList.add("touch-draw"); let drag = false;
    const setFrom = e => { if (!plot) return; const r = C.cv.getBoundingClientRect(); t = clamp((e.clientX - r.left - plot.L) / plot.W, 0, 1); };
    C.cv.addEventListener("pointerdown", e => { const r = C.cv.getBoundingClientRect(); if (plot && e.clientX - r.left < plot.L + plot.W + 12) { drag = true; C.cv.setPointerCapture(e.pointerId); setFrom(e); } });
    C.cv.addEventListener("pointermove", e => { if (drag) setFrom(e); });
    C.cv.addEventListener("pointerup", () => drag = false); C.cv.addEventListener("pointercancel", () => drag = false);
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); const cl = cols(), narrow = w < 520;
      const L = 40, T = 18, W = (narrow ? w : w * 0.48) - L - 16, H = (narrow ? h * 0.45 : h - 60) - T;
      plot = { L, W };
      // đồ thị b_{i,n}(t)
      ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, T + H); ctx.lineTo(L + W, T + H); ctx.stroke();
      label(ctx, "1", L - 8, T + 4, { size: 11, align: "right" }); label(ctx, "0", L - 8, T + H + 4, { size: 11, align: "right" });
      label(ctx, "t", L + W, T + H + 15, { size: 12, italic: true, align: "right" });
      for (let i = 0; i <= n; i++) { ctx.beginPath(); for (let k = 0; k <= 120; k++) { const u = k / 120, x = L + u * W, y = T + H - bern(i, n, u) * H; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = cl[i]; ctx.lineWidth = 2.2; ctx.stroke(); dot(ctx, L + t * W, T + H - bern(i, n, t) * H, 4, cl[i]); }
      ctx.strokeStyle = COL.c3; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(L + t * W, T - 4); ctx.lineTo(L + t * W, T + H); ctx.stroke();
      label(ctx, `t = ${fmt(t)}`, L + t * W + 6, T + 10, { color: COL.c3, size: 12.5, weight: 700 });
      // thanh tổng trọng số
      const by = narrow ? T + H + 26 : h - 26, bw = narrow ? w - L - 16 : W; let x = L;
      for (let i = 0; i <= n; i++) { const ww = bern(i, n, t) * bw; ctx.fillStyle = cl[i]; ctx.fillRect(x, by, ww, 12); x += ww; }
      ctx.strokeStyle = COL.axis; ctx.strokeRect(L + 0.5, by + 0.5, bw, 12); label(ctx, "Σ = 1", L + bw, by - 4, { size: 11, align: "right" });
      // đường cong và vòng trọng số
      const box = narrow ? { x: 0, y: by + 18, w, h: h - by - 18 } : { x: w * 0.5, y: 0, w: w * 0.5, h };
      const map = frame(C, 1.2, 22, box);
      path(ctx, map, sample(P)); ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.setLineDash([4, 4]); path(ctx, map, P); ctx.strokeStyle = rgba(COL.ink, 0.35); ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
      P.forEach((p, i) => { const wv = bern(i, n, t); ctx.beginPath(); ctx.arc(map.X(p[0]), map.Y(p[1]), 4 + 30 * Math.sqrt(wv), 0, TAU); ctx.fillStyle = rgba(cl[i], 0.18); ctx.fill(); ctx.strokeStyle = cl[i]; ctx.lineWidth = 1.5; ctx.stroke();
        dot(ctx, map.X(p[0]), map.Y(p[1]), 4, cl[i]); label(ctx, "P" + SUB[i], map.X(p[0]) + 7, map.Y(p[1]) + (p[1] > 0.5 ? 18 : -10), { color: cl[i], size: 12, weight: 700 }); });
      const b = bez(P, t); dot(ctx, map.X(b[0]), map.Y(b[1]), 7, COL.c2, COL.ink);
      let mi = 0; for (let i = 1; i <= n; i++) if (bern(i, n, t) > bern(mi, n, t)) mi = i;
      setHTML(stat, `trọng số lớn nhất: P${SUB[mi]} = ${fmt(bern(mi, n, t), 3)}`);
    }
    register(C.cv.closest(".widget"), { step() { draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 3. vận tốc, độ dài, diện tích ---------- */
  (() => {
    const C = makeCanvas($("deriv-cv")), read = $("w3-read"), stat = $("w3-stat"), btn = $("w3-play");
    let P = [[0.1, 0.85], [0.3, 0.1], [0.95, 0.15], [1.15, 0.8]], t = 0.3, play = true, m = 4, map = null;
    btn.onclick = () => { play = !play; btn.textContent = play ? "⏸ Dừng" : "▶ Chạy"; };
    bindRange("w3-m", v => v, v => m = v);
    draggable(C.cv, () => P.map(p => ({ p, map })), (i, q) => { P[i] = [clamp(q[0], 0, 1.25), clamp(q[1], 0, 1)]; });
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); const narrow = w < 480;
      const left = narrow ? { x: 0, y: 0, w, h: h * 0.62 } : { x: 0, y: 0, w: w * 0.62, h }, right = narrow ? { x: 0, y: h * 0.62, w, h: h * 0.38 } : { x: w * 0.62, y: 0, w: w * 0.38, h };
      map = frame(C, 1.25, 20, left);
      const cs = sample(P);
      path(ctx, map, cs); ctx.closePath(); ctx.fillStyle = rgba(COL.c2, 0.1); ctx.fill();
      ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(map.X(P[3][0]), map.Y(P[3][1])); ctx.lineTo(map.X(P[0][0]), map.Y(P[0][1])); ctx.strokeStyle = rgba(COL.c2, 0.6); ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
      path(ctx, map, cs); ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.8; ctx.stroke();
      // đường gấp khúc m đoạn
      const poly = Array.from({ length: m + 1 }, (_, i) => bez(P, i / m)); let pl = 0; for (let i = 1; i <= m; i++) pl += Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]);
      path(ctx, map, poly); ctx.strokeStyle = COL.c3; ctx.lineWidth = 1.6; ctx.stroke(); poly.forEach(p => dot(ctx, map.X(p[0]), map.Y(p[1]), 3, COL.c3));
      ctrlPoly(ctx, map, P, COL.c1);
      const b = bez(P, t), v = vel(P, t), k = 0.22;
      arrow(ctx, map.X(b[0]), map.Y(b[1]), v[0] * k * map.S, v[1] * k * map.S, COL.c4, 2.4, 9);
      dot(ctx, map.X(b[0]), map.Y(b[1]), 6, COL.c2, COL.ink);
      // đồ thị vận tốc (hodograph)
      const D = diffPts(P), ext = Math.max(0.5, ...D.map(d => Math.max(Math.abs(d[0]), Math.abs(d[1]))));
      const hs = Math.min(right.w, right.h) / 2 - 22, hx = right.x + right.w / 2, hy = right.y + right.h / 2 + 6, sc = hs / ext;
      const hm = { S: sc, X: x => hx + x * sc, Y: y => hy + y * sc };
      ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hx - hs, hy); ctx.lineTo(hx + hs, hy); ctx.moveTo(hx, hy - hs); ctx.lineTo(hx, hy + hs); ctx.stroke();
      ctx.setLineDash([4, 4]); path(ctx, hm, D); ctx.strokeStyle = rgba(COL.c4, 0.5); ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
      path(ctx, hm, sample(D, 80)); ctx.strokeStyle = COL.c4; ctx.lineWidth = 2.2; ctx.stroke();
      D.forEach((d, i) => { dot(ctx, hm.X(d[0]), hm.Y(d[1]), 4, COL.faint, COL.c4); label(ctx, `3(P${SUB[i + 1]}−P${SUB[i]})`, hm.X(d[0]) + (d[0] > 0 ? -6 : 6), hm.Y(d[1]) - 7, { color: COL.c4, size: 10.5, align: d[0] > 0 ? "right" : "left" }); });
      arrow(ctx, hx, hy, v[0] * sc, v[1] * sc, COL.c4, 2.2, 8);
      label(ctx, "đồ thị vận tốc B′(t)", right.x + 10, right.y + 16, { color: COL.c4, size: 12, weight: 700 });
      const L = arcLen(P), A = Math.abs(areaChord(P));
      setHTML(read, `Độ dài (Gauss–Legendre): <b>L ≈ ${fmt(L, 5)}</b> · ${m} đoạn thẳng: ${fmt(pl, 5)} (thiếu ${fmt((L - pl) / L * 100, 3)}%)<br>Diện tích giữa đường cong và dây cung (công thức Green, chính xác): <b>${fmt(A, 5)}</b>`);
      setHTML(stat, `t = ${fmt(t)} · |B′(t)| = ${fmt(Math.hypot(v[0], v[1]))}`);
    }
    register(C.cv.closest(".widget"), { step(dt) { if (play) t = (t + dt * 0.18) % 1; draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 4. ghép hai đoạn ---------- */
  (() => {
    const C = makeCanvas($("join-cv")), stat = $("w4-stat"), comb = $("w4-comb");
    // 7 điểm: P0 P1 P2 [P3=Q0] Q1 Q2 Q3
    let K = [[0.1, 0.75], [0.25, 0.1], [0.6, 0.1], [0.8, 0.5], [1.0, 0.9], [1.35, 0.9], [1.5, 0.3]], mode = "c1", map = null;
    function enforce(from) { // giữ điều kiện ở điểm nối, ưu tiên tay cầm vừa kéo
      if (mode === "c0") return; const a = K[3], src = from === 4 ? 4 : 2, dst = src === 2 ? 4 : 2, d = [K[src][0] - a[0], K[src][1] - a[1]], L = Math.hypot(...d) || 1e-9;
      const len = mode === "c1" ? L : Math.hypot(K[dst][0] - a[0], K[dst][1] - a[1]);
      K[dst] = [a[0] - d[0] / L * len, a[1] - d[1] / L * len];
    }
    btnGroup("#w-join [data-jm]", "jm", v => { mode = v; enforce(2); }); enforce(2);
    draggable(C.cv, () => K.map(p => ({ p, map })), (i, q) => { q = [clamp(q[0], 0, 1.6), clamp(q[1], 0, 1)];
      if (i === 3) { const dx = q[0] - K[3][0], dy = q[1] - K[3][1]; [2, 4].forEach(j => K[j] = [K[j][0] + dx, K[j][1] + dy]); K[3] = q; }
      else { K[i] = q; if (i === 2 || i === 4) enforce(i); } });
    const kappa = (P, t) => { const v = vel(P, t), a = acc(P, t), s = Math.hypot(v[0], v[1]); return (v[0] * a[1] - v[1] * a[0]) / (s * s * s || 1e-9); };
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h);
      const GH = 58; map = frame(C, 1.6, 20, { x: 0, y: 0, w, h: h - GH });
      const S1 = K.slice(0, 4), S2 = K.slice(3);
      if (comb.checked) for (const S of [S1, S2]) { const tips = [];
        for (let k = 0; k <= 60; k++) { const t = k / 60, p = bez(S, t), v = vel(S, t), s = Math.hypot(v[0], v[1]) || 1, nx = -v[1] / s, ny = v[0] / s, c = clamp(-kappa(S, t) * 0.03, -0.3, 0.3);
          const q = [p[0] + nx * c, p[1] + ny * c]; tips.push(q); if (k % 2 === 0) { ctx.beginPath(); ctx.moveTo(map.X(p[0]), map.Y(p[1])); ctx.lineTo(map.X(q[0]), map.Y(q[1])); ctx.strokeStyle = rgba(COL.c4, 0.3); ctx.lineWidth = 1; ctx.stroke(); } }
        path(ctx, map, tips); ctx.strokeStyle = rgba(COL.c4, 0.7); ctx.lineWidth = 1.2; ctx.stroke(); }
      path(ctx, map, sample(S1)); ctx.strokeStyle = COL.c2; ctx.lineWidth = 3; ctx.stroke();
      path(ctx, map, sample(S2)); ctx.strokeStyle = COL.c5; ctx.lineWidth = 3; ctx.stroke();
      [[0, 1], [2, 3], [3, 4], [5, 6]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(map.X(K[a][0]), map.Y(K[a][1])); ctx.lineTo(map.X(K[b][0]), map.Y(K[b][1])); ctx.strokeStyle = rgba(COL.c1, 0.7); ctx.lineWidth = 1.4; ctx.stroke(); });
      K.forEach((p, i) => i === 3 ? (ctx.fillStyle = COL.c1, ctx.fillRect(map.X(p[0]) - 6, map.Y(p[1]) - 6, 12, 12)) : dot(ctx, map.X(p[0]), map.Y(p[1]), 6, COL.faint, COL.c1, 2));
      // vận tốc dọc theo đường: đoạn 1 với s ∈ [0,1], đoạn 2 với s ∈ [1,2]
      const L = 50, W = w - L - 16, T = h - GH + 8, H = GH - 22;
      const sp = []; for (let k = 0; k <= 200; k++) { const s = 2 * k / 200, S = s <= 1 ? S1 : S2, t = s <= 1 ? s : s - 1, v = vel(S, Math.min(1, t)); sp.push([s, Math.hypot(v[0], v[1])]); }
      const mx = Math.max(...sp.map(q => q[1])) * 1.1 || 1;
      ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, T + H); ctx.lineTo(L + W, T + H); ctx.moveTo(L + W / 2, T); ctx.lineTo(L + W / 2, T + H); ctx.stroke();
      ctx.beginPath(); sp.forEach(([s, v], k) => { const x = L + s / 2 * W, y = T + H - v / mx * H; if (k === 101) ctx.moveTo(x, y); else k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.strokeStyle = COL.c4; ctx.lineWidth = 2; ctx.stroke();
      label(ctx, "|B′|", L - 8, T + 10, { size: 11, align: "right", color: COL.c4 }); label(ctx, "điểm nối", L + W / 2 + 4, T + H - 3, { size: 10.5 });
      const v1 = vel(S1, 1), v2 = vel(S2, 0), a1 = Math.atan2(v1[1], v1[0]), a2 = Math.atan2(v2[1], v2[0]); let da = Math.abs(a1 - a2) * 180 / PI; if (da > 180) da = 360 - da;
      setHTML(stat, `góc lệch tiếp tuyến ${fmt(da, 1)}° · |v| hai bên: ${fmt(Math.hypot(...v1))} / ${fmt(Math.hypot(...v2))}`);
    }
    register(C.cv.closest(".widget"), { step() { draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 5. chia đôi ---------- */
  (() => {
    const C = makeCanvas($("sub-cv")), stat = $("w5-stat");
    let P = [[0.1, 0.85], [0.35, 0.05], [1.05, 0.05], [1.4, 0.8]], k = 1, t0 = 0.5, map = null;
    bindRange("w5-k", v => (2 ** v) + " mảnh", v => k = v); bindRange("w5-t", v => fmt(v), v => t0 = v);
    draggable(C.cv, () => P.map(p => ({ p, map })), (i, q) => { P[i] = [clamp(q[0], 0, 1.5), clamp(q[1], 0, 1)]; });
    function pieces() { let ps = [P]; for (let j = 0; j < k; j++) ps = ps.flatMap(Q => split(Q, j === 0 ? t0 : 0.5)); return ps; }
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); map = frame(C, 1.5, 22);
      path(ctx, map, sample(P, 200)); ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.4; ctx.stroke();
      const ps = pieces(); let err = 0;
      ps.forEach((Q, j) => { const col = j % 2 ? COL.c4 : COL.c1; path(ctx, map, Q); ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.stroke();
        Q.forEach((p, i) => { if (i === 0 || i === 3) dot(ctx, map.X(p[0]), map.Y(p[1]), k > 3 ? 2 : 3.5, col); else dot(ctx, map.X(p[0]), map.Y(p[1]), k > 3 ? 1.5 : 3, null, col, 1.2);
          if (i === 1 || i === 2) { let dm = 1e9; for (let s = 0; s <= 40; s++) { const c = bez(Q, s / 40); dm = Math.min(dm, Math.hypot(c[0] - p[0], c[1] - p[1])); } err = Math.max(err, dm); } }); });
      P.forEach((p, i) => { dot(ctx, map.X(p[0]), map.Y(p[1]), 7, null, COL.ink, 1.5); label(ctx, "P" + SUB[i], map.X(p[0]) + 9, map.Y(p[1]) - 9, { color: COL.ink, size: 12, weight: 700 }); });
      if (k >= 1) { const c = bez(P, t0); dot(ctx, map.X(c[0]), map.Y(c[1]), 6, COL.c3, COL.ink); }
      setHTML(stat, `${ps.length} mảnh · sai lệch lớn nhất ≈ ${fmt(err * 100, 3)}% chiều cao khung`);
    }
    register(C.cv.closest(".widget"), { step() { draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 6. cubic-bezier của CSS ---------- */
  (() => {
    const C = makeCanvas($("ease-cv")), css = $("w6-css"), stat = $("w6-stat");
    let H1 = [0.25, 0.1], H2 = [0.25, 1], clock = 0, gmap = null;
    const Y0 = -0.35, Y1 = 1.45;
    const setEz = s => { const v = s.split(",").map(Number); H1 = [v[0], v[1]]; H2 = [v[2], v[3]]; clock = 0; };
    btnGroup("#w-ease [data-ez]", "ez", setEz);
    // y(x) của hàm nhịp: giải x(t) = x bằng Newton, dự phòng chia đôi
    function ease(x) { const P = [[0, 0], H1, H2, [1, 1]]; let t = x;
      for (let i = 0; i < 8; i++) { const e = bez(P, t)[0] - x, d = vel(P, t)[0]; if (Math.abs(e) < 1e-7) break; if (Math.abs(d) < 1e-6) break; t = clamp(t - e / d, 0, 1); }
      if (Math.abs(bez(P, t)[0] - x) > 1e-5) { let a = 0, b = 1; for (let i = 0; i < 40; i++) { t = (a + b) / 2; bez(P, t)[0] < x ? (a = t) : (b = t); } }
      return bez(P, t)[1]; }
    const gm = () => gmap;
    draggable(C.cv, () => [{ p: [H1[0], H1[1]], map: gm() }, { p: [H2[0], H2[1]], map: gm() }], (i, q) => {
      const v = [clamp(q[0], 0, 1), clamp(q[1], Y0, Y1)]; if (i === 0) H1 = v; else H2 = v;
      document.querySelectorAll("#w-ease [data-ez]").forEach(b => b.classList.remove("on")); });
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); const narrow = w < 560;
      const side = Math.min(narrow ? w - 60 : w * 0.45, (h - 30) / ((Y1 - Y0)) ), gx = 44, gy = 14 + Y1 * side;
      gmap = { S: side, X: x => gx + x * side, Y: y => gy - y * side, inv: (px, py) => [(px - gx) / side, (gy - py) / side] };
      const m = gmap;
      ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.strokeRect(m.X(0), m.Y(1), side, side);
      ctx.strokeStyle = COL.axis; ctx.beginPath(); ctx.moveTo(m.X(0), m.Y(Y1)); ctx.lineTo(m.X(0), m.Y(Y0)); ctx.moveTo(m.X(0), m.Y(0)); ctx.lineTo(m.X(1), m.Y(0)); ctx.stroke();
      label(ctx, "tiến độ ↑", m.X(0) + 6, m.Y(Y1) + 12, { size: 11 }); label(ctx, "thời gian →", m.X(1), m.Y(0) + 14, { size: 11, align: "right" });
      label(ctx, "1", m.X(0) - 6, m.Y(1) + 4, { size: 11, align: "right" }); label(ctx, "0", m.X(0) - 6, m.Y(0) + 4, { size: 11, align: "right" });
      const P = [[0, 0], H1, H2, [1, 1]];
      ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(m.X(0), m.Y(0)); ctx.lineTo(m.X(1), m.Y(1)); ctx.strokeStyle = rgba(COL.muted, 0.6); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); for (let i = 0; i <= 160; i++) { const p = bez(P, i / 160); i ? ctx.lineTo(m.X(p[0]), m.Y(p[1])) : ctx.moveTo(m.X(p[0]), m.Y(p[1])); } ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.8; ctx.stroke();
      [[[0, 0], H1], [[1, 1], H2]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(m.X(a[0]), m.Y(a[1])); ctx.lineTo(m.X(b[0]), m.Y(b[1])); ctx.strokeStyle = COL.c1; ctx.lineWidth = 1.5; ctx.stroke(); dot(ctx, m.X(b[0]), m.Y(b[1]), 7.5, COL.c1, COL.ink); });
      // hoạt hình
      const DUR = 1.6, PAUSE = 0.7, c = clock % (DUR + PAUSE), x = Math.min(1, c / DUR), y = ease(x);
      dot(ctx, m.X(x), m.Y(y), 5, COL.c2, COL.ink);
      const tx0 = narrow ? 20 : m.X(1) + 50, tx1 = w - 30, ty = narrow ? h - 20 : m.Y(0.5);
      if (!narrow) { ctx.strokeStyle = COL.faint; ctx.lineWidth = 2; for (const yy of [ty - 28, ty + 28]) { ctx.beginPath(); ctx.moveTo(tx0, yy); ctx.lineTo(tx1, yy); ctx.stroke(); } }
      ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.setLineDash([2, 4]); for (const xx of [tx0, tx1]) { ctx.beginPath(); ctx.moveTo(xx, ty - 40); ctx.lineTo(xx, ty + 40); ctx.stroke(); } ctx.setLineDash([]);
      dot(ctx, tx0 + (tx1 - tx0) * x, ty + 28, 9, rgba(COL.muted, 0.35));
      dot(ctx, tx0 + (tx1 - tx0) * y, ty - 28, 13, COL.c2, COL.ink);
      label(ctx, "theo nhịp", tx0, ty - 50, { size: 11.5, color: COL.c2, weight: 700 }); label(ctx, "đều (linear)", tx0, ty + 52, { size: 11.5 });
      const f = v => (Math.round(v * 100) / 100).toString();
      css.textContent = `transition-timing-function: cubic-bezier(${f(H1[0])}, ${f(H1[1])}, ${f(H2[0])}, ${f(H2[1])});`;
      setHTML(stat, `thời gian ${fmt(x)} → tiến độ ${fmt(y)}`);
    }
    register(C.cv.closest(".widget"), { step(dt) { clock += dt; draw(); }, resize() { C.resize(); draw(); } });
  })();
});
