/* ==========================================================
   Độ phức tạp của thuật toán — các mô phỏng
   1. cuộc đua của bảy hàm tăng trưởng    2. đoán số (tìm kiếm nhị phân)
   3. ba thuật toán sắp xếp chạy song song  4. cây quyết định cho 3 phần tử
   5. mảng động: nhân đôi và cộng thêm       6. người bán hàng: thử hết hành trình
   7. cây lời gọi Fibonacci, có và không ghi nhớ
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\bigO": "O",
    "\\bigOm": "\\Omega",
    "\\bigTh": "\\Theta",
  });
  MML.init();

  const { COL, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 2) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const th = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const rnd = Math.random, rint = n => Math.floor(rnd() * n);
  const SUP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };
  const sup = k => String(k).split("").map(c => SUP[c]).join("");
  // số theo log10: hiện thường nếu nhỏ, dạng a·10ᵏ nếu lớn
  function bigL(l10) {
    if (l10 < 6) { const v = 10 ** l10; return v < 10 ? vn(v, v < 1e-9 ? 0 : 1).replace(/,0$/, "") : th(Math.round(v)); }
    const k = Math.floor(l10 + 1e-9), m = 10 ** (l10 - k);
    return (m >= 9.95 ? "1·10" + sup(k + 1) : vn(m, 1) + "·10" + sup(k));
  }
  // thời gian khi máy làm 10⁹ bước mỗi giây (đầu vào: log10 số bước)
  function timeL(l10) {
    const ls = l10 - 9, s = 10 ** ls;
    if (ls < -6) return vn(s * 1e9, s * 1e9 < 10 ? 1 : 0) + " ns";
    if (ls < -3) return vn(s * 1e6, s * 1e6 < 10 ? 1 : 0) + " µs";
    if (ls < 0) return vn(s * 1e3, s * 1e3 < 10 ? 1 : 0) + " ms";
    if (s < 60) return vn(s, s < 10 ? 1 : 0) + " giây";
    if (s < 3600) return vn(s / 60, s / 60 < 10 ? 1 : 0) + " phút";
    if (s < 86400) return vn(s / 3600, s / 3600 < 10 ? 1 : 0) + " giờ";
    if (s < 3.156e7) return vn(s / 86400, s / 86400 < 10 ? 1 : 0) + " ngày";
    const ly = ls - Math.log10(3.156e7);
    if (ly < 4) { const y = 10 ** ly; return vn(y, y < 10 ? 1 : 0) + " năm"; }
    return bigL(ly) + " năm";
  }
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.draw(C.ctx, C.w, C.h, 0); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h, dt); } });
    addEventListener("resize", () => { fit(); C.resize(); });
    fit(); C.resize(); return C;
  }
  const pos = (cv, e) => { const R = cv.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; };
  const lfact = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log10(i); return s; };

  /* ---------- 1. cuộc đua của bảy hàm ---------- */
  (() => {
    let n = 20, scale = "log";
    const F = [
      { name: "1", short: "1", c: () => COL.muted, l: n => 0 },
      { name: "log₂ n", short: "log n", c: () => COL.c5, l: n => Math.log10(Math.max(1e-9, Math.log2(n))) },
      { name: "n", short: "n", c: () => COL.c1, l: n => Math.log10(n) },
      { name: "n log₂ n", short: "n log n", c: () => COL.c3, l: n => Math.log10(Math.max(1e-9, n * Math.log2(n))) },
      { name: "n²", short: "n²", c: () => COL.gold, l: n => 2 * Math.log10(n) },
      { name: "2ⁿ", short: "2ⁿ", c: () => COL.c2, l: n => n * Math.log10(2) },
      { name: "n!", short: "n!", c: () => COL.red, l: n => lfact(n) },
    ];
    // n! cho n thực: nội suy tuyến tính log giữa các số nguyên (chỉ để vẽ)
    const lf = (f, x) => { if (f.name !== "n!") return f.l(x); const a = Math.floor(x), t = x - a; return (1 - t) * lfact(a) + t * lfact(a + 1); };
    bindRange("w1-n", v => v, v => n = v);
    btnGroup('[data-gs]', "gs", v => scale = v);
    const YMAX = 40;
    canvas("growth-cv", [560, 420], {
      draw(ctx, w, h) {
        const narrow = w < 560;
        const pw = narrow ? w : w * 0.6, ph = narrow ? h - 220 : h;
        const L = 46, R = 10, T = 14, B = 30, x0 = L, x1 = pw - R, y0 = ph - B, y1 = T;
        const xmax = scale === "log" ? 100 : Math.max(2, n);
        const X = v => x0 + (v - 1) / (xmax - 1) * (x1 - x0);
        let Y, yTop;
        if (scale === "log") { Y = l => y0 - clamp(l, -0.5, YMAX + 1) / YMAX * (y0 - y1); }
        else { yTop = 1.15 * n * n; Y = l => y0 - clamp(10 ** l / yTop, -0.02, 1.05) * (y0 - y1); }
        // lưới
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1;
        if (scale === "log") {
          for (let k = 0; k <= YMAX; k += 5) { const y = Y(k); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); label(ctx, "10" + sup(k), x0 - 5, y + 4, { size: 10.5, align: "right" }); }
          const marks = [[9, narrow ? "1 giây" : "1 giây"], [9 + Math.log10(3.156e7), "1 năm"], [9 + Math.log10(3.156e7 * 1.38e10), narrow ? "tuổi vũ trụ" : "tuổi vũ trụ (1,4·10¹⁰ năm)"]];
          ctx.setLineDash([4, 4]); ctx.strokeStyle = COL.axis;
          marks.forEach(([l, t]) => { const y = Y(l); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); label(ctx, t, x1 - 2, y - 4, { size: 10.5, align: "right" }); });
          ctx.setLineDash([]);
        } else {
          for (let k = 0; k <= 4; k++) { const v = yTop / 1.15 * k / 4, y = y0 - v / yTop * (y0 - y1); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); label(ctx, th(Math.round(v)), x0 - 5, y + 4, { size: 10.5, align: "right" }); }
        }
        ctx.strokeStyle = COL.axis; ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
        const xt = scale === "log" ? [1, 20, 40, 60, 80, 100] : FX.autoTicks(1, xmax, 5).filter(v => v >= 1);
        xt.forEach(v => label(ctx, String(v), X(v), y0 + 14, { size: 10.5, align: "center" }));
        label(ctx, "n", x1, y0 + 26, { size: 11, align: "right", italic: true });
        // con trỏ n
        if (scale === "log") { ctx.strokeStyle = rgba(COL.c1, 0.5); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(n), y1); ctx.lineTo(X(n), y0); ctx.stroke(); }
        // các đường
        ctx.save(); ctx.beginPath(); ctx.rect(x0, y1 - 2, x1 - x0 + 2, y0 - y1 + 4); ctx.clip();
        F.forEach(f => {
          ctx.strokeStyle = f.c(); ctx.lineWidth = 2.2; ctx.beginPath();
          const N = 300; for (let i = 0; i <= N; i++) { const x = 1 + (xmax - 1) * i / N, y = Y(lf(f, x)); i ? ctx.lineTo(X(x), y) : ctx.moveTo(X(x), y); }
          ctx.stroke();
          const yv = Y(f.l(n)); ctx.fillStyle = f.c(); ctx.beginPath(); ctx.arc(X(n), yv, 3.5, 0, TAU); ctx.fill();
        });
        ctx.restore();
        // nhãn đường ở mép phải (chỉ khi còn trong khung)
        let lastY = Infinity;
        F.slice(1).map(f => ({ f, y: Y(lf(f, xmax)) })).sort((p, q) => q.y - p.y).forEach(({ f, y }) => {
          if (y > y1 + 10 && y < y0 - 2 && lastY - y >= 13) { label(ctx, f.short, x1 - 3, y - 4, { size: 11, color: f.c(), weight: 700, align: "right" }); lastY = y; } });
        // bảng giá trị
        const tx = narrow ? 8 : pw + 14, ty = narrow ? ph + 20 : 30, tw = narrow ? w - 16 : w - pw - 20, rh = narrow ? 26 : 44;
        label(ctx, `tại n = ${n}`, tx, ty, { size: 13, weight: 700, color: COL.ink });
        label(ctx, "số bước", tx + tw * (narrow ? 0.30 : 0.30), ty, { size: 11 });
        label(ctx, "ở 10⁹ bước/giây", tx + tw, ty, { size: 11, align: "right" });
        F.forEach((f, i) => {
          const y = ty + 22 + i * rh * (narrow ? 1 : 0.62), l = f.l(n);
          ctx.fillStyle = f.c(); ctx.fillRect(tx, y - 9, 10, 10);
          label(ctx, f.name, tx + 15, y, { size: 12, color: f.c(), weight: 700 });
          label(ctx, bigL(l), tx + tw * 0.30, y, { size: 12, color: COL.ink });
          const t = timeL(l), slow = l - 9 > Math.log10(3.156e7 * 100);
          label(ctx, t, tx + tw, y, { size: 12, align: "right", color: slow ? COL.red : COL.ink, weight: slow ? 700 : 400 });
        });
        const s2 = F[5].l(n), s4 = F[3].l(n);
        setHTML($("w1-stat"), `n = ${n}: n log n cần ${timeL(s4)}, 2ⁿ cần <b style="color:${COL.c2}">${timeL(s2)}</b>`);
      },
    });
  })();

  /* ---------- 2. đoán số ---------- */
  (() => {
    const cv = $("guess-cv");
    let N = 100, secret, lo, hi, hist, done, auto = false, tAuto = 0, hover = null, msg;
    const reset = () => { secret = 1 + rint(N); lo = 1; hi = N; hist = []; done = false; auto = false; msg = "Bấm vào dải số để đoán."; };
    reset();
    const opt = () => Math.ceil(Math.log2(N + 1));
    function guess(g) {
      if (done) return; g = clamp(Math.round(g), lo, hi); hist.push(g);
      if (g === secret) { done = true; auto = false; msg = `Đúng rồi: ${th(g)}. ${hist.length} lần đoán.`; }
      else if (g < secret) { lo = g + 1; msg = `${th(g)}: số cần tìm lớn hơn.`; }
      else { hi = g - 1; msg = `${th(g)}: số cần tìm nhỏ hơn.`; }
    }
    const mid = () => guess(Math.floor((lo + hi) / 2));
    btnGroup('[data-gn]', "gn", v => { N = +v; reset(); });
    $("w2-mid").addEventListener("click", () => { if (done) reset(); mid(); });
    $("w2-auto").addEventListener("click", () => { if (done) reset(); auto = true; tAuto = 0; });
    $("w2-new").addEventListener("click", reset);
    let geo = null;
    cv.addEventListener("mousemove", e => { if (!geo) return; const [x, y] = pos(cv, e); hover = (x >= geo.x0 && x <= geo.x1 && y > geo.y - 30 && y < geo.y + 40) ? geo.val(x) : null; });
    cv.addEventListener("mouseleave", () => hover = null);
    cv.addEventListener("click", e => { if (!geo) return; if (done) { reset(); return; } const [x] = pos(cv, e); auto = false; guess(geo.val(clamp(x, geo.x0, geo.x1))); });
    canvas("guess-cv", [270, 250], {
      step(dt) { if (auto && !done) { tAuto += dt; if (tAuto > 0.55) { tAuto = 0; mid(); } } },
      draw(ctx, w, h) {
        const x0 = 24, x1 = w - 24, y = 92;
        const a = done ? secret : lo, b = done ? secret : hi;
        geo = { x0, x1, y, val: x => a === b ? a : Math.round(a + (x - x0) / (x1 - x0) * (b - a)) };
        label(ctx, msg, w / 2, 24, { size: 13.5, weight: 600, align: "center", color: done ? COL.c3 : COL.ink });
        label(ctx, done ? "Bấm để chơi ván mới" : `còn ${th(hi - lo + 1)} khả năng`, w / 2, 44, { size: 11.5, align: "center" });
        // dải phóng to
        ctx.fillStyle = rgba(COL.c1, 0.18); ctx.strokeStyle = COL.c1; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(x0, y - 16, x1 - x0, 32, 6); ctx.fill(); ctx.stroke();
        const cnt = b - a + 1;
        if (cnt <= 60) for (let k = a; k <= b; k++) { const xx = cnt === 1 ? (x0 + x1) / 2 : x0 + (k - a) / (b - a) * (x1 - x0); ctx.strokeStyle = rgba(COL.c1, 0.6); ctx.beginPath(); ctx.moveTo(xx, y - 6); ctx.lineTo(xx, y + 6); ctx.stroke(); }
        label(ctx, th(a), x0, y + 32, { size: 12, color: COL.c1, weight: 700 });
        label(ctx, th(b), x1, y + 32, { size: 12, color: COL.c1, weight: 700, align: "right" });
        if (done) { ctx.fillStyle = COL.c3; ctx.beginPath(); ctx.arc((x0 + x1) / 2, y, 9, 0, TAU); ctx.fill(); }
        if (hover !== null && !done) {
          const xx = a === b ? (x0 + x1) / 2 : x0 + (hover - a) / (b - a) * (x1 - x0);
          ctx.strokeStyle = COL.c2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xx, y - 20); ctx.lineTo(xx, y + 20); ctx.stroke();
          label(ctx, th(hover), clamp(xx, x0 + 20, x1 - 20), y - 24, { size: 12, weight: 700, color: COL.c2, align: "center" });
        }
        // toàn cảnh 1..N
        const oy = y + 66;
        label(ctx, `toàn bộ 1 … ${th(N)}`, x0, oy - 10, { size: 11 });
        ctx.fillStyle = COL.faint; ctx.fillRect(x0, oy, x1 - x0, 10);
        const OX = v => x0 + (N === 1 ? 0 : (v - 1) / (N - 1)) * (x1 - x0);
        ctx.fillStyle = COL.c1; ctx.fillRect(OX(a), oy, Math.max(2, OX(b) - OX(a)), 10);
        hist.forEach((g, i) => { ctx.strokeStyle = i === hist.length - 1 ? COL.c2 : COL.muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(OX(g), oy - 3); ctx.lineTo(OX(g), oy + 13); ctx.stroke(); });
        // lịch sử
        const hs = hist.map(g => th(g) + (g === secret ? " ✓" : g < secret ? "↑" : "↓")).join("  ");
        const maxc = Math.floor((w - 40) / 6.4);
        label(ctx, hist.length ? (hs.length > maxc ? "… " + hs.slice(hs.length - maxc) : hs) : "chưa đoán lần nào", w / 2, oy + 40, { size: 11.5, align: "center", color: COL.ink });
        setHTML($("w2-stat"), `bạn: ${hist.length} lần · nhị phân: ≤ ${opt()} lần · dò từ 1: ${done ? th(secret) : "?"} lần`);
      },
    });
  })();

  /* ---------- 3. ba thuật toán sắp xếp ---------- */
  (() => {
    let n = 32, kind = "rand", sp = 3, algs = [], acc = 0;
    function* bubble(a) {
      let swapped = true;
      for (let end = a.length - 1; end > 0 && swapped; end--) { swapped = false;
        for (let i = 0; i < end; i++) { yield [i, i + 1]; if (a[i] > a[i + 1]) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; swapped = true; } } }
    }
    function* insertion(a) {
      for (let i = 1; i < a.length; i++) { let j = i;
        while (j > 0) { yield [j - 1, j]; if (a[j - 1] > a[j]) { [a[j - 1], a[j]] = [a[j], a[j - 1]]; j--; } else break; } }
    }
    function* merge(a, lo = 0, hi = a.length) {
      if (hi - lo < 2) return;
      const mid = (lo + hi) >> 1;
      yield* merge(a, lo, mid); yield* merge(a, mid, hi);
      const L = a.slice(lo, mid), R = a.slice(mid, hi); let i = 0, j = 0, k = lo;
      while (i < L.length && j < R.length) {
        yield [k, k + L.length - i];
        a[k++] = L[i] <= R[j] ? L[i++] : R[j++];
        const rest = L.slice(i).concat(R.slice(j)); for (let t = 0; t < rest.length; t++) a[k + t] = rest[t];
      }
    }
    function data() {
      const a = Array.from({ length: n }, (_, i) => i + 1);
      if (kind === "rev") return a.reverse();
      if (kind === "near") { for (let t = 0; t < Math.max(2, n >> 3); t++) { const i = rint(n - 1); [a[i], a[i + 1]] = [a[i + 1], a[i]]; } return a; }
      for (let i = n - 1; i > 0; i--) { const j = rint(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a;
    }
    function start() {
      const d = data(); acc = 0;
      algs = [["Nổi bọt", bubble, () => COL.c2], ["Chèn", insertion, () => COL.c4], ["Trộn", merge, () => COL.c1]].map(([name, g, c]) => {
        const a = d.slice(); return { name, c, a, it: g(a), cmp: 0, cur: null, done: false };
      });
    }
    start();
    btnGroup('[data-sn]', "sn", v => { n = +v; start(); });
    btnGroup('[data-sk]', "sk", v => { kind = v; start(); });
    bindRange("w3-sp", v => "×" + v, v => sp = v);
    $("w3-go").addEventListener("click", start);
    canvas("sort-cv", [460, 440], {
      step(dt) {
        acc += dt * 60 * sp / 3;
        while (acc >= 1) { acc -= 1;
          for (const A of algs) if (!A.done) { const r = A.it.next(); if (r.done) { A.done = true; A.cur = null; } else { A.cmp++; A.cur = r.value; } }
        }
      },
      draw(ctx, w, h) {
        const ph = h / 3, cw = (w - 16) / n, worst = n * (n - 1) / 2, c = Math.ceil(Math.log2(n)), mworst = n * c - 2 ** c + 1;
        const theo = [`tối đa ${th(worst)}`, `tối đa ${th(worst)}`, `tối đa ${th(mworst)}`];
        algs.forEach((A, k) => {
          const top = k * ph + 22, bot = (k + 1) * ph - 6, bh = bot - top;
          label(ctx, A.name, 8, top - 6, { size: 13, weight: 700, color: A.c() });
          label(ctx, `${th(A.cmp)} so sánh${A.done ? " · xong" : ""}`, w / 2, top - 6, { size: 12, color: A.done ? COL.c3 : COL.ink, weight: A.done ? 700 : 400, align: "center" });
          label(ctx, theo[k], w - 8, top - 6, { size: 11, align: "right" });
          for (let i = 0; i < n; i++) {
            const v = A.a[i], hh = v / n * bh, hot = A.cur && (i === A.cur[0] || i === A.cur[1]);
            ctx.fillStyle = hot ? COL.red : A.done ? A.c() : rgba(A.c(), 0.55);
            ctx.fillRect(8 + i * cw + (cw > 4 ? 0.6 : 0), bot - hh, Math.max(1, cw - (cw > 4 ? 1.2 : 0.4)), hh);
          }
          ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(8, bot + 0.5); ctx.lineTo(w - 8, bot + 0.5); ctx.stroke();
        });
        setHTML($("w3-stat"), algs.map(A => `<span style="color:${A.c()}">${A.name.toLowerCase()}</span> ${th(A.cmp)}`).join(" · "));
      },
    });
  })();

  /* ---------- 4. cây quyết định 3 phần tử (sắp xếp chèn) ---------- */
  (() => {
    const cv = $("tree-cv");
    // nút trong: [i, j] hỏi "x_i < x_j ?"; lá: chuỗi thứ tự
    const T = { q: ["a", "b"],
      y: { q: ["b", "c"], y: { leaf: "abc" }, n: { q: ["a", "c"], y: { leaf: "acb" }, n: { leaf: "cab" } } },
      n: { q: ["a", "c"], y: { leaf: "bac" }, n: { q: ["b", "c"], y: { leaf: "bca" }, n: { leaf: "cba" } } } };
    const order = ["abc", "acb", "cab", "bac", "bca", "cba"];
    let vals = null, leafBoxes = [];
    const fromLeaf = s => { const v = {}; s.split("").forEach((ch, i) => v[ch] = i + 1); return v; };
    const setRand = () => { const p = [1, 2, 3]; for (let i = 2; i > 0; i--) { const j = rint(i + 1); [p[i], p[j]] = [p[j], p[i]]; } vals = { a: p[0], b: p[1], c: p[2] }; };
    $("w4-rand").addEventListener("click", setRand);
    cv.addEventListener("click", e => { const [x, y] = pos(cv, e); for (const B of leafBoxes) if (x > B.x - B.w / 2 - 4 && x < B.x + B.w / 2 + 4 && y > B.y - 16 && y < B.y + 16) vals = fromLeaf(B.s); });
    setRand();
    canvas("tree-cv", [340, 340], {
      draw(ctx, w, h) {
        const narrow = w < 520, levY = d => 34 + d * (h - 110) / 3, slot = (w - 20) / 6;
        // vị trí: lá theo thứ tự, nút trong là trung điểm hai con
        const place = (N, d) => { N.d = d; if (N.leaf) { N.x = 10 + slot * (order.indexOf(N.leaf) + 0.5); } else { place(N.y, d + 1); place(N.n, d + 1); N.x = (N.y.x + N.n.x) / 2; } N.yy = levY(d); };
        place(T, 0);
        // đường đi theo giá trị hiện tại
        const path = new Set(); let cur = T, cmps = 0;
        while (cur) { path.add(cur); if (cur.leaf) break; cmps++; cur = vals[cur.q[0]] < vals[cur.q[1]] ? cur.y : cur.n; }
        const leafHit = cur;
        const edge = (A, B, yes) => {
          const on = path.has(A) && path.has(B);
          ctx.strokeStyle = on ? COL.c2 : COL.line; ctx.lineWidth = on ? 3 : 1.5;
          ctx.beginPath(); ctx.moveTo(A.x, A.yy + 12); ctx.lineTo(B.x, B.yy - 12); ctx.stroke();
          const mx = (A.x + B.x) / 2 + (yes ? -8 : 8), my = (A.yy + B.yy) / 2;
          label(ctx, yes ? "đúng" : "sai", mx, my, { size: 10.5, align: yes ? "right" : "left", color: on ? COL.c2 : COL.muted });
        };
        const drawN = N => {
          if (!N.leaf) { edge(N, N.y, true); edge(N, N.n, false); drawN(N.y); drawN(N.n); }
          const on = path.has(N);
          if (N.leaf) {
            const s = N.leaf.split("").join(" < "), bw = narrow ? Math.min(slot - 4, 54) : 70;
            ctx.fillStyle = on ? rgba(COL.c3, 0.25) : COL.faint; ctx.strokeStyle = on ? COL.c3 : COL.line; ctx.lineWidth = on ? 2.5 : 1;
            ctx.beginPath(); ctx.roundRect(N.x - bw / 2, N.yy - 13, bw, 26, 5); ctx.fill(); ctx.stroke();
            label(ctx, narrow ? N.leaf.split("").join("<") : s, N.x, N.yy + 4, { size: narrow ? 10.5 : 12, align: "center", color: COL.ink, weight: on ? 700 : 400, italic: true });
            leafBoxes.push({ x: N.x, y: N.yy, w: bw, s: N.leaf });
          } else {
            const bw = narrow ? 50 : 62;
            ctx.fillStyle = on ? rgba(COL.c2, 0.2) : COL.faint; ctx.strokeStyle = on ? COL.c2 : COL.line; ctx.lineWidth = on ? 2.5 : 1;
            ctx.beginPath(); ctx.roundRect(N.x - bw / 2, N.yy - 12, bw, 24, 12); ctx.fill(); ctx.stroke();
            label(ctx, `${N.q[0]} < ${N.q[1]} ?`, N.x, N.yy + 4, { size: narrow ? 11 : 12, align: "center", color: COL.ink, italic: true, weight: 600 });
          }
        };
        leafBoxes = []; drawN(T);
        // tầng
        if (!narrow) for (let d = 0; d <= 3; d++) label(ctx, `${d}`, 4, levY(d) + 4, { size: 10.5 });
        const by = h - 30;
        label(ctx, `a = ${vals.a}, b = ${vals.b}, c = ${vals.c}  →  thứ tự ${leafHit.leaf.split("").join(" < ")}, dùng ${cmps} phép so sánh`, w / 2, by, { size: narrow ? 11 : 12.5, align: "center", color: COL.ink, weight: 600 });
        label(ctx, narrow ? "6 = 3! lá; cao h thì ≤ 2ʰ lá ⇒ h ≥ 3" : "Cần 6 = 3! lá; cây cao h có tối đa 2ʰ lá, nên h ≥ ⌈log₂ 6⌉ = 3", w / 2, by + 18, { size: 11, align: "center" });
        setHTML($("w4-stat"), `${cmps} so sánh · độ sâu trung bình ${vn(16 / 6, 2)}`);
      },
    });
  })();

  /* ---------- 5. mảng động ---------- */
  (() => {
    const NMAX = 64;
    let strat = "dbl", m = 0, cap = 1, costs = [], run = false, t = 0;
    const reset = () => { m = 0; cap = strat === "dbl" ? 1 : 4; costs = []; run = false; };
    reset();
    function push() {
      if (m >= NMAX) { run = false; return; }
      let c = 1; if (m === cap) { c += m; cap = strat === "dbl" ? cap * 2 : cap + 4; }
      m++; costs.push(c);
    }
    btnGroup('[data-am]', "am", v => { strat = v; reset(); });
    $("w5-one").addEventListener("click", () => { if (m >= NMAX) reset(); push(); });
    $("w5-run").addEventListener("click", () => { if (m >= NMAX) reset(); run = true; t = 0; });
    $("w5-reset").addEventListener("click", reset);
    canvas("amort-cv", [400, 360], {
      step(dt) { if (run) { t += dt; while (t > 0.09) { t -= 0.09; push(); } } },
      draw(ctx, w, h) {
        const narrow = w < 520, perRow = narrow ? 32 : 64, rows = Math.ceil(Math.max(cap, 1) / perRow);
        const cw = (w - 20) / perRow, ch = narrow ? 14 : 18;
        label(ctx, `mảng: ${m} phần tử, sức chứa ${cap}`, 10, 16, { size: 12.5, weight: 700, color: COL.ink });
        for (let i = 0; i < cap; i++) {
          const r = Math.floor(i / perRow), c = i % perRow, x = 10 + c * cw, y = 26 + r * (ch + 4);
          ctx.fillStyle = i < m ? (i === m - 1 && costs[m - 1] > 1 ? COL.c2 : COL.c1) : COL.faint;
          ctx.fillRect(x + 0.5, y, cw - 1, ch);
        }
        const top = 26 + 2 * (ch + 4) + 26, bot = h - 34, x0 = 30, x1 = w - 10, ymax = 66;
        const Y = v => bot - v / ymax * (bot - top), bw = (x1 - x0) / NMAX;
        label(ctx, "chi phí từng lần thêm", x0, top - 8, { size: 11.5 });
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1;
        [0, 16, 32, 48, 64].forEach(v => { ctx.beginPath(); ctx.moveTo(x0, Y(v)); ctx.lineTo(x1, Y(v)); ctx.stroke(); label(ctx, String(v), x0 - 4, Y(v) + 4, { size: 10.5, align: "right" }); });
        costs.forEach((c, i) => { ctx.fillStyle = c > 1 ? COL.c2 : COL.c1; ctx.fillRect(x0 + i * bw + 0.5, Y(c), Math.max(1, bw - 1), bot - Y(c)); });
        ctx.setLineDash([4, 4]); ctx.strokeStyle = COL.muted; ctx.beginPath(); ctx.moveTo(x0, Y(3)); ctx.lineTo(x1, Y(3)); ctx.stroke(); ctx.setLineDash([]);
        label(ctx, "3", x1, Y(3) - 4, { size: 10.5, align: "right" });
        if (costs.length) {
          ctx.strokeStyle = COL.red; ctx.lineWidth = 2.2; ctx.beginPath(); let s = 0;
          costs.forEach((c, i) => { s += c; const x = x0 + (i + 0.5) * bw, y = Y(s / (i + 1)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
        }
        label(ctx, "lần thêm thứ", x0, bot + 16, { size: 10.5 });
        [1, 16, 32, 48, 64].forEach(v => label(ctx, String(v), x0 + (v - 0.5) * bw, bot + 28, { size: 10.5, align: "center" }));
        const S = costs.reduce((a, b) => a + b, 0);
        setHTML($("w5-stat"), m ? `tổng ${S} bước cho ${m} lần thêm · trung bình <b style="color:${COL.red}">${vn(S / m, 2)}</b>` : "chưa thêm phần tử nào");
      },
    });
  })();

  /* ---------- 6. người bán hàng: thử hết ---------- */
  (() => {
    const cv = $("tsp-cv");
    let n = 8, P = [], perm, total, checked, best, bestT, curT, done, t0, el;
    const fact = k => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return f; };
    const dist = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
    const len = tour => { let s = dist(0, tour[0]) + dist(tour[tour.length - 1], 0); for (let i = 0; i + 1 < tour.length; i++) s += dist(tour[i], tour[i + 1]); return s; };
    function nextPerm(a) { let i = a.length - 2; while (i >= 0 && a[i] >= a[i + 1]) i--; if (i < 0) return false; let j = a.length - 1; while (a[j] <= a[i]) j--; [a[i], a[j]] = [a[j], a[i]]; for (let l = i + 1, r = a.length - 1; l < r; l++, r--) [a[l], a[r]] = [a[r], a[l]]; return true; }
    function cities() { P = []; for (let i = 0; i < n; i++) { let p, ok; do { p = [0.06 + 0.88 * rnd(), 0.08 + 0.84 * rnd()]; ok = P.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.12); } while (!ok); P.push(p); } }
    function start() { perm = Array.from({ length: n - 1 }, (_, i) => i + 1); total = fact(n - 1) / 2; checked = 0; best = Infinity; bestT = null; curT = perm.slice(); done = false; el = 0; }
    bindRange("w6-n", v => v, v => { n = v; cities(); start(); });
    $("w6-go").addEventListener("click", start);
    cv.addEventListener("click", () => { cities(); start(); });
    const PER = 40; // hành trình mỗi khung hình
    canvas("tsp-cv", [380, 360], {
      step(dt) {
        if (done) return; el += dt;
        for (let k = 0; k < PER; k++) {
          if (perm[0] < perm[perm.length - 1] || n < 4) { checked++; const L = len(perm); if (L < best) { best = L; bestT = perm.slice(); } curT = perm.slice(); }
          if (!nextPerm(perm)) { done = true; break; }
        }
      },
      draw(ctx, w, h) {
        const top = 30, bot = h - 40, sw = Math.min(w - 20, 1.6 * (bot - top)), ox = (w - sw) / 2;
        const X = p => [ox + p[0] * sw, top + p[1] * (bot - top)];
        const path = (tour, col, lw) => { if (!tour) return; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); const seq = [0, ...tour, 0]; seq.forEach((c, i) => { const [x, y] = X(P[c]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); };
        if (!done) path(curT, rgba(COL.muted, 0.45), 1.2);
        path(bestT, COL.c2, 3);
        P.forEach((p, i) => { const [x, y] = X(p); ctx.fillStyle = i === 0 ? COL.c1 : COL.ink; ctx.beginPath(); ctx.arc(x, y, i === 0 ? 6 : 4.5, 0, TAU); ctx.fill(); });
        label(ctx, `${th(checked)} / ${th(total)} hành trình${done ? " · xong" : ""}`, w / 2, 18, { size: 12.5, weight: 700, align: "center", color: done ? COL.c3 : COL.ink });
        const rate = PER * 60, tt = (k) => { const s = fact(k - 1) / rate; /* duyệt cả (n−1)! hoán vị, một nửa là chiều ngược */ return s < 60 ? vn(s, s < 10 ? 1 : 0) + " giây" : s < 3600 ? vn(s / 60, 0) + " phút" : s < 86400 ? vn(s / 3600, 1) + " giờ" : vn(s / 86400, 0) + " ngày"; };
        label(ctx, `ở tốc độ này: ${n} thành phố ≈ ${tt(n)}, ${n + 1} thành phố ≈ ${tt(n + 1)}`, w / 2, h - 20, { size: 11, align: "center" });
        label(ctx, `tăng 1 thành phố: số hành trình nhân ${n}`, w / 2, h - 5, { size: 11, align: "center" });
        setHTML($("w6-stat"), `(n−1)!/2 = ${th(total)} · ngắn nhất: ${bestT ? vn(best, 3) : "?"}`);
      },
    });
    cities(); start();
  })();

  /* ---------- 7. cây lời gọi Fibonacci ---------- */
  (() => {
    let n = 6, mode = "naive", nodes = [], shown = 0, acc = 0;
    const Fib = [0, 1]; for (let i = 2; i <= 60; i++) Fib[i] = Fib[i - 1] + Fib[i - 2];
    function build() {
      nodes = []; const memo = new Set(); let leafX = 0;
      function call(k, d, parent) {
        const N = { k, d, parent, kids: [], hit: false }; nodes.push(N);
        if (k >= 2) {
          if (mode === "memo" && memo.has(k)) N.hit = true;
          else { N.kids.push(call(k - 1, d + 1, N)); N.kids.push(call(k - 2, d + 1, N)); memo.add(k); }
        }
        if (!N.kids.length) N.lx = leafX++; else N.lx = (N.kids[0].lx + N.kids[1].lx) / 2;
        return N;
      }
      call(n, 0, null); nodes.leaves = leafX; nodes.depth = Math.max(...nodes.map(N => N.d)); shown = 0; acc = 0;
    }
    bindRange("w7-n", v => v, v => { n = v; build(); });
    btnGroup('[data-fm]', "fm", v => { mode = v; build(); });
    $("w7-go").addEventListener("click", build);
    const kc = k => [COL.c1, COL.c3, COL.c2, COL.c4, COL.c5, COL.gold, COL.red, COL.muted, COL.ink][k % 9];
    canvas("fib-cv", [380, 360], {
      step(dt) { acc += dt; const rate = Math.max(4, nodes.length / 3.5); while (acc > 1 / rate && shown < nodes.length) { acc -= 1 / rate; shown++; } },
      draw(ctx, w, h) {
        const top = 22, bot = h - 56, L = nodes.leaves, D = Math.max(1, nodes.depth);
        const X = lx => 14 + (L === 1 ? 0.5 : lx / (L - 1)) * (w - 28), Y = d => top + d / D * (bot - top);
        const r = clamp(Math.min((w - 28) / Math.max(1, L - 1) * 0.42, (bot - top) / D * 0.3), 3.5, 13);
        ctx.lineWidth = 1.2;
        for (let i = 0; i < shown; i++) { const N = nodes[i]; if (N.parent) { ctx.strokeStyle = COL.line; ctx.beginPath(); ctx.moveTo(X(N.parent.lx), Y(N.parent.d)); ctx.lineTo(X(N.lx), Y(N.d)); ctx.stroke(); } }
        for (let i = 0; i < shown; i++) {
          const N = nodes[i], x = X(N.lx), y = Y(N.d);
          ctx.fillStyle = N.hit ? COL.faint : kc(N.k); ctx.strokeStyle = N.hit ? COL.muted : COL.ink; ctx.lineWidth = i === shown - 1 ? 2.5 : 1;
          ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
          if (r >= 8) label(ctx, String(N.k), x, y + 4, { size: Math.min(12, r * 1.1), align: "center", color: N.hit ? COL.muted : (FX.DARK ? "#0b1020" : "#fff"), weight: 700 });
        }
        const naive = 2 * Fib[n + 1] - 1, memo = 2 * n - 1;
        label(ctx, `nút cùng màu = cùng một giá trị F(k) được tính lại; số trong nút là k`, w / 2, h - 34, { size: 11, align: "center" });
        label(ctx, w < 520 ? `n = 40: ${th(2 * Fib[41] - 1)} lời gọi, ghi nhớ: 79` : `Với n = 40: đệ quy ngây thơ ${th(2 * Fib[41] - 1)} lời gọi, có ghi nhớ chỉ 79 lời gọi`, w / 2, h - 14, { size: 11.5, align: "center", color: COL.ink, weight: 600 });
        setHTML($("w7-stat"), `F(${n}) = ${Fib[n]} · đã gọi ${shown}/${nodes.length} · ngây thơ ${naive}, ghi nhớ ${memo}`);
      },
    });
    build();
  })();
});
