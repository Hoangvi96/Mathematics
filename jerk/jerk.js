/* ==========================================================
   Độ giật — các mô phỏng
   1. bậc thang đạo hàm: x, v, a, j, s của bốn chuyển động
   2. tàu điện khởi hành: dây tay nắm lắc theo độ giật
   3. vào cua có và không có đoạn clothoid
   4. bốn quỹ đạo cực tiểu (v, a, j, snap) chở bốn con lắc
   5. lấy đạo hàm một tín hiệu đo có nhiễu
   Quy ước màu: x xanh dương (c1) · v xanh lá (c3) · a cam (c2) · j đỏ (red) · s tím (c4)
   ========================================================== */
const JK = (() => {
  // đa thức theo biến cục bộ u = t − t0, hệ số tăng dần
  const pEv = (c, u) => { let s = 0; for (let i = c.length - 1; i >= 0; i--) s = s * u + c[i]; return s; };
  const pDer = c => c.length > 1 ? c.slice(1).map((x, i) => x * (i + 1)) : [0];
  function integ(pieces, init) {
    let val = init;
    return pieces.map(p => { const c = [val, ...p.c.map((x, i) => x / (i + 1))]; val = pEv(c, p.t1 - p.t0); return { t0: p.t0, t1: p.t1, c }; });
  }
  // từ các mảnh ở cấp `level`, dựng đủ năm cấp 0..4 (tích phân xuống với điều kiện liên tục, đạo hàm lên)
  function ladder(pieces, level) {
    const L = []; L[level] = pieces;
    for (let k = level - 1; k >= 0; k--) L[k] = integ(L[k + 1], 0);
    for (let k = level + 1; k <= 4; k++) L[k] = L[k - 1].map(p => ({ ...p, c: pDer(p.c) }));
    return L;
  }
  const at = (pieces, t) => { for (const p of pieces) if (t <= p.t1 + 1e-12) return pEv(p.c, t - p.t0); const p = pieces[pieces.length - 1]; return pEv(p.c, t - p.t0); };
  // bước nhảy của từng cấp tại các điểm nối
  function jumps(L) {
    const out = [];
    for (let i = 1; i < L[0].length; i++) {
      const tb = L[0][i].t0, J = L.map(P => pEv(P[i].c, 0) - pEv(P[i - 1].c, P[i - 1].t1 - P[i - 1].t0));
      out.push({ t: tb, J });
    }
    return out;
  }
  // các quỹ đạo cực tiểu: x(τ) với τ ∈ [0, 1]
  const MINP = { 1: [0, 1], 2: [0, 0, 3, -2], 3: [0, 0, 0, 10, -15, 6], 4: [0, 0, 0, 0, 35, -84, 70, -20] };
  return { pEv, pDer, integ, ladder, at, jumps, MINP };
})();

document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\cx": "\\htmlClass{sym sym-x}{x}",
    "\\cv": "\\htmlClass{sym sym-v}{v}",
    "\\ca": "\\htmlClass{sym sym-a}{a}",
    "\\cj": "\\htmlClass{sym sym-j}{j}",
    "\\cs": "\\htmlClass{sym sym-s}{s}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange, arrow } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 2) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const KC = () => [COL.c1, COL.c3, COL.c2, COL.red, COL.c4];
  const KN = ["x", "v", "a", "j", "s"];
  const G = 9.81, LP = 0.25, W0 = Math.sqrt(G / LP);   // con lắc 25 cm, chu kỳ ≈ 1 s
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.draw(C.ctx, C.w, C.h, 0); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h, dt); } });
    fit(); C.resize(); return C;
  }
  // mũi tên xung (∞) lên hoặc xuống, hai chiều nếu là đạo hàm của xung
  function spike(ctx, x, y0, yTop, yBot, sign, col) {
    if (sign === 0) { arrow(ctx, x, y0, 0, yTop - y0 + 4, col, 2, 6); arrow(ctx, x, y0, 0, yBot - y0 - 4, col, 2, 6);
      label(ctx, "∞", x + 5, yTop + 12, { color: col, size: 12, weight: 700 }); return; }
    const ye = sign > 0 ? yTop + 2 : yBot - 2; arrow(ctx, x, y0, 0, ye - y0, col, 2.2, 7);
    label(ctx, "∞", x + 5, sign > 0 ? yTop + 12 : yBot - 4, { color: col, size: 12, weight: 700 });
  }
  // con lắc tuyến tính hoá nhẹ: θ'' = −ω² sin θ − (a/L) cos θ − 2ζωθ'
  const pendStep = (s, a, dt, zeta = 0.015, w = W0, L = LP) => { const acc = -w * w * Math.sin(s.th) - a / L * Math.cos(s.th) - 2 * zeta * w * s.om; s.om += acc * dt; s.th += s.om * dt; };

  /* ---------- 1. bậc thang đạo hàm ---------- */
  (() => {
    const TT = 6;
    const P = (t0, t1, c) => ({ t0, t1, c });
    const D = 3, p7 = JK.MINP[4].map((x, i) => D * x / 5 ** i);
    const MOT = {
      bang: { L: JK.ladder([P(0, 1, [0]), P(1, 3, [1]), P(3, 5, [-1]), P(5, 6, [0])], 2),
        txt: "gia tốc nhảy bậc → độ giật là xung" },
      scurve: { L: JK.ladder([P(0, 0.75, [0]), P(0.75, 1.25, [0, 2]), P(1.25, 2.75, [1]), P(2.75, 3.25, [1, -4]), P(3.25, 4.75, [-1]), P(4.75, 5.25, [-1, 2]), P(5.25, 6, [0])], 2),
        txt: "gia tốc gãy góc, độ giật nhảy bậc → snap là xung" },
      snap: { L: JK.ladder([P(0, 0.5, [0]), P(0.5, 5.5, p7), P(5.5, 6, [D])], 0),
        txt: "tới độ giật vẫn liên tục; snap chỉ nhảy bậc ở hai đầu" },
      sine: { sine: true, w: TAU / 3, txt: "mọi cấp đều trơn; mỗi lần đạo hàm, biên độ nhân ω = 2,09" },
    };
    let M = MOT.bang, J = [], cur = 0;
    const load = k => { M = MOT[k]; J = M.L ? JK.jumps(M.L) : []; cur = 0; };
    load("bang");
    btnGroup("#w-ladder [data-m]", "m", load);
    const val = (k, t) => M.sine ? M.w ** k * Math.sin(M.w * t + k * PI / 2) : JK.at(M.L[k], t);
    canvas("ladder-cv", [420, 460], {
      step(dt) { cur = (cur + dt) % (TT + 1.2); },
      draw(ctx, w, h) {
        const KCs = KC(), left = 64, right = w - 12, top = 8, rh = (h - top - 22) / 5, tc = Math.min(cur, TT);
        const X = t => left + t / TT * (right - left);
        for (let k = 0; k < 5; k++) {
          const y0r = top + k * rh, mid = y0r + rh / 2, half = rh * 0.38;
          // biên độ hữu hạn của hàng
          let mx = 1e-9; for (let i = 0; i <= 300; i++) mx = Math.max(mx, Math.abs(val(k, i / 300 * TT)));
          const Y = v => mid - v / mx * half;
          ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left, mid + 0.5); ctx.lineTo(right, mid + 0.5); ctx.stroke();
          if (k) { ctx.strokeStyle = COL.line; ctx.beginPath(); ctx.moveTo(left, y0r + 0.5); ctx.lineTo(right, y0r + 0.5); ctx.stroke(); }
          label(ctx, KN[k], 14, mid + 6, { color: KCs[k], size: 19, weight: 700, italic: true });
          if (mx > 1e-6) label(ctx, "max " + vn(mx, mx < 10 ? 2 : 0), right - 2, y0r + 13, { size: 10.5, align: "right" });
          ctx.strokeStyle = KCs[k]; ctx.lineWidth = 2.2; ctx.lineJoin = "round";
          if (M.sine) { ctx.beginPath(); for (let i = 0; i <= 400; i++) { const t = i / 400 * TT; i ? ctx.lineTo(X(t), Y(val(k, t))) : ctx.moveTo(X(t), Y(val(k, t))); } ctx.stroke(); }
          else for (const p of M.L[k]) { ctx.beginPath(); const n = 60; for (let i = 0; i <= n; i++) { const t = p.t0 + (p.t1 - p.t0) * i / n, y = Y(JK.pEv(p.c, t - p.t0)); i ? ctx.lineTo(X(t), y) : ctx.moveTo(X(t), y); } ctx.stroke(); }
          // xung: cấp k kỳ dị nếu một cấp thấp hơn nhảy
          for (const jp of J) {
            const lower = jp.J.slice(0, k), sing = lower.some(v => Math.abs(v) > 1e-7); if (!sing) continue;
            const jk1 = jp.J[k - 1], sign = Math.abs(jk1) > 1e-7 ? Math.sign(jk1) : 0;
            spike(ctx, X(jp.t), mid, y0r + 4, y0r + rh - 4, sign, KCs[k]);
          }
          ctx.fillStyle = KCs[k]; ctx.beginPath(); ctx.arc(X(tc), Y(val(k, tc)), 4, 0, TAU); ctx.fill();
        }
        ctx.strokeStyle = rgba(COL.ink, 0.25); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(tc), top); ctx.lineTo(X(tc), top + 5 * rh); ctx.stroke(); ctx.setLineDash([]);
        for (let t = 0; t <= TT; t++) label(ctx, t + " s", X(t), h - 6, { size: 11, align: "center" });
        setHTML($("w1-stat"), M.txt);
      },
    });
  })();

  /* ---------- 2. tàu điện ---------- */
  (() => {
    const AM = 1.2, TH = 2.4, TC = 2.6, T0 = 0.8, sl = $("w2-T");
    let T = 0, ev = [], CYC = 0, tm = 0, pend = { th: 0, om: 0 }, xpos = 0, hist = [], resid = 0, rmax = 0, done = false;
    function build() {
      // các mốc: [thời điểm bắt đầu, độ dài, gia tốc đầu, gia tốc cuối]
      ev = []; let t = T0; const seg = (dur, a0, a1) => { ev.push([t, dur, a0, a1]); t += dur; };
      seg(T, 0, AM); seg(TH, AM, AM); seg(T, AM, 0); seg(TC, 0, 0); seg(T, 0, -AM); seg(TH, -AM, -AM); seg(T, -AM, 0); seg(2.2, 0, 0);
      CYC = t; tm = 0; pend = { th: 0, om: 0 }; xpos = 0; hist = []; resid = 0; rmax = 0; done = false;
    }
    const acc = t => { for (const [s, d, a0, a1] of ev) if (t >= s && t < s + d) return d > 0 ? a0 + (a1 - a0) * (t - s) / d : a1; return 0; };
    const vel = t => { let v = 0; for (const [s, d, a0, a1] of ev) { if (t <= s) break; const u = Math.min(t - s, d); v += a0 * u + (a1 - a0) * u * u / (2 * d || 1); } return v; };
    const jerkAt = t => { for (const [s, d, a0, a1] of ev) if (d > 0 && t >= s && t < s + d && a0 !== a1) return (a1 - a0) / d; return 0; };
    bindRange("w2-T", v => vn(v, 2) + " s", v => { T = v; build(); });
    document.querySelectorAll("#w-train [data-T]").forEach(b => b.addEventListener("click", () => { sl.value = b.dataset.T; sl.dispatchEvent(new Event("input")); }));
    $("w2-re").addEventListener("click", build);
    canvas("train-cv", [400, 430], {
      step(dt) {
        const n = 30, h = dt / n;
        for (let i = 0; i < n; i++) { pendStep(pend, acc(tm), h); tm += h; }
        xpos += vel(tm) * dt;
        hist.push([tm, pend.th]);
        const cr = ev[1], eqA = -Math.atan(AM / G); if (tm > cr[0] + 0.05 && tm < cr[0] + cr[1]) rmax = Math.max(rmax, Math.abs(pend.th - eqA));
        if (tm >= cr[0] + cr[1] && !done) { resid = rmax; done = true; }
        if (tm > CYC) { const keep = resid; build(); resid = keep; }
      },
      draw(ctx, w, h) {
        const sh = h * 0.47, wide = w >= 560;
        // ---- cảnh: toa tàu
        const cw = Math.min(w - 30, 560), cx0 = (w - cw) / 2, ct = 22, cb = sh - 30;
        const pole = 110; ctx.strokeStyle = COL.line; ctx.lineWidth = 3;
        for (let k = -1; k < w / pole + 2; k++) { const px = ((k * pole - xpos * 60) % (w + pole) + w + pole) % (w + pole) - pole / 2; ctx.beginPath(); ctx.moveTo(px, 6); ctx.lineTo(px, sh - 8); ctx.stroke(); }
        ctx.strokeStyle = COL.axis; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, sh - 8); ctx.lineTo(w, sh - 8); ctx.stroke();
        ctx.fillStyle = rgba(COL.c1, 0.07); ctx.strokeStyle = COL.ink; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(cx0, ct, cw, cb - ct, 12); ctx.fill(); ctx.stroke();
        for (let k = 0; k < 4; k++) { const wx = cx0 + 18 + k * (cw - 36) / 4; ctx.strokeStyle = COL.line; ctx.lineWidth = 1.5; ctx.strokeRect(wx + 6, ct + 46, (cw - 36) / 4 - 12, (cb - ct) * 0.36); }
        ctx.fillStyle = COL.ink; [0.22, 0.78].forEach(f => { ctx.beginPath(); ctx.arc(cx0 + cw * f, cb + 7, 9, 0, TAU); ctx.fill(); });
        ctx.strokeStyle = COL.muted; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx0 + 20, ct + 14); ctx.lineTo(cx0 + cw - 20, ct + 14); ctx.stroke();
        const EX = 2, th = pend.th * EX, eq = -Math.atan(acc(tm) / G) * EX, len = Math.min(70, (cb - ct) * 0.5);
        for (let k = 0; k < 5; k++) {
          const px = cx0 + cw * (0.18 + k * 0.16), py = ct + 14;
          ctx.setLineDash([3, 3]); ctx.strokeStyle = rgba(COL.c4, 0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - Math.sin(eq) * len, py + Math.cos(eq) * len); ctx.stroke(); ctx.setLineDash([]);
          const ex = px - Math.sin(th) * len, ey = py + Math.cos(th) * len;
          ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.strokeStyle = COL.c2; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ex - Math.sin(th) * 7, ey + Math.cos(th) * 7, 7, 0, TAU); ctx.stroke();
        }
        label(ctx, "→ hướng chạy", cx0 + cw - 10, ct - 6, { size: 11.5, align: "right" });
        label(ctx, "góc vẽ phóng to 2 lần; nét đứt: vị trí cân bằng", cx0 + 4, ct - 6, { size: 11 });
        // ---- đồ thị: a, j, θ
        const rows = [["a (m/s²)", COL.c2], ["j (m/s³)", COL.red], ["góc dây (°)", COL.c4]], pl = wide ? 92 : 70, pr = w - 10, ptop = sh + 8, rh = (h - ptop - 18) / 3;
        const X = t => pl + t / CYC * (pr - pl), jm = T > 0 ? AM / T : 1;
        rows.forEach(([nm, col], r) => {
          const y0 = ptop + r * rh, mid = y0 + rh / 2, half = rh * 0.4;
          ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pl, mid + 0.5); ctx.lineTo(pr, mid + 0.5); ctx.stroke();
          label(ctx, nm, 6, mid + 4, { color: col, size: 11.5, weight: 600 });
          ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
          if (r === 0) { for (let i = 0; i <= 500; i++) { const t = i / 500 * CYC, y = mid - acc(t) / AM * half; i ? ctx.lineTo(X(t), y) : ctx.moveTo(X(t), y); } ctx.stroke(); }
          else if (r === 1) {
            for (let i = 0; i <= 800; i++) { const t = i / 800 * CYC, y = mid - jerkAt(t) / jm * half; i ? ctx.lineTo(X(t), y) : ctx.moveTo(X(t), y); } ctx.stroke();
            if (T === 0) ev.forEach(([s, d, a0, a1]) => { if (d === 0 && a0 !== a1) spike(ctx, X(s), mid, y0 + 3, y0 + rh - 3, Math.sign(a1 - a0), col); });
            label(ctx, T > 0 ? "max " + vn(jm, 2) : "xung ∞", pr, y0 + 12, { size: 10.5, align: "right" });
          } else {
            const sc = half / (16 * PI / 180); hist.forEach(([t, a], i) => { const y = mid - clamp(a * sc, -half * 1.2, half * 1.2); i ? ctx.lineTo(X(t), y) : ctx.moveTo(X(t), y); }); ctx.stroke();
            label(ctx, "±16°", pr, y0 + 12, { size: 10.5, align: "right" });
          }
        });
        ctx.strokeStyle = rgba(COL.ink, 0.3); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(tm), ptop); ctx.lineTo(X(tm), ptop + 3 * rh); ctx.stroke(); ctx.setLineDash([]);
        const cr = ev[1]; ctx.fillStyle = rgba(COL.c4, 0.07); ctx.fillRect(X(cr[0]), ptop, X(cr[0] + cr[1]) - X(cr[0]), 3 * rh);
        label(ctx, "tăng tốc đều", (X(cr[0]) + X(cr[0] + cr[1])) / 2, h - 4, { size: 10.5, align: "center" });
        const th0 = AM / G * Math.abs(T > 0 ? Math.sin(W0 * T / 2) / (W0 * T / 2) : 1) * 180 / PI;
        setHTML($("w2-stat"), `độ giật lớn nhất: ${T > 0 ? vn(jm, 2) + " m/s³" : "∞"} · lắc khi đang tăng tốc đều: ${done || resid ? vn(resid * 180 / PI, 1) : "…"}° (công thức: ${vn(th0, 1)}°)`);
      },
    });
    build();
  })();

  /* ---------- 3. vào cua ---------- */
  (() => {
    const R = 150, LIN = 110;
    let Ls = 60, v = 18, S = 0, pts = [], kap = () => 0, tm = 0, pend = { th: 0, om: 0 }, hist = [], amp = 0, amax = -1e9, amin = 1e9, seg = [];
    function build() {
      const Larc = R * PI / 2 - Ls;
      seg = [LIN, LIN + Ls, LIN + Ls + Larc, LIN + 2 * Ls + Larc, 2 * LIN + 2 * Ls + Larc]; S = seg[4];
      kap = s => s < seg[0] ? 0 : s < seg[1] ? (s - seg[0]) / (R * Ls) : s < seg[2] ? 1 / R : s < seg[3] ? (seg[3] - s) / (R * Ls) : 0;
      pts = []; let x = 0, y = 0, hd = 0; const ds = 0.5;
      for (let s = 0; s <= S + 1e-9; s += ds) { pts.push([x, y, hd, s]); const k = kap(s + ds / 2); hd += k * ds; x += Math.cos(hd - k * ds / 2) * ds; y += Math.sin(hd - k * ds / 2) * ds; }
      tm = 0; pend = { th: 0, om: 0 }; hist = []; amax = -1e9; amin = 1e9;
    }
    bindRange("w3-L", x => x + " m", x => { Ls = x; amp = 0; build(); });
    bindRange("w3-v", x => vn(x, 1) + " m/s", x => { v = x; amp = 0; build(); });
    const segAt = s => s < seg[0] ? 0 : s < seg[1] ? 1 : s < seg[2] ? 2 : s < seg[3] ? 3 : 4;
    canvas("road-cv", [470, 470], {
      step(dt) {
        const n = 40, h = dt / n;
        for (let i = 0; i < n; i++) { const s = Math.min(S, v * tm); pendStep(pend, v * v * kap(s), h); tm += h; }
        const s = v * tm; hist.push([tm, pend.th]);
        if (s > seg[1] + 2 && s < seg[2]) { amax = Math.max(amax, pend.th); amin = Math.min(amin, pend.th); amp = (amax - amin) / 2; }
        if (s > S + v * 2) { const keep = amp; build(); amp = keep; }
      },
      draw(ctx, w, h) {
        const wide = w >= 560, mh = h * (wide ? 0.55 : 0.5), mw = wide ? w * 0.62 : w;
        // ---- bản đồ
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; pts.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
        const sc = Math.min((mw - 40) / (x1 - x0), (mh - 30) / (y1 - y0)), ox = (mw - (x1 - x0) * sc) / 2 - x0 * sc, oy = 14 + y1 * sc + ((mh - 30) - (y1 - y0) * sc) / 2;
        const P = p => [ox + p[0] * sc, oy - p[1] * sc];
        ctx.strokeStyle = COL.faint; ctx.lineWidth = Math.max(10, 9 * sc); ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
        pts.forEach((p, i) => { const q = P(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); ctx.lineCap = "butt";
        const cols = [COL.muted, COL.c4, COL.c2, COL.c4, COL.muted];
        for (let g = 0; g < 5; g++) { ctx.strokeStyle = cols[g]; ctx.lineWidth = 3; ctx.beginPath(); let first = true;
          pts.forEach(p => { if (segAt(p[3]) !== g && !(g === 4 && p[3] >= seg[3])) return; const q = P(p); first ? ctx.moveTo(q[0], q[1]) : ctx.lineTo(q[0], q[1]); first = false; }); ctx.stroke(); }
        const s = Math.min(S, v * tm), pi = Math.min(pts.length - 1, Math.round(s / 0.5)), pc = pts[pi], q = P(pc), hd = pc[2];
        ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(-hd); ctx.fillStyle = COL.ink; ctx.beginPath(); ctx.roundRect(-11, -6, 22, 12, 3); ctx.fill(); ctx.restore();
        const an = v * v * kap(s); if (an > 0.02) arrow(ctx, q[0], q[1], -Math.sin(hd) * an * 14, -Math.cos(hd) * an * 14, COL.c2, 2.2, 7);
        // ---- tay nắm nhìn từ phía sau
        const bx = wide ? mw + (w - mw) / 2 : 62, by = wide ? 30 : 12, bw = wide ? Math.min(170, w - mw - 30) : 104, bh = wide ? mh - 50 : 96;
        ctx.fillStyle = rgba(COL.c1, 0.07); ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(bx - bw / 2, by, bw, bh, 12); ctx.fill(); ctx.stroke();
        const EX = 2, len = bh * 0.55, th = pend.th * EX, eq = -Math.atan(an / G) * EX, pxx = bx, pyy = by + 12;
        ctx.setLineDash([3, 3]); ctx.strokeStyle = rgba(COL.c4, 0.6); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pxx, pyy); ctx.lineTo(pxx - Math.sin(eq) * len, pyy + Math.cos(eq) * len); ctx.stroke(); ctx.setLineDash([]);
        const ex = pxx - Math.sin(th) * len, ey = pyy + Math.cos(th) * len;
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pxx, pyy); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.strokeStyle = COL.c2; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ex - Math.sin(th) * 7, ey + Math.cos(th) * 7, 7, 0, TAU); ctx.stroke();
        if (wide) label(ctx, "tay nắm (góc × 2)", bx, by + bh + 16, { size: 11, align: "center" });
        // ---- đồ thị theo thời gian
        const TT = S / v, rows = [["a ngang", COL.c2], ["j ngang", COL.red], ["góc tay nắm", COL.c4]], pl = wide ? 92 : 74, pr = w - 10, ptop = mh + 8, rh = (h - ptop - 18) / 3;
        const X = t => pl + t / TT * (pr - pl), jn = Ls > 0 ? v ** 3 / (R * Ls) : 0, AMX = v * v / R;
        rows.forEach(([nm, col], r) => {
          const yy = ptop + r * rh, mid = yy + rh / 2, half = rh * 0.4;
          ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pl, mid + 0.5); ctx.lineTo(pr, mid + 0.5); ctx.stroke();
          label(ctx, nm, 6, mid + 4, { color: col, size: 11.5, weight: 600 });
          ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
          if (r === 0) { for (let i = 0; i <= 600; i++) { const t = i / 600 * TT, y = mid - v * v * kap(v * t) / AMX * half; i ? ctx.lineTo(X(t), y) : ctx.moveTo(X(t), y); } ctx.stroke(); label(ctx, "max " + vn(AMX, 2) + " m/s²", pr, yy + 12, { size: 10.5, align: "right" }); }
          else if (r === 1) {
            const jf = t => { const s2 = v * t; return s2 >= seg[0] && s2 < seg[1] ? 1 : s2 >= seg[2] && s2 < seg[3] ? -1 : 0; };
            for (let i = 0; i <= 800; i++) { const t = i / 800 * TT, y = mid - (Ls > 0 ? jf(t) : 0) * half; i ? ctx.lineTo(X(t), y) : ctx.moveTo(X(t), y); } ctx.stroke();
            if (Ls === 0) { spike(ctx, X(seg[0] / v), mid, yy + 3, yy + rh - 3, 1, col); spike(ctx, X(seg[2] / v), mid, yy + 3, yy + rh - 3, -1, col); }
            label(ctx, Ls > 0 ? "±" + vn(jn, 2) + " m/s³" : "xung ∞", pr, yy + 12, { size: 10.5, align: "right" });
          } else { const k = half / (14 * PI / 180); hist.forEach(([t, a], i) => { const y = mid - clamp(a * k, -half * 1.2, half * 1.2); i ? ctx.lineTo(X(t), y) : ctx.moveTo(X(t), y); }); ctx.stroke(); label(ctx, "±14°", pr, yy + 12, { size: 10.5, align: "right" }); }
        });
        ctx.strokeStyle = rgba(COL.ink, 0.3); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(Math.min(tm, TT)), ptop); ctx.lineTo(X(Math.min(tm, TT)), ptop + 3 * rh); ctx.stroke(); ctx.setLineDash([]);
        const th0 = AMX / G * Math.abs(Ls > 0 ? Math.sin(W0 * Ls / v / 2) / (W0 * Ls / v / 2) : 1) * 180 / PI;
        setHTML($("w3-stat"), `độ giật ngang: ${Ls > 0 ? vn(jn, 2) + " m/s³" : "∞"} · tay nắm lắc trong cua: ${vn(amp * 180 / PI, 1)}° (công thức: ${vn(th0, 1)}°)`);
      },
    });
    build();
  })();

  /* ---------- 4. bốn quỹ đạo cực tiểu ---------- */
  (() => {
    const D = 0.3, W0P = 0.8, W1P = 2.4, WM = TAU / 0.4, LM = G / (WM * WM), NAMES = ["vận tốc cực tiểu", "gia tốc cực tiểu", "giật cực tiểu", "snap cực tiểu"];
    const LC = () => [COL.muted, COL.gold, COL.c5, COL.c4];
    const polys = [1, 2, 3, 4].map(n => { const L = [JK.MINP[n]]; for (let k = 1; k <= 4; k++) L.push(JK.pDer(L[k - 1])); return L; });
    let T = 2.5, K = 1, tm = 0, st = [], res = [null, null, null, null], CYC = 0;
    const reset = () => { tm = 0; st = [0, 1, 2, 3].map(() => ({ th: 0, om: 0, kicked0: false, kicked1: false })); res = [null, null, null, null]; CYC = W0P + T + W1P; };
    reset();
    btnGroup("#w-min [data-k]", "k", v => K = +v);
    bindRange("w4-T", x => vn(x, 2) + " s", x => { T = x; reset(); });
    const aOf = (i, t) => { const u = (t - W0P) / T; if (u <= 0 || u >= 1) return 0; return D / (T * T) * JK.pEv(polys[i][2], u); };
    const xOf = (i, t) => { const u = clamp((t - W0P) / T, 0, 1); return D * JK.pEv(polys[i][0], u); };
    canvas("min-cv", [470, 470], {
      step(dt) {
        const n = 30, h = dt / n;
        for (let s = 0; s < n; s++) {
          st.forEach((p, i) => {
            // xe "vận tốc cực tiểu": vận tốc nhảy bậc ở hai đầu → con lắc nhận một cú hích
            if (i === 0) { if (!p.kicked0 && tm >= W0P) { p.om -= D / T / LM; p.kicked0 = true; } if (!p.kicked1 && tm >= W0P + T) { p.om += D / T / LM; p.kicked1 = true; } }
            pendStep(p, aOf(i, tm), h, 0.005, WM, LM);
            if (res[i] === null && tm >= W0P + T) res[i] = Math.hypot(p.th, p.om / WM);
          });
          tm += h;
        }
        if (tm > CYC) reset();
      },
      draw(ctx, w, h) {
        const LCs = LC(), wide = w >= 560, lh = (h * 0.52) / 4, lx0 = wide ? 150 : 16, lx1 = w - (wide ? 110 : 16);
        st.forEach((p, i) => {
          const y = 6 + i * lh, ty = y + 16, px = lx0 + xOf(i, tm) / D * (lx1 - lx0);
          ctx.strokeStyle = COL.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx0 - 20, ty); ctx.lineTo(lx1 + 20, ty); ctx.stroke();
          [lx0, lx1].forEach(xx => { ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xx, ty - 6); ctx.lineTo(xx, ty + 6); ctx.stroke(); });
          ctx.fillStyle = LCs[i]; ctx.beginPath(); ctx.roundRect(px - 16, ty - 8, 32, 12, 3); ctx.fill();
          const len = Math.min(lh - 26, 46), ex = px - Math.sin(p.th) * len, ey = ty + 4 + Math.cos(p.th) * len;
          ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px, ty + 4); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.fillStyle = COL.ink; ctx.beginPath(); ctx.arc(ex, ey, 4.5, 0, TAU); ctx.fill();
          const nm = NAMES[i], rs = res[i] !== null ? "lắc dư " + vn(res[i] * 180 / PI, 1) + "°" : "";
          if (wide) { label(ctx, nm, 8, ty + 4, { color: LCs[i], size: 12.5, weight: 700 }); label(ctx, rs, w - 8, ty + 4, { size: 11.5, align: "right" }); }
          else label(ctx, nm + (rs ? " · " + rs : ""), 8, y + lh - 4, { color: LCs[i], size: 11, weight: 700 });
        });
        // ---- đồ thị đại lượng đã chọn, theo τ = t/T
        const top = h * 0.52 + 14, pl = 44, pr = w - 10, pb = h - 22, u0 = -0.15, u1 = 1.15;
        const X = u => pl + (u - u0) / (u1 - u0) * (pr - pl);
        let mx = 1e-9; polys.forEach(L => { for (let i = 0; i <= 200; i++) mx = Math.max(mx, Math.abs(JK.pEv(L[K], i / 200))); });
        if (K === 0) mx = 1;
        const scl = D / T ** K, mid = K === 0 ? pb - 6 : (top + pb) / 2, half = K === 0 ? pb - top - 12 : (pb - top) / 2 - 8, Y = val => mid - val / mx * half;
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pl, mid + 0.5); ctx.lineTo(pr, mid + 0.5); ctx.moveTo(X(0), top); ctx.lineTo(X(0), pb); ctx.moveTo(X(1), top); ctx.lineTo(X(1), pb); ctx.stroke();
        label(ctx, KN[K], 14, (top + pb) / 2 + 6, { color: KC()[K], size: 19, weight: 700, italic: true });
        label(ctx, "xuất phát", X(0), pb + 14, { size: 10.5, align: "center" }); label(ctx, "dừng", X(1), pb + 14, { size: 10.5, align: "center" });
        polys.forEach((L, i) => {
          ctx.strokeStyle = LCs[i]; ctx.lineWidth = 2.2; ctx.beginPath();
          const f = u => u < 0 ? 0 : u > 1 ? (K === 0 ? 1 : 0) : JK.pEv(L[K], u);
          // vẽ từng đoạn để chỗ nhảy hiện thành bước thẳng đứng
          [[u0, 0], [0, 1], [1, u1]].forEach(([a, b]) => { for (let j = 0; j <= 80; j++) { const u = a + (b - a) * j / 80, y = clamp(Y(f(u)), top - 4, pb + 4); j === 0 && a === u0 ? ctx.moveTo(X(u), y) : ctx.lineTo(X(u), y); } });
          ctx.stroke();
          if (K > i + 1) [0, 1].forEach(u => { const n = i + 1, sg = K === n + 1 ? (u === 0 ? Math.sign(JK.pEv(L[n], 0)) : -Math.sign(JK.pEv(L[n], 1))) : 0; spike(ctx, X(u) + (i - 1.5) * 5, mid, top + 2, pb - 2, sg, LCs[i]); });
        });
        const uc = (tm - W0P) / T; if (uc > u0 && uc < u1) { ctx.strokeStyle = rgba(COL.ink, 0.3); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(uc), top); ctx.lineTo(X(uc), pb); ctx.stroke(); ctx.setLineDash([]); }
        const UN = ["m", "m/s", "m/s²", "m/s³"], pk = polys.map((L, i) => K > i + 1 ? "∞" : vn(Math.max(...Array.from({ length: 401 }, (_, j) => Math.abs(JK.pEv(L[K], j / 400)))) * scl, K >= 2 ? 1 : 2));
        setHTML($("w4-stat"), `đỉnh |${KN[K]}| (${UN[K]}): ` + pk.map((s, i) => `<b style="color:${LCs[i]}">${s}</b>`).join(" · "));
      },
    });
  })();

  /* ---------- 5. đạo hàm khuếch đại nhiễu ---------- */
  (() => {
    const N = 300, H = 0.01;
    let sig = 0.1, win = 0, seed = 1, est = [], err = [];
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const gauss = () => Math.sqrt(-2 * Math.log(rnd() || 1e-12)) * Math.cos(TAU * rnd());
    const truth = (k, t) => [Math.sin(PI * t), PI * Math.cos(PI * t), -PI * PI * Math.sin(PI * t), -(PI ** 3) * Math.cos(PI * t)][k];
    let noise = [];
    const newNoise = () => { noise = Array.from({ length: N }, gauss); };
    function compute() {
      const x = Array.from({ length: N }, (_, i) => truth(0, i * H) + noise[i] * sig / 1000);
      est = [x];
      for (let k = 1; k <= 3; k++) {
        const prev = est[k - 1], sm = prev.map((_, i) => { if (win === 0) return prev[i]; let s = 0, c = 0; for (let j = -win; j <= win; j++) { const v = prev[i + j]; if (v !== undefined && !isNaN(v)) { s += v; c++; } } return c ? s / c : NaN; });
        est.push(sm.map((_, i) => i > 0 && i < N - 1 ? (sm[i + 1] - sm[i - 1]) / (2 * H) : NaN));
      }
      err = est.map((e, k) => { let s = 0, c = 0; const m = 12 + 3 * win; for (let i = m; i < N - m; i++) if (!isNaN(e[i])) { s += (e[i] - truth(k, i * H)) ** 2; c++; } return Math.sqrt(s / Math.max(1, c)) / PI ** k; });
    }
    newNoise();
    bindRange("w5-n", x => vn(x, 2) + " mm", x => { sig = x; compute(); });
    bindRange("w5-w", x => x === 0 ? "không" : "±" + x + " mẫu", x => { win = x; compute(); });
    $("w5-re").addEventListener("click", () => { newNoise(); compute(); });
    canvas("noise-cv", [400, 420], {
      draw(ctx, w, h) {
        const KCs = KC(), pl = 50, pr = w - 10, top = 6, rh = (h - top - 22) / 4, X = i => pl + i / (N - 1) * (pr - pl);
        for (let k = 0; k < 4; k++) {
          const y0 = top + k * rh, mid = y0 + rh / 2, half = rh * 0.4, A = PI ** k, Y = v => clamp(mid - v / A * half, y0 + 1, y0 + rh - 1);
          ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pl, mid + 0.5); ctx.lineTo(pr, mid + 0.5); ctx.stroke();
          if (k) { ctx.strokeStyle = COL.line; ctx.beginPath(); ctx.moveTo(pl, y0 + 0.5); ctx.lineTo(pr, y0 + 0.5); ctx.stroke(); }
          label(ctx, KN[k], 14, mid + 6, { color: KCs[k], size: 19, weight: 700, italic: true });
          ctx.strokeStyle = rgba(KCs[k], 0.3); ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i < N; i++) { const y = Y(truth(k, i * H)); i ? ctx.lineTo(X(i), y) : ctx.moveTo(X(i), y); } ctx.stroke();
          ctx.strokeStyle = KCs[k]; ctx.lineWidth = 1.4; ctx.beginPath(); let on = false;
          est[k].forEach((v, i) => { if (isNaN(v)) { on = false; return; } const y = Y(v); on ? ctx.lineTo(X(i), y) : ctx.moveTo(X(i), y); on = true; }); ctx.stroke();
          label(ctx, "sai số " + (err[k] < 0.01 ? "< 1%" : vn(err[k] * 100, 0) + "%"), pr - 2, y0 + 13, { size: 11, align: "right", color: err[k] > 0.3 ? COL.red : COL.muted, weight: err[k] > 0.3 ? 700 : 400 });
        }
        for (let t = 0; t <= 3; t++) label(ctx, t + " s", X(Math.min(N - 1, t / H)), h - 6, { size: 11, align: "center" });
        setHTML($("w5-stat"), `sai số so với biên độ: x ${err[0] < 0.01 ? "< 1%" : vn(err[0] * 100, 0) + "%"} → j <b style="color:${err[3] > 0.3 ? COL.red : COL.ink}">${vn(err[3] * 100, 0)}%</b>`);
      },
    });
  })();
});
