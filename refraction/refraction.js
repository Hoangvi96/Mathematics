/* ==========================================================
   Khúc xạ ánh sáng — các mô phỏng
   1. nhìn xuống bể nước (độ sâu biểu kiến, thìa gãy)
   2. đỉnh sóng đi vào môi trường chậm (Huygens, hai tam giác)
   3. giản đồ vectơ sóng (bảo toàn k song song)
   4. người cứu hộ (nguyên lý Fermat)
   5. phản xạ toàn phần + Fresnel
   6. tia qua giọt mưa (cầu vồng)
   7. ảo ảnh trên đường nóng
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\ci": "\\htmlClass{sym sym-i}{i}",
    "\\cr": "\\htmlClass{sym sym-r}{r}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange, arrow } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 2) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const rad = d => d * PI / 180, deg = r => r * 180 / PI;
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.draw(C.ctx, C.w, C.h, 0); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h, dt); } });
    fit(); C.resize(); return C;
  }
  const pos = (cv, e) => { const R = cv.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; };
  const line = (ctx, x1, y1, x2, y2, col, lw = 1.5, dash = null) => {
    ctx.strokeStyle = col; ctx.lineWidth = lw; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); if (dash) ctx.setLineDash([]);
  };
  const arc = (ctx, x, y, r, a0, a1, col, lw = 1.5) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, r, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke(); };
  const dot = (ctx, x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  // tỉ lệ phản xạ Fresnel cho ánh sáng không phân cực
  function fresnel(n1, n2, i) {
    const s = n1 / n2 * Math.sin(i); if (s >= 1) return 1;
    const t = Math.asin(s), ci = Math.cos(i), ct = Math.cos(t);
    const rs = ((n1 * ci - n2 * ct) / (n1 * ci + n2 * ct)) ** 2, rp = ((n1 * ct - n2 * ci) / (n1 * ct + n2 * ci)) ** 2;
    return (rs + rp) / 2;
  }
  function eye(ctx, x, y, dir) {        // con mắt nhỏ, nhìn theo hướng dir (rad, góc canvas)
    ctx.save(); ctx.translate(x, y); ctx.rotate(dir);
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.5; ctx.fillStyle = COL.grid;
    ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(0, -8, 9, 0); ctx.quadraticCurveTo(0, 8, -9, 0); ctx.fill(); ctx.stroke();
    dot(ctx, 3, 0, 3, COL.ink); ctx.restore();
  }
  const medName = n => Math.abs(n - 1) < 0.005 ? "không khí" : Math.abs(n - 1.33) < 0.005 ? "nước" : Math.abs(n - 1.5) < 0.005 ? "thuỷ tinh" : Math.abs(n - 2.42) < 0.005 ? "kim cương" : "";

  /* ---------- 1. bể nước ---------- */
  (() => {
    const n = 1.33; let beta = rad(35), obj = "coin";
    bindRange("w1-b", v => vn(v, v % 1 ? 1 : 0) + "°", v => { beta = rad(v); });
    btnGroup("#w-tank [data-obj]", "obj", v => { obj = v; });
    canvas("tank-cv", [360, 380], {
      draw(ctx, w, h) {
        const sY = Math.round(h * 0.4), bY = h - 22, H = bY - sY, L0 = 10, R0 = w - 10;
        const sb = Math.sin(beta), cb = Math.cos(beta), al = Math.asin(sb / n), ca = Math.cos(al);
        const c = cb ** 3 / (n * ca ** 3);       // độ sâu ảnh / độ sâu thật
        ctx.fillStyle = rgba(COL.c1, 0.13); ctx.fillRect(L0, sY, R0 - L0, bY - sY);
        line(ctx, L0, sY, R0, sY, COL.c1, 2);
        ctx.strokeStyle = COL.axis; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(L0, sY - 18); ctx.lineTo(L0, bY); ctx.lineTo(R0, bY); ctx.lineTo(R0, sY - 18); ctx.stroke();
        label(ctx, "nước, n = 1,33", R0 - 8, bY - 8, { size: 11.5, color: COL.c1, align: "right" });
        label(ctx, "không khí", L0 + 8, 16, { size: 11.5 });
        if (obj === "coin") {
          const xO = L0 + (w < 520 ? 0.16 : 0.22) * (R0 - L0), yO = bY - 6;
          const X = xO + (yO - sY) * Math.tan(al), d = (yO - sY) * c, Ix = X - d * Math.tan(beta), Iy = sY + d;
          const Lr = Math.min((sY - 14) / Math.max(cb, 1e-6), (R0 - 14 - X) / Math.max(sb, 1e-6));
          line(ctx, X, sY - 40, X, sY + 40, COL.axis, 1, [3, 3]);
          for (let k = -2; k <= 2; k++) {
            const a = al + rad(1.1) * k, s = n * Math.sin(a); if (s >= 1 || a < -PI / 2) continue;
            const b = Math.asin(s), Xk = xO + (yO - sY) * Math.tan(a);
            line(ctx, xO, yO, Xk, sY, rgba(COL.c2, 0.85), 1.4);
            line(ctx, Xk, sY, Xk + Lr * Math.sin(b), sY - Lr * Math.cos(b), rgba(COL.c2, 0.85), 1.4);
            line(ctx, Xk, sY, Xk - d * Math.tan(b), sY + d, rgba(COL.c2, 0.6), 1, [4, 4]);
          }
          dot(ctx, xO, yO, 6, COL.gold); ctx.strokeStyle = COL.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(xO, yO, 6, 0, TAU); ctx.stroke();
          ctx.strokeStyle = COL.gold; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(Ix, Iy, 6, 0, TAU); ctx.stroke();
          label(ctx, "vật", xO, yO - 11, { size: 11.5, align: "center", color: COL.ink, weight: 600 });
          label(ctx, "ảnh", Ix - 10, Iy + 4, { size: 11.5, align: "right", color: COL.gold, weight: 700 });
          eye(ctx, X + Lr * sb, sY - Lr * cb, Math.atan2(cb, -sb));
          if (beta > rad(3)) { arc(ctx, X, sY, 26, -PI / 2, -PI / 2 + beta, COL.c4, 1.5); label(ctx, "góc nhìn", X - 6, sY - 30, { size: 11, color: COL.c4, align: "right" }); }
        } else {
          // thìa: từ điểm trên không khí xuống đáy
          const x1 = L0 + 0.18 * (R0 - L0), y1 = sY - 0.75 * sY, x2 = L0 + 0.62 * (R0 - L0), y2 = bY - 4;
          const te = (sY - y1) / (y2 - y1), xe = x1 + te * (x2 - x1);
          ctx.lineCap = "round";
          line(ctx, x1, y1, xe, sY, COL.c2, 5);
          line(ctx, xe, sY, x2, y2, rgba(COL.ink, 0.35), 2, [5, 5]);
          ctx.strokeStyle = COL.c2; ctx.lineWidth = 5; ctx.beginPath();
          for (let k = 0; k <= 40; k++) {
            const t = te + (1 - te) * k / 40, xp = x1 + t * (x2 - x1), yp = y1 + t * (y2 - y1) - sY;
            const X = xp + yp * Math.tan(al), d = yp * c, ix = X - d * Math.tan(beta), iy = sY + d;
            k ? ctx.lineTo(ix, iy) : ctx.moveTo(ix, iy);
          }
          ctx.stroke(); ctx.lineCap = "butt";
          const Le = Math.min((sY - 14) / Math.max(cb, 1e-6), (R0 - 14 - xe) / Math.max(sb, 1e-6)) * 0.9;
          line(ctx, xe, sY, xe + Le * sb, sY - Le * cb, rgba(COL.c4, 0.6), 1.2, [3, 4]);
          eye(ctx, xe + Le * sb, sY - Le * cb, Math.atan2(cb, -sb));
          label(ctx, "thìa thật (nét đứt)", x2 - 6, y2 - 10, { size: 11, align: "right" });
        }
        setHTML($("w1-stat"), `góc nhìn ${vn(deg(beta), 0)}° · ảnh ở độ sâu ${vn(c)}·h · nhìn thẳng: 0,75·h`);
      },
    });
  })();

  /* ---------- 2. đỉnh sóng (Huygens) ---------- */
  (() => {
    let ii = rad(45), n2 = 1.33, tri = false, paused = false, ph = 0;
    bindRange("w2-i", v => vn(v, v % 1 ? 1 : 0) + "°", v => { ii = rad(v); });
    bindRange("w2-n", v => vn(v), v => { n2 = v; });
    $("w2-tri").addEventListener("click", e => { tri = !tri; e.target.classList.toggle("on", tri); });
    $("w2-pause").addEventListener("click", e => { paused = !paused; e.target.classList.toggle("on", paused); e.target.textContent = paused ? "Chạy tiếp" : "Dừng"; });
    canvas("wave-cv", [380, 400], {
      step(dt) { if (!paused) ph += dt * 0.55; },
      draw(ctx, w, h) {
        const Y = Math.round(h * 0.48), cx = w / 2, l1 = clamp(Math.min(w, h) / 8, 26, 56), l2 = l1 / n2;
        const si = Math.sin(ii), ci = Math.cos(ii), sr = si / n2, cr = Math.sqrt(1 - sr * sr), r = Math.asin(sr);
        const D = Math.hypot(w, h), phi = ph % 1;
        ctx.fillStyle = rgba(COL.c1, 0.06 + 0.08 * (n2 - 1)); ctx.fillRect(0, Y, w, h - Y);
        const AB = si > 0.05 ? l1 / si : Infinity;
        const crests = (top) => {
          const lam = top ? l1 : l2, ux = top ? si : sr, uy = top ? ci : cr, K = Math.ceil(D / lam) + 1;
          ctx.save(); ctx.beginPath(); top ? ctx.rect(0, 0, w, Y) : ctx.rect(0, Y, w, h - Y); ctx.clip();
          for (let k = -K; k <= K; k++) {
            const c = lam * (k + phi), qx = cx + ux * c, qy = Y + uy * c;
            const bold = tri && isFinite(AB) && (top ? k === -1 : k === 0);
            line(ctx, qx - D * uy, qy + D * ux, qx + D * uy, qy - D * ux, bold ? COL.c1 : rgba(COL.c1, 0.6), bold ? 3.2 : 1.8);
          }
          ctx.restore();
        };
        crests(true); crests(false);
        line(ctx, 0, Y, w, Y, COL.ink, 1.5);
        line(ctx, cx, 8, cx, h - 8, COL.axis, 1, [4, 4]);
        const R = Math.min(h * 0.4, w * 0.42);
        arrow(ctx, cx - R * si, Y - R * ci, R * si, R * ci, COL.red, 2.6, 9);
        arrow(ctx, cx, Y, R * 0.95 * sr, R * 0.95 * cr, COL.red, 2.6, 9);
        if (ii > rad(2)) { arc(ctx, cx, Y, 34, -PI / 2 - ii, -PI / 2, COL.c2, 2); label(ctx, "i", cx + 40 * Math.cos(-PI / 2 - ii / 2), Y + 40 * Math.sin(-PI / 2 - ii / 2) + 4, { size: 13, color: COL.c2, weight: 700, align: "center", italic: true });
          arc(ctx, cx, Y, 34, PI / 2 - r, PI / 2, COL.c4, 2); label(ctx, "r", cx + 42 * Math.cos(PI / 2 - r / 2), Y + 42 * Math.sin(PI / 2 - r / 2) + 4, { size: 13, color: COL.c4, weight: 700, align: "center", italic: true }); }
        if (tri) {
          if (!isFinite(AB) || AB > w * 1.2) label(ctx, "góc tới quá nhỏ: AB dài quá khung hình", w / 2, Y - 10, { size: 11.5, align: "center", color: COL.red });
          else {
            const Ax = cx + (phi - 1) * AB, Bx = Ax + AB, Cx = Bx - l1 * si, Cy = Y - l1 * ci, Dx = Ax + l2 * sr, Dy = Y + l2 * cr;
            const tri3 = (p, col) => { ctx.fillStyle = rgba(col, 0.22); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...p[0]); ctx.lineTo(...p[1]); ctx.lineTo(...p[2]); ctx.closePath(); ctx.fill(); ctx.stroke(); };
            tri3([[Ax, Y], [Cx, Cy], [Bx, Y]], COL.c2); tri3([[Ax, Y], [Dx, Dy], [Bx, Y]], COL.c4);
            [["A", Ax, Y, -8, -6], ["B", Bx, Y, 6, -6], ["C", Cx, Cy, -4, -8], ["D", Dx, Dy, -4, 16]].forEach(([s, x, y, ox, oy]) => { dot(ctx, x, y, 3.5, COL.ink); label(ctx, s, x + ox, y + oy, { size: 13, weight: 700, color: COL.ink, align: "center" }); });
            label(ctx, "v₁t", (Cx + Bx) / 2 + 10, (Cy + Y) / 2 - 6, { size: 12.5, color: COL.c2, weight: 700 });
            label(ctx, "v₂t", (Ax + Dx) / 2 - 8, (Y + Dy) / 2 + 4, { size: 12.5, color: COL.c4, weight: 700, align: "right" });
          }
        }
        const nm = medName(n2);
        label(ctx, "n₁ = 1,00 (không khí)", 8, 18, { size: 12, color: COL.ink });
        label(ctx, `n₂ = ${vn(n2)}${nm ? " (" + nm + ")" : ""}`, 8, h - 10, { size: 12, color: COL.ink });
        setHTML($("w2-stat"), `r = ${vn(deg(r), 1)}° · sin i / sin r = ${ii > 0.01 ? vn(si / sr) : "0/0"} = n₂/n₁ · λ₂ = ${vn(1 / n2)}·λ₁`);
      },
    });
  })();

  /* ---------- 3. giản đồ vectơ sóng ---------- */
  (() => {
    let ii = rad(40), n1 = 1, n2 = 1.33;
    bindRange("w3-i", v => vn(v, v % 1 ? 1 : 0) + "°", v => { ii = rad(v); });
    btnGroup("#w-kvec [data-pair]", "pair", v => { [n1, n2] = v.split(",").map(Number); });
    canvas("kvec-cv", [360, 380], {
      draw(ctx, w, h) {
        const O = [w / 2, h / 2], s = Math.min(w * 0.42, h * 0.42) / Math.max(n1, n2), R1 = n1 * s, R2 = n2 * s;
        const si = Math.sin(ii), ci = Math.cos(ii), kp = n1 * si;
        ctx.fillStyle = rgba(COL.c1, 0.05 + 0.06 * (n1 - 1)); ctx.fillRect(0, 0, w, O[1]);
        ctx.fillStyle = rgba(COL.c1, 0.05 + 0.06 * (n2 - 1)); ctx.fillRect(0, O[1], w, h - O[1]);
        ctx.strokeStyle = COL.axis; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(O[0], O[1], R1, PI, TAU); ctx.stroke();
        ctx.beginPath(); ctx.arc(O[0], O[1], R2, 0, PI); ctx.stroke();
        line(ctx, 0, O[1], w, O[1], COL.ink, 1.5);
        line(ctx, O[0], 6, O[0], h - 6, COL.axis, 1, [4, 4]);
        label(ctx, `n₁ = ${vn(n1)}`, O[0] - R1 * 0.71 - 6, O[1] - R1 * 0.71 - 6, { size: 12, align: "right", color: COL.ink });
        label(ctx, `n₂ = ${vn(n2)}`, O[0] - R2 * 0.71 - 6, O[1] + R2 * 0.71 + 14, { size: 12, align: "right", color: COL.ink });
        const xk = O[0] + kp * s;
        line(ctx, xk, O[1] - R1 * ci - 10, xk, h - 8, rgba(COL.ink, 0.55), 1.2, [5, 4]);
        ctx.strokeStyle = rgba(COL.c2, 0.75); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(O[0], O[1]); ctx.lineTo(xk, O[1]); ctx.stroke();
        label(ctx, "n₁ sin i", (O[0] + xk) / 2, O[1] - 8, { size: 11.5, color: COL.c2, align: "center", weight: 700 });
        arrow(ctx, O[0] - R1 * si, O[1] - R1 * ci, R1 * si, R1 * ci, COL.c2, 2.5, 9);
        arrow(ctx, O[0], O[1], R1 * si, -R1 * ci, rgba(COL.muted, 0.8), 1.5, 7);
        label(ctx, "tới", O[0] - R1 * si * 0.55 - 8, O[1] - R1 * ci * 0.55, { size: 11.5, color: COL.c2, align: "right" });
        label(ctx, "phản xạ", O[0] + R1 * si * 0.55 + 8, O[1] - R1 * ci * 0.55, { size: 11, color: COL.muted });
        let txt;
        if (kp <= n2) {
          const sr = kp / n2, cr = Math.sqrt(1 - sr * sr);
          arrow(ctx, O[0], O[1], R2 * sr, R2 * cr, COL.c4, 2.5, 9); dot(ctx, O[0] + R2 * sr, O[1] + R2 * cr, 4, COL.c4);
          label(ctx, "khúc xạ", O[0] + R2 * sr * 0.5 + 8, O[1] + R2 * cr * 0.5 + 12, { size: 11.5, color: COL.c4 });
          txt = `n₁ sin i = ${vn(kp, 3)} · r = ${vn(deg(Math.asin(sr)), 1)}°`;
        } else {
          label(ctx, "Đường đứt không cắt nửa vòng dưới:", w / 2, h - 30, { size: 12, color: COL.red, align: "center", weight: 700 });
          label(ctx, "không có sóng khúc xạ, phản xạ toàn phần", w / 2, h - 13, { size: 12, color: COL.red, align: "center", weight: 700 });
          txt = `n₁ sin i = ${vn(kp, 3)} > n₂ = ${vn(n2)} · phản xạ toàn phần (i_c = ${vn(deg(Math.asin(n2 / n1)), 1)}°)`;
        }
        setHTML($("w3-stat"), txt);
      },
    });
  })();

  /* ---------- 4. người cứu hộ ---------- */
  (() => {
    const a = 20, b = 10, d = 30, v1 = 7; let v2 = 2, xp = 15, target = null, geo = null, drag = false;
    const T = x => Math.hypot(a, x) / v1 + Math.hypot(b, d - x) / v2;
    const opt = () => { let lo = 0, hi = d; for (let k = 0; k < 80; k++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; T(m1) < T(m2) ? hi = m2 : lo = m1; } return (lo + hi) / 2; };
    bindRange("w4-v", v => vn(v, 1) + " m/s", v => { v2 = v; });
    $("w4-opt").addEventListener("click", () => { target = opt(); });
    const cv = $("fermat-cv");
    const setX = e => {
      if (!geo) return; const [px, py] = pos(cv, e);
      if (py < geo.split && px < geo.splitX) xp = clamp((px - geo.X0) / geo.m, 0, d); else xp = clamp((px - geo.pl) / (geo.pr - geo.pl) * d, 0, d);
      target = null;
    };
    cv.addEventListener("pointerdown", e => { drag = true; cv.setPointerCapture(e.pointerId); setX(e); });
    cv.addEventListener("pointermove", e => { if (drag) setX(e); });
    ["pointerup", "pointercancel"].forEach(t => cv.addEventListener(t, () => { drag = false; }));
    canvas("fermat-cv", [460, 400], {
      step(dt) { if (target !== null) { xp += (target - xp) * Math.min(1, dt * 5); if (Math.abs(target - xp) < 1e-3) { xp = target; target = null; } } },
      draw(ctx, w, h) {
        const wide = w >= 620, sw = wide ? w * 0.5 : w, hs = wide ? h : h * 0.56;
        const m = Math.min((sw - 20) / 38, (hs - 16) / 33), X0 = (sw - 38 * m) / 2 + 4 * m, top = 8 + 22 * m;
        const X = x => X0 + x * m, Y = y => top + y * m;
        ctx.fillStyle = rgba(COL.gold, 0.16); ctx.fillRect(X(-4), Y(-22), 38 * m, 22 * m);
        ctx.fillStyle = rgba(COL.c1, 0.16); ctx.fillRect(X(-4), Y(0), 38 * m, 11 * m);
        line(ctx, X(-4), Y(0), X(34), Y(0), COL.c1, 2);
        label(ctx, "cát: chạy 7 m/s", X(-3.5), Y(0) - 7, { size: 11.5, color: COL.gold, weight: 600 });
        label(ctx, `nước: bơi ${vn(v2, 1)} m/s`, X(-3.5), Y(11) - 6, { size: 11.5, color: COL.c1, weight: 600 });
        const L = [X(0), Y(-a)], S = [X(d), Y(b)], P = [X(xp), Y(0)];
        line(ctx, L[0], L[1], S[0], S[1], rgba(COL.muted, 0.5), 1.2, [5, 5]);
        const xo = opt(), Po = [X(xo), Y(0)];
        line(ctx, L[0], L[1], Po[0], Po[1], rgba(COL.c3, 0.55), 1.2, [2, 3]); line(ctx, Po[0], Po[1], S[0], S[1], rgba(COL.c3, 0.55), 1.2, [2, 3]);
        line(ctx, L[0], L[1], P[0], P[1], COL.c2, 2.6); line(ctx, P[0], P[1], S[0], S[1], COL.c2, 2.6);
        line(ctx, P[0], Y(-7), P[0], Y(7), COL.axis, 1, [3, 3]);
        const ia = Math.atan2(xp, a), ra = Math.atan2(d - xp, b);
        if (xp > 0.3) { arc(ctx, P[0], P[1], 20, -PI / 2 - ia, -PI / 2, COL.c2, 1.8); label(ctx, "i", P[0] - 8, P[1] - 24, { size: 12.5, color: COL.c2, weight: 700, italic: true, align: "right" }); }
        if (d - xp > 0.3) { arc(ctx, P[0], P[1], 20, PI / 2 - ra, PI / 2, COL.c4, 1.8); label(ctx, "r", P[0] + 8, P[1] + 30, { size: 12.5, color: COL.c4, weight: 700, italic: true }); }
        dot(ctx, L[0], L[1], 6, COL.c3); label(ctx, "bạn", L[0] + 10, L[1] + 4, { size: 12, color: COL.ink, weight: 600 });
        dot(ctx, S[0], S[1], 6, COL.red); label(ctx, "nạn nhân", S[0] - 10, S[1] + 4, { size: 12, color: COL.red, weight: 600, align: "right" });
        dot(ctx, P[0], P[1], 7, COL.c2); dot(ctx, Po[0], Po[1], 3.5, COL.c3);
        // đồ thị T(x)
        const pl = wide ? sw + 50 : 46, pr = w - 14, pt = wide ? 40 : hs + 22, pb = wide ? h - 40 : h - 26;
        let tmin = T(xo), tmax = Math.max(T(0), T(d)); const lo = tmin - (tmax - tmin) * 0.08, hi = tmax + (tmax - tmin) * 0.05;
        const PX = x => pl + x / d * (pr - pl), PY = t => pb - (t - lo) / (hi - lo) * (pb - pt);
        ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pl, pt); ctx.lineTo(pl, pb); ctx.lineTo(pr, pb); ctx.stroke();
        [0, 10, 20, 30].forEach(x => label(ctx, x + " m", PX(x), pb + 15, { size: 10.5, align: "center" }));
        [tmin, tmax].forEach(t => { line(ctx, pl, PY(t), pr, PY(t), COL.grid, 1); label(ctx, vn(t, 1) + " s", pl - 5, PY(t) + 4, { size: 10.5, align: "right" }); });
        label(ctx, "tổng thời gian T(x)", pl + 6, pt - 6, { size: 11 });
        ctx.strokeStyle = COL.c4; ctx.lineWidth = 2.2; ctx.beginPath(); for (let k = 0; k <= 120; k++) { const x = d * k / 120; k ? ctx.lineTo(PX(x), PY(T(x))) : ctx.moveTo(PX(x), PY(T(x))); } ctx.stroke();
        dot(ctx, PX(xo), PY(tmin), 5, COL.c3); dot(ctx, PX(xp), PY(T(xp)), 6, COL.c2);
        geo = { split: wide ? Infinity : hs + 8, splitX: wide ? sw : Infinity, X0, m, pl, pr };
        const ratio = Math.sin(ia) / Math.sin(ra);
        setHTML($("w4-stat"), `x = ${vn(xp, 1)} m · T = ${vn(T(xp))} s · sin i/sin r = ${d - xp > 0.01 ? vn(ratio) : "∞"} · v₁/v₂ = ${vn(v1 / v2)}${Math.abs(xp - xo) < 0.05 ? ' · <b style="color:' + COL.c3 + '">cực tiểu</b>' : ""}`);
      },
    });
  })();

  /* ---------- 5. phản xạ toàn phần ---------- */
  (() => {
    let ii = rad(35), n1 = 1.33;
    bindRange("w5-i", v => vn(v, 1) + "°", v => { ii = rad(v); });
    btnGroup("#w-tir [data-med]", "med", v => { n1 = +v; });
    canvas("tir-cv", [400, 420], {
      draw(ctx, w, h) {
        const hs = h * 0.58, yI = hs * 0.5, O = [w / 2, yI], R = Math.min(hs * 0.46, w * 0.4);
        const si = Math.sin(ii), ci = Math.cos(ii), s = n1 * si, Rf = fresnel(n1, 1, ii), ic = Math.asin(1 / n1);
        ctx.fillStyle = rgba(COL.c1, 0.08 + 0.06 * (n1 - 1)); ctx.fillRect(0, yI, w, hs - yI);
        line(ctx, 0, yI, w, yI, COL.ink, 1.5); line(ctx, O[0], 6, O[0], hs - 4, COL.axis, 1, [4, 4]);
        label(ctx, "không khí, n = 1,00", 8, 16, { size: 11.5, color: COL.ink });
        label(ctx, `${medName(n1)}, n = ${vn(n1)}`, 8, hs - 8, { size: 11.5, color: COL.ink });
        arrow(ctx, O[0] - R * si, O[1] + R * ci, R * si, -R * ci, COL.red, 2.8, 9);
        const ray = (dx, dy, f) => arrow(ctx, O[0], O[1], dx, dy, rgba(COL.red, 0.15 + 0.85 * f), 0.8 + 4 * f, 9);
        ray(R * si, R * ci, Rf);
        let rTxt;
        if (s < 1) {
          const r = Math.asin(s); ray(R * Math.sin(r), -R * Math.cos(r), 1 - Rf);
          arc(ctx, O[0], O[1], 30, -PI / 2, -PI / 2 + r, COL.c4, 2); label(ctx, "r", O[0] + 36 * Math.cos(-PI / 2 + r / 2) + 2, O[1] + 36 * Math.sin(-PI / 2 + r / 2), { size: 13, color: COL.c4, weight: 700, italic: true });
          rTxt = `r = ${vn(deg(r), 1)}° · phản xạ ${vn(100 * Rf, 1)}% · truyền qua ${vn(100 * (1 - Rf), 1)}%`;
        } else {
          label(ctx, "phản xạ toàn phần", O[0] + 12, yI - 14, { size: 12.5, color: COL.red, weight: 700 });
          rTxt = `i > i_c = ${vn(deg(ic), 1)}° · phản xạ toàn phần (100%)`;
        }
        arc(ctx, O[0], O[1], 30, PI / 2, PI / 2 + ii, COL.c2, 2); label(ctx, "i", O[0] + 38 * Math.cos(PI / 2 + ii / 2) - 2, O[1] + 38 * Math.sin(PI / 2 + ii / 2) + 6, { size: 13, color: COL.c2, weight: 700, italic: true, align: "center" });
        // đồ thị R(i)
        const pl = 44, pr = w - 14, pt = hs + 22, pb = h - 24, PX = a => pl + a / 90 * (pr - pl), PY = v => pb - v * (pb - pt);
        ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pl, pt); ctx.lineTo(pl, pb); ctx.lineTo(pr, pb); ctx.stroke();
        [0, 0.5, 1].forEach(v => { line(ctx, pl, PY(v), pr, PY(v), COL.grid, 1); label(ctx, v * 100 + "%", pl - 5, PY(v) + 4, { size: 10.5, align: "right" }); });
        [0, 30, 60, 90].forEach(a => label(ctx, a + "°", PX(a), pb + 15, { size: 10.5, align: "center" }));
        label(ctx, "tỉ lệ phản xạ theo góc tới", pl + 6, pt - 6, { size: 11 });
        ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.2; ctx.beginPath(); for (let k = 0; k <= 300; k++) { const a = 89.99 * k / 300; const v = fresnel(n1, 1, rad(a)); k ? ctx.lineTo(PX(a), PY(v)) : ctx.moveTo(PX(a), PY(v)); } ctx.stroke();
        line(ctx, PX(deg(ic)), pt, PX(deg(ic)), pb, COL.red, 1.2, [4, 3]);
        label(ctx, `i_c = ${vn(deg(ic), 1)}°`, PX(deg(ic)) + 5, pt + 26, { size: 11, color: COL.red, weight: 600 });
        dot(ctx, PX(deg(ii)), PY(Rf), 5, COL.red);
        setHTML($("w5-stat"), rTxt);
      },
    });
  })();

  /* ---------- 6. giọt mưa ---------- */
  (() => {
    const NR = 1.331, NV = 1.343; let bsel = 0.86, mode = "red";
    bindRange("w6-b", v => vn(v), v => { bsel = v; });
    btnGroup("#w-rain [data-col]", "col", v => { mode = v; });
    const theta = (b, n) => deg(4 * Math.asin(b / n) - 2 * Math.asin(b));   // góc tính từ điểm đối Nhật = 180° − D
    const sub = (p, q) => [p[0] - q[0], p[1] - q[1]], dotp = (p, q) => p[0] * q[0] + p[1] * q[1];
    function refract(d, N, eta) {            // N ngược chiều d, đơn vị
      const ci = -dotp(N, d), k = 1 - eta * eta * (1 - ci * ci); if (k < 0) return null;
      const a = eta * ci - Math.sqrt(k); return [eta * d[0] + a * N[0], eta * d[1] + a * N[1]];
    }
    function trace(C, R, b, n) {
      const P1 = [C[0] - Math.sqrt(1 - b * b) * R, C[1] - b * R];
      const N1 = [(P1[0] - C[0]) / R, (P1[1] - C[1]) / R];
      const t1 = refract([1, 0], N1, 1 / n);
      const s1 = -2 * dotp(sub(P1, C), t1), P2 = [P1[0] + s1 * t1[0], P1[1] + s1 * t1[1]];
      const N2 = [(P2[0] - C[0]) / R, (P2[1] - C[1]) / R], dn = dotp(t1, N2), t2 = [t1[0] - 2 * dn * N2[0], t1[1] - 2 * dn * N2[1]];
      const s2 = -2 * dotp(sub(P2, C), t2), P3 = [P2[0] + s2 * t2[0], P2[1] + s2 * t2[1]];
      const N3 = [-(P3[0] - C[0]) / R, -(P3[1] - C[1]) / R], t3 = refract(t2, N3, n);
      return { P1, P2, P3, t3 };
    }
    canvas("rain-cv", [520, 420], {
      draw(ctx, w, h) {
        const wide = w >= 620, sw = wide ? w * 0.5 : w, sh = wide ? h : h * 0.55;
        const R = Math.min(sw * 0.3, sh * 0.36), C = [wide ? sw * 0.55 : sw * 0.58, sh * 0.5];
        const ns = mode === "red" ? [[NR, COL.red]] : mode === "vio" ? [[NV, COL.c4]] : [[NR, COL.red], [NV, COL.c4]];
        const L = Math.max(sw, sh);
        const path = (tr, b, col, lw, alpha) => {
          ctx.strokeStyle = rgba(col, alpha); ctx.lineWidth = lw; ctx.beginPath();
          ctx.moveTo(0, C[1] - b * R); ctx.lineTo(...tr.P1); ctx.lineTo(...tr.P2); ctx.lineTo(...tr.P3);
          ctx.lineTo(tr.P3[0] + L * tr.t3[0], tr.P3[1] + L * tr.t3[1]); ctx.stroke();
        };
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, sw, sh); ctx.clip();
        for (let b = 0.05; b < 1; b += 0.075) path(trace(C, R, b, ns[0][0]), b, ns[0][1], 1, 0.3);
        ctx.fillStyle = rgba(COL.c1, 0.12); ctx.strokeStyle = COL.c1; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(C[0], C[1], R, 0, TAU); ctx.fill(); ctx.stroke();
        ns.forEach(([n, col]) => { const tr = trace(C, R, bsel, n); path(tr, bsel, col, 2.6, 1); });
        const tr0 = trace(C, R, bsel, ns[0][0]);
        line(ctx, tr0.P3[0], tr0.P3[1], tr0.P3[0] - R * 1.1, tr0.P3[1], rgba(COL.ink, 0.5), 1, [3, 3]);
        const ang = theta(bsel, ns[0][0]);
        let a3 = Math.atan2(tr0.t3[1], tr0.t3[0]); if (a3 < 0) a3 += TAU;
        if (ang > 2) arc(ctx, tr0.P3[0], tr0.P3[1], R * 0.55, PI, a3, COL.gold, 2);
        label(ctx, "ánh sáng Mặt Trời →", 6, 16, { size: 11.5, color: COL.gold, weight: 600 });
        ctx.restore();
        // đồ thị góc theo b
        const pl = wide ? sw + 46 : 46, pr = w - 14, pt = wide ? 28 : sh + 24, pb = h - 26;
        const PX = b => pl + b * (pr - pl - 22), PY = t => pb - t / 45 * (pb - pt);
        ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pl, pt); ctx.lineTo(pl, pb); ctx.lineTo(pr - 22, pb); ctx.stroke();
        [0, 20, 40].forEach(t => { line(ctx, pl, PY(t), pr - 22, PY(t), COL.grid, 1); label(ctx, t + "°", pl - 5, PY(t) + 4, { size: 10.5, align: "right" }); });
        [0, 0.5, 1].forEach(b => label(ctx, vn(b, b % 1 ? 1 : 0), PX(b), pb + 15, { size: 10.5, align: "center" }));
        label(ctx, "b", pr - 30, pb - 6, { size: 12, italic: true });
        label(ctx, "góc từ điểm đối Nhật (180° − D)", pl + 4, pt - 8, { size: 11 });
        ns.forEach(([n, col]) => {
          ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.beginPath();
          for (let k = 0; k <= 200; k++) { const b = k / 200, t = theta(b, n); k ? ctx.lineTo(PX(b), PY(t)) : ctx.moveTo(PX(b), PY(t)); } ctx.stroke();
          // dải vạch: mỗi vạch là một tia, b cách đều; chúng dồn lại gần đỉnh
          for (let k = 0; k < 200; k++) { const t = theta((k + 0.5) / 200, n); line(ctx, pr - 18, PY(t), pr - 4, PY(t), rgba(col, 0.25), 1); }
          dot(ctx, PX(bsel), PY(theta(bsel, n)), 5, col);
          const bm = Math.sqrt((4 - n * n) / 3), tm = theta(bm, n); line(ctx, pl, PY(tm), pr - 22, PY(tm), rgba(col, 0.5), 1, [4, 3]);
        });
        const txt = ns.map(([n, col]) => `<b style="color:${col}">${n === NR ? "đỏ" : "tím"}</b> lệch ${vn(180 - theta(bsel, n), 1)}°, cách điểm đối Nhật ${vn(theta(bsel, n), 1)}°`).join(" · ");
        setHTML($("w6-stat"), `b = ${vn(bsel)} · ${txt}`);
      },
    });
  })();

  /* ---------- 7. ảo ảnh ---------- */
  (() => {
    const Ta = 30, HL = 0.25, XM = 400, YM = 4, EY = 1.6, TX = 380, TH = 3.2;
    let Tr = 60;
    bindRange("w7-T", v => v + "°C", v => { Tr = v; });
    const n = y => 1 + 2.93e-4 * 288.15 / (Ta + (Tr - Ta) * Math.exp(-y / HL) + 273.15);
    const dndy = y => { const T = Ta + (Tr - Ta) * Math.exp(-y / HL) + 273.15; return 2.93e-4 * 288.15 / (T * T) * (Tr - Ta) / HL * Math.exp(-y / HL); };
    function trace(s0) {
      let x = 0, y = EY, p = s0, turned = false; const dx = 1, pts = [[0, EY]];
      const f = (y, p) => (1 + p * p) * dndy(y) / n(y);
      while (x < XM) {
        const k1 = f(y, p), y2 = y + p * dx / 2, p2 = p + k1 * dx / 2, k2 = f(y2, p2);
        const pOld = p; y += p2 * dx; p += k2 * dx; x += dx; if (pOld < 0 && p >= 0) turned = true;
        if (y <= 0) { pts.push([x, 0]); return { pts, kind: "road" }; }
        if (y >= YM) { pts.push([x, YM]); return { pts, kind: "sky" }; }
        if (x >= TX && y <= TH) { pts.push([x, y]); return { pts, kind: turned ? "mirage" : "tree" }; }
        pts.push([x, y]);
      }
      return { pts, kind: turned ? "mirageSky" : "sky" };
    }
    let cache = null;
    canvas("mirage-cv", [360, 380], {
      draw(ctx, w, h) {
        const pl = 34, pr = w - 10, pt = 10, pb = h - 24, X = x => pl + x / XM * (pr - pl), Y = y => pb - y / YM * (pb - pt);
        // lớp không khí nóng
        for (let y = 0; y < 1; y += 0.02) { const a = (Tr - Ta) / 40 * Math.exp(-y / HL) * 0.4; if (a < 0.01) break; ctx.fillStyle = rgba(COL.red, a); ctx.fillRect(pl, Y(y + 0.02), pr - pl, Y(y) - Y(y + 0.02) + 0.5); }
        ctx.fillStyle = rgba(COL.muted, 0.35); ctx.fillRect(pl, pb, pr - pl, 4);
        ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pl, pt); ctx.lineTo(pl, pb); ctx.stroke();
        [0, 1, 2, 3, 4].forEach(y => label(ctx, y + " m", pl - 4, Y(y) + 4, { size: 10.5, align: "right" }));
        [0, 100, 200, 300, 400].forEach(x => label(ctx, x + " m", clamp(X(x), pl + 10, pr - 16), pb + 17, { size: 10.5, align: "center" }));
        // cây
        const tx = X(TX); ctx.fillStyle = COL.gold; ctx.fillRect(tx - 3, Y(1.2), 6, Y(0) - Y(1.2));
        ctx.fillStyle = rgba(COL.c3, 0.75); ctx.beginPath(); ctx.ellipse(tx, Y(2.2), 12, (Y(1.2) - Y(3.2)) / 2, 0, 0, TAU); ctx.fill();
        if (!cache || cache.Tr !== Tr) { const rays = []; for (let k = 0; k <= 42; k++) rays.push(trace(-0.0115 + k * 0.00042)); cache = { Tr, rays }; }
        const colOf = { road: rgba(COL.muted, 0.55), sky: rgba(COL.c1, 0.65), tree: rgba(COL.c3, 0.85), mirage: rgba(COL.c4, 0.9), mirageSky: rgba(COL.c4, 0.9) };
        cache.rays.forEach(r => { ctx.strokeStyle = colOf[r.kind]; ctx.lineWidth = r.kind.startsWith("mirage") ? 1.6 : 1.1; ctx.beginPath(); r.pts.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke(); });
        eye(ctx, X(0) + 6, Y(EY), 0);
        const ex = Math.round((pb - pt) / YM / ((pr - pl) / XM));
        label(ctx, `trục đứng phóng đại ×${ex}`, pr - 4, pt + 12, { size: 11, align: "right" });
        const dn = n(5) - n(0), th = Math.acos(n(0) / n(5));
        setHTML($("w7-stat"), dn < 1e-7 ? "mặt đường bằng nhiệt độ không khí: không có ảo ảnh" :
          `Δn = ${vn(dn * 1e5, 1)}·10⁻⁵ · tia thấp hơn ${vn(deg(th), 2)}° bị bẻ lên · "vũng nước" từ ~${Math.round(EY / Math.tan(th))} m`);
      },
    });
  })();
});
