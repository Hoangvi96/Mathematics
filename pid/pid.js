/* ==========================================================
   Bộ điều khiển PID — các widget
   1. sưởi phòng: bật tắt và tỉ lệ
   2. xe tự giữ tốc độ (P, PI, tích phân tràn)
   3. drone giữ độ cao (PID đầy đủ, nhiễu cảm biến)
   4. bản đồ ổn định (Kp, Ki) và nghiệm đặc trưng
   5. thí nghiệm Ziegler–Nichols
   Quy ước màu: sai số e cam · P xanh dương · I xanh lá · D tím
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\ce": "\\htmlClass{sym sym-e}{e}",
    "\\Kp": "\\htmlClass{sym sym-p}{K_p}",
    "\\Ki": "\\htmlClass{sym sym-i}{K_i}",
    "\\Kd": "\\htmlClass{sym sym-d}{K_d}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange } = FX;
  const $ = id => document.getElementById(id);
  const G = 9.81;
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const onTheme = f => addEventListener("themechange", f);
  const vn = (x, d = 1) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const dot = (ctx, x, y, r, fill, line, lw = 1.5) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); } };
  const line = (ctx, x0, y0, x1, y1, col, lw = 1.5, dash) => { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); };
  const randn = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };

  // khung đồ thị theo thời gian: trả về hàm toạ độ
  function frame(ctx, x, y, w, h, { t0, t1, lo, hi, ticks = [], fmt = v => vn(v, 0), unit = "" }) {
    ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.stroke();
    const X = t => x + (t - t0) / (t1 - t0) * w, Y = v => y + h - (v - lo) / (hi - lo) * h;
    ticks.forEach(v => { line(ctx, x, Y(v), x + w, Y(v), COL.grid, 1); label(ctx, fmt(v), x - 6, Y(v), { align: "right", base: "middle", size: 10.5 }); });
    if (unit) label(ctx, unit, x - 6, y - 8, { align: "right", size: 10.5 });
    return { X, Y };
  }
  function curve(ctx, pts, X, Y, col, lw = 2, dash) { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.beginPath();
    pts.forEach((p, i) => { const x = X(p[0]), y = Y(p[1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); ctx.restore(); }

  /* ======================================================
     1. Sưởi phòng (đơn vị thời gian: phút)
     ====================================================== */
  (() => {
    const cv = $("heat-cv"); if (!cv) return;
    const fit = fitH(cv, 360, 320); fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    const TOUT = 8, SET = 21, PMAX = 10, TAUH = 4, WIN = 180;
    let mode = "onoff", kp = 0.4, st, hist;
    const reset = () => { st = { t: 0, H: TOUT, T: TOUT, Tm: TOUT, on: true }; hist = []; };
    reset();
    btnGroup("#w-heat [data-heat]", "heat", v => { mode = v; reset(); });
    bindRange("w1-kp", v => vn(v, 2) + " /°C", v => { kp = v; if (mode === "p") reset(); });
    $("w1-reset").addEventListener("click", reset);
    function sim(dt) {
      const e = SET - st.Tm; let p;
      if (mode === "onoff") { if (st.Tm < SET - 0.5) st.on = true; if (st.Tm > SET + 0.5) st.on = false; p = st.on ? 1 : 0; }
      else p = clamp(kp * e, 0, 1);
      st.H += (PMAX * p - (st.H - st.T)) / TAUH * dt;
      st.T += (0.08 * (st.H - st.T) - 0.03 * (st.T - TOUT)) * dt;
      st.Tm += (st.T - st.Tm) / 5 * dt; st.t += dt; st.p = p;
    }
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const t1 = Math.max(WIN, st.t), t0 = t1 - WIN, x0 = 58, y0 = 18, pw = w - x0 - 14, ph = h - 92;
      const { X, Y } = frame(ctx, x0, y0, pw, ph, { t0, t1, lo: 6, hi: 26, ticks: [8, 12, 16, 20, 24], unit: "°C" });
      line(ctx, x0, Y(SET), x0 + pw, Y(SET), COL.c2, 1.4, [6, 4]);
      label(ctx, "đích 21 °C", x0 + pw - 4, Y(SET) - 6, { align: "right", size: 11, color: COL.c2, weight: 600 });
      if (mode === "onoff") { ctx.fillStyle = rgba(COL.c2, 0.08); ctx.fillRect(x0, Y(SET + 0.5), pw, Y(SET - 0.5) - Y(SET + 0.5)); }
      curve(ctx, hist.map(q => [q[0], q[1]]), X, Y, COL.ink, 2.4);
      // công suất
      const by = y0 + ph + 24, bh = 26;
      label(ctx, "công suất", x0 - 6, by + bh / 2, { align: "right", base: "middle", size: 10.5 });
      ctx.strokeStyle = COL.line; ctx.strokeRect(x0, by, pw, bh);
      ctx.fillStyle = rgba(COL.red, 0.55); ctx.beginPath(); ctx.moveTo(X(hist.length ? hist[0][0] : t0), by + bh);
      hist.forEach(q => ctx.lineTo(X(q[0]), by + bh - q[2] * bh)); ctx.lineTo(X(st.t), by + bh); ctx.closePath(); ctx.fill();
      label(ctx, "thời gian (phút) →", x0 + pw, h - 6, { align: "right", size: 10.5 });
      const rec = hist.filter(q => q[0] > st.t - 60).map(q => q[1]);
      if (st.t > 90 && rec.length) {
        const mx = Math.max(...rec), mn = Math.min(...rec);
        setHTML($("w1-stat"), mode === "onoff" ? `dao động từ ${vn(mn)} đến ${vn(mx)} °C` : `ổn định ở ${vn(st.T)} °C · hụt ${vn(SET - st.T)} °C`);
      } else setHTML($("w1-stat"), `${vn(st.T)} °C`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) {
      for (let i = 0; i < 40; i++) { sim(dt * 30 / 40); }
      hist.push([st.t, st.T, st.p]); while (hist.length && hist[0][0] < st.t - WIN) hist.shift();
      if (st.t > 1200) reset();
      draw(); } });
    onTheme(draw);
  })();

  /* ======================================================
     2. Xe tự giữ tốc độ
     ====================================================== */
  (() => {
    const cv = $("cruise-cv"); if (!cv) return;
    const fit = fitH(cv, 380, 340); fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    const M = 1200, B = 50, FMAX = 4000, FMIN = -6000, WIN = 120;
    let kp = 500, ki = 0, hill = false, aw = true, r = 80 / 3.6, st = { t: 0, v: 0, I: 0, F: 0, sat: false }, hist = [];
    bindRange("w2-kp", v => String(v), v => { kp = v; });
    bindRange("w2-ki", v => String(v), v => { ki = v; });
    $("w2-60").addEventListener("click", () => { r = 60 / 3.6; });
    $("w2-100").addEventListener("click", () => { r = 100 / 3.6; });
    $("w2-hill").addEventListener("click", e => { hill = !hill; e.target.classList.toggle("on", hill); });
    $("w2-aw").addEventListener("click", e => { aw = !aw; e.target.classList.toggle("on", aw); e.target.textContent = "Chống tràn: " + (aw ? "bật" : "tắt"); });
    function sim(dt) {
      const e = r - st.v, Fr = kp * e + ki * st.I, F = clamp(Fr, FMIN, FMAX);
      st.sat = F !== Fr; if (!aw || !st.sat) st.I += e * dt;
      st.v = Math.max(0, st.v + (F - B * st.v - M * G * (hill ? 0.03 : 0)) / M * dt); st.F = F; st.t += dt;
    }
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const t1 = Math.max(WIN, st.t), t0 = t1 - WIN, x0 = 52, y0 = 20, pw = w - x0 - 14, ph = h - 100;
      const { X, Y } = frame(ctx, x0, y0, pw, ph, { t0, t1, lo: 0, hi: 120, ticks: [0, 40, 80, 120], unit: "km/h" });
      if (hill) { ctx.fillStyle = rgba(COL.c3, 0.07); ctx.fillRect(x0, y0, pw, ph); label(ctx, "đang lên dốc 3%", x0 + 8, y0 + 14, { size: 11, color: COL.c3, weight: 600 }); }
      curve(ctx, hist.map(q => [q[0], q[1] * 3.6]), X, Y, COL.c2, 1.5, [6, 4]);
      curve(ctx, hist.map(q => [q[0], q[2] * 3.6]), X, Y, COL.ink, 2.4);
      // lực kéo
      const by = y0 + ph + 26, bh = 34, mid = by + bh * FMAX / (FMAX - FMIN), FY = f => mid - f / (FMAX - FMIN) * bh;
      ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.strokeRect(x0, by, pw, bh); line(ctx, x0, mid, x0 + pw, mid, COL.line, 1);
      label(ctx, "lực kéo", x0 - 6, by + bh / 2, { align: "right", base: "middle", size: 10.5 });
      hist.forEach((q, i) => { if (!i) return; const xa = X(hist[i - 1][0]), xb = X(q[0]), y = FY(q[3]);
        ctx.fillStyle = q[4] ? rgba(COL.red, 0.75) : rgba(COL.c1, 0.5); ctx.fillRect(xa, Math.min(y, mid), Math.max(1, xb - xa), Math.abs(y - mid)); });
      label(ctx, "thời gian (giây) →", x0 + pw, h - 6, { align: "right", size: 10.5 });
      label(ctx, "đỏ: lực kéo chạm giới hạn", x0, h - 6, { size: 10.5, color: COL.red });
      const err = (r - st.v) * 3.6;
      setHTML($("w2-stat"), `tốc độ ${vn(st.v * 3.6)} km/h · sai số ${vn(err)} km/h`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) {
      for (let i = 0; i < 40; i++) sim(dt * 4 / 40);
      hist.push([st.t, r, st.v, st.F, st.sat]); while (hist.length && hist[0][0] < st.t - WIN) hist.shift();
      draw(); } });
    onTheme(draw);
  })();

  /* ======================================================
     3. Drone giữ độ cao
     ====================================================== */
  (() => {
    const cv = $("drone-cv"); if (!cv) return;
    const fit = fitH(cv, 520, 360); fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    const UMAX = 30, DRAG = 0.1, WIN = 12, HMAX = 5, SEQ = [3, 1.5, 3.5, 1, 2.5];
    let kp = 20, ki = 8, kd = 6, noise = false, r = 1, st = { t: 0, y: 1, v: 0, I: G / 8, dF: 0, yPrev: 1, u: G }, hist = [], auto = 1.5, seqI = 0, lay = null;
    const kpR = bindRange("w3-kp", v => String(v), v => { kp = v; });
    bindRange("w3-ki", v => String(v), v => { ki = v; });
    bindRange("w3-kd", v => String(v), v => { kd = v; });
    const set = (id, v) => { const el = $(id); el.value = v; el.dispatchEvent(new Event("input")); };
    document.querySelectorAll("#w-drone [data-preset]").forEach(b => b.addEventListener("click", () => {
      const p = { p: [20, 0, 0], pd: [20, 0, 6], pid: [20, 8, 6] }[b.dataset.preset]; set("w3-kp", p[0]); set("w3-ki", p[1]); set("w3-kd", p[2]);
      if (p[1]) st.I = G / p[1]; else st.I = 0; }));
    $("w3-noise").addEventListener("click", e => { noise = !noise; e.target.classList.toggle("on", noise); });
    cv.addEventListener("click", e => { if (!lay) return; const rc = cv.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top;
      if (x > lay.sx0 && x < lay.sx1 && y > lay.top && y < lay.gy) { r = clamp((lay.gy - y) / lay.s, 0.3, HMAX - 0.3); auto = 10; } });
    cv.classList.add("tap");
    function sim(dt) {
      const ym = st.y + (noise ? 0.015 * randn() : 0), e = r - ym;
      const dy = (ym - st.yPrev) / dt; st.dF += (dy - st.dF) * dt / (0.03 + dt); st.yPrev = ym;
      let u = kp * e + ki * st.I - kd * st.dF;
      if (u > UMAX) u = UMAX; else if (u < 0) u = 0; else st.I += e * dt;
      st.v += (u - G - DRAG * st.v) * dt; st.y += st.v * dt;
      if (st.y < 0) { st.y = 0; st.v = Math.max(0, st.v); }
      if (st.y > HMAX + 1) { st.y = HMAX + 1; st.v = Math.min(0, st.v); }
      st.u = u; st.t += dt;
    }
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560, sw = nar ? w : Math.min(220, w * 0.3), sh = nar ? h * 0.46 : h;
      const gy = sh - 26, top = 16, s = (gy - top) / HMAX, cx = sw / 2;
      lay = { sx0: 0, sx1: sw, top, gy, s };
      // cảnh
      ctx.fillStyle = rgba(COL.muted, 0.12); ctx.fillRect(10, gy, sw - 20, 8); line(ctx, 10, gy, sw - 10, gy, COL.ink, 1.5);
      for (let k = 1; k <= HMAX; k++) { line(ctx, 14, gy - k * s, 22, gy - k * s, COL.axis, 1); label(ctx, k + " m", 26, gy - k * s, { base: "middle", size: 10 }); }
      line(ctx, 46, gy - r * s, sw - 10, gy - r * s, COL.c2, 1.6, [6, 4]);
      const dy = gy - st.y * s;
      // drone
      const flame = clamp(st.u / UMAX, 0, 1);
      ctx.fillStyle = rgba(COL.c1, 0.18 + 0.5 * flame);
      for (const sx of [-26, 26]) { ctx.beginPath(); ctx.moveTo(cx + sx - 7, dy + 6); ctx.lineTo(cx + sx + 7, dy + 6); ctx.lineTo(cx + sx, dy + 6 + 30 * flame); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = COL.ink; ctx.fillRect(cx - 30, dy - 3, 60, 6); ctx.fillRect(cx - 9, dy - 8, 18, 10);
      for (const sx of [-26, 26]) { line(ctx, cx + sx - 13, dy - 7, cx + sx + 13, dy - 7, COL.muted, 2.5); line(ctx, cx + sx, dy - 7, cx + sx, dy - 2, COL.ink, 2); }
      // đồ thị
      const x0 = nar ? 52 : sw + 52, y0 = nar ? sh + 14 : 20, pw = w - x0 - 14, ph = (nar ? h - sh - 14 : h - 20) - 78;
      const t1 = Math.max(WIN, st.t), t0 = t1 - WIN;
      const { X, Y } = frame(ctx, x0, y0, pw, ph, { t0, t1, lo: 0, hi: HMAX, ticks: [0, 1, 2, 3, 4, 5], unit: "m" });
      curve(ctx, hist.map(q => [q[0], q[1]]), X, Y, COL.c2, 1.5, [6, 4]);
      curve(ctx, hist.map(q => [q[0], q[2]]), X, Y, COL.ink, 2.4);
      const by = y0 + ph + 24, bh = 32, UY = u => by + bh - u / UMAX * bh;
      ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.strokeRect(x0, by, pw, bh); line(ctx, x0, UY(G), x0 + pw, UY(G), rgba(COL.muted, 0.6), 1, [3, 3]);
      label(ctx, "lực đẩy", x0 - 6, by + bh / 2, { align: "right", base: "middle", size: 10.5 });
      curve(ctx, hist.map(q => [q[0], q[3]]), X, UY, COL.c1, 1.4);
      label(ctx, "nét đứt: mg", x0 + pw, by + bh + 14, { align: "right", size: 10.5 });
      label(ctx, "thời gian (giây) →", x0, by + bh + 14, { size: 10.5 });
      setHTML($("w3-stat"), `độ cao ${vn(st.y, 2)} m · đích ${vn(r, 2)} m · ζ = ${kp > 0 ? vn(kd / (2 * Math.sqrt(kp)), 2) : "–"}`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) {
      auto -= dt; if (auto <= 0) { r = SEQ[seqI++ % SEQ.length]; auto = 5; }
      const n = 20; for (let i = 0; i < n; i++) sim(dt / n);
      hist.push([st.t, r, st.y, st.u]); while (hist.length && hist[0][0] < st.t - WIN) hist.shift();
      draw(); } });
    onTheme(draw);
  })();

  /* ======================================================
     4. Bản đồ ổn định
     ====================================================== */
  (() => {
    const cv = $("stab-cv"); if (!cv) return;
    const fit = fitH(cv, 620, 360); fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    const KPM = 60, KIM = 100;
    let kd = 4, kp = 20, ki = 30, lay = null, resp = null;
    // nghiệm của s³ + a s² + b s + c (Durand–Kerner)
    function roots(a, b, c) {
      let z = [[0.4, 0.9], [-0.7, 0.3], [0.2, -1.1]];
      const f = ([x, y]) => { // p(z)
        const x2 = x * x - y * y, y2 = 2 * x * y, x3 = x2 * x - y2 * y, y3 = x2 * y + y2 * x;
        return [x3 + a * x2 + b * x + c, y3 + a * y2 + b * y]; };
      for (let it = 0; it < 300; it++) {
        z = z.map((zi, i) => { let d = [1, 0]; z.forEach((zj, j) => { if (i === j) return; const p = [zi[0] - zj[0], zi[1] - zj[1]]; d = [d[0] * p[0] - d[1] * p[1], d[0] * p[1] + d[1] * p[0]]; });
          const n = f(zi), dd = d[0] * d[0] + d[1] * d[1] || 1e-12, q = [(n[0] * d[0] + n[1] * d[1]) / dd, (n[1] * d[0] - n[0] * d[1]) / dd]; return [zi[0] - q[0], zi[1] - q[1]]; });
      }
      return z;
    }
    function simulate() { // drone tuyến tính, đích nhảy 0 → 1
      const out = []; let y = 0, v = 0, I = 0; const dt = 0.002;
      for (let t = 0; t <= 8; t += dt) { const e = 1 - y; const u = kp * e + ki * I - kd * v; I += e * dt; v += u * dt; y += v * dt;
        if (Math.round(t / dt) % 20 === 0) out.push([t, y]); if (Math.abs(y) > 50) break; }
      resp = out;
    }
    bindRange("w4-kd", v => vn(v, 1), v => { kd = v; simulate(); });
    MML.grabTouch(cv);
    let drag = false;
    const pick = e => { const rc = cv.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top, L = lay;
      kp = clamp((x - L.x0) / L.w * KPM, 0.5, KPM); ki = clamp((L.y0 + L.h - y) / L.h * KIM, 0, KIM); simulate(); };
    cv.addEventListener("pointerdown", e => { if (!lay) return; const rc = cv.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top;
      if (x >= lay.x0 - 10 && x <= lay.x0 + lay.w + 10 && y >= lay.y0 - 10 && y <= lay.y0 + lay.h + 10) { drag = true; cv.setPointerCapture(e.pointerId); pick(e); e.preventDefault(); } });
    cv.addEventListener("pointermove", e => { if (drag) pick(e); });
    const end = () => { drag = false; }; cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    simulate();
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560;
      const x0 = 44, y0 = 18, pw = nar ? w - x0 - 16 : w * 0.42 - x0, ph = nar ? h * 0.44 : h - 56;
      lay = { x0, y0, w: pw, h: ph };
      const X = k => x0 + k / KPM * pw, Y = k => y0 + ph - k / KIM * ph;
      // vùng ổn định: Ki < Kd·Kp
      ctx.fillStyle = rgba(COL.c3, 0.18); ctx.beginPath(); ctx.moveTo(X(0), Y(0));
      const kEnd = Math.min(KPM, KIM / Math.max(kd, 1e-6)); ctx.lineTo(X(kEnd), Y(kd * kEnd)); if (kEnd < KPM) ctx.lineTo(X(KPM), Y(KIM)); ctx.lineTo(X(KPM), Y(0)); ctx.closePath(); ctx.fill();
      ctx.fillStyle = rgba(COL.red, 0.07); ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(kEnd), Y(kd * kEnd)); if (kEnd < KPM) ctx.lineTo(X(KPM), Y(KIM)); ctx.lineTo(X(0), Y(KIM)); ctx.closePath(); ctx.fill();
      line(ctx, X(0), Y(0), X(kEnd), Y(kd * kEnd), COL.c4, 2);
      ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.strokeRect(x0, y0, pw, ph);
      [0, 20, 40, 60].forEach(k => label(ctx, String(k), X(k), y0 + ph + 14, { align: "center", size: 10.5 }));
      [0, 50, 100].forEach(k => label(ctx, String(k), x0 - 6, Y(k), { align: "right", base: "middle", size: 10.5 }));
      label(ctx, "Kp →", x0 + pw, y0 + ph + 28, { align: "right", size: 11, color: COL.c1, weight: 600 });
      label(ctx, "Ki", x0 - 6, y0 - 6, { align: "right", size: 11, color: COL.c3, weight: 600 });
      label(ctx, "ổn định", X(KPM) - 8, Y(4) - 6, { align: "right", size: 12, color: COL.c3, weight: 700 });
      label(ctx, "không ổn định", X(2) + 6, Y(KIM) + 16, { size: 12, color: COL.red, weight: 700 });
      const stable = kd > 0 && ki > 0 && kd * kp > ki || (ki === 0 && kd > 0);
      dot(ctx, X(kp), Y(ki), 8, stable ? COL.c3 : COL.red, COL.ink, 2);
      // nghiệm
      const R = roots(kd, kp, ki);
      const rx0 = nar ? x0 : x0 + pw + 50, ry0 = nar ? y0 + ph + 48 : y0, rw = nar ? (w - x0 - 16) * 0.42 : (w - rx0 - 14) * 0.42, rh = nar ? h - ry0 - 30 : h - ry0 - 40;
      const RS = 9, RX = x => rx0 + (x + RS * 0.9) / (RS * 1.2) * rw, RY = y => ry0 + rh / 2 - y / RS * rh / 2;
      ctx.fillStyle = rgba(COL.red, 0.07); ctx.fillRect(RX(0), ry0, rx0 + rw - RX(0), rh);
      ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.strokeRect(rx0, ry0, rw, rh);
      line(ctx, rx0, RY(0), rx0 + rw, RY(0), COL.grid, 1); line(ctx, RX(0), ry0, RX(0), ry0 + rh, COL.muted, 1.4);
      label(ctx, "nghiệm s", rx0, ry0 - 6, { size: 11, weight: 600 });
      label(ctx, "Re", rx0 + rw - 2, RY(0) - 5, { align: "right", size: 10 }); label(ctx, "Im", RX(0) + 4, ry0 + 11, { size: 10 });
      R.forEach(([x, y]) => { const px = clamp(RX(x), rx0 + 4, rx0 + rw - 4), py = clamp(RY(y), ry0 + 4, ry0 + rh - 4);
        ctx.strokeStyle = x < 0 ? COL.c3 : COL.red; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(px - 5, py - 5); ctx.lineTo(px + 5, py + 5); ctx.moveTo(px + 5, py - 5); ctx.lineTo(px - 5, py + 5); ctx.stroke(); });
      // phản ứng
      const qx0 = rx0 + rw + 34, qw = (nar ? w : w) - qx0 - 12;
      const { X: TX, Y: TY } = frame(ctx, qx0, ry0, qw, rh, { t0: 0, t1: 8, lo: -0.5, hi: 2, ticks: [0, 1, 2], fmt: v => String(v) });
      line(ctx, qx0, TY(1), qx0 + qw, TY(1), COL.c2, 1.4, [5, 4]);
      ctx.save(); ctx.beginPath(); ctx.rect(qx0, ry0, qw, rh); ctx.clip(); curve(ctx, resp, TX, TY, stable ? COL.ink : COL.red, 2.2); ctx.restore();
      label(ctx, "độ cao sau khi đổi đích", qx0, ry0 - 6, { size: 11, weight: 600 });
      label(ctx, "8 s", qx0 + qw, ry0 + rh + 14, { align: "right", size: 10 });
      setHTML($("w4-stat"), `Kp = ${vn(kp, 1)}, Ki = ${vn(ki, 1)} · Kd·Kp = ${vn(kd * kp, 0)} ${kd * kp > ki ? "&gt;" : "&lt;"} Ki · ` +
        (stable ? '<span style="color:var(--c3)">ổn định</span>' : '<span style="color:var(--red)">không ổn định</span>'));
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step() { draw(); } });
    onTheme(draw);
  })();

  /* ======================================================
     5. Ziegler–Nichols trên đối tượng 1/(s+1)³
     ====================================================== */
  (() => {
    const cv = $("zn-cv"); if (!cv) return;
    const fit = fitH(cv, 340, 320); fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    const TEND = 30, KU = 8, TU = TAU / Math.sqrt(3);
    let gains = [4, 0, 0], cur = null, prev = null, shown = 0, label0 = "";
    function simulate(kp, ki, kd) {
      const out = []; let x = [0, 0, 0], I = 0; const dt = 0.002;
      for (let k = 0; k * dt <= TEND; k++) { const y = x[2], e = 1 - y, dy = x[1] - x[2], u = kp * e + ki * I - kd * dy; I += e * dt;
        x = [x[0] + (u - x[0]) * dt, x[1] + (x[0] - x[1]) * dt, x[2] + (x[1] - x[2]) * dt]; if (k % 10 === 0) out.push([k * dt, x[2]]); }
      return out;
    }
    function run(g, name) { prev = cur; gains = g; cur = simulate(...g); shown = 0; label0 = name; }
    const kpEl = $("w5-kp");
    bindRange("w5-kp", v => vn(v, 1), v => { run([v, 0, 0], "chỉ P"); });
    $("w5-zn").addEventListener("click", () => run([0.6 * KU, 1.2 * KU / TU, 0.075 * KU * TU], "Ziegler–Nichols"));
    $("w5-p").addEventListener("click", () => run([+kpEl.value, 0, 0], "chỉ P"));
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const x0 = 40, y0 = 20, pw = w - x0 - 14, ph = h - 64;
      const { X, Y } = frame(ctx, x0, y0, pw, ph, { t0: 0, t1: TEND, lo: -0.5, hi: 2.5, ticks: [0, 1, 2], fmt: v => String(v) });
      line(ctx, x0, Y(1), x0 + pw, Y(1), COL.c2, 1.4, [6, 4]);
      [0, 10, 20, 30].forEach(t => label(ctx, t + " s", X(t), y0 + ph + 14, { align: "center", size: 10.5 }));
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, pw, ph); ctx.clip();
      if (prev) curve(ctx, prev, X, Y, rgba(COL.muted, 0.45), 1.6);
      if (cur) curve(ctx, cur.filter(p => p[0] <= shown), X, Y, label0 === "chỉ P" ? COL.c1 : COL.c4, 2.4);
      ctx.restore();
      label(ctx, `${label0}: Kp = ${vn(gains[0], 2)}, Ki = ${vn(gains[1], 2)}, Kd = ${vn(gains[2], 2)}`, x0 + 8, y0 + 14, { size: 11.5, weight: 600, color: label0 === "chỉ P" ? COL.c1 : COL.c4 });
      if (cur) { const mx = Math.max(...cur.map(p => p[1])), tail = cur.filter(p => p[0] > TEND - 8).map(p => p[1]), amp = Math.max(...tail) - Math.min(...tail);
        const head = cur.filter(p => p[0] > 8 && p[0] < 16).map(p => p[1]), amp0 = Math.max(...head) - Math.min(...head);
        let s = `vọt lố ${vn((mx - 1) * 100, 0)}%`;
        if (label0 === "chỉ P") s += amp > amp0 * 1.15 && amp > 0.05 ? " · dao động lớn dần" : amp > 0.05 && amp > amp0 * 0.85 ? " · dao động đều: đã tới Ku" : " · dao động tắt dần";
        else s += ` · cuối cùng ${vn(cur[cur.length - 1][1], 3)}`;
        setHTML($("w5-stat"), s); }
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) { shown = Math.min(TEND, shown + dt * 8); draw(); } });
    onTheme(draw);
  })();
});
