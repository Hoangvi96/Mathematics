/* ==========================================================
   Navier–Stokes — các mô phỏng tương tác (theme sáng)
   - hero: dòng hạt trôi
   - FieldView: 6 kiểu trường vận tốc + 3 ô divergence
   - acc / conv / pres / visc / force: minh hoạ từng số hạng
   - LBM: đường hầm gió Lattice Boltzmann (D2Q9)
   - Stable Fluids (Stam 1999): bể mực
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  /* ---------- macro KaTeX cho các số hạng có màu ---------- */
  Object.assign(MML.MACROS, {
    "\\crho": "\\htmlClass{sym sym-rho}{\\rho}",
    "\\cdt": "\\htmlClass{sym sym-dt}{\\frac{\\partial \\mathbf u}{\\partial t}}",
    "\\cconv": "\\htmlClass{sym sym-conv}{(\\mathbf u\\cdot\\nabla)\\mathbf u}",
    "\\cp": "\\htmlClass{sym sym-p}{-\\nabla p}",
    "\\cvisc": "\\htmlClass{sym sym-visc}{\\mu\\nabla^2\\mathbf u}",
    "\\cf": "\\htmlClass{sym sym-f}{\\rho\\mathbf f}",
    "\\cdiv": "\\htmlClass{sym sym-div}{\\nabla\\cdot\\mathbf u}",
  });
  MML.init();

  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const FONT = '-apple-system,BlinkMacSystemFont,"Segoe UI","Helvetica Neue",Arial,sans-serif';
  /* bảng màu canvas theo theme (<html data-theme="light|dark|academia">) */
  const PAL = {
    light: { ink: "#1f2328", muted: "#5d6670", faint: "#e8e5de", line: "#d9d5cc", wall: "#9aa1a9",
      c1: "#2a78d6", c2: "#e0782b", c3: "#2fa36b", c4: "#8b5cf6", c5: "#0f9b8e", red: "#d64545", gold: "#b8890b",
      inkRGB: [31, 35, 40], bg: [255, 255, 255], panel: "#eef1f6", box: "rgba(255,255,255,.95)", pool: "#d6e5f8", axis: "#c9c4ba", prof: "#5b3bbf",
      wallRGB: [93, 102, 112], warnBg: "rgba(255,243,234,.95)", warnTx: "#b85b17", red3: [214, 69, 69], blue3: [42, 120, 214],
      stops: [[0, [248, 249, 252]], [0.3, [158, 197, 240]], [0.55, [42, 120, 214]], [0.8, [224, 120, 43]], [1, [214, 69, 69]]], dye: "sub", sat: 72, lit: 46 },
    dark: { ink: "#e8edff", muted: "#9aa8cc", faint: "#1f2b4d", line: "#2b3a66", wall: "#5d6b93",
      c1: "#4cc9f0", c2: "#ffa94d", c3: "#5be37d", c4: "#b794ff", c5: "#2ee6c5", red: "#ff5d8f", gold: "#ffd84d",
      inkRGB: [232, 237, 255], bg: [10, 16, 34], panel: "#1b2647", box: "rgba(16,24,49,.95)", pool: "#12375f", axis: "#3a4a7a", prof: "#d8c8ff",
      wallRGB: [150, 162, 196], warnBg: "rgba(40,26,10,.92)", warnTx: "#ffa94d", red3: [255, 93, 143], blue3: [70, 140, 255],
      stops: [[0, [10, 16, 34]], [0.3, [30, 70, 140]], [0.55, [76, 201, 240]], [0.8, [255, 169, 77]], [1, [255, 93, 143]]], dye: "add", sat: 90, lit: 60 },
    academia: { ink: "#2e2418", muted: "#6b5a43", faint: "#e3d6b8", line: "#cbb891", wall: "#8a7a5c",
      c1: "#2f5d8a", c2: "#b25a1e", c3: "#4f7a3a", c4: "#6f4a8e", c5: "#2f7f73", red: "#a3352b", gold: "#9a7212",
      inkRGB: [46, 36, 24], bg: [252, 248, 238], panel: "#efe5cf", box: "rgba(250,244,229,.95)", pool: "#d9e2e4", axis: "#cbb891", prof: "#4b2d6e",
      wallRGB: [110, 92, 64], warnBg: "rgba(248,232,210,.95)", warnTx: "#8a3a14", red3: [163, 53, 43], blue3: [47, 93, 138],
      stops: [[0, [252, 248, 238]], [0.3, [196, 204, 204]], [0.55, [47, 93, 138]], [0.8, [178, 90, 30]], [1, [163, 53, 43]]], dye: "sub", sat: 60, lit: 40 },
  };
  const COL = {}; let RED, BLUE, BG, SPEED_LUT;
  function applyPal(t) {
    Object.assign(COL, PAL[PAL[t] ? t : "light"]); RED = COL.red3; BLUE = COL.blue3; BG = COL.bg; const S = COL.stops;
    SPEED_LUT = Array.from({ length: 256 }, (_, i) => { const s = i / 255; let k = 1; while (k < S.length - 1 && S[k][0] < s) k++;
      const [s0, a] = S[k - 1], [s1, b] = S[k], t = (s - s0) / (s1 - s0); return a.map((v, j) => v + (b[j] - v) * t); });
  }
  applyPal(document.documentElement.dataset.theme);
  const inkA = a => `rgba(${COL.inkRGB.join(",")},${a})`;
  const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const demos = [];
  addEventListener("themechange", e => { applyPal(e.detail); demos.forEach(d => d.resize && d.resize()); });
  function makeCanvas(cv) {
    const o = { cv, ctx: cv.getContext("2d"), w: 0, h: 0 };
    o.resize = () => { const r = cv.getBoundingClientRect(); o.w = Math.max(10, r.width); o.h = Math.max(10, r.height);
      cv.width = Math.round(o.w * DPR); cv.height = Math.round(o.h * DPR); o.ctx.setTransform(DPR, 0, 0, DPR, 0, 0); };
    o.resize(); return o;
  }
  function register(el, d) {
    d.visible = false; demos.push(d);
    new IntersectionObserver(es => es.forEach(e => d.visible = e.isIntersecting), { rootMargin: "120px" }).observe(el);
  }
  let rT, rW = innerWidth; addEventListener("resize", e => { if (e.isTrusted && innerWidth === rW) return; rW = innerWidth; clearTimeout(rT); rT = setTimeout(() => demos.forEach(d => d.resize && d.resize()), 120); });
  function arrow(ctx, x, y, dx, dy, col, lw = 1.5, head = 5) {
    const L = Math.hypot(dx, dy); if (L < 0.8) return;
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw;
    const ex = x + dx, ey = y + dy; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
    const a = Math.atan2(dy, dx), hs = Math.min(head, L * 0.55);
    ctx.beginPath(); ctx.moveTo(ex + Math.cos(a), ey + Math.sin(a));
    ctx.lineTo(ex - hs * Math.cos(a - 0.5), ey - hs * Math.sin(a - 0.5)); ctx.lineTo(ex - hs * Math.cos(a + 0.5), ey - hs * Math.sin(a + 0.5));
    ctx.closePath(); ctx.fill();
  }
  // xanh (chậm) → xanh lá → cam → đỏ (nhanh), đủ đậm để đọc trên nền trắng
  const speedCol = (s, a = 1) => { s = Math.max(0, Math.min(1, s)); return `hsla(${212 - 205 * s},${COL.sat}%,${COL.lit - 4 * s}%,${a})`; };
  function hsl2rgb(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l),
    f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [255 * f(0) | 0, 255 * f(8) | 0, 255 * f(4) | 0]; }
  const blendW = (c, a) => [BG[0] + (c[0] - BG[0]) * a, BG[1] + (c[1] - BG[1]) * a, BG[2] + (c[2] - BG[2]) * a]; // trộn với màu nền canvas
  function btnGroup(sel, attr, cb) { const bs = $$(sel); bs.forEach(b => b.addEventListener("click", () => { bs.forEach(x => x.classList.remove("on")); b.classList.add("on"); cb(b.dataset[attr]); })); }
  const label = (ctx, txt, x, y, { color = COL.muted, size = 12, weight = 400, italic = false } = {}) => {
    ctx.fillStyle = color; ctx.font = `${italic ? "italic " : ""}${weight} ${size}px ${FONT}`; ctx.fillText(txt, x, y); };

  /* ---------- giải thích phương trình khi rê chuột ---------- */
  {
    const EX = {
      "sym-rho": "<b class='sym-rho'>ρ: khối lượng riêng.</b> Đóng vai \"m\" trong F = m·a, tính cho mỗi mét khối chất lưu. Chất lưu càng nặng càng khó tăng tốc.",
      "sym-dt": "<b class='sym-dt'>∂u/∂t: gia tốc tại chỗ.</b> Đứng yên một chỗ và nhìn: vận tốc ở đúng điểm này đang đổi nhanh cỡ nào theo thời gian?",
      "sym-conv": "<b class='sym-conv'>(u·∇)u: gia tốc đối lưu.</b> Giọt nước bị cuốn tới chỗ có vận tốc khác nên phải tăng hoặc giảm tốc. u nhân với chính nó, nên đây là số hạng <b>phi tuyến</b> và là nguồn gốc của chảy rối.",
      "sym-p": "<b class='sym-p'>−∇p: lực áp suất.</b> Chất lưu bị đẩy từ nơi áp suất cao về nơi áp suất thấp, theo hướng \"xuống dốc\" áp suất.",
      "sym-visc": "<b class='sym-visc'>μ∇²u: lực nhớt.</b> Ma sát giữa các lớp kéo vận tốc mỗi điểm về gần trung bình hàng xóm. Mật ong có μ lớn, không khí có μ rất nhỏ.",
      "sym-f": "<b class='sym-f'>ρf: lực bên ngoài.</b> Trọng lực, lực Coriolis do Trái Đất quay, lực điện từ… tác dụng lên toàn bộ khối chất lưu.",
      "sym-div": "<b class='sym-div'>∇·u = 0: điều kiện không nén.</b> Chất lưu không tự sinh ra hay mất đi: chảy vào một vùng bao nhiêu thì phải chảy ra bấy nhiêu.",
    };
    const box = $("#eq-read"), eq = $("#eq-main");
    eq.addEventListener("mouseover", e => { const s = e.target.closest(".sym"); if (!s) return;
      const c = [...s.classList].find(x => x.startsWith("sym-")); if (EX[c]) box.innerHTML = EX[c]; });
  }

  /* ---------- HERO: dòng hạt ---------- */
  {
    const cv = $("#hero-cv"), C = makeCanvas(cv), P = [], TL = 14;
    const spawn = p => { p.x = Math.random() * C.w; p.y = Math.random() * C.h; p.l = 80 + Math.random() * 220; p.tr = []; };
    function reset() { P.length = 0; const n = Math.min(900, Math.round(C.w * C.h / 160)); for (let i = 0; i < n; i++) { const p = {}; spawn(p); P.push(p); } }
    reset();
    const field = (x, y, t) => { const a = Math.sin(x * 0.0062 + t * 0.22) * 1.4 + Math.cos(y * 0.011 - t * 0.17) * 1.2 + Math.sin((x - y) * 0.0035 + t * 0.11) * 0.9;
      return [Math.cos(a) * 0.95 + 0.75, Math.sin(a) * 0.95]; };
    register(cv, { resize() { C.resize(); reset(); }, step(dt, t) {
      const ctx = C.ctx; ctx.clearRect(0, 0, C.w, C.h); ctx.lineWidth = 1.3; ctx.lineCap = "round";
      for (const p of P) {
        const [u, v] = field(p.x, p.y, t), sp = Math.hypot(u, v);
        p.x += u * 60 * dt; p.y += v * 60 * dt; p.l -= 1; p.tr.push(p.x, p.y); if (p.tr.length > TL * 2) p.tr.splice(0, 2);
        if (p.l < 0 || p.x > C.w || p.x < 0 || p.y < 0 || p.y > C.h) { spawn(p); continue; }
        if (p.tr.length < 4) continue;
        const fade = Math.min(1, p.l / 40, p.tr.length / (TL * 2));
        ctx.strokeStyle = speedCol((sp - 0.2) / 1.5, 0.7 * fade); ctx.beginPath(); ctx.moveTo(p.tr[0], p.tr[1]);
        for (let i = 2; i < p.tr.length; i += 2) ctx.lineTo(p.tr[i], p.tr[i + 1]); ctx.stroke();
      }
    } });
  }

  /* ---------- trường vận tốc ---------- */
  const FIELDS = {
    uniform: { norm: 1, f: (x, y) => [1, 0], d: "<b>Dòng đều.</b> Mọi nơi chảy cùng hướng và cùng tốc độ, như làn gió nhẹ thổi qua cánh đồng. Đây là dòng chảy đơn giản nhất." },
    vortex: { norm: 0.8, f: (x, y) => { const k = 1.6 * Math.exp(-(x * x + y * y) / 1.2); return [-y * k, x * k]; },
      d: "<b>Xoáy.</b> Chất lưu quay quanh một tâm, như nước xoáy ở bồn rửa hay mắt bão nhìn từ vệ tinh. Ngay tại tâm xoáy, chất lưu gần như đứng yên." },
    source: { norm: 1.2, f: (x, y) => { const r = x * x + y * y + 0.06; return [0.5 * x / r, 0.5 * y / r]; },
      d: "<b>Nguồn phun.</b> Chất lưu toả ra mọi hướng từ một điểm, như nước từ vòi chạm xuống sàn. Càng xa tâm, chất lưu càng chậm vì phải dàn ra trên vòng tròn lớn hơn." },
    sink: { norm: 1.2, f: (x, y) => { const r = x * x + y * y + 0.06; return [-0.5 * x / r, -0.5 * y / r]; },
      d: "<b>Hố hút.</b> Chất lưu dồn về một điểm và tăng tốc khi lại gần, như nước rút xuống lỗ thoát." },
    shear: { norm: 1.1, f: (x, y) => [y * 0.9, 0],
      d: "<b>Dòng trượt.</b> Các lớp chảy song song nhưng với tốc độ khác nhau: nửa trên sang phải, nửa dưới sang trái. Chỗ các lớp trượt lên nhau chính là nơi <span class='sym sym-visc'>độ nhớt</span> phát huy tác dụng." },
    cylinder: { norm: 1.8, f: (x, y) => { const a2 = 0.3025, r2 = x * x + y * y; if (r2 < a2) return [0, 0]; const r4 = r2 * r2; return [1 - a2 * (x * x - y * y) / r4, -2 * a2 * x * y / r4]; },
      d: "<b>Chảy quanh vật cản.</b> Chất lưu tách ra để đi vòng qua vật: chậm lại ngay phía trước (áp suất cao), tăng tốc ở hai bên (mũi tên đỏ). Đây là dòng lý tưởng không nhớt. Mục 5 cho thấy dòng thật khác thế nào." },
  };
  class FieldView {
    constructor(cv, o) {
      this.C = makeCanvas(cv); this.field = o.field; this.arrows = o.arrows !== false; this.parts = o.parts !== false;
      this.n = o.n || 300; this.span = o.span || 2.2; this.box = o.box || 0; this.trail = o.trail || 10; this.speed = o.speed || 0.7; this.grid = o.grid || 34;
      this.mouse = null; this.P = [];
      for (let i = 0; i < this.n; i++) { const p = {}; this.spawn(p, true); this.P.push(p); }
      if (o.hover) { cv.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); this.mouse = [e.clientX - r.left, e.clientY - r.top]; });
        cv.addEventListener("pointerleave", () => this.mouse = null); }
      register(cv, this);
    }
    get S() { return this.C.w / (2 * this.span); }
    get Y() { return this.C.h / 2 / this.S; }
    resize() { this.C.resize(); }
    setField(f) { this.field = f; this.P.forEach(p => this.spawn(p, true)); }
    F(x, y) { return FIELDS[this.field].f(x, y); }
    spawn(p, init) {
      const f = this.field, X = this.span, Y = this.Y; let x, y, guard = 0;
      do {
        if (f === "source") { const a = Math.random() * 6.283, r = init ? 0.1 + Math.random() * Math.max(X, Y) : 0.08 + Math.random() * 0.12; x = Math.cos(a) * r; y = Math.sin(a) * r; }
        else if (f === "sink" && !init) { const s = Math.random() * 4 | 0; if (s < 2) { x = s ? X : -X; y = (Math.random() * 2 - 1) * Y; } else { y = s === 2 ? Y : -Y; x = (Math.random() * 2 - 1) * X; } }
        else if ((f === "uniform" || f === "cylinder") && !init) { x = -X; y = (Math.random() * 2 - 1) * Y; }
        else { x = (Math.random() * 2 - 1) * X; y = (Math.random() * 2 - 1) * Y; }
      } while (f === "cylinder" && x * x + y * y < 0.33 && guard++ < 20);
      p.x = x; p.y = y; p.tr = []; p.life = (f === "uniform" || f === "cylinder" || f === "sink") ? 99 : 1.5 + Math.random() * 4;
    }
    step(dt) {
      const C = this.C, ctx = C.ctx, S = this.S, w = C.w, h = C.h, X = this.span, Y = this.Y, fd = FIELDS[this.field];
      ctx.clearRect(0, 0, w, h);
      if (this.field === "cylinder") { ctx.fillStyle = COL.panel; ctx.strokeStyle = COL.wall; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(w / 2, h / 2, 0.55 * S, 0, 7); ctx.fill(); ctx.stroke(); }
      if (this.box) { const b = this.box * S; ctx.setLineDash([6, 5]); ctx.strokeStyle = COL.c5; ctx.lineWidth = 1.6; ctx.strokeRect(w / 2 - b / 2, h / 2 - b / 2, b, b); ctx.setLineDash([]); }
      if (this.arrows) { const sp = this.grid;
        for (let py = sp / 2; py < h; py += sp) for (let px = sp / 2; px < w; px += sp) {
          const x = (px - w / 2) / S, y = -(py - h / 2) / S; if (this.field === "cylinder" && x * x + y * y < 0.36) continue;
          const [u, v] = this.F(x, y), s = Math.hypot(u, v); if (s < 1e-4) continue; const n = s / fd.norm, L = Math.min(1, n) * sp * 0.78 + 2;
          arrow(ctx, px - u / s * L / 2, py + v / s * L / 2, u / s * L, -v / s * L, speedCol(n, 0.75), 1.4, 5); } }
      if (this.parts) {
        ctx.lineWidth = 1.5; ctx.lineCap = "round"; ctx.strokeStyle = inkA(0.5);
        for (const p of this.P) {
          const k = this.speed * dt, [u1, v1] = this.F(p.x, p.y), [u2, v2] = this.F(p.x + u1 * k * 0.5, p.y + v1 * k * 0.5);
          let dx = u2 * k, dy = v2 * k; const dl = Math.hypot(dx, dy); if (dl > 0.09) { dx *= 0.09 / dl; dy *= 0.09 / dl; }
          p.x += dx; p.y += dy; p.life -= dt; p.tr.push(p.x, p.y); if (p.tr.length > this.trail * 2) p.tr.splice(0, 2);
          const r2 = p.x * p.x + p.y * p.y;
          if (p.life < 0 || Math.abs(p.x) > X + 0.05 || Math.abs(p.y) > Y + 0.05 || (this.field === "sink" && r2 < 0.006) || (this.field === "cylinder" && r2 < 0.3)) { this.spawn(p, false); continue; }
          const tr = p.tr; if (tr.length < 4) continue;
          ctx.beginPath(); ctx.moveTo(w / 2 + tr[0] * S, h / 2 - tr[1] * S);
          for (let i = 2; i < tr.length; i += 2) ctx.lineTo(w / 2 + tr[i] * S, h / 2 - tr[i + 1] * S); ctx.stroke();
        }
      }
      if (this.mouse) {
        const [mx, my] = this.mouse, x = (mx - w / 2) / S, y = -(my - h / 2) / S, [u, v] = this.F(x, y), s = Math.hypot(u, v);
        ctx.fillStyle = inkA(.12); ctx.beginPath(); ctx.arc(mx, my, 6, 0, 7); ctx.fill();
        if (s > 1e-4) { const L = Math.min(80, s / fd.norm * 60 + 10); arrow(ctx, mx, my, u / s * L, -v / s * L, COL.ink, 3, 10); }
        const txt = `u = (${u.toFixed(2)}, ${v.toFixed(2)})   |u| = ${s.toFixed(2)}`;
        ctx.font = `600 13px ${FONT}`; const tw = ctx.measureText(txt).width;
        let tx = mx + 14, ty = my - 14; if (tx + tw + 12 > w) tx = mx - tw - 26; if (ty < 24) ty = my + 28;
        ctx.fillStyle = COL.box; ctx.strokeStyle = COL.line; ctx.lineWidth = 1;
        ctx.fillRect(tx - 6, ty - 16, tw + 12, 22); ctx.strokeRect(tx - 6, ty - 16, tw + 12, 22); ctx.fillStyle = COL.ink; ctx.fillText(txt, tx, ty);
      }
    }
  }
  {
    const vf = new FieldView($("#vf-cv"), { field: "vortex", n: 360, hover: true, trail: 12, grid: 34 });
    const desc = $("#vf-desc"); desc.innerHTML = FIELDS.vortex.d;
    btnGroup("#vf-bar .btn", "f", f => { vf.setField(f); desc.innerHTML = FIELDS[f].d; });
    $("#vf-arrows").addEventListener("change", e => vf.arrows = e.target.checked);
    $("#vf-parts").addEventListener("change", e => vf.parts = e.target.checked);
    new FieldView($("#div1"), { field: "source", n: 100, span: 1.5, box: 0.9, grid: 24, trail: 8, speed: 0.5 });
    new FieldView($("#div2"), { field: "vortex", n: 100, span: 1.5, box: 0.9, grid: 24, trail: 8, speed: 0.6 });
    new FieldView($("#div3"), { field: "sink", n: 100, span: 1.5, box: 0.9, grid: 24, trail: 8, speed: 0.5 });
  }

  /* ---------- 4.1 gia tốc tại chỗ ---------- */
  {
    const cv = $("#acc-cv"), C = makeCanvas(cv), P = []; for (let i = 0; i < 70; i++) P.push({ x: Math.random(), y: Math.random() });
    const hist = []; let tt = 0;
    register(cv, { resize() { C.resize(); }, step(dt) {
      tt += dt; const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h);
      const U = 0.1 + 0.9 * (0.5 + 0.5 * Math.sin(tt * 1.5)), cw = w * 0.6, top = h * 0.26, bot = h * 0.74;
      ctx.fillStyle = hexA(COL.c1, 0.06); ctx.fillRect(0, top, cw, bot - top);
      ctx.strokeStyle = COL.wall; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(cw, top); ctx.moveTo(0, bot); ctx.lineTo(cw, bot); ctx.stroke();
      for (let x = 24; x < cw - 30; x += 64) for (const fy of [0.25, 0.5, 0.75]) arrow(ctx, x, top + (bot - top) * fy, U * 46, 0, speedCol(U, 0.6), 1.6, 6);
      ctx.fillStyle = inkA(.7);
      for (const p of P) { p.x += U * dt * 0.32; if (p.x > 1) p.x -= 1; ctx.beginPath(); ctx.arc(p.x * cw, top + (bot - top) * (0.06 + 0.88 * p.y), 1.8, 0, 7); ctx.fill(); }
      const px = cw * 0.55, py = (top + bot) / 2;
      ctx.strokeStyle = COL.c1; ctx.lineWidth = 2.5; ctx.fillStyle = hexA(COL.c1, .18); ctx.beginPath(); ctx.arc(px, py, 14, 0, 7); ctx.fill(); ctx.stroke();
      label(ctx, "điểm quan sát cố định", px - 62, top - 10, { color: COL.c1, weight: 600 });
      label(ctx, "bơm theo nhịp →", 8, bot + 20);
      hist.push(U); if (hist.length > 260) hist.shift();
      const gx = w * 0.66, gw = w * 0.31, gy = h * 0.16, gh = h * 0.66;
      ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
      ctx.strokeStyle = COL.c1; ctx.lineWidth = 2; ctx.beginPath();
      hist.forEach((v, i) => { const x = gx + gw * (i / 259), y = gy + gh - v * gh * 0.9; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
      label(ctx, "tốc độ tại điểm quan sát", gx, gy - 6); label(ctx, "thời gian →", gx + gw - 70, gy + gh + 16);
      label(ctx, "∂u/∂t ≠ 0", gx + 8, gy + 20, { color: COL.c1, size: 15, weight: 600, italic: true });
    } });
  }

  /* ---------- 4.2 gia tốc đối lưu (ống thu hẹp) ---------- */
  {
    const cv = $("#conv-cv"), C = makeCanvas(cv), P = [];
    for (let i = 0; i < 110; i++) P.push({ x: Math.random(), s: Math.random() * 1.8 - 0.9 });
    const tr = { x: 0, t: 0, hist: [] };
    register(cv, { resize() { C.resize(); }, step(dt) {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h);
      const cw = w * 0.62, cy = h / 2, H0 = h * 0.34, H1 = h * 0.11;
      const hw = X => { const a = 0.28, b = 0.66, q = X / cw; if (q < a) return H0; if (q > b) return H1; const s = (q - a) / (b - a), e = 0.5 - 0.5 * Math.cos(Math.PI * s); return H0 + (H1 - H0) * e; };
      const base = cw * 0.09, vel = X => base * H0 / hw(X), vmax = base * H0 / H1;
      ctx.fillStyle = hexA(COL.c2, 0.06); ctx.beginPath(); ctx.moveTo(0, cy - H0);
      for (let x = 0; x <= cw; x += 4) ctx.lineTo(x, cy - hw(x)); for (let x = cw; x >= 0; x -= 4) ctx.lineTo(x, cy + hw(x)); ctx.fill();
      ctx.strokeStyle = COL.wall; ctx.lineWidth = 3;
      for (const sg of [-1, 1]) { ctx.beginPath(); for (let x = 0; x <= cw; x += 4) x ? ctx.lineTo(x, cy + sg * hw(x)) : ctx.moveTo(x, cy + sg * hw(x)); ctx.stroke(); }
      for (let x = 20; x < cw - 20; x += 46) for (const s of [-0.55, 0, 0.55]) { const v = vel(x), L = v / vmax * 40 + 6; arrow(ctx, x - L / 2, cy + s * hw(x), L, 0, speedCol(v / vmax, 0.55), 1.5, 5); }
      ctx.fillStyle = inkA(.65);
      for (const p of P) { p.x += vel(p.x * cw) * dt / cw; if (p.x > 1) { p.x -= 1; p.s = Math.random() * 1.8 - 0.9; } ctx.beginPath(); ctx.arc(p.x * cw, cy + p.s * hw(p.x * cw), 1.7, 0, 7); ctx.fill(); }
      const v = vel(tr.x); tr.x += v * dt; tr.t += dt; tr.hist.push([tr.t, v]);
      if (tr.x > cw) { tr.x = 0; tr.t = 0; tr.hist = []; }
      let Tt = 0; for (let k = 0; k < 120; k++) Tt += cw / 120 / vel((k + 0.5) * cw / 120);
      ctx.fillStyle = COL.c2; ctx.shadowColor = hexA(COL.c2, .6); ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(tr.x, cy, 7, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      arrow(ctx, tr.x + 9, cy, v / vmax * 36 + 6, 0, COL.c2, 2.5, 7);
      const gx = w * 0.68, gw = w * 0.29, gy = h * 0.16, gh = h * 0.66;
      ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
      ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.2; ctx.beginPath();
      tr.hist.forEach(([t, vv], i) => { const x = gx + gw * Math.min(1, t / Tt), y = gy + gh - vv / vmax * gh * 0.88; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
      label(ctx, "tốc độ của giọt cam", gx, gy - 6); label(ctx, "thời gian →", gx + gw - 70, gy + gh + 16);
      label(ctx, "(u·∇)u ≠ 0", gx + 8, gy + 20, { color: COL.c2, size: 15, weight: 600, italic: true });
      label(ctx, "rộng → chậm", 10, cy - H0 - 8); label(ctx, "hẹp → nhanh", cw * 0.72, cy - H1 - 10);
    } });
  }

  /* ---------- 4.3 áp suất ---------- */
  {
    const cv = $("#pres-cv"), C = makeCanvas(cv);
    const B = [{ x: 0.28, y: 0.5, A: 1, lab: "CAO" }, { x: 0.72, y: 0.5, A: -1, lab: "THẤP" }];
    const oc = document.createElement("canvas"), octx = oc.getContext("2d"); let dirty = true, drag = null;
    const P = []; for (let i = 0; i < 170; i++) P.push({ x: Math.random(), y: Math.random(), l: Math.random() * 4, tr: [] });
    const sig = () => Math.min(C.w * 0.3, C.h * 0.42);
    function grad(x, y) { const s2 = sig() ** 2; let p = 0, gx = 0, gy = 0;
      for (const b of B) { const dx = x - b.x * C.w, dy = y - b.y * C.h, e = b.A * Math.exp(-(dx * dx + dy * dy) / s2); p += e; gx += e * (-2 * dx / s2); gy += e * (-2 * dy / s2); }
      return [p, gx, gy]; }
    function heat() { const R = 5, ow = Math.ceil(C.w / R), oh = Math.ceil(C.h / R); oc.width = ow; oc.height = oh; const img = octx.createImageData(ow, oh), d = img.data;
      for (let j = 0; j < oh; j++) for (let i = 0; i < ow; i++) { const [p] = grad(i * R + R / 2, j * R + R / 2), k = (j * ow + i) * 4, c = blendW(p > 0 ? RED : BLUE, Math.min(1, Math.abs(p)) * 0.55);
        d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; }
      octx.putImageData(img, 0, 0); dirty = false; }
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    MML.grabTouch(cv);
    cv.addEventListener("pointerdown", e => { const [x, y] = pos(e); let bd = 60; drag = null;
      for (const b of B) { const d = Math.hypot(x - b.x * C.w, y - b.y * C.h); if (d < bd) { bd = d; drag = b; } } if (drag) cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => { const [x, y] = pos(e); cv.style.cursor = B.some(b => Math.hypot(x - b.x * C.w, y - b.y * C.h) < 40) ? "grab" : "default";
      if (!drag) return; drag.x = Math.max(0.05, Math.min(0.95, x / C.w)); drag.y = Math.max(0.08, Math.min(0.92, y / C.h)); dirty = true; });
    ["pointerup", "pointercancel"].forEach(t => cv.addEventListener(t, () => drag = null));
    register(cv, { resize() { C.resize(); dirty = true; }, step(dt) {
      const { ctx, w, h } = C; if (dirty) heat(); ctx.imageSmoothingEnabled = true; ctx.drawImage(oc, 0, 0, w, h);
      const gn = 0.86 / sig(), sp = 38;
      for (let y = sp / 2; y < h; y += sp) for (let x = sp / 2; x < w; x += sp) { const [, gx, gy] = grad(x, y), m = Math.hypot(gx, gy) / gn; if (m < 0.03) continue;
        const L = Math.min(1, m) * sp * 0.8 + 3, ux = -gx / (m * gn), uy = -gy / (m * gn); arrow(ctx, x - ux * L / 2, y - uy * L / 2, ux * L, uy * L, inkA(.42), 1.4, 5); }
      ctx.lineWidth = 1.5; ctx.strokeStyle = inkA(.6);
      for (const p of P) { const [, gx, gy] = grad(p.x * w, p.y * h), vx = -gx / gn * 70, vy = -gy / gn * 70;
        p.x += vx * dt / w; p.y += vy * dt / h; p.l -= dt; p.tr.push(p.x * w, p.y * h); if (p.tr.length > 16) p.tr.splice(0, 2);
        if (p.l < 0 || p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1 || Math.hypot(vx, vy) < 3) { p.x = Math.random(); p.y = Math.random(); p.l = 1 + Math.random() * 3; p.tr = []; continue; }
        if (p.tr.length < 4) continue; ctx.beginPath(); ctx.moveTo(p.tr[0], p.tr[1]); for (let i = 2; i < p.tr.length; i += 2) ctx.lineTo(p.tr[i], p.tr[i + 1]); ctx.stroke(); }
      for (const b of B) { const x = b.x * w, y = b.y * h; const onTx = `rgb(${COL.bg.join(",")})`; ctx.fillStyle = b.A > 0 ? COL.red : COL.c1; ctx.strokeStyle = onTx; ctx.lineWidth = 3;
        ctx.shadowColor = "rgba(0,0,0,.2)"; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
        ctx.textAlign = "center"; label(ctx, b.lab, x, y + 4, { color: onTx, weight: 700 }); ctx.textAlign = "left"; }
    } });
  }

  /* ---------- 4.4 độ nhớt ---------- */
  {
    const cv = $("#visc-cv"), C = makeCanvas(cv), R = 56; let u = new Float32Array(R), un = new Float32Array(R);
    const rows = Array.from({ length: R }, () => Array.from({ length: 7 }, Math.random));
    function init(m) { for (let i = 0; i < R; i++) { const y = i / (R - 1);
      if (m === "jet") u[i] = Math.exp(-(((y - 0.5) / 0.07) ** 2));
      else if (m === "shear") u[i] = y < 0.5 ? -0.9 : 0.9;
      else u[i] = 0.55 * Math.sin(y * Math.PI * 5) + 0.35 * Math.sin(y * Math.PI * 13 + 1) + (Math.random() - 0.5) * 0.5; }
      u[0] = u[R - 1] = 0; }
    init("jet");
    btnGroup("#w-visc .btn[data-vm]", "vm", init);
    const sl = $("#visc-sl"), out = $("#visc-out"), names = [[0, "không nhớt"], [8, "không khí"], [30, "nước"], [60, "dầu ăn"], [85, "mật ong"]];
    const nu = () => (sl.value / 100) ** 2 * 0.48;
    const upd = () => { let n = ""; for (const [k, s] of names) if (+sl.value >= k) n = s; out.textContent = n; }; sl.addEventListener("input", upd); upd();
    register(cv, { resize() { C.resize(); }, step(dt) {
      const r = nu(); for (let s = 0; s < 4; s++) { for (let i = 1; i < R - 1; i++) un[i] = u[i] + r * (u[i + 1] - 2 * u[i] + u[i - 1]); un[0] = un[R - 1] = 0; [u, un] = [un, u]; }
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h);
      const top = 18, bot = h - 18, rowH = (bot - top) / (R - 1), pw = w * 0.3, x0 = pw * 0.5, amp = pw * 0.42;
      ctx.fillStyle = COL.line; ctx.fillRect(0, top - 8, w, 6); ctx.fillRect(0, bot + 2, w, 6);
      ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x0, bot); ctx.stroke();
      for (let i = 0; i < R; i += 2) arrow(ctx, x0, top + i * rowH, u[i] * amp, 0, u[i] >= 0 ? hexA(COL.c4, .8) : hexA(COL.c2, .85), 1.5, 5);
      ctx.strokeStyle = COL.prof; ctx.lineWidth = 2.2; ctx.beginPath();
      for (let i = 0; i < R; i++) { const x = x0 + u[i] * amp, y = top + i * rowH; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      label(ctx, "biên dạng vận tốc", 8, top + 14);
      ctx.strokeStyle = COL.faint; ctx.beginPath(); ctx.moveTo(pw, top); ctx.lineTo(pw, bot); ctx.stroke();
      const fx = pw + 10, fw = w - fx - 6; ctx.lineCap = "round"; ctx.lineWidth = 2;
      for (let i = 1; i < R - 1; i++) { const y = top + i * rowH, a = rows[i], sp = u[i]; ctx.strokeStyle = speedCol(Math.abs(sp), 0.85);
        for (let k = 0; k < a.length; k++) { a[k] += sp * dt * 0.35; a[k] -= Math.floor(a[k]); const x = fx + a[k] * fw, L = Math.max(1.5, Math.abs(sp) * 26);
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.sign(sp || 1) * L, y); ctx.stroke(); } }
    } });
  }

  /* ---------- 4.5 lực ngoài (đài phun) ---------- */
  {
    const cv = $("#force-cv"), C = makeCanvas(cv), P = [], gS = $("#g-sl"), wS = $("#wind-sl");
    const upd = () => { $("#g-out").textContent = (gS.value / 50).toFixed(1) + "×"; $("#wind-out").textContent = (wS.value > 0 ? "→ " : wS.value < 0 ? "← " : "") + Math.abs(wS.value) + "%"; };
    gS.addEventListener("input", upd); wS.addEventListener("input", upd); upd(); let acc = 0;
    register(cv, { resize() { C.resize(); }, step(dt) {
      const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); const g = gS.value / 50 * 260, wind = wS.value / 100 * 160;
      acc += dt * 260; while (acc > 1) { acc--; const a = -Math.PI / 2 + (Math.random() - 0.5) * 0.22, v = 250 + Math.random() * 30;
        P.push({ x: w / 2, y: h - 34, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0 }); }
      ctx.fillStyle = COL.pool; ctx.fillRect(0, h - 26, w, 26); ctx.fillStyle = COL.wall; ctx.fillRect(w / 2 - 8, h - 40, 16, 16);
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.vy += g * dt; p.vx += wind * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l += dt;
        if (p.y > h - 26 || p.l > 6 || p.x < -20 || p.x > w + 20 || p.y < -200) { P.splice(i, 1); continue; }
        ctx.fillStyle = `hsla(${208 - p.l * 6},75%,${45 + p.l * 6}%,.8)`; ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, 7); ctx.fill(); }
      if (g > 0) { arrow(ctx, w - 70, 40, 0, 20 + g / 260 * 50, COL.c3, 3, 9); label(ctx, "trọng lực g", w - 110, 30, { color: COL.c3, size: 13, weight: 600 }); }
      if (wind !== 0) { arrow(ctx, 60, 40, wind / 160 * 70, 0, COL.c1, 3, 9); label(ctx, "gió", 50, 30, { color: COL.c1, size: 13, weight: 600 }); }
    } });
  }

  /* ---------- 5. đường hầm gió Lattice Boltzmann ---------- */
  {
    const cv = $("#lbm-cv"), C = makeCanvas(cv);
    const NX = 260, NY = 90, N = NX * NY, u0 = 0.1;
    const cx = [0, 1, 0, -1, 0, 1, -1, -1, 1], cy = [0, 0, 1, 0, -1, 1, 1, -1, -1], W = [4 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 36, 1 / 36, 1 / 36, 1 / 36], opp = [0, 3, 4, 1, 2, 7, 8, 5, 6];
    let f = new Float32Array(9 * N), f2 = new Float32Array(9 * N);
    const rho = new Float32Array(N), ux = new Float32Array(N), uy = new Float32Array(N), bar = new Uint8Array(N), curl = new Float32Array(N);
    const eqFree = W.map((w, k) => { const cu = 3 * cx[k] * u0; return w * (1 + cu + 0.5 * cu * cu - 1.5 * u0 * u0); });
    const oc = document.createElement("canvas"); oc.width = NX; oc.height = NY; const octx = oc.getContext("2d"), img = octx.createImageData(NX, NY);
    let shape = "circle", Lchar = 18, Re = 100, mode = "curl", showTr = true, spf = 10;
    const T = Array.from({ length: 700 }, () => ({ x: Math.random() * NX, y: Math.random() * NY }));
    const reS = $("#re-sl"), reO = $("#re-out"), regime = $("#regime"), stat = $("#re-stat");
    function updRe() {
      Re = 3 * Math.pow(200 / 3, reS.value / 100); reO.textContent = Math.round(Re); stat.textContent = "Re ≈ " + Math.round(Re);
      regime.innerHTML = Re < 6 ? "<b>Dòng bò (creeping flow).</b> Độ nhớt thắng áp đảo. Chất lưu ôm sát vật, đường dòng trước và sau gần như đối xứng. Đây là thế giới của vi khuẩn."
        : Re < 45 ? "<b>Cặp xoáy đứng yên.</b> Quán tính đủ mạnh để dòng tách khỏi mặt sau của vật và tạo thành hai xoáy nhỏ nằm im phía sau."
        : Re < 140 ? "<b>Dãy xoáy Kármán.</b> Hai xoáy không còn đứng yên được. Chúng bong ra luân phiên bên này rồi bên kia, tạo thành dòng uốn lượn. Phải chờ vài giây để thấy rõ."
        : "<b>Dãy xoáy mạnh, gần chuyển sang rối.</b> Xoáy bong ra nhanh và mạnh hơn. Trong thực tế ba chiều, khi Re tiếp tục tăng (hàng nghìn tới hàng triệu), dòng phía sau vật trở nên hỗn loạn hoàn toàn. Lưới mô phỏng nhỏ này không đi tới đó được.";
    }
    function setShape(s) {
      shape = s; bar.fill(0); const yc = NY / 2;
      if (s === "circle") { const R = 9, xc = NX * 0.2, yy = yc + 0.6; for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) if ((x - xc) ** 2 + (y - yy) ** 2 <= R * R) bar[y * NX + x] = 1; Lchar = 18; }
      else if (s === "plate") { for (let y = Math.round(yc - 11); y <= Math.round(yc + 11); y++) for (let x = 50; x < 53; x++) bar[y * NX + x] = 1; Lchar = 22; }
      else if (s === "wing") { const ang = 0.3, len = 34, x0 = 46, y0 = yc;
        for (let t = -len / 2; t <= len / 2; t += 0.3) { const th = 1.8 * (1 - (2 * t / len) ** 2) + 0.8;
          for (let o = -th; o <= th; o += 0.4) { const x = Math.round(x0 + t * Math.cos(ang) - o * Math.sin(ang)), y = Math.round(y0 + t * Math.sin(ang) + o * Math.cos(ang));
            if (x >= 0 && x < NX && y >= 0 && y < NY) bar[y * NX + x] = 1; } } Lchar = 16; }
      else Lchar = 18;
      updRe();
    }
    function reset() { for (let i = 0; i < N; i++) for (let k = 0; k < 9; k++) f[k * N + i] = eqFree[k]; T.forEach(t => { t.x = Math.random() * NX; t.y = Math.random() * NY; }); }
    function step() {
      const nu = u0 * Lchar / Re, om = 1 / (3 * nu + 0.5);
      for (let i = 0; i < N; i++) {
        if (bar[i]) { ux[i] = uy[i] = 0; rho[i] = 1; continue; }
        const f0 = f[i], f1 = f[N + i], fb = f[2 * N + i], f3 = f[3 * N + i], f4 = f[4 * N + i], f5 = f[5 * N + i], f6 = f[6 * N + i], f7 = f[7 * N + i], f8 = f[8 * N + i];
        const r = f0 + f1 + fb + f3 + f4 + f5 + f6 + f7 + f8, vx = (f1 - f3 + f5 - f6 - f7 + f8) / r, vy = (fb - f4 + f5 + f6 - f7 - f8) / r;
        rho[i] = r; ux[i] = vx; uy[i] = vy; const usq = 1.5 * (vx * vx + vy * vy);
        for (let k = 0; k < 9; k++) { const cu = 3 * (cx[k] * vx + cy[k] * vy), fe = W[k] * r * (1 + cu + 0.5 * cu * cu - usq); f[k * N + i] += om * (fe - f[k * N + i]); }
      }
      for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * NX + x; if (bar[i]) continue;
        for (let k = 0; k < 9; k++) { const sx = x - cx[k], sy = y - cy[k]; let v;
          if (sx < 0 || sy < 0 || sy >= NY) v = eqFree[k]; else if (sx >= NX) v = f[k * N + i];
          else { const j = sy * NX + sx; v = bar[j] ? f[opp[k] * N + i] : f[k * N + j]; }
          f2[k * N + i] = v; } }
      const t = f; f = f2; f2 = t;
    }
    reS.addEventListener("input", updRe);
    btnGroup("#w-lbm .btn[data-shape]", "shape", setShape);
    btnGroup("#w-lbm .btn[data-lm]", "lm", m => mode = m);
    $("#lbm-tr").addEventListener("change", e => showTr = e.target.checked);
    $("#lbm-reset").addEventListener("click", () => { setShape(shape); reset(); });
    let drawing = false;
    const paint = e => { const r = cv.getBoundingClientRect(), gx = Math.floor((e.clientX - r.left) / r.width * NX), gy = Math.floor((e.clientY - r.top) / r.height * NY);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { if (dx * dx + dy * dy > 5) continue; const x = gx + dx, y = gy + dy; if (x > 1 && x < NX - 1 && y >= 0 && y < NY) bar[y * NX + x] = 1; } };
    cv.classList.add("touch-draw");
    cv.addEventListener("pointerdown", e => { drawing = true; cv.setPointerCapture(e.pointerId); paint(e); });
    cv.addEventListener("pointermove", e => { if (drawing) paint(e); });
    ["pointerup", "pointercancel"].forEach(t => cv.addEventListener(t, () => drawing = false));
    cv.style.cursor = "crosshair";
    setShape("circle"); reset();
    register(cv, { resize() { C.resize(); }, step() {
      const t0 = performance.now(); for (let s = 0; s < spf; s++) step(); const el = performance.now() - t0;
      if (el > 24 && spf > 3) spf--; else if (el < 12 && spf < 16) spf++;
      const probe = rho[NX * 45 + 200]; if (!(probe > 0.2 && probe < 5)) reset();
      const d = img.data;
      if (mode === "curl") for (let y = 1; y < NY - 1; y++) for (let x = 1; x < NX - 1; x++) { const i = y * NX + x; curl[i] = (ux[i + NX] - ux[i - NX]) - (uy[i + 1] - uy[i - 1]); } // y lưới hướng xuống: đổi dấu để dương = ngược chiều kim đồng hồ trên màn hình
      let pmin = 1e9, pmax = -1e9; if (mode === "press") for (let i = 0; i < N; i++) if (!bar[i]) { if (rho[i] < pmin) pmin = rho[i]; if (rho[i] > pmax) pmax = rho[i]; }
      const prng = Math.max(1e-4, Math.max(pmax - 1, 1 - pmin));
      for (let i = 0; i < N; i++) { const k = i * 4; let c;
        if (bar[i]) c = COL.wallRGB;
        else if (mode === "curl") { const v = Math.max(-1, Math.min(1, curl[i] / 0.045)); c = blendW(v > 0 ? RED : BLUE, Math.pow(Math.abs(v), 0.75)); }
        else if (mode === "speed") c = SPEED_LUT[Math.min(255, Math.max(0, Math.hypot(ux[i], uy[i]) / (u0 * 1.7) * 255 | 0))];
        else { const v = (rho[i] - 1) / prng; c = blendW(v > 0 ? RED : BLUE, Math.min(1, Math.abs(v))); }
        d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; }
      octx.putImageData(img, 0, 0);
      const { ctx, w, h } = C; ctx.imageSmoothingEnabled = true; ctx.drawImage(oc, 0, 0, w, h);
      const sx = w / NX, sy = h / NY;
      if (showTr) { ctx.fillStyle = inkA(.55);
        for (const t of T) { const xi = Math.min(NX - 1, Math.max(0, t.x | 0)), yi = Math.min(NY - 1, Math.max(0, t.y | 0)), i = yi * NX + xi;
          t.x += ux[i] * spf; t.y += uy[i] * spf;
          if (t.x >= NX - 1 || t.x < 0 || t.y < 0 || t.y >= NY || bar[(t.y | 0) * NX + (t.x | 0)]) { t.x = Math.random() * 3; t.y = Math.random() * NY; }
          ctx.fillRect(t.x * sx - 1, t.y * sy - 1, 2, 2); } }
      label(ctx, "gió vào →", 8, 16, { color: COL.ink, weight: 600 });
    } });
  }

  /* ---------- 6. Stable Fluids: bể mực ---------- */
  {
    const cv = $("#fl-cv"), C = makeCanvas(cv);
    const NX = 160, NY = 90, Wd = NX + 2, SZ = (NX + 2) * (NY + 2), h = 1 / NY, dt = 0.1, eps = 0.35;
    const u = new Float32Array(SZ), v = new Float32Array(SZ), u0 = new Float32Array(SZ), v0 = new Float32Array(SZ);
    const p = new Float32Array(SZ), div = new Float32Array(SZ), crl = new Float32Array(SZ);
    const ink = [new Float32Array(SZ), new Float32Array(SZ), new Float32Array(SZ), new Float32Array(SZ)], ink0 = new Float32Array(SZ); // sắc tố R, G, B + lượng mực
    let visc = 0, proj = true, auto = true, mode = "dye", showArr = false;
    const IX = (i, j) => i + Wd * j;
    function setBnd(b, x) {
      for (let j = 1; j <= NY; j++) { x[IX(0, j)] = b === 1 ? -x[IX(1, j)] : x[IX(1, j)]; x[IX(NX + 1, j)] = b === 1 ? -x[IX(NX, j)] : x[IX(NX, j)]; }
      for (let i = 1; i <= NX; i++) { x[IX(i, 0)] = b === 2 ? -x[IX(i, 1)] : x[IX(i, 1)]; x[IX(i, NY + 1)] = b === 2 ? -x[IX(i, NY)] : x[IX(i, NY)]; }
      x[IX(0, 0)] = 0.5 * (x[IX(1, 0)] + x[IX(0, 1)]); x[IX(0, NY + 1)] = 0.5 * (x[IX(1, NY + 1)] + x[IX(0, NY)]);
      x[IX(NX + 1, 0)] = 0.5 * (x[IX(NX, 0)] + x[IX(NX + 1, 1)]); x[IX(NX + 1, NY + 1)] = 0.5 * (x[IX(NX, NY + 1)] + x[IX(NX + 1, NY)]);
    }
    function lin(b, x, x0, a, c, it) { const ic = 1 / c;
      for (let k = 0; k < it; k++) { for (let j = 1; j <= NY; j++) { let id = IX(1, j); for (let i = 1; i <= NX; i++, id++) x[id] = (x0[id] + a * (x[id - 1] + x[id + 1] + x[id - Wd] + x[id + Wd])) * ic; } setBnd(b, x); } }
    const diffuse = (b, x, x0, d) => { const a = dt * d / (h * h); lin(b, x, x0, a, 1 + 4 * a, 14); };
    function advect(b, d, d0, uu, vv) { const dt0 = dt / h;
      for (let j = 1; j <= NY; j++) for (let i = 1; i <= NX; i++) { const id = IX(i, j); let x = i - dt0 * uu[id], y = j - dt0 * vv[id];
        x = Math.max(0.5, Math.min(NX + 0.5, x)); y = Math.max(0.5, Math.min(NY + 0.5, y));
        const i0 = x | 0, j0 = y | 0, s1 = x - i0, s0 = 1 - s1, t1 = y - j0, t0 = 1 - t1;
        d[id] = s0 * (t0 * d0[IX(i0, j0)] + t1 * d0[IX(i0, j0 + 1)]) + s1 * (t0 * d0[IX(i0 + 1, j0)] + t1 * d0[IX(i0 + 1, j0 + 1)]); }
      setBnd(b, d); }
    function project() {
      for (let j = 1; j <= NY; j++) for (let i = 1; i <= NX; i++) { const id = IX(i, j); div[id] = -0.5 * h * (u[id + 1] - u[id - 1] + v[id + Wd] - v[id - Wd]); }
      setBnd(0, div); setBnd(0, p); lin(0, p, div, 1, 4, 22);
      for (let j = 1; j <= NY; j++) for (let i = 1; i <= NX; i++) { const id = IX(i, j); u[id] -= 0.5 * (p[id + 1] - p[id - 1]) / h; v[id] -= 0.5 * (p[id + Wd] - p[id - Wd]) / h; }
      setBnd(1, u); setBnd(2, v);
    }
    function computeCurl() { for (let j = 1; j <= NY; j++) for (let i = 1; i <= NX; i++) { const id = IX(i, j); crl[id] = (v[id + 1] - v[id - 1] - u[id + Wd] + u[id - Wd]) * 0.5 / h; } }
    function confine() {
      for (let j = 2; j < NY; j++) for (let i = 2; i < NX; i++) { const id = IX(i, j);
        let dx = (Math.abs(crl[id + 1]) - Math.abs(crl[id - 1])) * 0.5, dy = (Math.abs(crl[id + Wd]) - Math.abs(crl[id - Wd])) * 0.5; const l = Math.hypot(dx, dy) + 1e-5;
        dx /= l; dy /= l; const c = crl[id]; u[id] += dt * eps * h * dy * c; v[id] -= dt * eps * h * dx * c; }
    }
    function splat(ci, cj, du, dv, col, rad) { const r = Math.ceil(rad * 2.2);
      for (let j = Math.max(1, cj - r); j <= Math.min(NY, cj + r); j++) for (let i = Math.max(1, ci - r); i <= Math.min(NX, ci + r); i++) {
        const fall = Math.exp(-((i - ci) ** 2 + (j - cj) ** 2) / (rad * rad)); if (fall < 0.01) continue; const id = IX(i, j);
        u[id] += du * fall; v[id] += dv * fall;
        if (col) { const m = Math.min(4, ink[3][id] + fall * 0.9), k = m - ink[3][id]; for (let c = 0; c < 3; c++) ink[c][id] += col[c] * k; ink[3][id] = m; } } }
    const inkCol = hue => hsl2rgb(hue, 85, COL.dye === "add" ? 58 : 42).map(x => x / 255);
    function simStep(t) {
      if (auto) { const a = -Math.PI / 2 + Math.sin(t * 0.7) * 0.6, s = 2.2 * h / dt * 1.3; splat(NX * 0.5 | 0, NY - 6, Math.cos(a) * s, Math.sin(a) * s, inkCol((t * 40) % 360), 3); }
      computeCurl(); if (proj) confine();
      if (visc > 0) { u0.set(u); v0.set(v); diffuse(1, u, u0, visc); diffuse(2, v, v0, visc); }
      if (proj) project();
      u0.set(u); v0.set(v); advect(1, u, u0, u0, v0); advect(2, v, v0, u0, v0);
      if (proj) project(); else for (let k = 0; k < SZ; k++) p[k] *= 0.9;
      for (let c = 0; c < 4; c++) { ink0.set(ink[c]); advect(0, ink[c], ink0, u, v); const d = ink[c]; for (let k = 0; k < SZ; k++) d[k] *= 0.996; }
      if (!(Math.abs(u[IX(80, 45)]) < 1e3)) clear();
    }
    function clear() { [u, v, u0, v0, p, div, crl, ...ink].forEach(a => a.fill(0)); }
    let last = null, down = false, hue = 0;
    const cell = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * NX + 0.5, (e.clientY - r.top) / r.height * NY + 0.5]; };
    cv.classList.add("touch-draw");
    cv.addEventListener("pointerdown", e => { down = true; last = cell(e); cv.setPointerCapture(e.pointerId); });
    ["pointerup", "pointercancel"].forEach(t => cv.addEventListener(t, () => { down = false; last = null; }));
    cv.addEventListener("pointermove", e => { if (!down) return; const c = cell(e);
      if (last) { const dx = c[0] - last[0], dy = c[1] - last[1]; hue = (hue + 2) % 360; const col = inkCol(hue), n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 2));
        for (let s = 1; s <= n; s++) splat(Math.round(last[0] + dx * s / n), Math.round(last[1] + dy * s / n), dx / n * h / dt * 1.4, dy / n * h / dt * 1.4, col, 2.6); }
      last = c; });
    const vS = $("#fl-visc"), vO = $("#fl-visc-out");
    const updV = () => { const s = +vS.value; visc = s === 0 ? 0 : 1e-6 * Math.pow(10, s / 100 * 3.6); vO.textContent = s === 0 ? "0" : s < 25 ? "thấp" : s < 60 ? "vừa" : s < 85 ? "cao" : "rất cao"; };
    vS.addEventListener("input", updV); updV();
    $("#fl-proj").addEventListener("change", e => proj = e.target.checked);
    $("#fl-auto").addEventListener("change", e => auto = e.target.checked);
    $("#fl-arrows").addEventListener("change", e => showArr = e.target.checked);
    $("#fl-clear").addEventListener("click", clear);
    btnGroup("#w-fluid .btn[data-fm]", "fm", m => mode = m);
    const oc = document.createElement("canvas"); oc.width = NX; oc.height = NY; const octx = oc.getContext("2d"), img = octx.createImageData(NX, NY);
    let pScale = 1e-6, cScale = 1, simT = 0;
    register(cv, { resize() { C.resize(); }, step() {
      simT += 0.1; simStep(simT);
      const d = img.data;
      const maxAbs = a => { let m = 1e-9; for (let j = 1; j <= NY; j++) for (let i = 1; i <= NX; i++) { const x = Math.abs(a[IX(i, j)]); if (x > m) m = x; } return m; };
      if (mode === "press") pScale = pScale * 0.9 + maxAbs(p) * 0.1;
      if (mode === "curl") cScale = cScale * 0.9 + maxAbs(crl) * 0.1;
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const id = IX(i + 1, j + 1), k = (j * NX + i) * 4; let c;
        if (mode === "dye") { const A = ink[3][id];
          c = COL.dye === "add" ? [0, 1, 2].map(k => Math.min(255, BG[k] + 255 * 0.95 * ink[k][id]))
            : [0, 1, 2].map(k => BG[k] * Math.exp(-1.5 * Math.max(0, A - ink[k][id]))); }
        else { const val = mode === "press" ? p[id] / (pScale * 0.7 + 1e-9) : -crl[id] / (cScale * 0.5 + 1e-9); c = blendW(val > 0 ? RED : BLUE, Math.min(1, Math.abs(val)));
          const shade = Math.exp(-0.6 * ink[3][id]); c = c.map((x, k) => x + (COL.inkRGB[k] - x) * 0.25 * (1 - shade)); }
        d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; }
      octx.putImageData(img, 0, 0);
      const { ctx, w, h: H } = C; ctx.imageSmoothingEnabled = true; ctx.drawImage(oc, 0, 0, w, H);
      if (showArr) { const sx = w / NX, sy = H / NY, st = 7;
        for (let j = 4; j <= NY; j += st) for (let i = 4; i <= NX; i += st) { const id = IX(i, j), uu = u[id] * dt / h, vv = v[id] * dt / h, s = Math.hypot(uu, vv); if (s < 0.02) continue;
          const L = Math.min(st * sx * 0.95, s * sx * 7); arrow(ctx, (i - 0.5) * sx, (j - 0.5) * sy, uu / s * L, vv / s * L, inkA(.6), 1.3, 4); } }
      if (!proj) { ctx.fillStyle = COL.warnBg; ctx.fillRect(8, 6, 300, 24); label(ctx, "⚠ Đã tắt ∇·u = 0: chất lưu đang bị nén", 14, 23, { color: COL.warnTx, size: 13, weight: 700 }); }
      else if (mode === "press") label(ctx, "đỏ: áp cao · xanh: áp thấp", 12, 20, { color: COL.ink, weight: 600 });
    } });
  }

  /* ---------- vòng lặp chung ---------- */
  let lastT = 0;
  requestAnimationFrame(function loop(now) {
    // các mô phỏng tiến một bước cố định mỗi khung hình → giới hạn ~60 khung/giây để màn hình 120 Hz+ không chạy nhanh gấp đôi
    if (lastT && now - lastT < 1000 / 66) { requestAnimationFrame(loop); return; }
    const dt = Math.min(0.05, lastT ? (now - lastT) / 1000 : 0.016); lastT = now;
    for (const d of demos) if (d.visible) { try { d.step(dt, now / 1000); } catch (e) { console.error(e); } }
    requestAnimationFrame(loop);
  });
});
