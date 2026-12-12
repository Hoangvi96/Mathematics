/* ==========================================================
   MML — tiện ích dùng chung cho mọi chương
   - renderMath(): KaTeX offline + macro chung
   - buildTOC(): mục lục bên trái + scroll spy + thanh tiến độ
   - linkSymbols(): rê chuột lên ký hiệu → tô sáng mọi chỗ cùng ký hiệu
   - Plot: vẽ SVG nhỏ gọn (trục, đường, điểm, elip)
   - stats: hàm Gaussian 1D/2D
   ========================================================== */
const MML = (() => {
  const COLORS = ["#2a78d6", "#e0782b", "#2fa36b", "#8b5cf6"];

  /* ---------- KaTeX ---------- */
  // Ký hiệu có màu: \mu_k → \sym{mu}{\mu_k}
  const MACROS = {
    "\\sym": "\\htmlClass{sym sym-#1}{#2}",
    "\\N": "\\mathcal{N}",
    "\\E": "\\mathbb{E}",
    "\\R": "\\mathbb{R}",
    "\\T": "^{\\top}",
    "\\cmu": "\\htmlClass{sym sym-mu}{\\mu_k}",
    "\\csig": "\\htmlClass{sym sym-sigma}{\\Sigma_k}",
    "\\cpi": "\\htmlClass{sym sym-pi}{\\pi_k}",
    "\\crnk": "\\htmlClass{sym sym-r}{r_{nk}}",
  };
  function renderMath(root = document.body) {
    if (!window.renderMathInElement) return;
    renderMathInElement(root, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "$", right: "$", display: false },
      ],
      macros: MACROS, trust: true, strict: false, throwOnError: false,
    });
  }
  function tex(s, display = false) {
    return katex.renderToString(s, { macros: MACROS, trust: true, strict: false, throwOnError: false, displayMode: display });
  }

  /* ---------- mục lục + scroll spy ---------- */
  function label(h) {
    const num = h.querySelector(".num");
    const rest = [...h.childNodes].filter(n => !(n.classList && (n.classList.contains("num") || n.classList.contains("small")))).map(n => n.textContent).join("").trim();
    return (num ? num.textContent + ". " : "") + rest;
  }
  function buildTOC() {
    const nav = document.querySelector(".toc ol");
    if (!nav) return;
    const heads = [...document.querySelectorAll("main h2[id], main h3[id]")];
    nav.innerHTML = heads.map(h =>
      `<li class="${h.tagName === "H3" ? "sub" : ""}"><a href="#${h.id}">${h.dataset.toc || label(h)}</a></li>`).join("");
    const links = [...nav.querySelectorAll("a")];
    const bar = document.querySelector(".progress");
    // màn hình hẹp: mục lục thành ngăn kéo, mở bằng nút nổi ở góc dưới trái
    const toc = nav.closest(".toc"), fab = document.createElement("button"), scrim = document.createElement("div");
    fab.type = "button"; fab.className = "toc-fab"; fab.setAttribute("aria-expanded", "false");
    fab.innerHTML = '<span aria-hidden="true">☰</span> Mục lục<span class="cur"></span>';
    scrim.className = "toc-scrim"; document.body.append(fab, scrim); document.body.classList.add("has-toc-fab");
    const curEl = fab.querySelector(".cur");
    const open = v => { document.body.classList.toggle("toc-open", v); fab.setAttribute("aria-expanded", v);
      if (v) { const a = nav.querySelector("a.active"); if (a) toc.scrollTop = a.offsetTop - toc.clientHeight / 3; } };
    fab.addEventListener("click", () => open(!document.body.classList.contains("toc-open")));
    scrim.addEventListener("click", () => open(false));
    toc.addEventListener("click", e => { if (e.target.closest("a")) open(false); });
    addEventListener("keydown", e => { if (e.key === "Escape") open(false); });
    let lastCur = null, lastReached = null, ticking = false;
    const onScroll = () => {
      ticking = false;
      let cur = heads[0];
      for (const h of heads) if (h.getBoundingClientRect().top < 120) cur = h;
      const reached = cur.getBoundingClientRect().top < 120;
      if (cur !== lastCur || reached !== lastReached) { lastCur = cur; lastReached = reached;
        links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + cur.id));
        const h2 = cur.tagName === "H2" ? cur : heads.slice(0, heads.indexOf(cur) + 1).reverse().find(h => h.tagName === "H2");
        const num = h2 && h2.querySelector(".num"); curEl.textContent = num && reached ? " · " + num.textContent.replace(/\.$/, "") : ""; }
      if (bar) {
        const max = document.documentElement.scrollHeight - innerHeight;
        bar.style.width = (100 * scrollY / Math.max(1, max)) + "%";
      }
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
  }

  /* ---------- canvas kéo-thả trên màn hình cảm ứng ----------
     Vuốt trên canvas vẫn cuộn trang; chỉ khi ngón tay chạm trúng một điểm kéo được
     (widget gọi setPointerCapture trong pointerdown) thì mới chặn cuộn để kéo. */
  function grabTouch(cv) {
    cv.classList.remove("touch-draw"); let grab = false;
    const cap = cv.setPointerCapture.bind(cv);
    cv.setPointerCapture = id => { grab = true; try { cap(id); } catch (e) {} };
    const end = () => { grab = false; };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    const stop = e => { if (grab && e.cancelable) e.preventDefault(); };
    cv.addEventListener("touchstart", stop, { passive: false }); cv.addEventListener("touchmove", stop, { passive: false });
  }
  /* chạm để chọn: dùng "click" để một cú vuốt cuộn trang không bị tính là chạm */
  function onTap(cv, fn) { cv.classList.remove("touch-draw"); cv.classList.add("tap"); cv.addEventListener("click", fn); }

  /* ---------- liên kết ký hiệu ---------- */
  function linkSymbols() {
    document.addEventListener("mouseover", e => {
      const s = e.target.closest(".sym");
      if (!s) return;
      const cls = [...s.classList].find(c => c.startsWith("sym-"));
      document.querySelectorAll("." + cls).forEach(el => el.classList.add("hl"));
      document.querySelectorAll(`[data-sym="${cls}"]`).forEach(el => el.classList.add("hl"));
    });
    document.addEventListener("mouseout", e => {
      if (!e.target.closest(".sym")) return;
      document.querySelectorAll(".hl").forEach(el => el.classList.remove("hl"));
    });
  }

  /* ---------- nút copy cho code ---------- */
  function copyButtons() {
    document.querySelectorAll("pre.code").forEach(pre => {
      const b = document.createElement("button");
      b.className = "copy"; b.textContent = "Copy";
      b.onclick = () => { navigator.clipboard.writeText(pre.innerText.replace(/^Copy\n?/, "")); b.textContent = "Đã copy"; setTimeout(() => b.textContent = "Copy", 1200); };
      pre.appendChild(b);
    });
  }

  /* ---------- Gaussian ---------- */
  const SQ2PI = Math.sqrt(2 * Math.PI);
  const npdf = (x, m, v) => Math.exp(-0.5 * (x - m) ** 2 / v) / (SQ2PI * Math.sqrt(v));
  function npdf2(x, m, S) {               // S = [a, b, c] = [[a,b],[b,c]]
    const [a, b, c] = S, det = a * c - b * b;
    const dx = x[0] - m[0], dy = x[1] - m[1];
    const q = (c * dx * dx - 2 * b * dx * dy + a * dy * dy) / det;
    return Math.exp(-0.5 * q) / (2 * Math.PI * Math.sqrt(det));
  }
  function randn(rng = Math.random) {
    let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function seeded(seed = 1) {               // mulberry32
    return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  /* ---------- Plot: SVG gọn ---------- */
  const NS = "http://www.w3.org/2000/svg";
  class Plot {
    constructor(el, { w = 720, h = 300, xr = [0, 1], yr = [0, 1], pad = [16, 18, 36, 44], xlabel = "", ylabel = "", xticks, yticks, equal = false } = {}) {
      this.svg = document.createElementNS(NS, "svg");
      this.svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      el.appendChild(this.svg);
      Object.assign(this, { w, h, pad, xr, yr, xlabel, ylabel, xticks, yticks });
      const [t, r, b, l] = pad;
      this.iw = w - l - r; this.ih = h - t - b;
      if (equal) {                            // cùng tỉ lệ x/y
        const s = Math.min(this.iw / (xr[1] - xr[0]), this.ih / (yr[1] - yr[0]));
        const cx = (xr[0] + xr[1]) / 2, cy = (yr[0] + yr[1]) / 2;
        this.xr = [cx - this.iw / s / 2, cx + this.iw / s / 2]; this.yr = [cy - this.ih / s / 2, cy + this.ih / s / 2];
      }
      this.axes = this.g(); this.layer = this.g(); this.top = this.g();
      this.drawAxes();
    }
    X(v) { return this.pad[3] + (v - this.xr[0]) / (this.xr[1] - this.xr[0]) * this.iw; }
    Y(v) { return this.pad[0] + this.ih - (v - this.yr[0]) / (this.yr[1] - this.yr[0]) * this.ih; }
    invX(px) { return this.xr[0] + (px - this.pad[3]) / this.iw * (this.xr[1] - this.xr[0]); }
    invY(py) { return this.yr[0] + (this.pad[0] + this.ih - py) / this.ih * (this.yr[1] - this.yr[0]); }
    g(parent = this.svg) { const g = document.createElementNS(NS, "g"); parent.appendChild(g); return g; }
    el(tag, attrs, parent = this.layer) {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      parent.appendChild(e); return e;
    }
    clear(layer = this.layer) { while (layer.firstChild) layer.removeChild(layer.firstChild); }
    drawAxes() {
      const { pad: [t, , , l], iw, ih } = this, A = this.axes;
      this.clear(A);
      const ticks = (r, n) => { const st = niceStep((r[1] - r[0]) / n); const out = []; for (let v = Math.ceil(r[0] / st) * st; v <= r[1] + 1e-9; v += st) out.push(+v.toFixed(6)); return out; };
      for (const v of this.yticks || ticks(this.yr, 4)) {
        this.el("line", { x1: l, x2: l + iw, y1: this.Y(v), y2: this.Y(v), stroke: "#eeeae2" }, A);
        this.el("text", { x: l - 8, y: this.Y(v) + 4, "text-anchor": "end", "font-size": 11, fill: "#5d6670" }, A).textContent = v;
      }
      for (const v of this.xticks || ticks(this.xr, 8)) {
        this.el("text", { x: this.X(v), y: t + ih + 16, "text-anchor": "middle", "font-size": 11, fill: "#5d6670" }, A).textContent = v;
      }
      this.el("path", { d: `M${l},${t}V${t + ih}H${l + iw}`, fill: "none", stroke: "#9aa1a9" }, A);
      if (this.xlabel) this.el("text", { x: l + iw / 2, y: t + ih + 32, "text-anchor": "middle", "font-size": 12, fill: "#5d6670" }, A).textContent = this.xlabel;
      if (this.ylabel) this.el("text", { transform: `translate(12,${t + ih / 2}) rotate(-90)`, "text-anchor": "middle", "font-size": 12, fill: "#5d6670" }, A).textContent = this.ylabel;
    }
    line(xs, ys, { color = "#000", width = 2, dash = "", opacity = 1, fill = "none", layer = this.layer } = {}) {
      const d = xs.map((x, i) => `${i ? "L" : "M"}${this.X(x).toFixed(1)},${this.Y(Math.max(this.yr[0], Math.min(this.yr[1], ys[i]))).toFixed(1)}`).join("");
      return this.el("path", { d, fill, stroke: color, "stroke-width": width, "stroke-dasharray": dash, opacity, "stroke-linejoin": "round" }, layer);
    }
    area(xs, ys, { color = "#000", opacity = .12, layer = this.layer } = {}) {
      const d = `M${this.X(xs[0])},${this.Y(0)}` + xs.map((x, i) => `L${this.X(x).toFixed(1)},${this.Y(Math.min(this.yr[1], ys[i])).toFixed(1)}`).join("") + `L${this.X(xs[xs.length - 1])},${this.Y(0)}Z`;
      return this.el("path", { d, fill: color, opacity, stroke: "none" }, layer);
    }
    dot(x, y, { r = 4, color = "#000", stroke = "none", sw = 0, opacity = 1, layer = this.layer } = {}) {
      return this.el("circle", { cx: this.X(x), cy: this.Y(y), r, fill: color, stroke, "stroke-width": sw, opacity }, layer);
    }
    vline(x, { color = "#000", opacity = .35, dash = "4,3", layer = this.layer } = {}) {
      return this.el("line", { x1: this.X(x), x2: this.X(x), y1: this.pad[0], y2: this.pad[0] + this.ih, stroke: color, opacity, "stroke-dasharray": dash }, layer);
    }
    text(x, y, s, { size = 12, color = "#1f2328", anchor = "middle", weight = 400, layer = this.top } = {}) {
      const t = this.el("text", { x: this.X(x), y: this.Y(y), "font-size": size, fill: color, "text-anchor": anchor, "font-weight": weight }, layer);
      t.textContent = s; return t;
    }
    ellipse(m, S, { color = "#000", k = 1, width = 2, opacity = 1, layer = this.layer } = {}) {
      const [a, b, c] = S, tr = (a + c) / 2, d = Math.sqrt(((a - c) / 2) ** 2 + b * b);
      const l1 = tr + d, l2 = Math.max(tr - d, 1e-9);
      const ang = Math.atan2(l1 - a, b || 1e-12) * 180 / Math.PI;
      const sx = this.iw / (this.xr[1] - this.xr[0]), sy = this.ih / (this.yr[1] - this.yr[0]);
      const cx = this.X(m[0]), cy = this.Y(m[1]);
      return this.el("ellipse", { cx, cy, rx: k * Math.sqrt(l1) * sx, ry: k * Math.sqrt(l2) * sy,
        transform: `rotate(${-ang} ${cx} ${cy})`, fill: "none", stroke: color, "stroke-width": width, opacity }, layer);
    }
    star(x, y, { r = 9, layer = this.top } = {}) {
      const cx = this.X(x), cy = this.Y(y), pts = [];
      for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .42 : r; pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy - rr * Math.sin(a)).toFixed(1)}`); }
      return this.el("polygon", { points: pts.join(" "), fill: "#f5c518", stroke: "#000", "stroke-width": 1 }, layer);
    }
  }
  function niceStep(raw) { const p = 10 ** Math.floor(Math.log10(raw)), f = raw / p; return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p; }
  const linspace = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  const fmt = (v, d = 2) => (Math.abs(v) < 1e-9 ? 0 : v).toFixed(d);
  function mix(hexes, ws) {               // trộn màu theo trọng số
    let r = 0, g = 0, b = 0;
    hexes.forEach((h, i) => { const n = parseInt(h.slice(1), 16); r += ws[i] * (n >> 16); g += ws[i] * (n >> 8 & 255); b += ws[i] * (n & 255); });
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  }

  function init() { renderMath(); buildTOC(); linkSymbols(); copyButtons(); }
  return { COLORS, MACROS, renderMath, tex, init, grabTouch, onTap, Plot, npdf, npdf2, randn, seeded, linspace, fmt, mix };
})();
