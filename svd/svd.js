/* ==========================================================
   SVD — các widget tương tác
   - ma trận 2×2 dùng chung cho mục 1–3 (SVD dạng đóng)
   - nén ảnh: SVD Jacobi một phía cho ảnh 120×160
   - PCA: trục chính của đám mây điểm
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\cU": "\\htmlClass{sym sym-u}{U}",
    "\\cSig": "\\htmlClass{sym sym-sig}{\\Sigma}",
    "\\cVt": "\\htmlClass{sym sym-v}{V^{\\top}}",
    "\\cV": "\\htmlClass{sym sym-v}{V}",
    "\\csig": "\\htmlClass{sym sym-sig}{\\sigma_{#1}}",
    "\\cu": "\\htmlClass{sym sym-u}{\\mathbf u_{#1}}",
    "\\cv": "\\htmlClass{sym sym-v}{\\mathbf v_{#1}}",
    "\\cAk": "\\htmlClass{sym sym-ak}{A_k}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, arrow, label, rgba, Axes, autoTicks, btnGroup, bindRange } = FX;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const f2 = (v, d = 2) => (Math.abs(v) < 5e-4 ? 0 : v).toFixed(d).replace("-", "−");
  const deg = r => r * 180 / PI;

  /* ---------- SVD 2×2 dạng đóng: A = R(φ) · diag(s1, s2) · R(θ), s1 ≥ |s2| ---------- */
  function svd2(a, b, c, d) {
    const E = (a + d) / 2, F = (a - d) / 2, G = (c + b) / 2, H = (c - b) / 2;
    const Q = Math.hypot(E, H), R = Math.hypot(F, G), s1 = Q + R, s2 = Q - R;
    const a1 = Math.atan2(G, F), a2 = Math.atan2(H, E), th = (a2 - a1) / 2, ph = (a2 + a1) / 2;
    const sg = s2 < 0 ? -1 : 1;
    return { s1, s2, th, ph, sig1: s1, sig2: Math.abs(s2), flip: s2 < 0,
      v1: [Math.cos(th), -Math.sin(th)], v2: [Math.sin(th), Math.cos(th)],
      u1: [Math.cos(ph), Math.sin(ph)], u2: [-Math.sin(ph) * sg, Math.cos(ph) * sg] };
  }
  const rot = a => [Math.cos(a), -Math.sin(a), Math.sin(a), Math.cos(a)];      // [m00, m01, m10, m11]
  const mul = (A, B) => [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3], A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3]];
  const app = (A, p) => [A[0] * p[0] + A[1] * p[1], A[2] * p[0] + A[3] * p[1]];

  /* ---------- ma trận dùng chung cho mục 1–3 ---------- */
  const M = { a: 3, b: 0, c: 4, d: 5 }, subs = [];
  const PRE = { id: [1, 0, 0, 1], rot: [Math.cos(PI / 6), -Math.sin(PI / 6), Math.sin(PI / 6), Math.cos(PI / 6)], scale: [2, 0, 0, 0.5],
    shear: [1, 1.2, 0, 1], flip: [0.6, 1.4, 1.2, -0.3], proj: [1, 0.6, 0.5, 0.3], strang: [3, 0, 4, 5] };
  const sl = {};
  {
    const grid = $("#mat-sliders");
    for (const k of ["a", "b", "c", "d"]) {
      const col = document.createElement("div"); col.className = "col"; col.style.setProperty("--c", "var(--c4)");
      col.innerHTML = `<label><span><i>${k}</i></span><input type="range" min="-5" max="5" step="0.05"><output></output></label>`;
      grid.appendChild(col); const inp = col.querySelector("input"), out = col.querySelector("output");
      inp.addEventListener("input", () => { M[k] = +inp.value; out.textContent = f2(M[k]); subs.forEach(f => f()); }); sl[k] = [inp, out];
    }
  }
  function setM(arr) { ["a", "b", "c", "d"].forEach((k, i) => { M[k] = +arr[i].toFixed(4); sl[k][0].value = M[k]; sl[k][1].textContent = f2(M[k]); }); subs.forEach(f => f()); }
  $$("[data-mp]").forEach(b => b.addEventListener("click", () => setM(PRE[b.dataset.mp])));
  setM(PRE.strang);
  const Am = () => [M.a, M.b, M.c, M.d];

  /* ---------- tiện ích vẽ mặt phẳng toạ độ có cùng tỉ lệ x/y ---------- */
  function plane(C, rect, R) {   // rect: {x,y,w,h}; R: nửa bề rộng thế giới theo cạnh ngắn
    const s = Math.min(rect.w, rect.h) / 2 / R, cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2;
    return { s, X: x => cx + x * s, Y: y => cy - y * s, P: p => [cx + p[0] * s, cy - p[1] * s], cx, cy, rect };
  }
  function vec(ctx, pl, p0, p1, col, lw = 2.4, txt = null, head = 9) {
    const a = pl.P(p0), b = pl.P(p1); arrow(ctx, a[0], a[1], b[0] - a[0], b[1] - a[1], col, lw, head);
    if (txt) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; label(ctx, txt, b[0] + dx / L * 12, b[1] + dy / L * 12 + 4, { color: col, weight: 700, size: 13, align: "center" }); }
  }
  function polyline(ctx, pl, pts, col, lw = 2, dash = null, fill = null) {
    ctx.beginPath(); pts.forEach((p, i) => { const q = pl.P(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
    if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]);
  }
  const circle = (n = 120) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * TAU), Math.sin(i / n * TAU)]);

  /* ---------- W1: bẻ cong lưới toạ độ ---------- */
  {
    const cv = $("#map-cv"), C = makeCanvas(cv); let R = 4;
    register(cv, { resize() { C.resize(); }, step() {
      const { ctx, w, h } = C, A = Am(); ctx.clearRect(0, 0, w, h);
      const ext = Math.max(1.5, ...[[1, 0], [0, 1], [1, 1], [1, -1]].map(p => Math.hypot(...app(A, p))));
      R += (Math.max(2.6, ext * 1.25) - R) * 0.15;
      const pl = plane(C, { x: 0, y: 0, w, h }, R), N = Math.ceil(R * 1.6) + 2;
      // lưới gốc mờ
      ctx.strokeStyle = COL.grid; ctx.lineWidth = 1;
      for (let k = -N; k <= N; k++) { ctx.beginPath(); ctx.moveTo(pl.X(k), 0); ctx.lineTo(pl.X(k), h); ctx.moveTo(0, pl.Y(k)); ctx.lineTo(w, pl.Y(k)); ctx.stroke(); }
      ctx.strokeStyle = COL.axis; ctx.beginPath(); ctx.moveTo(0, pl.Y(0)); ctx.lineTo(w, pl.Y(0)); ctx.moveTo(pl.X(0), 0); ctx.lineTo(pl.X(0), h); ctx.stroke();
      // lưới sau biến đổi
      for (let k = -N; k <= N; k++) {
        polyline(ctx, pl, [app(A, [k, -N]), app(A, [k, N])], rgba(COL.c4, k === 0 ? 0.9 : 0.35), k === 0 ? 1.8 : 1.1);
        polyline(ctx, pl, [app(A, [-N, k]), app(A, [N, k])], rgba(COL.c4, k === 0 ? 0.9 : 0.35), k === 0 ? 1.8 : 1.1);
      }
      polyline(ctx, pl, [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]].map(p => app(A, p)), COL.c4, 2, null, rgba(COL.c4, 0.2));
      polyline(ctx, pl, [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]], rgba(COL.ink, 0.5), 1.2, [4, 4]);
      vec(ctx, pl, [0, 0], [1, 0], rgba(COL.ink, 0.45), 1.6, "e₁", 7); vec(ctx, pl, [0, 0], [0, 1], rgba(COL.ink, 0.45), 1.6, "e₂", 7);
      vec(ctx, pl, [0, 0], app(A, [1, 0]), COL.red, 2.8, "Ae₁"); vec(ctx, pl, [0, 0], app(A, [0, 1]), COL.gold, 2.8, "Ae₂");
      const det = A[0] * A[3] - A[1] * A[2];
      $("#w1-stat").textContent = `det A = ${f2(det)} · diện tích × ${f2(Math.abs(det))}` + (det < -1e-9 ? " · có lật" : Math.abs(det) < 1e-9 ? " · bị ép dẹt" : "");
    } });
  }

  /* ---------- W2: hình tròn → elip ---------- */
  {
    const cv = $("#ell-cv"), C = makeCanvas(cv); let ang = 20, playing = false;
    const angS = $("#w2-ang"), angO = $("#w2-ang-out"); const setAng = v => { ang = (v + 360) % 360; angS.value = ang; angO.textContent = Math.round(ang) + "°"; };
    angS.addEventListener("input", () => setAng(+angS.value)); setAng(20);
    const pb = $("#w2-play"); pb.addEventListener("click", () => { playing = !playing; pb.textContent = playing ? "⏸ Dừng" : "▶ Quay vòng"; });
    const plot = new Axes({ x0: 0, x1: 360, y0: 0, y1: 1, xticks: [0, 45, 90, 135, 180, 225, 270, 315, 360].map(v => [v, v + "°"]), xlabel: "góc của x",
      rect: C => ({ x: 0, y: C.h * 0.6, w: C.w, h: C.h * 0.4 }), pad: [14, 14, 24, 40] });
    register(cv, { resize() { C.resize(); }, step(dt) {
      if (playing) setAng(ang + dt * 40);
      const { ctx, w, h } = C, A = Am(), S = svd2(...A); ctx.clearRect(0, 0, w, h);
      const top = h * 0.6, half = w / 2;
      const L = plane(C, { x: 0, y: 0, w: half, h: top }, 1.45), Rr = plane(C, { x: half, y: 0, w: half, h: top }, Math.max(1.3, S.sig1 * 1.25));
      for (const pl of [L, Rr]) { ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pl.rect.x + 8, pl.cy); ctx.lineTo(pl.rect.x + pl.rect.w - 8, pl.cy); ctx.moveTo(pl.cx, 8); ctx.lineTo(pl.cx, top - 8); ctx.stroke(); }
      ctx.strokeStyle = COL.faint; ctx.beginPath(); ctx.moveTo(half, 10); ctx.lineTo(half, top - 10); ctx.stroke();
      label(ctx, "đầu vào: đường tròn đơn vị", 10, 18, { color: COL.muted, weight: 600 }); label(ctx, "đầu ra: elip  A·(đường tròn)", half + 10, 18, { color: COL.muted, weight: 600 });
      polyline(ctx, L, circle(), rgba(COL.ink, 0.55), 1.6);
      polyline(ctx, Rr, circle().map(p => app(A, p)), rgba(COL.ink, 0.55), 1.6, null, rgba(COL.c4, 0.08));
      vec(ctx, L, [0, 0], S.v1, COL.c3, 2.6, "v₁"); vec(ctx, L, [0, 0], S.v2, COL.c3, 2, "v₂");
      vec(ctx, Rr, [0, 0], [S.sig1 * S.u1[0], S.sig1 * S.u1[1]], COL.c1, 2.6, "σ₁u₁");
      if (S.sig2 > 1e-6) vec(ctx, Rr, [0, 0], [S.sig2 * S.u2[0], S.sig2 * S.u2[1]], COL.c1, 2, "σ₂u₂");
      const x = [Math.cos(ang * PI / 180), Math.sin(ang * PI / 180)], Ax = app(A, x);
      vec(ctx, L, [0, 0], x, COL.red, 2.4, "x"); vec(ctx, Rr, [0, 0], Ax, COL.red, 2.4, "Ax");
      // đồ thị |Ax| theo góc
      plot.y1 = Math.max(0.5, S.sig1 * 1.18); plot.yticks = autoTicks(0, plot.y1, 3); plot.layout(C); plot.draw(ctx);
      const f = t => Math.hypot(...app(A, [Math.cos(t * PI / 180), Math.sin(t * PI / 180)]));
      plot.fn(ctx, f, { fill: rgba(COL.c4, 0.1) }); plot.fn(ctx, f, { color: COL.c4, lw: 2.2 });
      for (const [v, nm] of [[S.sig1, "σ₁"], [S.sig2, "σ₂"]]) { plot.fn(ctx, () => v, { color: COL.c2, lw: 1.2, dash: [5, 4] }); label(ctx, `${nm} = ${f2(v, 3)}`, plot.L + plot.W - 4, plot.Y(v) - 4, { color: COL.c2, weight: 700, align: "right" }); }
      const a1 = (deg(Math.atan2(S.v1[1], S.v1[0])) + 360) % 180;
      for (const t of [a1, a1 + 180]) { const px = plot.X(t); ctx.fillStyle = COL.c3; ctx.beginPath(); ctx.arc(px, plot.Y(S.sig1), 4.5, 0, TAU); ctx.fill(); label(ctx, "v₁", px, plot.Y(S.sig1) - 8, { color: COL.c3, weight: 700, align: "center" }); }
      const px = plot.X(ang); ctx.strokeStyle = COL.red; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px, plot.T); ctx.lineTo(px, plot.T + plot.H); ctx.stroke();
      ctx.fillStyle = COL.red; ctx.beginPath(); ctx.arc(px, plot.Y(f(ang)), 4.5, 0, TAU); ctx.fill();
      label(ctx, "|Ax|", plot.L + 8, plot.T + 2, { color: COL.c4, weight: 700 });
      $("#w2-stat").textContent = `σ₁ = ${f2(S.sig1, 3)} · σ₂ = ${f2(S.sig2, 3)} · κ = ${S.sig2 > 1e-9 ? f2(S.sig1 / S.sig2) : "∞"}`;
    } });
  }

  /* ---------- W3: xoay · giãn · xoay ---------- */
  {
    const cv = $("#steps-cv"), C = makeCanvas(cv); let t = 0, playing = false;
    const tS = $("#w3-t"), tO = $("#w3-t-out"), names = ["bắt đầu", "① Vᵀ", "② Σ", "③ U"];
    const setT = v => { t = Math.max(0, Math.min(3, v)); tS.value = t; tO.textContent = t >= 3 ? "xong" : t === 0 ? names[0] : names[Math.min(3, Math.ceil(t))]; };
    tS.addEventListener("input", () => { playing = false; pb.textContent = "▶ Phát"; setT(+tS.value); });
    const pb = $("#w3-play"); pb.addEventListener("click", () => { if (t >= 3) setT(0); playing = !playing; pb.textContent = playing ? "⏸ Dừng" : "▶ Phát"; });
    setT(0);
    // hình mẫu: chữ R nằm trong đường tròn đơn vị
    const glyph = [[[-0.35, -0.55], [-0.35, 0.55], [0.12, 0.55]], [[0.12, 0.55], ...Array.from({ length: 13 }, (_, i) => { const a = PI / 2 - i / 12 * PI; return [0.12 + 0.25 * Math.cos(a), 0.3 + 0.25 * Math.sin(a)]; })],
      [[0.12, 0.05], [-0.35, 0.05]], [[-0.02, 0.05], [0.4, -0.55]]];
    function matsHTML(S) {
      const U = S.flip ? mul(rot(S.ph), [1, 0, 0, -1]) : rot(S.ph), Vt = rot(S.th);
      const m = (lbl, cls, A) => `<span class="lbl ${cls}">${lbl}</span><span class="mat ${cls}">${A.map(v => `<span>${f2(v, 3)}</span>`).join("")}</span>`;
      return m("A =", "sym-ak", Am()) + m("U =", "sym-u", U) + m("Σ =", "sym-sig", [S.sig1, 0, 0, S.sig2]) + m("Vᵀ =", "sym-v", Vt)
        + `<span class="small muted">${S.flip ? "det A < 0: U có kèm một phép lật" : ""}</span>`;
    }
    let lastKey = "";
    register(cv, { resize() { C.resize(); }, step(dt) {
      if (playing) { setT(t + dt * 0.6); if (t >= 3) { playing = false; pb.textContent = "▶ Phát lại"; } }
      const { ctx, w, h } = C, A = Am(), S = svd2(...A); ctx.clearRect(0, 0, w, h);
      const key = A.join(","); if (key !== lastKey) { lastKey = key; $("#w3-mats").innerHTML = matsHTML(S); }
      const pl = plane(C, { x: 0, y: 20, w, h: h - 20 }, Math.max(1.4, S.sig1 * 1.18));
      ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, pl.cy); ctx.lineTo(w, pl.cy); ctx.moveTo(pl.cx, 20); ctx.lineTo(pl.cx, h); ctx.stroke();
      // ma trận ở thời điểm t
      let T, col;
      if (t <= 1) { T = rot(S.th * t); col = COL.c3; }
      else if (t <= 2) { const u = t - 1; T = mul([1 + (S.s1 - 1) * u, 0, 0, 1 + (S.sig2 - 1) * u], rot(S.th)); col = COL.c2; }
      else { const u = t - 2; // det A < 0: phép lật diag(1, −1) thuộc về U, nên thực hiện dần ở bước này
        T = mul(rot(S.ph * u), mul([1, 0, 0, S.flip ? 1 - 2 * u : 1], mul([S.s1, 0, 0, S.sig2], rot(S.th)))); col = COL.c1; }
      // kết quả cuối (A·hình) làm viền mờ để so sánh
      polyline(ctx, pl, circle().map(p => app(A, p)), rgba(COL.ink, 0.3), 1.4, [5, 5]);
      glyph.forEach(g => polyline(ctx, pl, g.map(p => app(A, p)), rgba(COL.ink, 0.3), 1.4, [5, 5]));
      polyline(ctx, pl, circle().map(p => app(T, p)), col, 2.2, null, rgba(col, 0.1));
      glyph.forEach(g => polyline(ctx, pl, g.map(p => app(T, p)), col, 3));
      vec(ctx, pl, [0, 0], app(T, S.v1), COL.c3, 2.2, t >= 2.999 ? "σ₁u₁" : "v₁"); vec(ctx, pl, [0, 0], app(T, S.v2), COL.c3, 1.8, t >= 2.999 ? "σ₂u₂" : "v₂");
      // nhãn các bước
      const steps = [["① Vᵀ: xoay " + f2(deg(S.th), 1) + "°", COL.c3], ["② Σ: giãn ×" + f2(S.sig1) + ", ×" + f2(S.sig2), COL.c2], ["③ U: " + (S.flip ? "lật rồi xoay " : "xoay ") + f2(deg(S.ph), 1) + "°", COL.c1]];
      let x = 12; steps.forEach(([s, c], i) => { const on = t > i && t <= i + 1 || (i === 2 && t >= 3); label(ctx, s, x, 16, { color: on ? c : rgba(COL.ink, 0.35), weight: on ? 700 : 500, size: 13 }); x += ctx.measureText(s).width + 26; });
      $("#w3-stat").textContent = t >= 3 ? "U·Σ·Vᵀ·x = A·x ✓" : "";
    } });
  }

  /* ---------- SVD Jacobi một phía (cho ảnh) ---------- */
  // cols: mảng các cột (Float64Array độ dài len). Trả về { S, U (cột), V (cột) } sắp theo σ giảm dần.
  function jacobiSVD(cols, len) {
    const n = cols.length, U = cols.map(c => Float64Array.from(c)), V = Array.from({ length: n }, (_, i) => { const v = new Float64Array(n); v[i] = 1; return v; });
    for (let sweep = 0; sweep < 40; sweep++) {
      let off = 0;
      for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
        const up = U[p], uq = U[q]; let al = 0, be = 0, ga = 0;
        for (let i = 0; i < len; i++) { al += up[i] * up[i]; be += uq[i] * uq[i]; ga += up[i] * uq[i]; }
        if (al < 1e-300 || be < 1e-300) continue;
        const r = Math.abs(ga) / Math.sqrt(al * be); if (r < 1e-11) continue; if (r > off) off = r;
        const z = (be - al) / (2 * ga), tt = (z >= 0 ? 1 : -1) / (Math.abs(z) + Math.sqrt(1 + z * z)), c = 1 / Math.sqrt(1 + tt * tt), s = c * tt;
        for (let i = 0; i < len; i++) { const a = up[i], b = uq[i]; up[i] = c * a - s * b; uq[i] = s * a + c * b; }
        const vp = V[p], vq = V[q]; for (let i = 0; i < n; i++) { const a = vp[i], b = vq[i]; vp[i] = c * a - s * b; vq[i] = s * a + c * b; }
      }
      if (off < 1e-10) break;
    }
    const S = U.map(u => Math.sqrt(u.reduce((s, x) => s + x * x, 0)));
    U.forEach((u, j) => { if (S[j] > 1e-12) for (let i = 0; i < len; i++) u[i] /= S[j]; });
    const ord = S.map((_, i) => i).sort((a, b) => S[b] - S[a]);
    return { S: ord.map(i => S[i]), U: ord.map(i => U[i]), V: ord.map(i => V[i]) };
  }

  /* ---------- W4: nén ảnh ---------- */
  {
    const m = 120, n = 160, MN = m * n;
    let kind = "scene", noisy = false, K = 12, img = null, svd = null;
    const cO = makeCanvas($("#img-orig")), cR = makeCanvas($("#img-rec"));
    const layersEl = $("#layers"), layerC = [];
    for (let i = 0; i < 5; i++) { const d = document.createElement("div"); d.innerHTML = `<canvas></canvas><div class="cap">${i < 4 ? `lớp ${i + 1}: σ${"₁₂₃₄"[i]}u${"₁₂₃₄"[i]}v${"₁₂₃₄"[i]}ᵀ` : "tổng 4 lớp = A₄"}</div>`; layersEl.appendChild(d); layerC.push(makeCanvas(d.querySelector("canvas"))); }
    function makeImage(k) {
      const oc = document.createElement("canvas"); oc.width = n; oc.height = m; const g = oc.getContext("2d");
      if (k === "scene") {
        const sky = g.createLinearGradient(0, 0, 0, m); sky.addColorStop(0, "#9fb8d6"); sky.addColorStop(0.55, "#e9eef4"); sky.addColorStop(1, "#cfd8e0"); g.fillStyle = sky; g.fillRect(0, 0, n, m);
        g.fillStyle = "#fffbe8"; g.beginPath(); g.arc(122, 28, 13, 0, TAU); g.fill();
        g.fillStyle = "#6c7a89"; g.beginPath(); g.moveTo(0, 80); g.lineTo(30, 46); g.lineTo(52, 66); g.lineTo(84, 34); g.lineTo(118, 72); g.lineTo(140, 58); g.lineTo(160, 76); g.lineTo(160, 120); g.lineTo(0, 120); g.fill();
        g.fillStyle = "#3d4752"; g.beginPath(); g.moveTo(0, 96); g.quadraticCurveTo(50, 78, 90, 92); g.quadraticCurveTo(130, 104, 160, 90); g.lineTo(160, 120); g.lineTo(0, 120); g.fill();
        g.fillStyle = "#1f262d"; for (const [x, s] of [[18, 1], [34, 0.8], [140, 1.1], [150, 0.8]]) { g.beginPath(); g.moveTo(x, 100 - 26 * s); g.lineTo(x - 7 * s, 104); g.lineTo(x + 7 * s, 104); g.fill(); }
        g.fillStyle = "#f4f6f8"; g.fillRect(64, 76, 22, 16); g.fillStyle = "#2a2f36"; g.beginPath(); g.moveTo(61, 77); g.lineTo(75, 66); g.lineTo(89, 77); g.fill(); g.fillRect(72, 84, 6, 8);
      } else if (k === "text") {
        g.fillStyle = "#fff"; g.fillRect(0, 0, n, m); g.fillStyle = "#000"; g.font = `bold 56px ${FX.FONT}`; g.textBaseline = "middle"; g.fillText("SVD", 8, 46);
        g.lineWidth = 5; g.strokeStyle = "#000"; g.beginPath(); g.arc(128, 86, 20, 0, TAU); g.stroke();
        for (let i = 0; i < 6; i++) { g.save(); g.beginPath(); g.rect(10, 82, 80, 30); g.clip(); g.fillRect(10 + i * 16 - 20, 82, 6, 40); g.restore(); }
      } else { g.fillStyle = "#fff"; g.fillRect(0, 0, n, m); }
      const d = g.getImageData(0, 0, n, m).data, A = new Float64Array(MN);
      for (let i = 0; i < MN; i++) A[i] = d[i * 4] / 255 * 0.3 + d[i * 4 + 1] / 255 * 0.59 + d[i * 4 + 2] / 255 * 0.11;
      if (k === "checker") for (let i = 0; i < m; i++) for (let j = 0; j < n; j++)
        A[i * n + j] = 0.5 + 0.32 * (Math.sin(TAU * j / 40) >= 0 ? 1 : -1) * (Math.sin(TAU * i / 30) >= 0 ? 1 : -1) + 0.15 * (i / m - 0.5) + 0.12 * (j % 80 < 40 ? 1 : -1);
      if (noisy) { let sd = 12345; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < MN; i++) { let u = 0, v = 0; while (!u) u = rnd(); v = rnd(); A[i] += 0.13 * Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); } }
      return A;
    }
    function compute() {
      $("#w4-stat").textContent = "đang tính SVD…";
      setTimeout(() => {
        img = makeImage(kind);
        // SVD của Aᵀ (160×120): 120 cột độ dài 160 → ít cặp cột hơn. Aᵀ = U'ΣV'ᵀ ⇒ A = V'ΣU'ᵀ
        const cols = Array.from({ length: m }, (_, i) => img.subarray(i * n, i * n + n));
        const r = jacobiSVD(cols, n); svd = { S: r.S, U: r.V, V: r.U };   // U: cột độ dài 120, V: cột độ dài 160
        render();
      }, 20);
    }
    function gray(C, data, sym = false) {
      const oc = document.createElement("canvas"); oc.width = n; oc.height = m; const g = oc.getContext("2d"), id = g.createImageData(n, m);
      let mx = 1e-12; if (sym) for (let i = 0; i < MN; i++) mx = Math.max(mx, Math.abs(data[i]));
      for (let i = 0; i < MN; i++) { const v = sym ? 128 + 127 * data[i] / mx : Math.max(0, Math.min(1, data[i])) * 255; id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
      g.putImageData(id, 0, 0); C.ctx.imageSmoothingEnabled = true; C.ctx.clearRect(0, 0, C.w, C.h); C.ctx.drawImage(oc, 0, 0, C.w, C.h);
    }
    function recon(k0, k1) { const out = new Float64Array(MN); for (let r = k0; r < k1; r++) { const s = svd.S[r], u = svd.U[r], v = svd.V[r];
      for (let i = 0; i < m; i++) { const su = s * u[i]; if (su === 0) continue; const o = i * n; for (let j = 0; j < n; j++) out[o + j] += su * v[j]; } } return out; }
    function render() {
      if (!svd) return;
      gray(cO, img); const Ak = recon(0, K); gray(cR, Ak);
      for (let i = 0; i < 4; i++) gray(layerC[i], recon(i, i + 1), true);
      gray(layerC[4], recon(0, 4));
      const tot = svd.S.reduce((s, x) => s + x * x, 0), kept = svd.S.slice(0, K).reduce((s, x) => s + x * x, 0);
      let err = 0, nrm = 0; for (let i = 0; i < MN; i++) { err += (img[i] - Ak[i]) ** 2; nrm += img[i] ** 2; }
      const store = K * (m + n + 1);
      $("#w4-stat").textContent = `k = ${K} · giữ ${(100 * kept / tot).toFixed(1)}% năng lượng · lưu ${store.toLocaleString("vi-VN")} / ${MN.toLocaleString("vi-VN")} số (${(100 * store / MN).toFixed(0)}%)`;
      $("#img-rec-cap").innerHTML = `A<sub>${K}</sub>: sai số tương đối ${(100 * Math.sqrt(err / nrm)).toFixed(1)}%`;
    }
    bindRange("w4-k", v => v, v => { K = v; render(); });
    btnGroup("#w-img [data-im]", "im", v => { kind = v; compute(); });
    $("#w4-noise").addEventListener("change", e => { noisy = e.target.checked; compute(); });
    let rW = innerWidth; addEventListener("resize", e => { if (e.isTrusted && innerWidth === rW) return; rW = innerWidth; [cO, cR, ...layerC].forEach(c => c.resize()); render(); });
    compute();
    // đồ thị giá trị kỳ dị (thang log)
    const sv = $("#sv-cv"), SC = makeCanvas(sv);
    const ax = new Axes({ x0: 0, x1: 121, y0: -3, y1: 2, xticks: [1, 20, 40, 60, 80, 100, 120], xlabel: "chỉ số i", pad: [16, 12, 24, 44] });
    const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵" };
    register(sv, { resize() { SC.resize(); }, step() {
      const { ctx, w, h } = SC; ctx.clearRect(0, 0, w, h); if (!svd) return;
      const lg = svd.S.map(s => Math.log10(Math.max(s, 1e-4)));
      ax.y1 = Math.ceil(Math.max(...lg) + 0.1); ax.y0 = Math.max(-4, Math.floor(Math.min(...lg)));
      ax.yticks = []; for (let e = ax.y0; e <= ax.y1; e++) ax.yticks.push([e, "10" + String(e).split("").map(c => SUP[c]).join("")]);
      ax.layout(SC); ax.draw(ctx);
      const bw = Math.max(1.5, ax.W / 121 * 0.7);
      lg.forEach((v, i) => { const x = ax.X(i + 1), y = ax.Y(v); ctx.fillStyle = i < K ? COL.c2 : rgba(COL.c2, 0.22); ctx.fillRect(x - bw / 2, y, bw, ax.Y(ax.y0) - y); });
      const px = ax.X(K + 0.5); ctx.strokeStyle = COL.c4; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(px, ax.T); ctx.lineTo(px, ax.T + ax.H); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, "σᵢ (thang log) · cột đậm = các lớp đang giữ", ax.L + 8, ax.T + 2, { color: COL.c2, weight: 600 });
    } });
  }

  /* ---------- W5: PCA ---------- */
  {
    const cv = $("#pca-cv"), C = makeCanvas(cv); let ang = 30, flat = 0.3, seed = 7, Z = [], extra = [], proj = false, pf = 0;
    const gen = () => { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; Z = [];
      for (let i = 0; i < 150; i++) { const u1 = r() || 1e-9, u2 = r(), u3 = r() || 1e-9, u4 = r(); Z.push([Math.sqrt(-2 * Math.log(u1)) * Math.cos(TAU * u2), Math.sqrt(-2 * Math.log(u3)) * Math.cos(TAU * u4)]); } };
    gen();
    bindRange("w5-ang", v => v + "°", v => ang = v);
    bindRange("w5-flat", v => (v / 100).toFixed(2), v => flat = v / 100);
    $("#w5-proj").addEventListener("change", e => proj = e.target.checked);
    $("#w5-new").addEventListener("click", () => { seed = (seed * 48271) % 2147483647; extra = []; gen(); });
    const R = () => Math.max(3.4, 0);
    const pts = () => { const c = Math.cos(ang * PI / 180), s = Math.sin(ang * PI / 180), sx = 1.25, sy = 1.25 * flat;
      return Z.map(([a, b]) => [0.4 + c * a * sx - s * b * sy, -0.2 + s * a * sx + c * b * sy]).concat(extra); };
    cv.style.cursor = "crosshair";
    MML.onTap(cv, e => { const r = cv.getBoundingClientRect(), pl = plane(C, { x: 0, y: 0, w: C.w, h: C.h }, R());
      extra.push([(e.clientX - r.left - pl.cx) / pl.s, -(e.clientY - r.top - pl.cy) / pl.s]); });
    register(cv, { resize() { C.resize(); }, step(dt) {
      pf += ((proj ? 1 : 0) - pf) * Math.min(1, dt * 5);
      const { ctx, w, h } = C, P = pts(), N = P.length; ctx.clearRect(0, 0, w, h);
      const pl = plane(C, { x: 0, y: 0, w, h }, R());
      ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(pl.X(k), 0); ctx.lineTo(pl.X(k), h); ctx.moveTo(0, pl.Y(k)); ctx.lineTo(w, pl.Y(k)); ctx.stroke(); }
      // trung bình, ma trận hiệp phương sai, trị riêng (≡ SVD của dữ liệu đã trừ trung bình)
      let mx = 0, my = 0; P.forEach(p => { mx += p[0]; my += p[1]; }); mx /= N; my /= N;
      let a = 0, b = 0, d = 0; P.forEach(p => { const x = p[0] - mx, y = p[1] - my; a += x * x; b += x * y; d += y * y; }); a /= N - 1; b /= N - 1; d /= N - 1;
      const tr = (a + d) / 2, df = Math.sqrt(((a - d) / 2) ** 2 + b * b), l1 = tr + df, l2 = Math.max(0, tr - df), th = 0.5 * Math.atan2(2 * b, a - d);
      const v1 = [Math.cos(th), Math.sin(th)], v2 = [-Math.sin(th), Math.cos(th)], s1 = Math.sqrt(l1), s2 = Math.sqrt(l2);
      polyline(ctx, pl, [[mx - 6 * v1[0], my - 6 * v1[1]], [mx + 6 * v1[0], my + 6 * v1[1]]], rgba(COL.c2, 0.35), 1.2, [6, 5]);
      P.forEach((p, i) => {
        const x = p[0] - mx, y = p[1] - my, t1 = x * v1[0] + y * v1[1], q = [mx + t1 * v1[0] + (1 - pf) * (p[0] - mx - t1 * v1[0]), my + t1 * v1[1] + (1 - pf) * (p[1] - my - t1 * v1[1])];
        if (pf > 0.02) polyline(ctx, pl, [p, q], rgba(COL.ink, 0.12 * pf), 1);
        const s = pl.P(q); ctx.fillStyle = i >= Z.length ? COL.red : rgba(COL.c1, 0.7); ctx.beginPath(); ctx.arc(s[0], s[1], i >= Z.length ? 4 : 3, 0, TAU); ctx.fill();
      });
      vec(ctx, pl, [mx, my], [mx + 2 * s1 * v1[0], my + 2 * s1 * v1[1]], COL.c2, 3.2, "v₁"); vec(ctx, pl, [mx, my], [mx - 2 * s1 * v1[0], my - 2 * s1 * v1[1]], COL.c2, 3.2);
      if (pf < 0.98) { vec(ctx, pl, [mx, my], [mx + 2 * s2 * v2[0], my + 2 * s2 * v2[1]], rgba(COL.c3, 1 - pf), 2.6, "v₂"); vec(ctx, pl, [mx, my], [mx - 2 * s2 * v2[0], my - 2 * s2 * v2[1]], rgba(COL.c3, 1 - pf), 2.6); }
      const m0 = pl.P([mx, my]); ctx.fillStyle = COL.ink; ctx.beginPath(); ctx.arc(m0[0], m0[1], 5, 0, TAU); ctx.fill();
      label(ctx, `${N} điểm` + (extra.length ? ` (${extra.length} điểm bạn thêm: đỏ)` : ""), 10, 18, { color: COL.muted, weight: 600 });
      $("#w5-stat").textContent = `hướng 1 giữ ${(100 * l1 / (l1 + l2)).toFixed(1)}% phương sai · hướng 2 giữ ${(100 * l2 / (l1 + l2)).toFixed(1)}%`;
    } });
  }
});
