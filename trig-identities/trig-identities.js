/* ==========================================================
   Lượng giác bằng hình — các mô phỏng (toàn bộ dùng radian)
   1. sáu hàm trên đường tròn đơn vị     2. góc liên quan (năm phép biến hình)
   3. công thức cộng: hình chữ nhật      4. dây cung và công thức hiệu
   5. nhân đôi: góc nội tiếp             6. tổng thành tích: trung điểm dây
   7. nhân ba: cái quạt + đường bậc ba   hình: Ptolemy, tam giác vàng
   Quy ước màu: cos c1 · sin red · tan c2 · sec c3 · cot c4 · csc c5
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange, arrow } = FX;
  const { sin, cos, tan, abs, sqrt, atan2, hypot } = Math;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 3) => { if (!isFinite(x)) return "∞"; if (abs(x) < 0.5 * 10 ** -d) x = 0; return x.toFixed(d).replace(".", ",").replace("-", "−"); };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const norm = a => ((a % TAU) + TAU) % TAU;
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  // tên dạng kπ/12 nếu x đúng là bội của π/12, ngược lại null
  function piName(x) {
    const k = x / (PI / 12), n = Math.round(k); if (abs(k - n) > 1e-6) return null;
    if (n === 0) return "0";
    const g = gcd(abs(n), 12), num = n / g, den = 12 / g, s = num < 0 ? "−" : "", m = abs(num);
    return s + (m === 1 ? "" : m) + "π" + (den > 1 ? "/" + den : "");
  }
  const snap = x => { const k = Math.round(x / (PI / 12)); return abs(x - k * PI / 12) < 0.035 ? k * PI / 12 : x; };
  const angTxt = x => { const p = piName(x); return p ? `${p} ≈ ${vn(x)} rad` : `${vn(x)} rad ≈ ${vn(x / PI, 3)}π`; };
  const angShort = x => piName(x) || vn(x, 2);

  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.draw(C.ctx, C.w, C.h, 0); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h, dt); } });
    fit(); C.resize(); return C;
  }
  const pos = (cv, e) => { const R = cv.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; };
  // kéo thả: handles() trả về [{id,x,y}], move(id,px,py)
  function dragger(cv, handles, move, extra) {
    MML.grabTouch(cv); let act = null;
    cv.addEventListener("pointerdown", e => {
      const [x, y] = pos(cv, e), tol = e.pointerType === "touch" ? 36 : 24; let best = tol, id = null;
      for (const h of handles()) { const d = hypot(h.x - x, h.y - y); if (d < best) { best = d; id = h.id; } }
      if (id === null && extra) id = extra(x, y);
      if (id === null) return; act = id; cv.setPointerCapture(e.pointerId); move(act, x, y); cv.style.cursor = "grabbing";
    });
    cv.addEventListener("pointermove", e => { const [x, y] = pos(cv, e);
      if (act !== null) move(act, x, y);
      else { const tol = 24; cv.style.cursor = handles().some(h => hypot(h.x - x, h.y - y) < tol) ? "grab" : "default"; } });
    const end = () => { act = null; cv.style.cursor = "default"; };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  }
  // hệ toạ độ toán học: tâm (cx,cy), bán kính R pixel cho 1 đơn vị
  const frame = (cx, cy, R) => ({ cx, cy, R, p: (X, Y) => [cx + R * X, cy - R * Y], ang: (px, py) => atan2(cy - py, px - cx) });
  function seg(ctx, a, b, col, lw = 2, dash = null) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]); }
  function dot(ctx, p, col, r = 4.5, hollow = false) { ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); if (hollow) { ctx.fillStyle = COL.grid; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = col; ctx.fill(); } }
  // cung theo góc toán học (ngược chiều kim đồng hồ là dương)
  function arcA(ctx, c, r, a0, a1, col, lw = 1.5) { if (abs(a1 - a0) < 1e-4) return; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(c[0], c[1], r, -a0, -a1, a1 > a0); ctx.stroke(); }
  function angLab(ctx, c, r, a0, a1, txt, col, size = 12) { const m = (a0 + a1) / 2; label(ctx, txt, c[0] + r * cos(m), c[1] - r * sin(m) + 4, { color: col, size, weight: 700, align: "center" }); }
  function rightMark(ctx, p, u, v, s = 8) { // góc vuông tại p, u v là hướng (pixel) đã chuẩn hoá
    ctx.strokeStyle = COL.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p[0] + u[0] * s, p[1] + u[1] * s); ctx.lineTo(p[0] + (u[0] + v[0]) * s, p[1] + (u[1] + v[1]) * s); ctx.lineTo(p[0] + v[0] * s, p[1] + v[1] * s); ctx.stroke(); }
  const unit = (a, b) => { const d = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  function fillPoly(ctx, pts, col) { ctx.fillStyle = col; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); }
  function axesCross(ctx, F, ext) { ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; const [l, t] = F.p(-ext, ext), [r, b] = F.p(ext, -ext);
    ctx.beginPath(); ctx.moveTo(l, F.cy); ctx.lineTo(r, F.cy); ctx.moveTo(F.cx, t); ctx.lineTo(F.cx, b); ctx.stroke(); }
  function circ(ctx, F, col = COL.ink, lw = 1.5) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(F.cx, F.cy, F.R, 0, TAU); ctx.stroke(); }
  // nhãn ở trung điểm đoạn, lệch theo pháp tuyến
  function segLab(ctx, a, b, txt, col, off = 12, size = 12, align = "center") {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, [ux, uy] = unit(a, b);
    label(ctx, txt, mx - uy * off, my + ux * off + 4, { color: col, size, weight: 700, align });
  }
  // dòng so sánh hai vế
  function checkLine(ctx, x, y, lhs, rhs, a, b, col, size) {
    label(ctx, `${lhs} = ${vn(a)}`, x, y, { color: col, size, weight: 700 });
    const ok = abs(a - b) < 1e-9 || (!isFinite(a) && !isFinite(b));
    label(ctx, `${rhs} = ${vn(b)}  ${ok ? "✓" : "✗"}`, x, y + size + 5, { color: COL.ink, size });
  }

  /* ---------- 1. sáu hàm ---------- */
  (() => {
    let x = 0.9, mode = "seg", F = null;
    const sl = $("w1-x"), out = $("w1-x-out");
    const setX = v => { x = snap(norm(v)); sl.value = x; out.textContent = angShort(x); };
    sl.addEventListener("input", () => setX(+sl.value)); setX(x);
    btnGroup("#w-six [data-six]", "six", v => mode = v);
    const cv = $("six-cv");
    dragger(cv, () => F ? [{ id: "P", x: F.p(cos(x), sin(x))[0], y: F.p(cos(x), sin(x))[1] }] : [], (id, px, py) => setX(F.ang(px, py)),
      (px, py) => F && abs(hypot(px - F.cx, py - F.cy) - F.R) < 30 ? "P" : null);
    canvas("six-cv", [560, 430], {
      draw(ctx, w, h) {
        const wide = w >= 560, rw = wide ? w * 0.6 : w, rh = wide ? h : h - 150;
        const R = Math.min(rw, rh) / 2 / 1.75; F = frame(rw / 2, rh / 2 + (wide ? 0 : 4), R);
        const c = cos(x), s = sin(x), fs = wide ? 12 : 11;
        const O = F.p(0, 0), A = F.p(1, 0), B = F.p(0, 1), P = F.p(c, s), H = F.p(c, 0);
        ctx.save(); ctx.beginPath(); ctx.rect(2, 2, rw - 4, rh - 4); ctx.clip();
        axesCross(ctx, F, 1.7);
        seg(ctx, F.p(1, -1.8), F.p(1, 1.8), COL.line, 1, [4, 4]); seg(ctx, F.p(-1.8, 1), F.p(1.8, 1), COL.line, 1, [4, 4]);
        circ(ctx, F);
        const hasT = abs(c) > 1e-9, hasK = abs(s) > 1e-9, T = hasT ? F.p(1, s / c) : null, K = hasK ? F.p(c / s, 1) : null;
        // đường OP kéo dài
        seg(ctx, F.p(-1.8 * c, -1.8 * s), F.p(1.8 * c, 1.8 * s), COL.line, 1);
        if (mode === "tri") {
          fillPoly(ctx, [O, H, P], rgba(COL.red, 0.18));
          if (hasT) fillPoly(ctx, [O, A, T], rgba(COL.c2, 0.13));
          if (hasK) fillPoly(ctx, [O, B, K], rgba(COL.c4, 0.13));
          if (abs(c) > 0.05 && abs(s) > 0.05) { rightMark(ctx, H, unit(H, O), unit(H, P)); }
          if (hasT) rightMark(ctx, A, unit(A, O), [0, s / c > 0 ? -1 : 1]);
          if (hasK) rightMark(ctx, B, unit(B, O), [c / s > 0 ? 1 : -1, 0]);
        }
        // cung x
        ctx.strokeStyle = COL.gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(F.cx, F.cy, R, 0, -x, true); ctx.stroke();
        arcA(ctx, O, 16, 0, x, COL.gold, 1.5);
        const sh = (p, q, o) => { const [ux, uy] = unit(p, q); return [[p[0] - uy * o, p[1] + ux * o], [q[0] - uy * o, q[1] + ux * o]]; };
        if (hasT) { const [a, b] = sh(O, T, 3); seg(ctx, a, b, COL.c3, 2.6); }
        if (hasK) { const [a, b] = sh(O, K, -3); seg(ctx, a, b, COL.c5, 2.6); }
        seg(ctx, O, P, COL.ink, 1.8);
        seg(ctx, O, H, COL.c1, 3.5); seg(ctx, H, P, COL.red, 3.5);
        if (hasT) seg(ctx, A, T, COL.c2, 3.5);
        if (hasK) seg(ctx, B, K, COL.c4, 3.5);
        // nhãn
        if (abs(c) > 0.12) label(ctx, "cos", (O[0] + H[0]) / 2, O[1] + (s >= 0 ? 15 : -7), { color: COL.c1, size: fs, weight: 700, align: "center" });
        if (abs(s) > 0.12) label(ctx, "sin", H[0] + (c >= 0 ? 5 : -5), (H[1] + P[1]) / 2 + 4, { color: COL.red, size: fs, weight: 700, align: c >= 0 ? "left" : "right" });
        if (hasT && abs(s / c) > 0.12 && abs(s / c) < 1.6) label(ctx, "tan", A[0] + 5, (A[1] + T[1]) / 2 + 4, { color: COL.c2, size: fs, weight: 700 });
        if (hasK && abs(c / s) > 0.15 && abs(c / s) < 1.6) label(ctx, "cot", (B[0] + K[0]) / 2, B[1] - 6, { color: COL.c4, size: fs, weight: 700, align: "center" });
        if (hasT && abs(1 / c) < 1.6) { const m = [(O[0] * 0.3 + T[0] * 0.7), (O[1] * 0.3 + T[1] * 0.7)]; const [ux, uy] = unit(O, T); label(ctx, "sec", m[0] - uy * 14, m[1] + ux * 14 + 4, { color: COL.c3, size: fs, weight: 700, align: "center" }); }
        if (hasK && abs(1 / s) < 1.6) { const m = [(O[0] * 0.3 + K[0] * 0.7), (O[1] * 0.3 + K[1] * 0.7)]; const [ux, uy] = unit(O, K); label(ctx, "csc", m[0] + uy * 14, m[1] - ux * 14 + 4, { color: COL.c5, size: fs, weight: 700, align: "center" }); }
        dot(ctx, O, COL.ink, 3); dot(ctx, A, COL.ink, 3); dot(ctx, B, COL.ink, 3);
        label(ctx, "O", O[0] - 6, O[1] + 14, { size: fs, align: "right" }); label(ctx, "A", A[0] + 5, A[1] + 14, { size: fs }); label(ctx, "B", B[0] - 6, B[1] - 5, { size: fs, align: "right" });
        if (hasT) dot(ctx, T, COL.c2, 3.5); if (hasK) dot(ctx, K, COL.c4, 3.5);
        dot(ctx, P, COL.ink, 7); dot(ctx, P, COL.gold, 4);
        label(ctx, "P", P[0] + 9 * c, P[1] - 9 * s - 2, { size: 13, weight: 700, color: COL.ink, align: "center" });
        ctx.restore();
        // bảng giá trị
        const V = mode === "seg" ? [
          ["x (độ dài cung)", x, COL.gold], ["cos x", c, COL.c1], ["sin x", s, COL.red], ["tan x", hasT ? s / c : Infinity, COL.c2],
          ["cot x", hasK ? c / s : Infinity, COL.c4], ["sec x = 1/cos x", hasT ? 1 / c : Infinity, COL.c3], ["csc x = 1/sin x", hasK ? 1 / s : Infinity, COL.c5]]
          : [["sin²x + cos²x", s * s + c * c, COL.red], ["", 1, COL.ink], ["1 + tan²x", hasT ? 1 + (s / c) ** 2 : Infinity, COL.c2], ["1/cos²x", hasT ? 1 / (c * c) : Infinity, COL.c3],
            ["1 + cot²x", hasK ? 1 + (c / s) ** 2 : Infinity, COL.c4], ["1/sin²x", hasK ? 1 / (s * s) : Infinity, COL.c5]];
        const x0 = wide ? rw + 4 : 8, y0 = wide ? Math.max(40, h / 2 - (mode === "seg" ? 100 : 75)) : rh + 16;
        if (wide) label(ctx, mode === "seg" ? "Giá trị (có dấu)" : "Ba đẳng thức Pythagoras", x0, y0 - 20, { size: 12.5, weight: 700, color: COL.ink });
        if (mode === "seg") {
          if (wide) V.forEach(([n, v, col], i) => { label(ctx, n, x0, y0 + i * 28, { size: 12.5, color: col, weight: 700 }); label(ctx, vn(v), w - 12, y0 + i * 28, { size: 12.5, color: col, weight: 700, align: "right" }); });
          else { const cw = (w - 16) / 2; V.forEach(([n, v, col], i) => { const j = i - 1, cx0 = 8 + (i === 0 ? 0 : (j % 2) * cw), cy0 = y0 + (i === 0 ? 0 : 22 + Math.floor(j / 2) * 22);
            label(ctx, n.split(" =")[0] + " = " + vn(v), cx0, cy0, { size: 12, color: col, weight: 700 }); }); }
        } else for (let i = 0; i < 3; i++) { const [n1, v1, c1] = V[2 * i], [n2, v2, c2] = V[2 * i + 1], gy = wide ? 52 : 40, fz = wide ? 12.5 : 12;
          label(ctx, `${n1} = ${vn(v1)}`, x0, y0 + i * gy, { size: fz, color: c1, weight: 700 }); label(ctx, `${n2 || "1"} = ${vn(v2)} ✓`, x0 + 14, y0 + i * gy + 18, { size: fz, color: c2 }); }
        setHTML($("w1-stat"), "x = " + angTxt(x));
      },
    });
  })();

  /* ---------- 2. góc liên quan ---------- */
  (() => {
    let x = 0.7, rel = "neg", F = null;
    const REL = {
      neg: { f: x => -x, n: "−x", tr: "đối xứng qua trục hoành", cs: [["cos(−x)", "cos x", y => cos(y), x => cos(x)], ["sin(−x)", "−sin x", y => sin(y), x => -sin(x)]] },
      sup: { f: x => PI - x, n: "π−x", tr: "đối xứng qua trục tung", cs: [["sin(π−x)", "sin x", y => sin(y), x => sin(x)], ["cos(π−x)", "−cos x", y => cos(y), x => -cos(x)]] },
      comp: { f: x => PI / 2 - x, n: "π/2−x", tr: "đối xứng qua đường Y = X", cs: [["cos(π/2−x)", "sin x", y => cos(y), x => sin(x)], ["sin(π/2−x)", "cos x", y => sin(y), x => cos(x)]] },
      pi: { f: x => PI + x, n: "π+x", tr: "đối xứng qua tâm O", cs: [["sin(π+x)", "−sin x", y => sin(y), x => -sin(x)], ["cos(π+x)", "−cos x", y => cos(y), x => -cos(x)]] },
      rot: { f: x => PI / 2 + x, n: "π/2+x", tr: "quay π/2 quanh O", cs: [["cos(π/2+x)", "−sin x", y => cos(y), x => -sin(x)], ["sin(π/2+x)", "cos x", y => sin(y), x => cos(x)]] },
    };
    btnGroup("#w-rel [data-rel]", "rel", v => rel = v);
    const cv = $("rel-cv");
    const setX = v => { x = snap(norm(v)); };
    dragger(cv, () => F ? [{ id: "P", x: F.p(cos(x), sin(x))[0], y: F.p(cos(x), sin(x))[1] }] : [], (id, px, py) => setX(F.ang(px, py)),
      (px, py) => F && abs(hypot(px - F.cx, py - F.cy) - F.R) < 30 ? "P" : null);
    canvas("rel-cv", [520, 420], {
      draw(ctx, w, h) {
        const wide = w >= 560, rw = wide ? w * 0.58 : w, rh = wide ? h : h - 120, R = Math.min(rw, rh) / 2 / 1.3;
        F = frame(rw / 2, rh / 2, R); const r = REL[rel], y = r.f(x), fs = wide ? 12 : 11;
        const O = F.p(0, 0), P = F.p(cos(x), sin(x)), Q = F.p(cos(y), sin(y));
        axesCross(ctx, F, 1.25); circ(ctx, F);
        // phép biến hình
        ctx.strokeStyle = COL.gold; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.beginPath();
        if (rel === "neg") { ctx.moveTo(...F.p(-1.25, 0)); ctx.lineTo(...F.p(1.25, 0)); }
        else if (rel === "sup") { ctx.moveTo(...F.p(0, -1.25)); ctx.lineTo(...F.p(0, 1.25)); }
        else if (rel === "comp") { ctx.moveTo(...F.p(-1.1, -1.1)); ctx.lineTo(...F.p(1.1, 1.1)); }
        else if (rel === "pi") { ctx.moveTo(...P); ctx.lineTo(...Q); }
        ctx.stroke(); ctx.setLineDash([]);
        if (rel === "rot") { arcA(ctx, O, R * 0.55, x, x + PI / 2, COL.gold, 2); const e = x + PI / 2, ep = F.p(0.55 * cos(e), 0.55 * sin(e)); arrow(ctx, ep[0] - 6 * cos(e - PI / 2), ep[1] + 6 * sin(e - PI / 2), 6 * cos(e - PI / 2), -6 * sin(e - PI / 2), COL.gold, 2, 7); }
        if (rel === "pi") dot(ctx, O, COL.gold, 5);
        else if (rel !== "rot") { const pm = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]; seg(ctx, P, Q, rgba(COL.gold, 0.6), 1, [2, 3]); dot(ctx, pm, COL.gold, 2.5); }
        // hình chiếu: P xanh, Q cam, lệch 3px để thấy hai đoạn
        const proj = (pt, X, Y, col, off) => {
          seg(ctx, pt, F.p(X, 0), rgba(col, 0.5), 1, [3, 3]); seg(ctx, pt, F.p(0, Y), rgba(col, 0.5), 1, [3, 3]);
          const a = F.p(0, 0), b = F.p(X, 0); seg(ctx, [a[0], a[1] + off], [b[0], b[1] + off], col, 3.5);
          const d = F.p(0, Y); seg(ctx, [a[0] - off, a[1]], [d[0] - off, d[1]], col, 3.5);
        };
        proj(P, cos(x), sin(x), COL.c1, -3); proj(Q, cos(y), sin(y), COL.c2, 3);
        seg(ctx, O, P, COL.c1, 1.6); seg(ctx, O, Q, COL.c2, 1.6);
        arcA(ctx, O, 20, 0, x, COL.c1, 1.8);
        arcA(ctx, O, 30, 0, y, COL.c2, 1.8);
        dot(ctx, P, COL.c1, 6); dot(ctx, Q, COL.c2, 6);
        label(ctx, "P (x)", P[0] + 12 * cos(x), P[1] - 12 * sin(x) + 4, { color: COL.c1, size: 12.5, weight: 700, align: cos(x) >= 0 ? "left" : "right" });
        label(ctx, `Q (${r.n})`, Q[0] + 12 * cos(y), Q[1] - 12 * sin(y) + 4, { color: COL.c2, size: 12.5, weight: 700, align: cos(y) >= 0 ? "left" : "right" });
        label(ctx, "O", O[0] - 5, O[1] + 14, { size: fs, align: "right" });
        // bảng
        const rows = r.cs.map(([l, rr, fl, fr]) => [l, rr, fl(y), fr(x)]);
        const tx = wide ? rw + 6 : 10, ty = wide ? Math.max(48, h / 2 - 70) : rh + 14, gap = wide ? 58 : 50;
        label(ctx, r.tr, tx, ty, { size: 12.5, color: COL.gold, weight: 700 });
        rows.forEach(([l, rr, a, b], i) => checkLine(ctx, tx, ty + 24 + i * gap, l, rr, a, b, COL.c2, 12));
        setHTML($("w2-stat"), `x = ${angTxt(x)}`);
      },
    });
  })();

  /* ---------- 3. công thức cộng ---------- */
  (() => {
    let a = PI / 6, b = PI / 4, tanMode = false;
    const MAXS = 1.52;
    const sa = $("w3-a"), sb = $("w3-b");
    const fmt = v => angShort(v);
    const ga = bindRange("w3-a", v => fmt(snap(v)), v => { a = snap(v); if (a + b > MAXS) { b = MAXS - a; sb.value = b; $("w3-b-out").textContent = fmt(b); } });
    const gb = bindRange("w3-b", v => fmt(snap(v)), v => { b = snap(v); if (a + b > MAXS) { a = MAXS - b; sa.value = a; $("w3-a-out").textContent = fmt(a); } });
    a = snap(ga()); b = snap(gb());
    $("w3-tan").addEventListener("click", e => { tanMode = !tanMode; e.target.classList.toggle("on", tanMode); });
    canvas("add-cv", [470, 440], {
      draw(ctx, w, h) {
        const narrow = w < 520, fs = narrow ? 11 : 12.5;
        const ca = cos(a), cb = cos(b), sA = sin(a), sB = sin(b), W0 = ca * cb, H0 = sin(a + b);
        const mL = 30, mR = narrow ? 92 : 128, mT = 44, mB = 74;
        const k = Math.min((w - mL - mR) / W0, (h - mT - mB) / H0), ox = mL + ((w - mL - mR) - k * W0) / 2, oy = h - mB;
        const p = (X, Y) => [ox + k * X, oy - k * Y];
        const O = p(0, 0), R = p(W0, 0), Q = p(W0, sA * cb), S = p(W0, H0), T = p(0, H0), P = p(cos(a + b), H0);
        fillPoly(ctx, [O, R, Q], rgba(COL.c1, 0.10)); fillPoly(ctx, [Q, S, P], rgba(COL.red, 0.10)); fillPoly(ctx, [O, T, P], rgba(COL.c4, 0.10)); fillPoly(ctx, [O, Q, P], rgba(COL.c2, 0.08));
        ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.strokeRect(O[0], T[1], R[0] - O[0], O[1] - T[1]);
        seg(ctx, O, Q, COL.ink, 1.5); seg(ctx, Q, P, COL.ink, 1.5); seg(ctx, O, P, COL.ink, 2.4);
        seg(ctx, O, R, COL.c1, 4); seg(ctx, R, Q, COL.c3, 4); seg(ctx, Q, S, COL.c2, 4); seg(ctx, S, P, COL.red, 4); seg(ctx, T, P, COL.c4, 4); seg(ctx, O, T, COL.c4, 4);
        rightMark(ctx, Q, unit(Q, O), unit(Q, P)); rightMark(ctx, R, [-1, 0], [0, -1]); rightMark(ctx, S, [-1, 0], [0, 1]); rightMark(ctx, T, [1, 0], [0, 1]);
        // góc
        arcA(ctx, O, 26, 0, a, COL.c1, 2); angLab(ctx, O, 38, 0, a, "α", COL.c1);
        arcA(ctx, O, 46, a, a + b, COL.c2, 2); angLab(ctx, O, 58, a, a + b, "β", COL.c2);
        arcA(ctx, Q, 18, PI / 2, PI / 2 + a, COL.c1, 2); angLab(ctx, Q, 29, PI / 2, PI / 2 + a, "α", COL.c1);
        arcA(ctx, P, 22, PI, PI + a + b, COL.c4, 2); angLab(ctx, P, 36, PI, PI + a + b, "α+β", COL.c4, 11.5);
        // nhãn độ dài
        const L = tanMode ? { OR: "1", RQ: "tan α", QS: "tan β", SP: narrow ? "tanα·tanβ" : "tan α · tan β", TP: narrow ? "1 − tanα·tanβ" : "1 − tan α · tan β", OT: "tan α + tan β", OP: narrow ? "1/(cosα·cosβ)" : "1/(cos α · cos β)", OQ: "1/cos α" }
          : { OR: narrow ? "cosα·cosβ" : "cos α · cos β", RQ: narrow ? "sinα·cosβ" : "sin α · cos β", QS: narrow ? "cosα·sinβ" : "cos α · sin β", SP: narrow ? "sinα·sinβ" : "sin α · sin β", TP: "cos(α+β)", OT: "sin(α+β)", OP: "1", OQ: "cos β" };
        label(ctx, L.OR, (O[0] + R[0]) / 2, O[1] + 18, { color: COL.c1, size: fs, weight: 700, align: "center" });
        label(ctx, L.RQ, R[0] + 8, (R[1] + Q[1]) / 2 + 4, { color: COL.c3, size: fs, weight: 700 });
        label(ctx, L.QS, R[0] + 8, (Q[1] + S[1]) / 2 + 4, { color: COL.c2, size: fs, weight: 700 });
        label(ctx, L.SP, P[0] + 6, S[1] - 9, { color: COL.red, size: fs, weight: 700 });
        ctx.font = `700 ${fs}px ${FX.FONT}`;
        if (ctx.measureText(L.TP).width < P[0] - T[0] - 22) label(ctx, L.TP, P[0] - 6, T[1] - 9, { color: COL.c4, size: fs, weight: 700, align: "right" });
        else label(ctx, L.TP, T[0], T[1] - 26, { color: COL.c4, size: fs, weight: 700 });
        ctx.save(); ctx.translate(O[0] - 10, (O[1] + T[1]) / 2); ctx.rotate(-PI / 2); label(ctx, L.OT, 0, 0, { color: COL.c4, size: fs, weight: 700, align: "center" }); ctx.restore();
        { const m = [O[0] * 0.4 + P[0] * 0.6, O[1] * 0.4 + P[1] * 0.6], [ux, uy] = unit(O, P); label(ctx, L.OP, m[0] - uy * 10, m[1] + ux * 10 + 6, { color: COL.ink, size: fs, weight: 700 }); }
        segLab(ctx, O, Q, L.OQ, COL.muted, 12, fs - 0.5);
        [["O", O, -6, 14, "right"], ["R", R, 6, 14, "left"], ["Q", Q, -8, 4, "right"], ["S", S, 6, -6, "left"], ["T", T, -6, -6, "right"], ["P", P, 5, 15, "left"]]
          .forEach(([n, pt, dx, dy, al]) => label(ctx, n, pt[0] + dx, pt[1] + dy, { size: 12, color: COL.ink, align: al, weight: 600 }));
        // kiểm số
        const y0 = h - 40;
        if (!tanMode) {
          label(ctx, `sin(α+β) = ${vn(H0)} = ${vn(sA * cb)} + ${vn(ca * sB)}`, 10, y0, { size: fs, color: COL.c4, weight: 700 });
          label(ctx, `cos(α+β) = ${vn(cos(a + b))} = ${vn(ca * cb)} − ${vn(sA * sB)}`, 10, y0 + 20, { size: fs, color: COL.c4, weight: 700 });
        } else {
          const ta = tan(a), tb = tan(b);
          label(ctx, `tan(α+β) = ${vn(tan(a + b))}`, 10, y0, { size: fs, color: COL.c4, weight: 700 });
          label(ctx, `(tan α + tan β)/(1 − tan α tan β) = ${vn(ta + tb)}/${vn(1 - ta * tb)} = ${vn((ta + tb) / (1 - ta * tb))}`, 10, y0 + 20, { size: narrow ? 10.5 : fs, color: COL.ink });
        }
        setHTML($("w3-stat"), `α + β = ${angShort(a + b)} rad`);
      },
    });
  })();

  /* ---------- 4. dây cung ---------- */
  (() => {
    let al = 2 * PI / 3, be = PI / 4, t = 0, target = 0, F = null;
    const PRE = [[2 * PI / 3, PI / 4], [5 * PI / 4, -PI / 3]];
    const btn = $("w4-rot");
    const setRot = v => { target = v; btn.classList.toggle("on", !!v); btn.textContent = v ? "Trả lại" : "Xoay về A"; };
    btn.addEventListener("click", () => setRot(target ? 0 : 1));
    document.querySelectorAll("#w-chord [data-ch]").forEach(b => b.addEventListener("click", () => { [al, be] = PRE[+b.dataset.ch]; t = 0; setRot(0); }));
    const cv = $("chord-cv");
    dragger(cv, () => { if (!F) return []; const r = -be * t, U = F.p(cos(al + r), sin(al + r)), V = F.p(cos(be + r), sin(be + r)); return [{ id: "U", x: U[0], y: U[1] }, { id: "V", x: V[0], y: V[1] }]; },
      (id, px, py) => { t = 0; setRot(0); const g = snap(norm(F.ang(px, py))); if (id === "U") al = g; else be = g; });
    canvas("chord-cv", [520, 420], {
      step(dt) { t += clamp(target - t, -dt * 1.2, dt * 1.2); },
      draw(ctx, w, h) {
        const wide = w >= 560, rw = wide ? w * 0.56 : w, rh = wide ? h : h - 128, R = Math.min(rw, rh) / 2 / 1.25;
        F = frame(rw / 2, rh / 2, R); const fs = wide ? 12 : 11;
        const O = F.p(0, 0), A = F.p(1, 0); axesCross(ctx, F, 1.2); circ(ctx, F);
        const r = -be * t;
        if (t > 0.001) { // hình gốc mờ
          const U0 = F.p(cos(al), sin(al)), V0 = F.p(cos(be), sin(be)); seg(ctx, U0, V0, rgba(COL.c4, 0.3), 2, [4, 4]); dot(ctx, U0, rgba(COL.c1, 0.35), 4); dot(ctx, V0, rgba(COL.c2, 0.35), 4);
        }
        const U = F.p(cos(al + r), sin(al + r)), V = F.p(cos(be + r), sin(be + r));
        seg(ctx, O, U, COL.c1, 1.6); seg(ctx, O, V, COL.c2, 1.6); seg(ctx, U, V, COL.c4, 3.5);
        arcA(ctx, O, 22, 0, al + r, COL.c1, 1.8); arcA(ctx, O, 32, 0, be + r, COL.c2, 1.8);
        if (t > 0.999) angLab(ctx, O, 46, 0, al - be, "α−β", COL.c1, 11.5);
        dot(ctx, U, COL.c1, 6); dot(ctx, V, COL.c2, 6); dot(ctx, A, COL.ink, 3);
        const ua = al + r, va = be + r;
        label(ctx, t > 0.999 ? "U (α−β)" : "U (α)", U[0] + 12 * cos(ua), U[1] - 12 * sin(ua) + 4, { color: COL.c1, size: 12.5, weight: 700, align: cos(ua) >= 0 ? "left" : "right" });
        label(ctx, t > 0.999 ? "V = A" : "V (β)", V[0] + 12 * cos(va), V[1] - 12 * sin(va) + 4 + (t > 0.999 ? 14 : 0), { color: COL.c2, size: 12.5, weight: 700, align: cos(va) >= 0 ? "left" : "right" });
        label(ctx, "O", O[0] - 5, O[1] + 14, { size: fs, align: "right" });
        const d2a = (cos(al) - cos(be)) ** 2 + (sin(al) - sin(be)) ** 2, d2b = 2 - 2 * cos(al - be), d2now = hypot(cos(ua) - cos(va), sin(ua) - sin(va)) ** 2;
        const tx = wide ? rw + 4 : 10, ty = wide ? Math.max(46, h / 2 - 90) : rh + 12, sz = wide ? 12 : 11.5;
        label(ctx, `UV² lúc này = ${vn(d2now)}`, tx, ty, { size: sz, color: COL.c4, weight: 700 });
        label(ctx, `Cách 1: (cosα−cosβ)² + (sinα−sinβ)² = ${vn(d2a)}`, tx, ty + 24, { size: wide ? 11 : 11, color: COL.ink });
        label(ctx, `Cách 2: 2 − 2cos(α−β) = ${vn(d2b)}`, tx, ty + 44, { size: 11, color: COL.ink });
        label(ctx, `cos(α−β) = ${vn(cos(al - be))}`, tx, ty + 72, { size: sz, color: COL.c1, weight: 700 });
        label(ctx, `cosα·cosβ + sinα·sinβ = ${vn(cos(al) * cos(be) + sin(al) * sin(be))} ✓`, tx, ty + 92, { size: sz, color: COL.ink });
        setHTML($("w4-stat"), `α = ${angShort(al)}, β = ${angShort(be)}`);
      },
    });
  })();

  /* ---------- 5. nhân đôi ---------- */
  (() => {
    let x = 0.55, mode = "dbl", F = null;
    const sl = $("w5-x"), out = $("w5-x-out");
    const setX = v => { x = clamp(snap(v), 0.03, 1.54); sl.value = x; out.textContent = angShort(x); };
    sl.addEventListener("input", () => setX(+sl.value)); setX(x);
    btnGroup("#w-dbl [data-dbl]", "dbl", v => mode = v);
    const cv = $("dbl-cv");
    dragger(cv, () => { if (!F) return []; const P = F.p(cos(2 * x), sin(2 * x)); return [{ id: "P", x: P[0], y: P[1] }]; },
      (id, px, py) => setX(clamp(F.ang(px, py), 0.06, 3.08) / 2),
      (px, py) => F && abs(hypot(px - F.cx, py - F.cy) - F.R) < 30 && py < F.cy + 10 ? "P" : null);
    canvas("dbl-cv", [480, 430], {
      draw(ctx, w, h) {
        const narrow = w < 520, fs = narrow ? 11 : 12.5, bot = 92;
        const R = Math.min((w - 40) / 2, (h - bot - 70) / 1.06); F = frame(w / 2, h - bot - 42, R);
        const c2 = cos(2 * x), s2 = sin(2 * x);
        const B = F.p(-1, 0), A = F.p(1, 0), O = F.p(0, 0), P = F.p(c2, s2), H = F.p(c2, 0);
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(F.cx, F.cy, R, PI, TAU); ctx.stroke();
        seg(ctx, B, A, COL.axis, 1.2);
        if (mode === "half") { fillPoly(ctx, [B, H, P], rgba(COL.c1, 0.14)); fillPoly(ctx, [A, H, P], rgba(COL.red, 0.08)); }
        else fillPoly(ctx, [B, P, A], rgba(COL.c4, 0.06));
        seg(ctx, O, P, COL.muted, 1.3, [4, 3]);
        const hi = { dbl: ["BP", "PA", "PH", "OH"], pow: ["BH", "HA", "BP", "PA"], half: ["PH", "BH", "HA"] }[mode];
        const S = {
          BP: [B, P, COL.c1, "2cos x"], PA: [P, A, COL.c2, "2sin x"], PH: [P, H, COL.red, "sin 2x"], OH: [O, H, COL.c3, "cos 2x"],
          BH: [B, H, COL.c1, narrow ? "1+cos 2x" : "1 + cos 2x = 2cos²x"], HA: [H, A, COL.red, narrow ? "1−cos 2x" : "1 − cos 2x = 2sin²x"] };
        seg(ctx, B, P, COL.ink, 1.5); seg(ctx, P, A, COL.ink, 1.5); seg(ctx, P, H, COL.ink, 1.2);
        for (const k of hi) { const [p, q, col] = S[k]; const off = k === "OH" ? -4 : k === "BH" || k === "HA" ? 4 : 0; seg(ctx, [p[0], p[1] + off], [q[0], q[1] + off], col, 4); }
        rightMark(ctx, P, unit(P, B), unit(P, A), 9); if (abs(c2) < 0.97) rightMark(ctx, H, unit(H, A), [0, -1], 7);
        arcA(ctx, B, 34, 0, x, COL.c4, 2); angLab(ctx, B, 46, 0, x, "x", COL.c4);
        arcA(ctx, O, 20, 0, 2 * x, COL.c3, 2); angLab(ctx, O, 32, 0, 2 * x, "2x", COL.c3);
        // nhãn
        for (const k of hi) {
          const [p, q, col, txt] = S[k];
          if (k === "BP") segLab(ctx, p, q, txt, col, -12, fs);
          else if (k === "PA") segLab(ctx, p, q, txt, col, -12, fs);
          else if (k === "PH") label(ctx, txt, H[0] + (c2 > 0 ? -6 : 6), (P[1] + H[1]) / 2 + 4, { color: col, size: fs, weight: 700, align: c2 > 0 ? "right" : "left" });
          else if (k === "OH") label(ctx, txt, (O[0] + H[0]) / 2, O[1] + 20, { color: col, size: fs, weight: 700, align: "center" });
          else if (k === "BH") label(ctx, txt, Math.max((B[0] + H[0]) / 2, B[0] + 30), O[1] + 22, { color: col, size: fs, weight: 700, align: "center" });
          else if (k === "HA") label(ctx, txt, Math.min((H[0] + A[0]) / 2, A[0] - 30), O[1] + 40, { color: col, size: fs, weight: 700, align: "center" });
        }
        [["B", B, -6, 14, "right"], ["A", A, 6, 14, "left"], ["O", O, -5, -6, "right"], ["H", H, c2 > 0 ? 5 : -5, -6, c2 > 0 ? "left" : "right"], ["P", P, 0, -12, "center"]]
          .forEach(([n, pt, dx, dy, al]) => { if (n === "H" && abs(c2) < 0.06) return; label(ctx, n, pt[0] + dx, pt[1] + dy, { size: 12, color: COL.ink, weight: 600, align: al }); });
        dot(ctx, P, COL.c4, 5.5);
        // kiểm số
        const c = cos(x), s = sin(x), y0 = h - bot + 18, sz = narrow ? 11 : 12;
        const rows = mode === "dbl" ? [["sin 2x", "2 sin x cos x", s2, 2 * s * c], ["cos 2x", "cos²x − sin²x", c2, c * c - s * s]]
          : mode === "pow" ? [["cos²x", "(1 + cos 2x)/2", c * c, (1 + c2) / 2], ["sin²x", "(1 − cos 2x)/2", s * s, (1 - c2) / 2]]
          : [["tan x", "sin 2x/(1 + cos 2x)", tan(x), s2 / (1 + c2)], ["tan x", "(1 − cos 2x)/sin 2x", tan(x), (1 - c2) / s2]];
        rows.forEach(([l, r, a, b], i) => checkLine(ctx, narrow ? 10 : 10 + i * (w / 2), y0 + (narrow ? i * 38 : 0), l, r, a, b, COL.c4, sz));
        setHTML($("w5-stat"), `x = ${angTxt(x)} · 2x = ${angShort(2 * x)}`);
      },
    });
  })();

  /* ---------- 6. tổng thành tích ---------- */
  (() => {
    let a = 2.1, b = 0.5, F = null;
    const cv = $("mid-cv");
    dragger(cv, () => { if (!F) return []; const U = F.p(cos(a), sin(a)), V = F.p(cos(b), sin(b)); return [{ id: "U", x: U[0], y: U[1] }, { id: "V", x: V[0], y: V[1] }]; },
      (id, px, py) => { const g = snap(norm(F.ang(px, py))); if (id === "U") a = g; else b = g; });
    canvas("mid-cv", [500, 420], {
      draw(ctx, w, h) {
        const wide = w >= 560, rw = wide ? w * 0.56 : w, rh = wide ? h : h - 112, R = Math.min(rw, rh) / 2 / 1.3;
        F = frame(rw / 2, rh / 2, R); const fs = wide ? 12 : 11;
        const O = F.p(0, 0), m = (a + b) / 2, hd = (a - b) / 2, k = cos(hd);
        const U = F.p(cos(a), sin(a)), V = F.p(cos(b), sin(b)), S2 = F.p(cos(a) + cos(b), sin(a) + sin(b)), M = F.p(k * cos(m), k * sin(m));
        ctx.save(); ctx.beginPath(); ctx.rect(2, 2, rw - 4, rh - 4); ctx.clip();
        axesCross(ctx, F, 1.25); circ(ctx, F);
        seg(ctx, F.p(-1.25 * cos(m), -1.25 * sin(m)), F.p(1.25 * cos(m), 1.25 * sin(m)), COL.gold, 1.6, [6, 5]);
        fillPoly(ctx, [O, U, S2, V], rgba(COL.c4, 0.07));
        seg(ctx, U, S2, rgba(COL.c4, 0.45), 1.2, [3, 3]); seg(ctx, V, S2, rgba(COL.c4, 0.45), 1.2, [3, 3]);
        seg(ctx, O, U, COL.c1, 2); seg(ctx, O, V, COL.c2, 2); seg(ctx, U, V, COL.ink, 1.5);
        seg(ctx, O, M, COL.c4, 4);
        if (abs(k) > 0.04 && abs(sin(hd)) > 0.04) rightMark(ctx, M, unit(M, U), unit(M, O), 7);
        // hình chiếu của M
        seg(ctx, M, F.p(k * cos(m), 0), rgba(COL.c1, 0.6), 1, [3, 3]); seg(ctx, M, F.p(0, k * sin(m)), rgba(COL.red, 0.6), 1, [3, 3]);
        dot(ctx, F.p(k * cos(m), 0), COL.c1, 3); dot(ctx, F.p(0, k * sin(m)), COL.red, 3);
        arcA(ctx, O, 18, 0, m, COL.gold, 1.8);
        dot(ctx, U, COL.c1, 6); dot(ctx, V, COL.c2, 6); dot(ctx, M, COL.c4, 5);
        label(ctx, "U (a)", U[0] + 12 * cos(a), U[1] - 12 * sin(a) + 4, { color: COL.c1, size: 12.5, weight: 700, align: cos(a) >= 0 ? "left" : "right" });
        label(ctx, "V (b)", V[0] + 12 * cos(b), V[1] - 12 * sin(b) + 4, { color: COL.c2, size: 12.5, weight: 700, align: cos(b) >= 0 ? "left" : "right" });
        label(ctx, "M", M[0] + 8, M[1] - 8, { color: COL.c4, size: 12.5, weight: 700 });
        segLab(ctx, O, M, "cos((a−b)/2)", COL.c4, k >= 0 ? 13 : -13, fs);
        label(ctx, "O", O[0] - 5, O[1] + 14, { size: fs, align: "right" });
        ctx.restore();
        const tx = wide ? rw + 4 : 10, ty = wide ? Math.max(48, h / 2 - 80) : rh + 12, sz = wide ? 12 : 11;
        checkLine(ctx, tx, ty, "sin a + sin b", "2 sin((a+b)/2)·cos((a−b)/2)", sin(a) + sin(b), 2 * sin(m) * k, COL.red, sz);
        checkLine(ctx, tx, ty + (wide ? 52 : 46), "cos a + cos b", "2 cos((a+b)/2)·cos((a−b)/2)", cos(a) + cos(b), 2 * cos(m) * k, COL.c1, sz);
        if (wide) label(ctx, `OM = |cos((a−b)/2)| = ${vn(abs(k))}`, tx, ty + 112, { size: 12, color: COL.c4, weight: 700 });
        setHTML($("w6-stat"), `a = ${angShort(a)}, b = ${angShort(b)}`);
      },
    });
  })();

  /* ---------- 7. nhân ba ---------- */
  (() => {
    let x = 0.6;
    const sl = $("w7-x"), out = $("w7-x-out");
    const setX = v => { x = clamp(snap(v), 0, PI); sl.value = x; out.textContent = angShort(x); };
    sl.addEventListener("input", () => setX(+sl.value)); setX(x);
    $("w7-pi9").addEventListener("click", () => setX(PI / 9));
    canvas("tri-cv", [620, 400], {
      draw(ctx, w, h) {
        const wide = w >= 520, bot = wide ? 50 : 84, fs = wide ? 12 : 11;
        // vùng quạt và vùng đồ thị
        const fr = wide ? { x: 0, y: 0, w: w * 0.48, h: h - bot } : { x: 0, y: 0, w, h: (h - bot) * 0.5 };
        const pr = wide ? { x: w * 0.5, y: 0, w: w * 0.5, h: h - bot } : { x: 0, y: (h - bot) * 0.5, w, h: (h - bot) * 0.5 };
        const R = Math.min(fr.w, fr.h) / 2 / 1.2, F = frame(fr.x + fr.w / 2, fr.y + fr.h / 2, R), O = F.p(0, 0);
        axesCross(ctx, F, 1.15); circ(ctx, F);
        const cols = [COL.ink, COL.c1, COL.c3, COL.c4];
        const Pk = k => F.p(cos(k * x), sin(k * x));
        for (let k = 0; k <= 3; k++) seg(ctx, O, Pk(k), cols[k], k === 3 ? 2.6 : 1.8);
        for (let n = 1; n <= 2; n++) { const A = Pk(n - 1), B = Pk(n + 1), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; seg(ctx, A, B, rgba(cols[n], 0.7), 1.3, [4, 3]); dot(ctx, M, cols[n], 4, true); }
        const c = cos(x), s = sin(x);
        seg(ctx, Pk(3), F.p(cos(3 * x), 0), rgba(COL.c4, 0.6), 1, [3, 3]); dot(ctx, F.p(cos(3 * x), 0), COL.c4, 3.5);
        arcA(ctx, O, 16, 0, x, COL.c1, 1.8);
        for (let k = 0; k <= 3; k++) { const p = Pk(k), t = k * x; dot(ctx, p, cols[k], 4.5); label(ctx, "P" + k, p[0] + 13 * cos(t), p[1] - 13 * sin(t) + 4, { color: cols[k], size: 12, weight: 700, align: "center" }); }
        // đồ thị y = 4c³ − 3c
        const pl = pr.x + 34, prr = pr.x + pr.w - 14, pt = pr.y + 16, pb = pr.y + pr.h - 22;
        const X = v => pl + (v + 1) / 2 * (prr - pl), Y = v => pb - (v + 1.1) / 2.2 * (pb - pt);
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1;
        [-1, 0, 1].forEach(v => { ctx.beginPath(); ctx.moveTo(pl, Y(v)); ctx.lineTo(prr, Y(v)); ctx.stroke(); label(ctx, vn(v, 0), pl - 6, Y(v) + 4, { size: 10.5, align: "right" }); });
        [-1, 0, 1].forEach(v => { ctx.beginPath(); ctx.moveTo(X(v), pt); ctx.lineTo(X(v), pb); ctx.stroke(); label(ctx, vn(v, 0), X(v), pb + 14, { size: 10.5, align: "center" }); });
        ctx.strokeStyle = COL.c4; ctx.lineWidth = 2.2; ctx.beginPath();
        for (let i = 0; i <= 200; i++) { const v = -1 + i / 100, y = 4 * v ** 3 - 3 * v; i ? ctx.lineTo(X(v), Y(y)) : ctx.moveTo(X(v), Y(y)); } ctx.stroke();
        label(ctx, "y = 4c³ − 3c", prr, pt + 12, { color: COL.c4, size: fs, weight: 700, align: "right" });
        const a3 = cos(3 * x); seg(ctx, [pl, Y(a3)], [prr, Y(a3)], COL.gold, 1.4, [5, 4]);
        [x + 2 * PI / 3, x - 2 * PI / 3].forEach(t => dot(ctx, [X(cos(t)), Y(a3)], COL.gold, 4, true));
        dot(ctx, [X(c), Y(a3)], COL.c1, 5.5);
        label(ctx, "c", prr - 2, pb - 6, { size: 11, italic: true, align: "right" });
        // kiểm số
        const y0 = h - bot + 18, sz = wide ? 11.5 : 11;
        if (wide) {
          checkLine(ctx, 10, y0, "cos 3x", "4cos³x − 3cos x", a3, 4 * c ** 3 - 3 * c, COL.c4, sz);
          checkLine(ctx, w / 2, y0, "sin 3x", "3sin x − 4sin³x", sin(3 * x), 3 * s - 4 * s ** 3, COL.c4, sz);
        } else {
          checkLine(ctx, 10, y0, "cos 3x", "4cos³x − 3cos x", a3, 4 * c ** 3 - 3 * c, COL.c4, sz);
          checkLine(ctx, 10, y0 + 36, "sin 3x", "3sin x − 4sin³x", sin(3 * x), 3 * s - 4 * s ** 3, COL.c4, sz);
        }
        const p9 = abs(x - PI / 9) < 1e-9;
        setHTML($("w7-stat"), p9 ? "x = π/9: cos x là nghiệm của 8c³ − 6c − 1 = 0" : `x = ${angShort(x)} · 3x = ${angShort(3 * x)}`);
      },
    });
  })();

  /* ---------- hình: Ptolemy (kéo được B và D) ---------- */
  (() => {
    let al = 0.9, be = 0.6, F = null;
    const cv = $("ptol-cv");
    const pts = () => { const A = [-0.5, 0], B = [A[0] + cos(al) * cos(-al), cos(al) * sin(-al)], D = [A[0] + cos(be) * cos(be), cos(be) * sin(be)]; return { A, B, C: [0.5, 0], D }; };
    dragger(cv, () => { if (!F) return []; const q = pts(), B = F.p(...q.B), D = F.p(...q.D); return [{ id: "B", x: B[0], y: B[1] }, { id: "D", x: D[0], y: D[1] }]; },
      (id, px, py) => { // góc nội tiếp tại A = nửa góc ở tâm tính từ C
        const th = F.ang(px, py), v = clamp(abs(th) / 2, 0.05, PI / 2 - 0.05);
        if (id === "B") al = v; else be = v; });
    canvas("ptol-cv", [340, 320], {
      draw(ctx, w, h) {
        const narrow = w < 520, fs = narrow ? 11 : 12.5, R = Math.min(w * 0.42, (h - 54) / 2 * 0.86) ;
        F = frame(w / 2, (h - 40) / 2 + 4, R * 2); // 1 đơn vị = đường kính
        const q = pts(), [A, B, C, D] = [q.A, q.B, q.C, q.D].map(p => F.p(...p));
        ctx.strokeStyle = COL.line; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(F.cx, F.cy, R, 0, TAU); ctx.stroke();
        fillPoly(ctx, [A, B, C, D], rgba(COL.c4, 0.06));
        seg(ctx, A, C, COL.ink, 1.6); seg(ctx, B, D, COL.c4, 3.2);
        seg(ctx, A, B, COL.c1, 3); seg(ctx, B, C, COL.red, 3); seg(ctx, A, D, COL.c1, 3); seg(ctx, D, C, COL.red, 3);
        rightMark(ctx, B, unit(B, A), unit(B, C), 8); rightMark(ctx, D, unit(D, A), unit(D, C), 8);
        arcA(ctx, A, 30, -al, 0, COL.c2, 2); angLab(ctx, A, 42, -al, 0, "α", COL.c2);
        arcA(ctx, A, 30, 0, be, COL.c3, 2); angLab(ctx, A, 42, 0, be, "β", COL.c3);
        segLab(ctx, A, B, narrow ? "cosα" : "cos α", COL.c1, 13, fs); segLab(ctx, B, C, narrow ? "sinα" : "sin α", COL.red, 13, fs);
        segLab(ctx, A, D, narrow ? "cosβ" : "cos β", COL.c1, -13, fs); segLab(ctx, D, C, narrow ? "sinβ" : "sin β", COL.red, -13, fs);
        const mid = [(B[0] + D[0]) / 2, (B[1] + D[1]) / 2]; label(ctx, "sin(α+β)", mid[0] + 8, mid[1] + 18, { color: COL.c4, size: fs, weight: 700 });
        label(ctx, "1", (A[0] + C[0]) / 2 - 26, A[1] - 6, { size: fs, color: COL.ink, weight: 700 });
        [["A", A, -8, 4, "right"], ["C", C, 8, 4, "left"], ["B", B, 0, 18, "center"], ["D", D, 0, -9, "center"]].forEach(([n, p, dx, dy, a]) => label(ctx, n, p[0] + dx, p[1] + dy, { size: 13, weight: 700, color: COL.ink, align: a }));
        dot(ctx, B, COL.ink, 4); dot(ctx, D, COL.ink, 4);
        const ab = cos(al), bc = sin(al), ad = cos(be), cd = sin(be), bd = hypot(B[0] - D[0], B[1] - D[1]) / (2 * R);
        label(ctx, `AC·BD = ${vn(bd)}   AB·CD + BC·AD = ${vn(ab * cd + bc * ad)}   α+β = ${vn(al + be, 2)} rad`, w / 2, h - 12, { size: narrow ? 10.5 : 12, color: COL.ink, align: "center" });
      },
    });
  })();

  /* ---------- hình: tam giác vàng ---------- */
  (() => {
    const xg = (sqrt(5) - 1) / 2;
    canvas("gold-cv", [340, 340], {
      draw(ctx, w, h) {
        const narrow = w < 520, fs = narrow ? 11 : 12.5;
        const Hh = cos(PI / 10), k = Math.min((h - 22 - 70) / Hh, (w - 60) / (2 * sin(PI / 10)) * 0.9, 300);
        const Ax = w / 2, Ay = 22, p = (X, Y) => [Ax + k * X, Ay + k * Y];
        const A = p(0, 0), B = p(-sin(PI / 10), Hh), C = p(sin(PI / 10), Hh), D = p(xg * sin(PI / 10), xg * Hh);
        fillPoly(ctx, [B, C, D], rgba(COL.gold, 0.22));
        seg(ctx, A, B, COL.ink, 2); seg(ctx, A, C, COL.ink, 2); seg(ctx, B, C, COL.c2, 3.2); seg(ctx, B, D, COL.c2, 3.2); seg(ctx, A, D, COL.c2, 3.2);
        const Mab = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; seg(ctx, D, Mab, COL.c1, 1.4, [4, 3]); rightMark(ctx, Mab, unit(Mab, A), unit(Mab, D), 6);
        // góc (đơn vị toán học: y hướng lên nên đổi dấu)
        const ang = (P, Q) => atan2(-(Q[1] - P[1]), Q[0] - P[0]);
        const arcBetween = (P, Q1, Q2, r, txt, col) => { let a1 = ang(P, Q1), a2 = ang(P, Q2); if (a2 - a1 > PI) a2 -= TAU; if (a1 - a2 > PI) a1 -= TAU; arcA(ctx, P, r, a1, a2, col, 2); angLab(ctx, P, r + 13, a1, a2, txt, col, 11.5); };
        arcBetween(A, B, C, 34, "π/5", COL.c4);
        arcBetween(B, C, D, 26, "π/5", COL.c4); arcBetween(B, D, A, 40, "π/5", COL.c4);
        arcBetween(C, A, B, 24, "2π/5", COL.c3); arcBetween(D, B, C, 20, "2π/5", COL.c3);
        segLab(ctx, A, B, "1", COL.ink, 12, fs); segLab(ctx, B, C, "x", COL.c2, -2 - 14, fs);
        segLab(ctx, A, D, "x", COL.c2, -12, fs); segLab(ctx, D, C, "1 − x", COL.muted, -14, fs, "left"); segLab(ctx, B, D, "x", COL.c2, 12, fs);
        [["A", A, 0, -6, "center"], ["B", B, -8, 6, "right"], ["C", C, 8, 6, "left"], ["D", D, 9, 2, "left"]].forEach(([n, q, dx, dy, a]) => label(ctx, n, q[0] + dx, q[1] + dy, { size: 13, weight: 700, color: COL.ink, align: a }));
        label(ctx, `x = (√5 − 1)/2 ≈ ${vn(xg)}`, 10, h - 28, { size: fs, color: COL.c2, weight: 700 });
        label(ctx, `cos(π/5) = 1/(2x) = ${vn(1 / (2 * xg))} = (1 + √5)/4`, 10, h - 10, { size: fs, color: COL.c1, weight: 700 });
      },
    });
  })();
});
