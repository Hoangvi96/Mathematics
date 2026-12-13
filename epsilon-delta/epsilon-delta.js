/* ==========================================================
   Epsilon-Delta — các mô phỏng
   1. dải ε và chỉ số N        5. mẹo ε/2
   2. hộp ε–δ                  6. liên tục đều
   3. trò chơi ε–δ             7. hội tụ đều
   4. phóng to sin(1/x)
   Quy ước màu: ε cam (c2) · δ xanh dương (c1) · L xanh lá (c3) · N tím (c4)
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\ce": "\\htmlClass{sym sym-e}{\\varepsilon}",
    "\\cd": "\\htmlClass{sym sym-d}{\\delta}",
    "\\cL": "\\htmlClass{sym sym-l}{L}",
    "\\cN": "\\htmlClass{sym sym-n}{N}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 2) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const fe = e => e >= 0.995 ? vn(e, 2) : e >= 0.1 ? vn(e, 2) : e >= 0.01 ? vn(e, 3) : vn(e, 4);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const PAPER = "#fbf8f1";
  const SUP = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
  const sci = x => { const k = Math.floor(Math.log10(x) + 1e-9), m = x / 10 ** k; return (Math.abs(m - 1) < 0.05 ? "" : vn(m, 1) + "·") + "10" + String(k).split("").map(c => SUP[c]).join(""); };
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.draw(C.ctx, C.w, C.h); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h); } });
    fit(); C.resize(); return C;
  }
  const pos = (cv, e) => { const R = cv.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; };
  const seg = (ctx, x0, y0, x1, y1, col, lw = 1.5, dash) => { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); };
  const dot = (ctx, x, y, r, fill, stroke) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.4; ctx.stroke(); } };
  // khung nhìn: hình chữ nhật điểm ảnh [l,r]×[t,b] ↔ [x0,x1]×[y0,y1]
  const view = (l, r, t, b, x0, x1, y0, y1) => ({ l, r, t, b, x0, x1, y0, y1,
    X: x => l + (x - x0) / (x1 - x0) * (r - l), Y: y => b - (y - y0) / (y1 - y0) * (b - t),
    ix: p => x0 + (p - l) / (r - l) * (x1 - x0) });
  const around = (V, cx, cy, wx, wy) => view(V.l, V.r, V.t, V.b, cx - wx, cx + wx, cy - wy, cy + wy);
  // khoảng giá trị của f trên một cột điểm ảnh; rng(x1,x2) cho các hàm dao động nhanh
  function colRange(F, x1, x2) {
    if (F.rng) { const r = F.rng(x1, x2); if (r) return r; }
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i <= 4; i++) { const v = F.f(x1 + (x2 - x1) * i / 4); if (isFinite(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }
    return lo <= hi ? [lo, hi] : null;
  }
  // vẽ đồ thị theo từng cột điểm ảnh, tách tại các điểm gián đoạn F.br
  function plot(ctx, V, F, col, lw = 2, xa = V.x0, xb = V.x1) {
    const cuts = [xa, ...(F.br || []).filter(c => c > xa && c < xb), xb];
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = "round";
    for (let k = 0; k + 1 < cuts.length; k++) {
      const pa = V.X(cuts[k]), pb = V.X(cuts[k + 1]); let last = null; ctx.beginPath();
      for (let p = pa; p < pb; p += 1) {
        const x1 = Math.max(V.ix(p), cuts[k] + 1e-12), x2 = Math.min(V.ix(Math.min(p + 1, pb)), cuts[k + 1] - 1e-12);
        if (!(x2 > x1)) continue;
        const r = colRange(F, x1, x2); if (!r) { last = null; continue; }
        let a = clamp(V.Y(r[1]), -4000, 4000), b = clamp(V.Y(r[0]), -4000, 4000);
        if (last !== null && Math.abs(b - last) < Math.abs(a - last)) [a, b] = [b, a];
        if (last === null) ctx.moveTo(p, a); else ctx.lineTo(p, a);
        if (Math.abs(b - a) > 0.8) ctx.lineTo(p, b);
        last = b;
      }
      ctx.stroke();
    }
  }
  const clipRect = (ctx, rects) => { ctx.save(); ctx.beginPath(); rects.forEach(([x, y, w, h]) => ctx.rect(x, y, w, h)); ctx.clip(); };
  // dải ε (ngang) và δ (dọc) quanh (a, L)
  function bands(ctx, V, a, L, e, d, { box = true } = {}) {
    const yt = V.Y(L + e), yb = V.Y(L - e), xl = V.X(a - d), xr = V.X(a + d);
    ctx.fillStyle = rgba(COL.c2, 0.13); ctx.fillRect(V.l, yt, V.r - V.l, yb - yt);
    seg(ctx, V.l, yt, V.r, yt, COL.c2, 1.3, [6, 4]); seg(ctx, V.l, yb, V.r, yb, COL.c2, 1.3, [6, 4]);
    ctx.fillStyle = rgba(COL.c1, 0.12); ctx.fillRect(xl, V.t, xr - xl, V.b - V.t);
    seg(ctx, xl, V.t, xl, V.b, COL.c1, 1.3); seg(ctx, xr, V.t, xr, V.b, COL.c1, 1.3);
    if (box) { ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.6; ctx.strokeRect(xl, yt, xr - xl, yb - yt); }
    seg(ctx, V.l, V.Y(L), V.r, V.Y(L), rgba(COL.c3, 0.8), 1.2);
    return { yt, yb, xl, xr };
  }
  // đồ thị trong dải δ: xanh lá nếu trong hộp, đỏ nếu thò ra
  function judged(ctx, V, F, a, L, e, d, lw = 2.6) {
    const B = { yt: V.Y(L + e), yb: V.Y(L - e), xl: V.X(a - d), xr: V.X(a + d) };
    clipRect(ctx, [[B.xl, V.t - 50, B.xr - B.xl, V.b - V.t + 100]]); plot(ctx, V, F, COL.c3, lw, a - d, a + d); ctx.restore();
    clipRect(ctx, [[B.xl, -9999, B.xr - B.xl, B.yt + 9999], [B.xl, B.yb, B.xr - B.xl, 99999]]); plot(ctx, V, F, COL.red, lw, a - d, a + d); ctx.restore();
  }
  function frame(ctx, V) { ctx.save(); ctx.beginPath(); ctx.rect(V.l, V.t, V.r - V.l, V.b - V.t); ctx.clip(); }
  function axesXY(ctx, V) {
    if (V.y0 < 0 && V.y1 > 0) seg(ctx, V.l, V.Y(0), V.r, V.Y(0), COL.axis, 1);
    if (V.x0 < 0 && V.x1 > 0) seg(ctx, V.X(0), V.t, V.X(0), V.b, COL.axis, 1);
  }
  // δ lớn nhất bằng dò số (cho hàm trơn): bước đều rồi chia đôi
  function dmaxNum(f, a, L, e, R) {
    const side = s => { const n = 2000, h = R / n; let prev = 0;
      for (let i = 1; i <= n; i++) { const d = i * h; if (Math.abs(f(a + s * d) - L) >= e) { let lo = prev, hi = d;
        for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (Math.abs(f(a + s * m) - L) >= e) hi = m; else lo = m; } return lo; } prev = d; }
      return R; };
    return Math.min(side(1), side(-1));
  }
  const bisect = (g, lo, hi) => { for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (g(m)) hi = m; else lo = m; } return (lo + hi) / 2; };
  const SIN_INV = { f: x => Math.sin(1 / x), br: [0], rng: (x1, x2) => (x1 * x2 <= 0 || Math.abs(1 / x1 - 1 / x2) > TAU) ? [-1, 1] : null };
  const XSIN_INV = { f: x => x === 0 ? 0 : x * Math.sin(1 / x), br: [0],
    rng: (x1, x2) => { const m = Math.max(Math.abs(x1), Math.abs(x2)); return (x1 * x2 <= 0 || Math.abs(1 / x1 - 1 / x2) > TAU) ? [-m, m] : null; } };

  /* ---------- 1. dải ε và chỉ số N ---------- */
  (() => {
    const SEQ = {
      alt: { f: n => 1 + (-1) ** n / n, L: 1, N: e => Math.floor(1 / e + 1e-9) + 1, y: [-0.15, 1.65] },
      sin: { f: n => 1 + Math.sin(n) / n, L: 1, y: [0.55, 1.95], N: e => { let last = 0; for (let n = 1; n <= Math.ceil(1 / e) + 1; n++) if (Math.abs(Math.sin(n)) / n >= e) last = n; return last + 1; } },
      sqrt: { f: n => 1 - 1 / Math.sqrt(n), L: 1, N: e => Math.floor(1 / e / e + 1e-6) + 1, y: [-0.1, 1.2] },
      div: { f: n => (-1) ** n, L: 0, N: () => Infinity, y: [-1.45, 1.45] },
    };
    let key = "alt", e = 0.1, rev = 0;
    canvas("seq-cv", [300, 320], {
      step(dt) { rev = Math.min(1, rev + dt / 1.4); },
      draw(ctx, w, h) {
        const S = SEQ[key], N = S.N(e), nMax = isFinite(N) ? Math.min(20000, Math.max(40, Math.ceil(N * 2.2))) : 60;
        const V0 = view(40, w - 14, 18, h - 34, 0, 1, S.y[0], S.y[1]), lg = Math.log(nMax + 1);
        const X = n => V0.l + (V0.r - V0.l) * Math.log(n) / lg, Y = V0.Y;
        // trục log của n
        seg(ctx, V0.l, V0.b, V0.r, V0.b, COL.axis, 1);
        for (let k = 1; k <= nMax; k *= 10) { const x = X(k); seg(ctx, x, V0.b, x, V0.b + 5, COL.axis, 1); label(ctx, String(k), x, V0.b + 17, { align: "center", size: 11, color: COL.muted }); }
        label(ctx, "n (thang log)", V0.r, V0.b + 30, { align: "right", size: 11, color: COL.muted });
        const yt = Y(S.L + e), yb = Y(S.L - e);
        ctx.fillStyle = rgba(COL.c2, 0.14); ctx.fillRect(V0.l, yt, V0.r - V0.l, yb - yt);
        seg(ctx, V0.l, yt, V0.r, yt, COL.c2, 1.3, [6, 4]); seg(ctx, V0.l, yb, V0.r, yb, COL.c2, 1.3, [6, 4]);
        seg(ctx, V0.l, Y(S.L), V0.r, Y(S.L), COL.c3, 1.4);
        label(ctx, "L = " + S.L, V0.l - 6, Y(S.L) + 4, { align: "right", size: 12, weight: 700, color: COL.c3 });
        if (yb - yt > 34) label(ctx, "L + ε", V0.l - 6, yt + 4, { align: "right", size: 10, color: COL.c2 }); if (yb - yt > 34) label(ctx, "L − ε", V0.l - 6, yb + 4, { align: "right", size: 10, color: COL.c2 });
        if (isFinite(N)) { const x = X(N); ctx.fillStyle = rgba(COL.c4, 0.07); ctx.fillRect(x, V0.t, V0.r - x, V0.b - V0.t);
          seg(ctx, x, V0.t, x, V0.b, COL.c4, 2); label(ctx, "N = " + N, x + 6, V0.t + 12, { size: 13, weight: 700, color: COL.c4 }); }
        const shown = Math.floor(Math.exp(lg * rev)), big = nMax > 300;
        for (let n = 1; n <= Math.min(nMax, shown); n++) {
          const v = S.f(n), ok = Math.abs(v - S.L) < e, x = X(n), y = Y(v), tail = n >= N, col = tail ? COL.c3 : ok ? COL.c1 : COL.red;
          if (big && n > 60) { ctx.fillStyle = col; ctx.fillRect(x - 1, y - 1, 2.2, 2.2); }
          else dot(ctx, x, y, n > 25 ? 3 : 4.2, col);
        }
        const msg = isFinite(N) ? `ε = ${fe(e)} → N = ${N}: từ số hạng thứ ${N} trở đi, mọi số hạng đều nằm trong dải` : `ε = ${fe(e)}: vô số số hạng nằm ngoài dải, không có N nào`;
        setHTML($("w1-stat"), msg);
      },
    });
    btnGroup("#w-seq [data-s]", "s", v => { key = v; rev = 0; });
    bindRange("w1-e", x => fe(10 ** x), v => { e = 10 ** v; rev = Math.max(rev, 0.75); });
  })();

  /* ---------- 2. hộp ε–δ ---------- */
  (() => {
    const FN = {
      sq: { f: x => x * x, a: 2, L: 4, W: [2.2, 4.4], dmax: e => Math.sqrt(4 + e) - 2, dp: e => Math.min(1, e / 5), dt: "min(1, ε/5)" },
      lin: { f: x => 3 * x - 1, a: 1, L: 2, W: [1.5, 4.4], dmax: e => e / 3, dp: e => e / 3, dt: "ε/3" },
      sinc: { f: x => x === 0 ? 1 : Math.sin(x) / x, a: 0, L: 1, hole: true, W: [7, 1.6], dt: "√(6ε)", dp: e => Math.sqrt(6 * e),
        dmax: e => bisect(d => 1 - Math.sin(d) / d >= e, 1e-9, PI) },
      xsin: { ...XSIN_INV, a: 0, L: 0, hole: true, W: [0.7, 0.7], dt: "ε", dp: e => e,
        dmax: e => { let x = e; while (x < 1) { if (Math.abs(x * Math.sin(1 / x)) >= e) return bisect(t => Math.abs(t * Math.sin(1 / t)) >= e, x - Math.max(x * x / 12, 1e-7), x); x += Math.max(x * x / 12, 1e-7); } return 1; } },
    };
    let key = "sq", e = 0.5, auto = false, at = 0, cache = {}, wx = 2.2, wy = 4.4;
    const el = $("w2-e"), out = $("w2-e-out"), bt = $("w2-auto");
    const D = (F, e) => { const k = key + ":" + e.toFixed(6); if (!(k in cache)) cache[k] = F.dmax(e); return cache[k]; };
    canvas("lim-cv", [340, 380], {
      step(dt) {
        const F = FN[key];
        if (auto) { at += dt; const T = 7; if (at > T + 1.2) at = 0; e = 10 ** (-2 * Math.min(at, T) / T); el.value = Math.log10(e); out.textContent = fe(e); }
        const d = D(F, e), tx = auto ? Math.max(2.8 * d, 1e-4) : F.W[0], ty = auto ? 2.8 * e : F.W[1], k = Math.min(1, dt * 4);
        wx = Math.exp(lerp(Math.log(wx), Math.log(tx), k)); wy = Math.exp(lerp(Math.log(wy), Math.log(ty), k));
      },
      draw(ctx, w, h) {
        const F = FN[key], d = D(F, e), dp = F.dp(e), V = around(view(14, w - 14, 14, h - 26, 0, 1, 0, 1), F.a, F.L, wx, wy);
        frame(ctx, V); axesXY(ctx, V);
        const B = bands(ctx, V, F.a, F.L, e, d);
        if (key === "xsin") { seg(ctx, V.X(-1), V.Y(-1), V.X(1), V.Y(1), COL.faint, 1, [4, 4]); seg(ctx, V.X(-1), V.Y(1), V.X(1), V.Y(-1), COL.faint, 1, [4, 4]); }
        plot(ctx, V, F, rgba(COL.ink, 0.55), 1.8);
        judged(ctx, V, F, F.a, F.L, e, d);
        const pl = V.X(F.a - dp), pr = V.X(F.a + dp);
        seg(ctx, pl, V.t, pl, V.b, COL.c1, 2, [3, 4]); seg(ctx, pr, V.t, pr, V.b, COL.c1, 2, [3, 4]);
        if (F.hole) dot(ctx, V.X(F.a), V.Y(F.L), 4.5, PAPER, COL.ink);
        ctx.restore();
        label(ctx, "a = " + F.a, V.X(F.a), h - 8, { align: "center", size: 12, weight: 700, color: COL.c1 });
        label(ctx, "ε", V.r - 4, B.yt - 5, { align: "right", size: 14, weight: 700, italic: true, color: COL.c2 });
        label(ctx, "L = " + F.L, V.l + 4, V.Y(F.L) - 6, { size: 12, weight: 700, color: COL.c3 });
        setHTML($("w2-stat"), `ε = ${fe(e)} · δ lớn nhất ≈ ${fe(d)} · δ của lời giải = ${F.dt} = ${fe(dp)}`);
      },
    });
    btnGroup("#w-lim [data-f]", "f", v => { key = v; });
    bindRange("w2-e", x => fe(10 ** x), v => { e = 10 ** v; });
    bt.addEventListener("click", () => { auto = !auto; at = 0; bt.classList.toggle("on", auto); bt.textContent = auto ? "Dừng" : "Thu nhỏ dần"; });
    el.addEventListener("input", () => { if (auto) { auto = false; bt.classList.remove("on"); bt.textContent = "Thu nhỏ dần"; } });
  })();

  /* ---------- 3. trò chơi ε–δ ---------- */
  (() => {
    const SCH = [1.2, 0.6, 0.3, 0.15, 0.08, 0.04, 0.02];
    const G = {
      smooth: { f: x => 0.5 * x * x + 0.5, a: 1, L: 1, k: 1, dmax: e => Math.sqrt(1 + 2 * e) - 1 },
      jump: { f: x => x < 0 ? -0.5 + 0.3 * x : 0.5 + 0.3 * x, br: [0], a: 0, L: 0, k: 1, dmax: e => e > 0.5 ? (e - 0.5) / 0.3 : 0 },
      osc: { ...SIN_INV, a: 0, L: 0, k: 0.6, dmax: e => e > 1 ? 99 : 0,
        bad: d => { const k = Math.max(0, Math.ceil((1 / (0.8 * d) - PI / 2) / TAU)); return 1 / (PI / 2 + TAU * k); } },
    };
    let key = "smooth", idx = 0, d = 0.5, phase = "pick", t = 0, xbad = null, wx = 1, wy = 1, V = null;
    const eps = () => SCH[idx];
    const start = () => { const F = G[key], wy0 = clamp(3.2 * eps(), 0.05, 1.6); d = wy0 * F.k * 0.55; phase = "pick"; xbad = null; };
    const C = canvas("game-cv", [340, 380], {
      step(dt) {
        const F = G[key], ty = clamp(3.2 * eps(), 0.05, 1.6), tx = ty * F.k, k = Math.min(1, dt * 4);
        wx = Math.exp(lerp(Math.log(wx), Math.log(tx), k)); wy = Math.exp(lerp(Math.log(wy), Math.log(ty), k));
        if (phase === "sweep") { t += dt / 1.4; const x = F.a - d + 2 * d * Math.min(t, 1);
          if (xbad !== null && x >= xbad) { t = (xbad - F.a + d) / (2 * d); phase = "lost"; }
          else if (t >= 1) phase = idx === SCH.length - 1 ? "champ" : "won"; }
      },
      draw(ctx, w, h) {
        const F = G[key], e = eps(); V = around(view(14, w - 14, 34, h - 22, 0, 1, 0, 1), F.a, F.L, wx, wy);
        frame(ctx, V); axesXY(ctx, V);
        bands(ctx, V, F.a, F.L, e, d);
        plot(ctx, V, F, rgba(COL.ink, 0.7), 2);
        if (phase !== "pick") judged(ctx, V, F, F.a, F.L, e, d, 3);
        if (F.br) { const yl = F.f(-1e-9), yr = F.f(0); dot(ctx, V.X(0), V.Y(yl), 4, PAPER, COL.ink); dot(ctx, V.X(0), V.Y(yr), 4, COL.ink); }
        if (phase !== "pick") { const x = phase === "lost" ? xbad : F.a - d + 2 * d * Math.min(t, 1), y = F.f(x), bad = phase === "lost";
          seg(ctx, V.X(x), V.Y(F.L), V.X(x), V.Y(y), bad ? COL.red : COL.c3, 2);
          dot(ctx, V.X(x), clamp(V.Y(y), V.t - 10, V.b + 10), 6.5, bad ? COL.red : COL.ink, PAPER); }
        dot(ctx, V.X(F.a), V.Y(F.L), 4.5, PAPER, COL.c3);
        ctx.restore();
        // dòng trạng thái trên cùng
        const msg = { pick: ["Kéo ngang để chọn δ, xong bấm Kiểm tra", COL.ink], sweep: ["Đang kiểm tra…", COL.muted],
          won: ["Bạn thắng vòng này! Bấm Vòng sau để chơi tiếp.", COL.c3], lost: [`Thua rồi: tại x = ${xbad === null ? "" : vn(xbad, 4)}, f(x) lọt ra ngoài dải ε`, COL.red],
          champ: ["Qua cả 7 vòng! Đây mới là dấu hiệu, chưa phải chứng minh.", COL.c3] }[phase];
        label(ctx, msg[0], w / 2, 22, { align: "center", size: w < 560 ? 12 : 14, weight: 700, color: msg[1] });
        setHTML($("w3-stat"), `vòng ${idx + 1}/${SCH.length} · ε = ${fe(e)} · δ = ${fe(d)}`);
      },
    });
    const cv = C.cv; MML.grabTouch(cv); cv.style.cursor = "ew-resize"; let drag = false;
    const setD = ev => { if (!V) return; const [px] = pos(cv, ev); d = clamp(Math.abs(V.ix(px) - G[key].a), 1e-5, wx * 0.98); if (phase !== "sweep") { phase = "pick"; xbad = null; } };
    cv.addEventListener("pointerdown", ev => { drag = true; cv.setPointerCapture(ev.pointerId); setD(ev); });
    cv.addEventListener("pointermove", ev => { if (drag) setD(ev); });
    cv.addEventListener("pointerup", () => drag = false); cv.addEventListener("pointercancel", () => drag = false);
    $("w3-check").addEventListener("click", () => { if (phase === "sweep") return; const F = G[key], dm = F.dmax(eps());
      xbad = d < dm ? null : F.bad ? F.bad(d) : F.a + (dm > 0 ? dm + (d - dm) / 2 : d / 2); t = 0; phase = "sweep"; });
    $("w3-next").addEventListener("click", () => { if (phase === "won") { idx++; start(); } });
    $("w3-reset").addEventListener("click", () => { idx = 0; start(); });
    btnGroup("#w-game [data-g]", "g", v => { key = v; idx = 0; start(); });
    start();
  })();

  /* ---------- 4. phóng to sin(1/x) ---------- */
  (() => {
    let key = "sin", t = 0, run = true;
    const bt = $("w4-play");
    canvas("zoom-cv", [300, 340], {
      step(dt) { if (!run) return; t += dt; if (2.5 ** -t < 2e-6) t = 0; },
      draw(ctx, w, h) {
        const W = 2.5 ** -t, sc = key === "sin" ? 1.5 : 1.5 * W, V = view(14, w - 14, 14, h - 26, -W, W, -sc, sc);
        frame(ctx, V); axesXY(ctx, V);
        if (key === "sin") { const e = 0.5; ctx.fillStyle = rgba(COL.c2, 0.13); ctx.fillRect(V.l, V.Y(e), V.r - V.l, V.Y(-e) - V.Y(e));
          seg(ctx, V.l, V.Y(e), V.r, V.Y(e), COL.c2, 1.3, [6, 4]); seg(ctx, V.l, V.Y(-e), V.r, V.Y(-e), COL.c2, 1.3, [6, 4]);
          label(ctx, "dải ε = 0,5 quanh L = 0", V.r - 6, V.Y(e) - 6, { align: "right", size: 11, weight: 700, color: COL.c2 }); }
        else { seg(ctx, V.X(-W), V.Y(-W), V.X(W), V.Y(W), COL.c4, 1.4, [5, 4]); seg(ctx, V.X(-W), V.Y(W), V.X(W), V.Y(-W), COL.c4, 1.4, [5, 4]);
          label(ctx, "y = x", V.r - 6, V.Y(W) + 16, { align: "right", size: 11, weight: 700, color: COL.c4 }); label(ctx, "y = −x", V.r - 6, V.Y(-W) - 8, { align: "right", size: 11, weight: 700, color: COL.c4 }); }
        plot(ctx, V, key === "sin" ? SIN_INV : XSIN_INV, COL.c1, 1.6);
        ctx.restore();
        label(ctx, "−" + sci(W), V.l + 2, h - 8, { size: 11, color: COL.muted }); label(ctx, sci(W), V.r - 2, h - 8, { align: "right", size: 11, color: COL.muted });
        label(ctx, "0", V.X(0), h - 8, { align: "center", size: 11, color: COL.muted });
        setHTML($("w4-stat"), `cửa sổ x ∈ (−${sci(W)}, ${sci(W)}) · phóng ${sci(1 / W)} lần` + (key === "sin" ? " · vẫn phủ kín đoạn [−1, 1]" : ` · biên độ ≤ ${sci(W)}`));
      },
    });
    btnGroup("#w-zoom [data-z]", "z", v => { key = v; t = 0; });
    bt.addEventListener("click", () => { run = !run; bt.textContent = run ? "Dừng" : "Chạy"; });
    $("w4-reset").addEventListener("click", () => { t = 0; });
  })();

  /* ---------- 5. mẹo ε/2 ---------- */
  (() => {
    const a = 1, f = x => x * x, g = x => Math.sin(3 * x), L = f(a), M = g(a);
    const FF = { f }, GG = { f: g }, SS = { f: x => f(x) + g(x) };
    let e = 0.4, t = 0, d1 = 0, d2 = 0;
    const upd = () => { d1 = dmaxNum(f, a, L, e / 2, 1); d2 = dmaxNum(g, a, M, e / 2, 1); };
    upd();
    canvas("sum-cv", [600, 400], {
      step(dt) { t += dt; },
      draw(ctx, w, h) {
        const nar = w < 560, d = Math.min(d1, d2), wx = 4 * d, wy = 2.2 * e, x = a + 0.96 * d * Math.sin(t * 1.4);
        const P = [[FF, L, e / 2, d1, COL.c4, "f(x) = x²", "ε/2", "δ₁"], [GG, M, e / 2, d2, COL.c5, "g(x) = sin 3x", "ε/2", "δ₂"], [SS, L + M, e, d, COL.ink, "f + g", "ε", ""]];
        const barH = nar ? 92 : 96, gap = 14, top = 8, ph = nar ? (h - barH - top - 2 * gap) / 3 : h - barH - top, pw = nar ? w - 20 : (w - 20 - 2 * gap) / 3;
        P.forEach(([F, c, ee, dd, col, name, eName, dName], i) => {
          const l = nar ? 10 : 10 + i * (pw + gap), tp = nar ? top + i * (ph + gap) : top, V = around(view(l, l + pw, tp + 18, tp + ph - 4, 0, 1, 0, 1), a, c, wx, wy);
          ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.strokeRect(V.l, V.t, V.r - V.l, V.b - V.t);
          label(ctx, name, l + 2, tp + 12, { size: 12, weight: 700, color: col });
          label(ctx, "dải " + eName, l + pw - 2, tp + 12, { align: "right", size: 11, weight: 700, color: COL.c2 });
          frame(ctx, V); bands(ctx, V, a, c, ee, d);
          if (dName) { seg(ctx, V.X(a - dd), V.t, V.X(a - dd), V.b, COL.c1, 1.2, [3, 4]); seg(ctx, V.X(a + dd), V.t, V.X(a + dd), V.b, COL.c1, 1.2, [3, 4]);
            label(ctx, dName, V.X(a + dd) + 3, V.b - 6, { size: 11, weight: 700, color: COL.c1 }); }
          plot(ctx, V, F, col, 2.2);
          const y = F.f(x); seg(ctx, V.X(x), V.Y(c), V.X(x), V.Y(y), COL.red, 2.2); dot(ctx, V.X(x), V.Y(y), 5, col, PAPER);
          ctx.restore();
        });
        // thanh chồng sai số
        const by = h - barH + 34, bl = 20, bw = w - 40, s = bw / e, ef = Math.abs(f(x) - L), eg = Math.abs(g(x) - M);
        label(ctx, "tổng hai sai số |f(x) − L| + |g(x) − M|, so với ε", bl, by - 14, { size: 12, weight: 700, color: COL.ink });
        ctx.fillStyle = rgba(COL.c2, 0.12); ctx.fillRect(bl, by, bw, 22); ctx.strokeStyle = COL.c2; ctx.lineWidth = 1.4; ctx.strokeRect(bl, by, bw, 22);
        seg(ctx, bl + bw / 2, by - 4, bl + bw / 2, by + 26, COL.c2, 1.2, [3, 3]);
        ctx.fillStyle = COL.c4; ctx.fillRect(bl, by + 4, ef * s, 14); ctx.fillStyle = COL.c5; ctx.fillRect(bl + ef * s, by + 4, eg * s, 14);
        label(ctx, "ε/2", bl + bw / 2, by + 40, { align: "center", size: 11, color: COL.c2 }); label(ctx, "ε", bl + bw, by + 40, { align: "right", size: 12, weight: 700, color: COL.c2 });
        label(ctx, `${fe(ef)} + ${fe(eg)} = ${fe(ef + eg)}`, bl, by + 40, { size: 11, weight: 700, color: COL.ink });
        setHTML($("w5-stat"), `δ₁ = ${fe(d1)} · δ₂ = ${fe(d2)} · δ = min = ${fe(d)}`);
      },
    });
    bindRange("w5-e", x => fe(10 ** x), v => { e = 10 ** v; upd(); });
  })();

  /* ---------- 6. liên tục đều ---------- */
  (() => {
    const U = {
      inv: { f: x => 1 / x, A: [0.15, 2], y: [0, 7.5], br: [0], d: (a, e) => a * a * e / (1 + a * e), inf: () => 0, infT: "δ(a) → 0 khi a → 0: không có δ dùng chung" },
      sqrt: { f: x => Math.sqrt(Math.max(0, x)), A: [0, 2], y: [-0.1, 1.7], d: (a, e) => { const s = Math.sqrt(a); return s > e ? 2 * e * s - e * e : 2 * e * s + e * e; },
        inf: e => e * e, infT: "δ = ε² dùng được tại mọi điểm" },
      sq: { f: x => x * x, A: [0, 2], y: [-0.2, 4.6], d: (a, e) => Math.sqrt(a * a + e) - a, inf: e => Math.sqrt(4 + e) - 2, infT: "δ nhỏ nhất tại a = 2, vẫn là số dương" },
    };
    let key = "inv", e = 0.3, u = 0.5, sweep = false, st = 0;
    const el = $("w6-a"), out = $("w6-a-out"), bt = $("w6-sweep");
    const aOf = () => { const A = U[key].A; return A[0] + (A[1] - A[0]) * u; };
    canvas("unif-cv", [440, 420], {
      step(dt) { if (sweep) { st += dt; u = 0.5 - 0.5 * Math.cos(st * TAU / 6); el.value = u; out.textContent = vn(aOf(), 2); } },
      draw(ctx, w, h) {
        const F = U[key], a = aOf(), fa = F.f(a), d = F.d(a, e), A = F.A, xr = 2.1;
        const V = view(34, w - 12, 10, h * 0.58, -0.05, xr, F.y[0], F.y[1]);
        frame(ctx, V); axesXY(ctx, V);
        bands(ctx, V, a, fa, e, d);
        plot(ctx, V, F, rgba(COL.ink, 0.6), 1.8, key === "inv" ? 0.12 : 0, 2);
        judged(ctx, V, F, a, fa, e, d);
        dot(ctx, V.X(a), V.Y(fa), 5, COL.c1, PAPER);
        ctx.restore();
        // đường δ(a)
        const dm = Math.max(...Array.from({ length: 50 }, (_, i) => F.d(A[0] + (A[1] - A[0]) * i / 49, e))) * 1.15;
        const W = view(34, w - 12, h * 0.66, h - 24, -0.05, xr, 0, dm);
        seg(ctx, W.l, W.b, W.r, W.b, COL.axis, 1); seg(ctx, W.X(0), W.t, W.X(0), W.b, COL.axis, 1);
        label(ctx, "δ(a)", W.l - 4, W.t + 10, { align: "right", size: 12, weight: 700, italic: true, color: COL.c1 });
        [0, 0.5, 1, 1.5, 2].forEach(v => label(ctx, vn(v, 1), W.X(v), W.b + 15, { align: "center", size: 10, color: COL.muted }));
        const lo = key === "inv" ? 0.004 : A[0];
        ctx.beginPath(); for (let i = 0; i <= 500; i++) { const x = lo + (A[1] - lo) * i / 500, y = W.Y(F.d(x, e)); i ? ctx.lineTo(W.X(x), y) : ctx.moveTo(W.X(x), y); }
        ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.2; ctx.stroke();
        const inf = F.inf(e);
        if (inf > 0) { seg(ctx, W.X(A[0]), W.Y(inf), W.X(A[1]), W.Y(inf), COL.c3, 1.6, [5, 4]); }
        else dot(ctx, W.X(0), W.b, 4.5, COL.red);
        label(ctx, F.infT, W.r, W.t + 10, { align: "right", size: 12, weight: 700, color: inf > 0 ? COL.c3 : COL.red });
        seg(ctx, W.X(a), W.b, W.X(a), W.Y(d), rgba(COL.c1, 0.6), 1.2, [3, 3]); dot(ctx, W.X(a), W.Y(d), 5, COL.c1, PAPER);
        setHTML($("w6-stat"), `a = ${vn(a, 2)} · δ lớn nhất tại a = ${fe(d)}`);
      },
    });
    btnGroup("#w-unif [data-u]", "u", v => { key = v; out.textContent = vn(aOf(), 2); });
    bindRange("w6-e", x => vn(x, 2), v => e = v);
    bindRange("w6-a", x => { const A = U[key].A; return vn(A[0] + (A[1] - A[0]) * x, 2); }, v => { u = v; });
    el.addEventListener("input", () => { if (sweep) { sweep = false; bt.classList.remove("on"); bt.textContent = "Quét"; } });
    bt.addEventListener("click", () => { sweep = !sweep; st = Math.acos(clamp(1 - 2 * u, -1, 1)) * 6 / TAU; bt.classList.toggle("on", sweep); bt.textContent = sweep ? "Dừng" : "Quét"; });
  })();

  /* ---------- 7. hội tụ đều ---------- */
  (() => {
    let D = 1, n = 5, e = 0.1, run = false, acc = 0;
    const el = $("w7-n"), out = $("w7-n-out"), bt = $("w7-run");
    canvas("fn-cv", [300, 340], {
      step(dt) { if (!run) return; acc += dt; if (acc > 0.12) { acc = 0; n = n >= 80 ? 1 : n + 1; el.value = n; out.textContent = n; } },
      draw(ctx, w, h) {
        const V = view(34, w - 14, 14, h - 26, -0.03, 1.06, -0.22, 1.22), F = { f: x => x ** n };
        ctx.fillStyle = rgba(COL.c2, 0.14); ctx.fillRect(V.X(0), V.Y(e), V.X(D) - V.X(0), V.Y(-e) - V.Y(e));
        seg(ctx, V.X(0), V.Y(e), V.X(D), V.Y(e), COL.c2, 1.3, [6, 4]); seg(ctx, V.X(0), V.Y(-e), V.X(D), V.Y(-e), COL.c2, 1.3, [6, 4]);
        axesXY(ctx, V);
        if (D < 1) { ctx.fillStyle = rgba(COL.ink, 0.05); ctx.fillRect(V.X(D), V.t, V.r - V.X(D), V.b - V.t); seg(ctx, V.X(D), V.t, V.X(D), V.b, COL.faint, 1, [4, 4]); }
        seg(ctx, V.X(0), V.Y(0), V.X(1), V.Y(0), COL.c3, 2.4);
        dot(ctx, V.X(1), V.Y(0), 4.5, PAPER, COL.c3); dot(ctx, V.X(1), V.Y(1), 4.5, COL.c3);
        label(ctx, "f = lim xⁿ", V.X(0.04), V.Y(0) + 16, { size: 12, weight: 700, color: COL.c3 });
        plot(ctx, V, F, rgba(COL.ink, 0.25), 1.4, 0, 1);
        clipRect(ctx, [[V.X(0), V.Y(e), V.X(D) - V.X(0), V.Y(-e) - V.Y(e)]]); plot(ctx, V, F, COL.c1, 2.6, 0, D); ctx.restore();
        clipRect(ctx, [[V.X(0), -999, V.X(D) - V.X(0), V.Y(e) + 999]]); plot(ctx, V, F, COL.red, 2.8, 0, D); ctx.restore();
        [[0, "0"], [0.5, "0,5"], [0.9, "0,9"], [1, "1"]].forEach(([v, tx]) => label(ctx, tx, V.X(v), h - 8, { align: "center", size: 11, color: COL.muted }));
        label(ctx, "xⁿ, n = " + n, V.X(0.55), V.Y(0.55 ** n) - 10, { size: 12, weight: 700, color: COL.c1 });
        let msg;
        if (D === 1) { const xe = e ** (1 / n); seg(ctx, V.X(xe), V.Y(e), V.X(xe), V.b, COL.red, 1.2, [3, 3]);
          msg = `trên [0, 1): sup |xⁿ − 0| = 1 với mọi n · đồ thị vọt khỏi ống từ x = ε^(1/n) ≈ ${vn(xe, 3)}`; }
        else { const N = Math.floor(Math.log(e) / Math.log(0.9) + 1e-9) + 1;
          msg = `trên [0; 0,9]: sup = 0,9ⁿ = ${vn(0.9 ** n, 3)} · nằm gọn trong ống khi n ≥ N = ${N}`; }
        setHTML($("w7-stat"), msg);
      },
    });
    btnGroup("#w-fn [data-d]", "d", v => { D = +v; });
    bindRange("w7-n", null, v => n = v);
    bindRange("w7-e", x => vn(x, 2), v => e = v);
    bt.addEventListener("click", () => { run = !run; bt.classList.toggle("on", run); bt.textContent = run ? "Dừng" : "Chạy n"; });
    el.addEventListener("input", () => { if (run) { run = false; bt.classList.remove("on"); bt.textContent = "Chạy n"; } });
  })();
});
