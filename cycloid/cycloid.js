/* ==========================================================
   Đường cycloid — các widget tương tác
   1. bánh xe lăn (cycloid, trochoid, vận tốc tức thời)
   2. tiếp tuyến · độ dài · diện tích (đạo hàm và tổng tích phân)
   3. cuộc đua brachistochrone (thời gian tính bằng tích phân số)
   4. tia sáng khúc xạ qua các lớp (lời giải của Johann Bernoulli)
   5. máng cycloid đẳng thời so với máng tròn
   Quy ước màu: r xanh dương · t xanh lá · v cam · T tím
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\rr": "\\htmlClass{sym sym-r}{r}",
    "\\pt": "\\htmlClass{sym sym-t}{t}",
    "\\cvel": "\\htmlClass{sym sym-vel}{v}",
    "\\cT": "\\htmlClass{sym sym-time}{T}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, arrow, label, rgba, btnGroup, bindRange } = FX;
  const $ = id => document.getElementById(id);
  const G = 9.8;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const fmt = (v, d = 2) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace(".", ",").replace("-", "−");
  const dot = (ctx, x, y, r, fill, line) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line) { ctx.strokeStyle = line; ctx.lineWidth = 1.5; ctx.stroke(); } };
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  // nghiệm của θ − sin θ = x trên [0, 2π] (chia đôi: hàm đồng biến)
  function invCyc(x) { let a = 0, b = TAU; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; (m - Math.sin(m) < x ? (a = m) : (b = m)); } return (a + b) / 2; }

  /* ---------- 1. Bánh xe lăn ---------- */
  (() => {
    const cv = $("roll-cv"), C = makeCanvas(cv), btn = $("w1-play"), sl = $("w1-d"), out = $("w1-d-out"), stat = $("w1-stat");
    let th = 0, play = true, d = 1;
    btn.onclick = () => { play = !play; btn.textContent = play ? "⏸ Dừng" : "▶ Chạy"; };
    const setD = v => { d = v; out.textContent = fmt(v); th = 0; };
    sl.addEventListener("input", () => setD(+sl.value)); setD(+sl.value);
    document.querySelectorAll("#w-roll [data-d]").forEach(b => b.addEventListener("click", () => { sl.value = b.dataset.d; setD(+b.dataset.d); }));
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h);
      const R = Math.min(h / 4.4, w / 9), ext = Math.max(1, d);
      const gy = h - 18 - Math.max(0, d - 1) * R, x0 = 14 + ext * R, thMax = (w - 14 - ext * R - x0) / R;
      if (th > thMax) th = 0;
      const X = u => x0 + u * R, Y = v => gy - v * R;
      const P = u => [u - d * Math.sin(u), 1 - d * Math.cos(u)];
      // mặt đường + mốc mỗi vòng quay
      ctx.strokeStyle = COL.axis; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, gy + 0.5); ctx.lineTo(w, gy + 0.5); ctx.stroke();
      for (let k = 1; k * TAU <= thMax + 1e-9; k++) { const x = X(k * TAU); ctx.beginPath(); ctx.moveTo(x, gy - 4); ctx.lineTo(x, gy + 4); ctx.stroke();
        label(ctx, k === 1 ? "2πr" : k + "·2πr", x, gy + 15, { size: 11, align: "center" }); }
      // cả đường (mờ) và phần đã vẽ
      const path = (a, b) => { ctx.beginPath(); const n = Math.max(2, Math.ceil((b - a) * 40)); for (let i = 0; i <= n; i++) { const p = P(a + (b - a) * i / n); i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])); } };
      ctx.setLineDash([4, 5]); path(0, thMax); ctx.strokeStyle = rgba(COL.c1, 0.3); ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
      if (th > 0.01) { path(0, th); ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.6; ctx.lineJoin = "round"; ctx.stroke(); }
      // bánh xe
      const cx = X(th), cy = Y(1);
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = rgba(COL.ink, 0.035); ctx.fill(); ctx.strokeStyle = rgba(COL.ink, 0.75); ctx.lineWidth = 2; ctx.stroke();
      if (Math.abs(d - 1) > 1e-3) { ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(cx, cy, d * R, 0, TAU); ctx.strokeStyle = rgba(COL.ink, 0.25); ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]); }
      ctx.strokeStyle = rgba(COL.ink, 0.28); ctx.lineWidth = 1;
      for (let k = 0; k < 6; k++) { const a = -th + k * PI / 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - Math.sin(a) * R, cy + Math.cos(a) * R); ctx.stroke(); }
      // điểm đánh dấu, điểm tiếp đất, vận tốc
      const p = P(th), px = X(p[0]), py = Y(p[1]), gx = X(th);
      ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(px, py); ctx.strokeStyle = COL.muted; ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
      const vx = 1 - d * Math.cos(th), vy = d * Math.sin(th), sp = Math.hypot(vx, vy);
      arrow(ctx, cx, cy, R * 0.75, 0, rgba(COL.ink, 0.45), 1.6);
      arrow(ctx, px, py, vx * R * 0.75, -vy * R * 0.75, COL.c2, 2.4, 8);
      dot(ctx, cx, cy, 3, COL.ink); dot(ctx, gx, gy, 4, COL.ink); dot(ctx, px, py, 6, COL.c2, COL.ink);
      label(ctx, "v", px + vx * R * 0.75 + 6, py - vy * R * 0.75 - 4, { color: COL.c2, size: 13, weight: 700, italic: true });
      setHTML(stat, `t = ${fmt(th % TAU)} rad · |v<sub>P</sub>| = ${fmt(sp)} × v<sub>tâm</sub>`);
    }
    register(cv.closest(".widget"), { step(dt) { if (play) th += dt * 1.25; draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 2. Tiếp tuyến · độ dài · diện tích ---------- */
  (() => {
    const C = makeCanvas($("calc-cv")), read = $("w2-read");
    let mode = "tan", n = 6, ph = 1.2;
    btnGroup("#w-calc [data-cm]", "cm", m => mode = m);
    bindRange("w2-n", v => v, v => n = v);
    const cyc = t => [t - Math.sin(t), 1 - Math.cos(t)];
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h);
      const S = Math.min((w - 40) / TAU, (h - 56) / 2.25), x0 = (w - TAU * S) / 2, gy = h - 30;
      const X = u => x0 + u * S, Y = v => gy - v * S;
      ctx.strokeStyle = COL.axis; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(8, gy + 0.5); ctx.lineTo(w - 8, gy + 0.5); ctx.stroke();
      label(ctx, "0", X(0), gy + 16, { size: 11, align: "center" }); label(ctx, "2πr", X(TAU), gy + 16, { size: 11, align: "center" });
      const arch = (col, lw) => { ctx.beginPath(); for (let i = 0; i <= 240; i++) { const p = cyc(TAU * i / 240); i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])); } ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); };
      if (mode === "tan") {
        const t = 0.15 + (1 - Math.cos(ph)) / 2 * (TAU - 0.3), p = cyc(t);
        arch(COL.ink, 2);
        ctx.beginPath(); ctx.arc(X(t), Y(1), S, 0, TAU); ctx.strokeStyle = rgba(COL.ink, 0.3); ctx.lineWidth = 1.2; ctx.stroke();
        // tiếp tuyến: hướng (1 − cos t, sin t), đi qua đỉnh bánh (t, 2)
        const dx = 1 - Math.cos(t), dy = Math.sin(t), L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, gy + 6); ctx.clip();
        ctx.beginPath(); ctx.moveTo(X(p[0] - ux * 4), Y(p[1] - uy * 4)); ctx.lineTo(X(p[0] + ux * 4), Y(p[1] + uy * 4)); ctx.strokeStyle = COL.c2; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
        ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(X(p[0]), Y(p[1])); ctx.lineTo(X(t), Y(0)); ctx.strokeStyle = COL.c3; ctx.lineWidth = 1.4; ctx.stroke(); ctx.setLineDash([]);
        dot(ctx, X(t), Y(2), 5, COL.faint, COL.c2); dot(ctx, X(t), Y(0), 4, COL.ink); dot(ctx, X(p[0]), Y(p[1]), 6, COL.c1, COL.ink);
        label(ctx, "đỉnh bánh", X(t) + 9, Y(2) + 4, { color: COL.c2, size: 12, weight: 600 });
        label(ctx, "tiếp đất", X(t) + 7, gy - 6, { color: COL.c3, size: 12, weight: 600 });
        label(ctx, "tiếp tuyến", 14, 20, { color: COL.c2, size: 12.5, weight: 700 }); label(ctx, "pháp tuyến", 90, 20, { color: COL.c3, size: 12.5, weight: 700 });
        const slope = Math.cos(t / 2) / Math.sin(t / 2);
        setHTML(read, `t = ${fmt(t)} rad · dy/dx = cot(t/2) = <b>${Math.abs(slope) > 99 ? (slope > 0 ? "rất lớn" : "rất âm") : fmt(slope)}</b> · tiếp tuyến nghiêng ${fmt(90 - t / 2 * 180 / PI, 1)}° so với mặt đường. Nó luôn đi qua đỉnh bánh, còn pháp tuyến đi qua điểm tiếp đất.`);
      } else if (mode === "len") {
        arch(rgba(COL.ink, 0.3), 5);
        let sum = 0, prev = cyc(0); ctx.beginPath(); ctx.moveTo(X(0), Y(0));
        for (let i = 1; i <= n; i++) { const p = cyc(TAU * i / n); sum += Math.hypot(p[0] - prev[0], p[1] - prev[1]); ctx.lineTo(X(p[0]), Y(p[1])); prev = p; }
        ctx.strokeStyle = COL.c4; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.stroke();
        if (n <= 40) for (let i = 0; i <= n; i++) { const p = cyc(TAU * i / n); dot(ctx, X(p[0]), Y(p[1]), 3, COL.c4); }
        setHTML(read, `Tổng ${n} đoạn thẳng: <b>L ≈ ${fmt(sum, 4)} r</b> · Giá trị đúng (tích phân): <b>8r</b> · còn thiếu ${fmt((8 - sum) / 8 * 100, 3)}%`);
      } else {
        const dx = TAU / n; let sum = 0;
        for (let i = 0; i < n; i++) { const ym = 1 - Math.cos(invCyc((i + 0.5) * dx)); sum += ym * dx;
          ctx.fillStyle = rgba(COL.c3, 0.22); ctx.fillRect(X(i * dx), Y(ym), dx * S, ym * S);
          if (n <= 50) { ctx.strokeStyle = rgba(COL.c3, 0.8); ctx.lineWidth = 1; ctx.strokeRect(X(i * dx), Y(ym), dx * S, ym * S); } }
        arch(COL.ink, 2);
        setHTML(read, `Tổng ${n} hình chữ nhật: <b>S ≈ ${fmt(sum, 4)} r²</b> · Giá trị đúng: <b>3πr² ≈ 9,4248 r²</b> · sai số ${fmt(Math.abs(sum - 3 * PI) / (3 * PI) * 100, 3)}%`);
      }
    }
    register(C.cv.closest(".widget"), { step(dt) { if (mode === "tan") ph += dt * 0.5; draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 3. Cuộc đua brachistochrone ---------- */
  (() => {
    const cv = $("race-cv"); cv.classList.add("touch-draw");
    const C = makeCanvas(cv), read = $("w4-read"), stat = $("w4-stat"), slx = $("w4-bx"), sly = $("w4-by"), ox = $("w4-bx-out"), oy = $("w4-by-out");
    let bx = 3.14, by = 2, curves = [], cyc = null, tSim = 0, run = true, rate = 1;
    const N = 1200;
    // thời gian dọc một đường gấp khúc: trên mỗi đoạn gia tốc không đổi ⇒ dt = 2·ds / (v₁ + v₂), đúng tuyệt đối
    function timed(pts) { const T = [0]; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const v = Math.sqrt(2 * G * Math.max(0, y0)) + Math.sqrt(2 * G * Math.max(0, y1)); T.push(T[i - 1] + (v > 0 ? 2 * Math.hypot(x1 - x0, y1 - y0) / v : 0)); } return T; }
    function build() {
      const q = i => (i / N) ** 2;               // dày hơn ở gần A, nơi vận tốc còn nhỏ
      const line = Array.from({ length: N + 1 }, (_, i) => [bx * q(i), by * q(i)]);
      const c = (bx * bx + by * by) / (2 * bx), phB = Math.atan2(by, c - bx);
      const arc = Array.from({ length: N + 1 }, (_, i) => { const f = phB * q(i); return [c - c * Math.cos(f), c * Math.sin(f)]; });
      const drop = [...Array.from({ length: N / 2 + 1 }, (_, i) => [0, by * (i / (N / 2)) ** 2]), ...Array.from({ length: N / 2 }, (_, i) => [bx * (i + 1) / (N / 2), by])];
      // cycloid qua A và B: (θ − sin θ)/(1 − cos θ) = x_B / y_B
      let a = 1e-6, b = TAU - 1e-6; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; ((m - Math.sin(m)) / (1 - Math.cos(m)) < bx / by ? (a = m) : (b = m)); }
      const thB = (a + b) / 2, R = by / (1 - Math.cos(thB));
      const cp = Array.from({ length: N + 1 }, (_, i) => { const t = thB * i / N; return [R * (t - Math.sin(t)), R * (1 - Math.cos(t))]; });
      cyc = { R, thB, T: thB * Math.sqrt(R / G) };
      curves = [
        { name: "Đường thẳng", col: "c1", pts: line, T: timed(line) },
        { name: "Cung tròn (Galileo)", col: "c4", pts: arc, T: timed(arc) },
        { name: "Rơi thẳng rồi trượt ngang", col: "c3", pts: drop, T: timed(drop) },
        { name: "Cycloid", col: "c2", pts: cp, T: cp.map((_, i) => thB * i / N * Math.sqrt(R / G)), lw: 3 },
      ];
      curves.forEach(k => k.total = k.T[k.T.length - 1]);
      rate = Math.max(...curves.map(k => k.total)) / 4.5;   // đường chậm nhất về đích sau ~4,5 s xem
    }
    function at(k, t) { const T = k.T; if (t >= k.total) return k.pts[k.pts.length - 1];
      let lo = 0, hi = T.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; T[m] <= t ? (lo = m) : (hi = m); }
      const u = (t - T[lo]) / (T[hi] - T[lo] || 1), a = k.pts[lo], b = k.pts[hi]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
    function setB(x, y) { bx = clamp(Math.round(x * 20) / 20, 1, 6); by = clamp(Math.round(y * 20) / 20, 0.4, 3); slx.value = bx; sly.value = by;
      ox.textContent = fmt(bx) + " m"; oy.textContent = fmt(by) + " m"; build(); tSim = 0; run = false; }
    slx.addEventListener("input", () => setB(+slx.value, by)); sly.addEventListener("input", () => setB(bx, +sly.value));
    $("w4-go").addEventListener("click", () => { tSim = 0; run = true; });
    let view = null, drag = false;
    const toWorld = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - view.x0) / view.S, (e.clientY - r.top - view.y0) / view.S]; };
    cv.addEventListener("pointerdown", e => { if (!view) return; drag = true; cv.setPointerCapture(e.pointerId); setB(...toWorld(e)); });
    cv.addEventListener("pointermove", e => { if (drag) setB(...toWorld(e)); });
    const end = () => { drag = false; }; cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    setB(bx, by); run = true;
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h);
      const S = Math.min((w - 40) / 6.6, (h - 30) / 4.0), x0 = (w - 6.6 * S) / 2 + 0.3 * S, y0 = 18 + 0.12 * S;
      view = { S, x0, y0 }; const X = x => x0 + x * S, Y = y => y0 + y * S;
      ctx.setLineDash([3, 5]); ctx.strokeStyle = COL.grid; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(X(-0.3), Y(0)); ctx.lineTo(X(6.3), Y(0)); ctx.moveTo(X(-0.3), Y(by)); ctx.lineTo(X(6.3), Y(by)); ctx.stroke(); ctx.setLineDash([]);
      for (const k of curves) { ctx.beginPath(); k.pts.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])));
        ctx.strokeStyle = rgba(COL[k.col], 0.85); ctx.lineWidth = k.lw || 2; ctx.lineJoin = "round"; ctx.stroke(); }
      dot(ctx, X(0), Y(0), 5, COL.ink); label(ctx, "A", X(0) - 16, Y(0) + 5, { color: COL.ink, size: 14, weight: 700 });
      dot(ctx, X(bx), Y(by), 9, null, COL.ink); dot(ctx, X(bx), Y(by), 3, COL.ink); label(ctx, "B", X(bx) + 12, Y(by) - 8, { color: COL.ink, size: 14, weight: 700 });
      // hạt cườm: hạt về đích trước được vẽ sau cùng
      [...curves].sort((a, b) => b.total - a.total).forEach(k => { const p = at(k, tSim); dot(ctx, X(p[0]), Y(p[1]), 7, COL[k.col], rgba(COL.ink, 0.5)); });
      label(ctx, `t = ${fmt(tSim, 3)} s`, w - 12, 20, { color: COL.ink, size: 13, weight: 700, align: "right" });
      label(ctx, "kéo điểm B", X(bx) + 12, Y(by) + 14, { size: 11 });
      const rank = [...curves].sort((a, b) => a.total - b.total), medal = ["🥇", "🥈", "🥉", "4."];
      let s = rank.map((k, i) => `<div class="race-row"><span>${medal[i]}</span><span class="dot" style="background:${COL[k.col]}"></span><span class="nm">${k.name}</span><b>${fmt(k.total, 3)} s</b><span class="ok">${tSim >= k.total ? "✓" : ""}</span></div>`).join("");
      const line = curves[0].total;
      s += `<p class="small" style="margin:8px 0 0">Cycloid nhanh hơn đường thẳng <b>${fmt((1 - cyc.T / line) * 100, 1)}%</b>, dù dài hơn.`;
      if (cyc.thB > PI && 2 * cyc.R - by > 0.005) s += ` Nó lặn xuống sâu ${fmt(2 * cyc.R)} m, thấp hơn B ${fmt(2 * cyc.R - by)} m, rồi mới leo lên.`;
      s += "</p>";
      setHTML(read, s);
      setHTML(stat, `r = ${fmt(cyc.R)} m · θ<sub>B</sub> = ${fmt(cyc.thB * 180 / PI, 0)}°`);
    }
    register(cv.closest(".widget"), { step(dt) { if (run) tSim = Math.min(tSim + dt * rate, Math.max(...curves.map(k => k.total))); draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 4. Tia sáng qua các lớp (Snell) ---------- */
  (() => {
    const C = makeCanvas($("snell-cv")), stat = $("w3-stat"), norm = $("w3-norm");
    let n = 5, ray = null, tt = 0;
    const K = 1 / (2 * Math.sqrt(G));          // sin θ / v trên cycloid r = 1
    function build() {
      // mỗi lớp lấy một vận tốc đại diện v nằm giữa √(2g·y_trên) và √(2g·y_dưới), chọn sao cho tia đi đúng
      // lượng ngang ∫ tan θ dy của lớp đó; khi ấy sin θ / v = K ở mọi lớp và các điểm gãy nằm đúng trên cycloid
      const hh = 2 / n, down = [[0, 0]], seg = [], Fi = y => 2 * Math.asin(Math.sqrt(Math.min(1, y / 2))) - Math.sqrt(Math.max(0, y * (2 - y)));
      for (let i = 0; i < n; i++) { const dx = Fi((i + 1) * hh) - Fi(i * hh), s = dx / Math.hypot(dx, hh), p = down[i];
        down.push([p[0] + dx, p[1] + hh]); seg.push({ s, dx, v: s / K }); }
      const X1 = down[n][0], pts = [...down];
      for (let i = n - 1; i >= 0; i--) { const p = pts[pts.length - 1]; pts.push([p[0] + seg[i].dx, i * hh]); }
      // thời gian trên mỗi đoạn, với vận tốc của lớp chứa nó
      const T = [0]; for (let j = 1; j < pts.length; j++) { const a = pts[j - 1], b = pts[j], i = Math.min(n - 1, Math.round(Math.min(a[1], b[1]) / hh));
        T.push(T[j - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]) / seg[i].v); }
      ray = { pts, T, seg, hh, X1, end: pts[pts.length - 1][0] };
    }
    bindRange("w3-n", v => v, v => { n = v; build(); });
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h);
      const S = Math.min((w - 100) / TAU, (h - 30) / 2.05), x0 = Math.max(26, (w - TAU * S) / 2 - 30), y0 = 14;
      const X = x => x0 + x * S, Y = y => y0 + y * S, { hh, seg, pts } = ray;
      for (let i = 0; i < n; i++) { ctx.fillStyle = rgba(COL.c4, 0.04 + 0.3 * (1 - seg[i].v / Math.sqrt(4 * G))); ctx.fillRect(X(0) - 8, Y(i * hh), TAU * S + 16, hh * S + 0.5); }
      if (n <= 40) { ctx.strokeStyle = rgba(COL.c4, 0.35); ctx.lineWidth = 1; for (let i = 0; i <= n; i++) { const y = Math.round(Y(i * hh)) + 0.5; ctx.beginPath(); ctx.moveTo(X(0) - 8, y); ctx.lineTo(X(TAU) + 8, y); ctx.stroke(); } }
      label(ctx, "chậm", X(TAU) + 14, Y(0) + 14, { color: COL.c4, size: 12, weight: 700 });
      label(ctx, "nhanh", X(TAU) + 14, Y(2) - 4, { color: COL.c4, size: 12, weight: 700 });
      // cycloid đúng (nét đứt)
      ctx.setLineDash([6, 5]); ctx.beginPath(); for (let i = 0; i <= 200; i++) { const t = TAU * i / 200; const x = X(t - Math.sin(t)), y = Y(1 - Math.cos(t)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = rgba(COL.ink, 0.55); ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
      // pháp tuyến và góc θ
      if (norm.checked && n <= 24) {
        ctx.setLineDash([2, 3]); ctx.strokeStyle = rgba(COL.ink, 0.45); ctx.lineWidth = 1;
        for (let j = 0; j < pts.length - 1; j++) { const p = pts[j]; ctx.beginPath(); ctx.moveTo(X(p[0]), Y(p[1]) - hh * S * 0.45); ctx.lineTo(X(p[0]), Y(p[1]) + hh * S * 0.45); ctx.stroke(); }
        ctx.setLineDash([]);
        if (n <= 8) for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], ang = Math.atan2((b[1] - a[1]) * S, (b[0] - a[0]) * S), r = Math.min(20, hh * S * 0.6);
          ctx.beginPath(); ctx.arc(X(a[0]), Y(a[1]), r, ang, PI / 2); ctx.strokeStyle = COL.c2; ctx.lineWidth = 1.4; ctx.stroke();
          if (i < 5) label(ctx, `θ${"₁₂₃₄₅"[i]}`, X(a[0]) + r * 0.55 + 3, Y(a[1]) + r + 10, { color: COL.c2, size: 12, weight: 700 }); }
      }
      // tia sáng
      ctx.beginPath(); pts.forEach((p, j) => j ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])));
      ctx.strokeStyle = COL.gold; ctx.lineWidth = 2.4; ctx.lineJoin = "round"; ctx.stroke();
      // chấm sáng chạy theo vận tốc từng lớp
      const Tend = ray.T[ray.T.length - 1], cyc = Tend * 1.6 + 0.6, tc = (tt % (cyc)) / 1.6;
      if (tc <= Tend) { let j = 1; while (j < ray.T.length - 1 && ray.T[j] < tc) j++; const u = (tc - ray.T[j - 1]) / (ray.T[j] - ray.T[j - 1] || 1), a = pts[j - 1], b = pts[j];
        const x = X(a[0] + (b[0] - a[0]) * u), y = Y(a[1] + (b[1] - a[1]) * u);
        ctx.save(); ctx.shadowColor = COL.gold; ctx.shadowBlur = 12; dot(ctx, x, y, 5.5, COL.gold); ctx.restore(); }
      label(ctx, "A", X(0) - 14, Y(0) + 12, { color: COL.ink, size: 13, weight: 700 });
      setHTML(stat, `sin θ / v = ${fmt(K, 3)} s/m ở mọi lớp`);
    }
    register(C.cv.closest(".widget"), { step(dt) { tt += dt; draw(); }, resize() { C.resize(); draw(); } });
  })();

  /* ---------- 5. Đẳng thời: máng cycloid và máng tròn ---------- */
  (() => {
    const C = makeCanvas($("iso-cv")), read = $("w5-read"), stat = $("w5-stat");
    const r = 0.5, rho = 4 * r, w0 = Math.sqrt(G / (4 * r)), SLOW = 0.4;
    const F = [0.95, 0.72, 0.48, 0.24], COLS = ["c2", "c1", "c3", "c4"];
    let mode = "cyc", t = 0, beads = [], flash = -9;
    function reset() { t = 0; flash = -9; beads = F.map((f, i) => ({ s0: f * 4 * r, s: f * 4 * r, v: 0, first: null, col: COLS[i] })); }
    btnGroup("#w-iso [data-iso]", "iso", m => { mode = m; reset(); });
    $("w5-go").addEventListener("click", reset); reset();
    // vị trí trên máng theo độ dài cung s tính từ đáy (s > 0: bên trái)
    function pos(s) {
      if (mode === "cyc") { const ph = 2 * Math.acos(clamp(s / (4 * r), -1, 1)); return [r * (ph - Math.sin(ph)) - PI * r, r * (1 + Math.cos(ph))]; }
      const a = s / rho; return [-rho * Math.sin(a), rho * (1 - Math.cos(a))];
    }
    const acc = s => -(G) * Math.sin(s / rho);    // con lắc tròn: s̈ = −g sin(s/ρ)
    function advance(dt) {
      const steps = 8, h = dt / steps;
      for (let k = 0; k < steps; k++) {
        const t1 = t + h;
        for (const b of beads) {
          const sOld = b.s;
          if (mode === "cyc") b.s = b.s0 * Math.cos(w0 * t1);
          else { const k1v = acc(b.s), k1s = b.v, k2v = acc(b.s + h / 2 * k1s), k2s = b.v + h / 2 * k1v, k3v = acc(b.s + h / 2 * k2s), k3s = b.v + h / 2 * k2v, k4v = acc(b.s + h * k3s), k4s = b.v + h * k3v;
            b.s += h / 6 * (k1s + 2 * k2s + 2 * k3s + k4s); b.v += h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v); }
          if (b.first === null && sOld > 0 && b.s <= 0) { b.first = mode === "cyc" ? PI / (2 * w0) : t + h * sOld / (sOld - b.s); flash = performance.now(); }
        }
        t = t1;
      }
    }
    function draw() {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h);
      const S = Math.min((w - 40) / 3.9, (h - 64) / 1.3), cx = w / 2, by = h - 30;
      const X = x => cx + x * S, Y = y => by - y * S;
      ctx.beginPath();
      if (mode === "cyc") for (let i = 0; i <= 200; i++) { const ph = TAU * i / 200, x = r * (ph - Math.sin(ph)) - PI * r, y = r * (1 + Math.cos(ph)); i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); }
      else for (let i = 0; i <= 200; i++) { const a = -1.1 + 2.2 * i / 200, x = rho * Math.sin(a), y = rho * (1 - Math.cos(a)); i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); }
      ctx.strokeStyle = rgba(COL.ink, 0.7); ctx.lineWidth = 3.5; ctx.lineCap = "round"; ctx.stroke(); ctx.lineCap = "butt";
      ctx.setLineDash([3, 4]); ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(0), Y(0) + 8); ctx.lineTo(X(0), Y(1.2)); ctx.stroke(); ctx.setLineDash([]);
      const since = (performance.now() - flash) / 1000;
      if (since < 0.6) { ctx.beginPath(); ctx.arc(X(0), Y(0), 10 + since * 50, 0, TAU); ctx.strokeStyle = rgba(COL.gold, 1 - since / 0.6); ctx.lineWidth = 2.5; ctx.stroke(); }
      beads.forEach(b => { const p = pos(b.s0); dot(ctx, X(p[0]), Y(p[1]), 7, null, rgba(COL[b.col], 0.5)); });
      [...beads].reverse().forEach(b => { const p = pos(b.s); dot(ctx, X(p[0]), Y(p[1]), 8, COL[b.col], rgba(COL.ink, 0.5)); });
      label(ctx, `t = ${fmt(t, 3)} s`, 12, 20, { color: COL.ink, size: 13, weight: 700 });
      label(ctx, `chậm ${fmt(1 / SLOW, 1)} lần`, 12, 36, { size: 11.5 });
      const H = s => mode === "cyc" ? s * s / (8 * r) : rho * (1 - Math.cos(s / rho));
      setHTML(read, beads.map((b, i) => `<div class="race-row"><span class="dot" style="background:${COL[b.col]}"></span><span class="nm">Bi ${i + 1}, thả ở độ cao ${fmt(H(b.s0) * 100, 0)} cm</span><b>${b.first === null ? "…" : fmt(b.first, 3) + " s"}</b></div>`).join("")
        + `<p class="small" style="margin:8px 0 0">${mode === "cyc" ? `Lý thuyết: π√(r/g) = <b>${fmt(PI * Math.sqrt(r / G), 3)} s</b> cho mọi viên bi.` : `Máng tròn bán kính ${fmt(rho, 1)} m (cùng độ cong ở đáy với máng cycloid). Dao động nhỏ thì gần ${fmt(PI * Math.sqrt(r / G), 3)} s, nhưng thả càng cao càng tới muộn.`}</p>`);
      setHTML(stat, mode === "cyc" ? `r = ${fmt(r, 1)} m · chu kỳ 4π√(r/g) = ${fmt(4 * PI * Math.sqrt(r / G), 2)} s` : `ρ = ${fmt(rho, 1)} m · chu kỳ phụ thuộc biên độ`);
    }
    register(C.cv.closest(".widget"), { step(dt) { advance(dt * SLOW); draw(); }, resize() { C.resize(); draw(); } });
  })();
});
