/* ==========================================================
   Hình cover động ở đầu mỗi bài
   Dùng: <figure class="cover" data-scene="fourier-series|fourier-transform|svd|quaternion|cycloid|bezier|gamma|fractional|isomorphism|ode|navier-stokes|fengshui|reuleaux|pid|tidal-lock|diffgeo|pww|probability|statistics|music|epsilon-delta|euler-characteristic|mcmc|jerk|counterintuitive|complex-numbers|conics|moments|rsa|complexity|vector-fields|stress|refraction|trig-identities|taylor|cyclic|distributions|conformal-maps|integrals|derivatives|algebraic-structures">
   Trang chủ: <div class="thumb" data-scene="…"> trong thẻ bài; khung tĩnh, chạy khi rê chuột
   (màn hình cảm ứng: chạy một lần khi cuộn tới)
           <canvas></canvas><figcaption class="cover-cap">…</figcaption></figure>
   - màu theo giao diện (Sáng · Tối · Elegant), vẽ lại khi đổi giao diện
   - chỉ chạy khi nhìn thấy trên màn hình; prefers-reduced-motion → một khung tĩnh
   - không phụ thuộc file JS nào khác (bài Quaternion không nạp mml.js)
   ========================================================== */
(() => {
  const PI = Math.PI, TAU = 2 * PI;
  const PAL = {
    light: { ink: "#1f2328", muted: "#5d6670", faint: "#d9d5cc", grid: "#ece8e0", glow: 0,
      c1: "#2a78d6", c2: "#e0782b", c3: "#2fa36b", c4: "#8b5cf6", red: "#d64545", qx: "#d9483b", qy: "#2fa36b", qz: "#2a78d6" },
    dark: { ink: "#e8edff", muted: "#9aa8cc", faint: "#2b3a66", grid: "#18223f", glow: 1,
      c1: "#4cc9f0", c2: "#ffa94d", c3: "#5be37d", c4: "#b794ff", red: "#ff5d8f", qx: "#ff6b5e", qy: "#5be37d", qz: "#4cc9f0" },
    academia: { ink: "#2e2418", muted: "#6b5a43", faint: "#cbb790", grid: "#e6d9bb", glow: 0,
      c1: "#2f5d8a", c2: "#b25a1e", c3: "#4f7a3a", c4: "#6f4a8e", red: "#a3352b", qx: "#a3352b", qy: "#4f7a3a", qz: "#2f5d8a" },
  };
  const pal = () => PAL[document.documentElement.dataset.theme] || PAL.light;
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif";

  function stroke(ctx, P, color, lw, glow) {
    ctx.strokeStyle = color; ctx.lineWidth = lw;
    if (glow && P.glow) { ctx.shadowColor = color; ctx.shadowBlur = 10; ctx.stroke(); ctx.shadowBlur = 0; } else ctx.stroke();
  }
  function text(ctx, s, x, y, color, { size = 13, weight = 600, align = "left", font = FONT } = {}) {
    ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.textAlign = "left";
  }
  function arrow(ctx, x0, y0, x1, y1, color, lw = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), hd = Math.min(10, L * 0.35);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(a) * hd * 0.6, y1 - Math.sin(a) * hd * 0.6); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - hd * Math.cos(a - 0.4), y1 - hd * Math.sin(a - 0.4)); ctx.lineTo(x1 - hd * Math.cos(a + 0.4), y1 - hd * Math.sin(a + 0.4));
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  }

  const SCENES = {};

  /* ---------- Chuỗi Fourier: vòng tròn quay chồng nhau vẽ ra sóng vuông ---------- */
  SCENES["fourier-series"] = {
    still: 16,
    init: () => ({ hist: [] }),
    draw(ctx, w, h, t, P, st) {
      // số vòng tăng dần 1 → 7 (mỗi 2.2 s), giữ 4 s rồi lặp lại
      const CYC = 7 * 2.2 + 4, k = Math.min(7, 1 + Math.floor((t % CYC) / 2.2));
      const cols = [P.c1, P.c2, P.c3, P.c4, P.red, P.c1, P.c2];
      const A = h * 0.27, cy = h / 2, cx = Math.max(A * 1.45 + 16, Math.min(w * 0.2, h * 0.72));
      const x0 = cx + A * 1.5, tau = t * 1.3, PX = Math.max(40, (w - x0 - 12) / (2.3 * PI));
      // trục
      ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(w, cy); ctx.moveTo(x0, cy - A * 1.25); ctx.lineTo(x0, cy + A * 1.25); ctx.stroke();
      // chuỗi vòng tròn
      let px = cx, py = cy;
      for (let i = 0; i < k; i++) {
        const n = 2 * i + 1, r = A * 4 / (PI * n), a = n * tau;
        ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.strokeStyle = rgba(cols[i], 0.38); ctx.lineWidth = 1.3; ctx.stroke();
        const nx = px + r * Math.cos(a), ny = py - r * Math.sin(a);
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.strokeStyle = rgba(P.ink, 0.75); ctx.lineWidth = 1.6; ctx.stroke();
        px = nx; py = ny;
      }
      // lịch sử độ cao đầu kim, vị trí theo thời gian (không theo số khung hình)
      const H = st.hist; H.unshift([tau, py]);
      const hx = s => x0 + (tau - s) * PX; while (H.length > 2 && hx(H[H.length - 2][0]) > w) H.pop();
      // sóng vuông mục tiêu (mờ)
      ctx.setLineDash([4, 5]); ctx.beginPath();
      for (let x = x0; x <= w; x += 2) { const s = tau - (x - x0) / PX, y = cy - A * Math.sign(Math.sin(s)); x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.strokeStyle = rgba(P.muted, 0.45); ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
      // sóng do đầu kim vẽ
      ctx.beginPath(); H.forEach(([s, y], i) => i ? ctx.lineTo(hx(s), y) : ctx.moveTo(hx(s), y)); ctx.lineJoin = "round"; stroke(ctx, P, P.c4, 2.6, true);
      // nối đầu kim → đồ thị
      ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x0, py); ctx.strokeStyle = rgba(P.red, 0.7); ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = P.red; ctx.beginPath(); ctx.arc(px, py, 4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x0, py, 3.5, 0, TAU); ctx.fill();
      text(ctx, `${k} vòng tròn · n = ${Array.from({ length: k }, (_, i) => 2 * i + 1).join(", ")}`, 14, 22, P.muted, { size: 12.5 });
    },
  };

  /* ---------- Biến đổi Fourier: tín hiệu tách thành các tần số ---------- */
  SCENES["fourier-transform"] = {
    still: 3,
    draw(ctx, w, h, t, P) {
      const comps = [{ f: 1, a: 1, c: P.c1 }, { f: 2.5, a: 0.62, c: P.c2 }, { f: 4, a: 0.45, c: P.c3 }, { f: 6.5, a: 0.3, c: P.c4 }];
      comps.forEach((q, i) => { q.a *= 0.86 + 0.14 * Math.sin(t * 0.8 + i * 1.7); });
      const narrow = w < 560;
      const L = w * 0.05, W = w * 0.6, DX = w * (narrow ? 0.25 : 0.24), DY = h * 0.36, base = h * 0.68, AMP = h * 0.085, SUM = 0.8; // SUM: thu nhỏ tín hiệu tổng để không tràn khung
      const pt = (u, d, v) => [L + u * W + d * DX, base - d * DY - v * AMP];
      const depth = i => 0.35 + 0.6 * i / (comps.length - 1);
      const val = (q, u) => q.a * Math.sin(TAU * q.f * (2 * u - t * 0.22));
      // trục thời gian (trước) và trục tần số (phải)
      ctx.strokeStyle = P.faint; ctx.lineWidth = 1;
      let [ax, ay] = pt(0, 0, 0), [bx, by] = pt(1, 0, 0), [cx2, cy2] = pt(1, 1.05, 0);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx2, cy2); ctx.stroke();
      // các làn thành phần, từ sau ra trước
      for (let i = comps.length - 1; i >= 0; i--) {
        const q = comps[i], d = depth(i);
        const [l0x, l0y] = pt(0, d, 0), [l1x, l1y] = pt(1, d, 0);
        ctx.beginPath(); ctx.moveTo(l0x, l0y); ctx.lineTo(l1x, l1y); ctx.strokeStyle = rgba(q.c, 0.18); ctx.lineWidth = 1; ctx.stroke();
        ctx.beginPath(); for (let s = 0; s <= 240; s++) { const u = s / 240, [x, y] = pt(u, d, val(q, u)); s ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.lineJoin = "round"; stroke(ctx, P, rgba(q.c, 0.85), 1.8, false);
        // cột phổ ở mặt phẳng tần số
        const [sx, sy] = pt(1, d, 0), top = sy - q.a * AMP * 2.1;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, top); stroke(ctx, P, q.c, 5, true);
        ctx.fillStyle = q.c; ctx.beginPath(); ctx.arc(sx, top, 4, 0, TAU); ctx.fill();
      }
      // tín hiệu tổng ở phía trước
      ctx.beginPath(); for (let s = 0; s <= 320; s++) { const u = s / 320, v = comps.reduce((acc, q) => acc + val(q, u), 0), [x, y] = pt(u, 0, v * SUM); s ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      stroke(ctx, P, P.ink, 2.4, true);
      text(ctx, "f(t): tín hiệu theo thời gian →", ax, h - 10, P.muted, { size: 12 });
      text(ctx, "f̂(ξ): độ mạnh từng tần số", w - 12, 20, P.muted, { size: 12, align: "right" });
      text(ctx, "tần số ↗", (bx + cx2) / 2 + 10, (by + cy2) / 2 + 12, P.muted, { size: 11.5, weight: 500 });
    },
  };

  /* ---------- SVD: đường tròn → elip qua xoay · giãn · xoay ---------- */
  function svd2(a, b, c, d) {
    const E = (a + d) / 2, F = (a - d) / 2, G = (c + b) / 2, H = (c - b) / 2;
    const Q = Math.hypot(E, H), R = Math.hypot(F, G);
    const a1 = Math.atan2(G, F), a2 = Math.atan2(H, E);
    return { s1: Q + R, s2: Q - R, th: (a2 - a1) / 2, ph: (a2 + a1) / 2 };
  }
  const rot = a => [Math.cos(a), -Math.sin(a), Math.sin(a), Math.cos(a)];
  const mul = (A, B) => [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3], A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3]];
  const app = (M, p) => [M[0] * p[0] + M[1] * p[1], M[2] * p[0] + M[3] * p[1]];
  SCENES.svd = {
    still: 8.2,
    draw(ctx, w, h, t, P) {
      const k = 1 / 3.2, S = svd2(3 * k, 0, 4 * k, 5 * k);         // ví dụ mục 4: A = [[3,0],[4,5]], thu nhỏ
      // chu kỳ 11 s: chờ · Vᵀ · Σ · U · chờ · mờ dần
      const CYC = 11, c = t % CYC, seg = [1, 1.9, 1.9, 1.9, 2.6, 0.7];
      let p, i = 0, acc = 0; while (i < seg.length && c > acc + seg[i]) acc += seg[i++];
      const u = ease((c - acc) / seg[i]);
      p = i === 0 ? 0 : i <= 3 ? i - 1 + u : 3;
      const alpha = i === 5 ? 1 - u : i === 0 ? ease((c - acc) / 0.5) : 1;
      let T, col;
      if (p <= 1) { T = rot(S.th * p); col = P.c3; }
      else if (p <= 2) { const v = p - 1; T = mul([1 + (S.s1 - 1) * v, 0, 0, 1 + (S.s2 - 1) * v], rot(S.th)); col = P.c2; }
      else { const v = p - 2; T = mul(rot(S.ph * v), mul([S.s1, 0, 0, S.s2], rot(S.th))); col = P.c1; }
      const A = mul(rot(S.ph), mul([S.s1, 0, 0, S.s2], rot(S.th)));
      const cx = w * (w < 560 ? 0.5 : 0.56), cy = h * 0.55, R = Math.min(h * 0.19, w * 0.1);
      const X = q => cx + q[0] * R, Y = q => cy - q[1] * R;
      const circ = Array.from({ length: 97 }, (_, j) => [Math.cos(j / 96 * TAU), Math.sin(j / 96 * TAU)]);
      const poly = (pts, M) => { ctx.beginPath(); pts.forEach((q, j) => { const r = app(M, q); j ? ctx.lineTo(X(r), Y(r)) : ctx.moveTo(X(r), Y(r)); }); };
      // trục cố định
      ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - R * 3.2, cy); ctx.lineTo(cx + R * 3.2, cy); ctx.moveTo(cx, cy - R * 2.6); ctx.lineTo(cx, cy + R * 2.6); ctx.stroke();
      // elip đích (mờ, nét đứt)
      ctx.setLineDash([5, 5]); poly(circ, A); ctx.strokeStyle = rgba(P.ink, 0.25); ctx.lineWidth = 1.3; ctx.stroke(); ctx.setLineDash([]);
      ctx.globalAlpha = alpha;
      // lưới bị biến đổi
      ctx.lineWidth = 1; ctx.strokeStyle = rgba(col, 0.22);
      for (let g = -1; g <= 1.001; g += 0.5) { poly([[g, -1], [g, 1]], T); ctx.stroke(); poly([[-1, g], [1, g]], T); ctx.stroke(); }
      // hình tròn → elip
      poly(circ, T); ctx.fillStyle = rgba(col, 0.1); ctx.fill(); stroke(ctx, P, col, 2.4, true);
      // v₁, v₂ → σ₁u₁, σ₂u₂
      const v1 = [Math.cos(S.th), -Math.sin(S.th)], v2 = [Math.sin(S.th), Math.cos(S.th)];
      const e1 = app(T, v1), e2 = app(T, v2), done = p >= 2.999;
      arrow(ctx, cx, cy, X(e1), Y(e1), P.red, 2.4); arrow(ctx, cx, cy, X(e2), Y(e2), P.c4, 2.4);
      text(ctx, done ? "σ₁u₁" : "v₁", X(e1) + 6, Y(e1) - 6, P.red, { size: 13 });
      text(ctx, done ? "σ₂u₂" : "v₂", X(e2) + 6, Y(e2) - 6, P.c4, { size: 13 });
      ctx.globalAlpha = 1;
      // nhãn các bước
      const steps = [["① Vᵀ: xoay", P.c3], ["② Σ: giãn", P.c2], ["③ U: xoay", P.c1]];
      let x = 14; ctx.font = `700 13px ${FONT}`;
      steps.forEach(([s, c2], j) => { const on = i === j + 1 || (j === 2 && i >= 4); text(ctx, s, x, 22, on ? c2 : rgba(P.muted, 0.55), { size: 13, weight: on ? 700 : 500 }); ctx.font = `700 13px ${FONT}`; x += ctx.measureText(s).width + 20; });
      text(ctx, "A = U Σ Vᵀ", 14, h - 14, P.ink, { size: 15, weight: 700, font: "Georgia, 'Times New Roman', serif" });
    },
  };

  /* ---------- Quaternion: vật quay mượt bằng SLERP trên mặt cầu ---------- */
  const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  const qaa = (u, th) => { const n = Math.hypot(...u), s = Math.sin(th / 2) / n; return [Math.cos(th / 2), u[0] * s, u[1] * s, u[2] * s]; };
  const qrot = (q, v) => { const r = qmul(qmul(q, [0, ...v]), [q[0], -q[1], -q[2], -q[3]]); return [r[1], r[2], r[3]]; };
  function slerp(a, b, t) {
    let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
    if (d < 0) { b = b.map(x => -x); d = -d; }
    if (d > 0.9995) { const r = a.map((x, i) => x + t * (b[i] - x)), n = Math.hypot(...r); return r.map(x => x / n); }
    const O = Math.acos(d), s = Math.sin(O);
    return a.map((x, i) => (Math.sin((1 - t) * O) * x + Math.sin(t * O) * b[i]) / s);
  }
  const KEYS = [qaa([0, 0, 1], 0), qaa([1, 1, 0], 2.1), qaa([0, 1, 1], -2.5), qaa([1, -0.4, 0.6], 2.8), qaa([-0.3, 1, 0.2], 1.4)];
  const BOX = (() => { const v = [], e = []; for (let i = 0; i < 8; i++) v.push([i & 1 ? 0.62 : -0.62, i & 2 ? 0.3 : -0.3, i & 4 ? 0.16 : -0.16]);
    for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) e.push([i, i | b]); return { v, e }; })();
  SCENES.quaternion = {
    still: 2.6,
    init: () => ({ trail: [] }),
    draw(ctx, w, h, t, P, st) {
      const SEG = 3.4, HOLD = 0.7, n = KEYS.length, c = t % (SEG * n), k = Math.floor(c / SEG), u = ease(clamp((c - k * SEG) / (SEG - HOLD), 0, 1));
      const q = slerp(KEYS[k], KEYS[(k + 1) % n], u);
      // camera: quay chậm quanh trục z, nhìn hơi từ trên xuống
      const az = 0.6 + t * 0.12, el = 0.38, ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
      const cx = w * (w < 560 ? 0.5 : 0.42), cy = h * 0.52, R = h * 0.36;
      const proj = p => { const x = ca * p[0] - sa * p[1], y = sa * p[0] + ca * p[1], z = p[2];
        const yy = ce * y - se * z, zz = se * y + ce * z, f = 4 / (4 - yy); return [cx + x * R * f, cy - zz * R * f, yy]; };
      const line = (a, b, color, lw, dash) => { const A = proj(a), B = proj(b); if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.stroke(); if (dash) ctx.setLineDash([]); };
      // mặt cầu lưới (vĩ tuyến + kinh tuyến)
      ctx.lineWidth = 1;
      for (let la = -60; la <= 60; la += 30) { const z = Math.sin(la * PI / 180), r = Math.cos(la * PI / 180); ctx.beginPath();
        for (let j = 0; j <= 72; j++) { const a = j / 72 * TAU, p = proj([r * Math.cos(a), r * Math.sin(a), z]); j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.strokeStyle = P.grid; ctx.stroke(); }
      for (let lo = 0; lo < 180; lo += 30) { const a0 = lo * PI / 180; ctx.beginPath();
        for (let j = 0; j <= 72; j++) { const b = j / 72 * TAU, p = proj([Math.cos(b) * Math.cos(a0), Math.cos(b) * Math.sin(a0), Math.sin(b)]); j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.strokeStyle = P.grid; ctx.stroke(); }
      // trục quay của phép quay hiện tại (u trong q = cos θ/2 + u sin θ/2)
      const vn = Math.hypot(q[1], q[2], q[3]);
      if (vn > 1e-3) { const ax = [q[1] / vn, q[2] / vn, q[3] / vn]; line(ax.map(x => -x * 1.15), ax.map(x => x * 1.15), rgba(P.c4, 0.75), 1.6, [6, 5]);
        const tip = proj(ax.map(x => x * 1.15)); text(ctx, "u", tip[0] + 6, tip[1] - 4, P.c4, { size: 13, weight: 700 }); }
      // vệt đầu trục x trên mặt cầu
      const xt = qrot(q, [1, 0, 0]); st.trail.push(xt); if (st.trail.length > 260) st.trail.shift();
      ctx.lineJoin = "round"; for (let j = 1; j < st.trail.length; j++) { const A = proj(st.trail[j - 1]), B = proj(st.trail[j]);
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.strokeStyle = rgba(P.c4, 0.08 + 0.6 * j / st.trail.length); ctx.lineWidth = 2.2; ctx.stroke(); }
      // hộp (vật thể) + ba trục gắn với vật
      const V = BOX.v.map(p => qrot(q, p));
      BOX.e.forEach(([a, b]) => line(V[a], V[b], rgba(P.ink, 0.7), 1.5));
      [[P.qx, [1, 0, 0], "x"], [P.qy, [0, 1, 0], "y"], [P.qz, [0, 0, 1], "z"]].forEach(([col, e, nm]) => {
        const d = qrot(q, e), A = proj([0, 0, 0]), B = proj(d.map(x => x * 0.95)); arrow(ctx, A[0], A[1], B[0], B[1], col, 2.4); text(ctx, nm, B[0] + 5, B[1] - 4, col, { size: 13, weight: 700 }); });
      const tipx = proj(xt); ctx.fillStyle = P.c4; ctx.beginPath(); ctx.arc(tipx[0], tipx[1], 4, 0, TAU); ctx.fill();
      // giá trị q hiện tại
      const f = x => (x < 0 ? "− " : "+ ") + Math.abs(x).toFixed(2);
      const parts = [[q[0].toFixed(2), P.ink], [` ${f(q[1])}i`, P.qx], [` ${f(q[2])}j`, P.qy], [` ${f(q[3])}k`, P.qz]];
      let x = 14; const y = h - 14; ctx.font = `600 13.5px ui-monospace, Menlo, Consolas, monospace`;
      text(ctx, "q =", x, y, P.muted, { size: 13.5, font: "ui-monospace, Menlo, Consolas, monospace" }); x += ctx.measureText("q = ").width + 2;
      parts.forEach(([s, col]) => { ctx.font = `600 13.5px ui-monospace, Menlo, Consolas, monospace`; text(ctx, s, x, y, col, { size: 13.5, font: "ui-monospace, Menlo, Consolas, monospace" }); ctx.font = `600 13.5px ui-monospace, Menlo, Consolas, monospace`; x += ctx.measureText(s).width; });
      text(ctx, "SLERP: nội suy cầu giữa các hướng", 14, 22, P.muted, { size: 12.5 });
    },
  };

  /* ---------- Cycloid: bánh xe lăn vạch ra cycloid · máng cycloid đẳng thời ---------- */
  SCENES.cycloid = {
    still: 3.4,
    draw(ctx, w, h, t, P) {
      const wide = w >= 560, serif = "Georgia, 'Times New Roman', serif";
      // bên trái: bánh xe lăn
      const R = Math.min(h * 0.2, w * 0.065), gy = h * 0.82, x0 = 16 + R, span = (wide ? w * 0.58 : w - 16) - x0 - R;
      const turns = Math.max(1, Math.floor(span / (TAU * R))), L = turns * TAU, per = L / 1.15 + 1.2;
      const th = Math.min(L, (t % per) * 1.15), fade = ease(clamp((per - (t % per)) / 0.6, 0, 1));
      const X = u => x0 + u * R, Y = v => gy - v * R;
      ctx.strokeStyle = P.faint; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(8, gy + 0.5); ctx.lineTo(x0 + L * R + R, gy + 0.5); ctx.stroke();
      ctx.setLineDash([3, 5]); ctx.beginPath();
      for (let i = 0; i <= 160 * turns; i++) { const u = L * i / (160 * turns); const x = X(u - Math.sin(u)), y = Y(1 - Math.cos(u)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = rgba(P.c1, 0.28); ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
      ctx.globalAlpha = fade;
      if (th > 0.02) { ctx.beginPath(); for (let i = 0; i <= 200; i++) { const u = th * i / 200; const x = X(u - Math.sin(u)), y = Y(1 - Math.cos(u)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.lineJoin = "round"; stroke(ctx, P, P.c1, 2.6, true); }
      const cx = X(th), cy = Y(1), px = X(th - Math.sin(th)), py = Y(1 - Math.cos(th));
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.strokeStyle = rgba(P.ink, 0.7); ctx.lineWidth = 1.8; ctx.stroke();
      ctx.strokeStyle = rgba(P.ink, 0.25); ctx.lineWidth = 1;
      for (let k = 0; k < 6; k++) { const a = -th + k * PI / 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - Math.sin(a) * R, cy + Math.cos(a) * R); ctx.stroke(); }
      ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(th), gy); ctx.lineTo(px, py); ctx.strokeStyle = rgba(P.muted, 0.8); ctx.stroke(); ctx.setLineDash([]);
      const vx = 1 - Math.cos(th), vy = Math.sin(th);
      if (Math.hypot(vx, vy) > 0.05) arrow(ctx, px, py, px + vx * R * 0.7, py - vy * R * 0.7, P.c2, 2);
      ctx.beginPath(); ctx.arc(px, py, 5, 0, TAU); ctx.fillStyle = P.c2; ctx.fill();
      ctx.globalAlpha = 1;
      text(ctx, "x = r(t − sin t),  y = r(1 − cos t)", 14, 24, P.ink, { size: 15, weight: 700, font: serif });
      if (!wide) return;
      // bên phải: máng cycloid, bốn viên bi thả ở bốn độ cao cùng chạm đáy
      const r = Math.min(h * 0.3, (w * 0.36) / (2 * PI)), bx = w * 0.8, by = h * 0.82;
      const Xb = x => bx + x * r, Yb = y => by - y * r;
      ctx.beginPath(); for (let i = 0; i <= 120; i++) { const f = TAU * i / 120; const x = Xb(f - Math.sin(f) - PI), y = Yb(1 + Math.cos(f)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = rgba(P.ink, 0.65); ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.stroke(); ctx.lineCap = "butt";
      const ph = Math.cos(t * TAU / 3.2), F = [0.95, 0.7, 0.45, 0.2], C = [P.c2, P.c1, P.c3, P.c4];
      const near = Math.abs(ph) < 0.12 ? 1 - Math.abs(ph) / 0.12 : 0;
      if (near > 0) { ctx.beginPath(); ctx.arc(Xb(0), Yb(0), 9 + 10 * (1 - near), 0, TAU); ctx.strokeStyle = rgba(P.c2, 0.6 * near); ctx.lineWidth = 2; ctx.stroke(); }
      for (let i = F.length - 1; i >= 0; i--) { const s = F[i] * ph, f = 2 * Math.acos(clamp(s, -1, 1));   // s = cos(φ/2) ∈ [−1, 1]
        const x = Xb(f - Math.sin(f) - PI), y = Yb(1 + Math.cos(f)); ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fillStyle = C[i]; ctx.fill(); }
      text(ctx, "T = π√(r/g): mọi viên bi chạm đáy cùng lúc", w - 14, 24, P.muted, { size: 12.5, align: "right" });
    },
  };

  /* ---------- Bézier: thuật toán de Casteljau, các điểm điều khiển trôi nhẹ ---------- */
  SCENES.bezier = {
    still: 2.9,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", L = 30, R = w - 30, T = 40, B = h - 24;
      const base = [[0.02, 0.92], [0.22, 0.02], [0.72, 0.08], [0.94, 0.86]];
      const Q = base.map(([x, y], i) => [L + (R - L) * (x + 0.035 * Math.sin(t * 0.7 + i * 1.9)), T + (B - T) * (y + 0.07 * Math.cos(t * 0.9 + i * 2.3))]);
      const per = 5.2, c = t % per, u = ease(clamp(c / (per - 0.9), 0, 1)), fade = c > per - 0.45 ? ease((per - c) / 0.45) : 1;
      const lv = [Q]; while (lv[lv.length - 1].length > 1) { const p = lv[lv.length - 1]; lv.push(p.slice(1).map((q, i) => [p[i][0] + (q[0] - p[i][0]) * u, p[i][1] + (q[1] - p[i][1]) * u])); }
      const bz = s => { let p = Q; while (p.length > 1) p = p.slice(1).map((q, i) => [p[i][0] + (q[0] - p[i][0]) * s, p[i][1] + (q[1] - p[i][1]) * s]); return p[0]; };
      const curve = (a, b) => { ctx.beginPath(); for (let i = 0; i <= 120; i++) { const p = bz(a + (b - a) * i / 120); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } };
      curve(0, 1); ctx.strokeStyle = rgba(P.c2, 0.18); ctx.lineWidth = 5; ctx.stroke();
      ctx.globalAlpha = fade; if (u > 0.003) { curve(0, u); ctx.lineJoin = "round"; stroke(ctx, P, P.c2, 3, true); }
      const cols = [P.c1, P.c3, P.c4];
      lv.slice(0, 3).forEach((p, k) => { ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]));
        if (k === 0) ctx.setLineDash([5, 5]); ctx.strokeStyle = k ? cols[k] : rgba(P.c1, 0.6); ctx.lineWidth = k ? 1.8 : 1.4; ctx.stroke(); ctx.setLineDash([]);
        p.forEach(q => { ctx.beginPath(); ctx.arc(q[0], q[1], k ? 4 : 6.5, 0, TAU); if (k) { ctx.fillStyle = cols[k]; ctx.fill(); } else { ctx.fillStyle = P.grid; ctx.fill(); ctx.strokeStyle = P.c1; ctx.lineWidth = 2; ctx.stroke(); } }); });
      const b = lv[3][0]; ctx.beginPath(); ctx.arc(b[0], b[1], 7, 0, TAU); ctx.fillStyle = P.c2; ctx.fill();
      ctx.globalAlpha = 1;
      Q.forEach((q, i) => text(ctx, "P" + "₀₁₂₃"[i], q[0] + (i === 3 ? -10 : 10), q[1] + (i === 0 || i === 3 ? -10 : 20), P.c1, { size: 13, weight: 700, align: i === 3 ? "right" : "left" }));
      text(ctx, "B(t) = (1−t)³P₀ + 3t(1−t)²P₁ + 3t²(1−t)P₂ + t³P₃", 14, 24, P.ink, { size: w < 560 ? 12 : 15, weight: 700, font: serif });
      text(ctx, `t = ${u.toFixed(2)}`, w - 14, 24, P.c3, { size: 13, weight: 700, align: "right" });
    },
  };

  /* ---------- Gamma: đồ thị Γ(x) với các cực, một điểm chạy qua các giai thừa ---------- */
  const LP = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  const gam = x => { if (x < 0.5) { const s = Math.sin(PI * x); return Math.abs(s) < 1e-12 ? Infinity : PI / (s * gam(1 - x)); }
    x -= 1; let a = LP[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += LP[i] / (x + i); return Math.sqrt(2 * PI) * t ** (x + 0.5) * Math.exp(-t) * a; };
  SCENES.gamma = {
    still: 2.6,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560;
      const x0 = wide ? -3.97 : -2.6, x1 = 5.0, y0 = -5.5, y1 = 7.5, L = 18, R = w - 18, T = 34, B = h - 16;
      const X = x => L + (x - x0) / (x1 - x0) * (R - L), Y = y => B - (y - y0) / (y1 - y0) * (B - T);
      ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, Y(0)); ctx.lineTo(R, Y(0)); ctx.moveTo(X(0), T); ctx.lineTo(X(0), B); ctx.stroke();
      ctx.setLineDash([4, 5]); ctx.strokeStyle = rgba(P.red, 0.45);
      for (let k = 0; k >= Math.ceil(x0); k--) { ctx.beginPath(); ctx.moveTo(X(k), T); ctx.lineTo(X(k), B); ctx.stroke(); } ctx.setLineDash([]);
      ctx.save(); ctx.beginPath(); ctx.rect(L, T, R - L, B - T); ctx.clip();
      ctx.beginPath(); let pen = false;
      for (let i = 0; i <= 1400; i++) { const x = x0 + (x1 - x0) * i / 1400, y = gam(x);
        if (!isFinite(y) || Math.abs(y) > 40) { pen = false; continue; } const px = X(x), py = Y(Math.max(-12, Math.min(14, y))); pen ? ctx.lineTo(px, py) : ctx.moveTo(px, py); pen = true; }
      ctx.lineJoin = "round"; stroke(ctx, P, P.c2, 2.6, true);
      // điểm chạy qua lại trên nhánh dương, dừng ở các giai thừa
      const per = 9, c = (t % per) / per, u = c < 0.5 ? ease(c * 2) : ease(2 - c * 2), x = 0.35 + u * 3.7, y = gam(x);
      ctx.setLineDash([3, 4]); ctx.strokeStyle = rgba(P.c3, 0.8); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(x), Y(0)); ctx.lineTo(X(x), Y(y)); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
      [[1, "0!"], [2, "1!"], [3, "2!"], [4, "3!"]].forEach(([n, s], i) => { const v = gam(n); ctx.beginPath(); ctx.arc(X(n), Y(v), 4.5, 0, TAU); ctx.fillStyle = P.c1; ctx.fill();
        text(ctx, s, X(n) + 7, Y(v) + (i === 1 ? 16 : -7), P.c1, { size: 12.5, weight: 700 }); });
      ctx.beginPath(); ctx.arc(X(x), Y(y), 6.5, 0, TAU); ctx.fillStyle = P.c3; ctx.fill();
      text(ctx, `Γ(${x.toFixed(2)}) = ${y.toFixed(3)}`, X(x) + (x > 3.2 ? -12 : 10), Y(y) + (x > 3.2 ? 4 : -10), P.c3, { size: 13, weight: 700, align: x > 3.2 ? "right" : "left" });
      { const fs = wide ? 16 : 13; ctx.font = `700 ${fs}px ${serif}`; const w1 = ctx.measureText("Γ(x) = ∫").width;
        text(ctx, "Γ(x) = ∫", 14, 22, P.ink, { size: fs, weight: 700, font: serif });
        text(ctx, "∞", 14 + w1 + 1, 14, P.ink, { size: fs * 0.62, weight: 700, font: serif }); text(ctx, "0", 14 + w1 + 1, 27, P.ink, { size: fs * 0.62, weight: 700, font: serif });
        text(ctx, "tˣ⁻¹ e⁻ᵗ dt", 14 + w1 + fs * 0.75, 22, P.ink, { size: fs, weight: 700, font: serif }); }
      if (wide) text(ctx, "Γ(n+1) = n!   ·   Γ(½) = √π", w - 14, 22, P.muted, { size: 13, align: "right" });
    },
  };

  /* ---------- Giải tích cấp phân số: Dᵅ sin trượt pha, mũi tên iᵅ quay ---------- */
  SCENES.fractional = {
    still: 2.3,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560;
      const per = 12, c = (t % per) / per, a = 2 * (c < 0.5 ? ease(c * 2) : ease(2 - c * 2));
      const R = Math.min(h * 0.3, w * 0.12), cx = w - R - (wide ? 40 : 22), cy = h * 0.56;
      const L = 16, Rr = cx - R - (wide ? 46 : 26), mid = h * 0.56, A = h * 0.3, x1 = 4 * PI;
      const X = x => L + x / x1 * (Rr - L), Y = y => mid - y * A;
      ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, mid); ctx.lineTo(Rr, mid); ctx.stroke();
      const wave = (ph, col, lw, dash) => { ctx.beginPath(); for (let i = 0; i <= 300; i++) { const x = x1 * i / 300, px = X(x), py = Y(Math.sin(x + ph)); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.setLineDash(dash || []); stroke(ctx, P, col, lw, !dash); ctx.setLineDash([]); };
      wave(0, rgba(P.c1, 0.55), 1.4, [5, 4]); wave(PI / 2, rgba(P.muted, 0.4), 1.2, [5, 4]); wave(PI, rgba(P.muted, 0.4), 1.2, [5, 4]);
      wave(a * PI / 2, P.c4, 2.8);
      // vòng iᵅ
      ctx.strokeStyle = P.grid; ctx.beginPath(); ctx.moveTo(cx - R - 10, cy); ctx.lineTo(cx + R + 10, cy); ctx.moveTo(cx, cy - R - 10); ctx.lineTo(cx, cy + R + 10); ctx.stroke();
      ctx.strokeStyle = P.line || P.grid; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
      const th = a * PI / 2;
      ctx.strokeStyle = rgba(P.c4, 0.45); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, R * 0.34, 0, -th, true); ctx.stroke();
      arrow(ctx, cx, cy, cx + R * Math.cos(th), cy - R * Math.sin(th), P.c4, 2.6);
      [["f", R + 14, 4], ["f′", 0, -R - 14], ["f″", -R - 14, 4]].forEach(([s, dx, dy]) => text(ctx, s, cx + dx, cy + dy, P.muted, { size: 12, align: "center" }));
      text(ctx, `α = ${a.toFixed(2)}`, cx, cy + R + 22, P.c4, { size: 13, weight: 700, align: "center" });
      text(ctx, "Dᵅ sin x = sin(x + απ/2)", 14, 22, P.ink, { size: wide ? 16 : 13, weight: 700, font: serif });
      if (w >= 900) text(ctx, "Iᵅf(x) = 1/Γ(α) ∫₀ˣ (x−t)ᵅ⁻¹ f(t) dt", Rr, 22, P.muted, { size: 13, align: "right" });
    },
  };

  SCENES.isomorphism = {
    still: 3.8,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, dark = document.documentElement.dataset.theme === "dark";
      const col = k => `hsl(${(18 + 60 * k) % 360}, ${dark ? 72 : 58}%, ${dark ? 64 : 47}%)`;
      const per = 1.4, n = Math.floor(t / per), pos = n + ease(Math.min(1, (t % per) / per * 2.2)), cur = ((Math.round(pos) % 6) + 6) % 6;
      const R = Math.min(h * 0.26, w * 0.11), cy = h * 0.6, xs = [w * 0.2, w * 0.5, w * 0.8];
      // đồng hồ ℤ₆
      let cx = xs[0];
      ctx.strokeStyle = P.line || P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
      for (let k = 0; k < 6; k++) { const a = -PI / 2 + k * TAU / 6, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
        ctx.fillStyle = col(k); ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.fill(); text(ctx, String(k), x, y + 4, "#fff", { size: 11, weight: 700, align: "center" }); }
      const ha = -PI / 2 + pos * TAU / 6; ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 0.62 * R * Math.cos(ha), cy + 0.62 * R * Math.sin(ha)); ctx.stroke(); ctx.lineCap = "butt";
      // lục giác quay
      cx = xs[1]; const rot = pos * TAU / 6, V = j => [cx + 0.86 * R * Math.cos(-PI / 2 - rot + j * TAU / 6), cy + 0.86 * R * Math.sin(-PI / 2 - rot + j * TAU / 6)];
      ctx.beginPath(); for (let j = 0; j <= 6; j++) { const [x, y] = V(j); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.fillStyle = rgba(P.c4, 0.08); ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 2; ctx.stroke();
      for (let k = 0; k < 6; k++) { const a = -PI / 2 - k * TAU / 6; ctx.fillStyle = col(k); ctx.beginPath(); ctx.arc(cx + (R + 6) * Math.cos(a), cy + (R + 6) * Math.sin(a), 5, 0, TAU); ctx.fill(); }
      const [vx, vy] = V(0); arrow(ctx, cx, cy, vx, vy, col(cur), 2.4);
      // căn bậc 6 của 1
      cx = xs[2]; ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - R - 10, cy); ctx.lineTo(cx + R + 10, cy); ctx.moveTo(cx, cy - R - 10); ctx.lineTo(cx, cy + R + 10); ctx.stroke();
      ctx.strokeStyle = P.line || P.grid; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
      for (let k = 0; k < 6; k++) { ctx.fillStyle = col(k); ctx.beginPath(); ctx.arc(cx + R * Math.cos(-k * TAU / 6), cy + R * Math.sin(-k * TAU / 6), 5, 0, TAU); ctx.fill(); }
      const ca = -pos * TAU / 6; arrow(ctx, cx, cy, cx + R * Math.cos(ca), cy + R * Math.sin(ca), col(cur), 2.4);
      for (let i = 0; i < 2; i++) text(ctx, "≅", (xs[i] + xs[i + 1]) / 2, cy + 10, P.c4, { size: 32, weight: 400, align: "center" });
      const caps = ["k mod 6", `quay ${60 * cur}°`, cur ? `ω${"¹²³⁴⁵"[cur - 1]}` : "1"];
      xs.forEach((x, i) => text(ctx, caps[i], x, cy + R + 24, col(cur), { size: 13, weight: 700, align: "center" }));
      text(ctx, "φ(a + b) = φ(a) · φ(b)", 14, 26, P.ink, { size: wide ? 17 : 14, weight: 700, font: serif });
      if (wide) text(ctx, "ba thế giới, một cấu trúc", 14, 48, P.muted, { size: 13 });
    },
  };

  SCENES.ode = {
    still: 5.4,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560;
      const per = 14, tt = t % per, w0 = 2.6, al = 0.22, x = tt => Math.exp(-al * tt) * Math.cos(w0 * tt);
      const cx = wide ? w * 0.12 : w * 0.14, top = h * 0.2, eq = h * 0.58, sc = h * 0.26, y = eq - x(tt) * sc;
      // lò xo
      ctx.fillStyle = P.muted; ctx.fillRect(cx - 26, top - 6, 52, 6);
      ctx.strokeStyle = P.ink; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(cx, top);
      for (let i = 1; i <= 12; i++) ctx.lineTo(cx + (i % 2 ? 12 : -12), top + (y - 20 - top) * i / 13);
      ctx.lineTo(cx, y - 20); ctx.lineTo(cx, y - 15); ctx.stroke();
      ctx.fillStyle = P.c1; ctx.fillRect(cx - 20, y - 15, 40, 30);
      // đồ thị x(t)
      const L = cx + 56, R = w - 18, X = s => L + s / per * (R - L), Y = v => eq - v * sc;
      ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, eq); ctx.lineTo(R, eq); ctx.stroke();
      ctx.setLineDash([4, 4]); ctx.strokeStyle = rgba(P.c2, 0.7); ctx.lineWidth = 1.2;
      for (const sg of [1, -1]) { ctx.beginPath(); for (let i = 0; i <= 200; i++) { const s = per * i / 200; i ? ctx.lineTo(X(s), Y(sg * Math.exp(-al * s))) : ctx.moveTo(X(s), Y(sg * Math.exp(-al * s))); } ctx.stroke(); }
      ctx.setLineDash([]);
      ctx.beginPath(); for (let i = 0; i <= 400; i++) { const s = tt * i / 400; i ? ctx.lineTo(X(s), Y(x(s))) : ctx.moveTo(X(s), Y(x(s))); }
      stroke(ctx, P, P.c1, 2.6, true);
      ctx.save(); ctx.setLineDash([2, 3]); ctx.strokeStyle = rgba(P.c1, 0.5); ctx.beginPath(); ctx.moveTo(cx + 22, y); ctx.lineTo(X(tt), y); ctx.stroke(); ctx.restore();
      ctx.fillStyle = P.c1; ctx.beginPath(); ctx.arc(X(tt), y, 5, 0, TAU); ctx.fill();
      text(ctx, "m x″ + c x′ + k x = 0", wide ? L : 14, 26, P.ink, { size: wide ? 17 : 14, weight: 700, font: serif });
      if (wide) text(ctx, "x(t) = e^(−ct/2m) cos(ω t)", L, 48, P.muted, { size: 13 });
    },
  };

  /* ---------- Phong thuỷ: hai vòng can (10) và chi (12) quay cùng nhịp ---------- */
  SCENES.fengshui = {
    still: 0.9,
    draw(ctx, w, h, t, P) {
      const CAN = "Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý".split(" "), CHI = "Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi".split(" ");
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, per = 1.3, k = Math.floor(t / per), f = ease(clamp((t % per) / 0.5, 0, 1));
      const Y = 2026 + k, n = Y - 4, p = n - 1 + f;
      const R2 = Math.min(h * 0.42, w * 0.2), R1 = R2 * 0.6, cx = wide ? w * 0.2 : w * 0.3, cy = h / 2 + 6;
      ctx.strokeStyle = P.faint; ctx.lineWidth = 1; [R1, R2].forEach(r => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); });
      const ring = (N, R, names, col, cur) => names.forEach((s, i) => { const a = (i - p) * TAU / N - PI / 2, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), on = i === cur;
        ctx.beginPath(); ctx.arc(x, y, on ? 15 : 12, 0, TAU); ctx.fillStyle = on ? col : rgba(col, 0.1); ctx.fill();
        text(ctx, s, x, y + 4, on ? "#fff" : col, { size: on ? 10.5 : 9, weight: 700, align: "center" }); });
      ring(12, R2, CHI, P.c2, ((n % 12) + 12) % 12); ring(10, R1, CAN, P.c1, ((n % 10) + 10) % 10);
      ctx.fillStyle = P.ink; ctx.beginPath(); ctx.moveTo(cx, cy - R2 - 18); ctx.lineTo(cx - 6, cy - R2 - 29); ctx.lineTo(cx + 6, cy - R2 - 29); ctx.closePath(); ctx.fill();
      const tx = wide ? w * 0.42 : w * 0.58;
      text(ctx, `${CAN[((n % 10) + 10) % 10]} ${CHI[((n % 12) + 12) % 12]}`, tx, cy - 6, P.ink, { size: wide ? 34 : 22, weight: 700, font: serif });
      text(ctx, `năm ${Y}`, tx, cy + 22, P.muted, { size: wide ? 15 : 12 });
      text(ctx, "ℤ₁₀ × ℤ₁₂ ⊃ ⟨(1, 1)⟩ ≅ ℤ₆₀", wide ? tx : 14, wide ? cy + 52 : 22, P.c4, { size: wide ? 15 : 12, weight: 700, font: serif });
      if (wide) { // Lạc thư nhỏ
        const L = [[4, 9, 2], [3, 5, 7], [8, 1, 6]], s = Math.min(h * 0.17, 34), gx = w - 3 * s - 26, gy = cy - 1.5 * s;
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { ctx.strokeStyle = P.faint; ctx.strokeRect(gx + c * s, gy + r * s, s, s);
          text(ctx, String(L[r][c]), gx + (c + 0.5) * s, gy + (r + 0.5) * s + 5, r === 1 && c === 1 ? P.c4 : P.muted, { size: 14, weight: 700, align: "center", font: serif }); }
        text(ctx, "Lạc thư", gx + 1.5 * s, gy + 3 * s + 18, P.muted, { size: 11, align: "center" });
      }
    },
  };

  /* ---------- Tam giác Reuleaux: quay trong hình vuông, ba đỉnh vạch gần kín bốn cạnh ---------- */
  const REU = (() => { const S3 = Math.sqrt(3), V = [0, 1, 2].map(k => [Math.cos(PI / 2 + TAU * k / 3) / S3, Math.sin(PI / 2 + TAU * k / 3) / S3]), P = [];
    for (let k = 0; k < 3; k++) { const c = V[k], a0 = Math.atan2(V[(k + 1) % 3][1] - c[1], V[(k + 1) % 3][0] - c[0]);
      for (let i = 0; i < 40; i++) { const t = a0 + PI / 3 * i / 40; P.push([c[0] + Math.cos(t), c[1] + Math.sin(t)]); } }
    const at = a => { const c = Math.cos(a), s = Math.sin(a), R = p => [p[0] * c - p[1] * s, p[0] * s + p[1] * c], Q = P.map(R);
      let x0 = 9, y0 = 9; Q.forEach(q => { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); });
      return { Q: Q.map(q => [q[0] - x0, q[1] - y0]), V: V.map(R).map(q => [q[0] - x0, q[1] - y0]), c: [-x0, -y0] }; };
    return { at }; })();
  SCENES.reuleaux = {
    still: 2.2,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, S = Math.min(h * 0.74, wide ? w * 0.3 : w * 0.5);
      const x0 = wide ? w * 0.08 : (w - S) / 2 - (w < 420 ? 0 : w * 0.12), y0 = (h - S) / 2 + 4, T = ([x, y]) => [x0 + x * S, y0 + (1 - y) * S];
      const a = t * 0.9, cur = REU.at(a);
      ctx.fillStyle = rgba(P.muted, 0.06); ctx.fillRect(x0, y0, S, S);
      ctx.strokeStyle = P.faint; ctx.lineWidth = 1.5; ctx.strokeRect(x0, y0, S, S);
      // vết ba đỉnh trong 1/3 vòng gần nhất
      ctx.strokeStyle = rgba(P.red, 0.75); ctx.lineWidth = 1.6;
      for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let i = 0; i <= 90; i++) { const v = REU.at(a - (TAU / 3) * (1 - i / 90)).V[k], [x, y] = T(v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
      // mũi khoan
      ctx.beginPath(); cur.Q.forEach((q, i) => { const [x, y] = T(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
      ctx.fillStyle = rgba(P.c1, 0.16); ctx.fill(); stroke(ctx, P, P.c1, 2.6, true);
      cur.V.forEach(v => { const [x, y] = T(v); ctx.fillStyle = P.red; ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill(); });
      // quỹ đạo tâm, phóng to 4 lần quanh tâm hình vuông
      const [mx, my] = T([0.5, 0.5]), Z = 4;
      ctx.beginPath(); for (let i = 0; i <= 120; i++) { const c = REU.at(TAU / 3 * i / 120).c, x = mx + (c[0] - 0.5) * S * Z, y = my - (c[1] - 0.5) * S * Z; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = rgba(P.c4, 0.55); ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = P.c4; ctx.beginPath(); ctx.arc(mx + (cur.c[0] - 0.5) * S * Z, my - (cur.c[1] - 0.5) * S * Z, 3.5, 0, TAU); ctx.fill();
      if (w >= 420) {
        const tx = x0 + S + (wide ? w * 0.07 : 20), sz = wide ? 30 : 17;
        text(ctx, "w(θ) ≡ a", tx, h / 2 - (wide ? 26 : 14), P.ink, { size: sz, weight: 700, font: serif });
        text(ctx, "chu vi = πa", tx, h / 2 + (wide ? 14 : 10), P.c1, { size: wide ? 19 : 13, weight: 700, font: serif });
        text(ctx, "khoét được 98,77% hình vuông", tx, h / 2 + (wide ? 44 : 30), P.muted, { size: wide ? 14 : 11 });
      }
    },
  };

  /* ---------- Âm nhạc: hai dây đàn 3 : 2 và đường Lissajous ---------- */
  SCENES.music = {
    still: 1.43,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, x0 = 20, L = wide ? w * 0.34 : w * 0.56, A = h * 0.13, w0 = 2.2;
      const str = (y, len, f, col, lab) => {
        ctx.strokeStyle = P.faint || "#d8d2c4"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + len, y); ctx.stroke();
        ctx.beginPath(); for (let i = 0; i <= 80; i++) { const u = i / 80, yy = y - A * Math.sin(Math.PI * u) * Math.cos(w0 * f * t) - A * 0.28 * Math.sin(2 * Math.PI * u) * Math.cos(2 * w0 * f * t + 1);
          i ? ctx.lineTo(x0 + len * u, yy) : ctx.moveTo(x0 + len * u, yy); } ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
        for (const x of [x0, x0 + len]) { ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fillStyle = P.ink; ctx.fill(); }
        text(ctx, lab, x0 + len + 10, y + 5, col, { size: 14, weight: 700, font: serif }); };
      str(h * 0.32, L, 2, P.c1, "L"); str(h * 0.7, L * 2 / 3, 3, P.c2, "⅔ L");
      // đường Lissajous của hai dao động 2 : 3
      const cx = wide ? w * 0.53 : w * 0.84, cy = h / 2, R = Math.min(h * 0.36, wide ? w * 0.09 : w * 0.12), ph = t * 0.35;
      ctx.beginPath(); for (let i = 0; i <= 240; i++) { const s = i / 240 * Math.PI * 2; const x = cx + R * Math.sin(2 * s), y = cy - R * Math.sin(3 * s + ph); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = P.c4; ctx.lineWidth = 1.8; ctx.stroke();
      if (wide) {
        const x1 = w * 0.66;
        text(ctx, "Nghe được những con số", x1, h * 0.36, P.ink, { size: 26, weight: 700, font: serif });
        text(ctx, "3 : 2   ·   (3/2)¹² ≈ 2⁷", x1, h * 0.36 + 38, P.c2, { size: 20, weight: 700, font: serif });
        text(ctx, "Pythagoras, Fourier, Euclid", x1, h * 0.36 + 70, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Epsilon-Delta: hộp ε–δ co lại quanh (a, L) ---------- */
  SCENES["epsilon-delta"] = {
    still: 1.6,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, l = 16, r = wide ? w * 0.6 : w - 16, tp = 14, b = h - 14;
      const f = x => 0.18 * x * x * x - 0.9 * x + 0.5 * Math.sin(1.7 * x) + 1.2, a = 1.1, L = f(a);
      const e = 0.12 + 0.7 * (0.5 + 0.5 * Math.cos(t * 0.9)), sl = Math.abs(0.54 * a * a - 0.9 + 0.85 * Math.cos(1.7 * a)) + 0.2;
      let d = e / sl; for (let k = 0; k < 40; k++) { let ok = true; for (let i = 1; i <= 30; i++) { const x = d * i / 30; if (Math.abs(f(a + x) - L) >= e || Math.abs(f(a - x) - L) >= e) { ok = false; break; } } if (ok) break; d *= 0.9; }
      const x0 = a - 2.6, x1 = a + 2.6, y0 = L - 1.9, y1 = L + 1.9, X = x => l + (x - x0) / (x1 - x0) * (r - l), Y = y => b - (y - y0) / (y1 - y0) * (b - tp);
      ctx.fillStyle = "rgba(224,120,43,0.15)"; ctx.fillRect(l, Y(L + e), r - l, Y(L - e) - Y(L + e));
      ctx.fillStyle = "rgba(42,120,214,0.15)"; ctx.fillRect(X(a - d), tp, X(a + d) - X(a - d), b - tp);
      ctx.setLineDash([6, 4]); ctx.strokeStyle = P.c2; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(l, Y(L + e)); ctx.lineTo(r, Y(L + e)); ctx.moveTo(l, Y(L - e)); ctx.lineTo(r, Y(L - e)); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = P.c1; ctx.beginPath(); ctx.moveTo(X(a - d), tp); ctx.lineTo(X(a - d), b); ctx.moveTo(X(a + d), tp); ctx.lineTo(X(a + d), b); ctx.stroke();
      ctx.strokeStyle = P.ink; ctx.lineWidth = 1.8; ctx.strokeRect(X(a - d), Y(L + e), X(a + d) - X(a - d), Y(L - e) - Y(L + e));
      ctx.beginPath(); for (let i = 0; i <= 200; i++) { const x = x0 + (x1 - x0) * i / 200, y = Y(f(x)); i ? ctx.lineTo(X(x), y) : ctx.moveTo(X(x), y); }
      ctx.strokeStyle = P.muted; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); for (let i = 0; i <= 60; i++) { const x = a - d + 2 * d * i / 60, y = Y(f(x)); i ? ctx.lineTo(X(x), y) : ctx.moveTo(X(x), y); }
      ctx.strokeStyle = P.c3; ctx.lineWidth = 3.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(X(a), Y(L), 4.5, 0, Math.PI * 2); ctx.fillStyle = P.ink; ctx.fill();
      text(ctx, "ε", r - 6, Y(L + e) - 6, P.c2, { size: 16, weight: 700, align: "right", font: serif });
      text(ctx, "δ", X(a + d) + 5, b - 6, P.c1, { size: 16, weight: 700, font: serif });
      if (wide) {
        const x2 = w * 0.65;
        text(ctx, "∀ε > 0  ∃δ > 0", x2, h * 0.38, P.ink, { size: 28, weight: 700, font: serif });
        text(ctx, "0 < |x − a| < δ  ⇒  |f(x) − L| < ε", x2, h * 0.38 + 38, P.c2, { size: 17, weight: 700, font: serif });
        text(ctx, "Cauchy, Weierstrass, 1821–1861", x2, h * 0.38 + 68, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Đặc số Euler: khối hai mươi mặt xoay ---------- */
  const ICO = (() => { const f = (1 + Math.sqrt(5)) / 2;
    const pts = []; for (const s1 of [1, -1]) for (const s2 of [1, -1]) { pts.push([0, s1, s2 * f], [s1, s2 * f, 0], [s2 * f, 0, s1]); }
    const r = Math.hypot(1, f), V = pts.map(p => p.map(x => x / r)), E = [], F = [];
    const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), L = 2 / r;
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (Math.abs(d(V[i], V[j]) - L) < 1e-6) E.push([i, j]);
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++)
      if ([[i, j], [j, k], [i, k]].every(([a, b]) => Math.abs(d(V[a], V[b]) - L) < 1e-6)) F.push([i, j, k]);
    return { V, E, F }; })();
  SCENES["euler-characteristic"] = {
    still: 2.2,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, cx = wide ? w * 0.3 : w / 2, cy = h / 2, R = Math.min(h * 0.4, (wide ? w * 0.25 : w * 0.4));
      const ya = t * 0.45 + 0.4, pa = -0.35 + 0.15 * Math.sin(t * 0.3), cyw = Math.cos(ya), syw = Math.sin(ya), cp = Math.cos(pa), sp = Math.sin(pa);
      const Q = ICO.V.map(p => { const x = p[0] * cyw + p[2] * syw, z1 = -p[0] * syw + p[2] * cyw, y = p[1] * cp - z1 * sp, z = p[1] * sp + z1 * cp, k = 5 / (5 - z); return [cx + x * k * R, cy - y * k * R, z]; });
      ctx.setLineDash([3, 4]); ctx.strokeStyle = rgba(P.c2, 0.35); ctx.lineWidth = 1.2; ctx.beginPath(); ICO.E.forEach(([a, b]) => { ctx.moveTo(Q[a][0], Q[a][1]); ctx.lineTo(Q[b][0], Q[b][1]); }); ctx.stroke(); ctx.setLineDash([]);
      const faces = ICO.F.map(f => { const [a, b, c] = f.map(i => Q[i]); return { f, z: (a[2] + b[2] + c[2]) / 3 }; })
        .filter(o => o.z > 0.795 * 0.795 / 5).sort((u, v) => u.z - v.z); // mặt quay về phía mắt (mắt ở khoảng cách 5)
      faces.forEach(({ f, z }) => { ctx.beginPath(); f.forEach((i, k) => k ? ctx.lineTo(Q[i][0], Q[i][1]) : ctx.moveTo(Q[i][0], Q[i][1])); ctx.closePath();
        ctx.fillStyle = rgba(P.c3, 0.10 + 0.25 * Math.max(0, z)); ctx.fill(); ctx.strokeStyle = P.c2; ctx.lineWidth = 2.2; ctx.lineJoin = "round"; ctx.stroke(); });
      const vis = new Set(faces.flatMap(o => o.f)); Q.forEach((q, i) => { if (vis.has(i)) { ctx.beginPath(); ctx.arc(q[0], q[1], 4.2, 0, TAU); ctx.fillStyle = P.c1; ctx.fill(); } });
      if (wide) {
        const x1 = w * 0.6;
        text(ctx, "V − E + F = 2", x1, h * 0.36, P.ink, { size: 30, weight: 700, font: serif });
        text(ctx, "12 − 30 + 20 = 2   ·   χ = 2 − 2g", x1, h * 0.36 + 38, P.c4, { size: 19, weight: 700, font: serif });
        text(ctx, "Descartes, Euler, Gauss, Poincaré", x1, h * 0.36 + 70, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Xác suất: bảng Galton ---------- */
  const hash01 = (i, j) => { const x = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return x - Math.floor(x); };
  SCENES.probability = {
    still: 34,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, R = 10, T = t % 48, GAP = 0.09, FALL = R + 1, SPD = 6;
      const cx = wide ? w * 0.32 : w / 2, dx = Math.min(wide ? w * 0.034 : w / (R + 3), 30), y0 = 16, dy = Math.min(dx * 0.8, h * 0.042), yB = h - 14, Hb = h - (y0 + R * dy) - 24;
      for (let j = 0; j < R; j++) for (let i = 0; i <= j; i++) { ctx.beginPath(); ctx.arc(cx + (i - j / 2) * dx, y0 + j * dy, 2.2, 0, Math.PI * 2); ctx.fillStyle = P.muted; ctx.fill(); }
      const nb = Math.floor(T / GAP), cnt = new Array(R + 1).fill(0), fly = [];
      for (let b = 0; b <= nb; b++) { const u = (T - b * GAP) * SPD; let r = 0; const bits = []; for (let j = 0; j < R; j++) { const v = hash01(b, j) < 0.5 ? 1 : 0; bits.push(v); r += v; }
        if (u >= FALL) cnt[r]++; else if (u >= 0) fly.push([u, bits]); }
      const N = cnt.reduce((a, c) => a + c, 0), sd = Math.sqrt(R / 4), sc = Hb / Math.max(1, ...cnt, N * 0.4 / sd);
      for (let k = 0; k <= R; k++) { const x = cx + (k - R / 2) * dx, hh = cnt[k] * sc; ctx.fillStyle = P.c1; ctx.globalAlpha = 0.5; ctx.fillRect(x - dx * 0.42, yB - hh, dx * 0.84, hh); ctx.globalAlpha = 1; }
      ctx.strokeStyle = P.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx - (R / 2 + 0.6) * dx, yB); ctx.lineTo(cx + (R / 2 + 0.6) * dx, yB); ctx.stroke();
      if (N > 30) { ctx.beginPath(); for (let i = 0; i <= 120; i++) { const k = -0.5 + (R + 1) * i / 120, y = yB - N * Math.exp(-(((k - R / 2) / sd) ** 2) / 2) / (sd * Math.sqrt(2 * Math.PI)) * sc;
          i ? ctx.lineTo(cx + (k - R / 2) * dx, y) : ctx.moveTo(cx + (k - R / 2) * dx, y); } ctx.strokeStyle = P.c2; ctx.lineWidth = 2.2; ctx.stroke(); }
      for (const [u, bits] of fly) { const j = Math.min(R, Math.floor(u)), f = u - j; let r = 0; for (let i = 0; i < Math.min(j, R); i++) r += bits[i]; let x, y;
        if (j < R) { x = cx + (r + bits[j] * f - (j + f) / 2) * dx; y = y0 + (j + f) * dy - dy * 0.55 - Math.sin(Math.PI * f) * dy * 0.35; }
        else { x = cx + (r - R / 2) * dx; const ys = y0 + R * dy - dy * 0.55; y = ys + f * (yB - cnt[r] * sc - ys); }
        ctx.beginPath(); ctx.arc(x, y, 2.8, 0, Math.PI * 2); ctx.fillStyle = P.red; ctx.fill(); }
      if (wide) {
        const x1 = w * 0.6;
        text(ctx, "Trật tự từ ngẫu nhiên", x1, h * 0.36, P.ink, { size: 28, weight: 700, font: serif });
        text(ctx, "√n (X̄ₙ − μ) / σ  →  𝒩(0, 1)", x1, h * 0.36 + 38, P.c2, { size: 20, weight: 700, font: serif });
        text(ctx, `${N} viên bi · không viên nào biết mình rơi đâu`, x1, h * 0.36 + 70, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Thống kê: một trăm khoảng tin cậy ---------- */
  SCENES.statistics = {
    still: 21,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, RATE = 4, L = 14, Rt = wide ? w * 0.56 : w - 14, step = 9;
      const K = Math.floor((Rt - L) / step), cy = h / 2, s = h * 0.105, nb = Math.floor(t * RATE);
      ctx.strokeStyle = P.c1; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(L - 6, cy); ctx.lineTo(Rt + 6, cy); ctx.stroke();
      let miss = 0, tot = 0;
      for (let b = Math.max(0, nb - K + 1), q = 0; b <= nb; b++, q++) {
        const u1 = Math.max(1e-6, hash01(b, 1)), u2 = hash01(b, 2), z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2), m = cy + z * s, e = 1.96 * s, bad = Math.abs(m - cy) > e;
        const x = Rt - (nb - b) * step - (t * RATE % 1) * 0; tot++; if (bad) miss++;
        ctx.strokeStyle = bad ? P.red : P.c4; ctx.globalAlpha = bad ? 1 : 0.6; ctx.lineWidth = bad ? 3 : 2.2;
        ctx.beginPath(); ctx.moveTo(x, m - e); ctx.lineTo(x, m + e); ctx.stroke(); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(x, m, 2.4, 0, Math.PI * 2); ctx.fillStyle = bad ? P.red : P.c3; ctx.fill(); }
      text(ctx, "μ", L - 2, cy - 8, P.c1, { size: 15, weight: 700, font: serif });
      if (wide) {
        const x1 = w * 0.62;
        text(ctx, "Đoán cái chung từ cái riêng", x1, h * 0.36, P.ink, { size: 26, weight: 700, font: serif });
        text(ctx, "x̄ ± 1,96 σ/√n", x1, h * 0.36 + 38, P.c2, { size: 22, weight: 700, font: serif });
        text(ctx, `${tot - miss}/${tot} khoảng chứa μ`, x1, h * 0.36 + 70, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- MCMC: xích Metropolis đi dạo trên phân phối hình quả chuối ---------- */
  SCENES.mcmc = {
    still: 16,
    init() {
      // xích dựng sẵn một lần, cố định theo hạt giống: vẽ lại ra đúng một đường đi
      let s = 11; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
      const gs = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(TAU * rnd());
      const A = 1.35, B = 0.42, C = 1.1, lp = (x, y) => { const u = x / A, v = y - B * x * x + C; return -(u * u + v * v) / 2; };
      let x = -2.4, y = 1.2, acc = 0; const ch = [[x, y, 1, x, y]];
      for (let i = 0; i < 640; i++) {
        const nx = x + 0.75 * gs(), ny = y + 0.75 * gs(), ok = Math.log(rnd()) < lp(nx, ny) - lp(x, y);
        if (ok) { x = nx; y = ny; acc++; } ch.push([x, y, ok ? 1 : 0, nx, ny, acc]);
      }
      return { ch, A, B, C };
    },
    draw(ctx, w, h, t, P, st) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, RATE = 32, N = st.ch.length - 1;
      const n = Math.min(N, Math.floor((t % (N / RATE + 4)) * RATE));
      const cx = wide ? w * 0.29 : w / 2, sc = Math.min(wide ? w * 0.05 : w * 0.1, h * 0.1), cy = h / 2 + sc * 0.9;
      const X = x => cx + x * sc, Y = y => cy - y * sc;
      // đường đồng mức của π: ảnh của các vòng tròn qua phép uốn y = v + B x² − C
      [1, 2, 3].forEach(r => {
        ctx.beginPath();
        for (let k = 0; k <= 96; k++) { const th = k / 96 * TAU, xx = st.A * r * Math.cos(th), yy = r * Math.sin(th) + st.B * xx * xx - st.C; k ? ctx.lineTo(X(xx), Y(yy)) : ctx.moveTo(X(xx), Y(yy)); }
        ctx.strokeStyle = rgba(P.c1, 0.55 - r * 0.13); ctx.lineWidth = 1.3; ctx.stroke();
      });
      // các nơi xích đã ghé
      ctx.fillStyle = rgba(P.c3, 0.5);
      for (let i = 0; i <= n; i++) { const p = st.ch[i]; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 2.3, 0, TAU); ctx.fill(); }
      // đề xuất vừa bị từ chối
      const cur = st.ch[n];
      if (n > 0 && !cur[2]) {
        ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(cur[0]), Y(cur[1])); ctx.lineTo(X(cur[3]), Y(cur[4])); ctx.strokeStyle = rgba(P.red, 0.7); ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
        const qx = X(cur[3]), qy = Y(cur[4]); ctx.beginPath(); ctx.moveTo(qx - 4, qy - 4); ctx.lineTo(qx + 4, qy + 4); ctx.moveTo(qx + 4, qy - 4); ctx.lineTo(qx - 4, qy + 4); ctx.strokeStyle = P.red; ctx.lineWidth = 2; ctx.stroke();
      }
      // vệt đi gần đây
      ctx.beginPath();
      for (let i = Math.max(0, n - 30); i <= n; i++) { const p = st.ch[i]; i > Math.max(0, n - 30) ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])); }
      ctx.lineJoin = "round"; stroke(ctx, P, P.c2, 2.2, true);
      ctx.beginPath(); ctx.arc(X(cur[0]), Y(cur[1]), 5, 0, TAU); ctx.fillStyle = P.c2; ctx.fill();
      const rate = n ? Math.round(100 * (cur[5] || 0) / n) : 0;
      if (wide) {
        const x1 = w * 0.58;
        text(ctx, "Đi dạo để lấy mẫu", x1, h * 0.36, P.ink, { size: 26, weight: 700, font: serif });
        text(ctx, "α = min(1, π(x′)/π(x))", x1, h * 0.36 + 38, P.c2, { size: 20, weight: 700, font: serif });
        text(ctx, `${n} bước · nhận ${rate}% đề xuất`, x1, h * 0.36 + 70, P.muted, { size: 14, weight: 600 });
      } else text(ctx, `${n} bước · nhận ${rate}%`, 14, 22, P.muted, { size: 12.5 });
    },
  };

  /* ---------- Độ giật: bốn đồ thị x, v, a, j của một lần khởi hành theo biên dạng chữ S ---------- */
  SCENES.jerk = {
    still: 2.6,
    init() {
      const TT = 6, N = 600, J = t => (t >= 0.75 && t < 1.25) ? 2 : (t >= 2.75 && t < 3.25) ? -4 : (t >= 4.75 && t < 5.25) ? 2 : 0;
      const R = [[], [], [], []]; let a = 0, v = 0, x = 0; const dt = TT / N;
      for (let i = 0; i <= N; i++) { const t = i * dt; R[0].push(x); R[1].push(v); R[2].push(a); R[3].push(J(t)); const j = J(t + dt / 2); a += j * dt; v += a * dt; x += v * dt; }
      return { R, N, TT, mx: R.map(r => Math.max(...r.map(Math.abs))) };
    },
    draw(ctx, w, h, t, P, st) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, cols = [P.c1, P.c3, P.c2, P.red], names = ["x", "v", "a", "j"];
      const L = 38, Rt = wide ? w * 0.55 : w - 14, top = 14, rh = (h - top - 10) / 4, tc = (t % (st.TT + 1.5)), ic = Math.min(st.N, Math.round(Math.min(tc, st.TT) / st.TT * st.N));
      const X = i => L + i / st.N * (Rt - L);
      st.R.forEach((r, k) => {
        const mid = top + k * rh + rh / 2, half = rh * 0.36, Y = val => k === 0 ? top + k * rh + rh - 6 - val / st.mx[k] * (rh - 12) : mid - val / st.mx[k] * half;
        ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, k === 0 ? Y(0) : mid); ctx.lineTo(Rt, k === 0 ? Y(0) : mid); ctx.stroke();
        ctx.strokeStyle = rgba(cols[k], 0.28); ctx.lineWidth = 2; ctx.beginPath(); r.forEach((val, i) => i ? ctx.lineTo(X(i), Y(val)) : ctx.moveTo(X(i), Y(val))); ctx.stroke();
        ctx.beginPath(); for (let i = 0; i <= ic; i++) i ? ctx.lineTo(X(i), Y(r[i])) : ctx.moveTo(X(i), Y(r[i])); ctx.lineJoin = "round"; stroke(ctx, P, cols[k], 2.6, true);
        ctx.beginPath(); ctx.arc(X(ic), Y(r[ic]), 4.5, 0, TAU); ctx.fillStyle = cols[k]; ctx.fill();
        text(ctx, names[k], 12, mid + 7, cols[k], { size: 20, weight: 700, font: serif });
      });
      if (wide) {
        const x1 = w * 0.61;
        text(ctx, "Sau gia tốc là gì?", x1, h * 0.36, P.ink, { size: 26, weight: 700, font: serif });
        text(ctx, "j = da/dt = d³x/dt³", x1, h * 0.36 + 38, P.red, { size: 21, weight: 700, font: serif });
        text(ctx, "độ giật · đơn vị m/s³", x1, h * 0.36 + 70, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Khi trực giác đánh lừa: Monty Hall, ba cửa và hai thanh tỉ lệ thắng ---------- */
  SCENES.counterintuitive = {
    still: 5.2,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, c = t % 9;
      const areaW = wide ? w * 0.52 : w - 24, x0 = wide ? w * 0.04 : 12, gap = areaW * 0.05, dw = Math.min((areaW - 2 * gap) / 3, h * 0.42), dh = Math.min(dw * 1.45, h * 0.52);
      const dx0 = x0 + (areaW - (3 * dw + 2 * gap)) / 2, dy = h * 0.1;
      const pick = c < 4 ? 0 : 1, goatOpen = c >= 2.3, reveal = c >= 5.6;
      for (let i = 0; i < 3; i++) {
        const x = dx0 + i * (dw + gap), open = (i === 2 && goatOpen) || reveal;
        ctx.beginPath(); ctx.roundRect(x, dy, dw, dh, 8); ctx.fillStyle = open ? P.faint : rgba(P.c1, 0.16); ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 1.5; ctx.stroke();
        if (open) text(ctx, i === 1 ? "🚗" : "🐐", x + dw / 2, dy + dh / 2 + dw * 0.14, P.ink, { size: dw * 0.42, align: "center" });
        else text(ctx, String(i + 1), x + dw / 2, dy + dh / 2 + 8, P.c1, { size: Math.min(24, dw * 0.3), weight: 700, align: "center", font: serif });
        if (c >= 1 && i === pick) { ctx.beginPath(); ctx.roundRect(x - 4, dy - 4, dw + 8, dh + 8, 10); ctx.strokeStyle = P.c2; ctx.lineWidth = 3.5; ctx.stroke(); }
      }
      if (c >= 4 && c < 5.6) { const xa = dx0 + dw * 0.5, xb = dx0 + dw + gap + dw * 0.5, yy = dy + dh + 12; ctx.strokeStyle = P.c4; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xa, yy); ctx.quadraticCurveTo((xa + xb) / 2, yy + 14, xb, yy); ctx.stroke(); }
      const by = dy + dh + 34, bw = areaW, f = Math.min(1, Math.max(0, (c - 0.5) / 6));
      [["giữ", 1 / 3, P.c2], ["đổi", 2 / 3, P.c4]].forEach(([nm, v, col], k) => {
        const y = by + k * 26; ctx.fillStyle = P.faint; ctx.fillRect(x0 + 40, y, bw - 40, 12); ctx.fillStyle = col; ctx.fillRect(x0 + 40, y, (bw - 40) * v * f, 12);
        text(ctx, nm, x0, y + 11, col, { size: 14, weight: 700 }); if (f > 0.95) text(ctx, k ? "2/3" : "1/3", x0 + 44 + (bw - 40) * v, y + 11, col, { size: 13, weight: 700 });
      });
      if (wide) {
        const x1 = w * 0.62;
        text(ctx, "Khi trực giác đánh lừa", x1, h * 0.36, P.ink, { size: 26, weight: 700, font: serif });
        text(ctx, "đổi cửa thắng 2 ván trong 3", x1, h * 0.36 + 38, P.c4, { size: 20, weight: 700, font: serif });
        text(ctx, "chín bài toán, chín mô phỏng", x1, h * 0.36 + 70, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Số phức: điểm e^{iθ} chạy trên đường tròn, hình chiếu kéo thành sóng sin ---------- */
  SCENES["complex-numbers"] = {
    still: 1.1,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, th = t * 0.9;
      const R = Math.min(h * 0.32, wide ? w * 0.1 : w * 0.18), cx = (wide ? w * 0.06 : w * 0.08) + R + 14, cy = h / 2, x1 = wide ? w * 0.56 : w - 12;
      ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - R - 10, cy); ctx.lineTo(x1, cy); ctx.moveTo(cx, cy - R - 10); ctx.lineTo(cx, cy + R + 10); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); stroke(ctx, P, P.muted, 1.4);
      [[1, 0, "1"], [0, 1, "i"], [-1, 0, "−1"], [0, -1, "−i"]].forEach(([a, b, s], k) => {
        ctx.globalAlpha = 0.35; arrow(ctx, cx, cy, cx + a * R, cy - b * R, P.c4, 1.5); ctx.globalAlpha = 1;
        text(ctx, s, cx + a * (R + 14), cy - b * (R + 14) + 5, P.c4, { size: 13, weight: 700, align: "center", font: serif });
      });
      const px = cx + R * Math.cos(th), py = cy - R * Math.sin(th), x0 = cx + R + 24, L = x1 - x0;
      ctx.beginPath(); for (let i = 0; i <= 200; i++) { const u = i / 200, a = th - u * 2.2 * PI, y = cy - R * Math.sin(a); i ? ctx.lineTo(x0 + u * L, y) : ctx.moveTo(x0, y); }
      ctx.lineJoin = "round"; stroke(ctx, P, P.c2, 2.4, true);
      ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x0, py); stroke(ctx, P, rgba(P.c2, 0.6), 1.2); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, cy); stroke(ctx, P, rgba(P.c1, 0.7), 1.6);
      arrow(ctx, cx, cy, px, py, P.c1, 2.4);
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.28, 0, -((th % TAU + TAU) % TAU), true); stroke(ctx, P, P.c3, 1.6);
      ctx.beginPath(); ctx.arc(px, py, 5, 0, TAU); ctx.fillStyle = P.c1; ctx.fill(); ctx.beginPath(); ctx.arc(x0, py, 4, 0, TAU); ctx.fillStyle = P.c2; ctx.fill();
      text(ctx, "eⁱᶿ", px + 9, py - 8, P.c1, { size: 16, weight: 700, font: serif });
      if (wide) {
        const xt = w * 0.62;
        text(ctx, "Nhân với i là quay một góc vuông", xt, h * 0.36, P.ink, { size: 22, weight: 700, font: serif });
        text(ctx, "eⁱᶿ = cos θ + i sin θ", xt, h * 0.36 + 38, P.c1, { size: 21, weight: 700, font: serif });
        text(ctx, "i² = −1: quay hai lần là đổi hướng", xt, h * 0.36 + 70, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Ba đường conic: một tiêu điểm, tâm sai e chạy từ elip qua parabol sang hyperbol ---------- */
  SCENES.conics = {
    still: 2.4,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560;
      const c = (t % 12) / 12, e = 0.8 * (1 - Math.cos(c * TAU)), area = wide ? w * 0.56 : w, sc = Math.min(area * 0.08, h * 0.13);
      const fx = (wide ? w * 0.04 : 0) + area * 0.42, fy = h / 2, pp = 1.6;
      const curve = (ee, col, lw, glow) => {
        ctx.beginPath(); let on = false;
        for (let i = 0; i <= 720; i++) { const a = -PI + i / 720 * TAU, den = 1 + ee * Math.cos(a); if (den < 0.04) { on = false; continue; }
          const r = pp / den, x = fx + sc * r * Math.cos(a), y = fy - sc * r * Math.sin(a);
          if (x < -40 || x > area + 40 || y < -40 || y > h + 40) { on = false; continue; } on ? ctx.lineTo(x, y) : ctx.moveTo(x, y); on = true; }
        stroke(ctx, P, col, lw, glow);
      };
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, area, h); ctx.clip();
      [[0.5, P.c1], [1, P.c3], [1.5, P.c4]].forEach(([ee, col]) => { ctx.globalAlpha = 0.22; curve(ee, col, 1.6); ctx.globalAlpha = 1; });
      const col = e < 0.97 ? P.c1 : e < 1.03 ? P.c3 : P.c4; curve(e, col, 2.8, true);
      if (e > 0.05) { const dx = fx + sc * pp / e; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(dx, 8); ctx.lineTo(dx, h - 8); stroke(ctx, P, P.muted, 1.2); ctx.setLineDash([]); }
      ctx.restore();
      ctx.beginPath(); ctx.arc(fx, fy, 5, 0, TAU); ctx.fillStyle = P.c2; ctx.fill(); text(ctx, "F", fx - 6, fy + 20, P.c2, { size: 14, weight: 700, font: serif });
      const nm = e < 0.03 ? "đường tròn" : e < 0.97 ? "elip" : e < 1.03 ? "parabol" : "hyperbol";
      text(ctx, "e = " + e.toFixed(2).replace(".", ",") + " · " + nm, 12, h - 12, col, { size: 15, weight: 700, font: serif });
      if (wide) {
        const xt = w * 0.62;
        text(ctx, "Ba đường conic", xt, h * 0.36, P.ink, { size: 26, weight: 700, font: serif });
        text(ctx, "r = p / (1 + e cos θ)", xt, h * 0.36 + 38, col, { size: 21, weight: 700, font: serif });
        text(ctx, "e < 1 elip · e = 1 parabol · e > 1 hyperbol", xt, h * 0.36 + 70, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Số đặc trưng: thanh cân mang một phân phối lệch phải, điểm tựa chạy theo kỳ vọng ---------- */
  SCENES.moments = {
    still: 2.5,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, K = 14;
      const L = wide ? w * 0.05 : 16, Rr = wide ? w * 0.56 : w - 16, base = h * 0.62, s = 0.5 + 0.5 * Math.sin(t * 0.7), far = Math.max(0, Math.sin(t * 0.35)) ** 6;
      const ms = []; for (let k = 0; k < K; k++) { const x = (k + 0.5) / K; ms.push(Math.exp(-((x - 0.2) ** 2) / 0.012) + (0.25 + 0.35 * s) * Math.exp(-x / 0.35) * x * 3); }
      ms[K - 1] += 0.9 * far;
      const tot = ms.reduce((a, b) => a + b, 0), mean = ms.reduce((a, m, k) => a + m * (k + 0.5) / K, 0) / tot;
      let acc = 0, med = 0; for (let k = 0; k < K; k++) { if (acc + ms[k] >= tot / 2) { med = (k + (tot / 2 - acc) / ms[k]) / K; break; } acc += ms[k]; }
      const X = u => L + u * (Rr - L), mx = Math.max(...ms), bw = (Rr - L) / K;
      ctx.fillStyle = P.ink; ctx.fillRect(L, base, Rr - L, 4);
      ms.forEach((m, k) => { const hh = m / mx * h * 0.42; ctx.fillStyle = rgba(P.c1, 0.55); ctx.fillRect(X(k / K) + 2, base - hh, bw - 4, hh); });
      const xm = X(mean), xd = X(med);
      ctx.beginPath(); ctx.moveTo(xm, base + 4); ctx.lineTo(xm - 16, base + 34); ctx.lineTo(xm + 16, base + 34); ctx.closePath(); ctx.fillStyle = P.c2; ctx.fill();
      ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(xd, base - h * 0.48); ctx.lineTo(xd, base); stroke(ctx, P, P.c3, 2); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(xm, base - h * 0.48); ctx.lineTo(xm, base); stroke(ctx, P, P.c2, 2.4, true);
      text(ctx, "E[X]", xm + 6, base + 30, P.c2, { size: 14, weight: 700, font: serif });
      text(ctx, "trung vị", xd - 6, base - h * 0.48 - 4, P.c3, { size: 13, weight: 700, align: "right" });
      if (wide) {
        const xt = w * 0.62;
        text(ctx, "Một phân phối, vài con số", xt, h * 0.36, P.ink, { size: 24, weight: 700, font: serif });
        text(ctx, "Σ pᵢ (xᵢ − μ) = 0", xt, h * 0.36 + 38, P.c2, { size: 21, weight: 700, font: serif });
        text(ctx, "kỳ vọng là trọng tâm · phương sai là mômen quán tính", xt, h * 0.36 + 70, P.muted, { size: 13, weight: 600 });
      }
    },
  };

  /* ---------- RSA: bánh xe đồng dư mod 55, m → mᵉ → m ---------- */
  SCENES.rsa = {
    still: 10.9,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, n = 55, e = 3, d = 27;
      const pw = (b, x) => { let r = 1; for (let i = 0; i < x; i++) r = r * b % n; return r; };
      const R = Math.min(h * 0.38, wide ? w * 0.2 : w * 0.38), cx = wide ? w * 0.28 : w / 2, cy = h / 2;
      const step = Math.floor(t / 3), ph = (t % 3) / 3, ML = [2, 7, 13, 19, 24, 31, 38, 42, 47, 53], m = ML[step % ML.length], c = pw(m, e);
      const pos = k => { const a = -PI / 2 + k / n * TAU; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
      for (let k = 0; k < n; k++) { const [x, y] = pos(k); ctx.beginPath(); ctx.arc(x, y, k % 5 ? 2 : 3, 0, TAU); ctx.fillStyle = k % 5 ? P.faint : P.muted; ctx.fill(); }
      [0, 10, 20, 30, 40, 50].forEach(k => { const a = -PI / 2 + k / n * TAU; text(ctx, String(k), cx + (R + 16) * Math.cos(a), cy + (R + 16) * Math.sin(a) + 4, P.muted, { size: 11, align: "center" }); });
      const chord = (a, b, col, f) => { const [x0, y0] = pos(a), [x1, y1] = pos(b), qx = (x0 + x1) / 2 * 0.6 + cx * 0.4, qy = (y0 + y1) / 2 * 0.6 + cy * 0.4;
        ctx.beginPath(); for (let i = 0; i <= 30 * f; i++) { const u = i / 30, x = (1 - u) ** 2 * x0 + 2 * u * (1 - u) * qx + u * u * x1, y = (1 - u) ** 2 * y0 + 2 * u * (1 - u) * qy + u * u * y1; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        stroke(ctx, P, col, 2.4, true); };
      chord(m, c, P.c1, ease(ph * 2.2)); if (ph > 0.5) chord(c, m, P.red, ease((ph - 0.5) * 2.2));
      const [xm, ym] = pos(m), [xc, yc] = pos(c);
      ctx.beginPath(); ctx.arc(xm, ym, 6, 0, TAU); ctx.fillStyle = P.c1; ctx.fill(); ctx.beginPath(); ctx.arc(xc, yc, 6, 0, TAU); ctx.fillStyle = P.red; ctx.fill();
      text(ctx, `m = ${m}`, cx, cy - 6, P.c1, { size: 15, weight: 700, align: "center", font: serif });
      text(ctx, `c = m³ mod 55 = ${c}`, cx, cy + 16, P.red, { size: 13, weight: 700, align: "center", font: serif });
      if (wide) {
        const xt = w * 0.62;
        text(ctx, "Nhân thì dễ, tách ra thì khó", xt, h * 0.36, P.ink, { size: 24, weight: 700, font: serif });
        text(ctx, "c = mᵉ mod n,  m = cᵈ mod n", xt, h * 0.36 + 38, P.c1, { size: 20, weight: 700, font: serif });
        text(ctx, "55 = 5 × 11 · e = 3 · d = 27", xt, h * 0.36 + 70, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Độ phức tạp: bảy đường tăng trưởng, 2ⁿ và n! vọt khỏi khung ---------- */
  SCENES.complexity = {
    still: 3.5,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, NM = 24, YM = 120;
      const L = wide ? w * 0.06 : 34, Rr = wide ? w * 0.56 : w - 50, T = 14, B = h - 26, X = n => L + (n - 1) / (NM - 1) * (Rr - L), Y = v => B - Math.min(v, YM * 1.3) / YM * (B - T);
      const fact = n => Math.sqrt(TAU * n) * (n / Math.E) ** n * (1 + 1 / (12 * n));  // Stirling, liên tục theo n
      const F = [["1", () => 1, P.muted], ["log n", n => Math.log2(n), P.c3], ["n", n => n, P.c1], ["n log n", n => n * Math.log2(n), P.c4], ["n²", n => n * n, P.c2], ["2ⁿ", n => 2 ** n, P.red], ["n!", fact, P.ink]];
      const cur = 1 + ((t * 2.2) % (NM + 6)); const nn = Math.min(NM, cur);
      ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, B); ctx.lineTo(Rr, B); ctx.moveTo(L, T); ctx.lineTo(L, B); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.rect(L, T - 2, Rr - L + 60, B - T + 4); ctx.clip();
      F.forEach(([nm, f, col]) => { ctx.beginPath(); for (let i = 0; i <= 200; i++) { const n = 1 + (nn - 1) * i / 200, y = Y(f(n)); i ? ctx.lineTo(X(n), y) : ctx.moveTo(X(n), y); } ctx.lineJoin = "round"; stroke(ctx, P, col, 2.3, true); });
      ctx.restore();
      F.forEach(([nm, f, col]) => { const v = f(nn); if (v < YM * 1.2) text(ctx, nm, X(nn) + 6, Y(v) + 4, col, { size: 12, weight: 700, font: serif }); });
      ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(nn), T); ctx.lineTo(X(nn), B); stroke(ctx, P, rgba(P.muted, 0.6), 1); ctx.setLineDash([]);
      text(ctx, "n = " + Math.floor(nn), X(nn), B + 18, P.muted, { size: 12, weight: 700, align: "center" });
      if (wide) {
        const xt = w * 0.62;
        text(ctx, "Nhanh là nhanh thế nào?", xt, h * 0.36, P.ink, { size: 25, weight: 700, font: serif });
        text(ctx, "f(n) = O(g(n))", xt, h * 0.36 + 38, P.red, { size: 21, weight: 700, font: serif });
        text(ctx, "log n ≪ n ≪ n log n ≪ n² ≪ 2ⁿ", xt, h * 0.36 + 70, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Trường vector: lưới mũi tên của một xoáy + nguồn, hạt trôi theo dòng ---------- */
  SCENES["vector-fields"] = {
    still: 3,
    init() { const P = []; for (let i = 0; i < 36; i++) P.push([Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 4]); return { P, last: 0 }; },
    draw(ctx, w, h, t, P, st) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560;
      const area = wide ? w * 0.56 : w, cx = area / 2, cy = h / 2, S = Math.min(area, h) * 0.46;
      const F = (x, y) => { const r2 = x * x + y * y + 0.05; return [(-y + 0.35 * x) / r2 * 0.35 + 0.25, (x + 0.35 * y) / r2 * 0.35]; };
      const toX = x => cx + x * (area / 2 - 12), toY = y => cy - y * (h / 2 - 12);
      const nx = wide ? 11 : 9, ny = 7;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const x = -1 + (i + 0.5) / nx * 2, y = -1 + (j + 0.5) / ny * 2, [u, v] = F(x, y), m = Math.hypot(u, v), L = Math.min(1, m * 1.4) * 16 + 8;
        const X = toX(x), Y = toY(y); ctx.globalAlpha = 0.55 + 0.4 * Math.min(1, m); arrow(ctx, X - u / m * L / 2, Y + v / m * L / 2, X + u / m * L / 2, Y - v / m * L / 2, P.c1, 1.8); ctx.globalAlpha = 1;
      }
      const dt = Math.min(0.05, Math.max(0, t - st.last)); st.last = t;
      st.P.forEach(p => { for (let k = 0; k < 2; k++) { const [u, v] = F(p[0], p[1]); p[0] += u * dt * 0.6; p[1] += v * dt * 0.6; } p[2] -= dt;
        if (p[2] < 0 || Math.abs(p[0]) > 1 || Math.abs(p[1]) > 1) { p[0] = Math.random() * 1.9 - 1; p[1] = Math.random() * 1.9 - 0.95; p[2] = 2 + Math.random() * 3; }
        ctx.beginPath(); ctx.arc(toX(p[0]), toY(p[1]), 2.6, 0, TAU); ctx.fillStyle = P.c2; ctx.fill(); });
      ctx.beginPath(); ctx.arc(toX(0), toY(0), 4, 0, TAU); ctx.fillStyle = P.red; ctx.fill();
      if (wide) {
        const xt = w * 0.62;
        text(ctx, "Mỗi điểm một mũi tên", xt, h * 0.36, P.ink, { size: 25, weight: 700, font: serif });
        text(ctx, "∮ F·dr = ∬ curl F dA", xt, h * 0.36 + 38, P.c1, { size: 21, weight: 700, font: serif });
        text(ctx, "div · curl · Green · Stokes · Gauss", xt, h * 0.36 + 70, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Ứng suất: phần tử vuông xoay góc θ, điểm trên vòng tròn Mohr quay góc 2θ ---------- */
  SCENES.stress = {
    still: 1.4,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560;
      const sx = 60, sy = -20, txy = 30, c = (sx + sy) / 2, R = Math.hypot((sx - sy) / 2, txy), th = 0.5 * Math.sin(t * 0.5) * 1.3 + 0.2;
      const sn = c + (sx - sy) / 2 * Math.cos(2 * th) + txy * Math.sin(2 * th), tn = -(sx - sy) / 2 * Math.sin(2 * th) + txy * Math.cos(2 * th);
      const area = wide ? w * 0.56 : w, ex = area * 0.27, ey = h / 2, a = Math.min(h * 0.17, area * 0.1);
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(-th);
      ctx.fillStyle = rgba(P.c1, 0.15); ctx.fillRect(-a, -a, 2 * a, 2 * a); ctx.strokeStyle = P.ink; ctx.lineWidth = 1.6; ctx.strokeRect(-a, -a, 2 * a, 2 * a);
      const k = a * 0.012;
      [[1, 0], [-1, 0]].forEach(([d]) => { const L = sn * k * 1.4; arrow(ctx, d * a, 0, d * (a + Math.abs(L) + 4) * 1, 0, sn >= 0 ? P.c2 : P.c1, 2.2); });
      const sy2 = 2 * c - sn; [[0, 1], [0, -1]].forEach(([, d]) => { const L = Math.abs(sy2) * k * 1.4 + 4; if (sy2 >= 0) arrow(ctx, 0, d * a, 0, d * (a + L), P.c2, 2.2); else arrow(ctx, 0, d * (a + L), 0, d * a, P.c1, 2.2); });
      const T = Math.max(-a * 0.8, Math.min(a * 0.8, tn * k * 2)); if (Math.abs(T) > 3) { arrow(ctx, a + 9, T, a + 9, -T, P.c4, 1.8); arrow(ctx, -a - 9, -T, -a - 9, T, P.c4, 1.8); arrow(ctx, -T, -a - 9, T, -a - 9, P.c4, 1.8); arrow(ctx, T, a + 9, -T, a + 9, P.c4, 1.8); }
      ctx.restore();
      text(ctx, "θ = " + Math.round(th * 180 / PI) + "°", ex, ey + a + 46, P.muted, { size: 13, weight: 700, align: "center" });
      const mx = area * 0.72, my = h / 2, sc = Math.min(area * 0.2, h * 0.38) / R;
      ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(mx - R * 1.5 * sc, my); ctx.lineTo(mx + R * 1.5 * sc, my); ctx.stroke();
      ctx.beginPath(); ctx.arc(mx, my, R * sc, 0, TAU); stroke(ctx, P, P.c4, 2, true);
      const px = mx + (sn - c) * sc, py = my - tn * sc;
      ctx.beginPath(); ctx.moveTo(mx - (px - mx), my - (py - my)); ctx.lineTo(px, py); stroke(ctx, P, rgba(P.ink, 0.5), 1.2);
      ctx.beginPath(); ctx.arc(px, py, 5.5, 0, TAU); ctx.fillStyle = P.c2; ctx.fill();
      [[c + R, "σ₁"], [c - R, "σ₂"]].forEach(([v, s]) => { ctx.beginPath(); ctx.arc(mx + (v - c) * sc, my, 3.5, 0, TAU); ctx.fillStyle = P.red; ctx.fill(); text(ctx, s, mx + (v - c) * sc, my + 18, P.red, { size: 13, weight: 700, align: "center", font: serif }); });
      text(ctx, "vòng tròn Mohr", mx, my - R * sc - 10, P.muted, { size: 12, weight: 700, align: "center" });
      if (wide) {
        const xt = w * 0.62;
        text(ctx, "Vật liệu chịu lực ra sao", xt, h * 0.36, P.ink, { size: 25, weight: 700, font: serif });
        text(ctx, "σ₁,₂ = (σₓ+σᵧ)/2 ± R", xt, h * 0.36 + 38, P.c4, { size: 21, weight: 700, font: serif });
        text(ctx, "xoay phần tử θ, điểm Mohr quay 2θ", xt, h * 0.36 + 70, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Khúc xạ: mặt sóng phẳng đi xiên vào nước; đỉnh sóng hai bên khớp nhau dọc mặt phân cách ---------- */
  SCENES.refraction = {
    still: 0.6,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560;
      const area = wide ? w * 0.56 : w, yb = h * 0.46, n2 = 1.5, x0 = area * 0.5;
      const th1 = (40 + 12 * Math.sin(t * 0.3)) * PI / 180, th2 = Math.asin(Math.sin(th1) / n2);
      const lam1 = Math.max(14, h * 0.09), lam2 = lam1 / n2, ph = (t * 0.8) % 1, L = Math.hypot(area, h);
      ctx.fillStyle = rgba(P.c1, 0.12); ctx.fillRect(0, yb, area, h - yb);
      const crests = (th, lam, col, y0, y1) => {
        const d = [Math.sin(th), Math.cos(th)], e = [Math.cos(th), -Math.sin(th)];
        ctx.save(); ctx.beginPath(); ctx.rect(0, y0, area, y1 - y0); ctx.clip(); ctx.strokeStyle = col; ctx.lineWidth = 2;
        for (let m = -30; m <= 30; m++) { const sv = (m + ph) * lam, bx = x0 + sv * d[0], by = yb + sv * d[1];
          ctx.beginPath(); ctx.moveTo(bx - L * e[0], by - L * e[1]); ctx.lineTo(bx + L * e[0], by + L * e[1]); ctx.stroke(); }
        ctx.restore();
      };
      crests(th1, lam1, rgba(P.c2, 0.5), 0, yb); crests(th2, lam2, rgba(P.c1, 0.6), yb, h);
      ctx.strokeStyle = P.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, yb); ctx.lineTo(area, yb); ctx.stroke();
      ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(x0, 6); ctx.lineTo(x0, h - 6); stroke(ctx, P, P.muted, 1.2); ctx.setLineDash([]);
      const R1 = Math.min(yb - 8, (x0 - 10) / Math.max(0.3, Math.sin(th1)));
      arrow(ctx, x0 - R1 * Math.sin(th1), yb - R1 * Math.cos(th1), x0 - 0.35 * R1 * Math.sin(th1), yb - 0.35 * R1 * Math.cos(th1), P.red, 2.6);
      ctx.beginPath(); ctx.moveTo(x0 - R1 * Math.sin(th1), yb - R1 * Math.cos(th1)); ctx.lineTo(x0, yb); stroke(ctx, P, P.red, 2.6, true);
      const R2 = (h - yb - 6) / Math.cos(th2);
      ctx.beginPath(); ctx.moveTo(x0, yb); ctx.lineTo(x0 + R2 * Math.sin(th2), yb + R2 * Math.cos(th2)); stroke(ctx, P, P.red, 2.6, true);
      ctx.beginPath(); ctx.arc(x0, yb, 30, -PI / 2 - th1, -PI / 2); stroke(ctx, P, P.ink, 1.4);
      ctx.beginPath(); ctx.arc(x0, yb, 30, PI / 2 - th2, PI / 2); stroke(ctx, P, P.ink, 1.4);
      text(ctx, "i", x0 - 13, yb - 34, P.ink, { size: 15, weight: 700, font: serif }); text(ctx, "r", x0 + 7, yb + 46, P.ink, { size: 15, weight: 700, font: serif });
      text(ctx, "không khí", 10, 18, P.muted, { size: 12, weight: 700 }); text(ctx, "nước", 10, yb + 18, P.c1, { size: 12, weight: 700 });
      if (wide) {
        const xt = w * 0.62;
        text(ctx, "Vì sao lại là sin?", xt, h * 0.36, P.ink, { size: 26, weight: 700, font: serif });
        text(ctx, "sin i / sin r = n₂ / n₁", xt, h * 0.36 + 38, P.red, { size: 21, weight: 700, font: serif });
        text(ctx, "đỉnh sóng hai bên khớp nhau dọc mặt nước", xt, h * 0.36 + 70, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Lượng giác bằng hình: sin(α+β) = sin α cos β + cos α sin β, đọc thẳng trên hình ---------- */
  SCENES["trig-identities"] = {
    still: 1.5,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560;
      const al = 0.45 + 0.2 * Math.sin(t * 0.4), be = 0.5 + 0.22 * Math.sin(t * 0.31 + 1);
      const R = Math.min(h * 0.78, wide ? w * 0.36 : w * 0.7), ox = wide ? w * 0.06 : w * 0.08, oy = h - 18;
      const X = x => ox + x * R, Y = y => oy - y * R;
      ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(1.08), Y(0)); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(0), Y(1.02)); ctx.stroke();
      ctx.beginPath(); ctx.arc(X(0), Y(0), R, -PI / 2, 0); stroke(ctx, P, P.faint, 1.4);
      const Q = [Math.cos(be) * Math.cos(al), Math.cos(be) * Math.sin(al)], Pp = [Math.cos(al + be), Math.sin(al + be)];
      ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(Pp[0]), Y(Pp[1])); stroke(ctx, P, P.ink, 2.2);
      ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(Q[0]), Y(Q[1])); stroke(ctx, P, P.c1, 2.2);
      ctx.beginPath(); ctx.moveTo(X(Q[0]), Y(Q[1])); ctx.lineTo(X(Pp[0]), Y(Pp[1])); stroke(ctx, P, P.c2, 2.2);
      ctx.beginPath(); ctx.moveTo(X(Q[0]), Y(Q[1])); ctx.lineTo(X(Q[0]), Y(0)); stroke(ctx, P, rgba(P.c1, 0.5), 1.4);
      // chiều cao của P chia thành hai đoạn: sinα cosβ (xanh) và cosα sinβ (cam)
      const bx = X(Math.max(Pp[0], Q[0]) + 0.08);
      ctx.lineWidth = 6; ctx.strokeStyle = P.c1; ctx.beginPath(); ctx.moveTo(bx, Y(0)); ctx.lineTo(bx, Y(Q[1])); ctx.stroke();
      ctx.strokeStyle = P.c2; ctx.beginPath(); ctx.moveTo(bx, Y(Q[1])); ctx.lineTo(bx, Y(Pp[1])); ctx.stroke();
      ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(Pp[0]), Y(Pp[1])); ctx.lineTo(bx, Y(Pp[1])); ctx.moveTo(X(Q[0]), Y(Q[1])); ctx.lineTo(bx, Y(Q[1])); stroke(ctx, P, P.muted, 1); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(X(0), Y(0), R * 0.2, -al, 0); stroke(ctx, P, P.c1, 1.6);
      ctx.beginPath(); ctx.arc(X(0), Y(0), R * 0.28, -al - be, -al); stroke(ctx, P, P.c2, 1.6);
      text(ctx, "α", X(0.24 * Math.cos(al / 2)), Y(0.24 * Math.sin(al / 2)) + 5, P.c1, { size: 14, weight: 700, font: serif });
      text(ctx, "β", X(0.33 * Math.cos(al + be / 2)), Y(0.33 * Math.sin(al + be / 2)) + 5, P.c2, { size: 14, weight: 700, font: serif });
      ctx.beginPath(); ctx.arc(X(Pp[0]), Y(Pp[1]), 4.5, 0, TAU); ctx.fillStyle = P.ink; ctx.fill();
      text(ctx, "α = " + al.toFixed(2).replace(".", ",") + " rad · β = " + be.toFixed(2).replace(".", ",") + " rad", X(0) + 4, 16, P.muted, { size: 12, weight: 700 });
      if (wide) {
        const xt = w * 0.6;
        text(ctx, "Lượng giác bằng hình", xt, h * 0.36, P.ink, { size: 25, weight: 700, font: serif });
        text(ctx, "sin(α+β) = sin α cos β + cos α sin β", xt, h * 0.36 + 36, P.ink, { size: 17, weight: 700, font: serif });
        text(ctx, "xanh + cam = chiều cao của điểm trên đường tròn", xt, h * 0.36 + 66, P.muted, { size: 13, weight: 600 });
      }
    },
  };

  /* ---------- Taylor: đa thức bậc 1, 3, 5, … bám sin x ngày càng xa ---------- */
  SCENES.taylor = {
    still: 9.5,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560;
      const area = wide ? w * 0.56 : w, cx = area / 2, cy = h * 0.52, XM = 2.4 * PI, sx = (area - 24) / (2 * XM), sy = h * 0.26;
      const X = x => cx + x * sx, Y = y => cy - y * sy;
      const k = Math.floor(t / 1.6) % 9, N = 2 * k + 1;
      const T = x => { let s = 0, term = x; for (let j = 0; j <= k; j++) { s += term; term *= -x * x / ((2 * j + 2) * (2 * j + 3)); } return s; };
      // vùng sai số < 0,1
      let a = 0; while (a < XM && Math.abs(T(a) - Math.sin(a)) < 0.1) a += 0.01;
      ctx.fillStyle = rgba(P.c3, 0.13); ctx.fillRect(X(-a), 8, (2 * a) * sx, h - 16);
      ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(8, cy); ctx.lineTo(area - 8, cy); ctx.moveTo(cx, 8); ctx.lineTo(cx, h - 8); ctx.stroke();
      ctx.beginPath(); for (let i = 0; i <= 400; i++) { const x = -XM + 2 * XM * i / 400; i ? ctx.lineTo(X(x), Y(Math.sin(x))) : ctx.moveTo(X(x), Y(Math.sin(x))); } stroke(ctx, P, P.c1, 3);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 6, area, h - 12); ctx.clip();
      ctx.beginPath(); for (let i = 0; i <= 600; i++) { const x = -XM + 2 * XM * i / 600, y = Math.max(-4, Math.min(4, T(x))); i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); } stroke(ctx, P, P.c2, 2.4);
      ctx.restore();
      ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, TAU); ctx.fillStyle = P.red; ctx.fill();
      text(ctx, "sin x", X(PI / 2) - 14, Y(1) - 10, P.c1, { size: 14, weight: 700, font: serif });
      text(ctx, "bậc " + N, 14, 22, P.c2, { size: 16, weight: 700, font: serif });
      text(ctx, "sai số < 0,1 khi |x| < " + a.toFixed(2).replace(".", ","), 14, 42, P.c3, { size: 12, weight: 700 });
      if (wide) {
        const xt = w * 0.6;
        text(ctx, "Gần a, hàm như đa thức", xt, h * 0.36, P.ink, { size: 22, weight: 700, font: serif });
        text(ctx, "f(x) = Σ f⁽ⁿ⁾(a)/n! · (x − a)ⁿ", xt, h * 0.36 + 36, P.red, { size: 19, weight: 700, font: serif });
        text(ctx, "mỗi bậc khớp thêm một đạo hàm tại a", xt, h * 0.36 + 66, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Đường tròn: góc nội tiếp AMB không đổi, bằng nửa góc ở tâm AOB ---------- */
  SCENES.cyclic = {
    still: 2.2,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560;
      const area = wide ? w * 0.56 : w, R = Math.min(h * 0.4, area * 0.38), cx = area / 2, cy = h / 2 + 4;
      const pt = a => [cx + R * Math.cos(a), cy - R * Math.sin(a)];
      const aA = -PI * (0.5 + 50 / 180), aB = -PI * (0.5 - 50 / 180), aM = PI * 0.5 + 0.95 * Math.sin(t * 0.45);
      const A = pt(aA), B = pt(aB), M = pt(aM), O = [cx, cy];
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); stroke(ctx, P, P.ink, 1.6);
      // cung AB bị chắn
      ctx.beginPath(); ctx.arc(cx, cy, R, -aA, -aB, true); stroke(ctx, P, P.c2, 4);
      const seg = (p, q, c, wdt) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); stroke(ctx, P, c, wdt); };
      seg(M, A, P.c1, 2.2); seg(M, B, P.c1, 2.2); seg(O, A, P.c4, 1.8); seg(O, B, P.c4, 1.8);
      const ang = (V, p, q, r, c) => { const a1 = Math.atan2(p[1] - V[1], p[0] - V[0]), a2 = Math.atan2(q[1] - V[1], q[0] - V[0]); let d = a2 - a1; while (d > PI) d -= TAU; while (d < -PI) d += TAU; ctx.beginPath(); ctx.arc(V[0], V[1], r, a1, a1 + d, d < 0); stroke(ctx, P, c, 2); return Math.abs(d); };
      const inA = ang(M, A, B, 26, P.c1), ceA = ang(O, A, B, 22, P.c4);
      for (const [p, n, dx, dy] of [[A, "A", -16, 14], [B, "B", 8, 14], [M, "M", -6, -10], [O, "O", 6, -8]]) { ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, TAU); ctx.fillStyle = n === "M" ? P.red : P.ink; ctx.fill(); text(ctx, n, p[0] + dx, p[1] + dy, P.ink, { size: 14, weight: 700, font: serif }); }
      const deg = x => Math.round(x * 180 / PI) + "°";
      text(ctx, "∠AMB = " + deg(inA), 12, 22, P.c1, { size: 14, weight: 700 });
      text(ctx, "∠AOB = " + deg(ceA), 12, 42, P.c4, { size: 14, weight: 700 });
      if (wide) {
        const xt = w * 0.6;
        text(ctx, "Góc nội tiếp không đổi", xt, h * 0.36, P.ink, { size: 24, weight: 700, font: serif });
        text(ctx, "∠AMB = ½ ∠AOB", xt, h * 0.36 + 36, P.red, { size: 20, weight: 700, font: serif });
        text(ctx, "Â + Ĉ = 180° ⇔ ABCD nội tiếp", xt, h * 0.36 + 66, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Phân phối: cột nhị thức B(n, p) với p đổi dần, phủ đường cong chuẩn cùng kỳ vọng và phương sai ---------- */
  SCENES.distributions = {
    still: 3,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560;
      const area = wide ? w * 0.56 : w, n = 20, p = 0.5 + 0.3 * Math.sin(t * 0.35);
      const pmf = []; let c = Math.pow(1 - p, n); for (let k = 0; k <= n; k++) { pmf.push(c); c *= (n - k) / (k + 1) * p / (1 - p); }
      const x0 = 14, x1 = area - 14, yb = h - 26, top = 30, bw = (x1 - x0) / (n + 1), sc = (yb - top) / 0.25;
      ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, yb); ctx.lineTo(x1, yb); ctx.stroke();
      for (let k = 0; k <= n; k++) { const hh = pmf[k] * sc; ctx.fillStyle = rgba(P.c1, 0.75); ctx.fillRect(x0 + k * bw + 1.5, yb - hh, bw - 3, hh); }
      const mu = n * p, sd = Math.sqrt(n * p * (1 - p));
      ctx.beginPath(); for (let i = 0; i <= 300; i++) { const x = -0.5 + (n + 1) * i / 300, y = Math.exp(-((x - mu) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(TAU)); const X = x0 + (x + 0.5) * bw, Y = yb - y * sc; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } stroke(ctx, P, P.c2, 2.6);
      for (const k of [0, 5, 10, 15, 20]) text(ctx, String(k), x0 + (k + 0.5) * bw - 4, yb + 16, P.muted, { size: 11, weight: 600 });
      text(ctx, "B(20; " + p.toFixed(2).replace(".", ",") + ")", 14, 20, P.c1, { size: 14, weight: 700 });
      text(ctx, "đường cong chuẩn", 14, 38, P.c2, { size: 12, weight: 700 });
      if (wide) {
        const xt = w * 0.6;
        text(ctx, "Một số phân phối xác suất", xt, h * 0.36, P.ink, { size: 23, weight: 700, font: serif });
        text(ctx, "P(X = k) = Cₙᵏ pᵏ (1 − p)ⁿ⁻ᵏ", xt, h * 0.36 + 36, P.red, { size: 19, weight: 700, font: serif });
        text(ctx, "nhị thức · Poisson · chuẩn · mũ", xt, h * 0.36 + 66, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Ánh xạ bảo giác: lưới qua phép bình phương ---------- */
  SCENES["conformal-maps"] = {
    still: 1.5,
    draw(ctx, w, h, t, P) {
      const wide = w >= 560, area = wide ? w * 0.57 : w;
      const half = area * 0.46, gap = area * 0.08, cy = h * 0.53;
      const centers = [half * 0.53, half * 1.53 + gap];
      const scale = Math.min(half * 0.36, h * 0.30), twist = 0.13 * Math.sin(t * 0.8);
      const proj = (j, x, y) => [centers[j] + x * scale, cy - y * scale];
      const sq = (x, y) => [x*x-y*y, 2*x*y];
      for (let j = 0; j < 2; j++) {
        for (let k = -3; k <= 3; k++) {
          for (let dir = 0; dir < 2; dir++) {
            ctx.beginPath();
            for (let n = 0; n <= 70; n++) {
              const q = -1.2 + 2.4*n/70;
              let x = dir ? q : k*0.36, y = dir ? k*0.36 : q;
              if (j) { x += twist; [x,y] = sq(x,y); x *= 0.67; y *= 0.67; }
              const p = proj(j,x,y); n ? ctx.lineTo(p[0],p[1]) : ctx.moveTo(p[0],p[1]);
            }
            stroke(ctx,P,dir ? P.c2 : P.c1,k===0?2.2:1.15);
          }
        }
        text(ctx,j ? "w = z²" : "mặt phẳng z",centers[j],h*0.88,P.muted,{size:13,align:"center"});
      }
      arrow(ctx,centers[0]+half*0.42,cy,centers[1]-half*0.45,cy,P.red,1.8);
      if (wide) {
        const x=w*0.62, serif="Georgia, 'Times New Roman', serif";
        text(ctx,"Uốn lưới, giữ góc",x,h*0.37,P.ink,{size:24,weight:700,font:serif});
        text(ctx,"f′(z) ≠ 0",x,h*0.37+37,P.red,{size:22,weight:700,font:serif});
        text(ctx,"bảo giác tại từng điểm",x,h*0.37+68,P.muted,{size:14});
      }
    },
  };

  /* ---------- Tích phân: mái gợn, lát đứng và lát ngang ---------- */
  const integralRoof = (() => {
    // Trả về độ cao và hai đạo hàm riêng trên hình vuông [-1,1]².
    function sample(x,y) {
      const u=PI*(2*x+y/3), v=PI*2*y/3, w=PI*x-v;
      const p=.28*Math.sin(u)*Math.cos(v), q=.18*Math.cos(w);
      return [.5-.28*Math.cos(u)*Math.cos(v)+.18*Math.sin(w),
        PI*(2*p+q), PI/3*(p+.56*Math.cos(u)*Math.sin(v)-2*q)];
    }
    const N=40, coords=Array.from({length:N+1},(_,i)=>2*i/N-1);
    let grid, tiles;
    function init() {
      grid=coords.map(y=>coords.map(x=>[x,y,sample(x,y)[0]]));
      tiles=coords.slice(1).map(y=>coords.slice(1).map(x=>sample(x-1/N,y-1/N)));
    }
    function mix(a,b,t) {
      const A=parseInt(a.slice(1),16), B=parseInt(b.slice(1),16);
      const channel=k=>Math.round((1-t)*((A>>k)&255)+t*((B>>k)&255));
      return "#"+[16,8,0].map(k=>channel(k).toString(16).padStart(2,"0")).join("");
    }
    // Nội suy giao điểm của cạnh lưới với mặt nước để viền lát cắt trơn.
    function split(ctx,P,project,tri,cut,land,water) {
      const high=[], low=[], edge=[];
      for(let i=0;i<3;i++){
        const [x,y,z]=tri[i], [u,v,w]=tri[(i+1)%3];
        (z>=cut?high:low).push(project(x,y,Math.min(z,cut)));
        if((z>=cut)===(w>=cut))continue;
        const t=(cut-z)/(w-z), p=project(x+t*(u-x),y+t*(v-y),cut);
        high.push(p);low.push(p);edge.push(p);
      }
      for(const [pts,col] of [[high,water],[low,land]]){
        if(!pts.length)continue;
        ctx.beginPath();ctx.moveTo(...pts[0]);
        for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);
        ctx.closePath();ctx.fillStyle=col;ctx.fill();stroke(ctx,P,col,.8);
      }
      if(edge.length===2){
        ctx.beginPath();ctx.moveTo(...edge[0]);ctx.lineTo(...edge[1]);stroke(ctx,P,P.red,1.2);
      }
    }
    function draw(ctx,P,project,angle,a=1,cut=null,showGrid=true) {
      if(!grid)init();
      const zMax=cut??Infinity;
      const pts=grid.map(row=>row.map(([x,y,z])=>project(x,y,Math.min(a*z,zMax))));
      const ramp=[P.c4,P.c1,P.c3,P.c2], water=mix(P.c2,P.grid,.28);
      const tones=Array.from({length:61},(_,i)=>{
        const k=Math.min(2,Math.floor(i/20));
        const col=mix(ramp[k],ramp[k+1],i/20-k);
        return Array.from({length:12},(_,j)=>mix(col,P.grid,.08+j*.046));
      });
      // Tô ô từ xa đến gần. Lưới thưa hơn lưới dùng để dựng mặt.
      const flipX=Math.sin(angle)<0, flipY=Math.cos(angle)<0;
      ctx.lineJoin="round";
      for(let r=0;r<N;r++)for(let s=0;s<N;s++){
        const i=flipX?N-1-s:s, j=flipY?N-1-r:r;
        const [z,dx,dy]=tiles[j][i];
        const light=(.75+a*(.5*dx-.42*dy))/Math.hypot(1,a*dx,a*dy);
        const land=tones[Math.round(z*60)][Math.round(5+5*light)];
        let top=false;
        if(cut!==null){
          const p=grid[j][i],q=grid[j][i+1],r=grid[j+1][i+1],s=grid[j+1][i];
          top=Math.min(p[2],q[2],r[2],s[2])>=cut;
          if(!top && Math.max(p[2],q[2],r[2],s[2])>=cut){
            split(ctx,P,project,[p,q,r],cut,land,water);
            split(ctx,P,project,[p,r,s],cut,land,water);
            continue;
          }
        }
        const color=top?water:land;
        const A=pts[j][i],B=pts[j][i+1],C=pts[j+1][i+1],D=pts[j+1][i];
        ctx.beginPath();ctx.moveTo(...A);ctx.lineTo(...B);ctx.lineTo(...C);ctx.lineTo(...D);
        ctx.closePath();ctx.fillStyle=color;ctx.fill();stroke(ctx,P,color,.85);
        if(!showGrid)continue;
        ctx.beginPath();
        if(i%2===0){ctx.moveTo(...A);ctx.lineTo(...D);}
        if(j%2===0){ctx.moveTo(...A);ctx.lineTo(...B);}
        if(i===N-1){ctx.moveTo(...B);ctx.lineTo(...C);}
        if(j===N-1){ctx.moveTo(...D);ctx.lineTo(...C);}
        stroke(ctx,P,rgba(P.ink,top ? .15 : .39),.75);
      }
      if(cut===null)return;
      // Phần mái trên lát cắt chỉ hiện nét lưới.
      ctx.beginPath();
      for(let j=0;j<=N;j+=4)for(let i=0;i<N;i++){
        for(const [u,v] of [[grid[j][i],grid[j][i+1]],[grid[i][j],grid[i+1][j]]]){
          if(Math.max(u[2],v[2])<=cut)continue;
          ctx.moveTo(...project(...u));ctx.lineTo(...project(...v));
        }
      }
      stroke(ctx,P,rgba(P.muted,.42),.8);
    }
    function profile(ctx,P,project,a,y) {
      ctx.beginPath();
      for(let i=0;i<=96;i++){
        const x=i/48-1, p=project(x,y,a*sample(x,y)[0]);
        if(i)ctx.lineTo(...p);else ctx.moveTo(...p);
      }
      stroke(ctx,P,P.grid,4.5);stroke(ctx,P,P.red,2.3);
    }
    return {sample,draw,profile};
  })();

  SCENES.integrals = {
    still: 0,
    draw(ctx,w,h,t,P,st) {
      const wide=w>=560, cx=wide?w*.28:w/2, k=Math.min(cx*.73,h*.51);
      const angle=-.36, y=.78*Math.sin(t*.76);
      const project=(u,v,z)=>[cx+k*(.936*u+.352*v),h*.72+k*(.39*(.936*v-.352*u)-1.23*z)];
      const key=[w,h,P.c1].join("/");
      if(st.key!==key){
        st.key=key;
        st.layer=document.createElement("canvas");
        st.layer.width=Math.ceil(4*cx);st.layer.height=Math.ceil(2*h);
        const c=st.layer.getContext("2d");c.scale(2,2);
        for(let i=0;i<=10;i++){
          const d=i/5-1;
          c.beginPath();c.moveTo(...project(d,-1,0));c.lineTo(...project(d,1,0));
          c.moveTo(...project(-1,d,0));c.lineTo(...project(1,d,0));stroke(c,P,P.faint,1);
        }
        integralRoof.draw(c,P,project,angle);
      }
      ctx.drawImage(st.layer,0,0,2*cx,h);
      integralRoof.profile(ctx,P,project,1,y);
      if(wide){
        const left=w*.58, fs=Math.min(26,w*.032), font="Georgia, serif";
        text(ctx,"Một mái gợn sóng",left,h*.46-18,P.ink,{size:fs,font,weight:700});
        text(ctx,"V = ∬ h(x, y) dA",left,h*.46+15,P.c1,{size:fs*.9,font});
        text(ctx,"Lát cắt tại y = "+y.toFixed(2).replace(".",",").replace("-","−"),left,h*.46+46,P.red,{size:fs*.69});
      }
    },
  };

  /* ---------- Đạo hàm: tiếp tuyến di động trên một lát cắt ---------- */
  function hill(x,y) {
    const a=2*x+y;
    return [.6*Math.sin(a)+.4*Math.cos(2*y)+.3*x*y+.3*y,
      1.2*Math.cos(a)+.3*y, .6*Math.cos(a)-.8*Math.sin(2*y)+.3*x+.3];
  }
  SCENES.derivatives = {
    still:0,
    draw(ctx,w,h,t,P,st) {
      const wide=w>=560, cx=wide?w*.28:w/2, k=Math.min(cx*.455,h*.265);
      const pt=(x,y,z)=>[cx+k*(x+.4*y), h*.433+k*(.34*y-.13*x-z)];
      const top=(x,y)=>pt(x,y,hill(x,y)[0]);
      const key=[w,h,P.c1].join("/");
      if(st.key!==key){
        st.key=key;
        const layer=st.layer=document.createElement("canvas");
        layer.width=Math.ceil(cx*4);layer.height=Math.ceil(h*2);
        const c=layer.getContext("2d");c.scale(2,2);
        const N=36;
        for(let j=0;j<N;j++)for(let i=N-1;i>=0;i--){
          const x=i*3/N-1.5,y=j*3/N-1.5,d=3/N;
          const [z]=hill(x+d/2,y+d/2);
          const tone=z<-.35?P.c4:z<.12?P.c1:z<.68?P.c3:P.c2;
          const cell=[top(x,y),top(x+d,y),top(x+d,y+d),top(x,y+d)];
          c.beginPath(); cell.forEach(([u,v],l)=>l?c.lineTo(u,v):c.moveTo(u,v));c.closePath();
          c.fillStyle=P.grid;c.fill();c.fillStyle=rgba(tone,.34+.12*z);c.fill();
          stroke(c,P,rgba(tone,.49),.65);
        }
      }
      ctx.drawImage(st.layer,0,0,cx*2,h);
      ctx.beginPath();
      for(let i=0;i<=100;i++){
        const p=top(i*.03-1.5,0);if(i)ctx.lineTo(...p);else ctx.moveTo(...p);
      }
      stroke(ctx,P,P.grid,5);stroke(ctx,P,P.c1,2.6);
      const x=1.24*Math.sin(t*.72), [z,slope]=hill(x,0);
      const tangent=d=>pt(x+d,0,z+slope*d);
      ctx.beginPath();ctx.moveTo(...tangent(-.64));ctx.lineTo(...tangent(.64));
      stroke(ctx,P,P.red,2.7);
      ctx.beginPath();ctx.arc(...top(x,0),5,0,TAU);ctx.fillStyle=P.red;ctx.fill();stroke(ctx,P,P.grid,2);
      if(wide){
        const left=w*.58, size=Math.min(24,w*.033), font="Georgia, serif";
        const vn=n=>(Math.abs(n)<.005?0:n).toFixed(2).replace(".",",").replace("-","−");
        text(ctx,"Dốc bao nhiêu?",left,h*.46-20,P.ink,{size,font,weight:700});
        text(ctx,"x = "+vn(x)+"     y = 0",left,h*.46+10,P.c1,{size:size*.74});
        text(ctx,"∂f/∂x = "+vn(slope),left,h*.46+43,P.red,{size:size*.94,font,weight:700});
      }
    }
  };


  /* ---------- Cấu trúc đại số: cùng hai thao tác, đổi chỗ cho nhau ---------- */
  SCENES["algebraic-structures"] = {
    still: 4,
    draw(ctx, w, h, t, P) {
      const wide = w >= 560, area = wide ? w * 0.56 : w;
      const R = Math.min(area * 0.176, h * 0.31), y = h * 0.48;
      const u = t % 4.9, first = ease((u - 0.5) / 1.35), second = ease((u - 2.25) / 1.35);
      const font = "Georgia, 'Times New Roman', serif";
      const size = Math.max(12, Math.min(20, R * 0.28));
      for (let i = 0; i < 2; i++) {
        const x = area * (i ? 0.75 : 0.25);
        const angle = TAU / 3 * (i ? second : first);
        const flip = Math.cos(PI * (i ? first : second));
        ctx.save();
        ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); stroke(ctx, P, P.faint, 1.2);
        ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.moveTo(x, y - R * 1.3); ctx.lineTo(x, y + R * 1.2);
        stroke(ctx, P, P.muted, 1); ctx.setLineDash([]);
        // Lật quanh trục đứng, nhìn trực giao. Thứ tự nhân khác nhau ở hai hình.
        const points = [0,1,2].map(k => {
          const a = k * TAU / 3;
          const dx = -Math.sin(a) * (i ? flip : 1), dy = -Math.cos(a);
          return [x + R * (dx * Math.cos(angle) + dy * Math.sin(angle)) * (i ? 1 : flip),
                  y + R * (dy * Math.cos(angle) - dx * Math.sin(angle))];
        });
        ctx.globalAlpha = ease(u / 0.32) * (1 - ease((u - 4.5) / 0.4));
        ctx.beginPath();
        points.forEach(([px,py]) => ctx.lineTo(px,py));
        ctx.closePath(); ctx.fillStyle = rgba(P.c1, 0.10); ctx.fill(); stroke(ctx, P, P.c1, 2.3);
        points.forEach(([px,py],k) => {
          const color = [P.red, P.c1, P.c3][k];
          ctx.beginPath(); ctx.arc(px,py,size * 0.78,0,TAU);
          ctx.fillStyle = color; ctx.fill();
          text(ctx,"ABC"[k],px,py+size*0.34,P.grid,{size,align:"center",weight:700});
        });
        ctx.restore();
        text(ctx, i ? "Lật rồi quay" : "Quay rồi lật", x, h * 0.94, P.ink, {size, font, align:"center"});
      }
      if (!wide) return;
      const x = w * 0.775, align = "center";
      text(ctx,"Đối xứng tam giác",x,h*0.34,P.ink,{size:Math.min(24,w/29),font,align});
      text(ctx,"sr ≠ rs",x,h*0.58,P.red,{size:32,font,align});
      text(ctx,"r quay 120°  ·  s lật qua trục dọc",x,h*0.74,P.muted,{size:Math.min(15,w/47),align});
    },
  };

  /* ---------- Chứng minh không dùng lời: bốn tam giác trượt trong hình vuông cạnh a + b ---------- */
  SCENES.pww = {
    still: 0,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560;
      const c = (t % 8) / 8, raw = c < 0.15 ? 0 : c < 0.5 ? (c - 0.15) / 0.35 : c < 0.65 ? 1 : 1 - (c - 0.65) / 0.35, e = raw * raw * (3 - 2 * raw);
      const S = Math.min(h - 36, wide ? w * 0.34 : w - 40), x0 = (wide ? w * 0.3 : w / 2) - S / 2, y0 = (h - S) / 2, a = 0.38, b = 0.62;
      const X = x => x0 + x * S, Y = y => y0 + (1 - y) * S;
      const fill = (pts, col, al, line, lw) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.closePath();
        if (col) { ctx.globalAlpha = al; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1; } if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); } };
      if (1 - e > 0.02) fill([[a, 0], [1, a], [b, 1], [0, b]], P.c2, 0.25 * (1 - e), null);
      if (e > 0.02) { fill([[0, 0], [a, 0], [a, a], [0, a]], P.c1, 0.25 * e, null); fill([[a, a], [1, a], [1, 1], [a, 1]], P.c3, 0.25 * e, null); }
      const sh = (pts, d) => pts.map(p => [p[0] + d[0] * e, p[1] + d[1] * e]);
      [sh([[0, 0], [a, 0], [0, b]], [0, a]), [[a, 0], [1, 0], [1, a]], sh([[1, a], [1, 1], [b, 1]], [-b, 0]), sh([[b, 1], [0, 1], [0, b]], [a, -b])]
        .forEach(tr => fill(tr, P.muted, 0.35, P.ink, 1.4));
      ctx.strokeStyle = P.ink; ctx.lineWidth = 2; ctx.strokeRect(X(0), Y(1), S, S);
      ctx.globalAlpha = 1 - e; text(ctx, "c²", X(0.5), Y(0.5) + 8, P.c2, { size: 24, weight: 700, align: "center", font: serif });
      ctx.globalAlpha = e; text(ctx, "a²", X(a / 2), Y(a / 2) + 7, P.c1, { size: 18, weight: 700, align: "center", font: serif });
      text(ctx, "b²", X(a + b / 2), Y(a + b / 2) + 8, P.c3, { size: 24, weight: 700, align: "center", font: serif }); ctx.globalAlpha = 1;
      if (wide) {
        const x1 = w * 0.58;
        text(ctx, "Hãy nhìn!", x1, h * 0.36, P.ink, { size: 30, weight: 700, font: serif });
        text(ctx, "c² = a² + b²", x1, h * 0.36 + 40, P.c2, { size: 22, weight: 700, font: serif });
        text(ctx, "Bhāskara II, khoảng năm 1150", x1, h * 0.36 + 72, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Hình học vi phân: tam giác trắc địa trên mặt cầu quay ---------- */
  SCENES.diffgeo = {
    still: 1.2,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, TAU = Math.PI * 2;
      const cx = wide ? w * 0.3 : w / 2, cy = h / 2 + 4, R = Math.min(wide ? w * 0.22 : w * 0.38, h * 0.42);
      const yaw = -2.2 + Math.sin(t * 0.3) * 0.9, pit = 0.42, cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit);
      const pr = p => { const x1 = p[0] * cyw - p[1] * syw, y1 = p[0] * syw + p[1] * cyw; return [cx + R * x1, cy - R * (y1 * sp + p[2] * cp), -(y1 * cp - p[2] * sp)]; };
      const sph = (lo, la) => [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)];
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = P.faint; ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = P.muted; ctx.lineWidth = 1.2; ctx.stroke();
      const line = (pts, col, lw) => { let on = false; ctx.beginPath(); pts.forEach(p => { const q = pr(p); if (q[2] > 0) { on ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); on = true; } else on = false; });
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); };
      for (let la = -2; la <= 2; la++) { const pts = []; for (let k = 0; k <= 72; k++) pts.push(sph(k / 72 * TAU, la * Math.PI / 6)); line(pts, P.grid, 1); }
      for (let lo = 0; lo < 12; lo++) { const pts = []; for (let k = 0; k <= 36; k++) pts.push(sph(lo * Math.PI / 6, -Math.PI / 2 + k / 36 * Math.PI)); line(pts, P.grid, 1); }
      const V = [sph(0, 0), sph(Math.PI / 2, 0), [0, 0, 1]], arc = (a, b) => { const o = []; for (let i = 0; i <= 30; i++) { const s = i / 30, k = Math.sin((1 - s) * Math.PI / 2), m = Math.sin(s * Math.PI / 2); o.push([a[0] * k + b[0] * m, a[1] * k + b[1] * m, a[2] * k + b[2] * m]); } return o; };
      const E = [arc(V[0], V[1]), arc(V[1], V[2]), arc(V[2], V[0])];
      if (pr([0.577, 0.577, 0.577])[2] > 0.3) { ctx.beginPath(); E.flat().forEach((p, i) => { const q = pr(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath();
        ctx.fillStyle = P.c2; ctx.globalAlpha = 0.18; ctx.fill(); ctx.globalAlpha = 1; }
      E.forEach(e => line(e, P.c2, 2.6));
      V.forEach(p => { const q = pr(p); if (q[2] > 0) { ctx.beginPath(); ctx.arc(q[0], q[1], 5, 0, TAU); ctx.fillStyle = P.c3; ctx.fill(); text(ctx, "90°", q[0] + 8, q[1] - 6, P.c3, { size: 12, weight: 700 }); } });
      if (wide) {
        const x0 = w * 0.58;
        text(ctx, "90° + 90° + 90° = 270°", x0, h * 0.32, P.c3, { size: 22, weight: 700, font: serif });
        text(ctx, "α + β + γ − π = ∬ K dA", x0, h * 0.32 + 38, P.ink, { size: 20, weight: 700, font: serif });
        text(ctx, "độ cong đo được từ bên trong mặt", x0, h * 0.32 + 70, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- Khoá thuỷ triều: Trái Đất quay nhanh, chỗ phồng đi trước Mặt Trăng ---------- */
  SCENES["tidal-lock"] = {
    still: 2.2,
    draw(ctx, w, h, t, P) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560;
      const cx = wide ? w * 0.3 : w / 2, cy = h / 2, D = Math.min(wide ? w * 0.24 : w * 0.4, h * 0.4), R = D * 0.3;
      const th = t * 0.35, sp = t * 2.2, lag = 0.38, ba = th + lag;
      ctx.save(); ctx.setLineDash([4, 6]); ctx.strokeStyle = P.faint; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, D, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      // chỗ phồng
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-ba); ctx.beginPath(); ctx.ellipse(0, 0, R * 1.35, R * 0.92, 0, 0, Math.PI * 2);
      ctx.fillStyle = P.c1; ctx.globalAlpha = 0.16; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = P.c1; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.strokeStyle = P.ink; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + R * 0.72 * Math.cos(sp), cy - R * 0.72 * Math.sin(sp), 4, 0, Math.PI * 2); ctx.fillStyle = P.c1; ctx.fill();
      const mx = cx + D * Math.cos(th), my = cy - D * Math.sin(th), mr = R * 0.36;
      ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = P.c4; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(mx, my); ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fillStyle = P.faint; ctx.fill(); ctx.strokeStyle = P.muted; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.beginPath(); ctx.arc(mx - mr * 0.55 * Math.cos(th), my + mr * 0.55 * Math.sin(th), mr * 0.28, 0, Math.PI * 2); ctx.fillStyle = P.red; ctx.fill();
      // mô men hãm
      const r = R * 1.7, a0 = ba + 0.5, a1 = a0 + 0.9;
      ctx.beginPath(); ctx.arc(cx, cy, r, -a1, -a0); ctx.strokeStyle = P.c2; ctx.lineWidth = 2.6; ctx.stroke();
      const ex = cx + r * Math.cos(a0), ey = cy - r * Math.sin(a0), tx = Math.sin(a0), ty = Math.cos(a0);
      ctx.beginPath(); ctx.moveTo(ex + tx * 2, ey + ty * 2); ctx.lineTo(ex - tx * 9 + ty * 5, ey - ty * 9 - tx * 5); ctx.lineTo(ex - tx * 9 - ty * 5, ey - ty * 9 + tx * 5); ctx.closePath(); ctx.fillStyle = P.c2; ctx.fill();
      if (wide) {
        const x0 = w * 0.6;
        text(ctx, "ω > n", x0, h * 0.3, P.c1, { size: 26, weight: 700, font: serif });
        text(ctx, "L = Iω + μ√(GMd)", x0, h * 0.3 + 40, P.ink, { size: 20, weight: 700, font: serif });
        text(ctx, "ngày dài ra · Mặt Trăng lùi xa 3,8 cm/năm", x0, h * 0.3 + 74, P.muted, { size: 14, weight: 600 });
      }
    },
  };

  /* ---------- PID: ba drone cùng đổi độ cao, chỉ P / PD / PID ---------- */
  SCENES.pid = {
    still: 5.5,
    init() { // mô phỏng sẵn 9 giây cho ba bộ điều khiển; đích đổi 1 m → 3 m lúc t = 1 s
      const g = 9.81, run = (kp, ki, kd) => { let y = ki ? 1 : 1 - g / kp, v = 0, I = ki ? g / ki : 0; const o = [];
        for (let i = 0; i <= 9000; i++) { const r = i < 1000 ? 1 : 3, e = r - y, u = kp * e + ki * I - kd * v; I += e * 0.001; v += (u - g - 0.15 * v) * 0.001; y += v * 0.001; if (i % 20 === 0) o.push(y); }
        return o; };
      return { tr: [run(20, 0, 0), run(20, 0, 6), run(20, 8, 6)] };
    },
    draw(ctx, w, h, t, P, st) {
      const serif = "Georgia, 'Times New Roman', serif", wide = w >= 560, tt = t % 9, k = Math.min(450, Math.floor(tt / 0.02)), r = tt < 1 ? 1 : 3;
      const cols = [P.c1, P.c4, P.ink], names = ["P", "PD", "PID"];
      const top = 34, gy = h - 22, s = (gy - top) / 5, sw = wide ? w * 0.42 : w, colW = sw / 3;
      ctx.strokeStyle = P.faint; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(8, gy); ctx.lineTo(sw - 8, gy); ctx.stroke();
      ctx.save(); ctx.setLineDash([6, 4]); ctx.strokeStyle = P.c2; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(8, gy - r * s); ctx.lineTo(sw - 8, gy - r * s); ctx.stroke(); ctx.restore();
      st.tr.forEach((tr, i) => { const cx = colW * (i + 0.5), y = gy - clamp(tr[k], 0, 5.4) * s, c = cols[i];
        ctx.fillStyle = c; ctx.fillRect(cx - 22, y - 3, 44, 6); ctx.fillRect(cx - 7, y - 8, 14, 9);
        ctx.strokeStyle = P.muted; ctx.lineWidth = 2.4; [-19, 19].forEach(sx => { ctx.beginPath(); ctx.moveTo(cx + sx - 10, y - 7); ctx.lineTo(cx + sx + 10, y - 7); ctx.stroke(); });
        text(ctx, names[i], cx, top - 12, c, { size: 13, weight: 700, align: "center" }); });
      if (wide) {
        const x0 = sw + 30, x1 = w - 20, X = i => x0 + i / 450 * (x1 - x0), Y = v => gy - v * s;
        ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, gy); ctx.lineTo(x1, gy); ctx.moveTo(x0, top); ctx.lineTo(x0, gy); ctx.stroke();
        ctx.save(); ctx.setLineDash([6, 4]); ctx.strokeStyle = P.c2; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x0, Y(1)); ctx.lineTo(X(50), Y(1)); ctx.lineTo(X(50), Y(3)); ctx.lineTo(x1, Y(3)); ctx.stroke(); ctx.restore();
        st.tr.forEach((tr, i) => { ctx.beginPath(); for (let j = 0; j <= k; j++) { const x = X(j), y = Y(clamp(tr[j], 0, 5.4)); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } stroke(ctx, P, cols[i], i === 2 ? 2.6 : 2, i === 2); });
        text(ctx, "u = Kp e + Ki ∫e dt + Kd de/dt", x0, top - 10, P.ink, { size: 16, weight: 700, font: serif });
      }
    },
  };

  /* ---------- Navier–Stokes: dòng chảy qua trụ tròn, đường xoáy Kármán phía sau ---------- */
  SCENES["navier-stokes"] = {
    still: 6,
    init: () => ({ vx: [], last: 0, spawn: 0, sign: 1 }),
    draw(ctx, w, h, t, P, st) {
      const cx = w * 0.27, cy = h * 0.55, R = h * 0.12, U = Math.max(60, w * 0.11);
      const dt = clamp(t - st.last, 0, 0.05); st.last = t;
      const cols = [P.c1, P.c4, P.c2];
      // xoáy rời khỏi trụ luân phiên trên dưới
      st.spawn -= dt; if (st.spawn <= 0) { st.spawn = 0.9; st.sign = -st.sign; st.vx.push({ x: cx + 1.4 * R, y: cy + st.sign * 0.42 * R, g: st.sign * 0.9 * PI * R * U }); }
      st.vx.forEach(v => { v.x += 0.75 * U * dt; v.g *= Math.exp(-0.25 * dt); }); st.vx = st.vx.filter(v => v.x < w + 60);
      const vel = (x, y) => { const X = x - cx, Y = y - cy, r2 = X * X + Y * Y, r4 = r2 * r2 + 1e-6;
        let u = U * (1 - R * R * (X * X - Y * Y) / r4), v = -U * 2 * R * R * X * Y / r4;
        for (const q of st.vx) { const dx = x - q.x, dy = y - q.y, d2 = dx * dx + dy * dy + R * R * 0.12; u += -q.g * dy / (TAU * d2); v += q.g * dx / (TAU * d2); }
        return [u, v]; };
      // đường dòng tức thời: đi theo trường vận tốc từ mép trái, nét đứt trôi theo dòng
      ctx.lineCap = "round"; ctx.setLineDash([16, 9]); ctx.lineDashOffset = -t * U * 0.7;
      const N = 15;
      for (let k = 0; k < N; k++) {
        let x = 0, y = h * 0.1 + (k + 0.5) / N * h * 0.88; ctx.beginPath(); ctx.moveTo(x, y);
        for (let i = 0; i < 500 && x < w + 5; i++) { const [u, v] = vel(x, y), sp = Math.hypot(u, v) || 1; x += 4 * u / sp; y += 4 * v / sp; ctx.lineTo(x, y);
          if (Math.hypot(x - cx, y - cy) < R * 0.9) break; }
        ctx.strokeStyle = rgba(cols[Math.min(2, Math.floor(k / N * 3))], 0.75); ctx.lineWidth = 1.8; ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = P.muted; ctx.fill();
      text(ctx, "∂u/∂t + (u·∇)u = −∇p/ρ + ν∇²u", 14, 24, P.ink, { size: w >= 560 ? 16 : 13, weight: 700, font: "Georgia, 'Times New Roman', serif" });
    },
  };

  /* ---------- khung chạy chung ---------- */
  function mount(fig) {
    const S = SCENES[fig.dataset.scene], cv = fig.querySelector("canvas"); if (!S || !cv) return;
    const ctx = cv.getContext("2d"), reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let st = S.init ? S.init() : {}, w = 0, h = 0, vis = false, raf = 0, last = 0, t = 0;
    const still = () => { st = S.init ? S.init() : {}; // khung tĩnh: chạy nhanh tới thời điểm đẹp để có vệt/lịch sử
      for (let s = 0; s <= S.still; s += 1 / 30) { t = s; if (s + 1 / 30 <= S.still) { ctx.save(); S.draw(ctx, w, h, t, pal(), st); ctx.restore(); ctx.clearRect(0, 0, w, h); } } t = S.still; };
    function draw() { if (!w || !h) return; ctx.clearRect(0, 0, w, h); ctx.save(); S.draw(ctx, w, h, t, pal(), st); ctx.restore(); }
    function frame(now) { raf = 0; if (!vis || reduce.matches) return; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt; draw(); raf = requestAnimationFrame(frame); }
    function kick() { if (vis && !reduce.matches && !raf) { last = 0; raf = requestAnimationFrame(frame); } }
    function size() { const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1; if (!r.width) return;
      w = r.width; h = r.height; cv.width = Math.round(w * d); cv.height = Math.round(h * d); ctx.setTransform(cv.width / w, 0, 0, cv.height / h, 0, 0);
      if (reduce.matches) still(); draw(); }
    if ("ResizeObserver" in window) new ResizeObserver(size).observe(cv); else addEventListener("resize", size);
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; kick(); }).observe(fig); else { vis = true; }
    addEventListener("themechange", draw);
    const onMotion = () => { if (reduce.matches) { still(); draw(); } else kick(); };
    reduce.addEventListener ? reduce.addEventListener("change", onMotion) : reduce.addListener(onMotion);
    size(); kick();
  }
  const start = () => document.querySelectorAll("figure.cover[data-scene]").forEach(mount);

  /* ---------- thumbnail ở trang chủ: vẽ ở khổ ảo rộng VW rồi thu nhỏ ---------- */
  function thumb(el) {
    const S = SCENES[el.dataset.scene]; if (!S) return;
    const cv = document.createElement("canvas"); el.appendChild(cv); el.classList.add("live");
    const ctx = cv.getContext("2d"), reduce = matchMedia("(prefers-reduced-motion: reduce)"), hover = matchMedia("(hover: hover) and (pointer: fine)");
    const VW = +el.dataset.vw || 600, card = el.closest("a") || el;
    let st = {}, t = 0, w = 0, VH = 0, raf = 0, last = 0, running = false, stopAt = Infinity, played = false;
    const paint = () => { if (!w) return; ctx.clearRect(0, 0, VW, VH); ctx.save(); S.draw(ctx, VW, VH, t, pal(), st); ctx.restore(); };
    const sim = to => { st = S.init ? S.init() : {}; for (let s = 0; s < to; s += 1 / 30) { t = s; paint(); } t = to; paint(); };
    function frame(now) { raf = 0; if (!running) return; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt;
      if (t >= stopAt) { t = stopAt; running = false; } paint(); if (running) raf = requestAnimationFrame(frame); }
    const play = (until = Infinity) => { if (reduce.matches) return; running = true; stopAt = until; if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
    const pause = () => { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
    function size() { const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1; if (!r.width) return;
      const k = r.width / VW; w = r.width; VH = r.height / k; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
      ctx.setTransform(d * k, 0, 0, d * k, 0, 0); if (!running) sim(S.still); else paint(); }
    if ("ResizeObserver" in window) new ResizeObserver(size).observe(cv); else addEventListener("resize", size);
    addEventListener("themechange", paint);
    card.addEventListener("mouseenter", () => { if (hover.matches) play(); });
    card.addEventListener("mouseleave", () => { if (hover.matches) pause(); });
    card.addEventListener("focus", () => play()); card.addEventListener("blur", pause);
    // màn hình cảm ứng: chạy một lần (khoảng 4 giây, kết thúc ở khung tĩnh) khi thẻ hiện ra
    if ("IntersectionObserver" in window) { const io = new IntersectionObserver(es => {
      if (played || hover.matches || reduce.matches || !es[es.length - 1].isIntersecting) return; played = true; io.disconnect();
      sim(Math.max(0, S.still - 4)); play(S.still); }, { threshold: 0.6 }); io.observe(el); }
  }
  window.MMLCover = { thumb, integralRoof, hill };
  const startAll = () => { start(); document.querySelectorAll(".thumb[data-scene]").forEach(thumb); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", startAll) : startAll();
})();
