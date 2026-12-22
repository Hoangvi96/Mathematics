/* ==========================================================
   Số phức — các mô phỏng
   1. cộng / nhân z·w        2. (1+iθ/n)^n → e^{iθ}     3. căn bậc n
   4. số vòng quấn (định lý cơ bản)   5. tô màu miền
   6. phasor mạch RLC        7. tập Mandelbrot
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\C": "\\mathbb{C}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange, arrow } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 520) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 2) => { const s = (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace(".", ","); return s.replace("-", "−"); };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const deg = a => vn(a * 180 / PI, 1) + "°";
  // số phức dạng [re, im]
  const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cdiv = (a, b) => { const m = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / m, (a[1] * b[0] - a[0] * b[1]) / m]; };
  const cabs = a => Math.hypot(a[0], a[1]), carg = a => Math.atan2(a[1], a[0]);
  const fc = (z, d = 2) => { const im = Math.abs(z[1]) < 0.5 * 10 ** -d ? 0 : z[1]; return `${vn(z[0], d)} ${im < 0 ? "−" : "+"} ${vn(Math.abs(im), d)}i`; };
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.draw(C.ctx, C.w, C.h, 0); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h, dt); } });
    fit(); C.resize(); return C;
  }
  const pos = (cv, e) => { const R = cv.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; };
  // hệ toạ độ: tâm (cx, cy), S pixel mỗi đơn vị, trục ảo hướng lên
  const plane = (cx, cy, S) => ({ cx, cy, S, X: x => cx + x * S, Y: y => cy - y * S, P: z => [cx + z[0] * S, cy - z[1] * S], inv: (px, py) => [(px - cx) / S, (cy - py) / S] });
  function grid(ctx, P, x0, y0, x1, y1, labels = true) {
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
    ctx.strokeStyle = COL.grid; ctx.lineWidth = 1;
    const a = Math.floor(P.inv(x0, 0)[0]), b = Math.ceil(P.inv(x1, 0)[0]), c = Math.floor(P.inv(0, y1)[1]), d = Math.ceil(P.inv(0, y0)[1]);
    for (let k = a; k <= b; k++) { ctx.beginPath(); ctx.moveTo(P.X(k), y0); ctx.lineTo(P.X(k), y1); ctx.stroke(); }
    for (let k = c; k <= d; k++) { ctx.beginPath(); ctx.moveTo(x0, P.Y(k)); ctx.lineTo(x1, P.Y(k)); ctx.stroke(); }
    ctx.strokeStyle = COL.axis; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x0, P.cy); ctx.lineTo(x1, P.cy); ctx.moveTo(P.cx, y0); ctx.lineTo(P.cx, y1); ctx.stroke();
    if (labels) {
      for (let k = a; k <= b; k++) if (k && P.X(k) > x0 + 8 && P.X(k) < x1 - 8) label(ctx, String(k).replace("-", "−"), P.X(k), P.cy + 13, { size: 10.5, align: "center" });
      for (let k = c; k <= d; k++) if (k && P.Y(k) > y0 + 8 && P.Y(k) < y1 - 6) label(ctx, (k === 1 ? "" : k === -1 ? "−" : String(k).replace("-", "−")) + "i", P.cx - 5, P.Y(k) + 4, { size: 10.5, align: "right" });
    }
    ctx.restore();
  }
  const dot = (ctx, x, y, r, col, hollow = false) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (hollow) { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = col; ctx.fill(); } };
  // kéo điểm: pts() trả về toạ độ pixel; onDrag(i, px, py); onFree(px, py) khi bấm vào chỗ trống
  function draggable(cv, pts, onDrag, onFree, onHover) {
    let act = -1;
    cv.addEventListener("pointerdown", e => {
      const [x, y] = pos(cv, e), P = pts(); let best = -1, bd = 26;
      P.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = i; } });
      if (best >= 0) { act = best; onDrag(best, x, y); } else if (onFree) { act = -2; onFree(x, y); } else return;
      cv.setPointerCapture(e.pointerId); e.preventDefault();
    });
    cv.addEventListener("pointermove", e => {
      const [x, y] = pos(cv, e);
      if (act >= 0) onDrag(act, x, y); else if (act === -2) onFree(x, y); else if (onHover) onHover(x, y);
    });
    const up = () => { act = -1; };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    if (onHover) cv.addEventListener("pointerleave", () => { if (act === -1) onHover(null); });
  }
  const arc = (ctx, P, r, a0, a1, col, lw = 2) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(P.cx, P.cy, r, -a0, -a1, a1 > a0); ctx.stroke(); };
  const hex2rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };

  /* ---------- 1. cộng và nhân ---------- */
  (() => {
    const cv = $("mul-cv");
    let z = [1.2, 0.6], w = [0.8, 0.9], op = "mul", P = plane(0, 0, 1);
    const LIM = 1.6, lim = p => { const r = cabs(p); return r > LIM ? [p[0] * LIM / r, p[1] * LIM / r] : p; };
    draggable(cv, () => [P.P(z), P.P(w)], (i, x, y) => { const q = lim(P.inv(x, y)); if (i === 0) z = q; else w = q; });
    btnGroup("#w-mul [data-op]", "op", v => { op = v; });
    $("w1-i").addEventListener("click", () => { w = [0, 1]; });
    canvas("mul-cv", [380, 400], {
      draw(ctx, W, H) {
        P = plane(W / 2, H / 2, (Math.min(W, H) / 2 - 8) / 2.7);
        grid(ctx, P, 0, 0, W, H);
        const r = op === "mul" ? cm(z, w) : [z[0] + w[0], z[1] + w[1]];
        const [zx, zy] = P.P(z), [wx, wy] = P.P(w), [rx, ry] = P.P(r), [ox, oy] = [P.cx, P.cy];
        if (op === "mul") {
          // ảnh của lưới qua u ↦ w·u
          ctx.strokeStyle = rgba(COL.c2, 0.33); ctx.lineWidth = 1;
          for (let k = -5; k <= 5; k++) for (const vert of [true, false]) {
            const A = cm(w, vert ? [k, -6] : [-6, k]), B = cm(w, vert ? [k, 6] : [6, k]);
            ctx.beginPath(); ctx.moveTo(...P.P(A)); ctx.lineTo(...P.P(B)); ctx.stroke();
          }
          // hai tam giác đồng dạng
          const tri = (a, b, c, col) => { ctx.fillStyle = rgba(col, 0.16); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(...P.P(a)); ctx.lineTo(...P.P(b)); ctx.lineTo(...P.P(c)); ctx.closePath(); ctx.fill(); ctx.stroke(); };
          tri([0, 0], [1, 0], z, COL.c1); tri([0, 0], w, r, COL.c4);
          dot(ctx, P.X(1), P.cy, 4, COL.ink); label(ctx, "1", P.X(1) + 4, P.cy - 6, { size: 12, color: COL.ink, weight: 700 });
          const az = carg(z), aw = carg(w);
          arc(ctx, P, 20, 0, az, COL.c1); arc(ctx, P, 28, az, az + aw, COL.c2, 2.5);
        } else {
          ctx.strokeStyle = rgba(COL.c2, 0.3); ctx.lineWidth = 1;
          for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(P.X(k + w[0]), 0); ctx.lineTo(P.X(k + w[0]), H); ctx.moveTo(0, P.Y(k + w[1])); ctx.lineTo(W, P.Y(k + w[1])); ctx.stroke(); }
          ctx.setLineDash([5, 4]); ctx.strokeStyle = COL.muted; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(zx, zy); ctx.lineTo(rx, ry); ctx.lineTo(wx, wy); ctx.stroke(); ctx.setLineDash([]);
        }
        arrow(ctx, ox, oy, zx - ox, zy - oy, COL.c1, 2.2, 9);
        arrow(ctx, ox, oy, wx - ox, wy - oy, COL.c2, 2.2, 9);
        arrow(ctx, ox, oy, rx - ox, ry - oy, COL.c4, 2.6, 10);
        dot(ctx, zx, zy, 7, COL.c1); dot(ctx, wx, wy, 7, COL.c2); dot(ctx, rx, ry, 5, COL.c4);
        const tag = (txt, x, y, col) => label(ctx, txt, x + 9, y - 9, { size: 14, color: col, weight: 700, italic: true });
        tag("z", zx, zy, COL.c1); tag("w", wx, wy, COL.c2); tag(op === "mul" ? "zw" : "z+w", rx, ry, COL.c4);
        if (op === "mul") {
          const az = carg(z), aw = carg(w), s = az + aw, ar = carg(r);
          const mod = Math.abs(s - ar) > 1e-6 ? ` ≡ ${deg(ar)}` : "";
          setHTML($("w1-stat"), `|z|·|w| = ${vn(cabs(z))}·${vn(cabs(w))} = <b>${vn(cabs(r))}</b> · góc ${deg(az)} + ${deg(aw)} = <b>${deg(s)}</b>${mod}`);
        } else setHTML($("w1-stat"), `z + w = (${fc(z)}) + (${fc(w)}) = <b>${fc(r)}</b>`);
      },
    });
  })();

  /* ---------- 2. (1 + iθ/n)^n ---------- */
  (() => {
    let n = 6, th = PI;
    bindRange("w2-n", v => String(v), v => { n = v; });
    const tOut = v => `${vn(v)} (${vn(v * 180 / PI, 0)}°)`;
    bindRange("w2-t", tOut, v => { th = v; });
    $("w2-pi").addEventListener("click", () => { const el = $("w2-t"); el.value = PI; el.dispatchEvent(new Event("input")); });
    canvas("euler-cv", [380, 400], {
      draw(ctx, W, H) {
        const pts = [[1, 0]], f = [1, th / n];
        for (let k = 0; k < n; k++) pts.push(cm(pts[k], f));
        const R = clamp(Math.max(...pts.map(cabs)), 1.15, 3.2) * 1.06;
        const P = plane(W / 2, H / 2, (Math.min(W, H) / 2 - 6) / R);
        grid(ctx, P, 0, 0, W, H, R < 2.2);
        ctx.strokeStyle = COL.line; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(P.cx, P.cy, P.S, 0, TAU); ctx.stroke();
        arc(ctx, P, P.S, 0, th, COL.c2, 3);
        // các bán kính và tam giác vuông
        const thin = n > 60;
        ctx.strokeStyle = rgba(COL.c1, thin ? 0.12 : 0.25); ctx.lineWidth = 1;
        for (let k = 1; k <= n; k++) { ctx.beginPath(); ctx.moveTo(P.cx, P.cy); ctx.lineTo(...P.P(pts[k])); ctx.stroke(); }
        ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(...P.P(pts[0]));
        for (let k = 1; k <= n; k++) ctx.lineTo(...P.P(pts[k])); ctx.stroke();
        if (n <= 40) for (let k = 1; k < n; k++) dot(ctx, ...P.P(pts[k]), 2.5, COL.c1);
        const e = [Math.cos(th), Math.sin(th)], end = pts[n];
        dot(ctx, ...P.P(e), 8, COL.c2, true); dot(ctx, ...P.P(end), 5.5, COL.c1);
        const [ex, ey] = P.P(e);
        const lx = ex + (e[0] >= 0 ? 10 : -34), ly = ey + (e[1] >= 0 ? -10 : 20);
        label(ctx, "e", lx, ly, { size: 14, color: COL.c2, weight: 700, italic: true }); label(ctx, "iθ", lx + 9, ly - 7, { size: 11, color: COL.c2, weight: 700, italic: true });
        dot(ctx, P.X(1), P.cy, 3.5, COL.ink);
        const err = cabs([end[0] - e[0], end[1] - e[1]]);
        setHTML($("w2-stat"), `(1+iθ/${n})<sup>${n}</sup> = <b>${fc(end, 3)}</b> · e<sup>iθ</sup> = ${fc(e, 3)} · cách nhau ${vn(err, 3)}`);
      },
    });
  })();

  /* ---------- 3. căn bậc n ---------- */
  (() => {
    const cv = $("roots-cv");
    let n = 5, w = [1, 0], P = plane(0, 0, 1), spin = -1, a0 = 0, rho0 = 1, trail = [];
    bindRange("w3-n", v => String(v), v => { n = v; trail = []; spin = -1; });
    draggable(cv, () => [P.P(w)], (i, x, y) => { spin = -1; trail = []; const q = P.inv(x, y), r = cabs(q); w = r > 1.5 ? [q[0] * 1.5 / r, q[1] * 1.5 / r] : r < 0.05 ? [0.05, 0] : q; });
    $("w3-one").addEventListener("click", () => { w = [1, 0]; spin = -1; trail = []; });
    $("w3-spin").addEventListener("click", () => { spin = 0; a0 = carg(w); rho0 = cabs(w); trail = []; });
    canvas("roots-cv", [360, 380], {
      step(dt) {
        if (spin < 0) return;
        spin = Math.min(TAU, spin + dt * TAU / 5);
        w = [rho0 * Math.cos(a0 + spin), rho0 * Math.sin(a0 + spin)];
        const a = (a0 + spin) / n, r = rho0 ** (1 / n); trail.push([r * Math.cos(a), r * Math.sin(a)]);
        if (spin >= TAU) spin = -1;
      },
      draw(ctx, W, H) {
        P = plane(W / 2, H / 2, (Math.min(W, H) / 2 - 10) / 1.6);
        grid(ctx, P, 0, 0, W, H);
        ctx.strokeStyle = COL.line; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(P.cx, P.cy, P.S, 0, TAU); ctx.stroke();
        const rho = cabs(w), al = carg(w), r = rho ** (1 / n);
        const roots = Array.from({ length: n }, (_, k) => [r * Math.cos((al + TAU * k) / n), r * Math.sin((al + TAU * k) / n)]);
        ctx.setLineDash([4, 4]); ctx.strokeStyle = rgba(COL.c1, 0.6); ctx.beginPath(); ctx.arc(P.cx, P.cy, r * P.S, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = rgba(COL.c1, 0.12); ctx.strokeStyle = COL.c1; ctx.lineWidth = 2;
        ctx.beginPath(); roots.forEach((q, k) => k ? ctx.lineTo(...P.P(q)) : ctx.moveTo(...P.P(q))); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = rgba(COL.c1, 0.35); ctx.lineWidth = 1;
        roots.forEach(q => { ctx.beginPath(); ctx.moveTo(P.cx, P.cy); ctx.lineTo(...P.P(q)); ctx.stroke(); });
        if (trail.length > 1) { ctx.strokeStyle = COL.c4; ctx.lineWidth = 3; ctx.beginPath(); trail.forEach((q, k) => k ? ctx.lineTo(...P.P(q)) : ctx.moveTo(...P.P(q))); ctx.stroke(); dot(ctx, ...P.P(trail[trail.length - 1]), 8, COL.c4, true); }
        roots.forEach((q, k) => { const [x, y] = P.P(q); dot(ctx, x, y, k === 0 ? 6.5 : 5, k === 0 ? COL.c4 : COL.c1);
          if (W >= 360 || n <= 8) label(ctx, "z" + String(k).replace(/\d/g, ch => "₀₁₂₃₄₅₆₇₈₉"[ch]), x + (q[0] >= 0 ? 8 : -8), y + (q[1] >= 0 ? -7 : 15), { size: 11.5, color: k === 0 ? COL.c4 : COL.c1, weight: 700, align: q[0] >= 0 ? "left" : "right" }); });
        const [wx, wy] = P.P(w);
        arrow(ctx, P.cx, P.cy, wx - P.cx, wy - P.cy, COL.c2, 2, 8); dot(ctx, wx, wy, 7, COL.c2);
        label(ctx, "w", wx + 9, wy + 20, { size: 14, color: COL.c2, weight: 700, italic: true });
        const s = roots.reduce((a, q) => [a[0] + q[0], a[1] + q[1]], [0, 0]);
        setHTML($("w3-stat"), `n = ${n} · bán kính |w|<sup>1/${n}</sup> = ${vn(r)} · cách nhau ${vn(360 / n, 1)}° · tổng các căn = ${vn(cabs(s) < 1e-9 ? 0 : cabs(s))}`);
      },
    });
  })();

  /* ---------- 4. số vòng quấn ---------- */
  (() => {
    const cv = $("fta-cv");
    let R = [[0.9, 0.6], [-1.3, -0.4], [0.3, -1.6]], r = 0.6, hide = false, play = false, t = 0, Pz = plane(0, 0, 1);
    const p = z => R.reduce((a, q) => cm(a, [z[0] - q[0], z[1] - q[1]]), [1, 0]);
    const rIn = $("w4-r");
    bindRange("w4-r", v => vn(v), v => { r = v; });
    draggable(cv, () => hide ? [] : R.map(q => Pz.P(q)), (i, x, y) => { const q = Pz.inv(x, y), m = cabs(q); R[i] = m > 2.4 ? [q[0] * 2.4 / m, q[1] * 2.4 / m] : q; });
    $("w4-hide").addEventListener("click", e => { hide = !hide; e.target.classList.toggle("on", hide); e.target.textContent = hide ? "Hiện nghiệm" : "Ẩn nghiệm"; });
    $("w4-play").addEventListener("click", e => { play = !play; e.target.classList.toggle("on", play); if (play && r > 2.4) { rIn.value = 0.05; rIn.dispatchEvent(new Event("input")); } });
    canvas("fta-cv", [600, 380], {
      step(dt) {
        t = (t + dt * 0.35) % 1;
        if (play) { const v = Math.min(2.5, r + dt * 0.35); rIn.value = v; rIn.dispatchEvent(new Event("input")); if (v >= 2.5) { play = false; $("w4-play").classList.remove("on"); } }
      },
      draw(ctx, W, H) {
        const narrow = W < 520, pw = narrow ? W : W / 2, ph = narrow ? H / 2 : H;
        const ox2 = narrow ? 0 : pw, oy2 = narrow ? ph : 0;
        Pz = plane(pw / 2, ph / 2, (Math.min(pw, ph) / 2 - 8) / 2.6);
        grid(ctx, Pz, 0, 0, pw, ph);
        // đường tròn |z| = r
        ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(Pz.cx, Pz.cy, r * Pz.S, 0, TAU); ctx.stroke();
        const inside = R.filter(q => cabs(q) < r).length;
        if (!hide) R.forEach(q => { const [x, y] = Pz.P(q); dot(ctx, x, y, 6.5, cabs(q) < r ? COL.red : rgba(COL.red, 0.45)); });
        label(ctx, "mặt phẳng z", 8, 16, { size: 11.5, weight: 600 });
        // ảnh p(z), co theo bán kính: w ↦ w·g(|w|)/|w|, g(ρ) = ρ/(ρ+1)
        const N = 900, Pw = plane(ox2 + pw / 2, oy2 + ph / 2, Math.min(pw, ph) / 2 - 10);
        const sq = v => { const m = cabs(v); return m < 1e-12 ? [0, 0] : [v[0] / (m + 1), v[1] / (m + 1)]; };
        ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(Pw.cx, Pw.cy, Pw.S, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = COL.axis; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(Pw.cx - Pw.S, Pw.cy); ctx.lineTo(Pw.cx + Pw.S, Pw.cy); ctx.moveTo(Pw.cx, Pw.cy - Pw.S); ctx.lineTo(Pw.cx, Pw.cy + Pw.S); ctx.stroke();
        if (narrow) { ctx.strokeStyle = COL.line; ctx.beginPath(); ctx.moveTo(0, ph); ctx.lineTo(W, ph); ctx.stroke(); }
        else { ctx.strokeStyle = COL.line; ctx.beginPath(); ctx.moveTo(pw, 0); ctx.lineTo(pw, H); ctx.stroke(); }
        let wind = 0, prev = null, minA = Infinity, pts = [];
        for (let k = 0; k <= N; k++) {
          const a = TAU * k / N, v = p([r * Math.cos(a), r * Math.sin(a)]);
          minA = Math.min(minA, cabs(v)); const g = carg(v);
          if (prev !== null) { let d = g - prev; if (d > PI) d -= TAU; if (d < -PI) d += TAU; wind += d; }
          prev = g; pts.push(Pw.P(sq(v)));
        }
        const W_ = Math.round(wind / TAU), onZero = minA < 0.02;
        ctx.strokeStyle = COL.c4; ctx.lineWidth = 2; ctx.beginPath(); pts.forEach((q, k) => k ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.stroke();
        for (const f of [0.125, 0.375, 0.625, 0.875]) { const k = Math.floor(f * N), a = pts[k], b = pts[k + 3], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > 1e-6) arrow(ctx, a[0], a[1], 12 * (b[0] - a[0]) / L, 12 * (b[1] - a[1]) / L, COL.c4, 2, 9); }
        dot(ctx, Pw.cx, Pw.cy, 4.5, COL.ink); label(ctx, "0", Pw.cx + 6, Pw.cy + 14, { size: 11.5, color: COL.ink, weight: 700 });
        // điểm chạy
        const a = TAU * t, zt = [r * Math.cos(a), r * Math.sin(a)];
        dot(ctx, ...Pz.P(zt), 5, COL.c2); dot(ctx, ...Pw.P(sq(p(zt))), 5, COL.c2);
        label(ctx, "mặt phẳng w = p(z)", ox2 + 8, oy2 + 16, { size: 11.5, weight: 600 });
        label(ctx, onZero ? "đi qua 0!" : `W = ${W_}`, ox2 + pw - 8, oy2 + 18, { size: 14, weight: 700, color: onZero ? COL.red : COL.c4, align: "right" });
        setHTML($("w4-stat"), `r = ${vn(r)} · số vòng quấn ${onZero ? "không xác định" : `<b>${W_}</b>`} · nghiệm trong |z| &lt; r: <b>${hide ? "?" : inside}</b>`);
      },
    });
  })();

  /* ---------- 5. tô màu miền ---------- */
  (() => {
    const cv = $("dc-cv");
    const F = {
      id: { f: z => z, name: "f(z) = z", note: "một không điểm cấp 1 tại 0", R: 2.5 },
      sq: { f: z => cm(z, z), name: "f(z) = z²", note: "không điểm cấp 2 tại 0: mỗi màu hai lần", R: 2.5 },
      inv: { f: z => cdiv([1, 0], z), name: "f(z) = 1/z", note: "cực điểm tại 0: màu đi ngược", R: 2.5 },
      mob: { f: z => { const q = cm(z, z); return cdiv([q[0] - 1, q[1]], [q[0] + 1, q[1]]); }, name: "f(z) = (z²−1)/(z²+1)", note: "không điểm ±1, cực điểm ±i", R: 2.5 },
      cub: { f: z => { const q = cm(cm(z, z), z); return [q[0] - 1, q[1]]; }, name: "f(z) = z³ − 1", note: "ba không điểm: ba căn bậc ba của 1", R: 2 },
      exp: { f: z => { const m = Math.exp(z[0]); return [m * Math.cos(z[1]), m * Math.sin(z[1])]; }, name: "f(z) = eᶻ", note: "không có không điểm; tuần hoàn chu kỳ 2πi", R: 4.5 },
    };
    let key = "sq", hover = null, img = null, imgKey = "", P = plane(0, 0, 1);
    const off = document.createElement("canvas"), octx = off.getContext("2d");
    btnGroup("#w-dc [data-f]", "f", v => { key = v; });
    draggable(cv, () => [], () => {}, (x, y) => { hover = [x, y]; }, h => { hover = h; });
    function hsv(h, s, v) { const i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
      switch (((i % 6) + 6) % 6) { case 0: return [v, t, p]; case 1: return [q, v, p]; case 2: return [p, v, t]; case 3: return [p, q, v]; case 4: return [t, p, v]; default: return [v, p, q]; } }
    function render(W, H) {
      const st = 2, w = Math.ceil(W / st), h = Math.ceil(H / st), f = F[key].f;
      off.width = w; off.height = h; const id = octx.createImageData(w, h), d = id.data;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const z = P.inv((i + 0.5) * st, (j + 0.5) * st), v = f(z), m = cabs(v), k = 4 * (j * w + i);
        let rgb;
        if (!isFinite(m) || m > 1e12) rgb = [1, 1, 1]; else if (m < 1e-12) rgb = [0, 0, 0];
        else {
          const a = carg(v), hue = (a / TAU + 1) % 1, L = Math.log2(m), fr = L - Math.floor(L);
          const ph = (a / (PI / 6) % 1 + 1) % 1, line = Math.min(ph, 1 - ph) < 0.04 ? 0.78 : 1;
          rgb = hsv(hue, 0.62, (0.66 + 0.34 * fr) * line);
        }
        d[k] = rgb[0] * 255; d[k + 1] = rgb[1] * 255; d[k + 2] = rgb[2] * 255; d[k + 3] = 255;
      }
      octx.putImageData(id, 0, 0); return off;
    }
    canvas("dc-cv", [360, 380], {
      draw(ctx, W, H) {
        P = plane(W / 2, H / 2, Math.min(W, H) / 2 / F[key].R);
        const k = `${key}|${W}|${H}`; if (k !== imgKey) { imgKey = k; img = render(W, H); }
        ctx.imageSmoothingEnabled = true; ctx.drawImage(img, 0, 0, W, H);
        ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, P.cy); ctx.lineTo(W, P.cy); ctx.moveTo(P.cx, 0); ctx.lineTo(P.cx, H); ctx.stroke();
        for (let t = -Math.floor(F[key].R); t <= F[key].R; t++) if (t) { ctx.beginPath(); ctx.moveTo(P.X(t), P.cy - 4); ctx.lineTo(P.X(t), P.cy + 4); ctx.moveTo(P.cx - 4, P.Y(t)); ctx.lineTo(P.cx + 4, P.Y(t)); ctx.stroke(); }
        // bảng màu theo góc
        const lx = W - 30, ly = 30, lr = 18;
        for (let a = 0; a < 64; a++) { const c = hsv(a / 64, 0.62, 0.97); ctx.strokeStyle = `rgb(${c.map(x => x * 255 | 0)})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(lx, ly, lr, -TAU * a / 64, -TAU * (a + 1.2) / 64, true); ctx.stroke(); }
        ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.font = "700 10.5px sans-serif"; ctx.textAlign = "center"; ctx.fillText("arg", lx, ly + 4); ctx.textAlign = "left";
        let txt = `${F[key].name} · ${F[key].note}`;
        if (hover) {
          const z = P.inv(...hover), v = F[key].f(z);
          dot(ctx, hover[0], hover[1], 6, "#ffffff", true); dot(ctx, hover[0], hover[1], 2.5, "#000000");
          const s1 = `z = ${fc(z)}`, s2 = cabs(v) > 1e6 ? "f(z) rất lớn" : `f(z) = ${fc(v)}`;
          ctx.font = "600 12px sans-serif"; const bw = Math.max(ctx.measureText(s1).width, ctx.measureText(s2).width) + 14;
          const bx = clamp(hover[0] + 12, 4, W - bw - 4), by = clamp(hover[1] - 48, 4, H - 44);
          ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.beginPath(); ctx.roundRect(bx, by, bw, 40, 6); ctx.fill();
          ctx.fillStyle = "#222"; ctx.fillText(s1, bx + 7, by + 16); ctx.fillText(s2, bx + 7, by + 33);
          txt = `${F[key].name} · |f| = ${cabs(v) > 1e6 ? "∞" : vn(cabs(v))} · arg f = ${deg(carg(v))}`;
        }
        setHTML($("w5-stat"), txt);
      },
    });
  })();

  /* ---------- 6. mạch RLC ---------- */
  (() => {
    const Rr = 100, L = 0.5, Cc = 10e-6;
    let f = 50, ph = 0;
    bindRange("w6-f", v => v + " Hz", v => { f = v; });
    canvas("ac-cv", [460, 340], {
      step(dt) { ph += dt * TAU * 0.3; },
      draw(ctx, W, H) {
        const om = TAU * f, X = om * L - 1 / (om * Cc), Z = [Rr, X], ratio = Rr / cabs(Z), phI = -carg(Z);
        const narrow = W < 520, cw = narrow ? W : Math.min(W * 0.4, H), chh = narrow ? 200 : H;
        const P = plane(cw / 2, chh / 2, Math.min(cw, chh) / 2 - 18);
        ctx.strokeStyle = COL.axis; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(P.cx - P.S - 10, P.cy); ctx.lineTo(P.cx + P.S + 10, P.cy); ctx.moveTo(P.cx, P.cy - P.S - 10); ctx.lineTo(P.cx, P.cy + P.S + 10); ctx.stroke();
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(P.cx, P.cy, P.S, 0, TAU); ctx.stroke();
        label(ctx, "Re", P.cx + P.S + 8, P.cy - 5, { size: 10.5, align: "right" });
        const V = [Math.cos(ph), Math.sin(ph)], I = [ratio * Math.cos(ph + phI), ratio * Math.sin(ph + phI)];
        // góc lệch pha
        ctx.strokeStyle = rgba(COL.c4, 0.8); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(P.cx, P.cy, P.S * 0.25, -ph, -(ph + phI), phI > 0); ctx.stroke();
        for (const [v, col] of [[V, COL.c2], [I, COL.c1]]) {
          const [x, y] = P.P(v); arrow(ctx, P.cx, P.cy, x - P.cx, y - P.cy, col, 2.6, 10);
          ctx.setLineDash([3, 3]); ctx.strokeStyle = rgba(col, 0.7); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, P.cy); ctx.stroke(); ctx.setLineDash([]);
          dot(ctx, x, P.cy, 4, col);
        }
        label(ctx, "V̂", P.P(V)[0] + 6, P.P(V)[1] - 6, { size: 13, color: COL.c2, weight: 700 });
        label(ctx, "Î", P.P(I)[0] + 6, P.P(I)[1] - 6, { size: 13, color: COL.c1, weight: 700 });
        // sóng theo thời gian
        const gx0 = narrow ? 34 : cw + 30, gx1 = W - 8, gy0 = narrow ? chh + 22 : 30, gy1 = H - 22, gm = (gy0 + gy1) / 2, A = (gy1 - gy0) / 2 - 4;
        ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx0, gm); ctx.lineTo(gx1, gm); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gy1); ctx.stroke();
        const span = 4 * PI;
        for (const [amp, sh, col, nm] of [[1, 0, COL.c2, "v(t)"], [ratio, phI, COL.c1, "i(t)"]]) {
          ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.beginPath();
          for (let x = gx0; x <= gx1; x += 2) { const a = ph - span * (x - gx0) / (gx1 - gx0); const y = gm - A * amp * Math.cos(a + sh); x === gx0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
          ctx.stroke(); dot(ctx, gx0, gm - A * amp * Math.cos(ph + sh), 4, col);
          label(ctx, nm, gx1, nm === "v(t)" ? gy0 + 4 : gy0 + 20, { size: 12, color: col, weight: 700, align: "right" });
        }
        label(ctx, "← hiện tại · quá khứ →", gx0 + 6, gy1 + 16, { size: 10.5 });
        const lead = phI > 0.002 ? `dòng điện <b>sớm pha</b> ${deg(phI)}` : phI < -0.002 ? `dòng điện <b>trễ pha</b> ${deg(-phI)}` : "<b>cùng pha</b> (cộng hưởng)";
        setHTML($("w6-stat"), `Z = ${fc(Z, 1)} Ω · |Z| = ${vn(cabs(Z), 1)} Ω · ${lead}`);
      },
    });
  })();

  /* ---------- 7. Mandelbrot ---------- */
  (() => {
    const cv = $("mand-cv"), MAXI = 60;
    let c = [-0.12, 0.75], P = plane(0, 0, 1), img = null, imgKey = "";
    const off = document.createElement("canvas"), octx = off.getContext("2d");
    const setC = (x, y) => { c = P.inv(x, y); };
    draggable(cv, () => [], () => {}, setC);
    document.querySelectorAll("#w-mand [data-c]").forEach(b => b.addEventListener("click", () => { c = b.dataset.c.split(",").map(Number); }));
    function render(W, H) {
      const st = 2, w = Math.ceil(W / st), h = Math.ceil(H / st);
      off.width = w; off.height = h; const id = octx.createImageData(w, h), d = id.data;
      const ink = hex2rgb(COL.ink), lo = hex2rgb(COL.faint), hi = hex2rgb(COL.c1);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const [cr, ci] = P.inv((i + 0.5) * st, (j + 0.5) * st); let x = 0, y = 0, k = 0;
        while (k < MAXI && x * x + y * y <= 4) { const t = x * x - y * y + cr; y = 2 * x * y + ci; x = t; k++; }
        const q = 4 * (j * w + i);
        let col; if (k >= MAXI && x * x + y * y <= 4) col = ink; else { const s = Math.sqrt(k / MAXI); col = lo.map((v, m) => v + (hi[m] - v) * s); }
        d[q] = col[0]; d[q + 1] = col[1]; d[q + 2] = col[2]; d[q + 3] = 255;
      }
      octx.putImageData(id, 0, 0); return off;
    }
    canvas("mand-cv", [320, 360], {
      draw(ctx, W, H) {
        const S = Math.min((W - 8) / 3.1, (H - 8) / 2.5);
        P = plane(W / 2 + 0.75 * S, H / 2, S);
        const k = `${W}|${H}|${COL.ink}|${COL.c1}`; if (k !== imgKey) { imgKey = k; img = render(W, H); }
        ctx.imageSmoothingEnabled = true; ctx.drawImage(img, 0, 0, W, H);
        ctx.strokeStyle = rgba(COL.muted, 0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, P.cy); ctx.lineTo(W, P.cy); ctx.moveTo(P.cx, 0); ctx.lineTo(P.cx, H); ctx.stroke();
        label(ctx, "0", P.cx + 4, P.cy + 13, { size: 10.5, color: COL.muted }); label(ctx, "−2", P.X(-2), P.cy + 13, { size: 10.5, color: COL.muted, align: "center" });
        // quỹ đạo
        let z = [0, 0], esc = 0; const pts = [[0, 0]];
        for (let n = 1; n <= MAXI; n++) { z = [z[0] * z[0] - z[1] * z[1] + c[0], 2 * z[0] * z[1] + c[1]]; pts.push(z); if (cabs(z) > 2) { esc = n; break; } }
        ctx.strokeStyle = COL.c2; ctx.lineWidth = 1.6; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(...P.P(q)) : ctx.moveTo(...P.P(q))); ctx.stroke();
        pts.forEach((q, i) => dot(ctx, ...P.P(q), i === 0 ? 3 : 2.6, COL.c2));
        const [cx, cy] = P.P(c); dot(ctx, cx, cy, 6.5, COL.red); label(ctx, "c", cx + 8, cy - 8, { size: 14, color: COL.red, weight: 700, italic: true });
        let msg;
        if (esc) msg = `thoát: |z<sub>${esc}</sub>| &gt; 2 sau <b>${esc}</b> bước`;
        else {
          let x = z[0], y = z[1]; for (let n = 0; n < 3000; n++) { const t = x * x - y * y + c[0]; y = 2 * x * y + c[1]; x = t; if (x * x + y * y > 4) break; }
          if (x * x + y * y > 4) msg = "thoát rất chậm (sau hơn 60 bước)";
          else { const o = [[x, y]]; for (let n = 0; n < 12; n++) { const t = x * x - y * y + c[0]; y = 2 * x * y + c[1]; x = t; o.push([x, y]); }
            let per = 0; for (let p = 1; p <= 12 && !per; p++) if (Math.hypot(o[p][0] - o[0][0], o[p][1] - o[0][1]) < 1e-5) per = p;
            msg = per ? `bị chặn, hút về chu trình <b>chu kỳ ${per}</b>` : "bị chặn"; }
        }
        setHTML($("w7-stat"), `c = ${fc(c)} · ${msg}`);
      },
    });
  })();
});
