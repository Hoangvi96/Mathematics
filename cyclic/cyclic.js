/* ==========================================================
   Đường tròn và tứ giác nội tiếp — các mô phỏng
   1. góc nội tiếp, góc ở tâm (và giới hạn tiếp tuyến)
   2. góc có đỉnh bên trong / bên ngoài đường tròn
   3. tứ giác: tổng hai góc đối và vị trí điểm thứ tư
   4. phương tích, trục đẳng phương
   5. Ptolemy và Brahmagupta
   6. đường thẳng Simson
   7. đường tròn chín điểm
   Toạ độ toán học: trục y hướng lên; góc toán học đo ngược chiều kim đồng hồ.
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\cung": "\\overset{\\frown}{#1}",
    "\\sd": "\\text{sđ}\\,",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange } = FX;
  const { sin, cos, abs, sqrt, atan2, hypot, min, max, asin, acos } = Math;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 2) => { if (abs(x) < 0.5 * 10 ** -d) x = 0; return x.toFixed(d).replace(".", ",").replace("-", "−"); };
  const dg = x => vn(x * 180 / PI, 1) + "°";
  const clamp = (x, a, b) => max(a, min(b, x));
  const norm = a => ((a % TAU) + TAU) % TAU;
  const D2R = PI / 180;

  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.draw(C.ctx, C.w, C.h, 0); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h, dt); } });
    fit(); C.resize(); return C;
  }
  const pos = (cv, e) => { const R = cv.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; };
  // kéo thả: handles() trả về [{id,x,y}] (pixel), move(id,px,py)
  function dragger(cv, handles, move, onStart) {
    MML.grabTouch(cv); let act = null;
    cv.addEventListener("pointerdown", e => {
      const [x, y] = pos(cv, e), tol = e.pointerType === "touch" ? 34 : 22; let best = tol, id = null;
      for (const h of handles()) { const d = hypot(h.x - x, h.y - y); if (d < best) { best = d; id = h.id; } }
      if (id === null) return; act = id; onStart && onStart(id); cv.setPointerCapture(e.pointerId); move(act, x, y); cv.style.cursor = "grabbing";
    });
    cv.addEventListener("pointermove", e => { const [x, y] = pos(cv, e);
      if (act !== null) move(act, x, y);
      else cv.style.cursor = handles().some(h => hypot(h.x - x, h.y - y) < 22) ? "grab" : "default"; });
    const end = () => { act = null; cv.style.cursor = "default"; };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  }

  /* ---------- hình học (toạ độ toán học) ---------- */
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]], sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const mul = (p, k) => [p[0] * k, p[1] * k], dot = (p, q) => p[0] * q[0] + p[1] * q[1];
  const crs = (p, q) => p[0] * q[1] - p[1] * q[0], len = p => hypot(p[0], p[1]);
  const dist = (p, q) => hypot(p[0] - q[0], p[1] - q[1]), mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const onC = (c, r, a) => [c[0] + r * cos(a), c[1] + r * sin(a)];
  const ang = (c, p) => atan2(p[1] - c[1], p[0] - c[0]);
  function foot(p, a, b) { const u = sub(b, a), t = dot(sub(p, a), u) / dot(u, u); return add(a, mul(u, t)); }
  function circum(a, b, c) {
    const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])); if (abs(d) < 1e-9) return null;
    const A = dot(a, a), B = dot(b, b), C = dot(c, c);
    const o = [(A * (b[1] - c[1]) + B * (c[1] - a[1]) + C * (a[1] - b[1])) / d, (A * (c[0] - b[0]) + B * (a[0] - c[0]) + C * (b[0] - a[0])) / d];
    return { o, r: dist(o, a) };
  }
  // góc (không hướng) tại v giữa hai tia v→p, v→q, radian
  const angAt = (v, p, q) => { const u = sub(p, v), w = sub(q, v); return abs(atan2(crs(u, w), dot(u, w))); };
  // giao của đường thẳng p + t·u (|u| = 1) với đường tròn (c, r): [t1, t2] tăng dần, hoặc null
  function lineCirc(p, u, c, r) { const w = sub(p, c), b = dot(w, u), k = dot(w, w) - r * r, D = b * b - k; if (D < 0) return null; const s = sqrt(D); return [-b - s, -b + s]; }
  const area = ps => { let s = 0; ps.forEach((p, i) => { const q = ps[(i + 1) % ps.length]; s += p[0] * q[1] - p[1] * q[0]; }); return abs(s) / 2; };
  function segX(a, b, c, d) { const r = sub(b, a), s = sub(d, c), den = crs(r, s); if (abs(den) < 1e-12) return false; const t = crs(sub(c, a), s) / den, u = crs(sub(c, a), r) / den; return t > 1e-9 && t < 1 - 1e-9 && u > 1e-9 && u < 1 - 1e-9; }
  // loại tứ giác ABCD: "convex" | "concave" | "crossed"
  function quadType(P) {
    if (segX(P[0], P[1], P[2], P[3]) || segX(P[1], P[2], P[3], P[0])) return "crossed";
    const s = P.map((p, i) => Math.sign(crs(sub(P[(i + 1) % 4], p), sub(P[(i + 2) % 4], P[(i + 1) % 4]))));
    return s.every(x => x === s[0]) ? "convex" : "concave";
  }

  /* ---------- vẽ (toạ độ pixel qua khung F) ---------- */
  // khung: gốc (cx, cy), S pixel cho 1 đơn vị
  const frame = (cx, cy, S) => ({ cx, cy, S, p: q => [cx + S * q[0], cy - S * q[1]], u: (px, py) => [(px - cx) / S, (cy - py) / S] });
  function seg(ctx, a, b, col, lw = 2, dash = null) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]); }
  function dot_(ctx, p, col, r = 5, hollow = false) { ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); if (hollow) { ctx.fillStyle = COL.grid; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = col; ctx.fill(); } }
  function circle(ctx, c, r, col, lw = 1.5, dash = null) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
  // cung theo góc toán học: từ a0, ngược chiều kim đồng hồ một lượng L
  function arcM(ctx, c, r, a0, L, col, lw) { if (L < 1e-4) return; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(c[0], c[1], r, -a0, -(a0 + L), true); ctx.stroke(); }
  // kí hiệu góc tại v (pixel) giữa hai tia tới p, q; lấy góc nhỏ hơn 180°
  function angMark(ctx, v, p, q, r, col, txt, size = 12, off = 14) {
    const a1 = atan2(p[1] - v[1], p[0] - v[0]); let d = atan2(q[1] - v[1], q[0] - v[0]) - a1;
    while (d > PI) d -= TAU; while (d < -PI) d += TAU;
    ctx.fillStyle = rgba(col, 0.16); ctx.beginPath(); ctx.moveTo(v[0], v[1]); ctx.arc(v[0], v[1], r, a1, a1 + d, d < 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(v[0], v[1], r, a1, a1 + d, d < 0); ctx.stroke();
    if (txt) { const m = a1 + d / 2; label(ctx, txt, v[0] + (r + off) * cos(m), v[1] + (r + off) * sin(m) + 4, { color: col, size, weight: 700, align: "center" }); }
  }
  function rightMark(ctx, p, a, b, s = 7) { // góc vuông tại p, hai tia tới a, b (pixel)
    const u = sub(a, p), v = sub(b, p), lu = len(u) || 1, lv = len(v) || 1, U = mul(u, s / lu), V = mul(v, s / lv);
    ctx.strokeStyle = COL.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p[0] + U[0], p[1] + U[1]); ctx.lineTo(p[0] + U[0] + V[0], p[1] + U[1] + V[1]); ctx.lineTo(p[0] + V[0], p[1] + V[1]); ctx.stroke();
  }
  // đường thẳng qua a, b kéo dài hết khung
  function fullLine(ctx, a, b, w, h, col, lw = 1, dash = null) {
    const u = sub(b, a), L = len(u); if (L < 1e-6) return; const k = (w + h) * 2 / L;
    seg(ctx, sub(a, mul(u, k)), add(a, mul(u, k)), col, lw, dash);
  }
  // nhãn đỉnh, đẩy ra xa điểm tham chiếu c
  function ptLab(ctx, p, c, txt, col = COL.ink, size = 13.5, off = 14) {
    const u = sub(p, c), L = len(u) || 1;
    label(ctx, txt, p[0] + u[0] / L * off, p[1] + u[1] / L * off + 5, { color: col, size, weight: 700, align: "center" });
  }
  // nam châm: kéo điểm sát đường tròn thì hút vào
  const magnet = (q, c, r, tol) => { const d = dist(q, c); return abs(d - r) < tol && d > 1e-9 ? add(c, mul(sub(q, c), r / d)) : q; };
  const keepIn = (F, q, w, h, m = 12) => { const p = F.p(q); return F.u(clamp(p[0], m, w - m), clamp(p[1], m, h - m)); };

  /* ---------- 1. góc nội tiếp ---------- */
  (() => {
    const cv = $("insc-cv");
    let a = 210 * D2R, b = 330 * D2R, m = 105 * D2R, run = false, F = null;
    btnGroup("#w-insc [data-ab]", "ab", v => { const s = +v * D2R; a = 1.5 * PI - s / 2; b = 1.5 * PI + s / 2; m = PI / 2 + 0.25; });
    $("w1-run").addEventListener("click", e => { run = !run; e.target.classList.toggle("on", run); e.target.textContent = run ? "Dừng" : "Cho M chạy"; });
    const P = t => F.p(onC([0, 0], 1, t));
    dragger(cv, () => F ? [["A", a], ["B", b], ["M", m]].map(([id, t]) => { const q = P(t); return { id, x: q[0], y: q[1] }; }) : [],
      (id, px, py) => { const t = norm(atan2(F.cy - py, px - F.cx));
        if (id === "M") m = t;
        else { const o = id === "A" ? b : a; if (abs(norm(t - o + PI) - PI) > 12 * D2R) { if (id === "A") a = t; else b = t; } } },
      id => { if (id === "M" && run) $("w1-run").click(); });
    canvas("insc-cv", [360, 380], {
      step(dt) { if (run) m = norm(m + dt * 0.45); },
      draw(ctx, w, h) {
        const narrow = w < 520, R = narrow ? min(w * 0.34, h * 0.3) : min(w * 0.3, h * 0.36);
        F = frame(narrow ? w / 2 : w * 0.38, h * (narrow ? 0.4 : 0.47), R);
        const O = F.p([0, 0]), A = P(a), B = P(b);
        const L = norm(b - a), onAB = norm(m - a) < L;           // M trên cung đi ngược chiều kim đồng hồ từ A tới B?
        const [s0, sL] = onAB ? [b, TAU - L] : [a, L];             // cung bị chắn: từ s0, dài sL
        const dA = abs(norm(m - a + PI) - PI), dB = abs(norm(m - b + PI) - PI), tang = dA < 2.5 * D2R ? "A" : dB < 2.5 * D2R ? "B" : null;
        circle(ctx, O, R, COL.ink, 1.5);
        arcM(ctx, O, R, s0, sL, COL.c4, 5);
        // góc ở tâm
        const big = sL > PI + 1e-9;
        seg(ctx, O, A, rgba(COL.c4, 0.8), 1.6); seg(ctx, O, B, rgba(COL.c4, 0.8), 1.6);
        ctx.fillStyle = rgba(COL.c4, 0.12); ctx.beginPath(); ctx.moveTo(O[0], O[1]); ctx.arc(O[0], O[1], 26, -s0, -(s0 + sL), true); ctx.closePath(); ctx.fill();
        arcM(ctx, O, 26, s0, sL, COL.c4, 1.6);
        { const mm = s0 + sL / 2; label(ctx, big ? "sđ cung" : "góc ở tâm", O[0] + 44 * cos(mm), O[1] - 44 * sin(mm) + 4, { color: COL.c4, size: 11, weight: 700, align: "center" }); }
        dot_(ctx, O, COL.ink, 3); label(ctx, "O", O[0] - 12, O[1] - 6, { size: 12, color: COL.ink, weight: 700 });
        let half = sL / 2, Mpx;
        if (tang) {
          const T = tang === "A" ? a : b, Tp = tang === "A" ? A : B, Q = tang === "A" ? B : A;
          const ccwSide = norm(m - T) < PI;                       // M nằm phía ngược chiều kim đồng hồ của tiếp điểm
          const dir = ccwSide ? [sin(T), -cos(T)] : [-sin(T), cos(T)];
          const far = F.p(add(onC([0, 0], 1, T), mul(dir, 1.1))), back = F.p(sub(onC([0, 0], 1, T), mul(dir, 0.6)));
          seg(ctx, back, far, COL.c2, 2.2); seg(ctx, Tp, Q, COL.c2, 2.2);
          angMark(ctx, Tp, far, Q, 30, COL.c2, "", 12);
          label(ctx, "tiếp tuyến", far[0], far[1] + (far[1] < Tp[1] ? -6 : 16), { color: COL.c2, size: 11.5, weight: 700, align: "center" });
          Mpx = Tp;
        } else {
          Mpx = P(m); seg(ctx, Mpx, A, COL.c2, 2.2); seg(ctx, Mpx, B, COL.c2, 2.2);
          half = angAt(onC([0, 0], 1, m), onC([0, 0], 1, a), onC([0, 0], 1, b));
          angMark(ctx, Mpx, A, B, 28, COL.c2, "α", 13);
        }
        seg(ctx, A, B, rgba(COL.ink, 0.35), 1.2, [4, 4]);
        dot_(ctx, A, COL.ink); dot_(ctx, B, COL.ink); ptLab(ctx, A, O, "A"); ptLab(ctx, B, O, "B");
        if (!tang) { dot_(ctx, Mpx, COL.c2, 6.5); ptLab(ctx, Mpx, O, "M", COL.c2); }
        // bảng số
        const tx = narrow ? 10 : w * 0.7, ty = narrow ? h - 84 : h * 0.3, fs = 12;
        const rows = [
          [tang ? "góc tiếp tuyến–dây" : "∠AMB = α", dg(half), COL.c2],
          ["sđ cung bị chắn", dg(sL), COL.c4],
          ["nửa cung", dg(sL / 2), COL.ink],
        ];
        rows.forEach(([k, v, c], i) => {
          if (narrow) label(ctx, `${k} = ${v}`, tx, ty + i * 20, { color: c, size: fs, weight: 700 });
          else { label(ctx, k, tx, ty + i * 44, { color: COL.muted, size: 12 }); label(ctx, v, tx, ty + i * 44 + 20, { color: c, size: 17, weight: 700 }); }
        });
        const where = tang ? `M sát ${tang}: dây thành tiếp tuyến` : big ? "góc tù: chắn cung lớn" : abs(sL - PI) < 1e-3 ? "chắn nửa đường tròn: góc vuông" : "góc nhọn: chắn cung nhỏ";
        label(ctx, where, tx, narrow ? ty + 62 : ty + 3 * 44 + 8, { color: COL.muted, size: 11.5 });
        setHTML($("w1-stat"), `α = <b style="color:${COL.c2}">${dg(half)}</b> · cung = ${dg(sL)}`);
      },
    });
  })();

  /* ---------- 2. đỉnh trong / ngoài ---------- */
  (() => {
    const cv = $("vertex-cv");
    let P = [0.25, -0.3], phi = 35 * D2R, F = null, W = 0, H = 0;
    bindRange("w2-phi", v => v + "°", v => phi = v * D2R);
    $("w2-in").addEventListener("click", () => P = [0.25, -0.3]);
    $("w2-out").addEventListener("click", () => P = [1.45, 0.85]);
    dragger(cv, () => F ? [(q => ({ id: "P", x: q[0], y: q[1] }))(F.p(P))] : [],
      (id, px, py) => { let q = keepIn(F, F.u(px, py), W, H, 10); q = magnet(q, [0, 0], 1, 0.035); P = q; });
    // cung giữa u, v (góc toán học) không chứa các điểm trong ex
    function arcBetween(u, v, ex) { const L = norm(v - u), inside = ex.some(t => norm(t - u) < L - 1e-9 && norm(t - u) > 1e-9); return inside ? [v, TAU - L] : [u, L]; }
    canvas("vertex-cv", [360, 380], {
      draw(ctx, w, h) {
        W = w; H = h; const narrow = w < 520, R = min(w * (narrow ? 0.3 : 0.22), h * 0.28);
        F = frame(narrow ? w / 2 : w * 0.36, h * 0.42, R);
        const O = F.p([0, 0]), d = len(P), on = abs(d - 1) < 1e-9, inside = d < 1 - 1e-9;
        const th0 = d < 0.04 ? PI / 2 : atan2(-P[1], -P[0]);
        let ph = phi, clamped = false;
        if (!inside && !on) { const lim = 2 * asin(1 / d) * 0.92; if (ph > lim) { ph = lim; clamped = true; } }
        if (on) ph = min(ph, PI * 0.9);
        const u1 = [cos(th0 - ph / 2), sin(th0 - ph / 2)], u2 = [cos(th0 + ph / 2), sin(th0 + ph / 2)];
        const r1 = lineCirc(P, u1, [0, 0], 1), r2 = lineCirc(P, u2, [0, 0], 1);
        circle(ctx, O, R, COL.ink, 1.5); dot_(ctx, O, COL.muted, 2.5);
        const Pp = F.p(P);
        if (!r1 || !r2) { dot_(ctx, Pp, COL.c2, 6.5); return; }
        const X = (u, t) => add(P, mul(u, t));
        const f1 = X(u1, r1[1]), f2 = X(u2, r2[1]), n1 = X(u1, r1[0]), n2 = X(u2, r2[0]);
        const A = t => ang([0, 0], t);
        let blue, red, val, txt;
        if (inside) {
          blue = arcBetween(A(f1), A(f2), [A(n1), A(n2)]); red = arcBetween(A(n1), A(n2), [A(f1), A(f2)]);
          [[n1, f1], [n2, f2]].forEach(([p, q]) => seg(ctx, F.p(sub(p, mul(sub(q, p), 0.12))), F.p(add(q, mul(sub(q, p), 0.12))), COL.ink, 1.6));
          val = (blue[1] + red[1]) / 2; txt = "½(xanh + đỏ)";
        } else {
          blue = arcBetween(A(f1), A(f2), on ? [A(P)] : [A(n1), A(n2)]); red = on ? [0, 0] : arcBetween(A(n1), A(n2), [A(f1), A(f2)]);
          [[u1, r1[1]], [u2, r2[1]]].forEach(([u, t]) => seg(ctx, Pp, F.p(X(u, t * 1.12)), COL.ink, 1.6));
          val = (blue[1] - red[1]) / 2; txt = on ? "½·xanh" : "½(xanh − đỏ)";
        }
        arcM(ctx, O, R, blue[0], blue[1], COL.c1, 5); arcM(ctx, O, R, red[0], red[1], COL.red, 5);
        angMark(ctx, Pp, F.p(f1), F.p(f2), 26, COL.c2, "", 12);
        if (inside) angMark(ctx, Pp, F.p(n1), F.p(n2), 20, rgba(COL.c2, 0.9), "", 12);
        [f1, f2].forEach(q => dot_(ctx, F.p(q), COL.c1, 4)); if (!on) [n1, n2].forEach(q => dot_(ctx, F.p(q), COL.red, 4));
        dot_(ctx, Pp, COL.c2, 6.5); label(ctx, "P", Pp[0] + 10, Pp[1] + (inside ? 18 : -10), { color: COL.c2, size: 14, weight: 700 });
        const where = inside ? "P bên trong: nửa tổng" : on ? "P trên đường tròn: góc nội tiếp" : "P bên ngoài: nửa hiệu";
        const measured = angAt(P, f1, f2);
        const tx = narrow ? 10 : w * 0.66, ty = narrow ? h - 58 : h * 0.26, fs = narrow ? 12 : 13;
        if (narrow) {
          label(ctx, where, tx, ty, { color: COL.ink, size: 12.5, weight: 700 });
          label(ctx, `cung xanh ${dg(blue[1])} · cung đỏ ${dg(red[1])}`, tx, ty + 20, { size: fs });
          label(ctx, `${txt} = ${dg(val)} · góc đo = ${dg(measured)}`, tx, ty + 40, { size: fs, color: COL.c2, weight: 700 });
        } else {
          label(ctx, where, tx, ty, { color: COL.ink, size: 13.5, weight: 700 });
          label(ctx, `cung xanh = ${dg(blue[1])}`, tx, ty + 30, { color: COL.c1, size: fs, weight: 700 });
          label(ctx, `cung đỏ = ${dg(red[1])}`, tx, ty + 52, { color: COL.red, size: fs, weight: 700 });
          label(ctx, `${txt} = ${dg(val)}`, tx, ty + 84, { color: COL.ink, size: fs });
          label(ctx, `góc tại P đo được = ${dg(measured)}`, tx, ty + 106, { color: COL.c2, size: fs, weight: 700 });
          if (clamped) label(ctx, "(độ mở bị thu lại để hai đường", tx, ty + 136, { size: 11 }), label(ctx, "thẳng còn cắt đường tròn)", tx, ty + 151, { size: 11 });
        }
        setHTML($("w2-stat"), `${inside ? "trong" : on ? "trên" : "ngoài"} · góc = <b style="color:${COL.c2}">${dg(measured)}</b>`);
      },
    });
  })();

  /* ---------- 3. tứ giác: tổng hai góc đối ---------- */
  (() => {
    const cv = $("quad-cv"), NM = ["A", "B", "C", "D"];
    const init = () => [onC([0, 0], 1, 235 * D2R), onC([0, 0], 1, 320 * D2R), onC([0, 0], 1, 45 * D2R), onC([0, 0], 0.72, 150 * D2R)];
    let Q = init(), F = null, W = 0, H = 0;
    $("w3-reset").addEventListener("click", () => Q = init());
    $("w3-snap").addEventListener("click", () => { const c = circum(Q[0], Q[1], Q[2]); if (c) Q[3] = magnet(Q[3], c.o, c.r, 1e9); });
    dragger(cv, () => F ? Q.map((q, i) => { const p = F.p(q); return { id: i, x: p[0], y: p[1] }; }) : [],
      (i, px, py) => { let q = keepIn(F, F.u(px, py), W, H, 14); if (i === 3) { const c = circum(Q[0], Q[1], Q[2]); if (c) q = magnet(q, c.o, c.r, 6 / F.S); } Q[i] = q; });
    canvas("quad-cv", [360, 380], {
      draw(ctx, w, h) {
        W = w; H = h; const narrow = w < 520;
        F = frame(narrow ? w / 2 : w * 0.38, h * (narrow ? 0.42 : 0.5), min(w * (narrow ? 0.3 : 0.24), h * 0.3));
        const c = circum(Q[0], Q[1], Q[2]), Pp = Q.map(F.p), type = quadType(Q);
        const angs = Q.map((q, i) => angAt(q, Q[(i + 3) % 4], Q[(i + 1) % 4]));
        const sBD = angs[1] + angs[3], sAC = angs[0] + angs[2];
        let state = "", col = COL.ink, dIn = null;
        if (c) { dIn = dist(Q[3], c.o) - c.r; }
        const onCirc = dIn !== null && abs(dIn) < 1e-7;
        if (type !== "convex") { state = type === "crossed" ? "tứ giác tự cắt" : "tứ giác lõm: không nội tiếp được"; col = COL.red; }
        else if (onCirc) { state = "D trên đường tròn: nội tiếp"; col = COL.c3; }
        else if (dIn < 0) state = "D trong đường tròn: B + D > 180°";
        else state = "D ngoài đường tròn: B + D < 180°";
        if (c) { const O = F.p(c.o); circle(ctx, O, c.r * F.S, onCirc && type === "convex" ? COL.c3 : rgba(COL.c1, 0.8), onCirc ? 2.4 : 1.5, onCirc ? null : [6, 5]); dot_(ctx, O, COL.muted, 2.5); }
        ctx.fillStyle = rgba(type === "convex" ? (onCirc ? COL.c3 : COL.c1) : COL.red, 0.08); ctx.beginPath(); Pp.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
        Pp.forEach((p, i) => seg(ctx, p, Pp[(i + 1) % 4], COL.ink, 2));
        if (type === "convex") {
          angMark(ctx, Pp[1], Pp[0], Pp[2], 24, COL.c2, narrow ? "" : dg(angs[1]), 11.5, 18);
          angMark(ctx, Pp[3], Pp[2], Pp[0], 24, COL.c4, narrow ? "" : dg(angs[3]), 11.5, 18);
          angMark(ctx, Pp[0], Pp[3], Pp[1], 16, rgba(COL.muted, 0.9), "", 11);
          angMark(ctx, Pp[2], Pp[1], Pp[3], 16, rgba(COL.muted, 0.9), "", 11);
        }
        const ctr = mul(Pp.reduce((s, p) => add(s, p), [0, 0]), 0.25);
        Pp.forEach((p, i) => { dot_(ctx, p, i === 3 ? COL.c4 : COL.ink, i === 3 ? 6.5 : 5); ptLab(ctx, p, ctr, NM[i], i === 3 ? COL.c4 : COL.ink); });
        const tx = narrow ? 10 : w * 0.68, ty = narrow ? h - 48 : h * 0.3;
        if (narrow) {
          label(ctx, state, tx, ty, { color: col, size: 12.5, weight: 700 });
          if (type === "convex") label(ctx, `B + D = ${dg(sBD)} · A + C = ${dg(sAC)}`, tx, ty + 22, { size: 12.5, color: COL.ink });
        } else {
          label(ctx, state, tx - 10, ty - 30, { color: col, size: 12.5, weight: 700 });
          if (type === "convex") {
            label(ctx, "∠B + ∠D", tx, ty + 6, { size: 12 }); label(ctx, dg(sBD), tx, ty + 28, { size: 18, weight: 700, color: onCirc ? COL.c3 : COL.ink });
            label(ctx, "∠A + ∠C", tx, ty + 60, { size: 12 }); label(ctx, dg(sAC), tx, ty + 82, { size: 18, weight: 700, color: onCirc ? COL.c3 : COL.ink });
            label(ctx, `∠B = ${dg(angs[1])}`, tx, ty + 116, { size: 12, color: COL.c2, weight: 700 });
            label(ctx, `∠D = ${dg(angs[3])}`, tx, ty + 136, { size: 12, color: COL.c4, weight: 700 });
          }
        }
        setHTML($("w3-stat"), type === "convex" ? `∠B + ∠D = <b style="color:${onCirc ? COL.c3 : COL.ink}">${dg(sBD)}</b>` : (type === "crossed" ? "tự cắt" : "lõm"));
      },
    });
  })();

  /* ---------- 4. phương tích, trục đẳng phương ---------- */
  (() => {
    const cv = $("power-cv");
    let mode = 0, spin = false, F = null, W = 0, H = 0;
    let P = [5.5, -6], th = 2.2;                           // chế độ cát tuyến; đường tròn tâm (0,0), R = 5
    let O1 = [-2.6, 0], O2 = [3.2, 0.6], R1 = 4, R2 = 3, s = 3.4; // hai đường tròn; P = điểm trên trục, tham số s
    btnGroup("#w-power [data-pm]", "pm", v => mode = +v);
    $("w4-spin").addEventListener("click", e => { spin = !spin; e.target.classList.toggle("on", spin); });
    function axis() {
      const v = sub(O2, O1), L = len(v); if (L < 0.3) return null; const e = mul(v, 1 / L), n = [-e[1], e[0]];
      const t = (L * L + R1 * R1 - R2 * R2) / (2 * L); return { X0: add(O1, mul(e, t)), n };
    }
    const handles = () => {
      if (!F) return []; const hp = (id, q) => { const p = F.p(q); return { id, x: p[0], y: p[1] }; };
      if (mode === 0) return [hp("P", P), hp("T", add(P, mul([cos(th), sin(th)], 3)))];
      const ax = axis(); return [hp("O1", O1), hp("O2", O2)].concat(ax ? [hp("Q", add(ax.X0, mul(ax.n, s)))] : []);
    };
    dragger(cv, handles, (id, px, py) => {
      const q = keepIn(F, F.u(px, py), W, H, 10);
      if (id === "P") P = q; else if (id === "T") th = atan2(q[1] - P[1], q[0] - P[0]);
      else if (id === "O1") O1 = q; else if (id === "O2") O2 = q;
      else if (id === "Q") { const ax = axis(); if (ax) s = dot(sub(q, ax.X0), ax.n); }
    }, id => { if (id === "T" && spin) $("w4-spin").click(); });
    function tangentPt(Pq, c, r, sgn = 1) { const v = sub(Pq, c), d = len(v); if (d <= r) return null; const a = atan2(v[1], v[0]) + sgn * acos(r / d); return onC(c, r, a); }
    canvas("power-cv", [360, 380], {
      step(dt) { if (spin) th += dt * 0.6; },
      draw(ctx, w, h) {
        W = w; H = h; const narrow = w < 520;
        if (mode === 0) {
          F = frame(narrow ? w / 2 : w * 0.4, h * (narrow ? 0.44 : 0.5), min(w * (narrow ? 0.4 : 0.28), h * 0.42) / 7.2);
          const O = F.p([0, 0]), R = 5, d = len(P), u = [cos(th), sin(th)], rt = lineCirc(P, u, [0, 0], R), Pp = F.p(P);
          circle(ctx, O, R * F.S, COL.ink, 1.5); dot_(ctx, O, COL.muted, 2.5); label(ctx, "O", O[0] - 13, O[1] - 5, { size: 12, color: COL.ink, weight: 700 });
          fullLine(ctx, Pp, F.p(add(P, u)), w, h, rgba(COL.muted, 0.5), 1);
          const pw = d * d - R * R;
          if (pw > 1e-9) { [1, -1].forEach(sg => { const T = tangentPt(P, [0, 0], R, sg); seg(ctx, Pp, F.p(T), rgba(COL.c3, sg > 0 ? 1 : 0.4), sg > 0 ? 2.2 : 1.2, sg > 0 ? null : [5, 4]); if (sg > 0) { dot_(ctx, F.p(T), COL.c3, 4.5); ptLab(ctx, F.p(T), O, "T", COL.c3); rightMark(ctx, F.p(T), O, Pp); seg(ctx, O, F.p(T), rgba(COL.c3, 0.5), 1); } }); }
          let pa = null, pb = null;
          if (rt) {
            const A = add(P, mul(u, rt[0])), B = add(P, mul(u, rt[1]));
            pa = abs(rt[0]); pb = abs(rt[1]);
            seg(ctx, Pp, F.p(A), COL.c2, 3.2); seg(ctx, Pp, F.p(B), COL.c1, pw < 0 ? 3.2 : 1.6, pw < 0 ? null : [7, 4]);
            if (pw > 0) seg(ctx, Pp, F.p(A), COL.c2, 3.2);
            dot_(ctx, F.p(A), COL.c2, 5); dot_(ctx, F.p(B), COL.c1, 5);
            ptLab(ctx, F.p(A), O, "A", COL.c2); ptLab(ctx, F.p(B), O, "B", COL.c1);
          }
          dot_(ctx, Pp, COL.ink, 6.5); label(ctx, "P", Pp[0] + 10, Pp[1] - 8, { color: COL.ink, size: 14, weight: 700 });
          dot_(ctx, F.p(add(P, mul(u, 3))), COL.muted, 6, true);
          const tx = narrow ? 10 : w * 0.7, ty = narrow ? h - 56 : h * 0.24;
          const lines = [
            [`R = 5 · OP = ${vn(d)}`, COL.ink],
            [rt ? `PA = ${vn(pa)} · PB = ${vn(pb)}` : "đường thẳng không cắt", COL.ink],
            [rt ? `PA·PB = ${vn(pa * pb)}` : "", COL.c2],
            [`|OP² − R²| = ${vn(abs(pw))}`, COL.c4],
            [pw > 1e-9 ? `PT² = ${vn(pw)}` : pw < -1e-9 ? "P trong: không có tiếp tuyến" : "P trên đường tròn", COL.c3],
          ];
          if (narrow) { label(ctx, lines[1][0] + (rt ? " · tích " + vn(pa * pb) : ""), tx, ty, { size: 12, weight: 700, color: COL.c2 }); label(ctx, `${lines[3][0]}`, tx, ty + 20, { size: 12, color: COL.c4, weight: 700 }); label(ctx, lines[4][0], tx, ty + 40, { size: 12, color: COL.c3 }); }
          else lines.forEach(([t, c], i) => label(ctx, t, tx - 16, ty + i * 26, { size: 13, color: c, weight: i ? 700 : 400 }));
          setHTML($("w4-stat"), `phương tích d² − R² = <b>${vn(pw)}</b>`);
        } else {
          F = frame(w / 2, h * (narrow ? 0.54 : 0.52), min(w / 17, h / 13));
          const C1 = F.p(O1), C2 = F.p(O2), ax = axis();
          circle(ctx, C1, R1 * F.S, COL.c1, 2); circle(ctx, C2, R2 * F.S, COL.c2, 2);
          dot_(ctx, C1, COL.c1, 5.5); dot_(ctx, C2, COL.c2, 5.5);
          label(ctx, "O₁", C1[0] - 8, C1[1] - 10, { color: COL.c1, size: 12.5, weight: 700 }); label(ctx, "O₂", C2[0] - 8, C2[1] - 10, { color: COL.c2, size: 12.5, weight: 700 });
          if (!ax) { label(ctx, "hai tâm quá gần: gần đồng tâm, không có trục đẳng phương", w / 2, 22, { size: 12, align: "center", color: COL.red }); setHTML($("w4-stat"), "đồng tâm"); return; }
          seg(ctx, C1, C2, rgba(COL.muted, 0.5), 1, [4, 4]);
          fullLine(ctx, F.p(ax.X0), F.p(add(ax.X0, ax.n)), w, h, COL.c4, 2);
          const Q = add(ax.X0, mul(ax.n, s)), Qp = F.p(Q), p1 = dist(Q, O1) ** 2 - R1 * R1, p2 = dist(Q, O2) ** 2 - R2 * R2;
          if (p1 > 1e-9) { const T1 = tangentPt(Q, O1, R1, 1), T2 = tangentPt(Q, O2, R2, -1);
            seg(ctx, Qp, F.p(T1), COL.c1, 2.4); seg(ctx, Qp, F.p(T2), COL.c2, 2.4); dot_(ctx, F.p(T1), COL.c1, 4); dot_(ctx, F.p(T2), COL.c2, 4);
            rightMark(ctx, F.p(T1), C1, Qp); rightMark(ctx, F.p(T2), C2, Qp); }
          dot_(ctx, Qp, COL.c4, 6.5); label(ctx, "P", Qp[0] + 10, Qp[1] + 4, { color: COL.c4, size: 14, weight: 700 });
          label(ctx, "trục đẳng phương", F.p(add(ax.X0, mul(ax.n, -4.6)))[0] + 8, F.p(add(ax.X0, mul(ax.n, -4.6)))[1], { color: COL.c4, size: 11.5, weight: 700 });
          const tx = 10, ty = 20;
          label(ctx, `phương tích với (O₁): ${vn(p1)} · với (O₂): ${vn(p2)}`, tx, ty, { size: narrow ? 11.5 : 13, weight: 700, color: COL.ink });
          label(ctx, p1 > 1e-9 ? `hai tiếp tuyến: ${vn(sqrt(p1))} và ${vn(sqrt(p2))}` : "P nằm trong cả hai đường tròn: không có tiếp tuyến", tx, ty + 20, { size: narrow ? 11.5 : 12.5, color: COL.muted });
          setHTML($("w4-stat"), `P(O₁) = P(O₂) = <b>${vn(p1)}</b>`);
        }
      },
    });
  })();

  /* ---------- 5. Ptolemy và Brahmagupta ---------- */
  (() => {
    const cv = $("ptol-cv");
    let ta = 200 * D2R, tb = 290 * D2R, tc = 20 * D2R, D = onC([0, 0], 1, 115 * D2R), F = null, W = 0, H = 0;
    $("w5-snap").addEventListener("click", () => D = magnet(D, [0, 0], 1, 1e9));
    $("w5-off").addEventListener("click", () => { const d = len(D) || 1; D = mul(D, 1.3 / d); });
    $("w5-eq").addEventListener("click", () => { ta = 90 * D2R; tb = 210 * D2R; tc = 330 * D2R; D = onC([0, 0], 1, 20 * D2R); });
    dragger(cv, () => { if (!F) return []; return [["A", ta], ["B", tb], ["C", tc]].map(([id, t]) => { const p = F.p(onC([0, 0], 1, t)); return { id, x: p[0], y: p[1] }; }).concat([(p => ({ id: "D", x: p[0], y: p[1] }))(F.p(D))]); },
      (id, px, py) => { const q = keepIn(F, F.u(px, py), W, H, 12);
        if (id === "D") D = magnet(q, [0, 0], 1, 6 / F.S); else { const t = atan2(q[1], q[0]); if (id === "A") ta = t; else if (id === "B") tb = t; else tc = t; } });
    canvas("ptol-cv", [420, 400], {
      draw(ctx, w, h) {
        W = w; H = h; const narrow = w < 560;
        F = narrow ? frame(w / 2, h * 0.34, min(w * 0.33, h * 0.25)) : frame(w * 0.3, h / 2, min(h * 0.36, w * 0.22));
        const A = onC([0, 0], 1, ta), B = onC([0, 0], 1, tb), C = onC([0, 0], 1, tc), Q = [A, B, C, D], Pp = Q.map(F.p), O = F.p([0, 0]);
        const k = 5;                                                  // hiển thị độ dài với R = 5
        const ab = dist(A, B) * k, bc = dist(B, C) * k, cd = dist(C, D) * k, da = dist(D, A) * k, ac = dist(A, C) * k, bd = dist(B, D) * k;
        const lhs = ac * bd, rhs = ab * cd + da * bc, eq = abs(rhs - lhs) < 1e-6 * rhs, type = quadType(Q);
        circle(ctx, O, F.S, COL.ink, 1.5);
        ctx.fillStyle = rgba(eq ? COL.c3 : COL.c1, 0.08); ctx.beginPath(); Pp.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
        seg(ctx, Pp[0], Pp[1], COL.c2, 2.2); seg(ctx, Pp[2], Pp[3], COL.c2, 2.2);
        seg(ctx, Pp[1], Pp[2], COL.c5, 2.2); seg(ctx, Pp[3], Pp[0], COL.c5, 2.2);
        seg(ctx, Pp[0], Pp[2], COL.c4, 2, [6, 4]); seg(ctx, Pp[1], Pp[3], COL.c4, 2, [6, 4]);
        const ctr = mul(Pp.reduce((s, p) => add(s, p), [0, 0]), 0.25);
        ["A", "B", "C", "D"].forEach((n, i) => { dot_(ctx, Pp[i], i === 3 ? COL.red : COL.ink, i === 3 ? 6.5 : 5); ptLab(ctx, Pp[i], i === 3 ? O : ctr, n, i === 3 ? COL.red : COL.ink); });
        // hai thanh
        const bx = narrow ? 14 : w * 0.56, bw = narrow ? w - 28 : w * 0.4, by = narrow ? h * 0.66 : h * 0.2, M = max(lhs, rhs) * 1.05;
        const bar = (y, v, parts, name) => {
          ctx.fillStyle = COL.faint; ctx.fillRect(bx, y, bw, 16); let x = bx;
          parts.forEach(([pv, c]) => { ctx.fillStyle = c; ctx.fillRect(x, y, bw * pv / M, 16); x += bw * pv / M; });
          label(ctx, name, bx, y - 6, { size: 12, color: COL.ink, weight: 700 }); label(ctx, vn(v, 2), bx + bw, y - 6, { size: 12, align: "right", weight: 700, color: COL.ink });
        };
        bar(by, lhs, [[lhs, rgba(COL.c4, 0.8)]], "AC·BD");
        bar(by + 46, rhs, [[ab * cd, rgba(COL.c2, 0.85)], [da * bc, rgba(COL.c5, 0.85)]], "AB·CD + AD·BC");
        const st = eq ? "bằng nhau: ABCD nội tiếp" : abs(len(D) - 1) < 1e-9 ? "D trên đường tròn nhưng sai thứ tự" : "D không nằm trên đường tròn: bất đẳng thức chặt";
        label(ctx, st, bx, by + 86, { size: 12, weight: 700, color: eq ? COL.c3 : COL.muted });
        const s2 = (ab + bc + cd + da) / 2, brah = sqrt(max(0, (s2 - ab) * (s2 - bc) * (s2 - cd) * (s2 - da)));
        const areaTxt = type === "crossed" ? "tứ giác tự cắt: không tính diện tích" : `diện tích đo: ${vn(area(Q) * k * k)} · Brahmagupta: ${vn(brah)}`;
        label(ctx, areaTxt, bx, by + 110, { size: narrow ? 11.5 : 12, color: eq ? COL.c3 : COL.ink });
        const equi = abs(ab - bc) < 1e-6 && abs(bc - ac) < 1e-6;
        if (equi) label(ctx, `tam giác đều: DB = ${vn(bd)}, DA + DC = ${vn(da + cd)}`, bx, by + 132, { size: narrow ? 11.5 : 12, color: COL.c4, weight: 700 });
        else if (!narrow) label(ctx, "độ dài tính với R = 5", bx, by + 132, { size: 11, color: COL.muted });
        setHTML($("w5-stat"), `${vn(lhs)} ${eq ? "=" : "<"} ${vn(rhs)}`);
      },
    });
  })();

  /* ---------- 6. đường thẳng Simson ---------- */
  (() => {
    const cv = $("simson-cv");
    let T = [100 * D2R, 215 * D2R, 330 * D2R], P = onC([0, 0], 1.28, 35 * D2R), run = false, tp = 35 * D2R, F = null, W = 0, H = 0;
    $("w6-run").addEventListener("click", e => { run = !run; e.target.classList.toggle("on", run); e.target.textContent = run ? "Dừng" : "Cho P chạy"; if (run) tp = atan2(P[1], P[0]); });
    $("w6-snap").addEventListener("click", () => P = magnet(P, [0, 0], 1, 1e9));
    $("w6-in").addEventListener("click", () => { if (run) $("w6-run").click(); P = [0.25, 0.3]; });
    dragger(cv, () => { if (!F) return []; return T.map((t, i) => { const p = F.p(onC([0, 0], 1, t)); return { id: i, x: p[0], y: p[1] }; }).concat([(p => ({ id: "P", x: p[0], y: p[1] }))(F.p(P))]); },
      (id, px, py) => { const q = keepIn(F, F.u(px, py), W, H, 10); if (id === "P") P = magnet(q, [0, 0], 1, 6 / F.S); else T[id] = atan2(q[1], q[0]); },
      () => { if (run) $("w6-run").click(); });
    canvas("simson-cv", [400, 400], {
      step(dt) { if (run) { tp += dt * 0.35; P = onC([0, 0], 1, tp); } },
      draw(ctx, w, h) {
        W = w; H = h; const narrow = w < 520;
        F = frame(w / 2, h * 0.46, min(w * (narrow ? 0.32 : 0.26), h * 0.3));
        const [A, B, C] = T.map(t => onC([0, 0], 1, t)), V = [A, B, C], Vp = V.map(F.p), O = F.p([0, 0]), Pp = F.p(P);
        const Dd = foot(P, B, C), E = foot(P, C, A), Ff = foot(P, A, B), ft = [Dd, E, Ff], ftp = ft.map(F.p);
        const sides = [[B, C], [C, A], [A, B]];
        sides.forEach(([a, b]) => fullLine(ctx, F.p(a), F.p(b), w, h, rgba(COL.muted, 0.35), 1));
        circle(ctx, O, F.S, COL.ink, 1.4); dot_(ctx, O, COL.muted, 2.5);
        ctx.fillStyle = rgba(COL.c1, 0.06); ctx.beginPath(); Vp.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
        Vp.forEach((p, i) => seg(ctx, p, Vp[(i + 1) % 3], COL.ink, 2));
        const sAB = area(V), sP = area(ft), ratio = sP / sAB, col = abs(len(P) - 1) < 1e-9;
        ctx.fillStyle = rgba(COL.gold, 0.32); ctx.beginPath(); ftp.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
        ftp.forEach((p, i) => seg(ctx, p, ftp[(i + 1) % 3], COL.gold, 1.6));
        if (col) { const a = ft[0], b = dist(ft[0], ft[1]) > dist(ft[0], ft[2]) ? ft[1] : ft[2]; fullLine(ctx, F.p(a), F.p(b), w, h, COL.red, 2.4); }
        ft.forEach((f, i) => { const fp = ftp[i]; seg(ctx, Pp, fp, COL.c4, 1.3, [5, 4]); const s = sides[i]; rightMark(ctx, fp, Pp, F.p(dist(f, s[0]) > 1e-6 ? s[0] : s[1])); dot_(ctx, fp, COL.c4, 4.5); });
        ["D", "E", "F"].forEach((n, i) => label(ctx, n, ftp[i][0] + 8, ftp[i][1] - 7, { color: COL.c4, size: 12.5, weight: 700 }));
        ["A", "B", "C"].forEach((n, i) => { dot_(ctx, Vp[i], COL.ink, 5); ptLab(ctx, Vp[i], O, n); });
        dot_(ctx, Pp, COL.red, 6.5); label(ctx, "P", Pp[0] + 10, Pp[1] + 16, { color: COL.red, size: 14, weight: 700 });
        const OP = len(P), theo = abs(1 - OP * OP) / 4;
        const t1 = col ? "P trên đường tròn: D, E, F thẳng hàng (đường Simson)" : `S(DEF) / S(ABC) = ${vn(ratio, 4)}`;
        const t2 = `|R² − OP²| / (4R²) = ${vn(theo, 4)}   (OP/R = ${vn(OP, 3)})`;
        label(ctx, t1, 10, h - 30, { size: narrow ? 11.5 : 12.5, weight: 700, color: col ? COL.red : COL.ink });
        label(ctx, t2, 10, h - 11, { size: narrow ? 11 : 12, color: COL.muted });
        setHTML($("w6-stat"), col ? `<b style="color:${COL.red}">thẳng hàng</b>` : `S(DEF)/S(ABC) = ${vn(ratio, 3)}`);
      },
    });
  })();

  /* ---------- 7. đường tròn chín điểm ---------- */
  (() => {
    const cv = $("nine-cv");
    const init = () => [[-0.45, 0.9], [-0.95, -0.5], [1.0, -0.35]];
    let V = init(), homo = false, euler = false, F = null, W = 0, H = 0;
    $("w7-homo").addEventListener("click", e => { homo = !homo; e.target.classList.toggle("on", homo); });
    $("w7-euler").addEventListener("click", e => { euler = !euler; e.target.classList.toggle("on", euler); });
    $("w7-reset").addEventListener("click", () => V = init());
    dragger(cv, () => F ? V.map((q, i) => { const p = F.p(q); return { id: i, x: p[0], y: p[1] }; }) : [],
      (i, px, py) => { V[i] = keepIn(F, F.u(px, py), W, H, 14); });
    canvas("nine-cv", [420, 420], {
      draw(ctx, w, h) {
        W = w; H = h; const narrow = w < 520;
        F = frame(w / 2, h * 0.5, min(w * (narrow ? 0.4 : 0.3), h * 0.36));
        const [A, B, C] = V, cc = circum(A, B, C);
        if (!cc) { label(ctx, "ba điểm thẳng hàng", w / 2, h / 2, { align: "center", size: 13, color: COL.red }); return; }
        const O = cc.o, R = cc.r, Hh = sub(add(add(A, B), C), mul(O, 2)), N = mid(O, Hh), G = mul(add(add(A, B), C), 1 / 3);
        const Mid = [mid(B, C), mid(C, A), mid(A, B)], Ft = [foot(A, B, C), foot(B, C, A), foot(C, A, B)], K = V.map(v => mid(v, Hh));
        const Op = F.p(O), Hp = F.p(Hh), Np = F.p(N), Vp = V.map(F.p);
        circle(ctx, Op, R * F.S, rgba(COL.ink, 0.45), 1.3, [6, 5]);
        // cạnh kéo dài nhạt (chân đường cao có thể nằm ngoài cạnh)
        [[B, C], [C, A], [A, B]].forEach(([a, b]) => fullLine(ctx, F.p(a), F.p(b), w, h, rgba(COL.muted, 0.25), 1));
        Vp.forEach((p, i) => seg(ctx, p, Vp[(i + 1) % 3], COL.ink, 2));
        // đường cao: từ đỉnh tới chân, nối thêm tới H nếu H ở ngoài
        V.forEach((v, i) => { const f = Ft[i], pts = [v, f, Hh]; let lo = pts[0], hi = pts[0], u = sub(f, v); if (len(u) < 1e-9) u = sub(Hh, v); const pr = q => dot(sub(q, v), u);
          pts.forEach(q => { if (pr(q) < pr(lo)) lo = q; if (pr(q) > pr(hi)) hi = q; }); seg(ctx, F.p(lo), F.p(hi), rgba(COL.red, 0.45), 1.2); });
        if (homo) {
          const far = V.concat(V.map(v => sub(mul(O, 2), v)), Ft.map(f => sub(mul(f, 2), Hh)));
          far.forEach(q => { seg(ctx, Hp, F.p(q), rgba(COL.c4, 0.35), 1, [3, 4]); dot_(ctx, F.p(q), COL.c4, 3.5, true); });
        }
        circle(ctx, Np, R / 2 * F.S, COL.c4, 2.4);
        if (euler) { seg(ctx, Op, Hp, COL.gold, 2.2); dot_(ctx, F.p(G), COL.gold, 4.5); label(ctx, "G", F.p(G)[0] + 7, F.p(G)[1] + 15, { color: COL.gold, size: 12, weight: 700 }); }
        Mid.forEach(q => dot_(ctx, F.p(q), COL.c1, 5)); Ft.forEach(q => dot_(ctx, F.p(q), COL.red, 5)); K.forEach(q => dot_(ctx, F.p(q), COL.c3, 5));
        dot_(ctx, Op, COL.ink, 3.5); label(ctx, "O", Op[0] + 6, Op[1] - 7, { size: 12.5, weight: 700, color: COL.ink });
        dot_(ctx, Hp, COL.red, 4.5); label(ctx, "H", Hp[0] + 7, Hp[1] - 7, { size: 12.5, weight: 700, color: COL.red });
        dot_(ctx, Np, COL.c4, 4); label(ctx, "N", Np[0] + 7, Np[1] + 15, { size: 12.5, weight: 700, color: COL.c4 });
        const ctr = mul(add(add(Vp[0], Vp[1]), Vp[2]), 1 / 3);
        ["A", "B", "C"].forEach((n, i) => { dot_(ctx, Vp[i], COL.ink, 5.5); ptLab(ctx, Vp[i], ctr, n); });
        // kiểm tra chín điểm (sai số lớn nhất so với R/2)
        const err = max(...Mid.concat(Ft, K).map(q => abs(dist(q, N) - R / 2)));
        const angs = V.map((v, i) => angAt(v, V[(i + 1) % 3], V[(i + 2) % 3])), mx = max(...angs);
        const kind = abs(mx - PI / 2) < 0.3 * D2R ? "tam giác vuông: H trùng đỉnh góc vuông" : mx > PI / 2 ? "tam giác tù: H ở ngoài" : "tam giác nhọn: H ở trong";
        const lg = narrow ? [["trung điểm cạnh", COL.c1], ["chân đường cao", COL.red], ["trung điểm AH, BH, CH", COL.c3]] : [["• trung điểm cạnh", COL.c1], ["• chân đường cao", COL.red], ["• trung điểm AH, BH, CH", COL.c3]];
        let x = 10, y = 18; const fs = narrow ? 10.5 : 12;
        lg.forEach(([t, c]) => { ctx.font = `700 ${fs}px ${FX.FONT}`; const tw = ctx.measureText(t).width; if (x + tw > w - 8) { x = 10; y += 16; } label(ctx, t, x, y, { color: c, size: fs, weight: 700 }); x += tw + (narrow ? 10 : 16); });
        label(ctx, kind, 10, h - 30, { size: narrow ? 11.5 : 12.5, color: COL.ink, weight: 700 });
        label(ctx, `R = ${vn(R, 3)} · ${narrow ? "R/2" : "bán kính tím"} = ${vn(R / 2, 3)} · ${narrow ? "lệch" : "độ lệch lớn nhất"} ${err < 5e-10 ? "0" : vn(err, 9)}`, 10, h - 11, { size: narrow ? 10.5 : 12, color: COL.muted });
        setHTML($("w7-stat"), `9 điểm cách N đúng R/2 = <b>${vn(R / 2, 3)}</b>`);
      },
    });
  })();
});
