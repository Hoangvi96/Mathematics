/* ==========================================================
   Hình học vi phân — các widget
   1. vòng tròn mật tiếp và vạch độ cong
   2. thiết kế khúc cua: đường cong dựng lại từ κ(s), clothoid
   3. khung Frenet trên đường cong không gian
   4. hai độ cong chính, thiết diện pháp, công thức Euler
   5. tam giác trắc địa trên mặt cầu (Gauss–Bonnet)
   6. vận chuyển song song dọc vĩ tuyến (con lắc Foucault)
   Quy ước màu: κ xanh dương · τ tím · K cam · góc xanh lá
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\ck": "\\htmlClass{sym sym-k}{\\kappa}",
    "\\ct": "\\htmlClass{sym sym-t}{\\tau}",
    "\\cK": "\\htmlClass{sym sym-g}{K}",
    "\\ca": "\\htmlClass{sym sym-a}{\\alpha}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, arrow, label, rgba, btnGroup, bindRange } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 1) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const D = 180 / PI;
  const disc = (ctx, x, y, r, fill, lc, lw = 1.5) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (lc) { ctx.strokeStyle = lc; ctx.lineWidth = lw; ctx.stroke(); } };
  const seg = (ctx, x0, y0, x1, y1, col, lw = 1.5, dash) => { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); };
  const poly = (ctx, pts, col, lw = 2, close = false) => { if (!pts.length) return; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    if (close) ctx.closePath(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); };
  const xy = (cv, e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  // vectơ 3 chiều
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]), unit = a => mul(a, 1 / (len(a) || 1));
  const sph = (lon, lat) => [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];

  // góc nhìn 3D: quay quanh trục z (yaw) rồi nghiêng (pitch); z hướng lên trên màn hình
  function View(yaw, pitch) {
    const v = { yaw, pitch, cx: 0, cy: 0, s: 1 };
    v.rot = p => { const c = Math.cos(v.yaw), s = Math.sin(v.yaw), x1 = p[0] * c - p[1] * s, y1 = p[0] * s + p[1] * c;
      const cp = Math.cos(v.pitch), sp = Math.sin(v.pitch); return [x1, y1 * cp - p[2] * sp, y1 * sp + p[2] * cp]; };
    v.P = p => { const r = v.rot(p); return [v.cx + v.s * r[0], v.cy - v.s * r[2], -r[1]]; }; // [x, y, độ sâu hướng về người xem]
    v.unproject = (x, y) => { const X = (x - v.cx) / v.s, Z = -(y - v.cy) / v.s, q = X * X + Z * Z; if (q > 1) return null;
      const Y = -Math.sqrt(1 - q), cp = Math.cos(v.pitch), sp = Math.sin(v.pitch), y1 = Y * cp + Z * sp, z = -Y * sp + Z * cp;
      const c = Math.cos(v.yaw), s = Math.sin(v.yaw); return [X * c + y1 * s, -X * s + y1 * c, z]; };
    return v;
  }
  // kéo để xoay; onDown(x, y) trả về true nếu nó tự xử lý cú kéo
  function orbit(cv, v, redraw, { onDown, onMove, onUp } = {}) {
    MML.grabTouch(cv); let mode = null, lx = 0, ly = 0;
    cv.addEventListener("pointerdown", e => { const [x, y] = xy(cv, e); mode = onDown && onDown(x, y) ? "own" : "rot"; lx = x; ly = y;
      cv.setPointerCapture(e.pointerId); e.preventDefault(); v.touched = true; });
    cv.addEventListener("pointermove", e => { if (!mode) return; const [x, y] = xy(cv, e);
      if (mode === "own") onMove && onMove(x, y); else { v.yaw -= (x - lx) * 0.01; v.pitch = clamp(v.pitch + (y - ly) * 0.01, -1.45, 1.45); }
      lx = x; ly = y; redraw(); });
    const end = () => { if (mode === "own" && onUp) onUp(); mode = null; };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  }
  // vẽ khung lưới mặt cầu đơn vị
  function sphereGrid(ctx, v, front) {
    const step = PI / 12;
    const draw = pts => { let run = []; const flush = () => { if (run.length > 1) poly(ctx, run, front ? rgba(COL.muted, 0.35) : rgba(COL.muted, 0.1), 1); run = []; };
      pts.forEach(p => { const q = v.P(p); if ((q[2] > 0) === front) run.push(q); else flush(); }); flush(); };
    for (let la = -5; la <= 5; la++) { const pts = []; for (let k = 0; k <= 96; k++) pts.push(sph(k / 96 * TAU, la * step)); draw(pts); }
    for (let lo = 0; lo < 12; lo++) { const pts = []; for (let k = 0; k <= 48; k++) pts.push(sph(lo * PI / 6, -PI / 2 + k / 48 * PI)); draw(pts); }
  }
  function sphereDisc(ctx, v) {
    const g = ctx.createRadialGradient(v.cx - v.s * 0.35, v.cy - v.s * 0.35, v.s * 0.1, v.cx, v.cy, v.s);
    g.addColorStop(0, rgba(COL.c1, 0.05)); g.addColorStop(1, rgba(COL.c1, 0.16));
    disc(ctx, v.cx, v.cy, v.s, g, rgba(COL.c1, 0.5), 1.2);
  }
  const slerp = (a, b, t) => { const om = Math.acos(clamp(dot(a, b), -1, 1)); if (om < 1e-6) return a;
    const s = Math.sin(om); return add(mul(a, Math.sin((1 - t) * om) / s), mul(b, Math.sin(t * om) / s)); };

  /* ---------- 1. vòng tròn mật tiếp ---------- */
  (() => {
    const cv = $("osc-cv"), C = makeCanvas(cv), ctx = C.ctx, fit = fitH(cv, 340, 360);
    const CURVES = {
      ellipse: { t0: 0, t1: TAU, f: t => [2 * Math.cos(t), 1.1 * Math.sin(t)], closed: true },
      lima: { t0: 0, t1: TAU, f: t => { const r = 1.2 + 0.9 * Math.cos(t); return [r * Math.cos(t), r * Math.sin(t)]; }, closed: true },
      wave: { t0: -2 * PI, t1: 2 * PI, f: t => [t * 0.45, 0.9 * Math.sin(t) * Math.exp(-0.02 * t * t)] },
      cyc: { t0: 0.02, t1: 4 * PI - 0.02, f: t => [(t - Math.sin(t)) * 0.5, (1 - Math.cos(t)) * 0.5] },
    };
    let cur = "ellipse", u = 0.1, auto = true, comb = true, S = [], lay;
    const sample = () => { const c = CURVES[cur], N = 600, h = 1e-4; S = [];
      for (let i = 0; i <= N; i++) { const t = c.t0 + (c.t1 - c.t0) * i / N, p = c.f(t), a = c.f(t - h), b = c.f(t + h);
        const dx = (b[0] - a[0]) / (2 * h), dy = (b[1] - a[1]) / (2 * h), ddx = (b[0] - 2 * p[0] + a[0]) / (h * h), ddy = (b[1] - 2 * p[1] + a[1]) / (h * h);
        const sp = Math.hypot(dx, dy), k = (dx * ddy - dy * ddx) / (sp * sp * sp); S.push({ p, n: [-dy / sp, dx / sp], k }); } };
    sample();
    btnGroup("#w-osc [data-curve]", "curve", c => { cur = c; sample(); draw(); });
    $("w1-comb").addEventListener("click", e => { comb = !comb; e.target.textContent = "Vạch độ cong: " + (comb ? "bật" : "tắt"); e.target.classList.toggle("on", comb); draw(); });
    MML.grabTouch(cv); let drag = false;
    const pick = e => { if (!lay) return; const [x, y] = xy(cv, e); let b = 0, bd = 1e9;
      S.forEach((q, i) => { const d = Math.hypot(lay.X(q.p[0]) - x, lay.Y(q.p[1]) - y); if (d < bd) { bd = d; b = i; } }); u = b / (S.length - 1); draw(); };
    cv.addEventListener("pointerdown", e => { drag = true; auto = false; cv.setPointerCapture(e.pointerId); pick(e); e.preventDefault(); });
    cv.addEventListener("pointermove", e => { if (drag) pick(e); });
    const end = () => { drag = false; }; cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; S.forEach(q => { x0 = Math.min(x0, q.p[0]); x1 = Math.max(x1, q.p[0]); y0 = Math.min(y0, q.p[1]); y1 = Math.max(y1, q.p[1]); });
      const pad = 34, sc = Math.min((w - 2 * pad) / (x1 - x0), (h - 2 * pad - 10) / (y1 - y0)), ox = w / 2 - sc * (x0 + x1) / 2, oy = h / 2 + sc * (y0 + y1) / 2;
      const X = x => ox + sc * x, Y = y => oy - sc * y; lay = { X, Y };
      if (comb) { const kmax = Math.max(...S.map(q => Math.min(Math.abs(q.k), 6)));
        S.forEach((q, i) => { if (i % 4) return; const L = Math.min(Math.abs(q.k), 6) / kmax * 40 * Math.sign(q.k), col = q.k >= 0 ? rgba(COL.c1, 0.45) : rgba(COL.c2, 0.5);
          seg(ctx, X(q.p[0]), Y(q.p[1]), X(q.p[0]) - q.n[0] * L, Y(q.p[1]) + q.n[1] * L, col, 1); }); }
      poly(ctx, S.map(q => [X(q.p[0]), Y(q.p[1])]), COL.ink, 2.4);
      const q = S[Math.round(u * (S.length - 1))], k = q.k, P = [X(q.p[0]), Y(q.p[1])];
      if (Math.abs(k) > 1e-3) { const r = 1 / k, c = [q.p[0] + q.n[0] * r, q.p[1] + q.n[1] * r], R = Math.abs(r) * sc;
        if (R < 4000) { ctx.beginPath(); ctx.arc(X(c[0]), Y(c[1]), R, 0, TAU); ctx.strokeStyle = rgba(COL.c1, 0.85); ctx.lineWidth = 1.8; ctx.stroke();
          seg(ctx, P[0], P[1], X(c[0]), Y(c[1]), rgba(COL.c1, 0.6), 1.2, [4, 3]); disc(ctx, X(c[0]), Y(c[1]), 3, COL.c1); } }
      disc(ctx, P[0], P[1], 7, COL.c2, COL.ink, 1.5);
      const kk = Math.abs(k) > 50 ? "rất lớn (điểm lùi)" : vn(k, 2);
      setHTML($("w1-stat"), `κ = ${kk} · ${Math.abs(k) < 0.02 ? "gần điểm uốn: bán kính rất lớn" : "bán kính 1/|κ| = " + vn(1 / Math.abs(k), 2)} · ${k > 0.02 ? "rẽ trái" : k < -0.02 ? "rẽ phải" : ""}`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) {
      if (auto) { const c = CURVES[cur]; u += dt * 0.06; if (u > 1) u = c.closed ? u - 1 : 0; draw(); } } });
    addEventListener("themechange", draw);
    fit(); C.resize(); draw();
  })();

  /* ---------- 2. thiết kế khúc cua ---------- */
  (() => {
    const cv = $("road-cv"), C = makeCanvas(cv), ctx = C.ctx, fit = fitH(cv, 470, 400);
    const R = 250, ARC = 300, ST = 120; // m
    let L = 60, v = 80, path = [], s = 0;
    const kap = x => { // κ(s) theo đoạn: thẳng · chuyển tiếp · tròn · chuyển tiếp · thẳng
      const a = ST, b = a + L, c = b + ARC, d = c + L;
      if (x < a) return 0; if (x < b) return (x - a) / L / R; if (x < c) return 1 / R; if (x < d) return (d - x) / L / R; return 0; };
    const total = () => 2 * ST + 2 * L + ARC;
    function build() { path = []; let x = 0, y = 0, th = 0; const ds = 0.5, T = total();
      for (let q = 0; q <= T; q += ds) { path.push([q, x, y, kap(q)]); th += kap(q + ds / 2) * ds; x += Math.cos(th) * ds; y += Math.sin(th) * ds; }
      const tf = th; return tf; }
    let turn = build();
    bindRange("w2-L", x => x + " m", x => { L = x; turn = build(); s = 0; });
    bindRange("w2-v", x => x + " km/h", x => v = x);
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560, th = h * (nar ? 0.52 : 0.55);
      // đường
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; path.forEach(p => { x0 = Math.min(x0, p[1]); x1 = Math.max(x1, p[1]); y0 = Math.min(y0, p[2]); y1 = Math.max(y1, p[2]); });
      const pad = 26, sc = Math.min((w - 2 * pad) / (x1 - x0), (th - 2 * pad) / (y1 - y0)), ox = w / 2 - sc * (x0 + x1) / 2, oy = th / 2 + sc * (y0 + y1) / 2;
      const X = x => ox + sc * x, Y = y => oy - sc * y;
      ctx.lineCap = "round"; poly(ctx, path.map(p => [X(p[1]), Y(p[2])]), rgba(COL.muted, 0.25), 12);
      const colOf = k => k === 0 ? COL.ink : Math.abs(k * R - 1) < 1e-9 ? COL.c1 : COL.c3;
      for (let i = 1; i < path.length; i += 2) { const a = path[i - 1], b = path[Math.min(path.length - 1, i + 1)]; seg(ctx, X(a[1]), Y(a[2]), X(b[1]), Y(b[2]), colOf(path[i][3]), 2.6); }
      ctx.lineCap = "butt";
      const i = Math.min(path.length - 1, Math.round(s / 0.5)), p = path[i];
      disc(ctx, X(p[1]), Y(p[2]), 6.5, COL.c2, COL.ink, 1.4);
      [["thẳng", COL.ink], [L ? "chuyển tiếp (clothoid)" : "", COL.c3], ["cung tròn R = 250 m", COL.c1]].forEach(([t, c], j) => t && label(ctx, t, 12, 18 + j * 16, { size: 11, color: c, weight: 600 }));
      // đồ thị gia tốc ngang theo s
      const vs = v / 3.6, px = 52, py = th + 24, pw = w - px - 16, ph = h - th - 60, T = total(), amax = vs * vs / R;
      const PX = q => px + q / T * pw, top = Math.max(4, Math.ceil(amax)), PY = a => py + ph - a / top * ph;
      ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + ph); ctx.lineTo(px + pw, py + ph); ctx.stroke();
      for (let a = 0; a <= top; a += top > 6 ? 2 : 1) { seg(ctx, px, PY(a), px + pw, PY(a), COL.grid, 1); label(ctx, String(a), px - 6, PY(a) + 4, { align: "right", size: 10.5 }); }
      label(ctx, "gia tốc ngang v²κ (m/s²)", px + 4, py - 8, { size: 10.5, color: COL.c2, weight: 600 });
      label(ctx, "quãng đường s →", px + pw, py + ph + 16, { align: "right", size: 10.5 });
      poly(ctx, path.map(q => [PX(q[0]), PY(vs * vs * q[3])]), COL.c2, 2.4);
      seg(ctx, PX(p[0]), py, PX(p[0]), py + ph, COL.line, 1, [3, 3]); disc(ctx, PX(p[0]), PY(vs * vs * p[3]), 4.5, COL.c2);
      const jerk = L ? vs * vs * vs / (R * L) : Infinity;
      setHTML($("w2-stat"), `gia tốc ngang tối đa ${vn(amax, 2)} m/s² · ${L ? "độ giật " + vn(jerk, 2) + " m/s³" : "nhảy bậc ngay tại điểm nối"} · rẽ ${vn(turn * D, 0)}°`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) { s += dt * v / 3.6 * 2; if (s > total()) s = 0; draw(); } });
    addEventListener("themechange", draw);
    fit(); C.resize(); draw();
  })();

  /* ---------- 3. khung Frenet ---------- */
  (() => {
    const cv = $("frenet-cv"), C = makeCanvas(cv), ctx = C.ctx, fit = fitH(cv, 380, 380);
    const V = View(0.6, 0.35);
    let b = 0.25, sc = "helix", t = 0;
    const CUR = {
      helix: { t0: -3 * PI, t1: 3 * PI, f: t => [Math.cos(t), Math.sin(t), b * t], R: () => Math.max(1.3, 3 * PI * b) },
      knot: { t0: 0, t1: TAU, f: t => [(Math.sin(t) + 2 * Math.sin(2 * t)) / 2.2, (Math.cos(t) - 2 * Math.cos(2 * t)) / 2.2, -Math.sin(3 * t) / 2.2], R: () => 1.45 },
      viviani: { t0: 0, t1: 2 * TAU, f: t => [Math.cos(t), Math.sin(t), 2 * Math.sin(t / 2)], R: () => 2.1 },
    };
    btnGroup("#w-frenet [data-sc]", "sc", x => { sc = x; t = 0; draw(); });
    bindRange("w3-b", x => vn(x, 2), x => { b = x; draw(); });
    orbit(cv, V, () => draw());
    function frame(tt) { const c = CUR[sc], h = 1e-3, f = c.f;
      const p = f(tt), d1 = mul(sub(f(tt + h), f(tt - h)), 1 / (2 * h)), d2 = mul(add(sub(f(tt + h), mul(p, 2)), f(tt - h)), 1 / (h * h));
      const d3 = mul(add(sub(f(tt + 2 * h), mul(f(tt + h), 2)), sub(mul(f(tt - h), 2), f(tt - 2 * h))), 1 / (2 * h * h * h));
      const c12 = cross(d1, d2), s = len(d1), k = len(c12) / (s * s * s), tau = len(c12) > 1e-9 ? dot(c12, d3) / dot(c12, c12) : 0;
      const T = unit(d1), B = len(c12) > 1e-9 ? unit(c12) : [0, 0, 1], N = cross(B, T); return { p, T, N, B, k, tau }; }
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const c = CUR[sc], Rr = c.R(); V.cx = w / 2; V.cy = h / 2; V.s = Math.min(w, h) * 0.42 / Rr;
      // trục mờ
      [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach(a => { const p0 = V.P(mul(a, -Rr * 0.9)), p1 = V.P(mul(a, Rr * 0.9)); seg(ctx, p0[0], p0[1], p1[0], p1[1], COL.grid, 1); });
      // đường cong, đậm nhạt theo độ sâu
      const N = 500, pts = []; for (let i = 0; i <= N; i++) pts.push(V.P(c.f(c.t0 + (c.t1 - c.t0) * i / N)));
      const zs = pts.map(p => p[2]), zmin = Math.min(...zs), zmax = Math.max(...zs);
      for (let i = 1; i < pts.length; i++) { const z = ((pts[i][2] + pts[i - 1][2]) / 2 - zmin) / (zmax - zmin + 1e-9);
        seg(ctx, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], rgba(COL.ink, 0.25 + 0.7 * z), 1.4 + 1.6 * z); }
      const tt = c.t0 + (c.t1 - c.t0) * t, F = frame(tt), P = V.P(F.p);
      // vòng tròn mật tiếp
      if (F.k > 1e-3) { const r = 1 / F.k; if (r < 4 * Rr) { const ctr = add(F.p, mul(F.N, r)), cp = [];
        for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU; cp.push(V.P(add(ctr, add(mul(F.N, -r * Math.cos(a)), mul(F.T, r * Math.sin(a)))))); }
        ctx.beginPath(); cp.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.fillStyle = rgba(COL.c1, 0.07); ctx.fill(); poly(ctx, cp, rgba(COL.c1, 0.4), 1.2); } }
      const Lr = Rr * 0.38;
      [[F.T, COL.ink, "T"], [F.N, COL.c1, "N"], [F.B, COL.c4, "B"]].forEach(([u, col, nm]) => { const q = V.P(add(F.p, mul(u, Lr)));
        arrow(ctx, P[0], P[1], q[0] - P[0], q[1] - P[1], col, 2.6, 9); label(ctx, nm, q[0] + (q[0] - P[0]) * 0.12, q[1] + (q[1] - P[1]) * 0.12 + 4, { align: "center", size: 13, weight: 700, color: col }); });
      disc(ctx, P[0], P[1], 5, COL.c2, COL.ink, 1.2);
      setHTML($("w3-stat"), `κ = ${vn(F.k, 3)} · τ = ${vn(F.tau, 3)}${sc === "helix" ? ` · công thức: κ = ${vn(1 / (1 + b * b), 3)}, τ = ${vn(b / (1 + b * b), 3)}` : ""}`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) { t = (t + dt * 0.035) % 1; if (!V.touched) V.yaw += dt * 0.12; draw(); } });
    addEventListener("themechange", draw);
    fit(); C.resize(); draw();
  })();

  /* ---------- 4. hai độ cong chính ---------- */
  (() => {
    const cv = $("surf-cv"), C = makeCanvas(cv), ctx = C.ctx, fit = fitH(cv, 500, 400);
    const V = View(0.7, 0.5);
    let k1 = 1, k2 = -0.6, phi = 30;
    const Z = (x, y) => 0.5 * (k1 * x * x + k2 * y * y), kphi = a => k1 * Math.cos(a) ** 2 + k2 * Math.sin(a) ** 2;
    const g1 = bindRange("w4-k1", x => vn(x, 2), x => { k1 = x; draw(); }), g2 = bindRange("w4-k2", x => vn(x, 2), x => { k2 = x; draw(); });
    bindRange("w4-phi", x => x + "°", x => { phi = x; draw(); });
    document.querySelectorAll("#w-surf [data-k]").forEach(bt => bt.addEventListener("click", () => { const [a, c] = bt.dataset.k.split(",").map(Number);
      $("w4-k1").value = a; $("w4-k2").value = c; $("w4-k1").dispatchEvent(new Event("input")); $("w4-k2").dispatchEvent(new Event("input")); }));
    orbit(cv, V, () => draw());
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560, sw = nar ? w : w * 0.64, sh = nar ? h * 0.66 : h;
      V.cx = sw / 2; V.cy = sh / 2 + 10; V.s = Math.min(sw, sh) * 0.3;
      // mảnh mặt: hình vuông [-1.2, 1.2]², tô theo thuật toán hoạ sĩ
      const n = 18, A = 1.2, quads = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const xs = [-A + 2 * A * i / n, -A + 2 * A * (i + 1) / n], ys = [-A + 2 * A * j / n, -A + 2 * A * (j + 1) / n];
        const c = [[xs[0], ys[0]], [xs[1], ys[0]], [xs[1], ys[1]], [xs[0], ys[1]]].map(([x, y]) => [x, y, Z(x, y)]);
        const pr = c.map(V.P), dz = pr.reduce((s, q) => s + q[2], 0) / 4;
        const nn = unit([-(k1 * (xs[0] + xs[1]) / 2), -(k2 * (ys[0] + ys[1]) / 2), 1]), lit = 0.35 + 0.65 * Math.abs(dot(nn, unit([0.3, -0.5, 0.8])));
        quads.push({ pr, dz, lit }); }
      quads.sort((a, b) => a.dz - b.dz);
      quads.forEach(q => { ctx.beginPath(); q.pr.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
        ctx.fillStyle = rgba(COL.c1, 0.1 + 0.22 * q.lit); ctx.fill(); ctx.strokeStyle = rgba(COL.c1, 0.28); ctx.lineWidth = 0.7; ctx.stroke(); });
      // hướng chính
      [[1, 0], [0, 1]].forEach(([dx, dy], i) => { const pts = []; for (let q = -A; q <= A + 1e-9; q += 0.05) pts.push(V.P([q * dx, q * dy, Z(q * dx, q * dy)]));
        poly(ctx, pts, rgba(COL.c1, 0.95), 2); const e = pts[pts.length - 1]; label(ctx, i ? "κ₂" : "κ₁", e[0] + 6, e[1], { size: 12, weight: 700, color: COL.c1 }); });
      // thiết diện pháp theo hướng φ
      const a = phi / D, ca = Math.cos(a), sa = Math.sin(a), sec = [];
      for (let q = -A; q <= A + 1e-9; q += 0.04) sec.push(V.P([q * ca, q * sa, Z(q * ca, q * sa)]));
      // mặt phẳng cắt mờ
      const zl = [-1.1, 1.1], pl = [[-A, zl[0]], [A, zl[0]], [A, zl[1]], [-A, zl[1]]].map(([q, z]) => V.P([q * ca, q * sa, z]));
      ctx.beginPath(); pl.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = rgba(COL.c2, 0.08); ctx.fill();
      ctx.strokeStyle = rgba(COL.c2, 0.35); ctx.lineWidth = 1; ctx.stroke();
      poly(ctx, sec, COL.c2, 3);
      const o = V.P([0, 0, 0]), nz = V.P([0, 0, 0.9]); arrow(ctx, o[0], o[1], nz[0] - o[0], nz[1] - o[1], COL.ink, 2, 8); label(ctx, "pháp tuyến", nz[0] + 6, nz[1], { size: 11 });
      disc(ctx, o[0], o[1], 3.5, COL.ink);
      // đồ thị κ(φ)
      const px = nar ? 50 : sw + 34, py = nar ? sh + 22 : 36, pw = nar ? w - 66 : w - sw - 50, ph = nar ? h - sh - 56 : h - 90, lo = -1.6, hi = 1.6;
      const PX = d => px + d / 180 * pw, PY = k => py + ph - (k - lo) / (hi - lo) * ph;
      ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + ph); ctx.stroke();
      seg(ctx, px, PY(0), px + pw, PY(0), COL.axis, 1);
      [-1, 1].forEach(k => { seg(ctx, px, PY(k), px + pw, PY(k), COL.grid, 1); label(ctx, vn(k, 0), px - 6, PY(k) + 4, { align: "right", size: 10.5 }); });
      label(ctx, "0", px - 6, PY(0) + 4, { align: "right", size: 10.5 });
      const cp = []; for (let d = 0; d <= 180; d += 2) cp.push([PX(d), PY(kphi(d / D))]); poly(ctx, cp, COL.c1, 2.2);
      [0, 90, 180].forEach(d => label(ctx, d + "°", PX(d), py + ph + 14, { align: "center", size: 10.5 }));
      label(ctx, "độ cong thiết diện κ(φ)", px, py - 10, { size: 11, color: COL.c1, weight: 600 });
      disc(ctx, PX(phi), PY(kphi(a)), 5, COL.c2, COL.ink, 1.2);
      const K = k1 * k2, kind = Math.abs(K) < 1e-6 ? "K = 0: phẳng theo một hướng (như mặt trụ)" : K > 0 ? "K > 0: cong về cùng một phía (như mặt cầu)" : "K < 0: hình yên ngựa";
      setHTML($("w4-stat"), `κ(φ) = ${vn(kphi(a), 2)} · K = κ₁κ₂ = ${vn(K, 2)} · ${kind}`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) { if (!V.touched) { V.yaw += dt * 0.15; draw(); } } });
    addEventListener("themechange", draw);
    fit(); C.resize(); draw();
  })();

  /* ---------- 5. tam giác trên mặt cầu ---------- */
  (() => {
    const cv = $("gb-cv"), C = makeCanvas(cv), ctx = C.ctx, fit = fitH(cv, 520, 400);
    const V = View(-0.9, 0.45), r = PI / 180;
    let P = [sph(0, 0), sph(PI / 2, 0), [0, 0, 1]], dragI = -1;
    const PRESET = { oct: () => [sph(0, 0), sph(PI / 2, 0), [0, 0, 1]], small: () => [sph(0.1, 0.25), sph(0.45, 0.2), sph(0.25, 0.5)],
      hn: () => [sph(105.85 * r, 21.03 * r), sph(2.35 * r, 48.85 * r), [0, 0, 1]] };
    const setP = k => { P = PRESET[k](); const c = unit(add(add(P[0], P[1]), P[2]));
      V.yaw = -PI / 2 - Math.atan2(c[1], c[0]); V.pitch = clamp(Math.asin(c[2]), -1.2, 1.2); V.touched = true; draw(); };
    $("w5-oct").addEventListener("click", () => setP("oct"));
    $("w5-small").addEventListener("click", () => setP("small"));
    $("w5-hn").addEventListener("click", () => setP("hn"));
    orbit(cv, V, () => draw(), {
      onDown: (x, y) => { let b = -1, bd = 22; P.forEach((p, i) => { const q = V.P(p); if (q[2] > 0) { const d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; b = i; } } }); dragI = b; return b >= 0; },
      onMove: (x, y) => { const p = V.unproject(x, y); if (p && dragI >= 0) P[dragI] = unit(p); },
      onUp: () => { dragI = -1; } });
    const angle = (A, B, Cc) => { const t1 = unit(cross(cross(A, B), A)), t2 = unit(cross(cross(A, Cc), A)); return Math.acos(clamp(dot(t1, t2), -1, 1)); };
    const area = (A, B, Cc) => 2 * Math.atan2(Math.abs(dot(A, cross(B, Cc))), 1 + dot(A, B) + dot(B, Cc) + dot(Cc, A));
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560; V.cx = nar ? w / 2 : w * 0.4; V.cy = nar ? h * 0.42 : h / 2; V.s = Math.min(nar ? w * 0.4 : w * 0.3, (nar ? h * 0.36 : h * 0.44));
      sphereGrid(ctx, V, false); sphereDisc(ctx, V); sphereGrid(ctx, V, true);
      // tam giác: tô bằng các điểm trên ba cung
      const edge = (a, b) => { const o = []; for (let i = 0; i <= 40; i++) o.push(slerp(a, b, i / 40)); return o; };
      const E = [edge(P[0], P[1]), edge(P[1], P[2]), edge(P[2], P[0])], all = E.flat();
      const cen = unit(add(add(P[0], P[1]), P[2])), front = V.P(cen)[2] > 0;
      ctx.beginPath(); all.forEach((p, i) => { const q = V.P(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath();
      ctx.fillStyle = rgba(COL.c2, front ? 0.22 : 0.08); ctx.fill();
      E.forEach(e => { let run = []; const fl = vis => { if (run.length > 1) poly(ctx, run, vis ? COL.c2 : rgba(COL.c2, 0.3), vis ? 2.6 : 1.4); run = []; };
        let lastVis = null; e.forEach(p => { const q = V.P(p), vis = q[2] > 0; if (lastVis !== null && vis !== lastVis) { const keep = run[run.length - 1]; fl(lastVis); run = keep ? [keep] : []; } run.push(q); lastVis = vis; }); fl(lastVis); });
      const ang = [angle(P[0], P[1], P[2]), angle(P[1], P[2], P[0]), angle(P[2], P[0], P[1])], S = ang[0] + ang[1] + ang[2], Ar = area(P[0], P[1], P[2]);
      P.forEach((p, i) => { const q = V.P(p), vis = q[2] > 0; disc(ctx, q[0], q[1], vis ? 7.5 : 5, vis ? COL.c3 : rgba(COL.c3, 0.35), vis ? COL.ink : null, 1.3);
        const o = V.P(mul(p, 1.12)); if (vis) label(ctx, vn(ang[i] * D, 1) + "°", o[0], o[1] + 4, { align: "center", size: 12, weight: 700, color: COL.c3 }); });
      // bảng số
      const bx = nar ? 18 : w * 0.74, by = nar ? h * 0.82 : h * 0.32, lh = 22;
      const rows = [["tổng ba góc", vn(S * D, 2) + "°", COL.c3], ["tổng góc − 180°", vn((S - PI) * D, 2) + "°", COL.ink], ["diện tích / R²", vn(Ar * D, 2) + "°", COL.c2]];
      if (nar) rows.forEach((rw, i) => { label(ctx, rw[0], bx + (i % 3) * ((w - 36) / 3), by, { size: 10.5 }); label(ctx, rw[1], bx + (i % 3) * ((w - 36) / 3), by + 18, { size: 14, weight: 700, color: rw[2] }); });
      else rows.forEach((rw, i) => { label(ctx, rw[0], bx, by + i * 2 * lh, { size: 11.5 }); label(ctx, rw[1], bx, by + i * 2 * lh + 20, { size: 17, weight: 700, color: rw[2] }); });
      setHTML($("w5-stat"), `dư ${vn((S - PI) * D, 2)}° = ${vn(Ar * D, 2)}° (diện tích ${vn(Ar / (4 * PI) * 100, 1)}% mặt cầu)`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step() {} });
    addEventListener("themechange", draw);
    fit(); C.resize(); setP("oct");
  })();

  /* ---------- 6. vận chuyển song song dọc vĩ tuyến ---------- */
  (() => {
    const cv = $("fou-cv"), C = makeCanvas(cv), ctx = C.ctx, fit = fitH(cv, 400, 400);
    const V = View(0.3, 0.55);
    let lat = 21, lon = 0, vec, trail, laps = 0;
    const north = (lo, la) => [-Math.sin(la) * Math.cos(lo), -Math.sin(la) * Math.sin(lo), Math.cos(la)];
    const east = lo => [-Math.sin(lo), Math.cos(lo), 0];
    const reset = () => { lon = 0; laps = 0; vec = north(0, lat / D); trail = []; };
    reset();
    const latEl = $("w6-lat");
    bindRange("w6-lat", x => x + "°", x => { lat = Math.min(x, 89); reset(); });
    document.querySelectorAll("#w-foucault [data-lat]").forEach(b => b.addEventListener("click", () => { latEl.value = b.dataset.lat; latEl.dispatchEvent(new Event("input")); }));
    orbit(cv, V, () => draw());
    function step(dl) { // dịch điểm một bước, chiếu mũi tên vào mặt tiếp xúc mới
      const la = lat / D, n = 40; for (let i = 0; i < n; i++) { lon += dl / n; const p = sph(lon, la); vec = unit(sub(vec, mul(p, dot(vec, p)))); }
      if (lon >= TAU) { lon -= TAU; laps++; } }
    const relAngle = () => { const la = lat / D, N = north(lon, la), E = east(lon); return Math.atan2(dot(vec, E), dot(vec, N)); }; // góc so với hướng bắc địa phương
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560; V.cx = nar ? w / 2 : w * 0.42; V.cy = nar ? h * 0.44 : h / 2 + 6; V.s = Math.min(nar ? w * 0.38 : w * 0.3, h * (nar ? 0.34 : 0.42));
      const la = lat / D;
      sphereGrid(ctx, V, false); sphereDisc(ctx, V);
      // chỏm cầu phía trên vĩ tuyến
      const ring = []; for (let k = 0; k <= 120; k++) ring.push(sph(k / 120 * TAU, la));
      sphereGrid(ctx, V, true);
      let run = []; const fl = vis => { if (run.length > 1) poly(ctx, run, vis ? COL.c3 : rgba(COL.c3, 0.3), vis ? 2.6 : 1.4); run = []; }; let lv = null;
      ring.forEach(p => { const q = V.P(p), vis = q[2] > 0; if (lv !== null && vis !== lv) { const k = run[run.length - 1]; fl(lv); run = k ? [k] : []; } run.push(q); lv = vis; }); fl(lv);
      const Lr = 0.42;
      const arrowAt = (p, u, col, lw) => { const q0 = V.P(p), q1 = V.P(add(p, mul(u, Lr))); if (q0[2] > -0.05) arrow(ctx, q0[0], q0[1], q1[0] - q0[0], q1[1] - q0[1], col, lw, 8); };
      trail.forEach(tp => arrowAt(tp[0], tp[1], rgba(COL.c2, 0.45), 2));
      const p0 = sph(0, la); arrowAt(p0, north(0, la), rgba(COL.ink, 0.45), 2.4);
      const p = sph(lon, la); arrowAt(p, north(lon, la), rgba(COL.muted, 0.5), 1.4); arrowAt(p, vec, COL.c2, 3.2);
      const q = V.P(p); if (q[2] > 0) disc(ctx, q[0], q[1], 4.5, COL.c2, COL.ink, 1.2);
      const pole = V.P([0, 0, 1]); if (pole[2] > 0) label(ctx, "cực Bắc", pole[0] + 6, pole[1] - 6, { size: 11 });
      const rel = relAngle() * D, gone = (lon + laps * TAU) * D, pred = 360 * Math.sin(la);
      const relShow = ((rel % 360) + 360) % 360;
      setHTML($("w6-stat"), `đã đi ${vn(Math.min(gone, 360 * (laps + 1)), 0)}° kinh độ · mũi tên lệch ${vn(relShow, 1)}° so với hướng bắc · sau một vòng: 360°·sin λ = ${vn(pred, 1)}°`);
      if (!nar) label(ctx, "mũi tên xám: hướng bắc tại chỗ · cam: mũi tên được mang song song", V.cx, h - 10, { align: "center", size: 10.5 });
    }
    let acc = 0;
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) {
      const dl = dt * TAU / 9; step(dl); acc += dl; if (acc > TAU / 12) { acc = 0; trail.push([sph(lon, lat / D), vec]); if (trail.length > 12) trail.shift(); }
      if (laps >= 1 && lon > 0.6) reset();
      if (!V.touched) V.yaw = -PI / 2 - lon + 0.35;
      draw(); } });
    addEventListener("themechange", draw);
    fit(); C.resize(); draw();
  })();
});
