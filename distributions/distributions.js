/* ==========================================================
   Một số phân phối xác suất — các mô phỏng
   1. tung hai xúc xắc          2. nhị thức B(n, p)
   3. hình học và tính không nhớ 4. tổng đài Poisson
   5. xác suất là diện tích (đều / mũ)
   6. tra xác suất chuẩn         7. máng Galton
   ========================================================== */
const DS = (() => {
  const C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
  const bin = (n, p, k) => C(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
  const poi = (l, k) => { let r = Math.exp(-l); for (let i = 1; i <= k; i++) r *= l / i; return r; };
  // Abramowitz–Stegun 7.1.26, sai số tuyệt đối < 1,5·10⁻⁷
  function erf(x) {
    const s = x < 0 ? -1 : 1; x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  }
  const Phi = z => z === Infinity ? 1 : z === -Infinity ? 0 : 0.5 * (1 + erf(z / Math.SQRT2));
  const npdf = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
  return { C, bin, poi, erf, Phi, npdf };
})();

document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\Var": "\\operatorname{Var}",
    "\\Bin": "\\mathrm{B}",
  });
  MML.init();

  const { COL, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange } = FX;
  const { bin, poi, Phi, npdf } = DS;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 2) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const vt = x => vn(x, 2).replace(/,?0+$/, "");
  const th = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
  // xác suất: 4 chữ số thập phân; số rất nhỏ thì 2 chữ số có nghĩa
  function fp(x) {
    if (x <= 0) return "0";
    if (x >= 1) return "1";
    if (x >= 0.001) { const s = vn(x, 4); return s === "1,0000" ? "≈ 1" : s; }
    const e = Math.floor(Math.log10(x));
    if (e >= -6) return vn(x, -e + 1);
    const m = x / 10 ** e;
    return vn(m, 1) + "·10" + String(e).split("").map(c => SUP[c]).join("");
  }
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.draw(C.ctx, C.w, C.h, 0); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h, dt); } });
    fit(); C.resize(); return C;
  }
  const setRange = (id, v) => { const el = $(id); el.value = v; el.dispatchEvent(new Event("input")); };
  // bước nhãn trục hoành: 1, 2, 5, 10… sao cho mỗi nhãn có ít nhất `px` điểm ảnh
  const tickStep = (count, width, px = 26) => { const raw = count * px / width; for (const s of [1, 2, 5, 10, 20, 50]) if (s >= raw) return s; return 100; };
  function baseAxis(ctx, l, r, b) { ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(l, b + 0.5); ctx.lineTo(r, b + 0.5); ctx.stroke(); }
  function yGrid(ctx, l, r, t, b, ymax, fmt) {
    ctx.strokeStyle = COL.grid; ctx.lineWidth = 1;
    [0.5, 1].forEach(f => { const y = b - f * (b - t); ctx.beginPath(); ctx.moveTo(l, y); ctx.lineTo(r, y); ctx.stroke(); label(ctx, fmt(f * ymax), l - 4, y + 4, { size: 10.5, align: "right" }); });
  }

  /* ---------- 1. tung hai xúc xắc ---------- */
  (() => {
    const cnt = new Array(13).fill(0); let N = 0, sum = 0, last = null, auto = false, acc = 0;
    const roll = () => { const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6); cnt[a + b]++; N++; sum += a + b; last = [a, b]; };
    $("w1-one").addEventListener("click", roll);
    $("w1-100").addEventListener("click", () => { for (let i = 0; i < 100; i++) roll(); });
    $("w1-auto").addEventListener("click", e => { auto = !auto; e.target.classList.toggle("on", auto); e.target.textContent = auto ? "Dừng" : "Tự động"; });
    $("w1-reset").addEventListener("click", () => { cnt.fill(0); N = 0; sum = 0; last = null; });
    const theo = s => (6 - Math.abs(s - 7)) / 36;
    canvas("dice-cv", [300, 320], {
      step(dt) { if (!auto) return; acc += dt; while (acc > 0.02) { acc -= 0.02; roll(); } },
      draw(ctx, w, h) {
        const l = 44, r = w - 10, t = 40, b = h - 34, bw = (r - l) / 11;
        let ymax = 6 / 36; if (N) for (let s = 2; s <= 12; s++) ymax = Math.max(ymax, cnt[s] / N); ymax *= 1.12;
        yGrid(ctx, l, r, t, b, ymax, v => vn(100 * v, 0) + "%");
        for (let s = 2; s <= 12; s++) {
          const x = l + (s - 2) * bw, f = N ? cnt[s] / N : 0, hh = f / ymax * (b - t), th0 = theo(s) / ymax * (b - t);
          ctx.fillStyle = rgba(s === 7 ? COL.c2 : COL.c1, 0.75); ctx.fillRect(x + bw * 0.14, b - hh, bw * 0.72, hh);
          ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.4; ctx.setLineDash([4, 3]); ctx.strokeRect(x + bw * 0.14, b - th0, bw * 0.72, th0); ctx.setLineDash([]);
          label(ctx, String(s), x + bw / 2, b + 16, { size: 11.5, align: "center", color: COL.ink });
        }
        baseAxis(ctx, l, r, b);
        label(ctx, "tổng điểm S", r, h - 2, { size: 10.5, align: "right" });
        const msg = last ? `Lần cuối: ${last[0]} + ${last[1]} = ${last[0] + last[1]}` : "Bấm \"Tung\" để bắt đầu";
        label(ctx, msg, l, 18, { size: 13, weight: 600, color: COL.ink });
        label(ctx, "viền đứt: lý thuyết", r, 18, { size: 11, align: "right" });
        setHTML($("w1-stat"), N ? `${th(N)} lần · tổng 7: ${vn(100 * cnt[7] / N, 1)}% (lý thuyết 16,7%) · TB ${vn(sum / N, 2)} (lý thuyết 7)` : "chưa tung");
      },
    });
  })();

  /* ---------- 2. nhị thức ---------- */
  (() => {
    let n = 10, p = 0.25, k = 5, mode = "ge";
    const kEl = $("w2-k");
    bindRange("w2-n", v => v, v => { n = v; kEl.max = n; if (k > n) setRange("w2-k", n); });
    bindRange("w2-p", v => vn(v, 2), v => { p = v; });
    bindRange("w2-k", v => v, v => { k = v; });
    btnGroup("#w-binom [data-bm]", "bm", v => { mode = v; });
    document.querySelectorAll("#w-binom [data-bx]").forEach(bt => bt.addEventListener("click", () => {
      document.querySelectorAll("#w-binom [data-bx]").forEach(x => x.classList.toggle("on", x === bt));
      const [nn, pp, kk] = bt.dataset.bx.split(",").map(Number);
      setRange("w2-n", nn); setRange("w2-p", pp); kEl.max = nn; setRange("w2-k", kk);
      document.querySelectorAll("#w-binom [data-bm]").forEach(x => x.classList.toggle("on", x.dataset.bm === "ge")); mode = "ge";
    }));
    const inSet = j => mode === "ge" ? j >= k : mode === "le" ? j <= k : j === k;
    canvas("binom-cv", [300, 320], {
      draw(ctx, w, h) {
        const l = 44, r = w - 10, t = 48, b = h - 34, bw = (r - l) / (n + 1);
        const P = []; let ymax = 0, tot = 0;
        for (let j = 0; j <= n; j++) { P[j] = bin(n, p, j); ymax = Math.max(ymax, P[j]); if (inSet(j)) tot += P[j]; }
        ymax *= 1.1;
        yGrid(ctx, l, r, t, b, ymax, v => vn(v, v < 0.1 ? 3 : 2));
        const st = tickStep(n + 1, r - l);
        for (let j = 0; j <= n; j++) {
          const x = l + j * bw, hh = P[j] / ymax * (b - t), on = inSet(j);
          ctx.fillStyle = on ? COL.c2 : rgba(COL.c1, 0.55);
          ctx.fillRect(x + bw * 0.12, b - hh, Math.max(1, bw * 0.76), hh);
          if (j % st === 0) label(ctx, String(j), x + bw / 2, b + 16, { size: 11, align: "center", color: COL.ink });
        }
        baseAxis(ctx, l, r, b);
        const mx = l + (n * p + 0.5) * bw;
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.3; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(mx, t - 6); ctx.lineTo(mx, b); ctx.stroke(); ctx.setLineDash([]);
        label(ctx, "np = " + vt(n * p), mx + 4, t - 8, { size: 11, color: COL.ink, align: mx > r - 70 ? "right" : "left" });
        const sym = mode === "ge" ? "≥" : mode === "le" ? "≤" : "=";
        label(ctx, `P(X ${sym} ${k}) = ${fp(tot)}`, l, 20, { size: 15, weight: 700, color: COL.c2 });
        label(ctx, "số lần thành công k", r, h - 2, { size: 10.5, align: "right" });
        setHTML($("w2-stat"), `B(${n}; ${vn(p, 2)}) · E = ${vt(n * p)} · σ = ${vn(Math.sqrt(n * p * (1 - p)), 2)}`);
      },
    });
  })();

  /* ---------- 3. hình học, không nhớ ---------- */
  (() => {
    let p = 0.3, m = 3;
    bindRange("w3-p", v => vn(v, 2), v => { p = v; });
    bindRange("w3-m", v => v, v => { m = v; });
    canvas("geom-cv", [340, 360], {
      draw(ctx, w, h) {
        const K = w < 520 ? 18 : 25, J = K - 0, l = 40, r = w - 10;
        const t1 = 30, b1 = h * 0.5 - 18, t2 = h * 0.5 + 26, b2 = h - 24;
        const bw = (r - l) / K, ymax = p * 1.12, q = 1 - p, tail = Math.pow(q, m);
        const st = tickStep(K, r - l);
        label(ctx, "P(X = k): số lần thử đến khi thành công", l, t1 - 12, { size: 12, weight: 600, color: COL.ink });
        for (let k = 1; k <= K; k++) {
          const x = l + (k - 1) * bw, v = Math.pow(q, k - 1) * p, hh = v / ymax * (b1 - t1), gone = k <= m;
          ctx.fillStyle = gone ? COL.faint : rgba(COL.c1, 0.75); ctx.fillRect(x + bw * 0.12, b1 - hh, bw * 0.76, hh);
          if ((k - 1) % st === 0) label(ctx, String(k), x + bw / 2, b1 + 14, { size: 10.5, align: "center", color: COL.ink });
        }
        baseAxis(ctx, l, r, b1);
        if (m > 0) {
          const xm = l + m * bw;
          ctx.strokeStyle = COL.c2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xm, t1 - 2); ctx.lineTo(xm, b1); ctx.stroke();
          label(ctx, `đã thất bại ${m} lần`, xm + 5, t1 + 10, { size: 11, color: COL.c2, weight: 600 });
        }
        label(ctx, "Số lần còn phải thử j, biết đã thất bại m lần", l, t2 - 12, { size: 12, weight: 600, color: COL.ink });
        for (let j = 1; j <= J; j++) {
          const x = l + (j - 1) * bw;
          // tính lại từ các cột còn lại: P(X = m + j) / P(X > m)
          const v = Math.pow(q, m + j - 1) * p / tail, hh = v / ymax * (b2 - t2);
          ctx.fillStyle = rgba(COL.c2, 0.7); ctx.fillRect(x + bw * 0.12, b2 - hh, bw * 0.76, hh);
          const v0 = Math.pow(q, j - 1) * p, y0 = b2 - v0 / ymax * (b2 - t2);
          ctx.fillStyle = COL.ink; ctx.beginPath(); ctx.arc(x + bw / 2, y0, Math.min(3.5, bw * 0.25), 0, TAU); ctx.fill();
          if ((j - 1) % st === 0) label(ctx, String(j), x + bw / 2, b2 + 14, { size: 10.5, align: "center", color: COL.ink });
        }
        baseAxis(ctx, l, r, b2);
        label(ctx, "chấm: phân phối ban đầu", r, t2 - 12 + (w < 520 ? 14 : 0), { size: 10.5, align: "right" });
        setHTML($("w3-stat"), `P(X > ${m}) = ${fp(tail)} · E[X] = 1/p = ${vn(1 / p, 2)}`);
      },
    });
  })();

  /* ---------- 4. tổng đài Poisson ---------- */
  (() => {
    let lam = 3, hist = [], M = 0, s1 = 0, s2 = 0, cur = [], tm = 0, showBin = false;
    const SEC = 3;  // một phút mô phỏng = 3 giây thật
    const minute = () => { const a = []; let t = -Math.log(1 - Math.random()) / lam; while (t < 1) { a.push(t); t += -Math.log(1 - Math.random()) / lam; } return a; };
    const record = c => { hist[c] = (hist[c] || 0) + 1; M++; s1 += c; s2 += c * c; };
    const reset = () => { hist = []; M = 0; s1 = 0; s2 = 0; cur = minute(); tm = 0; };
    bindRange("w4-l", v => vn(v, 1), v => { lam = v; reset(); });
    $("w4-fast").addEventListener("click", () => { for (let i = 0; i < 100; i++) record(minute().length); });
    $("w4-bin").addEventListener("click", e => { showBin = !showBin; e.target.classList.toggle("on", showBin); });
    $("w4-reset").addEventListener("click", reset);
    canvas("poisson-cv", [340, 360], {
      step(dt) { tm += dt / SEC; if (tm >= 1) { record(cur.length); cur = minute(); tm = 0; } },
      draw(ctx, w, h) {
        const l = 44, r = w - 12;
        // dải thời gian của phút đang chạy
        const ly = 34;
        ctx.fillStyle = COL.faint; ctx.fillRect(l, ly - 3, r - l, 6);
        ctx.fillStyle = rgba(COL.c1, 0.35); ctx.fillRect(l, ly - 3, (r - l) * tm, 6);
        let seen = 0;
        cur.forEach(t => { if (t <= tm) { seen++; ctx.fillStyle = COL.c2; ctx.beginPath(); ctx.arc(l + t * (r - l), ly, 5, 0, TAU); ctx.fill(); } });
        label(ctx, `phút thứ ${M + 1}: ${seen} cuộc gọi`, l, 16, { size: 12.5, weight: 600, color: COL.ink });
        label(ctx, "0 s", l, ly + 18, { size: 10.5 }); label(ctx, "60 s", r, ly + 18, { size: 10.5, align: "right" });
        // biểu đồ
        const K = Math.max(8, Math.ceil(lam + 4 * Math.sqrt(lam) + 1)), t = 86, b = h - 34, bw = (r - l) / (K + 1);
        let ymax = 0; for (let k = 0; k <= K; k++) ymax = Math.max(ymax, poi(lam, k), M ? (hist[k] || 0) / M : 0); ymax *= 1.12;
        yGrid(ctx, l, r, t, b, ymax, v => vn(v, 2));
        const st = tickStep(K + 1, r - l, 22);
        for (let k = 0; k <= K; k++) {
          const x = l + k * bw, f = M ? (hist[k] || 0) / M : 0, hh = f / ymax * (b - t);
          ctx.fillStyle = rgba(COL.c1, 0.6); ctx.fillRect(x + bw * 0.14, b - hh, bw * 0.72, hh);
          const yp = b - poi(lam, k) / ymax * (b - t);
          ctx.fillStyle = COL.c2; ctx.beginPath(); ctx.arc(x + bw / 2, yp, Math.min(4.5, bw * 0.3), 0, TAU); ctx.fill();
          if (showBin) { const yb = b - bin(60, lam / 60, k) / ymax * (b - t), s = Math.min(9, bw * 0.55); ctx.strokeStyle = COL.c4; ctx.lineWidth = 1.6; ctx.strokeRect(x + bw / 2 - s / 2, yb - s / 2, s, s); }
          if (k % st === 0) label(ctx, String(k), x + bw / 2, b + 16, { size: 11, align: "center", color: COL.ink });
        }
        baseAxis(ctx, l, r, b);
        label(ctx, "số cuộc gọi trong 1 phút", r, h - 2, { size: 10.5, align: "right" });
        const leg = showBin ? (w < 520 ? "chấm: Poisson · ô vuông: nhị thức" : "chấm cam: Poisson(λ) · ô vuông tím: B(60, λ/60)") : (w < 520 ? "chấm: Poisson" : "cột: tần suất quan sát · chấm cam: Poisson(λ)");
        label(ctx, leg, r, t - 8, { size: 10.5, align: "right" });
        const mean = M ? s1 / M : 0, vr = M > 1 ? (s2 - M * mean * mean) / (M - 1) : 0;
        setHTML($("w4-stat"), M ? `${th(M)} phút · TB ${vn(mean, 2)} · phương sai ${vn(vr, 2)} (lý thuyết cả hai bằng ${vn(lam, 1)})` : `λ = ${vn(lam, 1)}`);
      },
    });
  })();

  /* ---------- 5. xác suất là diện tích ---------- */
  (() => {
    let mode = "u", av = 50, bv = 75, sample = null;
    const CFG = {
      u: { X: 20, unit: "phút", d: 1, f: x => (x >= 0 && x <= 15 ? 1 / 15 : 0), P: (a, b) => Math.max(0, Math.min(b, 15) - Math.max(a, 0)) / 15, ymax: 1 / 15 * 1.5, gen: () => 15 * Math.random(), yl: "1/15" },
      e: { X: 120, unit: "s", d: 0, f: x => (x >= 0 ? 0.05 * Math.exp(-0.05 * x) : 0), P: (a, b) => Math.exp(-0.05 * a) - Math.exp(-0.05 * b), ymax: 0.05 * 1.15, gen: () => -Math.log(1 - Math.random()) / 0.05, yl: "0,05" },
    };
    const val = v => CFG[mode].X * v / 100;
    const fmtV = v => mode === "u" ? vn(val(v), 1) + " phút" : vn(val(v), 0) + " giây";
    bindRange("w5-a", fmtV, v => { av = v; });
    bindRange("w5-b", fmtV, v => { bv = v; });
    const mk = () => { const c = CFG[mode]; sample = Array.from({ length: 2000 }, c.gen); };
    $("w5-sample").addEventListener("click", e => { if (sample) { sample = null; e.target.classList.remove("on"); } else { mk(); e.target.classList.add("on"); } });
    btnGroup("#w-cont [data-cm]", "cm", v => { mode = v; if (sample) mk(); if (v === "u") { setRange("w5-a", 50); setRange("w5-b", 75); } else { setRange("w5-a", 0); setRange("w5-b", 25); } });
    canvas("cont-cv", [280, 300], {
      draw(ctx, w, h) {
        const c = CFG[mode], l = 46, r = w - 12, t = 40, b = h - 34;
        const X = x => l + x / c.X * (r - l), Y = y => b - y / c.ymax * (b - t);
        let a = val(av), bb = val(bv); if (a > bb) [a, bb] = [bb, a];
        // biểu đồ tần suất (nếu bật)
        if (sample) {
          const B = 40, bwd = c.X / B, hc = new Array(B).fill(0);
          sample.forEach(s => { if (s < c.X) hc[Math.floor(s / bwd)]++; });
          ctx.fillStyle = rgba(COL.c3, 0.35);
          for (let i = 0; i < B; i++) { const d = hc[i] / (sample.length * bwd); ctx.fillRect(X(i * bwd) + 0.5, Y(d), X(bwd) - l - 1, b - Y(d)); }
        }
        // vùng tô
        ctx.fillStyle = rgba(COL.c2, 0.45); ctx.beginPath(); ctx.moveTo(X(a), b);
        const N = 160; for (let i = 0; i <= N; i++) { const x = a + (bb - a) * i / N; ctx.lineTo(X(x), Y(c.f(x))); }
        ctx.lineTo(X(bb), b); ctx.closePath(); ctx.fill();
        // đường mật độ
        ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.4; ctx.beginPath();
        if (mode === "u") { ctx.moveTo(X(0), b); ctx.lineTo(X(0), Y(1 / 15)); ctx.lineTo(X(15), Y(1 / 15)); ctx.lineTo(X(15), b); ctx.moveTo(X(15), b); ctx.lineTo(X(20), b); }
        else { for (let i = 0; i <= 240; i++) { const x = c.X * i / 240; i ? ctx.lineTo(X(x), Y(c.f(x))) : ctx.moveTo(X(x), Y(c.f(x))); } }
        ctx.stroke();
        baseAxis(ctx, l, r, b);
        // trục
        const ticks = mode === "u" ? [0, 5, 10, 15, 20] : [0, 20, 40, 60, 80, 100, 120];
        ticks.forEach(v => { if (w < 400 && mode === "e" && v % 40) return; label(ctx, String(v), X(v), b + 15, { size: 10.5, align: "center", color: COL.ink }); });
        label(ctx, mode === "u" ? "thời gian chờ (phút)" : "thời gian chờ (giây)", r, h - 2, { size: 10.5, align: "right" });
        const yTop = mode === "u" ? 1 / 15 : 0.05;
        ctx.strokeStyle = COL.grid; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(l, Y(yTop)); ctx.lineTo(r, Y(yTop)); ctx.stroke(); ctx.setLineDash([]);
        label(ctx, c.yl, l - 4, Y(yTop) + 4, { size: 10.5, align: "right" });
        [[a, COL.c1], [bb, COL.c2]].forEach(([x, col]) => { ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(x), t - 4); ctx.lineTo(X(x), b); ctx.stroke(); });
        const pr = c.P(a, bb);
        const u = mode === "u" ? (x => vn(x, 1)) : (x => vn(x, 0));
        label(ctx, `P(${u(a)} ≤ X ≤ ${u(bb)}) = diện tích = ${fp(pr)}`, l, 20, { size: w < 420 ? 12.5 : 14, weight: 700, color: COL.c2 });
        setHTML($("w5-stat"), mode === "u" ? `đều [0; 15] · mật độ 1/15 · E = 7,5 phút` : `mũ, λ = 3/phút = 0,05/s · E = 20 s`);
      },
    });
  })();

  /* ---------- 6. phân phối chuẩn ---------- */
  (() => {
    let mu = 165, sg = 7, a = 158, b = 172;
    const LO = 120, HI = 210;
    const fa = v => v <= LO ? "−∞" : vn(v, 1);
    const fb = v => v >= HI ? "+∞" : vn(v, 1);
    bindRange("w6-mu", v => vn(v, 1), v => { mu = v; });
    bindRange("w6-s", v => vn(v, 1), v => { sg = v; });
    bindRange("w6-a", fa, v => { a = v; });
    bindRange("w6-b", fb, v => { b = v; });
    btnGroup("#w-normal [data-np]", "np", v => {
      if (v === "gt") { setRange("w6-mu", 165); setRange("w6-s", 7); setRange("w6-a", 180); setRange("w6-b", HI); }
      else if (v === "lt") { setRange("w6-mu", 165); setRange("w6-s", 7); setRange("w6-a", LO); setRange("w6-b", 160); }
      else { const k = +v; setRange("w6-a", clamp(mu - k * sg, LO + 0.5, HI)); setRange("w6-b", clamp(mu + k * sg, LO, HI - 0.5)); }
    });
    canvas("normal-cv", [300, 320], {
      draw(ctx, w, h) {
        const l = 14, r = w - 14, t = 40, bt = h - 46;
        const X = x => l + (x - LO) / (HI - LO) * (r - l), ymax = npdf(mu, mu, Math.min(sg, 5)) * 1.08, Y = y => bt - y / ymax * (bt - t);
        let A = a <= LO ? -Infinity : a, B = b >= HI ? Infinity : b; if (A > B) [A, B] = [B, A];
        const xa = Math.max(LO, A), xb = Math.min(HI, B);
        ctx.fillStyle = rgba(COL.c2, 0.45); ctx.beginPath(); ctx.moveTo(X(xa), bt);
        for (let i = 0; i <= 200; i++) { const x = xa + (xb - xa) * i / 200; ctx.lineTo(X(x), Y(npdf(x, mu, sg))); }
        ctx.lineTo(X(xb), bt); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.4; ctx.beginPath();
        for (let i = 0; i <= 300; i++) { const x = LO + (HI - LO) * i / 300; i ? ctx.lineTo(X(x), Y(npdf(x, mu, sg))) : ctx.moveTo(X(x), Y(npdf(x, mu, sg))); }
        ctx.stroke();
        baseAxis(ctx, l, r, bt);
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(mu), Y(npdf(mu, mu, sg)) - 4); ctx.lineTo(X(mu), bt); ctx.stroke(); ctx.setLineDash([]);
        const step = w < 420 ? 20 : 10;
        for (let v = 130; v <= 200; v += step) label(ctx, String(v), X(v), bt + 14, { size: 10.5, align: "center", color: COL.ink });
        label(ctx, "cm", r, bt + 14, { size: 10.5, align: "right" });
        // điểm z của hai đầu
        const zt = x => vn((x - mu) / sg, 2);
        if (isFinite(A)) { label(ctx, "z = " + zt(A), X(A), bt + 32, { size: 11, color: COL.c2, weight: 600, align: X(A) < l + 40 ? "left" : X(A) > r - 40 ? "right" : "center" }); }
        if (isFinite(B)) { label(ctx, "z = " + zt(B), X(B), bt + (isFinite(A) && Math.abs(X(B) - X(A)) < 70 ? 44 : 32), { size: 11, color: COL.c2, weight: 600, align: X(B) > r - 40 ? "right" : X(B) < l + 40 ? "left" : "center" }); }
        const pr = Phi((B - mu) / sg) - Phi((A - mu) / sg);
        const ta = isFinite(A) ? vn(A, 1) : "−∞", tb = isFinite(B) ? vn(B, 1) : "+∞";
        const txt = !isFinite(A) && isFinite(B) ? `P(X ≤ ${tb})` : isFinite(A) && !isFinite(B) ? `P(X ≥ ${ta})` : `P(${ta} ≤ X ≤ ${tb})`;
        label(ctx, `${txt} = ${fp(pr)}`, l, 20, { size: w < 420 ? 13 : 15, weight: 700, color: COL.c2 });
        setHTML($("w6-stat"), `N(${vn(mu, 1)}; ${vn(sg, 1)}²) · ${vn(100 * pr, 2)}%`);
      },
    });
  })();

  /* ---------- 7. máng Galton ---------- */
  (() => {
    let n = 10, p = 0.5, bins = [], N = 0, s1 = 0, balls = [], running = false, acc = 0;
    const reset = () => { bins = new Array(n + 1).fill(0); N = 0; s1 = 0; balls = []; };
    const path = () => Array.from({ length: n }, () => Math.random() < p ? 1 : 0);
    const land = k => { bins[k]++; N++; s1 += k; };
    bindRange("w7-n", v => v, v => { n = v; reset(); });
    bindRange("w7-p", v => vn(v, 2), v => { p = v; reset(); });
    $("w7-run").addEventListener("click", e => { running = !running; e.target.classList.toggle("on", running); e.target.textContent = running ? "Dừng" : "Thả bi"; });
    $("w7-fast").addEventListener("click", () => { for (let i = 0; i < 1000; i++) land(path().reduce((x, y) => x + y, 0)); });
    $("w7-reset").addEventListener("click", reset);
    reset();
    running = true; $("w7-run").classList.add("on"); $("w7-run").textContent = "Dừng";
    canvas("galton-cv", [400, 420], {
      step(dt) {
        if (running) { acc += dt; while (acc > 0.07) { acc -= 0.07; balls.push({ d: path(), t: 0 }); } }
        const sp = 7;
        balls.forEach(bl => { bl.t += dt * sp; });
        balls = balls.filter(bl => { if (bl.t >= n + 1) { land(bl.d.reduce((x, y) => x + y, 0)); return false; } return true; });
      },
      draw(ctx, w, h) {
        const cx = w / 2, dx = Math.min(34, (w - 24) / (n + 1)), top = 18, pegH = h * 0.42, dy = (pegH - top) / n;
        const PX = (lev, s) => cx + (s - lev / 2) * dx;
        // đinh
        ctx.fillStyle = COL.muted;
        for (let rr = 0; rr < n; rr++) for (let j = 0; j <= rr; j++) { ctx.beginPath(); ctx.arc(PX(rr, j), top + rr * dy + 6, Math.max(1.6, Math.min(3, dx * 0.1)), 0, TAU); ctx.fill(); }
        // bi đang rơi
        balls.forEach(bl => {
          const lev = Math.min(n, Math.floor(bl.t)), fr = bl.t - lev;
          let s = 0; for (let i = 0; i < lev; i++) s += bl.d[i];
          let x, y;
          if (lev < n) { const s2 = s + bl.d[lev]; x = PX(lev, s) + (PX(lev + 1, s2) - PX(lev, s)) * fr; y = top + (lev + fr) * dy - Math.sin(fr * Math.PI) * dy * 0.35; }
          else { x = PX(n, s); y = top + n * dy + fr * (h * 0.12); }
          ctx.fillStyle = COL.c2; ctx.beginPath(); ctx.arc(x, y, Math.max(2.5, Math.min(4.5, dx * 0.16)), 0, TAU); ctx.fill();
        });
        // ô và cột
        const bt = h - 34, btop = pegH + 34;
        const exp = k => N * bin(n, p, k);
        let ymax = 1; for (let k = 0; k <= n; k++) ymax = Math.max(ymax, bins[k], exp(k)); ymax *= 1.08;
        const Y = v => bt - v / ymax * (bt - btop);
        for (let k = 0; k <= n; k++) {
          const x = PX(n, k), bw = dx * 0.8;
          ctx.fillStyle = rgba(COL.c1, 0.6); ctx.fillRect(x - bw / 2, Y(bins[k]), bw, bt - Y(bins[k]));
          if (N) { ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.strokeRect(x - bw / 2, Y(exp(k)), bw, bt - Y(exp(k))); ctx.setLineDash([]); }
          ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - dx / 2, btop - 18); ctx.lineTo(x - dx / 2, bt); ctx.stroke();
          if (dx >= 18 || k % 2 === 0) label(ctx, String(k), x, bt + 15, { size: 10.5, align: "center", color: COL.ink });
        }
        ctx.strokeStyle = COL.line; ctx.beginPath(); ctx.moveTo(PX(n, n) + dx / 2, btop - 18); ctx.lineTo(PX(n, n) + dx / 2, bt); ctx.stroke();
        baseAxis(ctx, PX(n, 0) - dx / 2, PX(n, n) + dx / 2, bt);
        // đường cong chuẩn
        if (N) {
          const m = n * p, s = Math.sqrt(n * p * (1 - p));
          ctx.strokeStyle = COL.c4; ctx.lineWidth = 2; ctx.beginPath();
          for (let i = 0; i <= 200; i++) { const k = -0.5 + (n + 1) * i / 200, y = Y(N * npdf(k, m, s)); i ? ctx.lineTo(PX(n, k), y) : ctx.moveTo(PX(n, k), y); }
          ctx.stroke();
        }
        label(ctx, "ô = số lần nảy sang phải", w - 8, h - 2, { size: 10.5, align: "right" });
        setHTML($("w7-stat"), N ? `${th(N)} bi · TB ô ${vn(s1 / N, 2)} (np = ${vn(n * p, 2)})` : `B(${n}; ${vn(p, 2)})`);
      },
    });
  })();
});
