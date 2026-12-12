/* ==========================================================
   Tam giác Reuleaux — các widget
   1. thước cặp: bề rộng theo từng hướng
   2. dựng đa giác Reuleaux bằng compa
   3. tấm ván trên hai con lăn
   4. tam giác Reuleaux khoét hình vuông
   5. rotor Wankel trong vỏ epitrochoid
   Quy ước màu: bề rộng a xanh dương · hàm tựa h cam · bán kính cong ρ xanh lá · góc θ tím
   Toạ độ hình học: trục y hướng lên, bề rộng chuẩn = 1
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\ca": "\\htmlClass{sym sym-a}{a}",
    "\\ch": "\\htmlClass{sym sym-h}{h}",
    "\\crho": "\\htmlClass{sym sym-rho}{\\rho}",
    "\\cth": "\\htmlClass{sym sym-th}{\\theta}",
    "\\uu": "\\mathbf u_{\\cth}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange } = FX;
  const $ = id => document.getElementById(id);
  const S3 = Math.sqrt(3);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const onTheme = f => addEventListener("themechange", f);
  const vn = (x, d = 3) => x.toFixed(d).replace(".", ",");
  const dot = (ctx, x, y, r, fill, line, lw = 1.5) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); } };
  const line = (ctx, x0, y0, x1, y1, col, lw = 1.5, dash) => { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); };
  const paper = () => FX.DARK ? "#0e1630" : FX.theme === "academia" ? "#f6efdf" : "#fff";

  /* ---------- hình học ---------- */
  // đa giác Reuleaux đều n cạnh (n lẻ), bề rộng 1, tâm ở gốc; trả về các điểm biên theo chiều ngược kim đồng hồ
  function reuleaux(n, N = 720) {
    const R = 1 / (2 * Math.cos(PI / (2 * n)));
    const V = Array.from({ length: n }, (_, k) => [R * Math.cos(PI / 2 + TAU * k / n), R * Math.sin(PI / 2 + TAU * k / n)]);
    const arcs = [];
    for (let k = 0; k < n; k++) {
      const c = V[k], i = (k + (n - 1) / 2) % n, j = (k + (n + 1) / 2) % n;
      let a0 = Math.atan2(V[i][1] - c[1], V[i][0] - c[0]), a1 = Math.atan2(V[j][1] - c[1], V[j][0] - c[0]), d = a1 - a0;
      while (d <= -PI) d += TAU; while (d > PI) d -= TAU;
      if (d < 0) { a0 = a1; d = -d; }
      arcs.push({ c: k, a0, d, mid: Math.atan2(c[1] + Math.sin(a0 + d / 2), c[0] + Math.cos(a0 + d / 2)) });
    }
    arcs.sort((p, q) => p.mid - q.mid);
    const m = Math.max(8, Math.round(N / n)), pts = [];
    for (const a of arcs) for (let s = 0; s < m; s++) { const t = a.a0 + a.d * s / m; pts.push([V[a.c][0] + Math.cos(t), V[a.c][1] + Math.sin(t)]); }
    return { pts, V, R, arcs };
  }
  const circlePts = (r, N = 360) => Array.from({ length: N }, (_, i) => [r * Math.cos(TAU * i / N), r * Math.sin(TAU * i / N)]);
  const ellipsePts = (a, b, N = 360) => Array.from({ length: N }, (_, i) => [a * Math.cos(TAU * i / N), b * Math.sin(TAU * i / N)]);
  function polyPts(V, per = 60) { const out = []; V.forEach((p, i) => { const q = V[(i + 1) % V.length];
    for (let s = 0; s < per; s++) out.push([p[0] + (q[0] - p[0]) * s / per, p[1] + (q[1] - p[1]) * s / per]); }); return out; }
  const regular = (n, r, ph = PI / 2) => Array.from({ length: n }, (_, k) => [r * Math.cos(ph + TAU * k / n), r * Math.sin(ph + TAU * k / n)]);
  const rot = (P, a) => { const c = Math.cos(a), s = Math.sin(a); return P.map(([x, y]) => [x * c - y * s, x * s + y * c]); };
  const extent = P => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of P) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return { x0, x1, y0, y1 }; };
  const centroid = P => { let A = 0, cx = 0, cy = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], cr = p[0] * q[1] - q[0] * p[1]; A += cr; cx += (p[0] + q[0]) * cr; cy += (p[1] + q[1]) * cr; });
    return [cx / (3 * A), cy / (3 * A)]; };
  const areaOf = P => { let A = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; }); return A / 2; };
  // vẽ đường khép kín; toạ độ hình (y lên) → màn hình qua hàm T
  function path(ctx, P, T) { ctx.beginPath(); P.forEach((p, i) => { const [x, y] = T(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); }

  const SHAPES = {
    reu3: () => { const r = reuleaux(3); return { pts: r.pts, V: r.V }; },
    reu5: () => { const r = reuleaux(5); return { pts: r.pts, V: r.V }; },
    circle: () => ({ pts: circlePts(0.5) }),
    square: () => { const V = regular(4, 0.8 / Math.SQRT2, PI / 4); return { pts: polyPts(V), V }; },
    tri: () => { const V = regular(3, 1 / S3); return { pts: polyPts(V, 120), V }; },
    ellipse: () => ({ pts: ellipsePts(0.57, 0.43) }),
  };
  const NAME = { reu3: "tam giác Reuleaux", reu5: "ngũ giác Reuleaux", circle: "hình tròn", square: "hình vuông", tri: "tam giác đều", ellipse: "elip" };

  /* ======================================================
     1. Thước cặp
     ====================================================== */
  (() => {
    const cv = $("cal-cv"); if (!cv) return;
    const fit = fitH(cv, 560, 330); fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    let key = "reu3", sh = SHAPES.reu3(), th = 0, playing = true, bins = new Float32Array(181).fill(NaN), drag = null, lay = null;
    btnGroup("#w-caliper [data-shape]", "shape", k => { key = k; sh = SHAPES[k](); bins.fill(NaN); });
    $("w1-play").addEventListener("click", e => { playing = !playing; e.target.textContent = playing ? "❚❚ Dừng" : "▶ Chạy"; });
    MML.grabTouch(cv);
    const xy = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", e => { if (!lay) return; const [x, y] = xy(e), d = Math.hypot(x - lay.cx, y - lay.cy);
      if (d < lay.S * 0.8) { drag = { a: Math.atan2(-(y - lay.cy), x - lay.cx), th }; cv.setPointerCapture(e.pointerId); e.preventDefault(); } });
    cv.addEventListener("pointermove", e => { if (!drag) return; const [x, y] = xy(e), a = Math.atan2(-(y - lay.cy), x - lay.cx);
      let d = a - drag.a; while (d > PI) d -= TAU; while (d < -PI) d += TAU; th = drag.th + d; });
    const end = () => { drag = null; }; cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);

    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560;
      const boxW = nar ? w : w * 0.46, boxH = nar ? h * 0.55 : h;
      const S = Math.min(boxW * 0.5, boxH * 0.62), cx = nar ? w / 2 + 14 : boxW * 0.56, cy = boxH / 2 + 4;
      lay = { cx, cy, S };
      const P = rot(sh.pts, th), E = extent(P), T = ([x, y]) => [cx + x * S, cy - y * S];
      const wid = E.y1 - E.y0;
      // ghi bề rộng
      const deg = Math.round((((th * 180 / PI) % 180) + 180) % 180); bins[deg] = wid;
      // thước cặp: thân dọc bên trái, hai má nằm ngang
      const top = cy - E.y1 * S, bot = cy - E.y0 * S, bx = cx - 0.78 * S, jx1 = cx + 0.7 * S;
      ctx.fillStyle = rgba(COL.muted, 0.12); ctx.fillRect(bx - 9, cy - 0.85 * S, 9, 1.7 * S);
      ctx.strokeStyle = COL.muted; ctx.lineWidth = 1; ctx.strokeRect(bx - 9, cy - 0.85 * S, 9, 1.7 * S);
      for (const [y, dir] of [[top, -1], [bot, 1]]) {
        ctx.fillStyle = rgba(COL.ink, FX.DARK ? 0.35 : 0.18); ctx.fillRect(bx - 9, dir < 0 ? y - 10 : y, jx1 - bx + 9, 10);
        line(ctx, bx - 9, y, jx1, y, COL.ink, 2);
      }
      // hình
      path(ctx, P, T); ctx.fillStyle = rgba(COL.c1, 0.13); ctx.fill(); ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.4; ctx.stroke();
      if (sh.V) rot(sh.V, th).forEach(v => { const [x, y] = T(v); dot(ctx, x, y, 3, COL.c1); });
      dot(ctx, cx, cy, 2.5, COL.muted);
      // mũi tên bề rộng
      const ax = jx1 + 16; line(ctx, ax, top + 2, ax, bot - 2, COL.c1, 1.6);
      for (const [y, s] of [[top, 1], [bot, -1]]) { ctx.beginPath(); ctx.moveTo(ax, y); ctx.lineTo(ax - 4, y + 7 * s); ctx.lineTo(ax + 4, y + 7 * s); ctx.closePath(); ctx.fillStyle = COL.c1; ctx.fill(); }
      label(ctx, "w = " + vn(wid), cx, Math.min(bot + 24, boxH - 4), { align: "center", size: 13, weight: 700, color: COL.c1 });
      label(ctx, `θ = ${deg}°`, jx1 + 30, 18, { align: "right", size: 12, color: COL.c4, weight: 600 });
      // đồ thị w(θ)
      const gx = nar ? 44 : boxW + 46, gy = nar ? boxH + 26 : 30, gw = w - gx - 14, gh = nar ? h - gy - 30 : h - gy - 44;
      const lo = 0.7, hi = 1.2, Y = v => gy + gh - (v - lo) / (hi - lo) * gh, X = d => gx + d / 180 * gw;
      ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
      [0.8, 0.9, 1, 1.1, 1.2].forEach(v => { line(ctx, gx, Y(v), gx + gw, Y(v), v === 1 ? rgba(COL.c1, 0.5) : COL.grid, 1, v === 1 ? [4, 4] : null);
        label(ctx, vn(v, 1), gx - 6, Y(v), { align: "right", base: "middle", size: 10.5 }); });
      [0, 45, 90, 135, 180].forEach(d => label(ctx, d + "°", X(d), gy + gh + 14, { align: "center", size: 10.5 }));
      label(ctx, "bề rộng w(θ)", gx + 4, gy - 10, { size: 11.5, color: COL.c1, weight: 600 });
      ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.2; ctx.beginPath(); let pen = false;
      for (let d = 0; d <= 180; d++) { const v = bins[d === 180 ? 0 : d]; if (isNaN(v)) { pen = false; continue; } const x = X(d), y = Y(v); pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; }
      ctx.stroke();
      dot(ctx, X(deg), Y(wid), 4.5, COL.c4);
      let mn = 9, mx = 0; bins.forEach(v => { if (!isNaN(v)) { mn = Math.min(mn, v); mx = Math.max(mx, v); } });
      setHTML($("w1-stat"), `${NAME[key]} · bề rộng từ ${vn(mn)} đến ${vn(mx)}`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) { if (playing && !drag) th += dt * 0.7; draw(); } });
    onTheme(draw);
  })();

  /* ======================================================
     2. Dựng đa giác Reuleaux bằng compa
     ====================================================== */
  (() => {
    const cv = $("poly-cv"); if (!cv) return;
    const fit = fitH(cv, 470, 330); fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    let n = 3, geo = reuleaux(3, 1440), t = 0, diag = false;
    const per = () => { let L = 0; const P = geo.pts; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; L += Math.hypot(q[0] - p[0], q[1] - p[1]); }); return L; };
    let L = per(), A = areaOf(geo.pts);
    bindRange("w2-n", v => v + " cạnh", v => { n = v; geo = reuleaux(n, 1440); L = per(); A = areaOf(geo.pts); t = 0; });
    $("w2-diag").addEventListener("click", e => { diag = !diag; e.target.classList.toggle("on", diag); });
    // cung của đỉnh k: tìm trong geo.arcs
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560, S = nar ? Math.min(w * 0.72, 300) : Math.min(h * 0.82, w * 0.5), cx = nar ? w / 2 : w * 0.34, cy = nar ? S * 0.6 + 24 : h / 2 + S * 0.06;
      const T = ([x, y]) => [cx + x * S, cy - y * S];
      const V = geo.V;
      // hình tròn cùng bề rộng
      ctx.save(); ctx.setLineDash([5, 5]); dot(ctx, cx, cy, S / 2, null, rgba(COL.muted, 0.6), 1.2); ctx.restore();
      // đa giác và đường chéo
      path(ctx, V, T); ctx.strokeStyle = rgba(COL.muted, 0.55); ctx.lineWidth = 1; ctx.stroke();
      if (diag) V.forEach((v, k) => { for (const j of [(k + (n - 1) / 2) % n, (k + (n + 1) / 2) % n]) { const [x0, y0] = T(v), [x1, y1] = T(V[j]); line(ctx, x0, y0, x1, y1, rgba(COL.c1, 0.28), 1); } });
      // thứ tự vẽ: theo thứ tự đỉnh 0, 1, …
      const dur = n <= 5 ? 1.1 : 0.6, tot = n * dur + 1.6, tt = t % tot, k = Math.min(n, Math.floor(tt / dur)), u = Math.min(1, (tt - k * dur) / dur);
      const arcOf = j => geo.arcs.find(a => a.c === j);
      for (let j = 0; j < Math.min(n, k + 1); j++) {
        const a = arcOf(j), frac = j < k ? 1 : u; if (!a) continue;
        const [vx, vy] = T(V[j]);
        ctx.beginPath(); ctx.arc(vx, vy, S, -a.a0, -(a.a0 + a.d * frac), true); ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.6; ctx.stroke();
      }
      if (k >= n) { path(ctx, geo.pts, T); ctx.fillStyle = rgba(COL.c1, 0.1); ctx.fill(); }
      V.forEach(v => { const [x, y] = T(v); dot(ctx, x, y, 3.2, COL.ink); });
      // compa
      if (k < n) {
        const a = arcOf(k), [vx, vy] = T(V[k]), ang = a.a0 + a.d * u, px = vx + S * Math.cos(ang), py = vy - S * Math.sin(ang);
        const mx = (vx + px) / 2, my = (vy + py) / 2, nx = -(py - vy) / S, ny = (px - vx) / S, hx = mx + nx * S * 0.42, hy = my + ny * S * 0.42;
        const hx2 = mx - nx * S * 0.42, hy2 = my - ny * S * 0.42, out = Math.hypot(hx - cx, hy - cy) > Math.hypot(hx2 - cx, hy2 - cy);
        const Hx = out ? hx : hx2, Hy = out ? hy : hy2;
        line(ctx, vx, vy, Hx, Hy, COL.muted, 3); line(ctx, Hx, Hy, px, py, COL.c2, 3);
        dot(ctx, Hx, Hy, 5, paper(), COL.muted, 2); dot(ctx, px, py, 3.5, COL.c2); dot(ctx, vx, vy, 5, null, COL.muted, 2);
        label(ctx, "a", (vx + px) / 2 + 6, (vy + py) / 2, { size: 13, weight: 700, color: COL.c1, italic: true });
      }
      // số liệu
      const circ = PI / 4, tx = nar ? 16 : w * 0.66, ty = nar ? cy + S * 0.55 + 34 : h / 2 - 50, lh = 22;
      const rows = [["bề rộng", "a = 1"], ["chu vi đo được", vn(L, 4) + " a"], ["π a", vn(PI, 4) + " a"], ["diện tích", vn(A, 4) + " a²"], ["so với hình tròn", vn(A / circ * 100, 1) + "%"]];
      rows.forEach(([k2, v], i) => { label(ctx, k2, tx, ty + i * lh, { size: 12.5 }); label(ctx, v, tx + (nar ? 150 : 128), ty + i * lh, { size: 13, weight: 700, color: i === 1 ? COL.c1 : COL.ink }); });
      setHTML($("w2-stat"), `${n} cạnh · chu vi ${vn(L / PI, 4)} π a`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) { t += dt; draw(); } });
    onTheme(draw);
  })();

  /* ======================================================
     3. Tấm ván trên hai con lăn
     ====================================================== */
  (() => {
    const cv = $("roll-cv"); if (!cv) return;
    const fit = fitH(cv, 400, 360); fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    let key = "reu3", sh, cum, Ltot, st, hist = [], playing = true;
    function setShape(k) {
      key = k; const base = SHAPES[k](); const c = centroid(base.pts);
      sh = { pts: base.pts.map(([x, y]) => [x - c[0], y - c[1]]), V: base.V && base.V.map(([x, y]) => [x - c[0], y - c[1]]) };
      cum = [0]; const P = sh.pts; for (let i = 1; i <= P.length; i++) { const p = P[i - 1], q = P[i % P.length]; cum.push(cum[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); }
      Ltot = cum[P.length];
      const R = rot(P, 0); let ib = 0, it = 0; R.forEach((p, i) => { if (p[1] < R[ib][1]) ib = i; if (p[1] > R[it][1]) it = i; });
      st = { phi: 0, ib, it, sB: 0, sT: 0 }; hist = [];
    }
    setShape("reu3");
    btnGroup("#w-roll [data-roll]", "roll", setShape);
    $("w3-play").addEventListener("click", e => { playing = !playing; e.target.textContent = playing ? "❚❚ Dừng" : "▶ Chạy"; });
    const fwd = (i0, i1) => { const n = sh.pts.length; return ((cum[i1] - cum[i0]) % Ltot + Ltot) % Ltot; };
    function advance(dphi) {
      st.phi += dphi; const R = rot(sh.pts, -st.phi); let ib = 0, it = 0;
      R.forEach((p, i) => { if (p[1] < R[ib][1]) ib = i; if (p[1] > R[it][1]) it = i; });
      const dB = fwd(st.ib, ib), dT = fwd(st.it, it);
      if (dB < Ltot / 2) st.sB += dB; if (dT < Ltot / 2) st.sT += dT; st.ib = ib; st.it = it;
      return R;
    }
    let R = rot(sh.pts, 0);
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560, S = Math.min(h * 0.27, w * (nar ? 0.27 : 0.17)), D = 1.55, gY = h * 0.55;
      const E = extent(R), pB = R[st.ib], H = E.y1 - E.y0;
      const cam = st.sB + D / 2, X = x => w / 2 + (x - cam) * S, Y = y => gY - y * S;
      // mặt đất
      ctx.fillStyle = rgba(COL.muted, 0.1); ctx.fillRect(0, gY, w, 10); line(ctx, 0, gY, w, gY, COL.ink, 1.6);
      for (let m = Math.floor((cam - w / S) * 4) / 4; m < cam + w / S; m += 0.25) { const x = X(m); line(ctx, x, gY, x - 7, gY + 9, rgba(COL.muted, 0.6), 1); }
      // tấm ván
      const bY = Y(H), bOff = st.sB + st.sT;
      ctx.fillStyle = rgba(COL.c2, FX.DARK ? 0.35 : 0.25); ctx.fillRect(0, bY - 12, w, 12); line(ctx, 0, bY, w, bY, COL.c2, 2); line(ctx, 0, bY - 12, w, bY - 12, rgba(COL.c2, 0.6), 1);
      for (let m = Math.floor((cam - bOff - w / S) * 2) / 2; m < cam - bOff + w / S; m += 0.5) { const x = X(m + bOff); line(ctx, x, bY - 12, x, bY, rgba(COL.c2, 0.9), 2); }
      // hai con lăn
      const cen = [];
      for (const off of [0, D]) {
        const tx = st.sB - pB[0] + off, ty = -pB[1], T = ([x, y]) => [X(x + tx), Y(y + ty)];
        path(ctx, R, T); ctx.fillStyle = rgba(COL.c1, 0.14); ctx.fill(); ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.4; ctx.stroke();
        if (sh.V) rot(sh.V, -st.phi).forEach(v => { const [x, y] = T(v); dot(ctx, x, y, 2.6, COL.c1); });
        // một nan để thấy góc quay
        const [cx0, cy0] = T([0, 0]), r0 = rot([[0, 0.3]], -st.phi)[0], [rx, ry] = T(r0); line(ctx, cx0, cy0, rx, ry, rgba(COL.c1, 0.6), 1.5);
        dot(ctx, cx0, cy0, 3.5, COL.c2); cen.push(-pB[1]);
      }
      // lịch sử độ cao
      hist.push([st.phi, H, -pB[1]]); while (hist.length && hist[0][0] < st.phi - 4 * PI) hist.shift();
      const py0 = gY + 28, ph = h - py0 - 20, px0 = 48, pw = w - px0 - 14, lo = 0.3, hi = 1.25;
      const PY = v => py0 + ph - (v - lo) / (hi - lo) * ph, PX = p => px0 + pw - (st.phi - p) / (4 * PI) * pw;
      ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(px0, py0 + ph); ctx.lineTo(px0 + pw, py0 + ph); ctx.stroke();
      [0.5, 1].forEach(v => { line(ctx, px0, PY(v), px0 + pw, PY(v), COL.grid, 1); label(ctx, vn(v, 1), px0 - 6, PY(v), { align: "right", base: "middle", size: 10.5 }); });
      for (const [idx, col] of [[1, COL.c1], [2, COL.c2]]) { ctx.beginPath(); hist.forEach((q, i) => { const x = PX(q[0]), y = PY(q[idx]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); }
      label(ctx, "độ cao tấm ván", px0 + 6, PY(hi) + 2, { size: 11, color: COL.c1, weight: 600 });
      label(ctx, "độ cao tâm con lăn", px0 + 120, PY(hi) + 2, { size: 11, color: COL.c2, weight: 600 });
      label(ctx, "2 vòng quay gần nhất →", px0 + pw, py0 + ph + 14, { align: "right", size: 10 });
      const hs = hist.map(q => q[1]), cs = hist.map(q => q[2]);
      const bob = Math.max(...hs) - Math.min(...hs), cb = Math.max(...cs) - Math.min(...cs);
      setHTML($("w3-stat"), st.phi > 0.3 ? (bob < 1e-3 ? `ván không nhấp nhô · ván đi ${vn(bOff / st.phi, 2)} × a·φ` : `ván nhấp nhô ${vn(bob, 3)} a`) + ` · tâm nảy ${vn(cb, 3)} a` : "");
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) { if (playing) R = advance(dt * 0.9); else R = rot(sh.pts, -st.phi); draw(); } });
    onTheme(draw);
  })();

  /* ======================================================
     4. Khoan lỗ vuông
     ====================================================== */
  (() => {
    const cv = $("drill-cv"); if (!cv) return;
    const fit = fitH(cv, 480, 360); fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    const geo = reuleaux(3, 720), G = 240;
    let th = 0, playing = true, speed = 0.6, cover = new Uint8Array(G * G), off = null, vtr = [[], [], []], ctr = [];
    const coarse = reuleaux(3, 240).pts;
    const reset = () => { cover.fill(0); off = null; vtr = [[], [], []]; ctr = []; th = 0; };
    $("w4-play").addEventListener("click", e => { playing = !playing; e.target.textContent = playing ? "❚❚ Dừng" : "▶ Chạy"; });
    $("w4-reset").addEventListener("click", reset);
    bindRange("w4-v", v => vn(v, 1) + "×", v => { speed = v; });
    // vị trí tại góc quay a: đặt khung bao a×a vào hình vuông [0,1]²
    function place(P, a) { const Q = rot(P, a), E = extent(Q); return { Q: Q.map(([x, y]) => [x - E.x0, y - E.y0]), dx: -E.x0, dy: -E.y0 }; }
    function raster(Q) { // tô vào lưới G×G
      for (let j = 0; j < G; j++) { const y = (j + 0.5) / G, xs = [];
        for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length]; if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
        xs.sort((p, q) => p - q);
        for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.max(0, Math.ceil(xs[k] * G - 0.5)); i <= Math.min(G - 1, Math.floor(xs[k + 1] * G - 0.5)); i++) cover[j * G + i] = 1; }
    }
    let lay = null;
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560, S = nar ? Math.min(w - 60, h * 0.62) : Math.min(h - 50, w * 0.52), x0 = nar ? (w - S) / 2 : 30, y0 = nar ? 20 : (h - S) / 2;
      const T = ([x, y]) => [x0 + x * S, y0 + (1 - y) * S];
      if (!lay || lay.S !== S || lay.x0 !== x0 || lay.y0 !== y0 || !off) { // dựng lại lớp vết
        lay = { S, x0, y0 }; off = document.createElement("canvas"); off.width = Math.round(S * FX.DPR); off.height = off.width; lay.oc = off.getContext("2d");
        lay.oc.setTransform(FX.DPR, 0, 0, FX.DPR, 0, 0);
      }
      ctx.fillStyle = rgba(COL.muted, 0.06); ctx.fillRect(x0, y0, S, S);
      ctx.save(); ctx.globalAlpha = FX.DARK ? 0.38 : 0.26; ctx.drawImage(off, x0, y0, S, S); ctx.restore();
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, S, S);
      // vết đỉnh
      ctx.strokeStyle = rgba(COL.red, 0.85); ctx.lineWidth = 1.5;
      vtr.forEach(tr => { ctx.beginPath(); tr.forEach((p, i) => { const [x, y] = T(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); });
      // mũi khoan
      const pl = place(geo.pts, th);
      path(ctx, pl.Q, T); ctx.fillStyle = rgba(COL.c1, 0.25); ctx.fill(); ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.4; ctx.stroke();
      rot(geo.V, th).forEach(v => { const [x, y] = T([v[0] + pl.dx, v[1] + pl.dy]); dot(ctx, x, y, 4, COL.red); });
      const [ccx, ccy] = T([pl.dx, pl.dy]); dot(ctx, ccx, ccy, 3.5, COL.c4);
      // quỹ đạo tâm phóng to
      const zx = nar ? x0 + S * 0.5 : x0 + S + (w - x0 - S) / 2, zy = nar ? y0 + S + (h - y0 - S) / 2 + 6 : h / 2, Z = nar ? Math.min(h - y0 - S - 30, 150) / 0.2 : Math.min(w - x0 - S - 40, h * 0.7) / 0.2;
      ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.strokeRect(zx - 0.1 * Z, zy - 0.1 * Z, 0.2 * Z, 0.2 * Z); ctx.restore();
      line(ctx, zx - 4, zy, zx + 4, zy, COL.muted, 1); line(ctx, zx, zy - 4, zx, zy + 4, COL.muted, 1);
      ctx.beginPath(); ctr.forEach((p, i) => { const x = zx + (p[0] - 0.5) * Z, y = zy - (p[1] - 0.5) * Z; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.strokeStyle = COL.c4; ctx.lineWidth = 2; ctx.stroke();
      dot(ctx, zx + (pl.dx - 0.5) * Z, zy - (pl.dy - 0.5) * Z, 4.5, COL.c4);
      label(ctx, "quỹ đạo tâm (phóng to ×" + Math.round(Z / S) + ")", zx, zy - 0.1 * Z - 8, { align: "center", size: 11, color: COL.c4, weight: 600 });
      let c = 0; for (let i = 0; i < cover.length; i++) c += cover[i];
      setHTML($("w4-stat"), `hình quay ${vn(th / TAU, 2)} vòng · đã khoét ${vn(c / cover.length * 100, 2)}% hình vuông`);
    }
    function step(dt) {
      if (playing && lay && lay.oc) {
        const n = Math.max(1, Math.ceil(speed * dt / 0.01));
        for (let s = 0; s < n; s++) {
          th += speed * dt / n; if (th > TAU * 3) { th -= TAU * 3; }
          const pl = place(geo.pts, th);
          lay.oc.beginPath(); pl.Q.forEach(([x, y], i) => i ? lay.oc.lineTo(x * lay.S, (1 - y) * lay.S) : lay.oc.moveTo(x * lay.S, (1 - y) * lay.S));
          lay.oc.closePath(); lay.oc.fillStyle = COL.c1; lay.oc.fill();
          raster(place(coarse, th).Q);
          rot(geo.V, th).forEach((v, k) => { vtr[k].push([v[0] + pl.dx, v[1] + pl.dy]); if (vtr[k].length > 1600) vtr[k].shift(); });
          ctr.push([pl.dx, pl.dy]); if (ctr.length > 1400) ctr.shift();
        }
      }
      draw();
    }
    register(cv, { resize: () => { fit(); C.resize(); off = null; reset(); draw(); }, step });
    onTheme(() => { reset(); draw(); });
  })();

  /* ======================================================
     5. Động cơ Wankel
     ====================================================== */
  (() => {
    const cv = $("wk-cv"); if (!cv) return;
    const fit = fitH(cv, 560, 380); fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    const RR = 1, NB = 1440, M = 48;
    let e = 0.14, flank = "real", al = 0, playing = true, hb = null, sReal = 0.15, curves = null;
    const SAG_REU = S3 - 1 - 0.5; // khoảng phồng của cung Reuleaux: √3R − R − R/2
    // vỏ: bán kính theo góc cực (vỏ hình sao quanh gốc khi e < R/3)
    function housing() {
      const P = []; for (let i = 0; i < 1440; i++) { const t = TAU * i / 1440; P.push([e * Math.cos(3 * t) + RR * Math.cos(t), e * Math.sin(3 * t) + RR * Math.sin(t)]); }
      const rb = new Float32Array(NB); const ang = P.map(p => Math.atan2(p[1], p[0])), rad = P.map(p => Math.hypot(p[0], p[1]));
      for (let b = 0; b < NB; b++) { const a = -PI + TAU * b / NB; let best = 0, bd = 9;
        for (let i = 0; i < P.length; i++) { let d = Math.abs(((ang[i] - a + 3 * PI) % TAU) - PI); if (d < bd) { bd = d; best = rad[i]; } } rb[b] = best; }
      return { P, rb };
    }
    const hr = a => { const b = Math.round((a + PI) / TAU * NB) % NB; return hb.rb[(b + NB) % NB]; };
    // rotor tại góc trục α: đỉnh và cạnh (cung có độ phồng s)
    function rotor(alpha, s) {
      const c = [e * Math.cos(alpha), e * Math.sin(alpha)], o = alpha / 3;
      const A = [0, 1, 2].map(k => [c[0] + RR * Math.cos(o + TAU * k / 3), c[1] + RR * Math.sin(o + TAU * k / 3)]);
      const fl = [0, 1, 2].map(k => { const p = A[k], q = A[(k + 1) % 3], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const nx = m[0] - c[0], ny = m[1] - c[1], nn = Math.hypot(nx, ny), r = (L * L / 4 + s * s) / (2 * s), cc = [m[0] - nx / nn * (r - s), m[1] - ny / nn * (r - s)];
        let a1 = Math.atan2(p[1] - cc[1], p[0] - cc[0]), a2 = Math.atan2(q[1] - cc[1], q[0] - cc[0]), d = a2 - a1; while (d > PI) d -= TAU; while (d < -PI) d += TAU;
        return Array.from({ length: M + 1 }, (_, j) => [cc[0] + r * Math.cos(a1 + d * j / M), cc[1] + r * Math.sin(a1 + d * j / M)]); });
      return { c, o, A, fl };
    }
    function minGap(s) { let g = 9; for (let i = 0; i < 90; i++) { const r = rotor(TAU * 3 * i / 90, s);
      for (const f of r.fl) for (let j = 1; j < M; j += 2) { const p = f[j]; g = Math.min(g, hr(Math.atan2(p[1], p[0])) - Math.hypot(p[0], p[1])); } } return g; }
    function chambers(alpha, s) {
      const r = rotor(alpha, s), o = alpha / 3;
      return [0, 1, 2].map(k => { const t0 = o + TAU * k / 3, P = [];
        for (let i = 0; i <= 60; i++) { const t = t0 + TAU / 3 * i / 60; P.push([e * Math.cos(3 * t) + RR * Math.cos(t), e * Math.sin(3 * t) + RR * Math.sin(t)]); }
        for (let j = M; j >= 0; j--) P.push(r.fl[k][j]);
        return P; });
    }
    function rebuild() {
      hb = housing();
      let lo = 0.02, hi = 0.3; for (let it = 0; it < 18; it++) { const m = (lo + hi) / 2; if (minGap(m) > 0.004) lo = m; else hi = m; } sReal = lo;
      curves = [0, 1, 2].map(() => []); const s = flank === "reu" ? SAG_REU : sReal;
      for (let i = 0; i <= 270; i++) { const a = 3 * TAU * i / 270; chambers(a, s).forEach((P, k) => curves[k].push(Math.abs(areaOf(P)))); }
    }
    bindRange("w5-e", v => vn(v, 2), v => { e = v; rebuild(); });
    btnGroup("#w-wankel [data-flank]", "flank", v => { flank = v; rebuild(); });
    $("w5-play").addEventListener("click", ev => { playing = !playing; ev.target.textContent = playing ? "❚❚ Dừng" : "▶ Chạy"; });
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560, S = nar ? Math.min(w * 0.36, 150) : Math.min(h * 0.4, w * 0.2), cx = nar ? w / 2 : S * (1 + e) + 26, cy = nar ? S * 1.25 + 12 : h / 2;
      // vẽ quay 90°: trục dài nằm dọc
      const T = ([x, y]) => [cx - y * S, cy - x * S];
      const s = flank === "reu" ? SAG_REU : sReal, r = rotor(al, s), ch = chambers(al, s), cols = [COL.c1, COL.c2, COL.c3];
      ch.forEach((P, k) => { path(ctx, P, T); ctx.fillStyle = rgba(cols[k], 0.22); ctx.fill(); });
      path(ctx, hb.P, T); ctx.strokeStyle = COL.ink; ctx.lineWidth = 2.6; ctx.stroke();
      // rotor
      const rp = []; r.fl.forEach(f => f.forEach(p => rp.push(p)));
      path(ctx, rp, T); ctx.fillStyle = FX.DARK ? "#2a3766" : FX.theme === "academia" ? "#bfa77a" : "#c9d1dc"; ctx.fill(); ctx.strokeStyle = COL.muted; ctx.lineWidth = 2; ctx.stroke();
      // phần lấn ra ngoài vỏ
      let bad = 0; ctx.strokeStyle = COL.red; ctx.lineWidth = 4;
      r.fl.forEach(f => { ctx.beginPath(); let pen = false; f.forEach(p => { const out = Math.hypot(p[0], p[1]) > hr(Math.atan2(p[1], p[0])) + 0.002; const [x, y] = T(p);
        if (out) { bad++; pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } else pen = false; }); ctx.stroke(); });
      // bánh răng, trục, đỉnh
      const [rcx, rcy] = T(r.c), [ox, oy] = T([0, 0]);
      ctx.save(); ctx.setLineDash([3, 3]); dot(ctx, ox, oy, e * S, null, rgba(COL.c4, 0.8), 1.2); ctx.restore();
      dot(ctx, rcx, rcy, 3 * e * S, null, rgba(COL.muted, 0.7), 1.4); dot(ctx, ox, oy, 2 * e * S, rgba(COL.muted, 0.12), rgba(COL.muted, 0.7), 1.4);
      line(ctx, ox, oy, rcx, rcy, COL.c4, 2); dot(ctx, ox, oy, 4, COL.ink); dot(ctx, rcx, rcy, 3.5, COL.c4);
      r.A.forEach(p => { const [x, y] = T(p); dot(ctx, x, y, 4, COL.red); });
      // đồ thị diện tích ba buồng theo góc trục
      const gx = nar ? 40 : cx + S * (1 + e) + 56, gy = nar ? cy + S * (1 + e) + 34 : 30, gw = w - gx - 14, gh = nar ? h - gy - 34 : h - gy - 48;
      let mx = 0, mn = 9; curves.forEach(cu => cu.forEach(v => { mx = Math.max(mx, v); mn = Math.min(mn, v); }));
      const X = a => gx + a / (3 * TAU) * gw, Y = v => gy + gh - v / (mx * 1.08) * gh;
      ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
      [0, 360, 720, 1080].forEach(d => label(ctx, d + "°", X(d / 180 * PI), gy + gh + 14, { align: "center", size: 10.5 }));
      label(ctx, "góc quay của trục chính", gx + gw, gy + gh + 28, { align: "right", size: 10.5 });
      label(ctx, "diện tích ba buồng", gx + 4, gy - 10, { size: 11.5, weight: 600, color: COL.ink });
      curves.forEach((cu, k) => { ctx.beginPath(); cu.forEach((v, i) => { const x = X(3 * TAU * i / 270), y = Y(v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.strokeStyle = cols[k]; ctx.lineWidth = 2; ctx.stroke(); });
      const am = al % (3 * TAU); line(ctx, X(am), gy, X(am), gy + gh, rgba(COL.c4, 0.7), 1.2, [3, 3]);
      ch.forEach((P, k) => dot(ctx, X(am), Y(Math.abs(areaOf(P))), 4, cols[k]));
      setHTML($("w5-stat"), (bad ? `<span style="color:var(--red)">rotor cạ vào vỏ</span> · ` : "") + `tỉ số nén hình học ≈ ${vn(mx / mn, 1)}` +
        (flank === "real" ? ` · độ phồng cạnh ${vn(sReal, 3)} R (Reuleaux: ${vn(SAG_REU, 3)} R)` : ""));
    }
    rebuild();
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) { if (playing) al += dt * 1.2; draw(); } });
    onTheme(draw);
  })();
});
