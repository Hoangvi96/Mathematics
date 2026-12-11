/* =========================================================
   Q   : thư viện quaternion nhỏ, q = [w, x, y, z] = w + xi + yj + zk
   V3D : khung nhìn 3D trên canvas (kéo chuột để xoay camera)
   ========================================================= */
(function () {
  "use strict";

  /* ---------------- vectơ 3 chiều ---------------- */
  var V = {
    add: function (a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; },
    sub: function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; },
    mul: function (a, s) { return [a[0] * s, a[1] * s, a[2] * s]; },
    dot: function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; },
    cross: function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; },
    len: function (a) { return Math.hypot(a[0], a[1], a[2]); },
    unit: function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    lerp: function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  };

  /* ---------------- quaternion ---------------- */
  var Q = {
    id: function () { return [1, 0, 0, 0]; },
    mul: function (p, q) {
      return [
        p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3],
        p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
        p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1],
        p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]
      ];
    },
    conj: function (q) { return [q[0], -q[1], -q[2], -q[3]]; },
    neg: function (q) { return [-q[0], -q[1], -q[2], -q[3]]; },
    add: function (p, q) { return [p[0] + q[0], p[1] + q[1], p[2] + q[2], p[3] + q[3]]; },
    scale: function (q, s) { return [q[0] * s, q[1] * s, q[2] * s, q[3] * s]; },
    dot: function (p, q) { return p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3]; },
    norm: function (q) { return Math.hypot(q[0], q[1], q[2], q[3]); },
    normalize: function (q) { var n = Q.norm(q) || 1; return Q.scale(q, 1 / n); },
    inv: function (q) { var n2 = Q.dot(q, q); return [q[0] / n2, -q[1] / n2, -q[2] / n2, -q[3] / n2]; },
    /* q = cos(θ/2) + u sin(θ/2) */
    axisAngle: function (u, th) { u = V.unit(u); var s = Math.sin(th / 2); return [Math.cos(th / 2), u[0] * s, u[1] * s, u[2] * s]; },
    /* v ↦ q v q̄  (q đơn vị) */
    rotate: function (q, v) {
      var r = Q.mul(Q.mul(q, [0, v[0], v[1], v[2]]), Q.conj(q));
      return [r[1], r[2], r[3]];
    },
    matrix: function (q) {
      var w = q[0], x = q[1], y = q[2], z = q[3];
      return [
        [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
        [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
        [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]
      ];
    },
    exp: function (q) {
      var v = [q[1], q[2], q[3]], t = V.len(v), e = Math.exp(q[0]);
      var s = t < 1e-12 ? 1 : Math.sin(t) / t;
      return [e * Math.cos(t), e * s * v[0], e * s * v[1], e * s * v[2]];
    },
    log: function (q) {
      var n = Q.norm(q), v = [q[1], q[2], q[3]], t = V.len(v);
      var a = Math.atan2(t, q[0]), s = t < 1e-12 ? 0 : a / t;
      if (t < 1e-12 && q[0] < 0) return [Math.log(n), Math.PI, 0, 0]; // số thực âm: chọn trục i (u không duy nhất)
      return [Math.log(n), s * v[0], s * v[1], s * v[2]];
    },
    pow: function (q, t) { return Q.exp(Q.scale(Q.log(q), t)); },
    slerp: function (a, b, t) {
      var d = Q.dot(a, b);
      if (d < 0) { b = Q.neg(b); d = -d; }
      if (d > 0.9999995) return Q.normalize(Q.add(Q.scale(a, 1 - t), Q.scale(b, t)));
      var O = Math.acos(d), s = Math.sin(O);
      return Q.add(Q.scale(a, Math.sin((1 - t) * O) / s), Q.scale(b, Math.sin(t * O) / s));
    },
    nlerp: function (a, b, t) {
      if (Q.dot(a, b) < 0) b = Q.neg(b);
      return Q.normalize(Q.add(Q.scale(a, 1 - t), Q.scale(b, t)));
    },
    /* Góc Euler Z-Y-X (yaw ψ, pitch θ, roll φ): R = Rz(ψ) Ry(θ) Rx(φ) */
    fromEuler: function (psi, th, phi) {
      var cp = Math.cos(psi / 2), sp = Math.sin(psi / 2), ct = Math.cos(th / 2), st = Math.sin(th / 2),
        cf = Math.cos(phi / 2), sf = Math.sin(phi / 2);
      return [
        cf * ct * cp + sf * st * sp,
        sf * ct * cp - cf * st * sp,
        cf * st * cp + sf * ct * sp,
        cf * ct * sp - sf * st * cp
      ];
    },
    toEuler: function (q) {
      var w = q[0], x = q[1], y = q[2], z = q[3];
      var s = Math.max(-1, Math.min(1, 2 * (w * y - z * x)));
      return [Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)), Math.asin(s), Math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y))];
    },
    /* góc quay (rad, trong [0, π]) giữa hai hướng */
    angleBetween: function (a, b) { return 2 * Math.acos(Math.min(1, Math.abs(Q.dot(Q.normalize(a), Q.normalize(b))))); },
    fmt: function (q, d) {
      d = d == null ? 3 : d;
      function f(v) { var s = Math.abs(v).toFixed(d); return s; }
      function sg(v) { return v < 0 && +Math.abs(v).toFixed(d) !== 0 ? " − " : " + "; }
      var w = q[0];
      var head = (w < 0 && +Math.abs(w).toFixed(d) !== 0 ? "−" : "") + f(w);
      return head + sg(q[1]) + f(q[1]) + "i" + sg(q[2]) + f(q[2]) + "j" + sg(q[3]) + f(q[3]) + "k";
    }
  };

  /* ---------------- khung nhìn 3D ---------------- */
  function V3D(canvas, opts) {
    opts = opts || {};
    this.cv = canvas; this.ctx = canvas.getContext("2d");
    this.az = opts.az != null ? opts.az : 0.6;     // góc phương vị camera
    this.el = opts.el != null ? opts.el : 0.42;    // góc nâng camera
    this.zoom = opts.zoom || 1;
    this.persp = opts.persp != null ? opts.persp : 7;
    this.items = [];
    this.onchange = null;
    this.resize();
    var self = this, drag = null;
    canvas.classList.add("drag");
    function down(e) {
      var p = e.touches ? e.touches[0] : e; drag = [p.clientX, p.clientY, self.az, self.el];
      if (!e.touches) e.preventDefault();          // chuột: không bôi đen chữ khi kéo
    }
    function move(e) {
      if (!drag) return;
      var p = e.touches ? e.touches[0] : e;
      self.az = drag[2] - (p.clientX - drag[0]) * 0.01;
      // cảm ứng: vuốt dọc để cuộn trang (touch-action: pan-y), chỉ vuốt ngang mới xoay
      if (!e.touches) self.el = Math.max(-1.45, Math.min(1.45, drag[3] + (p.clientY - drag[1]) * 0.01));
      if (self.onchange) self.onchange();
    }
    function up() { drag = null; }
    canvas.addEventListener("mousedown", down); window.addEventListener("mousemove", move); window.addEventListener("mouseup", up);
    canvas.addEventListener("touchstart", down, { passive: true }); canvas.addEventListener("touchmove", move, { passive: true });
    window.addEventListener("touchend", up); window.addEventListener("touchcancel", up);
  }
  V3D.prototype.resize = function () {
    var dpr = window.devicePixelRatio || 1;
    var w = this.cv.clientWidth || 600;
    var h = Math.round(w * (this.cv.dataset.ratio ? +this.cv.dataset.ratio : 0.62));
    this.cv.width = w * dpr; this.cv.height = h * dpr; this.cv.style.height = h + "px";
    this.w = w; this.h = h; this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  V3D.prototype.basis = function () {
    var ca = Math.cos(this.az), sa = Math.sin(this.az), ce = Math.cos(this.el), se = Math.sin(this.el);
    this._c = [ce * ca, ce * sa, se];       // hướng về camera
    this._r = [-sa, ca, 0];                 // phải
    this._u = [-se * ca, -se * sa, ce];     // lên
  };
  V3D.prototype.P = function (p) {
    var d = V.dot(p, this._c), f = this.persp ? this.persp / (this.persp - d) : 1;
    var s = Math.min(this.w, this.h) * 0.2 * this.zoom * f;
    return [this.w / 2 + s * V.dot(p, this._r), this.h / 2 - s * V.dot(p, this._u), d];
  };
  V3D.prototype.begin = function () { this.basis(); this.items = []; };
  V3D.prototype.line = function (a, b, st) { this.items.push({ t: "l", p: [a, b], s: st || {} }); };
  V3D.prototype.poly = function (pts, st) { this.items.push({ t: "p", p: pts, s: st || {} }); };
  V3D.prototype.dot = function (a, st) { this.items.push({ t: "d", p: [a], s: st || {} }); };
  V3D.prototype.label = function (a, txt, st) { this.items.push({ t: "x", p: [a], s: st || {}, txt: txt }); };
  V3D.prototype.polyline = function (pts, st) {
    for (var i = 0; i + 1 < pts.length; i++) this.line(pts[i], pts[i + 1], st);
  };
  V3D.prototype.arrow = function (a, b, st) {
    st = st || {};
    this.line(a, b, st);
    this.items.push({ t: "h", p: [a, b], s: st });
  };
  V3D.prototype.circle = function (c, n, r, st, from, to) {
    n = V.unit(n);
    var a = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    var e1 = V.unit(V.cross(n, a)), e2 = V.cross(n, e1), pts = [];
    from = from || 0; to = to == null ? 2 * Math.PI : to;
    for (var i = 0; i <= 72; i++) {
      var t = from + (to - from) * i / 72;
      pts.push(V.add(c, V.add(V.mul(e1, r * Math.cos(t)), V.mul(e2, r * Math.sin(t)))));
    }
    this.polyline(pts, st);
  };
  V3D.prototype.render = function () {
    var self = this, c = this.ctx;
    c.clearRect(0, 0, this.w, this.h);
    this.items.forEach(function (it) {
      it.q = it.p.map(function (p) { return self.P(p); });
      var d = 0; it.q.forEach(function (q) { d += q[2]; }); it.z = d / it.q.length + (it.s.bias || 0);
    });
    this.items.sort(function (a, b) { return a.z - b.z; });
    this.items.forEach(function (it) {
      var s = it.s, q = it.q;
      c.save();
      c.globalAlpha = s.alpha != null ? s.alpha : 1;
      if (it.t === "l") {
        c.strokeStyle = s.color || "#1f2328"; c.lineWidth = s.width || 1.5; c.lineCap = "round";
        if (s.dash) c.setLineDash(s.dash);
        c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.lineTo(q[1][0], q[1][1]); c.stroke();
      } else if (it.t === "h") {
        var dx = q[1][0] - q[0][0], dy = q[1][1] - q[0][1], a = Math.atan2(dy, dx), L = s.head || 9;
        if (Math.hypot(dx, dy) > 2) {
          c.fillStyle = s.color || "#1f2328";
          c.beginPath(); c.moveTo(q[1][0], q[1][1]);
          c.lineTo(q[1][0] - L * Math.cos(a - 0.38), q[1][1] - L * Math.sin(a - 0.38));
          c.lineTo(q[1][0] - L * Math.cos(a + 0.38), q[1][1] - L * Math.sin(a + 0.38));
          c.closePath(); c.fill();
        }
      } else if (it.t === "p") {
        c.fillStyle = s.fill || "#ccc";
        c.beginPath(); c.moveTo(q[0][0], q[0][1]);
        for (var i = 1; i < q.length; i++) c.lineTo(q[i][0], q[i][1]);
        c.closePath(); c.fill();
        if (s.stroke) { c.strokeStyle = s.stroke; c.lineWidth = s.width || 0.6; c.lineJoin = "round"; c.stroke(); }
      } else if (it.t === "d") {
        c.fillStyle = s.color || "#1f2328";
        c.beginPath(); c.arc(q[0][0], q[0][1], s.r || 3.5, 0, 2 * Math.PI); c.fill();
      } else if (it.t === "x") {
        c.fillStyle = s.color || "#1f2328";
        c.font = (s.bold ? "700 " : "600 ") + (s.size || 13) + "px -apple-system, Segoe UI, Roboto, Arial, sans-serif";
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(it.txt, q[0][0] + (s.dx || 0), q[0][1] + (s.dy || 0));
      }
      c.restore();
    });
  };

  /* Trục toạ độ thế giới + lưới mặt phẳng z = 0 */
  V3D.prototype.worldAxes = function (L, opts) {
    opts = opts || {};
    L = L || 1.6;
    var cols = ["#d9483b", "#2fa36b", "#2a78d6"], names = ["x", "y", "z"];
    for (var k = 0; k < 3; k++) {
      var e = [0, 0, 0]; e[k] = L;
      this.arrow([0, 0, 0], e, { color: cols[k], width: 1.2, alpha: opts.alpha || 0.55, head: 7 });
      var e2 = [0, 0, 0]; e2[k] = L * 1.1;
      this.label(e2, names[k], { color: cols[k], size: 12, alpha: 0.8 });
    }
    if (opts.grid) {
      var g = opts.grid, st = { color: "#c9c4b8", width: 0.7, alpha: 0.6, bias: -50 };
      for (var i = -g; i <= g; i += 0.5) {
        this.line([i, -g, 0], [i, g, 0], st); this.line([-g, i, 0], [g, i, 0], st);
      }
    }
  };
  /* Mặt cầu đơn vị dạng lưới mờ */
  V3D.prototype.sphere = function (r, st) {
    r = r || 1; st = st || { color: "#b9b4a8", width: 0.6, alpha: 0.5 };
    for (var k = -2; k <= 2; k++) {
      var z = r * Math.sin(k * Math.PI / 6), rr = r * Math.cos(k * Math.PI / 6);
      this.circle([0, 0, z], [0, 0, 1], rr, st);
    }
    for (var m = 0; m < 6; m++) {
      var a = m * Math.PI / 6;
      this.circle([0, 0, 0], [Math.cos(a), Math.sin(a), 0], r, st);
    }
  };

  /* ---------------- mô hình máy bay giấy ----------------
     mũi theo +x, cánh dọc trục y, nóc theo +z            */
  var PLANE = (function () {
    var nose = [1.15, 0, 0], tail = [-1.0, 0, 0.02], top = [-0.15, 0, 0.16], bot = [-0.15, 0, -0.12],
      L = [-0.15, 0.13, 0], R = [-0.15, -0.13, 0];
    var body = "#e9e4d8", wing = "#2a78d6", fin = "#e0782b", stab = "#5b8fd6";
    var F = [];
    function f(p, c) { F.push({ p: p, c: c }); }
    f([nose, top, L], body); f([nose, L, bot], body); f([nose, bot, R], body); f([nose, R, top], body);
    f([tail, L, top], body); f([tail, bot, L], body); f([tail, R, bot], body); f([tail, top, R], body);
    f([[0.3, 0.05, 0], [-0.32, 1.05, 0], [-0.55, 1.05, 0], [-0.42, 0.05, 0]], wing);
    f([[0.3, -0.05, 0], [-0.42, -0.05, 0], [-0.55, -1.05, 0], [-0.32, -1.05, 0]], wing);
    f([[-0.72, 0.02, 0.01], [-0.98, 0.38, 0.01], [-1.08, 0.38, 0.01], [-1.0, 0.02, 0.01]], stab);
    f([[-0.72, -0.02, 0.01], [-1.0, -0.02, 0.01], [-1.08, -0.38, 0.01], [-0.98, -0.38, 0.01]], stab);
    f([[-0.68, 0, 0.08], [-1.02, 0, 0.5], [-1.12, 0, 0.5], [-1.0, 0, 0.02]], fin);
    return F;
  })();
  var LIGHT = V.unit([0.4, 0.3, 1]);
  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function m(v) { return Math.round(Math.min(255, v * k)); }
    return "rgb(" + m(r) + "," + m(g) + "," + m(b) + ")";
  }
  /* vẽ máy bay đã quay bởi q; opts: scale, alpha, ghost, axes */
  V3D.prototype.plane = function (q, opts) {
    opts = opts || {};
    var self = this, s = opts.scale || 1, off = opts.offset || [0, 0, 0];
    PLANE.forEach(function (face) {
      var pts = face.p.map(function (p) { return V.add(off, V.mul(Q.rotate(q, p), s)); });
      var n = V.unit(V.cross(V.sub(pts[1], pts[0]), V.sub(pts[2], pts[0])));
      var k = 0.62 + 0.45 * Math.abs(V.dot(n, LIGHT));
      if (opts.ghost) self.poly(pts, { fill: "#cfc9bb", alpha: opts.alpha || 0.28, stroke: "#9a9488", width: 0.5 });
      else self.poly(pts, { fill: shade(face.c, k), stroke: "rgba(40,40,40,.35)", width: 0.6, alpha: opts.alpha });
    });
    if (opts.axes) {
      var cols = ["#d9483b", "#2fa36b", "#2a78d6"], L = (opts.axesLen || 1.45) * s;
      for (var k = 0; k < 3; k++) {
        var e = [0, 0, 0]; e[k] = L;
        this.arrow(off, V.add(off, Q.rotate(q, e)), { color: cols[k], width: 2.2, head: 8, alpha: opts.ghost ? 0.35 : 1, bias: 0.2 });
      }
    }
  };

  window.Q = Q; window.V = V; window.V3D = V3D;
})();
