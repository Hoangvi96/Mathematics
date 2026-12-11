/* =========================================================
   Quaternion — script khung trang
   - Macro KaTeX riêng của bài, gộp vào MML.MACROS rồi gọi MML.init()
     (mục lục, thanh tiến độ, render công thức dùng chung với các bài khác)
   - Nút mở/đóng tất cả chứng minh
   - GTH.Plot: vẽ đồ thị 2D trên canvas (giống bộ Giải tích hàm)
   ========================================================= */
(function () {
  "use strict";

  var MACROS = {
    "\\R": "\\mathbb{R}", "\\C": "\\mathbb{C}", "\\N": "\\mathbb{N}", "\\Z": "\\mathbb{Z}",
    "\\HH": "\\mathbb{H}",
    "\\norm": "\\left\\lVert #1 \\right\\rVert",
    "\\abs": "\\left\\lvert #1 \\right\\rvert",
    "\\ip": "\\left\\langle #1,\\, #2 \\right\\rangle",
    "\\Re": "\\operatorname{Re}", "\\Im": "\\operatorname{Im}",
    "\\SO": "\\mathrm{SO}(3)", "\\SU": "\\mathrm{SU}(2)",
    "\\dd": "\\,\\mathrm{d}",
    "\\bi": "\\mathbf{i}", "\\bj": "\\mathbf{j}", "\\bk": "\\mathbf{k}",
    "\\vv": "\\mathbf{#1}",
    "\\qc": "\\overline{#1}",
    "\\slerp": "\\operatorname{slerp}",
    "\\sinc": "\\operatorname{sinc}",
    "\\tr": "\\operatorname{tr}"
  };

  /* Mở / đóng tất cả chứng minh (nút nằm trong khung "Đọc thế nào") */
  function proofToggle() {
    var btn = document.getElementById("toggle-proofs");
    if (!btn) return;
    var open = false;
    btn.addEventListener("click", function () {
      open = !open;
      document.querySelectorAll("details.proof, details.solution").forEach(function (d) { d.open = open; });
      btn.textContent = open ? "Đóng tất cả chứng minh" : "Mở tất cả chứng minh";
    });
  }

  function openFromHash() {
    var id = location.hash.slice(1); if (!id) return;
    var el = document.getElementById(id);
    if (el && el.tagName === "DETAILS") el.open = true;
  }

  /* ---------- GTH.Plot (2D) ---------- */
  function Plot(canvas, opts) {
    opts = opts || {};
    this.canvas = canvas; this.ctx = canvas.getContext("2d");
    this.xmin = opts.xmin != null ? opts.xmin : -1; this.xmax = opts.xmax != null ? opts.xmax : 1;
    this.ymin = opts.ymin != null ? opts.ymin : -1; this.ymax = opts.ymax != null ? opts.ymax : 1;
    this.pad = opts.pad != null ? opts.pad : 30;
    this.resize();
  }
  Plot.prototype.resize = function () {
    var dpr = window.devicePixelRatio || 1;
    var w = this.canvas.clientWidth || this.canvas.width;
    var h = Math.round(w * (this.canvas.dataset.ratio ? +this.canvas.dataset.ratio : 0.6));
    this.canvas.width = w * dpr; this.canvas.height = h * dpr; this.canvas.style.height = h + "px";
    this.w = w; this.h = h; this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  Plot.prototype.X = function (x) { return this.pad + (x - this.xmin) / (this.xmax - this.xmin) * (this.w - 2 * this.pad); };
  Plot.prototype.Y = function (y) { return this.h - this.pad - (y - this.ymin) / (this.ymax - this.ymin) * (this.h - 2 * this.pad); };
  Plot.prototype.color = function (name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || name; };
  Plot.prototype.clear = function () { this.ctx.clearRect(0, 0, this.w, this.h); };
  Plot.prototype.axes = function (o) {
    o = o || {};
    var c = this.ctx, grid = this.color("--border"), ink = this.color("--muted");
    c.save(); c.lineWidth = 1; c.font = "11px " + this.color("--font-ui"); c.fillStyle = ink;
    var sx = o.stepX || niceStep(this.xmax - this.xmin), sy = o.stepY || niceStep(this.ymax - this.ymin);
    c.strokeStyle = grid;
    for (var x = Math.ceil(this.xmin / sx - 1e-9) * sx; x <= this.xmax + 1e-9; x += sx) {
      c.beginPath(); c.moveTo(this.X(x), this.Y(this.ymin)); c.lineTo(this.X(x), this.Y(this.ymax)); c.stroke();
      if (!o.noLabels) c.fillText(o.fmtX ? o.fmtX(x) : fmt(x), this.X(x) + 2, this.Y(Math.max(this.ymin, Math.min(0, this.ymax))) + 12);
    }
    for (var y = Math.ceil(this.ymin / sy - 1e-9) * sy; y <= this.ymax + 1e-9; y += sy) {
      c.beginPath(); c.moveTo(this.X(this.xmin), this.Y(y)); c.lineTo(this.X(this.xmax), this.Y(y)); c.stroke();
      if (!o.noLabels && Math.abs(y) > 1e-9) c.fillText(fmt(y), this.X(Math.max(this.xmin, Math.min(0, this.xmax))) + 3, this.Y(y) - 3);
    }
    c.strokeStyle = ink; c.lineWidth = 1.2;
    if (this.ymin <= 0 && this.ymax >= 0) { c.beginPath(); c.moveTo(this.X(this.xmin), this.Y(0)); c.lineTo(this.X(this.xmax), this.Y(0)); c.stroke(); }
    if (this.xmin <= 0 && this.xmax >= 0) { c.beginPath(); c.moveTo(this.X(0), this.Y(this.ymin)); c.lineTo(this.X(0), this.Y(this.ymax)); c.stroke(); }
    c.restore();
  };
  Plot.prototype.path = function (pts, style) {
    style = style || {};
    var c = this.ctx; c.save();
    c.strokeStyle = style.color || this.color("--accent"); c.lineWidth = style.width || 2;
    if (style.dash) c.setLineDash(style.dash);
    c.beginPath(); var started = false;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      if (p == null || !isFinite(p[1])) { started = false; continue; }
      if (!started) { c.moveTo(this.X(p[0]), this.Y(p[1])); started = true; } else c.lineTo(this.X(p[0]), this.Y(p[1]));
    }
    if (style.close) c.closePath();
    if (style.fill) { c.globalAlpha = style.fillAlpha || 0.15; c.fillStyle = style.fill; c.fill(); c.globalAlpha = 1; }
    c.stroke(); c.restore();
  };
  Plot.prototype.fn = function (f, style, n) {
    n = n || 600; var pts = [];
    var a = style && style.from != null ? style.from : this.xmin, b = style && style.to != null ? style.to : this.xmax;
    for (var i = 0; i <= n; i++) { var x = a + (b - a) * i / n; pts.push([x, f(x)]); }
    this.path(pts, style);
  };
  Plot.prototype.dot = function (x, y, style) {
    style = style || {};
    var c = this.ctx; c.save(); c.fillStyle = style.color || this.color("--accent");
    c.beginPath(); c.arc(this.X(x), this.Y(y), style.r || 4, 0, 2 * Math.PI); c.fill(); c.restore();
  };
  Plot.prototype.vline = function (x, style) {
    style = style || {};
    var c = this.ctx; c.save(); c.strokeStyle = style.color || this.color("--muted"); c.lineWidth = style.width || 1;
    if (style.dash) c.setLineDash(style.dash);
    c.beginPath(); c.moveTo(this.X(x), this.Y(this.ymin)); c.lineTo(this.X(x), this.Y(this.ymax)); c.stroke(); c.restore();
  };
  Plot.prototype.text = function (s, x, y, style) {
    style = style || {};
    var c = this.ctx; c.save(); c.fillStyle = style.color || this.color("--text");
    c.font = (style.bold ? "600 " : "") + (style.size || 13) + "px " + this.color("--font-ui");
    c.textAlign = style.align || "left"; c.fillText(s, this.X(x) + (style.dx || 0), this.Y(y) + (style.dy || 0)); c.restore();
  };
  function niceStep(range) {
    var raw = range / 8, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  }
  function fmt(v) { return Math.abs(v) < 1e-9 ? "0" : (+v.toFixed(3)).toString(); }

  window.GTH = { Plot: Plot, renderMath: function (root) { MML.renderMath(root); }, palette: ["#2a78d6", "#e0782b", "#2fa36b", "#8b5cf6", "#c0392b", "#0f766e"] };

  document.addEventListener("DOMContentLoaded", function () {
    Object.assign(MML.MACROS, MACROS); MML.init(); proofToggle(); openFromHash();
  });
  window.addEventListener("hashchange", openFromHash);
})();
