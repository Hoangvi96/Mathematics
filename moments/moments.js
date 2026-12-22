/* ==========================================================
   Các số đặc trưng của phân phối — các mô phỏng
   1. thanh cân: kỳ vọng là điểm thăng bằng
   2. thu nhập: trung bình chạy theo ngoại lai, trung vị đứng yên
   3. đoán một con số: sai số bình phương ↔ trung bình, sai số tuyệt đối ↔ trung vị
   4. biểu đồ tần suất và biểu đồ hộp
   5. kurtosis nằm ở đâu: z⁴ f(z)
   6. trung bình chạy và trung vị chạy: chuẩn và Cauchy
   7. bộ tứ Anscombe (1973)
   Quy ước màu: trung bình cam (c2) · trung vị xanh (c1) · c tự chọn tím (c4)
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\Var": "\\operatorname{Var}",
    "\\Cov": "\\operatorname{Cov}",
  });
  MML.init();

  const { COL, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 2) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const th = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const rnd = Math.random;
  const randn = () => { let u = 0; while (u === 0) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * rnd()); };
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.draw(C.ctx, C.w, C.h, 0); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h, dt); } });
    fit(); C.resize(); return C;
  }
  const pos = (cv, e) => { const R = cv.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; };
  // kéo thả: hit(p) trả về chỉ số được chọn (hoặc -1), move(i, p) cập nhật
  function draggable(cv, hit, move) {
    MML.grabTouch(cv); let cur = -1;
    cv.addEventListener("pointerdown", e => { const p = pos(cv, e), i = hit(p); if (i < 0) return; cur = i; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; move(i, p); });
    cv.addEventListener("pointermove", e => { if (cur >= 0) move(cur, pos(cv, e)); });
    const up = () => { cur = -1; cv.style.cursor = ""; };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  }
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  const sorted = a => [...a].sort((x, y) => x - y);
  // phân vị nội suy tuyến tính trên mảng đã sắp xếp
  const qtl = (s, p) => { const h = (s.length - 1) * p, i = Math.floor(h); return i + 1 < s.length ? s[i] + (h - i) * (s[i + 1] - s[i]) : s[i]; };
  const median = a => qtl(sorted(a), 0.5);
  const line = (ctx, x0, y0, x1, y1, col, lw = 1, dash) => { ctx.strokeStyle = col; ctx.lineWidth = lw; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); if (dash) ctx.setLineDash([]); };
  const dot = (ctx, x, y, r, fill, stroke) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.stroke(); } };
  const tri = (ctx, x, y, s, col, up = true) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - s, y + (up ? s * 1.4 : -s * 1.4)); ctx.lineTo(x + s, y + (up ? s * 1.4 : -s * 1.4)); ctx.closePath(); ctx.fill(); };

  /* ---------- 1. thanh cân ---------- */
  (() => {
    const PRE = {
      dice: { x: [1, 2, 3, 4, 5, 6], p: [1, 1, 1, 1, 1, 1].map(v => v / 6) },
      skew: { x: [1, 2, 3, 4, 6, 9], p: [0.3, 0.25, 0.18, 0.12, 0.1, 0.05] },
      two: { x: [1.5, 2, 2.5, 7.5, 8, 8.5], p: [0.15, 0.2, 0.15, 0.15, 0.2, 0.15] },
    };
    let W = { x: [], p: [] }, c = 3, ang = 0, geo = null;
    const load = k => { W = { x: [...PRE[k].x], p: [...PRE[k].p] }; };
    load("dice");
    const mu = () => W.x.reduce((s, x, i) => s + x * W.p[i], 0);
    const cIn = $("w1-c"), cOut = $("w1-c-out");
    const setC = v => { c = v; cIn.value = v; cOut.textContent = vn(v, 2); };
    cIn.addEventListener("input", () => setC(+cIn.value)); setC(3);
    $("w1-snap").addEventListener("click", () => setC(mu()));
    btnGroup("#w-bal [data-bal]", "bal", load);
    const cv = $("bal-cv");
    draggable(cv, p => { if (!geo) return -1; let b = -1, bd = 1e9; W.x.forEach((x, i) => { const d = Math.hypot(p[0] - geo.X(x), p[1] - (geo.by - geo.r(i))); if (d < Math.max(20, geo.r(i) + 6) && d < bd) { bd = d; b = i; } }); return b; },
      (i, p) => { W.x[i] = clamp(Math.round(geo.Xi(p[0]) * 20) / 20, 0, 10); });
    canvas("bal-cv", [270, 300], {
      draw(ctx, w, h, dt) {
        const L = 26, R = w - 26, X = v => L + v / 10 * (R - L), Xi = px => (px - L) / (R - L) * 10;
        const by = h * 0.52, Rm = Math.min(34, (R - L) / 13), r = i => 4 + Math.sqrt(W.p[i]) * Rm * 1.6;
        geo = { X, Xi, by, r };
        const m = mu(), T = W.x.reduce((s, x, i) => s + W.p[i] * (x - c), 0);
        const target = clamp(T * 0.12, -0.22, 0.22); ang += (target - ang) * Math.min(1, dt * 7 || 1);
        // mặt đất và trục số
        const gy = h - 46; line(ctx, L - 10, gy, R + 10, gy, COL.axis, 1.5);
        for (let k = 0; k <= 10; k++) { line(ctx, X(k), gy, X(k), gy + 5, COL.axis); label(ctx, String(k), X(k), gy + 18, { size: 11, align: "center" }); }
        // giá đỡ ở điểm tựa
        const px = X(c); ctx.fillStyle = rgba(COL.c4, 0.25); ctx.strokeStyle = COL.c4; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(px, by + 4); ctx.lineTo(px - 16, gy); ctx.lineTo(px + 16, gy); ctx.closePath(); ctx.fill(); ctx.stroke();
        // thanh và quả nặng (xoay quanh điểm tựa)
        ctx.save(); ctx.translate(px, by); ctx.rotate(ang); ctx.translate(-px, -by);
        ctx.fillStyle = COL.ink; ctx.fillRect(X(0) - 6, by - 2, X(10) - X(0) + 12, 5);
        W.x.forEach((x, i) => { const rr = r(i); dot(ctx, X(x), by - 2 - rr, rr, rgba(COL.c1, 0.55), COL.c1); });
        ctx.restore();
        // vị trí kỳ vọng trên trục
        tri(ctx, X(m), gy + 1, 6, COL.c2);
        label(ctx, "E[X] = " + vn(m, 2), clamp(X(m), L + 34, R - 34), gy + 36, { size: 12, align: "center", color: COL.c2, weight: 700 });
        const bal = Math.abs(T) < 0.005;
        label(ctx, bal ? "Thăng bằng: điểm tựa ở đúng kỳ vọng" : (T > 0 ? "Nghiêng phải: điểm tựa nằm bên trái kỳ vọng" : "Nghiêng trái: điểm tựa nằm bên phải kỳ vọng"),
          w / 2, 18, { size: w < 520 ? 11.5 : 13, align: "center", weight: 600, color: bal ? COL.c3 : COL.ink });
        setHTML($("w1-stat"), `E[X] = ${vn(m, 2)} · điểm tựa ${vn(c, 2)} · tổng mômen ${vn(T, 2)}`);
      },
    });
  })();

  /* ---------- 2. thu nhập và ngoại lai ---------- */
  (() => {
    const BASE = [7, 8, 9, 10, 11, 12, 13, 15, 18];
    let D = [...BASE], geo = null;
    $("w2-rich").addEventListener("click", () => { if (D.length < 16) D.push(500); });
    $("w2-reset").addEventListener("click", () => { D = [...BASE]; });
    const cv = $("inc-cv");
    draggable(cv, p => { if (!geo) return -1; let b = -1, bd = 18; D.forEach((v, i) => { const d = Math.hypot(p[0] - geo.X(v), p[1] - geo.Y(i)); if (d < bd) { bd = d; b = i; } }); return b; },
      (i, p) => { D[i] = clamp(Math.round(geo.Xi(p[0])), 0, 500); });
    canvas("inc-cv", [240, 250], {
      draw(ctx, w, h) {
        // trục gãy: 0–30 chiếm 66% bề ngang, 30–500 nén vào phần còn lại
        const L = 18, R = w - 18, br = L + 0.66 * (R - L);
        const X = v => v <= 30 ? L + v / 30 * (br - L) : br + (v - 30) / 470 * (R - br);
        const Xi = px => px <= br ? (px - L) / (br - L) * 30 : 30 + (px - br) / (R - br) * 470;
        const nr = w < 520 ? 6 : 4, ay = h - 40, Y = i => ay - 20 - (i % nr) * (w < 520 ? 13 : 17), rd = w < 520 ? 5.5 : 7;
        geo = { X, Xi, Y };
        line(ctx, L, ay, br - 5, ay, COL.axis, 1.5); line(ctx, br + 5, ay, R, ay, COL.axis, 1.5);
        line(ctx, br - 8, ay + 6, br - 2, ay - 6, COL.axis, 1.5); line(ctx, br + 2, ay + 6, br + 8, ay - 6, COL.axis, 1.5);
        const ticks = w < 520 ? [0, 10, 20, 100, 300, 500] : [0, 5, 10, 15, 20, 25, 100, 200, 300, 400, 500];
        ticks.forEach(t => { line(ctx, X(t), ay, X(t), ay + 5, COL.axis); label(ctx, String(t), X(t), ay + 18, { size: 10.5, align: "center" }); });
        label(ctx, "triệu đồng/tháng", R, ay + 33, { size: 10.5, align: "right" });
        const mu = mean(D), md = median(D), top = 34;
        line(ctx, X(md), top, X(md), ay, COL.c1, 2.5);
        line(ctx, X(mu), top, X(mu), ay, COL.c2, 2.5, [6, 4]);
        D.forEach((v, i) => dot(ctx, X(v), Y(i), rd, rgba(COL.ink, 0.15), COL.ink));
        const lm = "trung bình " + vn(mu, 1), ld = "trung vị " + vn(md, 1);
        label(ctx, lm, clamp(X(mu), L + 50, R - 50), 16, { size: 12, align: "center", color: COL.c2, weight: 700 });
        label(ctx, ld, clamp(X(md), L + 40, R - 40), 31, { size: 12, align: "center", color: COL.c1, weight: 700 });
        const below = D.filter(v => v < mu).length;
        setHTML($("w2-stat"), `${D.length} người · ${below}/${D.length} người dưới mức trung bình`);
      },
    });
  })();

  /* ---------- 3. hai hàm sai số ---------- */
  (() => {
    const BASE = [1, 1.5, 2, 2.5, 3, 4, 8.5];
    let D = [...BASE], c = 2, geo = null;
    bindRange("w3-c", v => vn(v, 2), v => { c = v; });
    $("w3-odd").addEventListener("click", () => { if (D.length === BASE.length) D.push(9.5); else D = D.slice(0, BASE.length); });
    const cv = $("loss-cv");
    draggable(cv, p => { if (!geo) return -1; let b = -1, bd = 18; D.forEach((v, i) => { const d = Math.hypot(p[0] - geo.X(v), p[1] - geo.dy); if (d < bd) { bd = d; b = i; } }); return b; },
      (i, p) => { D[i] = clamp(Math.round(geo.Xi(p[0]) * 20) / 20, 0, 10); });
    const sq = cc => mean(D.map(x => (x - cc) ** 2)), ab = cc => mean(D.map(x => Math.abs(x - cc)));
    canvas("loss-cv", [320, 340], {
      draw(ctx, w, h) {
        const L = 40, R = w - 14, X = v => L + v / 10 * (R - L), Xi = px => (px - L) / (R - L) * 10;
        const dy = 30; geo = { X, Xi, dy };
        const mu = mean(D), md = median(D);
        // hàng dữ liệu
        line(ctx, L, dy, R, dy, COL.axis, 1);
        D.forEach(v => dot(ctx, X(v), dy, w < 520 ? 5 : 6.5, rgba(COL.ink, 0.15), COL.ink));
        // hai đồ thị
        const panels = [
          { f: sq, col: COL.c2, name: "E(X − c)²", at: mu, atName: "trung bình" },
          { f: ab, col: COL.c1, name: "E|X − c|", at: md, atName: "trung vị" },
        ];
        const pTop = dy + 22, gap = 26, ph = (h - pTop - 24 - gap) / 2;
        panels.forEach((P, k) => {
          const t = pTop + k * (ph + gap), b = t + ph;
          let mx = 0, mn = 1e9; for (let i = 0; i <= 100; i++) { const v = P.f(i / 10); mx = Math.max(mx, v); mn = Math.min(mn, v); }
          const lo0 = Math.max(0, mn - 0.25 * (mx - mn)), Y = v => b - 4 - (v - lo0) / (mx - lo0) * (ph - 24);
          ctx.fillStyle = COL.grid; ctx.fillRect(L, t, R - L, ph);
          line(ctx, L, b, R, b, COL.axis);
          ctx.strokeStyle = P.col; ctx.lineWidth = 2.2; ctx.beginPath();
          for (let i = 0; i <= 200; i++) { const cc = i / 20; i ? ctx.lineTo(X(cc), Y(P.f(cc))) : ctx.moveTo(X(cc), Y(P.f(cc))); } ctx.stroke();
          // cực tiểu
          line(ctx, X(P.at), t, X(P.at), b, P.col, 1.2, [4, 4]);
          dot(ctx, X(P.at), Y(P.f(P.at)), 4.5, P.col);
          label(ctx, P.name + ", nhỏ nhất tại " + P.atName, L + 6, t + 14, { size: w < 520 ? 11 : 12, color: P.col, weight: 700 });
          // giá trị tại c
          dot(ctx, X(c), Y(P.f(c)), 5.5, COL.c4);
          label(ctx, vn(P.f(c), 2), clamp(X(c) + 8, L, R - 36), Y(P.f(c)) - 8, { size: 11, color: COL.c4, weight: 700 });
        });
        line(ctx, X(c), dy - 12, X(c), h - 22, COL.c4, 1.5);
        label(ctx, "c", X(c) + 5, dy - 6, { size: 12, color: COL.c4, weight: 700, italic: true });
        tri(ctx, X(mu), dy + 9, 5, COL.c2); tri(ctx, X(md), dy - 9, 5, COL.c1, false);
        for (let k = 0; k <= 10; k += 2) label(ctx, String(k), X(k), h - 8, { size: 10.5, align: "center" });
        const even = D.length % 2 === 0;
        setHTML($("w3-stat"), `trung bình ${vn(mu, 2)} · trung vị ${even ? "bất kỳ điểm nào giữa " + vn(sorted(D)[D.length / 2 - 1], 2) + " và " + vn(sorted(D)[D.length / 2], 2) : vn(md, 2)}`);
      },
    });
  })();

  /* ---------- 4. tần suất và biểu đồ hộp ---------- */
  (() => {
    const N = 300;
    const t3 = () => { const z = randn(), c = randn() ** 2 + randn() ** 2 + randn() ** 2; return z / Math.sqrt(c / 3); };
    const DIST = {
      norm: { s: () => 5 + 1.3 * randn(), lo: 0, hi: 10 },
      lognorm: { s: () => 2 * Math.exp(0.6 * randn()), lo: 0, hi: 14 },
      bimod: { s: () => (rnd() < 0.5 ? 3 : 7) + 0.7 * randn(), lo: 0, hi: 10 },
      heavy: { s: () => 5 + 0.8 * t3(), lo: 0, hi: 10 },
    };
    let kind = "norm", S = [];
    const gen = () => { S = sorted(Array.from({ length: N }, DIST[kind].s)); };
    gen();
    btnGroup("#w-box [data-box]", "box", v => { kind = v; gen(); });
    $("w4-re").addEventListener("click", gen);
    canvas("box-cv", [320, 340], {
      draw(ctx, w, h) {
        const { lo, hi } = DIST[kind], L = 14, R = w - 14, X = v => L + (clamp(v, lo, hi) - lo) / (hi - lo) * (R - L);
        const B = w < 520 ? 30 : 40, cnt = new Array(B).fill(0); let outside = 0;
        S.forEach(v => { if (v < lo || v > hi) outside++; cnt[clamp(Math.floor((v - lo) / (hi - lo) * B), 0, B - 1)]++; });
        const mx = Math.max(...cnt), hb = h * 0.5, base = 14 + hb, bw = (R - L) / B;
        cnt.forEach((k, i) => { const hh = k / mx * hb; ctx.fillStyle = rgba(COL.c5, 0.45); ctx.fillRect(L + i * bw + 0.5, base - hh, bw - 1, hh); });
        line(ctx, L, base, R, base, COL.axis);
        const mu = mean(S), md = qtl(S, 0.5), q1 = qtl(S, 0.25), q3 = qtl(S, 0.75), iqr = q3 - q1;
        const f1 = q1 - 1.5 * iqr, f3 = q3 + 1.5 * iqr;
        const wl = S.find(v => v >= f1), wr = [...S].reverse().find(v => v <= f3);
        line(ctx, X(mu), 10, X(mu), base, COL.c2, 2.2, [5, 4]);
        line(ctx, X(md), 10, X(md), base, COL.c1, 2.2);
        // biểu đồ hộp
        const cy = base + (h - base - 26) / 2 + 2, bh = Math.min(34, (h - base - 26) * 0.6);
        line(ctx, X(wl), cy, X(q1), cy, COL.ink, 1.5); line(ctx, X(q3), cy, X(wr), cy, COL.ink, 1.5);
        line(ctx, X(wl), cy - bh / 4, X(wl), cy + bh / 4, COL.ink, 1.5); line(ctx, X(wr), cy - bh / 4, X(wr), cy + bh / 4, COL.ink, 1.5);
        ctx.fillStyle = rgba(COL.c1, 0.15); ctx.fillRect(X(q1), cy - bh / 2, X(q3) - X(q1), bh);
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.5; ctx.strokeRect(X(q1), cy - bh / 2, X(q3) - X(q1), bh);
        line(ctx, X(md), cy - bh / 2, X(md), cy + bh / 2, COL.c1, 3);
        const outs = S.filter(v => v < f1 || v > f3);
        outs.forEach(v => { ctx.strokeStyle = COL.red; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(X(v), cy, 3.5, 0, TAU); ctx.stroke(); });
        const step = hi > 10 ? 2 : 1;
        for (let k = lo; k <= hi; k += step) label(ctx, String(k), X(k), h - 6, { size: 10.5, align: "center" });
        if (outside) label(ctx, `${outside} điểm ngoài khung, vẽ ở mép`, R, base + 14, { size: 10.5, align: "right", color: COL.red });
        const n = S.length, sd = Math.sqrt(S.reduce((s, v) => s + (v - mu) ** 2, 0) / n);
        const g1 = S.reduce((s, v) => s + ((v - mu) / sd) ** 3, 0) / n, k4 = S.reduce((s, v) => s + ((v - mu) / sd) ** 4, 0) / n;
        setHTML($("w4-stat"), `trung bình ${vn(mu, 2)} · trung vị ${vn(md, 2)} · IQR ${vn(iqr, 2)} · ${outs.length} ngoại lai · độ lệch ${vn(g1, 2)} · κ ${vn(k4, 1)}`);
      },
    });
  })();

  /* ---------- 5. kurtosis nằm ở đâu ---------- */
  (() => {
    const phi = z => Math.exp(-z * z / 2) / Math.sqrt(TAU);
    const s3 = Math.sqrt(3), s6 = Math.sqrt(6), bL = 1 / Math.SQRT2;
    const mixSD = Math.sqrt(0.95 / 3 + 0.05 * 36);
    const D = {
      unif: { f: z => Math.abs(z) <= s3 ? 1 / (2 * s3) : 0, Lb: 2.5 },
      tri: { f: z => Math.abs(z) < s6 ? (s6 - Math.abs(z)) / 6 : 0, Lb: 3 },
      norm: { f: phi, Lb: 5 },
      lap: { f: z => Math.exp(-Math.abs(z) / bL) / (2 * bL), Lb: 10 },
      // 95% đều trên [−1, 1] trộn 5% chuẩn N(0, 6²), rồi chuẩn hoá
      mix: { f: z => { const x = z * mixSD; return mixSD * (0.95 * (Math.abs(x) <= 1 ? 0.5 : 0) + 0.05 * phi(x / 6) / 6); }, Lb: 14 },
    };
    const simpson = (f, a, b, n = 4000) => { const hh = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * hh); return s * hh / 3; };
    for (const k in D) { const f = D[k].f; D[k].k = simpson(z => z ** 4 * f(z), -60, 60, 24000); D[k].in = simpson(z => z ** 4 * f(z), -1, 1, 2000); D[k].f0 = f(0); }
    let kind = "norm";
    btnGroup("#w-kurt [data-ku]", "ku", v => { kind = v; });
    canvas("kurt-cv", [380, 400], {
      draw(ctx, w, h) {
        const d = D[kind], L = 14, R = w - 14;
        // trên: mật độ, z ∈ [−4, 4]
        const t1 = 22, b1 = h * 0.42, X1 = z => L + (z + 4) / 8 * (R - L), fmax = 0.75, Y1 = v => b1 - Math.min(v, fmax) / fmax * (b1 - t1);
        ctx.fillStyle = rgba(COL.c1, 0.08); ctx.fillRect(X1(-1), t1, X1(1) - X1(-1), b1 - t1);
        line(ctx, L, b1, R, b1, COL.axis);
        const curve = (f, X, Y, a, b, col, lw, fill) => { ctx.beginPath(); for (let i = 0; i <= 400; i++) { const z = a + (b - a) * i / 400; i ? ctx.lineTo(X(z), Y(f(z))) : ctx.moveTo(X(z), Y(f(z))); }
          if (fill) { ctx.lineTo(X(b), Y(0)); ctx.lineTo(X(a), Y(0)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); } else { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); } };
        curve(phi, X1, Y1, -4, 4, rgba(COL.muted, 0.6), 1.5);
        curve(d.f, X1, Y1, -4, 4, COL.ink, 2.2);
        [-3, -2, -1, 0, 1, 2, 3].forEach(z => label(ctx, String(z).replace("-", "−"), X1(z), b1 + 14, { size: 10.5, align: "center" }));
        label(ctx, "mật độ f(z)", L + 2, t1 - 6, { size: 11.5, weight: 700, color: COL.ink });
        label(ctx, "đường mờ: chuẩn", R, t1 - 6, { size: 11, align: "right" });
        // dưới: z⁴ f(z), z ∈ [−Lb, Lb]
        const Lb = d.Lb, t2 = b1 + 44, b2 = h - 22, X2 = z => L + (z + Lb) / (2 * Lb) * (R - L);
        const g = z => z ** 4 * d.f(z); let gm = 0; for (let i = 0; i <= 800; i++) gm = Math.max(gm, g(-Lb + 2 * Lb * i / 800));
        const Y2 = v => b2 - v / gm * (b2 - t2 - 6);
        curve(g, X2, Y2, -Lb, -1, null, 0, rgba(COL.c2, 0.4)); curve(g, X2, Y2, 1, Lb, null, 0, rgba(COL.c2, 0.4));
        curve(g, X2, Y2, -1, 1, null, 0, rgba(COL.c1, 0.55));
        curve(g, X2, Y2, -Lb, Lb, COL.ink, 1.8);
        line(ctx, L, b2, R, b2, COL.axis);
        line(ctx, X2(-1), t2, X2(-1), b2, COL.c1, 1, [3, 3]); line(ctx, X2(1), t2, X2(1), b2, COL.c1, 1, [3, 3]);
        const tk = Lb <= 3 ? 1 : Lb <= 5 ? 1 : Lb <= 10 ? 2 : 4;
        for (let z = -Math.floor(Lb / tk) * tk; z <= Lb; z += tk) label(ctx, String(z).replace("-", "−"), X2(z), b2 + 14, { size: 10.5, align: "center" });
        label(ctx, "z⁴ f(z): diện tích = κ", L + 2, t2 - 6, { size: 11.5, weight: 700, color: COL.ink });
        const share = 1 - d.in / d.k;
        setHTML($("w5-stat"), `κ = ${vn(d.k, d.k > 10 ? 1 : 2)} · f(0) = ${vn(d.f0, 2)} · <span style="color:${COL.c1}">|z| ≤ 1 góp ${vn(d.in, 2)}</span> · <span style="color:${COL.c2}">đuôi góp ${vn(d.k - d.in, 2)} (${vn(100 * share, share > 0.99 ? 1 : 0)}%)</span>`);
      },
    });
  })();

  /* ---------- 6. trung bình chạy và trung vị chạy ---------- */
  (() => {
    const NMAX = 100000, YM = 3;
    // hai đống để giữ trung vị chạy
    class Heap { constructor(cmp) { this.a = []; this.cmp = cmp; } get size() { return this.a.length; } top() { return this.a[0]; }
      push(v) { const a = this.a; a.push(v); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (this.cmp(a[i], a[p])) { [a[i], a[p]] = [a[p], a[i]]; i = p; } else break; } }
      pop() { const a = this.a, t = a[0], l = a.pop(); if (a.length) { a[0] = l; let i = 0; for (;;) { const x = 2 * i + 1, y = x + 1; let m = i; if (x < a.length && this.cmp(a[x], a[m])) m = x; if (y < a.length && this.cmp(a[y], a[m])) m = y; if (m === i) break; [a[i], a[m]] = [a[m], a[i]]; i = m; } } return t; } }
    let kind = "cauchy", n, sum, lo, hi, pts, nextRec, acc;
    const draw1 = () => kind === "cauchy" ? Math.tan(Math.PI * (rnd() - 0.5)) : randn();
    const reset = () => { n = 0; sum = 0; lo = new Heap((a, b) => a > b); hi = new Heap((a, b) => a < b); pts = []; nextRec = 1; acc = 0; };
    const med = () => lo.size > hi.size ? lo.top() : (lo.top() + hi.top()) / 2;
    function add(v) {
      n++; sum += v;
      if (!lo.size || v <= lo.top()) lo.push(v); else hi.push(v);
      if (lo.size > hi.size + 1) hi.push(lo.pop()); else if (hi.size > lo.size) lo.push(hi.pop());
      if (n >= nextRec) { pts.push([n, sum / n, med()]); nextRec = Math.max(n + 1, Math.floor(n * 1.015)); }
    }
    reset();
    btnGroup("#w-cauchy [data-ca]", "ca", v => { kind = v; reset(); });
    $("w6-re").addEventListener("click", reset);
    canvas("cauchy-cv", [330, 360], {
      step(dt) {
        if (n >= NMAX) return;
        // log n tăng đều: khoảng 5 giây cho mỗi bậc 10
        acc += Math.max(1, n) * (Math.pow(10, dt / 5) - 1);
        let k = Math.floor(acc); acc -= k; if (n < 30) k = Math.max(k, dt > 0 ? 1 : 0);
        while (k-- > 0 && n < NMAX) add(draw1());
      },
      draw(ctx, w, h) {
        const L = 34, R = w - 12, T = 26, B = h - 30, LX = 5;
        const X = m => L + Math.log10(m) / LX * (R - L), Y = v => (T + B) / 2 - clamp(v, -YM, YM) / YM * (B - T) / 2;
        ctx.fillStyle = COL.grid; ctx.fillRect(L, T, R - L, B - T);
        for (let v = -YM; v <= YM; v++) { line(ctx, L, Y(v), R, Y(v), v ? COL.faint : COL.axis, v ? 1 : 1.5); label(ctx, String(v).replace("-", "−"), L - 6, Y(v) + 4, { size: 10.5, align: "right" }); }
        for (let e = 0; e <= LX; e++) label(ctx, e < 3 ? String(10 ** e) : w < 520 ? "10" + "⁰¹²³⁴⁵"[e] : th(10 ** e), X(10 ** e), B + 15, { size: 10.5, align: e === LX ? "right" : e ? "center" : "left" });
        label(ctx, "n (thang log) · trục dọc cắt ở ±3", R, B + 28, { size: 10.5, align: "right" });
        const path = (idx, col, lw, dash) => { ctx.strokeStyle = col; ctx.lineWidth = lw; if (dash) ctx.setLineDash(dash); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[idx])) : ctx.moveTo(X(p[0]), Y(p[idx]))); ctx.stroke(); ctx.setLineDash([]); };
        ctx.save(); ctx.beginPath(); ctx.rect(L, T - 2, R - L, B - T + 4); ctx.clip();
        path(1, COL.c2, 2); path(2, COL.c1, 2.2);
        ctx.restore();
        label(ctx, "trung bình", L + 4, T - 8, { size: 12, weight: 700, color: COL.c2 });
        label(ctx, "trung vị", L + 80, T - 8, { size: 12, weight: 700, color: COL.c1 });
        label(ctx, kind === "cauchy" ? "Cauchy" : "Chuẩn", R, T - 8, { size: 12, weight: 700, align: "right", color: COL.ink });
        if (n) setHTML($("w6-stat"), `n = ${th(n)} · trung bình ${vn(sum / n, 3)} · trung vị ${vn(med(), 3)}`);
      },
    });
  })();

  /* ---------- 7. bộ tứ Anscombe ---------- */
  (() => {
    const X3 = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5], X4 = [8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8];
    const Ys = [[8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68],
      [9.14, 8.14, 8.74, 8.77, 9.26, 8.10, 6.13, 3.10, 9.13, 7.26, 4.74],
      [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73],
      [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.50, 5.56, 7.91, 6.89]];
    const orig = k => ({ x: [...(k === 3 ? X4 : X3)], y: [...Ys[k]] });
    const SETS = [0, 1, 2, 3].map(orig), NAMES = ["I", "II", "III", "IV"];
    let sel = -1, rects = [];
    btnGroup("#w-ans [data-an]", "an", v => { sel = +v; if (sel >= 0) SETS[sel] = orig(sel); });
    function fit(S) {
      const n = S.x.length, mx = mean(S.x), my = mean(S.y);
      let sxx = 0, syy = 0, sxy = 0; for (let i = 0; i < n; i++) { const a = S.x[i] - mx, b = S.y[i] - my; sxx += a * a; syy += b * b; sxy += a * b; }
      const b = sxy / sxx; return { mx, my, vx: sxx / (n - 1), vy: syy / (n - 1), r: sxy / Math.sqrt(sxx * syy), b, a: my - b * mx };
    }
    const XR = [2, 20], YR = [2, 14];
    const cv = $("ans-cv");
    draggable(cv, p => { if (sel < 0 || !rects[0]) return -1; const G = rects[0], S = SETS[sel]; let b = -1, bd = 18;
      S.x.forEach((x, i) => { const d = Math.hypot(p[0] - G.X(x), p[1] - G.Y(S.y[i])); if (d < bd) { bd = d; b = i; } }); return b; },
      (i, p) => { const G = rects[0]; SETS[sel].x[i] = clamp(Math.round(G.Xi(p[0]) * 10) / 10, XR[0], XR[1]); SETS[sel].y[i] = clamp(Math.round(G.Yi(p[1]) * 100) / 100, YR[0], YR[1]); });
    function panel(ctx, k, x0, y0, pw, ph, big) {
      const S = SETS[k], F = fit(S), pl = big ? 30 : 22, pb = big ? 22 : 16;
      const X = v => x0 + pl + (v - XR[0]) / (XR[1] - XR[0]) * (pw - pl - 6), Y = v => y0 + ph - pb - (v - YR[0]) / (YR[1] - YR[0]) * (ph - pb - 6);
      const Xi = px => XR[0] + (px - x0 - pl) / (pw - pl - 6) * (XR[1] - XR[0]), Yi = py => YR[0] + (y0 + ph - pb - py) / (ph - pb - 6) * (YR[1] - YR[0]);
      ctx.fillStyle = COL.grid; ctx.fillRect(X(XR[0]), Y(YR[1]), X(XR[1]) - X(XR[0]), Y(YR[0]) - Y(YR[1]));
      const fs = 10.5;
      [4, 8, 12, 16, 20].forEach(v => { if (!big && v % 8) return; label(ctx, String(v), X(v), Y(YR[0]) + 12, { size: fs, align: "center" }); });
      [4, 8, 12].forEach(v => label(ctx, String(v), X(XR[0]) - 4, Y(v) + 4, { size: fs, align: "right" }));
      ctx.save(); ctx.beginPath(); ctx.rect(X(XR[0]), Y(YR[1]), X(XR[1]) - X(XR[0]), Y(YR[0]) - Y(YR[1])); ctx.clip();
      line(ctx, X(XR[0]), Y(F.a + F.b * XR[0]), X(XR[1]), Y(F.a + F.b * XR[1]), COL.c2, 1.8);
      ctx.restore();
      S.x.forEach((x, i) => dot(ctx, X(x), Y(S.y[i]), big ? 5.5 : 3.8, rgba(COL.c1, 0.7), COL.c1));
      label(ctx, NAMES[k], X(XR[0]) + 6, Y(YR[1]) + 15, { size: big ? 15 : 13, weight: 700, color: COL.ink });
      if (!big) label(ctx, "r = " + vn(F.r, 3), X(XR[1]) - 4, Y(YR[0]) - 6, { size: 10.5, align: "right", color: COL.c2 });
      return { X, Y, Xi, Yi, F };
    }
    canvas("ans-cv", [360, 420], {
      draw(ctx, w, h) {
        rects = [];
        if (sel < 0) {
          const pw = w / 2, ph = h / 2;
          for (let k = 0; k < 4; k++) panel(ctx, k, (k % 2) * pw, Math.floor(k / 2) * ph, pw - 4, ph - 4, false);
          setHTML($("w7-stat"), `cả bốn bộ: x̄ = 9 · s²ₓ = 11 · ȳ ≈ 7,50 · r ≈ 0,816 · y ≈ 3,00 + 0,500x`);
        } else {
          const G = panel(ctx, sel, 0, 0, w, h, true); rects.push(G); const F = G.F;
          setHTML($("w7-stat"), `bộ ${NAMES[sel]}: x̄ = ${vn(F.mx, 2)} · s²ₓ = ${vn(F.vx, 2)} · ȳ = ${vn(F.my, 2)} · s²ᵧ = ${vn(F.vy, 2)} · r = ${vn(F.r, 3)} · y = ${vn(F.a, 2)} ${F.b < 0 ? "−" : "+"} ${vn(Math.abs(F.b), 3)}x`);
        }
      },
    });
  })();
});
