/* ==========================================================
   Fourier — tiện ích canvas dùng chung cho 2 bài
   - makeCanvas / register: canvas sắc nét + chỉ chạy khi đang hiện trên màn hình
   - Axes: hệ trục trong một vùng chữ nhật của canvas
   - fft / fft2: biến đổi Fourier nhanh (radix-2)
   ========================================================== */
const FX = (() => {
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const FONT = '-apple-system,BlinkMacSystemFont,"Segoe UI","Helvetica Neue",Arial,sans-serif';
  // bảng màu canvas theo theme (<html data-theme="light|dark|academia">); đổi theme thì COL được cập nhật tại chỗ
  const PALETTES = {
    light: { ink: "#1f2328", muted: "#5d6670", faint: "#e8e5de", line: "#d9d5cc", grid: "#f0ede7", axis: "#b9b3a8",
      c1: "#2a78d6", c2: "#e0782b", c3: "#2fa36b", c4: "#8b5cf6", c5: "#0f9b8e", red: "#d64545", gold: "#b8890b" },
    dark: { ink: "#e8edff", muted: "#9aa8cc", faint: "#1f2b4d", line: "#2b3a66", grid: "#141d38", axis: "#3a4a7a",
      c1: "#4cc9f0", c2: "#ffa94d", c3: "#5be37d", c4: "#b794ff", c5: "#2ee6c5", red: "#ff5d8f", gold: "#ffd84d" },
    academia: { ink: "#2e2418", muted: "#6b5a43", faint: "#e3d6b8", line: "#cbb891", grid: "#eee3cb", axis: "#b3a07a",
      c1: "#2f5d8a", c2: "#b25a1e", c3: "#4f7a3a", c4: "#6f4a8e", c5: "#2f7f73", red: "#a3352b", gold: "#9a7212" },
  };
  const COL = {}; let theme = "light";
  function applyTheme(t) { theme = PALETTES[t] ? t : "light"; Object.assign(COL, PALETTES[theme]); }
  applyTheme(document.documentElement.dataset.theme);
  addEventListener("themechange", e => applyTheme(e.detail));
  const PI = Math.PI, TAU = 2 * PI;

  /* ---------- canvas + vòng lặp ---------- */
  const demos = [];
  function makeCanvas(cv) {
    const o = { cv, ctx: cv.getContext("2d"), w: 0, h: 0 };
    o.resize = () => { const r = cv.getBoundingClientRect(); o.w = Math.max(10, r.width); o.h = Math.max(10, r.height);
      cv.width = Math.round(o.w * DPR); cv.height = Math.round(o.h * DPR); o.ctx.setTransform(DPR, 0, 0, DPR, 0, 0); };
    o.resize(); return o;
  }
  let started = false, lastT = 0;
  function loop(now) {
    const dt = Math.min(0.05, lastT ? (now - lastT) / 1000 : 0.016); lastT = now;
    for (const d of demos) if (d.visible && !d.paused) { try { d.step(dt, now / 1000); } catch (e) { console.error(e); } }
    requestAnimationFrame(loop);
  }
  function register(el, d) {
    d.visible = false; demos.push(d);
    new IntersectionObserver(es => es.forEach(e => d.visible = e.isIntersecting), { rootMargin: "120px" }).observe(el);
    if (!started) { started = true; requestAnimationFrame(loop); }
    return d;
  }
  let rT, rW = innerWidth; addEventListener("resize", e => { if (e.isTrusted && innerWidth === rW) return; rW = innerWidth; clearTimeout(rT); rT = setTimeout(() => demos.forEach(d => d.resize && d.resize()), 120); });

  /* ---------- vẽ ---------- */
  function arrow(ctx, x, y, dx, dy, col, lw = 1.5, head = 6) {
    const L = Math.hypot(dx, dy); if (L < 0.8) return;
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw;
    const ex = x + dx, ey = y + dy; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
    const a = Math.atan2(dy, dx), hs = Math.min(head, L * 0.5);
    ctx.beginPath(); ctx.moveTo(ex + Math.cos(a), ey + Math.sin(a));
    ctx.lineTo(ex - hs * Math.cos(a - 0.5), ey - hs * Math.sin(a - 0.5)); ctx.lineTo(ex - hs * Math.cos(a + 0.5), ey - hs * Math.sin(a + 0.5));
    ctx.closePath(); ctx.fill();
  }
  function label(ctx, txt, x, y, { color = COL.muted, size = 12, weight = 400, italic = false, align = "left", base = "alphabetic" } = {}) {
    ctx.fillStyle = color; ctx.font = `${italic ? "italic " : ""}${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base;
    ctx.fillText(txt, x, y); ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  }
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };

  function niceStep(raw) { const p = 10 ** Math.floor(Math.log10(raw)), f = raw / p; return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p; }
  function autoTicks(a, b, n) { const st = niceStep((b - a) / n), out = []; for (let v = Math.ceil(a / st - 1e-9) * st; v <= b + 1e-9; v += st) out.push(+v.toFixed(6)); return out; }
  const MINUS = "−";
  function piTicks(a, b, step = PI / 2) {
    const out = []; for (let k = Math.ceil(a / step - 1e-9); k * step <= b + 1e-9; k++) {
      const q = k * step / PI, s = q < 0 ? MINUS : "", m = Math.abs(q);
      let t = m === 0 ? "0" : m === 1 ? "π" : Number.isInteger(m) ? m + "π" : Number.isInteger(m * 2) ? (m * 2 === 1 ? "π/2" : (m * 2) + "π/2") : m.toFixed(2) + "π";
      out.push([k * step, m === 0 ? "0" : s + t]); }
    return out;
  }
  const fmtNum = v => (Math.abs(v) < 1e-9 ? "0" : (Math.round(v * 100) / 100).toString().replace("-", MINUS));

  class Axes {
    constructor(o) { Object.assign(this, { x0: -1, x1: 1, y0: -1, y1: 1, pad: [12, 12, 24, 38], xticks: null, yticks: null, xlabel: "", ylabel: "", rect: null, xgrid: false }, o); }
    layout(C) { const r = this.rect ? this.rect(C) : { x: 0, y: 0, w: C.w, h: C.h }, [t, rr, b, l] = this.pad;
      this.L = r.x + l; this.T = r.y + t; this.W = Math.max(10, r.w - l - rr); this.H = Math.max(10, r.h - t - b); return this; }
    X(v) { return this.L + (v - this.x0) / (this.x1 - this.x0) * this.W; }
    Y(v) { return this.T + this.H - (v - this.y0) / (this.y1 - this.y0) * this.H; }
    invX(px) { return this.x0 + (px - this.L) / this.W * (this.x1 - this.x0); }
    invY(py) { return this.y0 + (this.T + this.H - py) / this.H * (this.y1 - this.y0); }
    ticks(t, a, b, n) { const arr = typeof t === "function" ? t(a, b) : t || autoTicks(a, b, n); return arr.map(v => Array.isArray(v) ? v : [v, fmtNum(v)]); }
    draw(ctx) {
      const { L, T, W, H } = this; ctx.save(); ctx.lineWidth = 1;
      for (const [v, s] of this.ticks(this.yticks, this.y0, this.y1, 4)) { const y = Math.round(this.Y(v)) + 0.5;
        ctx.strokeStyle = Math.abs(v) < 1e-12 ? COL.axis : COL.grid; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(L + W, y); ctx.stroke();
        label(ctx, s, L - 6, y + 4, { size: 11, align: "right" }); }
      for (const [v, s] of this.ticks(this.xticks, this.x0, this.x1, 8)) { const x = Math.round(this.X(v)) + 0.5;
        if (this.xgrid || Math.abs(v) < 1e-12) { ctx.strokeStyle = Math.abs(v) < 1e-12 ? COL.axis : COL.grid; ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, T + H); ctx.stroke(); }
        label(ctx, s, x, T + H + 15, { size: 11, align: "center" }); }
      ctx.strokeStyle = COL.axis; ctx.beginPath(); ctx.moveTo(L + 0.5, T); ctx.lineTo(L + 0.5, T + H); ctx.stroke();
      if (this.xlabel) label(ctx, this.xlabel, L + W, T + H - 6, { size: 12, align: "right", italic: true });
      if (this.ylabel) label(ctx, this.ylabel, L + 6, T + 12, { size: 12, italic: true });
      ctx.restore();
    }
    clip(ctx) { ctx.save(); ctx.beginPath(); ctx.rect(this.L, this.T - 2, this.W, this.H + 4); ctx.clip(); }
    fn(ctx, f, { color = COL.ink, lw = 2, dash = null, n = 0, alpha = 1, fill = null } = {}) {
      n = n || Math.max(200, this.W | 0); this.clip(ctx); ctx.globalAlpha = alpha; ctx.beginPath();
      for (let i = 0; i <= n; i++) { const x = this.x0 + (this.x1 - this.x0) * i / n, y = f(x), px = this.X(x), py = this.Y(y); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      if (fill) { ctx.lineTo(this.X(this.x1), this.Y(0)); ctx.lineTo(this.X(this.x0), this.Y(0)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
      else { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.lineJoin = "round"; ctx.stroke(); ctx.setLineDash([]); }
      ctx.globalAlpha = 1; ctx.restore();
    }
    poly(ctx, xs, ys, { color = COL.ink, lw = 2, dash = null, alpha = 1, fill = null } = {}) {
      this.clip(ctx); ctx.globalAlpha = alpha; ctx.beginPath();
      for (let i = 0; i < xs.length; i++) { const px = this.X(xs[i]), py = this.Y(ys[i]); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      if (fill) { ctx.lineTo(this.X(xs[xs.length - 1]), this.Y(0)); ctx.lineTo(this.X(xs[0]), this.Y(0)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
      else { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.lineJoin = "round"; ctx.stroke(); ctx.setLineDash([]); }
      ctx.globalAlpha = 1; ctx.restore();
    }
  }

  /* ---------- FFT radix-2 (tại chỗ) ---------- */
  function fft(re, im, inv = false) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit;
      if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = TAU / len * (inv ? 1 : -1), wr = Math.cos(ang), wi = Math.sin(ang), half = len >> 1;
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0;
        for (let k = 0; k < half; k++) { const a = i + k, b = a + half, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
          re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } }
    }
    if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  }
  function fft2(re, im, n, inv = false) {           // ảnh n×n, lưu theo hàng
    const r = new Float64Array(n), c = new Float64Array(n);
    for (let y = 0; y < n; y++) { for (let x = 0; x < n; x++) { r[x] = re[y * n + x]; c[x] = im[y * n + x]; } fft(r, c, inv); for (let x = 0; x < n; x++) { re[y * n + x] = r[x]; im[y * n + x] = c[x]; } }
    for (let x = 0; x < n; x++) { for (let y = 0; y < n; y++) { r[y] = re[y * n + x]; c[y] = im[y * n + x]; } fft(r, c, inv); for (let y = 0; y < n; y++) { re[y * n + x] = r[y]; im[y * n + x] = c[y]; } }
  }

  /* ---------- điều khiển ---------- */
  function btnGroup(sel, attr, cb) { const bs = [...document.querySelectorAll(sel)];
    bs.forEach(b => b.addEventListener("click", () => { bs.forEach(x => x.classList.remove("on")); b.classList.add("on"); cb(b.dataset[attr]); })); }
  function bindRange(id, fmt, cb) { const el = document.getElementById(id), out = document.getElementById(id + "-out");
    const upd = () => { const v = +el.value; if (out) out.textContent = fmt ? fmt(v) : v; cb && cb(v); }; el.addEventListener("input", upd); upd(); return () => +el.value; }

  return { DPR, get theme() { return theme; }, get DARK() { return theme === "dark"; }, FONT, COL, PI, TAU, makeCanvas, register, arrow, label, rgba, Axes, piTicks, autoTicks, fmtNum, fft, fft2, btnGroup, bindRange };
})();
