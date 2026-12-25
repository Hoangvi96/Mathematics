/* ==========================================================
   Ứng suất — các mô phỏng
   1. mặt cắt nghiêng      2. đường cong kéo      3. vòng tròn Mohr
   4. dầm chịu uốn         5. xoắn trục           6. lỗ tròn (Kirsch)
   7. Tresca / von Mises
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\tr": "\\operatorname{tr}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange, arrow, Axes } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 1) => { const s = (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace(".", ","); return s.replace("-", "−"); };
  const th = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const DEG = PI / 180;
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    const d = register(cv, { resize: () => { fit(); C.resize(); opts.resize && opts.resize(); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h, 0); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h, dt); } });
    fit(); C.resize(); C.redraw = d.resize; return C;
  }
  const pos = (cv, e) => { const R = cv.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; };
  const hex3 = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  // bảng màu nhiều nấc: stops = [[t, "#hex"], ...]
  function ramp(stops, t) {
    t = clamp(t, 0, 1); let i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
    const [t0, a] = stops[i], [t1, b] = stops[i + 1], u = (t - t0) / (t1 - t0 || 1), A = hex3(a), B = hex3(b);
    return [0, 1, 2].map(k => Math.round(A[k] + (B[k] - A[k]) * u));
  }
  const css = c => `rgb(${c[0]},${c[1]},${c[2]})`;
  // nén (xanh) — 0 (nhạt) — kéo (đỏ)
  const divStops = () => [[0, COL.c1], [0.5, COL.faint], [1, COL.red]];
  const seqStops = () => [[0, COL.faint], [0.45, COL.gold], [1, COL.red]];
  const sigCol = (s, ref) => css(ramp(divStops(), 0.5 + 0.5 * s / ref));
  // mũi tên ứng suất pháp trên một mặt: kéo thì hướng ra, nén thì chĩa vào
  function normalArrow(ctx, x, y, ux, uy, len, col, lw = 2.2) {
    if (Math.abs(len) < 1) return;
    if (len > 0) arrow(ctx, x, y, ux * len, uy * len, col, lw, 8);
    else arrow(ctx, x - ux * len, y - uy * len, ux * len, uy * len, col, lw, 8);
  }

  /* ---------- 1. mặt cắt nghiêng ---------- */
  (() => {
    const S = 100; let thd = 30;
    const get = bindRange("w1-th", v => v + "°", v => { thd = v; });
    document.querySelectorAll("#w-incl [data-th]").forEach(b => b.addEventListener("click", () => { $("w1-th").value = b.dataset.th; $("w1-th").dispatchEvent(new Event("input")); }));
    // cắt đa giác bởi nửa mặt phẳng (p − c)·n ≤ 0
    function clip(poly, cx, cy, nx, ny) {
      const out = [], f = p => (p[0] - cx) * nx + (p[1] - cy) * ny;
      for (let i = 0; i < poly.length; i++) {
        const P = poly[i], Q = poly[(i + 1) % poly.length], fp = f(P), fq = f(Q);
        if (fp <= 0) out.push(P);
        if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) { const t = fp / (fp - fq); out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); }
      }
      return out;
    }
    const fillPoly = (ctx, pts) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
    canvas("incl-cv", [420, 400], {
      draw(ctx, w, h) {
        const narrow = w < 520, t = thd * DEG, c = Math.cos(t), s = Math.sin(t);
        const sn = S * c * c, ts = S * s * c;
        // --- thanh ---
        const topH = h * 0.5, cy = topH * 0.5 + 4, hh = Math.min(38, topH * 0.2), bx0 = narrow ? 46 : w * 0.16, bx1 = w - bx0, cx = (bx0 + bx1) / 2;
        const rect = [[bx0, cy - hh], [bx1, cy - hh], [bx1, cy + hh], [bx0, cy + hh]];
        // pháp tuyến mặt cắt trên màn hình: (cos θ, −sin θ)
        const nx = c, ny = -s, gap = 16;
        const L = clip(rect, cx, cy, nx, ny), R = clip(rect, cx, cy, -nx, -ny).map(p => [p[0] + gap * nx, p[1] + gap * ny]);
        ctx.fillStyle = rgba(COL.c4, 0.07); ctx.strokeStyle = rgba(COL.ink, 0.25); ctx.lineWidth = 1; ctx.setLineDash([4, 4]); fillPoly(ctx, R); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = rgba(COL.c4, 0.18); ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.5; fillPoly(ctx, L); ctx.fill(); ctx.stroke();
        // lực kéo hai đầu
        arrow(ctx, bx0, cy, -34, 0, COL.ink, 2.5, 9); label(ctx, "F", bx0 - 30, cy - 9, { size: 13, weight: 700, color: COL.ink });
        arrow(ctx, bx1 + gap * nx, cy + gap * ny, 34, 0, rgba(COL.ink, 0.4), 2.5, 9);
        // đoạn cắt: các điểm của L nằm trên mặt cắt
        const onCut = L.filter(p => Math.abs((p[0] - cx) * nx + (p[1] - cy) * ny) < 0.5);
        if (onCut.length >= 2) {
          const [A, B] = onCut, K = 5, kN = Math.min(70, hh * 1.9) / S;
          ctx.strokeStyle = COL.c4; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
          for (let i = 0; i < K; i++) {
            const u = (i + 0.5) / K, px = A[0] + u * (B[0] - A[0]), py = A[1] + u * (B[1] - A[1]);
            normalArrow(ctx, px, py, nx, ny, sn * kN, COL.c1, 2);
            // cắt: hướng (sin θ, cos θ) trên màn hình
            if (ts * kN > 1) arrow(ctx, px, py, s * ts * kN, c * ts * kN, COL.c2, 2, 7);
          }
          // tổng ứng suất ở giữa
          const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
          if (S * c * kN > 2) { ctx.setLineDash([3, 3]); arrow(ctx, mx, my, S * c * kN, 0, rgba(COL.ink, 0.55), 1.4, 6); ctx.setLineDash([]); }
        }
        label(ctx, "pháp tuyến hợp với trục thanh góc θ = " + thd + "°", 8, 16, { size: 12, color: COL.c4, weight: 600 });
        // --- đồ thị ---
        const ax = new Axes({ x0: 0, x1: 90, y0: 0, y1: 100, rect: C => ({ x: 0, y: topH + 6, w: C.w, h: C.h - topH - 6 }), pad: [18, 14, 30, 46],
          xticks: [0, 15, 30, 45, 60, 75, 90].map(v => [v, v + "°"]), yticks: [0, 25, 50, 75, 100].map(v => [v, String(v)]), xlabel: "θ", ylabel: "MPa" });
        ax.layout({ w, h }); ax.draw(ctx);
        ax.fn(ctx, x => S * Math.cos(x * DEG) ** 2, { color: COL.c1, lw: 2.4 });
        ax.fn(ctx, x => S * Math.sin(x * DEG) * Math.cos(x * DEG), { color: COL.c2, lw: 2.4 });
        ctx.strokeStyle = rgba(COL.c4, 0.5); ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(ax.X(thd), ax.Y(0)); ctx.lineTo(ax.X(thd), ax.Y(100)); ctx.stroke(); ctx.setLineDash([]);
        [[sn, COL.c1], [ts, COL.c2]].forEach(([v, col]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(ax.X(thd), ax.Y(v), 5, 0, TAU); ctx.fill(); });
        const lx = ax.X(narrow ? 52 : 62);
        label(ctx, "σθ = σ cos²θ", lx, ax.Y(92), { color: COL.c1, size: 12, weight: 700 });
        label(ctx, "τθ = σ sinθ cosθ", lx, ax.Y(78), { color: COL.c2, size: 12, weight: 700 });
        setHTML($("w1-stat"), `σ = 100 MPa · θ = ${thd}° · σ<sub>θ</sub> = ${vn(sn)} · τ<sub>θ</sub> = ${vn(ts)} MPa`);
      },
    });
  })();

  /* ---------- 2. đường cong ứng suất – biến dạng ---------- */
  (() => {
    const E = 200000, SY = 250, EY = SY / E, E1 = 0.015, EU = 0.2, SU = 400, EF = 0.3, SF = 320;
    const curve = e => e <= EY ? E * e : e <= E1 ? SY : e <= EU ? SY + (SU - SY) * (1 - (1 - (e - E1) / (EU - E1)) ** 2) : SU - (SU - SF) * ((e - EU) / (EF - EU)) ** 2;
    let e = 0.0008, emax = 0.0008, auto = false, broken = false;
    const sl = $("w2-e");
    const stress = () => broken ? 0 : e >= emax ? curve(e) : Math.max(0, curve(emax) - E * (emax - e));
    function setE(v) { e = v; if (e > emax) emax = e; if (emax >= EF) { broken = true; emax = EF; } }
    bindRange("w2-e", v => vn(100 * v, 2) + "%", v => setE(v));
    $("w2-auto").addEventListener("click", ev => { auto = !auto; ev.target.classList.toggle("on", auto); ev.target.textContent = auto ? "Dừng" : "Kéo tự động"; });
    $("w2-reset").addEventListener("click", () => { broken = false; emax = 0; sl.value = 0; sl.dispatchEvent(new Event("input")); });
    const phase = () => broken ? "đã đứt" : e < emax - 1e-9 && emax > EY ? "dỡ tải đàn hồi" : e <= EY ? "đàn hồi" : e <= E1 ? "chảy dẻo" : e <= EU ? "hoá bền" : "thắt cổ";
    canvas("tens-cv", [440, 420], {
      step(dt) {
        if (!auto || broken) { if (broken && auto) { auto = false; $("w2-auto").classList.remove("on"); $("w2-auto").textContent = "Kéo tự động"; } return; }
        // chậm ở vùng đàn hồi để kịp thấy
        const rate = e < 0.004 ? 0.0012 : 0.03, v = Math.min(EF, +sl.value + rate * dt); sl.value = v; sl.dispatchEvent(new Event("input"));
      },
      draw(ctx, w, h) {
        const narrow = w < 520, sg = stress();
        // --- mẫu thử ---
        const sy = 34, L0 = Math.min(w * 0.42, 300), grip = narrow ? 30 : 46, res = emax > EY ? emax - curve(emax) / E : 0, Lc = L0 * (1 + (broken ? EF : Math.max(e, res))), totalW = Lc + 2 * grip;
        const x0 = (w - totalW) / 2, wd = 10, gw = 18, neck = emax > EU ? (emax - EU) / (EF - EU) : 0;
        ctx.fillStyle = rgba(COL.c1, 0.2); ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.3;
        const half = broken ? 6 : 0;
        const body = (xa, xb, side) => {
          ctx.beginPath();
          // nửa trên rồi nửa dưới, có eo ở giữa khi thắt cổ
          const N = 40, pts = [];
          for (let i = 0; i <= N; i++) { const x = xa + (xb - xa) * i / N, xm = x0 + grip + Lc / 2, d = (x - xm) / (Lc * 0.12); pts.push([x, wd * (1 - 0.45 * neck * Math.exp(-d * d))]); }
          pts.forEach(([x, r], i) => i ? ctx.lineTo(x, sy - r) : ctx.moveTo(x, sy - r));
          for (let i = N; i >= 0; i--) ctx.lineTo(pts[i][0], sy + pts[i][1]);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        };
        const xm = x0 + grip + Lc / 2;
        if (broken) { body(x0 + grip, xm - half); body(xm + half, x0 + grip + Lc); } else body(x0 + grip, x0 + grip + Lc);
        ctx.fillStyle = rgba(COL.ink, 0.25); ctx.fillRect(x0, sy - gw, grip, 2 * gw); ctx.fillRect(x0 + grip + Lc, sy - gw, grip, 2 * gw);
        if (sg > 0) { arrow(ctx, x0, sy, -22, 0, COL.ink, 2.2, 8); arrow(ctx, x0 + totalW, sy, 22, 0, COL.ink, 2.2, 8); }
        // --- đồ thị chính ---
        const ax = new Axes({ x0: 0, x1: 32, y0: 0, y1: 450, rect: C => ({ x: 0, y: 66, w: C.w, h: C.h - 66 }), pad: [10, 12, 32, 46],
          xticks: [0, 5, 10, 15, 20, 25, 30].map(v => [v, v + "%"]), yticks: [0, 100, 200, 300, 400].map(v => [v, String(v)]), xlabel: "ε", ylabel: "σ (MPa)" });
        ax.layout({ w, h }); ax.draw(ctx);
        ax.fn(ctx, p => curve(p / 100), { color: COL.axis, lw: 1.3, dash: [4, 4], n: 400 });
        const path = (A, e1, col) => { const n = 300; ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.beginPath(); for (let i = 0; i <= n; i++) { const p = e1 * i / n; const X = A.X(100 * p), Y = A.Y(curve(p)); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); };
        path(ax, Math.min(emax, EF), COL.c2);
        const unl = (A, sc = 100) => { if (!broken && e < emax && emax > EY) { const s0 = curve(emax), er = emax - s0 / E; ctx.strokeStyle = COL.c4; ctx.lineWidth = 2; ctx.setLineDash([5, 3]); ctx.beginPath(); ctx.moveTo(A.X(sc * emax), A.Y(s0)); ctx.lineTo(A.X(sc * er), A.Y(0)); ctx.stroke(); ctx.setLineDash([]); } };
        unl(ax);
        if (!broken) { ctx.fillStyle = COL.red; ctx.beginPath(); ctx.arc(ax.X(100 * e), ax.Y(sg), 5.5, 0, TAU); ctx.fill(); }
        else label(ctx, "✕ đứt", ax.X(30) - 4, ax.Y(curve(EF)) - 10, { color: COL.red, size: 12.5, weight: 700, align: "right" });
        // mốc
        label(ctx, "σY", ax.X(1.6), ax.Y(SY) - 6, { size: 11, color: COL.muted });
        label(ctx, "σu", ax.X(20), ax.Y(SU) - 8, { size: 11, color: COL.muted, align: "center" });
        // --- ô phóng to vùng đàn hồi ---
        const iw = Math.min(narrow ? w * 0.5 : w * 0.36, 260), ih = Math.min(narrow ? 120 : 150, (ax.H) * 0.5), ix = ax.L + ax.W - iw - 6, iy = ax.T + ax.H - ih - 34;
        ctx.fillStyle = rgba(COL.faint, 0.6); ctx.fillRect(ix - 30, iy - 18, iw + 34, ih + 40);
        const ai = new Axes({ x0: 0, x1: 0.5, y0: 0, y1: 300, rect: () => ({ x: ix - 30, y: iy - 18, w: iw + 34, h: ih + 40 }), pad: [16, 6, 20, 34],
          xticks: [[0, "0"], [0.25, "0,25%"], [0.5, "0,5%"]], yticks: [[0, "0"], [250, "250"]] });
        ai.layout({ w, h }); ai.draw(ctx);
        ai.clip(ctx);
        ctx.strokeStyle = COL.axis; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]); ctx.beginPath(); for (let i = 0; i <= 50; i++) { const p = 0.005 * i / 50, X = ai.X(100 * p), Y = ai.Y(curve(p)); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.4; ctx.beginPath(); const em = Math.min(emax, 0.005); for (let i = 0; i <= 60; i++) { const p = em * i / 60, X = ai.X(100 * p), Y = ai.Y(curve(p)); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke();
        unl(ai);
        if (!broken && e <= 0.005) { ctx.fillStyle = COL.red; ctx.beginPath(); ctx.arc(ai.X(100 * e), ai.Y(sg), 4.5, 0, TAU); ctx.fill(); }
        ctx.restore();
        label(ctx, "phóng to: độ dốc E = 200 GPa", ix - 24, iy - 5, { size: 10.5, color: COL.c1, weight: 600 });
        const er = !broken && emax > EY ? emax - curve(emax) / E : broken ? EF - SF / E : 0;
        setHTML($("w2-stat"), `ε = ${vn(100 * e, 2)}% · σ = ${vn(sg, 0)} MPa · ${phase()}${er > 1e-6 ? ` · dư ${vn(100 * er, 2)}%` : ""}`);
      },
    });
  })();

  /* ---------- 3. vòng tròn Mohr ---------- */
  (() => {
    let sx = 80, sy = -20, txy = 30, thd = 0, target = null;
    const thSl = $("w3-th");
    bindRange("w3-sx", v => v + " MPa", v => { sx = v; });
    bindRange("w3-sy", v => v + " MPa", v => { sy = v; });
    bindRange("w3-t", v => v + " MPa", v => { txy = v; });
    bindRange("w3-th", v => vn(v, 1) + "°", v => { thd = v; });
    const thp = () => 0.5 * Math.atan2(2 * txy, sx - sy) / DEG;
    const wrap = a => { while (a > 90) a -= 180; while (a < -90) a += 180; return a; };
    $("w3-p").addEventListener("click", () => { target = wrap(thp()); });
    $("w3-s").addEventListener("click", () => { target = wrap(thp() + 45); });
    $("w3-0").addEventListener("click", () => { target = 0; });
    thSl.addEventListener("input", () => { if (document.activeElement === thSl) target = null; });
    const tf = t => { const C = (sx + sy) / 2, D = (sx - sy) / 2, c = Math.cos(2 * t), s = Math.sin(2 * t); return [C + D * c + txy * s, C - D * c - txy * s, -D * s + txy * c]; };
    canvas("mohr-cv", [660, 440], {
      step(dt) {
        if (target === null) return; const d = target - thd;
        if (Math.abs(d) < 0.05) { thd = target; target = null; } else thd += d * Math.min(1, dt * 6);
        thSl.value = thd; $("w3-th-out").textContent = vn(thd, 1) + "°";
      },
      draw(ctx, w, h) {
        const narrow = w < 560, t = thd * DEG, [sxp, syp, txp] = tf(t);
        const C = (sx + sy) / 2, R = Math.hypot((sx - sy) / 2, txy), p = thp();
        // ---- phần tử ----
        const ex = narrow ? 0 : 0, ew = narrow ? w : w * 0.44, eh = narrow ? h * 0.48 : h;
        const ecx = ex + ew / 2, ecy = eh / 2 + 6, side = Math.min(ew, eh) * 0.38, k = side * 0.7 / 100;
        const c = Math.cos(t), s = Math.sin(t), e1 = [c, -s], e2 = [-s, -c];
        // trục gốc
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ecx - side * 1.3, ecy); ctx.lineTo(ecx + side * 1.3, ecy); ctx.moveTo(ecx, ecy - side * 1.3); ctx.lineTo(ecx, ecy + side * 1.3); ctx.stroke();
        label(ctx, "x", ecx + side * 1.3 - 8, ecy + 14, { size: 11 }); label(ctx, "y", ecx + 6, ecy - side * 1.3 + 10, { size: 11 });
        // phương chính
        const pc = Math.cos(p * DEG), ps = Math.sin(p * DEG);
        ctx.strokeStyle = rgba(COL.gold, 0.7); ctx.setLineDash([2, 4]); ctx.lineWidth = 1.4; ctx.beginPath();
        ctx.moveTo(ecx - pc * side * 1.25, ecy + ps * side * 1.25); ctx.lineTo(ecx + pc * side * 1.25, ecy - ps * side * 1.25);
        ctx.moveTo(ecx + ps * side * 1.25, ecy + pc * side * 1.25); ctx.lineTo(ecx - ps * side * 1.25, ecy - pc * side * 1.25); ctx.stroke(); ctx.setLineDash([]);
        // hình vuông
        const hs = side / 2, corner = (a, b) => [ecx + hs * (a * e1[0] + b * e2[0]), ecy + hs * (a * e1[1] + b * e2[1])];
        const sq = [corner(1, 1), corner(-1, 1), corner(-1, -1), corner(1, -1)];
        ctx.fillStyle = rgba(COL.c4, 0.13); ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.6; ctx.beginPath(); sq.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.fill(); ctx.stroke();
        // mũi tên trên 4 mặt
        const face = (dir, sgn, sN, tau, colN) => {
          const n = dir === 1 ? e1 : e2, tg = dir === 1 ? e2 : e1, fx = ecx + sgn * hs * n[0], fy = ecy + sgn * hs * n[1];
          normalArrow(ctx, fx + sgn * n[0] * 4, fy + sgn * n[1] * 4, sgn * n[0], sgn * n[1], clamp(sN * k, -side * 0.75, side * 0.75), colN);
          const L = clamp(tau * k, -hs * 1.5, hs * 1.5); if (Math.abs(L) > 1) { const bx = fx + sgn * n[0] * 9 - sgn * tg[0] * L / 2, by = fy + sgn * n[1] * 9 - sgn * tg[1] * L / 2; arrow(ctx, bx, by, sgn * tg[0] * L, sgn * tg[1] * L, COL.c2, 2, 7); }
        };
        face(1, 1, sxp, txp, COL.c1); face(1, -1, sxp, txp, COL.c1); face(2, 1, syp, txp, COL.c3); face(2, -1, syp, txp, COL.c3);
        // nhãn trục xoay
        const xl = [ecx + e1[0] * side * 1.25, ecy + e1[1] * side * 1.25];
        label(ctx, "x′", xl[0] + 4, xl[1] + 4, { size: 12, color: COL.c4, weight: 700 });
        label(ctx, `θ = ${vn(thd, 1)}°`, ex + 8, 16, { size: 12, color: COL.c4, weight: 600 });
        label(ctx, "σx′ = " + vn(sxp), ex + 8, eh - 26, { size: 11.5, color: COL.c1, weight: 600 });
        label(ctx, "σy′ = " + vn(syp), ex + 8, eh - 10, { size: 11.5, color: COL.c3, weight: 600 });
        label(ctx, "τx′y′ = " + vn(txp), ex + ew - 8, eh - 10, { size: 11.5, color: COL.c2, weight: 600, align: "right" });
        // ---- vòng tròn Mohr ----
        const mx0 = narrow ? 0 : ew, my0 = narrow ? eh + 6 : 0, mw = narrow ? w : w - ew, mh = narrow ? h - eh - 6 : h;
        const S = Math.max(Math.abs(C) + R, 20) * 1.15, kk = Math.min(mw / 2 - 10, mh / 2 - 16) / S, ox = mx0 + mw / 2, oy = my0 + mh / 2;
        const P = (sg, tu) => [ox + sg * kk, oy + tu * kk];
        ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(mx0 + 8, oy); ctx.lineTo(mx0 + mw - 6, oy); ctx.moveTo(ox, my0 + 8); ctx.lineTo(ox, my0 + mh - 6); ctx.stroke();
        label(ctx, "σ", mx0 + mw - 14, oy - 6, { size: 12, color: COL.ink, italic: true });
        label(ctx, "τ (dương xuống)", ox + 6, my0 + mh - 6, { size: 10.5 });
        const [cx, cy] = P(C, 0);
        ctx.fillStyle = rgba(COL.c4, 0.06); ctx.strokeStyle = COL.c4; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R * kk, 0, TAU); ctx.fill(); ctx.stroke();
        // điểm gốc X0 và cung 2θ
        const X0 = P(sx, txy), X = P(sxp, txp), Y = P(syp, -txp);
        if (Math.abs(thd) > 0.3 && R > 0.5) {
          const a0 = Math.atan2(X0[1] - cy, X0[0] - cx), a1 = Math.atan2(X[1] - cy, X[0] - cx);
          ctx.strokeStyle = rgba(COL.c4, 0.6); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R * kk * 0.35, a0, a1, thd > 0); ctx.stroke();
          ctx.fillStyle = rgba(COL.ink, 0.35); ctx.beginPath(); ctx.arc(X0[0], X0[1], 4, 0, TAU); ctx.fill();
          ctx.strokeStyle = rgba(COL.ink, 0.25); ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(X0[0], X0[1]); ctx.stroke(); ctx.setLineDash([]);
          const am = (a0 + a1) / 2 + (Math.abs(a1 - a0) > PI ? PI : 0);
          label(ctx, "2θ", cx + Math.cos(am) * R * kk * 0.5, cy + Math.sin(am) * R * kk * 0.5 + 4, { size: 11.5, color: COL.c4, weight: 700, align: "center" });
        }
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X[0], X[1]); ctx.lineTo(Y[0], Y[1]); ctx.stroke();
        [[X, COL.c1, "X"], [Y, COL.c3, "Y"]].forEach(([q, col, nm]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(q[0], q[1], 6, 0, TAU); ctx.fill(); label(ctx, nm, q[0] + 8, q[1] - 7, { size: 12.5, color: col, weight: 700 }); });
        const [s1x] = P(C + R, 0), [s2x] = P(C - R, 0);
        ctx.fillStyle = COL.gold; [s1x, s2x].forEach(x => { ctx.beginPath(); ctx.arc(x, oy, 4, 0, TAU); ctx.fill(); });
        label(ctx, "σ₁ " + vn(C + R), s1x - 5, oy - 7, { size: 11, color: COL.gold, weight: 700, align: "right" });
        label(ctx, "σ₂ " + vn(C - R), s2x + 5, oy + 16, { size: 11, color: COL.gold, weight: 700 });
        ctx.fillStyle = COL.ink; ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, TAU); ctx.fill();
        if (R > 3) label(ctx, "τmax = R = " + vn(R), cx, cy - R * kk - 6, { size: 11, color: COL.c4, align: "center", weight: 600 });
        setHTML($("w3-stat"), `σ₁ = ${vn(C + R)} · σ₂ = ${vn(C - R)} MPa · θ<sub>p</sub> = ${vn(p)}° · τ<sub>max</sub> = ${vn(R)} MPa`);
      },
    });
  })();

  /* ---------- 4. dầm chịu uốn ---------- */
  (() => {
    const L = 4, P = 40;    // m, kN
    const SEC = {
      rect: { nm: "chữ nhật 100×200", h: 200, I: 100 * 200 ** 3 / 12, shape: [[-50, 100, 50, -100]] },
      flat: { nm: "chữ nhật 200×100", h: 100, I: 200 * 100 ** 3 / 12, shape: [[-100, 50, 100, -50]] },
      I: { nm: "chữ I", h: 300, I: (200 * 300 ** 3 - 160 * 250 ** 3) / 12, shape: [[-100, 150, 100, 125], [-20, 125, 20, -125], [-100, -125, 100, -150]] },
    };
    let a = 2, xs = 2, sec = "rect", geo = null;
    bindRange("w4-a", v => vn(v, 2) + " m", v => { a = v; });
    const xsl = bindRange("w4-x", v => vn(v, 2) + " m", v => { xs = v; });
    btnGroup("#w-beam [data-sec]", "sec", v => { sec = v; });
    const V = x => { const RA = P * (L - a) / L; return x < a ? RA : RA - P; };
    const M = x => x <= a ? P * (L - a) / L * x : P * a / L * (L - x);
    const cv = $("beam-cv"); let drag = false;
    const setX = e => { if (!geo) return; const [px] = pos(cv, e); const v = clamp((px - geo.bx0) / (geo.bx1 - geo.bx0) * L, 0, L); $("w4-x").value = Math.round(v / 0.05) * 0.05; $("w4-x").dispatchEvent(new Event("input")); };
    cv.addEventListener("pointerdown", e => { drag = true; setX(e); });
    addEventListener("pointermove", e => { if (drag) setX(e); });
    addEventListener("pointerup", () => drag = false);
    canvas("beam-cv", [680, 460], {
      draw(ctx, w, h) {
        const narrow = w < 560, dw = narrow ? w : w * 0.66, secH = narrow ? 210 : h;
        const bx0 = narrow ? 40 : 54, bx1 = dw - (narrow ? 22 : 26), X = x => bx0 + (x - 0) / L * (bx1 - bx0);
        geo = { bx0, bx1 };
        const avail = narrow ? h - secH : h, by = 62;
        // dầm
        ctx.fillStyle = rgba(COL.c1, 0.18); ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.4; ctx.fillRect(X(0), by - 7, X(L) - X(0), 14); ctx.strokeRect(X(0), by - 7, X(L) - X(0), 14);
        // gối
        ctx.fillStyle = COL.faint; ctx.beginPath(); ctx.moveTo(X(0), by + 7); ctx.lineTo(X(0) - 10, by + 24); ctx.lineTo(X(0) + 10, by + 24); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(X(L), by + 15, 8, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X(L) - 14, by + 24); ctx.lineTo(X(L) + 14, by + 24); ctx.moveTo(X(0) - 14, by + 24); ctx.lineTo(X(0) + 14, by + 24); ctx.stroke();
        // tải và phản lực
        arrow(ctx, X(a), by - 50, 0, 42, COL.red, 2.6, 9); label(ctx, "P = 40 kN", X(a) + (a > 3 ? -6 : 6), by - 38, { size: 11.5, color: COL.red, weight: 700, align: a > 3 ? "right" : "left" });
        const RA = P * (L - a) / L, RB = P * a / L;
        label(ctx, vn(RA, 1) + " kN", X(0) - 12, by + 40, { size: 11, color: COL.c3, weight: 600 });
        label(ctx, vn(RB, 1) + " kN", X(L) + 12, by + 40, { size: 11, color: COL.c3, align: "right", weight: 600 });
        // mặt cắt khảo sát
        ctx.strokeStyle = COL.c4; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(X(xs), by - 16); ctx.lineTo(X(xs), avail - 22); ctx.stroke(); ctx.setLineDash([]);
        // biểu đồ V, M
        const gTop = by + 52, gH = (avail - gTop - 26) / 2;
        const plot = (y0, hh, f, lo, hi, col, nm, unit) => {
          const Y = v => y0 + hh * (hi - v) / (hi - lo);
          ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(L), Y(0)); ctx.stroke();
          ctx.fillStyle = rgba(col, 0.18); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0), Y(0));
          const n = 400; for (let i = 0; i <= n; i++) { const x = L * i / n; ctx.lineTo(X(x), Y(f(x))); if (Math.abs(x - a) < L / n / 2) { ctx.lineTo(X(a), Y(f(a - 1e-9))); ctx.lineTo(X(a), Y(f(a + 1e-9))); } }
          ctx.lineTo(X(L), Y(0)); ctx.closePath(); ctx.fill(); ctx.stroke();
          label(ctx, nm, 4, y0 + 12, { size: 12, color: col, weight: 700 }); label(ctx, unit, 4, y0 + 26, { size: 10.5 });
          const v = f(xs); ctx.fillStyle = COL.c4; ctx.beginPath(); ctx.arc(X(xs), Y(v), 4.5, 0, TAU); ctx.fill();
          label(ctx, vn(v, 1), X(xs) + (xs > 3 ? -7 : 7), Y(v) + (v >= 0 ? -6 : 14), { size: 11.5, color: COL.c4, weight: 700, align: xs > 3 ? "right" : "left" });
        };
        plot(gTop, gH - 12, V, -P, P, COL.c5, "V", "kN");
        plot(gTop + gH + 8, gH - 4, M, 0, P * L / 4 * 1.08, COL.c2, "M", "kN·m");
        // ---- mặt cắt ----
        const S = SEC[sec], Mx = M(xs) * 1e6, sx0 = narrow ? 0 : dw, sy0 = narrow ? h - secH : 0, sw = narrow ? w : w - dw;
        const scl = Math.min((secH - 80) / 300, (sw * 0.5) / 200), scx = sx0 + sw * (narrow ? 0.3 : 0.3), scy = sy0 + secH / 2 + 6;
        const ref = 150, sTop = -Mx * (S.h / 2) / S.I, sBot = -sTop;
        // tô màu theo dải độ cao
        S.shape.forEach(([x1, y1, x2, y2]) => {
          const n = Math.max(2, Math.round((y1 - y2) * scl / 3));
          for (let i = 0; i < n; i++) { const ya = y1 - (y1 - y2) * i / n, yb = y1 - (y1 - y2) * (i + 1) / n, ym = (ya + yb) / 2; ctx.fillStyle = sigCol(-Mx * ym / S.I, ref); ctx.fillRect(scx + x1 * scl, scy - ya * scl, (x2 - x1) * scl, (ya - yb) * scl + 0.6); }
          ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.2; ctx.strokeRect(scx + x1 * scl, scy - y1 * scl, (x2 - x1) * scl, (y1 - y2) * scl);
        });
        // trục trung hoà
        ctx.strokeStyle = COL.ink; ctx.setLineDash([6, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(scx - 110 * scl, scy); ctx.lineTo(scx + 110 * scl, scy); ctx.stroke(); ctx.setLineDash([]);
        // biểu đồ ứng suất tuyến tính
        const px0 = scx + 120 * scl + 18, kS = Math.min(sw - (px0 - sx0) - 30, 90) / ref, yT = scy - S.h / 2 * scl, yB = scy + S.h / 2 * scl;
        ctx.strokeStyle = COL.axis; ctx.beginPath(); ctx.moveTo(px0, yT - 6); ctx.lineTo(px0, yB + 6); ctx.stroke();
        ctx.fillStyle = rgba(COL.c1, 0.25); ctx.beginPath(); ctx.moveTo(px0, scy); ctx.lineTo(px0 + sTop * kS, yT); ctx.lineTo(px0, yT); ctx.closePath(); ctx.fill();
        ctx.fillStyle = rgba(COL.red, 0.25); ctx.beginPath(); ctx.moveTo(px0, scy); ctx.lineTo(px0 + sBot * kS, yB); ctx.lineTo(px0, yB); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px0 + sTop * kS, yT); ctx.lineTo(px0 + sBot * kS, yB); ctx.stroke();
        label(ctx, vn(sTop, 1), px0 + 4, yT - 6, { size: 11.5, color: COL.c1, weight: 700 });
        label(ctx, vn(sBot, 1) + " MPa", px0 + 4, yB + 16, { size: 11.5, color: COL.red, weight: 700 });
        label(ctx, "mặt cắt " + S.nm, sx0 + 8, sy0 + 16, { size: 11.5, color: COL.ink, weight: 600 });
        label(ctx, "I = " + vn(S.I / 1e7, 2) + "·10⁷ mm⁴", sx0 + 8, sy0 + 31, { size: 11 });
        label(ctx, "nét đứt: trục trung hoà", scx, scy + Math.max(S.h / 2 * scl, 50) + 22, { size: 10.5, align: "center" });
        setHTML($("w4-stat"), `x = ${vn(xs, 2)} m · V = ${vn(V(xs), 1)} kN · M = ${vn(M(xs), 1)} kN·m · σ<sub>max</sub> = ${vn(Math.abs(sBot), 1)} MPa`);
      },
    });
  })();

  /* ---------- 5. xoắn trục tròn ---------- */
  (() => {
    const A = PI * 50 * 50 / 4, T = 1e6, G = 80000, Js = PI * 50 ** 4 / 32, tauS = T * 25 / Js, phS = T / (G * Js);
    let k = 0;
    bindRange("w5-k", v => vn(v, 2), v => { k = v; });
    document.querySelectorAll("#w-tors [data-k]").forEach(b => b.addEventListener("click", () => { $("w5-k").value = b.dataset.k; $("w5-k").dispatchEvent(new Event("input")); }));
    const Dmax = Math.sqrt(4 * A / PI / (1 - 0.81));
    canvas("tors-cv", [500, 360], {
      draw(ctx, w, h) {
        const narrow = w < 560, D = Math.sqrt(4 * A / PI / (1 - k * k)), d = k * D, J = PI * (D ** 4 - d ** 4) / 32, tau = T * D / 2 / J, ph = T / (G * J);
        const pw = narrow ? w : w * 0.46, ph0 = narrow ? 250 : h, Rpx = Math.min(pw, ph0) * 0.42, kpx = Rpx / (Dmax / 2), cx = pw / 2, cy = ph0 / 2 + 4;
        const ro = D / 2 * kpx, ri = d / 2 * kpx, ref = tauS;
        // vành màu theo bán kính
        const N = 40;
        for (let i = N - 1; i >= 0; i--) { const r1 = ri + (ro - ri) * (i + 1) / N, rr = d / 2 + (D / 2 - d / 2) * (i + 0.5) / N, tv = T * rr / J;
          ctx.fillStyle = css(ramp(seqStops(), tv / ref)); ctx.beginPath(); ctx.arc(cx, cy, r1, 0, TAU); ctx.fill(); }
        if (ri > 0.5) { ctx.save(); ctx.globalCompositeOperation = "destination-out"; ctx.beginPath(); ctx.arc(cx, cy, ri, 0, TAU); ctx.fill(); ctx.restore(); }
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx, cy, ro, 0, TAU); ctx.stroke(); if (ri > 0.5) { ctx.beginPath(); ctx.arc(cx, cy, ri, 0, TAU); ctx.stroke(); }
        // trục đặc tham chiếu
        ctx.strokeStyle = rgba(COL.ink, 0.35); ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(cx, cy, 25 * kpx, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        // mũi tên tiếp tuyến dọc một bán kính (hướng lên)
        const kA = Rpx * 0.55 / tauS;
        for (let i = 0; i <= 5; i++) { const rr = d / 2 + (D / 2 - d / 2) * i / 5; if (rr < 1) continue; const tv = T * rr / J, y = cy - rr * kpx; arrow(ctx, cx, y, tv * kA, 0, COL.ink, 1.6, 6); }
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - ro); ctx.stroke();
        label(ctx, "D = " + vn(D, 1) + " mm", cx, cy + ro + 16, { size: 11.5, align: "center", color: COL.ink, weight: 600 });
        if (k > 0) label(ctx, "d = " + vn(d, 1), cx, cy + 4, { size: 11, align: "center" });
        label(ctx, "nét đứt: trục đặc 50 mm", 6, 14, { size: 10.5 });
        // thanh so sánh
        const bx = narrow ? 18 : pw + 20, bw = (narrow ? w - 36 : w - pw - 40), by0 = narrow ? ph0 + 20 : h * 0.18;
        const bars = [["độ cứng xoắn GJ", J / Js, 10, COL.c5, "×" + vn(J / Js, 2)], ["ứng suất cắt lớn nhất", tau / tauS, 1, COL.red, vn(tau, 1) + " MPa"], ["góc xoắn mỗi mét", ph / phS, 1, COL.c4, vn(ph * 1000 / DEG, 2) + "°"]];
        const gap = narrow ? 70 : Math.min(80, (h - by0 - 20) / 3);
        bars.forEach(([nm, r, mx, col, txt], i) => {
          const y = by0 + i * gap + 18;
          ctx.fillStyle = COL.faint; ctx.fillRect(bx, y, bw, 14); ctx.fillStyle = col; ctx.fillRect(bx, y, bw * Math.min(1, r / mx), 14);
          const ref1 = bx + bw * (1 / mx); ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(ref1, y - 4); ctx.lineTo(ref1, y + 18); ctx.stroke(); ctx.setLineDash([]);
          label(ctx, nm, bx, y - 6, { size: 12, color: col, weight: 700 }); label(ctx, txt, bx + bw, y - 6, { size: 11.5, align: "right", color: COL.ink });
          label(ctx, i === 0 ? "vạch: trục đặc (×1)" : "vạch: trục đặc (100%)", bx, y + 30, { size: 10.5 });
        });
        setHTML($("w5-stat"), `d/D = ${vn(k, 2)} · J tăng ×${vn(J / Js, 2)} · τ<sub>max</sub> = ${vn(tau, 1)} MPa (đặc: ${vn(tauS, 1)})`);
      },
    });
  })();

  /* ---------- 6. lỗ tròn: nghiệm Kirsch ---------- */
  (() => {
    let ld = 1, q = "xx", img = null, imgKey = "", hover = null, geo = null;
    btnGroup("#w-hole [data-ld]", "ld", v => { ld = +v; });
    btnGroup("#w-hole [data-q]", "q", v => { q = v; });
    const LAM = { 1: 0, 2: 1, 3: -1 }, KT = { 1: 3, 2: 2, 3: 4 };
    // thành phần cực do tải đơn vị theo phương x (θ đo từ trục x), bán kính lỗ a = 1
    function kir(r, t) { const qq = 1 / (r * r), c = Math.cos(2 * t), s = Math.sin(2 * t);
      return [0.5 * (1 - qq) + 0.5 * (1 - 4 * qq + 3 * qq * qq) * c, 0.5 * (1 + qq) - 0.5 * (1 + 3 * qq * qq) * c, -0.5 * (1 + 2 * qq - 3 * qq * qq) * s]; }
    function field(x, y) {
      const r = Math.hypot(x, y); if (r < 1) return null; const t = Math.atan2(y, x), lam = LAM[ld];
      const A = kir(r, t), B = kir(r, t - PI / 2), srr = A[0] + lam * B[0], stt = A[1] + lam * B[1], trt = A[2] + lam * B[2];
      const c = Math.cos(t), s = Math.sin(t);
      const sxx = srr * c * c + stt * s * s - 2 * trt * s * c, syy = srr * s * s + stt * c * c + 2 * trt * s * c, txy = (srr - stt) * s * c + trt * (c * c - s * s);
      return [sxx, syy, txy, Math.sqrt(sxx * sxx - sxx * syy + syy * syy + 3 * txy * txy)];
    }
    const val = f => q === "xx" ? f[0] : f[3];
    const cv = $("hole-cv");
    const onMove = e => { if (!geo) return; const [px, py] = pos(cv, e); const { mx, my, mw, mh, sc } = geo; hover = px >= mx && px <= mx + mw && py >= my && py <= my + mh ? [(px - (mx + mw / 2)) / sc, -(py - (my + mh / 2)) / sc] : null; };
    cv.addEventListener("pointermove", onMove); cv.addEventListener("pointerdown", onMove); cv.addEventListener("pointerleave", () => hover = null);
    canvas("hole-cv", [440, 420], {
      draw(ctx, w, h) {
        const narrow = w < 520, cbW = narrow ? 0 : 58, cbH = narrow ? 34 : 0, m = 26;
        const mx = m, my = m, mw = w - 2 * m - cbW, mh = h - 2 * m - cbH, sc = Math.min(mw, mh) / 2 / (narrow ? 3.4 : 3.6);
        geo = { mx, my, mw, mh, sc };
        const Kt = KT[ld], lo = q === "xx" ? -Kt : 0, hi = Kt, stops = q === "xx" ? divStops() : seqStops();
        const key = [w, h, ld, q, COL.c1, COL.red].join("|");
        if (key !== imgKey) {
          const cell = 2, nx = Math.ceil(mw / cell), ny = Math.ceil(mh / cell), off = document.createElement("canvas"); off.width = nx; off.height = ny;
          const oc = off.getContext("2d"), id = oc.createImageData(nx, ny);
          for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
            const x = ((i + 0.5) * cell - mw / 2) / sc, y = -((j + 0.5) * cell - mh / 2) / sc, f = field(x, y), o = 4 * (j * nx + i);
            if (!f) { id.data[o + 3] = 0; continue; }
            const cc = ramp(stops, (val(f) - lo) / (hi - lo)); id.data[o] = cc[0]; id.data[o + 1] = cc[1]; id.data[o + 2] = cc[2]; id.data[o + 3] = 255;
          }
          oc.putImageData(id, 0, 0); img = off; imgKey = key;
        }
        ctx.imageSmoothingEnabled = true; ctx.drawImage(img, mx, my, mw, mh);
        const ox = mx + mw / 2, oy = my + mh / 2;
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(ox, oy, sc, 0, TAU); ctx.stroke();
        ctx.lineWidth = 1; ctx.strokeRect(mx, my, mw, mh);
        // mũi tên tải ở biên
        const lam = LAM[ld], nA = 5;
        for (let i = 0; i < nA; i++) { const y = my + mh * (i + 0.5) / nA; arrow(ctx, mx - 2, y, -18, 0, COL.ink, 1.8, 6); arrow(ctx, mx + mw + 2, y, 18, 0, COL.ink, 1.8, 6); }
        if (lam !== 0) for (let i = 0; i < nA; i++) { const x = mx + mw * (i + 0.5) / nA;
          if (lam > 0) { arrow(ctx, x, my - 2, 0, -18, COL.ink, 1.8, 6); arrow(ctx, x, my + mh + 2, 0, 18, COL.ink, 1.8, 6); }
          else { arrow(ctx, x, my - 22, 0, 18, COL.ink, 1.8, 6); arrow(ctx, x, my + mh + 22, 0, -18, COL.ink, 1.8, 6); } }
        // điểm cực đại
        const peak = ld === 2 ? null : [0, 1];
        if (q === "xx" && peak) { [1, -1].forEach(sg => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ox, oy - sg * sc, 6, 0, TAU); ctx.stroke(); }); label(ctx, (ld === 1 ? "3" : "4") + "σ∞", ox + 10, oy - sc - 6, { size: 12.5, color: COL.ink, weight: 700 }); }
        label(ctx, "a", ox + sc * 0.5, oy + 4, { size: 11.5, color: COL.ink, align: "center" });
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + sc, oy); ctx.stroke();
        // thang màu
        const ticks = q === "xx" ? [lo, lo / 2, 0, hi / 2, hi] : [0, hi / 2, hi];
        if (!narrow) {
          const x = w - cbW + 10, y0 = my, hh = mh;
          for (let i = 0; i < hh; i++) { ctx.fillStyle = css(ramp(stops, 1 - i / hh)); ctx.fillRect(x, y0 + i, 14, 1.2); }
          ctx.strokeStyle = COL.ink; ctx.lineWidth = 1; ctx.strokeRect(x, y0, 14, hh);
          ticks.forEach(v => label(ctx, vn(v, v % 1 ? 1 : 0), x + 18, y0 + hh * (hi - v) / (hi - lo) + 4, { size: 10.5 }));
        } else {
          const y = h - cbH + 4, x0 = mx, ww = mw;
          for (let i = 0; i < ww; i++) { ctx.fillStyle = css(ramp(stops, i / ww)); ctx.fillRect(x0 + i, y, 1.2, 10); }
          ctx.strokeStyle = COL.ink; ctx.strokeRect(x0, y, ww, 10);
          ticks.forEach(v => label(ctx, vn(v, v % 1 ? 1 : 0), x0 + ww * (v - lo) / (hi - lo), y + 23, { size: 10.5, align: "center" }));
        }
        let rd = "";
        if (hover) { const f = field(hover[0], hover[1]);
          const px = ox + hover[0] * sc, py = oy - hover[1] * sc; ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(px, py, 5, 0, TAU); ctx.stroke();
          rd = f ? ` · tại r = ${vn(Math.hypot(...hover), 2)}a: ${q === "xx" ? "σ<sub>x</sub>" : "σ<sub>vM</sub>"} = ${vn(val(f), 2)}σ<sub>∞</sub>` : " · (trong lỗ)"; }
        setHTML($("w6-stat"), `K<sub>t</sub> = ${Kt}${rd}`);
      },
    });
  })();

  /* ---------- 7. Tresca và von Mises ---------- */
  (() => {
    let P = [0.8, 0.3], geo = null, drag = false;
    const tr = ([a, b]) => Math.max(Math.abs(a), Math.abs(b), Math.abs(a - b)), vm = ([a, b]) => Math.sqrt(a * a - a * b + b * b);
    document.querySelectorAll("#w-yield [data-ys]").forEach(b => b.addEventListener("click", () => { P = b.dataset.ys.split(",").map(Number); }));
    const cv = $("yield-cv");
    const setP = e => { if (!geo) return; const [px, py] = pos(cv, e); P = [clamp((px - geo.ox) / geo.k, -1.4, 1.4), clamp(-(py - geo.oy) / geo.k, -1.4, 1.4)]; };
    cv.addEventListener("pointerdown", e => { drag = true; setP(e); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => { if (drag) setP(e); });
    cv.addEventListener("pointerup", () => drag = false);
    canvas("yield-cv", [400, 440], {
      draw(ctx, w, h) {
        const narrow = w < 520, side = Math.min(w - (narrow ? 20 : 260), h - 30), k = side / 2 / 1.45, ox = narrow ? w / 2 : 20 + side / 2, oy = h / 2;
        geo = { ox, oy, k };
        const S = (a, b) => [ox + a * k, oy - b * k];
        // lưới
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1;
        for (let v = -1.4; v <= 1.41; v += 0.2) { const [x] = S(v, 0), [, y] = S(0, v); ctx.beginPath(); ctx.moveTo(x, oy - 1.45 * k); ctx.lineTo(x, oy + 1.45 * k); ctx.moveTo(ox - 1.45 * k, y); ctx.lineTo(ox + 1.45 * k, y); ctx.stroke(); }
        ctx.strokeStyle = COL.axis; ctx.beginPath(); ctx.moveTo(ox - 1.45 * k, oy); ctx.lineTo(ox + 1.45 * k, oy); ctx.moveTo(ox, oy - 1.45 * k); ctx.lineTo(ox, oy + 1.45 * k); ctx.stroke();
        label(ctx, "σ₁/σY", ox + 1.45 * k - 4, oy + 15, { size: 11.5, align: "right", color: COL.ink });
        label(ctx, "σ₂/σY", ox + 6, oy - 1.45 * k + 12, { size: 11.5, color: COL.ink });
        [-1, 1].forEach(v => { label(ctx, String(v).replace("-", "−"), S(v, 0)[0] + 3, oy + 14, { size: 10.5 }); label(ctx, String(v).replace("-", "−"), ox + 4, S(0, v)[1] - 3, { size: 10.5 }); });
        // von Mises (elip)
        ctx.fillStyle = rgba(COL.c1, 0.1); ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.4; ctx.beginPath();
        for (let i = 0; i <= 200; i++) { const t = TAU * i / 200, u = Math.SQRT2 * Math.cos(t), v = Math.sqrt(2 / 3) * Math.sin(t), a = (u + v) / Math.SQRT2, b = (u - v) / Math.SQRT2, [x, y] = S(a, b); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Tresca (lục giác)
        const hex = [[1, 0], [1, 1], [0, 1], [-1, 0], [-1, -1], [0, -1]];
        ctx.fillStyle = rgba(COL.c2, 0.1); ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.4; ctx.beginPath(); hex.forEach((p, i) => { const [x, y] = S(...p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill(); ctx.stroke();
        // tia tải tỉ lệ
        const st = tr(P), sv = vm(P);
        if (st > 1e-3) {
          const far = 1.45 / Math.max(Math.abs(P[0]), Math.abs(P[1]));
          ctx.strokeStyle = rgba(COL.ink, 0.45); ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(...S(P[0] * far, P[1] * far)); ctx.stroke(); ctx.setLineDash([]);
          [[st, COL.c2], [sv, COL.c1]].forEach(([s, col]) => { const [x, y] = S(P[0] / s, P[1] / s); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, TAU); ctx.fill(); });
        }
        const out = sv > 1 || st > 1, [px, py] = S(...P);
        ctx.fillStyle = sv > 1 ? COL.red : st > 1 ? COL.gold : COL.c3; ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(px, py, 8, 0, TAU); ctx.fill(); ctx.stroke();
        // chú giải
        const lx = narrow ? 10 : 40 + side, ly = narrow ? 18 : 40;
        const lines = [["Tresca: lục giác", COL.c2], ["von Mises: elip", COL.c1]];
        if (!narrow) {
          lines.forEach(([t, c], i) => label(ctx, t, lx, ly + i * 20, { size: 12.5, color: c, weight: 700 }));
          const rows = [`σ₁ = ${vn(P[0], 2)} σY`, `σ₂ = ${vn(P[1], 2)} σY`, `σTr = ${vn(st, 3)} σY`, `σvM = ${vn(sv, 3)} σY`,
            `hệ số an toàn Tresca: ${st > 1e-3 ? vn(1 / st, 2) : "∞"}`, `hệ số an toàn von Mises: ${sv > 1e-3 ? vn(1 / sv, 2) : "∞"}`];
          rows.forEach((t, i) => label(ctx, t, lx, ly + 56 + i * 20, { size: 12, color: COL.ink }));
          label(ctx, sv > 1 && st > 1 ? "Chảy dẻo theo cả hai" : st > 1 ? "Tresca: chảy · von Mises: chưa" : "An toàn", lx, ly + 56 + 6 * 20 + 10, { size: 13, weight: 700, color: out ? COL.red : COL.c3 });
          label(ctx, "(σ₃ = 0, ứng suất phẳng)", lx, ly + 56 + 7 * 20 + 14, { size: 10.5 });
        } else {
          lines.forEach(([t, c], i) => label(ctx, t, lx, ly + i * 16, { size: 11.5, color: c, weight: 700 }));
        }
        setHTML($("w7-stat"), `σ<sub>Tr</sub> = ${vn(st, 2)}σ<sub>Y</sub> · σ<sub>vM</sub> = ${vn(sv, 2)}σ<sub>Y</sub> · ${sv > 1 && st > 1 ? "<b style='color:" + COL.red + "'>chảy dẻo</b>" : st > 1 ? "chỉ Tresca báo chảy" : "chưa chảy dẻo"}`);
      },
    });
  })();
});
