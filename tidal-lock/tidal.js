/* ==========================================================
   Khoá thuỷ triều — các widget
   1. Mặt Trăng tự quay bao nhiêu vòng thì luôn thấy một mặt
   2. trường lực thuỷ triều, 1/d² và 1/d³
   3. chỗ phồng đi lệch, mô men đưa ω về n
   4. ngân sách mô men động lượng Trái Đất – Mặt Trăng
   5. Sao Thuỷ và cộng hưởng 3:2
   Quy ước màu: ω xanh dương · n xanh lá · d tím · lực thuỷ triều cam
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\cw": "\\htmlClass{sym sym-w}{\\omega}",
    "\\cn": "\\htmlClass{sym sym-n}{n}",
    "\\cd": "\\htmlClass{sym sym-d}{d}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, arrow, label, rgba, btnGroup, bindRange } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 1) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const vnk = x => Math.round(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const disc = (ctx, x, y, r, fill, lineC, lw = 1.5) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (lineC) { ctx.strokeStyle = lineC; ctx.lineWidth = lw; ctx.stroke(); } };
  const seg = (ctx, x0, y0, x1, y1, col, lw = 1.5, dash) => { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); };
  const earthFill = () => rgba(COL.c1, 0.16), moonFill = () => rgba(COL.muted, 0.22);

  /* ---------- 1. quay bao nhiêu vòng thì luôn thấy một mặt ---------- */
  (() => {
    const cv = $("face-cv"), C = makeCanvas(cv), ctx = C.ctx, fit = fitH(cv, 420, 340);
    let spin = 1, th = 0;
    btnGroup("#w-face [data-spin]", "spin", v => { spin = +v; th = 0; });
    function moon(x, y, r, phi, alpha = 1) {
      ctx.save(); ctx.globalAlpha = alpha;
      disc(ctx, x, y, r, moonFill(), COL.muted, 1.2);
      // nửa sáng / tối không quan trọng ở đây: chỉ đánh dấu miệng núi lửa
      disc(ctx, x + Math.cos(phi) * r * 0.62, y + Math.sin(phi) * r * 0.62, r * 0.3, COL.red);
      ctx.restore();
    }
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560, cx = nar ? w / 2 : w * 0.36, cy = nar ? h * 0.38 : h / 2, R = Math.min(nar ? w * 0.36 : w * 0.26, (nar ? h * 0.33 : h * 0.4));
      ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      disc(ctx, cx, cy, R * 0.2, earthFill(), COL.c1, 1.6);
      label(ctx, "Trái Đất", cx, cy + R * 0.2 + 14, { align: "center", size: 11, color: COL.c1, weight: 600 });
      // các vị trí mờ trong cùng một vòng quỹ đạo
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8; moon(cx + R * Math.cos(a), cy - R * Math.sin(a), R * 0.085, -(PI + spin * a), 0.28); }
      const mx = cx + R * Math.cos(th), my = cy - R * Math.sin(th), phi = -(PI + spin * th);
      seg(ctx, cx, cy, mx, my, rgba(COL.c4, 0.5), 1.2, [3, 4]);
      moon(mx, my, R * 0.12, phi);
      // khung nhìn từ Trái Đất
      const vx = nar ? w / 2 : w * 0.82, vy = nar ? h - 72 : h / 2, vr = nar ? 44 : Math.min(62, w * 0.08);
      label(ctx, "nhìn từ Trái Đất", vx, vy - vr - 14, { align: "center", size: 11, weight: 600 });
      disc(ctx, vx, vy, vr, moonFill(), COL.muted, 1.4);
      const al = (spin - 1) * th; // góc của miệng núi lửa so với hướng nhìn
      if (Math.cos(al) > 0) { ctx.save(); ctx.beginPath(); ctx.arc(vx, vy, vr, 0, TAU); ctx.clip();
        const px = vx + Math.sin(al) * vr * 0.62, sx = Math.max(0.15, Math.cos(al));
        ctx.beginPath(); ctx.ellipse(px, vy, vr * 0.3 * sx, vr * 0.3, 0, 0, TAU); ctx.fillStyle = COL.red; ctx.fill(); ctx.restore(); }
      else label(ctx, "(ở mặt kia)", vx, vy + 4, { align: "center", size: 11 });
      const orb = th / TAU;
      const msg = spin === 1 ? "luôn thấy một mặt" : spin === 0 ? "không tự quay: thấy lần lượt mọi mặt" : "mặt hướng về Trái Đất thay đổi";
      setHTML($("w1-stat"), `quỹ đạo ${vn(orb, 2)} vòng · tự quay ${vn(spin * orb, 2)} vòng · ${msg}`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) { th += dt * TAU / 10; if (th > TAU * 2) th -= TAU * 2; draw(); } });
    fit(); C.resize(); draw();
  })();

  /* ---------- 2. trường lực thuỷ triều ---------- */
  (() => {
    const cv = $("field-cv"), C = makeCanvas(cv), ctx = C.ctx, fit = fitH(cv, 470, 360);
    let d = 4, sun = 0; // 0 tắt · 1 cùng phía · 2 vuông góc
    const sunBtn = $("w2-sun"), SUNTXT = ["Thêm Mặt Trời", "Mặt Trời: cùng hàng (triều cường)", "Mặt Trời: vuông góc (triều kém)"];
    sunBtn.addEventListener("click", () => { sun = (sun + 1) % 3; sunBtn.textContent = SUNTXT[sun]; sunBtn.classList.toggle("on", sun > 0); draw(); });
    // gia tốc thuỷ triều đúng (không xấp xỉ), đơn vị bán kính Trái Đất; chuẩn hoá theo d = 4
    const tide = (x, y) => { const dx = d - x, dy = -y, r3 = Math.pow(dx * dx + dy * dy, 1.5);
      let ax = dx / r3 - 1 / (d * d), ay = dy / r3;
      if (sun) { const k = 0.46 / 64, s = sun === 1 ? [2 * x, -y] : [-x, 2 * y]; ax += k * s[0]; ay += k * s[1]; }
      return [ax * 64, ay * 64]; };
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560, fh = nar ? h * 0.52 : h, fw = nar ? w : w * 0.62;
      const R = Math.min(fw * 0.2, fh * 0.3), cx = nar ? w * 0.4 : fw * 0.42, cy = fh / 2;
      // Mặt Trăng (bên phải, có thể ra ngoài khung)
      const mxp = cx + d * R, mr = R * 0.27;
      if (mxp + mr < fw - 4) { disc(ctx, mxp, cy, mr, moonFill(), COL.muted, 1.2); label(ctx, "Mặt Trăng", mxp, cy + mr + 14, { align: "center", size: 11 }); }
      else { arrow(ctx, fw - 40, cy, 26, 0, COL.muted, 1.6, 7); label(ctx, "Mặt Trăng", fw - 8, cy - 12, { align: "right", size: 11 }); }
      seg(ctx, cx, cy, Math.min(mxp, fw - 40), cy, rgba(COL.c4, 0.55), 1.2, [3, 4]);
      label(ctx, "d = " + vn(d) + " R", (cx + Math.min(mxp, fw - 40)) / 2 + R * 0.4, cy - 8, { align: "center", size: 11, color: COL.c4, weight: 600 });
      if (sun) { const sx = sun === 1 ? 14 : cx, sy = sun === 1 ? cy : 14;
        label(ctx, sun === 1 ? "← Mặt Trời" : "↑ Mặt Trời", sun === 1 ? 6 : cx + 6, sun === 1 ? cy - 10 : 18, { size: 11, color: COL.gold, weight: 600 }); }
      // đại dương phồng (phóng đại)
      const amp = 0.14 * Math.pow(4 / d, 3), sa = sun ? 0.14 * 0.46 * (sun === 1 ? 1 : -1) : 0;
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, c2 = Math.cos(2 * a);
        const rr = R * (1 + 0.5 * (amp + sa) * c2 + (sun === 2 ? 0 : 0)); const x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.closePath(); ctx.fillStyle = rgba(COL.c1, 0.12); ctx.fill(); ctx.strokeStyle = rgba(COL.c1, 0.6); ctx.lineWidth = 1.4; ctx.stroke();
      disc(ctx, cx, cy, R * 0.86, rgba(COL.c3, 0.12), rgba(COL.c3, 0.4), 1);
      // mũi tên
      const sc = R * 0.2;
      [[1, 16], [0.62, 10]].forEach(([rf, n]) => { for (let k = 0; k < n; k++) { const a = k * TAU / n, x = rf * Math.cos(a), y = rf * Math.sin(a), [ax, ay] = tide(x, y);
        arrow(ctx, cx + x * R, cy - y * R, ax * sc, -ay * sc, COL.c2, 1.6, 6); } });
      disc(ctx, cx, cy, 2.5, COL.ink);
      // đồ thị 1/d² và 1/d³
      const px = nar ? 52 : fw + 44, py = nar ? fh + 30 : 34, pw = nar ? w - 70 : w - fw - 60, ph = nar ? h - fh - 64 : h - 80;
      ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + ph); ctx.lineTo(px + pw, py + ph); ctx.stroke();
      const X = v => px + (v - 2) / 6 * pw, Y = v => py + ph - v * ph;
      [[2, COL.c4, "lực hút ∝ 1/d²"], [3, COL.c2, "thuỷ triều ∝ 1/d³"]].forEach(([p, col, nm], i) => {
        ctx.beginPath(); for (let j = 0; j <= 80; j++) { const v = 2 + j / 80 * 6, y = Math.pow(2 / v, p); j ? ctx.lineTo(X(v), Y(y)) : ctx.moveTo(X(v), Y(y)); }
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); disc(ctx, X(d), Y(Math.pow(2 / d, p)), 4, col);
        label(ctx, nm, px + pw, py + 4 + i * 16, { align: "right", size: 11, color: col, weight: 600 }); });
      seg(ctx, X(d), py, X(d), py + ph, COL.line, 1, [3, 3]);
      [2, 4, 6, 8].forEach(v => label(ctx, String(v), X(v), py + ph + 14, { align: "center", size: 10.5 }));
      label(ctx, "d (bán kính)", px + pw, py + ph + 28, { align: "right", size: 10.5 });
      label(ctx, "1", px - 6, Y(1) + 4, { align: "right", size: 10.5 }); label(ctx, "0", px - 6, Y(0) + 4, { align: "right", size: 10.5 });
      const g2 = Math.pow(4 / d, 2), g3 = Math.pow(4 / d, 3);
      setHTML($("w2-stat"), `so với d = 4: lực hút ×${vn(g2, 2)} · thuỷ triều ×${vn(g3, 2)}`);
    }
    bindRange("w2-d", v => vn(v) + " R", v => { d = v; draw(); });
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step() {} });
    addEventListener("themechange", draw);
    fit(); C.resize(); draw();
  })();

  /* ---------- 3. chỗ phồng đi lệch và mô men ---------- */
  (() => {
    const cv = $("torque-cv"), C = makeCanvas(cv), ctx = C.ctx, fit = fitH(cv, 500, 360);
    const N = 0.55; // tốc độ quỹ đạo của vệ tinh (rad/s trên màn hình)
    let k = 1, w0 = 4, st, hist;
    const reset = () => { st = { t: 0, w: w0 * N, sp: 0, th: 0, ok: 0 }; hist = []; };
    reset();
    btnGroup("#w-torque [data-w0]", "w0", v => { w0 = +v; reset(); });
    bindRange("w3-k", v => vn(v), v => k = v);
    const lag = () => 0.38 * Math.tanh(0.9 * (st.w - N) / N); // góc lệch δ của chỗ phồng
    function sim(dt) { const d = lag(); st.w += -k * 0.6 * N * Math.sin(2 * d) * dt; st.sp += st.w * dt; st.th += N * dt; st.t += dt; }
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560, sh = nar ? h * 0.6 : h, sw = nar ? w : w * 0.5;
      const cx = sw / 2, cy = sh / 2, R = Math.min(sw, sh) * 0.17, D = Math.min(sw, sh) * 0.4;
      const sx = cx + D * Math.cos(st.th), sy = cy - D * Math.sin(st.th), d = lag(), ba = st.th + d;
      ctx.strokeStyle = COL.line; ctx.setLineDash([4, 5]); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, D, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      // chỗ phồng
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-ba); ctx.beginPath(); ctx.ellipse(0, 0, R * 1.32, R * 0.9, 0, 0, TAU);
      ctx.fillStyle = rgba(COL.c1, 0.14); ctx.fill(); ctx.strokeStyle = rgba(COL.c1, 0.55); ctx.lineWidth = 1.3; ctx.stroke(); ctx.restore();
      disc(ctx, cx, cy, R, rgba(COL.c3, 0.14), rgba(COL.c3, 0.5), 1.2);
      seg(ctx, cx, cy, sx, sy, COL.c4, 1.5, [5, 4]);
      seg(ctx, cx - R * 1.5 * Math.cos(ba), cy + R * 1.5 * Math.sin(ba), cx + R * 1.5 * Math.cos(ba), cy - R * 1.5 * Math.sin(ba), rgba(COL.c1, 0.5), 1);
      disc(ctx, cx + R * 0.8 * Math.cos(st.sp), cy - R * 0.8 * Math.sin(st.sp), 4.5, COL.c1);
      disc(ctx, sx, sy, R * 0.32, moonFill(), COL.muted, 1.2);
      // mô men: cung mũi tên quanh hành tinh
      const tq = -Math.sin(2 * d) * k;
      if (Math.abs(tq) > 0.02) { const r = R * 1.62, a0 = st.th + PI * 0.55, span = clamp(Math.abs(tq) * 2.2, 0.25, 1.2) * Math.sign(tq);
        ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(cx, cy, r, -a0, -(a0 + span), span > 0); ctx.stroke();
        const ae = a0 + span, ex = cx + r * Math.cos(ae), ey = cy - r * Math.sin(ae), tx = -Math.sin(ae) * Math.sign(span), ty = -Math.cos(ae) * Math.sign(span);
        arrow(ctx, ex - tx * 2, ey - ty * 2, tx * 4, ty * 4, COL.c2, 2.4, 9);
        label(ctx, tq < 0 ? "hãm" : "kéo nhanh", cx + (r + 16) * Math.cos(a0 + span / 2), cy - (r + 16) * Math.sin(a0 + span / 2), { align: "center", base: "middle", size: 11.5, color: COL.c2, weight: 700 }); }
      // đồ thị ω/n
      const px = nar ? 46 : sw + 40, py = nar ? sh + 18 : 30, pw = nar ? w - 60 : w - sw - 56, ph = nar ? h - sh - 50 : h - 74, WIN = 40;
      const t1 = Math.max(WIN, st.t), t0 = t1 - WIN, lo = -1, hi = 4.5;
      const X = t => px + (t - t0) / WIN * pw, Y = v => py + ph - (v - lo) / (hi - lo) * ph;
      ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + ph); ctx.lineTo(px + pw, py + ph); ctx.stroke();
      [-1, 0, 1, 2, 3, 4].forEach(v => { seg(ctx, px, Y(v), px + pw, Y(v), COL.grid, 1); label(ctx, vn(v, 0), px - 6, Y(v) + 4, { align: "right", size: 10.5 }); });
      seg(ctx, px, Y(1), px + pw, Y(1), COL.c3, 1.4, [6, 4]);
      label(ctx, "đồng bộ ω = n", px + pw - 4, Y(1) - 6, { align: "right", size: 11, color: COL.c3, weight: 600 });
      label(ctx, "ω / n", px - 6, py - 10, { align: "right", size: 11, color: COL.c1, weight: 600 });
      ctx.beginPath(); hist.forEach((q, i) => { const x = X(q[0]), y = Y(clamp(q[1], lo, hi)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.4; ctx.stroke();
      label(ctx, "thời gian →", px + pw, py + ph + 16, { align: "right", size: 10.5 });
      const r = st.w / N;
      setHTML($("w3-stat"), `ω/n = ${vn(r, 2)} · ${Math.abs(r - 1) < 0.01 ? "đã khoá" : r > 1 ? "quay nhanh hơn: bị hãm" : "quay chậm hơn: được kéo nhanh lên"}`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) {
      for (let i = 0; i < 8; i++) sim(dt / 8);
      hist.push([st.t, st.w / N]); while (hist.length && hist[0][0] < st.t - 40) hist.shift();
      if (Math.abs(st.w / N - 1) < 0.005) { st.ok += dt; if (st.ok > 6) reset(); }
      draw(); } });
    fit(); C.resize(); draw();
  })();

  /* ---------- 4. ngân sách mô men động lượng ---------- */
  (() => {
    const cv = $("budget-cv"), C = makeCanvas(cv), ctx = C.ctx, fit = fitH(cv, 520, 380);
    const G = 6.674e-11, Me = 5.972e24, Mm = 7.342e22, Re = 6.371e6, A0 = 3.844e8, Mt = Me + Mm, mu = Me * Mm / Mt;
    const I = 0.3307 * Me * Re * Re, W0 = TAU / 86164;
    const Lorb = a => mu * Math.sqrt(G * Mt * a * A0), L = I * W0 + Lorb(1);
    const om = a => (L - Lorb(a)) / I / W0, nn = a => Math.sqrt(G * Mt / Math.pow(a * A0, 3)) / W0; // theo đơn vị "vòng mỗi ngày hôm nay"
    // nghiệm đồng bộ
    const f = a => om(a) - nn(a), bis = (lo, hi) => { for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; (f(lo) * f(m) <= 0) ? hi = m : lo = m; } return (lo + hi) / 2; };
    const aIn = bis(0.01, 0.2), aOut = bis(1.2, 1.4515);
    const el = $("w4-a"); el.max = String(+(aOut + 0.002).toFixed(3));
    let a = 1;
    $("w4-now").addEventListener("click", () => { el.value = 1; el.dispatchEvent(new Event("input")); });
    $("w4-end").addEventListener("click", () => { el.value = aOut; el.dispatchEvent(new Event("input")); });
    const per = r => { const hrs = 23.934 / r; return hrs < 72 ? vn(hrs, 1) + " giờ" : vn(hrs / 24, 1) + " ngày"; };
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      $("w4-a-out").textContent = vnk(a * 384400) + " km";
      const nar = w < 560, px = 54, py = 24, pw = w - px - 18, ph = h - (nar ? 150 : 128);
      const xmax = 1.55, X = v => px + v / xmax * pw, ly0 = -2, ly1 = 1, Y = v => py + ph - (Math.log10(v) - ly0) / (ly1 - ly0) * ph;
      ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + ph); ctx.lineTo(px + pw, py + ph); ctx.stroke();
      [[0.01, "0,01"], [0.1, "0,1"], [1, "1"], [10, "10"]].forEach(([v, s]) => { seg(ctx, px, Y(v), px + pw, Y(v), COL.grid, 1); label(ctx, s, px - 6, Y(v) + 4, { align: "right", size: 10.5 }); });
      [0, 0.5, 1, 1.5].forEach(v => label(ctx, vn(v, 1).replace(",0", ""), X(v), py + ph + 14, { align: "center", size: 10.5 }));
      label(ctx, "khoảng cách / khoảng cách hôm nay", px + pw, py + ph + 28, { align: "right", size: 10.5 });
      label(ctx, "vòng / ngày hôm nay", px + 4, py - 8, { size: 10.5 });
      const plot = (fn, col, lw, from) => { ctx.beginPath(); let s = false;
        for (let i = 0; i <= 300; i++) { const v = from + (aOut + 0.003 - from) * i / 300, y = fn(v); if (!(y > 0)) continue; const yy = Y(clamp(y, 0.006, 14));
          s ? ctx.lineTo(X(v), yy) : (ctx.moveTo(X(v), yy), s = true); } ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); };
      plot(om, COL.c1, 2.4, 0.02); plot(nn, COL.c3, 2.4, 0.02);
      label(ctx, "ω Trái Đất tự quay", X(0.55), Y(om(0.55)) - 8, { size: 11.5, color: COL.c1, weight: 700 });
      label(ctx, "n Mặt Trăng quanh Trái Đất", X(0.5), Y(nn(0.5)) + 24, { size: 11.5, color: COL.c3, weight: 700 });
      [[aIn, "không bền"], [aOut, "khoá: 47 ngày"]].forEach(([v, s], i) => { disc(ctx, X(v), Y(nn(v)), 5, COL.faint, COL.ink, 1.6);
        label(ctx, s, X(v) + (i ? -8 : 8), Y(nn(v)) - 10, { align: i ? "right" : "left", size: 11, weight: 600, color: COL.ink }); });
      seg(ctx, X(1), py, X(1), py + ph, COL.line, 1, [2, 3]); label(ctx, "hôm nay", X(1) + 4, py + 12, { size: 10.5 });
      seg(ctx, X(a), py, X(a), py + ph, COL.c4, 1.6);
      disc(ctx, X(a), Y(om(a)), 5, COL.c1); disc(ctx, X(a), Y(nn(a)), 5, COL.c3);
      // thanh chia mô men động lượng
      const fs = I * om(a) * W0 / L, by = h - (nar ? 64 : 46), bw = w - px - 18, bh = 16;
      ctx.fillStyle = rgba(COL.c1, 0.75); ctx.fillRect(px, by, bw * fs, bh); ctx.fillStyle = rgba(COL.c3, 0.55); ctx.fillRect(px + bw * fs, by, bw * (1 - fs), bh);
      label(ctx, "L", px - 8, by + bh - 3, { align: "right", size: 12, weight: 700, color: COL.ink });
      const t1 = `tự quay ${vn(fs * 100, 1)}%`, t2 = `quỹ đạo ${vn(100 - fs * 100, 1)}%`;
      if (nar) { label(ctx, t1, px, by + bh + 16, { size: 11, color: COL.c1, weight: 600 }); label(ctx, t2, px + bw, by + bh + 16, { align: "right", size: 11, color: COL.c3, weight: 600 }); }
      else { label(ctx, t1, px, by - 6, { size: 11, color: COL.c1, weight: 600 }); label(ctx, t2, px + bw, by - 6, { align: "right", size: 11, color: COL.c3, weight: 600 }); }
      setHTML($("w4-stat"), `ngày ${per(om(a))} · tháng ${per(nn(a))}`);
    }
    bindRange("w4-a", null, v => { a = v; draw(); });
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step() {} });
    addEventListener("themechange", draw);
    fit(); C.resize(); draw();
  })();

  /* ---------- 5. Sao Thuỷ 3:2 ---------- */
  (() => {
    const cv = $("merc-cv"), C = makeCanvas(cv), ctx = C.ctx, fit = fitH(cv, 380, 360);
    const E = 0.3; // phóng đại từ 0,206
    let res = 1.5, v = 1, M = 0;
    btnGroup("#w-merc [data-res]", "res", x => { res = +x; M = 0; });
    bindRange("w5-v", x => vn(x) + "×", x => v = x);
    const kep = M => { let e = M; for (let i = 0; i < 12; i++) e -= (e - E * Math.sin(e) - M) / (1 - E * Math.cos(e)); return e; };
    function body(x, y, phi, s, alpha = 1) {
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(-phi);
      ctx.beginPath(); ctx.ellipse(0, 0, s * 1.35, s, 0, 0, TAU); ctx.fillStyle = moonFill(); ctx.fill(); ctx.strokeStyle = COL.muted; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.strokeStyle = COL.c4; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-s * 1.35, 0); ctx.lineTo(s * 1.35, 0); ctx.stroke();
      disc(ctx, s * 1.35, 0, 3.6, COL.red); ctx.restore();
    }
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560, A = Math.min(w * (nar ? 0.44 : 0.3), h * 0.42 / Math.sqrt(1 - E * E)), B = A * Math.sqrt(1 - E * E);
      const ox = (nar ? w / 2 : w * 0.42) + A * E, oy = h / 2 + (nar ? -16 : 0); // ox: vị trí Mặt Trời (tiêu điểm)
      ctx.strokeStyle = COL.line; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(ox - A * E, oy, A, B, 0, 0, TAU); ctx.stroke();
      disc(ctx, ox, oy, 13, rgba(COL.gold, 0.85)); label(ctx, "Mặt Trời", ox, oy + 28, { align: "center", size: 11, color: COL.gold, weight: 600 });
      label(ctx, "cận nhật", Math.min(ox + A * (1 - E), w - 30), oy - 22, { size: 11, align: "center" });
      const posAt = m => { const Ee = kep(((m % TAU) + TAU) % TAU), x = A * (Math.cos(Ee) - E), y = B * Math.sin(Ee); return [ox + x, oy - y, Math.atan2(y, x)]; };
      const Mm = M, [x, y, f] = posAt(Mm), phi = PI + res * Mm, s = Math.min(16, A * 0.08);
      seg(ctx, ox, oy, x, y, rgba(COL.gold, 0.6), 1.2, [4, 4]);
      body(x, y, phi, s);
      // vị trí ở cận nhật lần gần nhất
      const k = Math.floor(Mm / TAU); if (k >= 1) { const [x0, y0] = posAt(k * TAU); body(x0, y0, PI + res * k * TAU, s, 0.3); }
      const orbits = Mm / TAU, spins = res * Mm / TAU;
      setHTML($("w5-stat"), `đi ${vn(orbits, 2)} vòng quỹ đạo · tự quay ${vn(spins, 2)} vòng`);
      if (!nar) label(ctx, res === 1.5 ? "mỗi lần qua cận nhật, trục dài chĩa vào Mặt Trời, hai đầu luân phiên" : "đầu đỏ luôn gần hướng Mặt Trời, chỉ lắc nhẹ", nar ? w / 2 : w * 0.42, h - 10, { align: "center", size: 11 });
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) { M += dt * v * TAU / 7; if (M > TAU * 4) M -= TAU * 4; draw(); } });
    fit(); C.resize(); draw();
  })();
});
