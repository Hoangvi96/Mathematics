/* =========================================================
   Các widget tương tác của bài Quaternion
   Dùng Q, V, V3D (quat3d.js) và GTH.Plot (q.js)
   ========================================================= */
document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  var C = GTH.palette, D = Math.PI / 180;
  var COL = { x: "#d9483b", y: "#2fa36b", z: "#2a78d6", w: "#5b6470", axis: "#8b5cf6" };
  function $(root, sel) { return root.querySelector(sel); }
  function num(root, name) { return parseFloat($(root, '[name="' + name + '"]').value); }
  function f3(v, d) { d = d == null ? 3 : d; var s = (+v).toFixed(d); return (v >= 0 || +s === 0 ? " " : "") + (+s === 0 ? (0).toFixed(d) : s); }
  function bindInputs(root, fn) {
    root.querySelectorAll("input, select").forEach(function (el) { el.addEventListener("input", fn); el.addEventListener("change", fn); });
  }
  function onResize(fn) { var t, w = innerWidth; window.addEventListener("resize", function (e) { if (e.isTrusted && innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(fn, 80); }); }
  function matStr(M) {
    return M.map(function (r, i) {
      return (i === 0 ? "⎡" : i === 2 ? "⎣" : "⎢") + r.map(function (x) { return f3(x); }).join("  ") + (i === 0 ? " ⎤" : i === 2 ? " ⎦" : " ⎥");
    }).join("\n");
  }
  /* vòng lặp hoạt hình đơn giản */
  function Anim(step) { this.step = step; this.on = false; }
  Anim.prototype.start = function () {
    if (this.on) return; this.on = true; var self = this, last = performance.now();
    function loop(now) {
      if (!self.on) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (self.step(dt) === false) { self.on = false; return; }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  };
  Anim.prototype.stop = function () { this.on = false; };
  /* giá trị thực của thanh trượt khi hoạt hình chạy: el.value bị làm tròn theo step,
     cộng dồn trực tiếp vào đó sẽ làm hoạt hình chậm/đứng trên màn hình tần số quét cao */
  function Driver(el) { var v = null; el.addEventListener("input", function () { v = null; });
    return function (dv, wrap) { if (v === null) v = +el.value; v = wrap(v + dv); el.value = v; return v; }; }

  /* =====================================================
     1. Máy tính quaternion
     ===================================================== */
  (function () {
    var root = document.getElementById("w-calc"); if (!root) return;
    var out = $(root, "[data-out]");
    function read(p) { return ["w", "x", "y", "z"].map(function (c) { return parseFloat($(root, '[name="' + p + c + '"]').value) || 0; }); }
    function draw() {
      var p = read("p"), q = read("q"), pq = Q.mul(p, q), qp = Q.mul(q, p);
      var np = Q.norm(p), nq = Q.norm(q);
      var s = "";
      s += "p q      = " + Q.fmt(pq, 3) + "\n";
      s += "q p      = " + Q.fmt(qp, 3) + "\n";
      s += "pq − qp  = " + Q.fmt(Q.add(pq, Q.neg(qp)), 3) + "   (= 2·(v×w), phần thực luôn bằng 0)\n";
      s += "p̄        = " + Q.fmt(Q.conj(p), 3) + "\n";
      s += (np > 1e-12 ? "p⁻¹      = " + Q.fmt(Q.inv(p), 4) : "p⁻¹      : không tồn tại (p = 0)") + "\n";
      s += "|p|·|q|  = " + (np * nq).toFixed(6) + "\n";
      s += "|pq|     = " + Q.norm(pq).toFixed(6) + "   ← luôn bằng nhau";
      out.textContent = s;
    }
    bindInputs(root, draw);
    root.querySelectorAll("[data-preset]").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.dataset.preset.split(",").map(Number);
        ["pw", "px", "py", "pz", "qw", "qx", "qy", "qz"].forEach(function (n, i) { $(root, '[name="' + n + '"]').value = v[i]; });
        draw();
      });
    });
    draw();
  })();

  /* =====================================================
     2. Phép quay v ↦ q v q̄  (trục + góc)
     ===================================================== */
  (function () {
    var root = document.getElementById("w-rot"); if (!root) return;
    var cv = $(root, "canvas"), out = $(root, "[data-out]");
    var view = new V3D(cv, { az: 0.75, el: 0.38, zoom: 1.05 });
    var drive = Driver($(root, '[name="th"]'));
    var anim = new Anim(function (dt) {
      drive(90 * dt, function (v) { return v > 720 ? v - 720 : v; }); draw(); return true;
    });
    function draw() {
      var az = num(root, "az") * D, el = num(root, "el") * D, th = num(root, "th") * D;
      var u = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)];
      var q = Q.axisAngle(u, th);
      view.begin();
      view.worldAxes(1.7);
      view.sphere(1.0, { color: "#c4bfb3", width: 0.5, alpha: 0.45 });
      // trục quay
      view.line(V.mul(u, -1.9), [0, 0, 0], { color: COL.axis, width: 2, dash: [5, 4], alpha: 0.8 });
      view.arrow([0, 0, 0], V.mul(u, 1.9), { color: COL.axis, width: 2.4, head: 10 });
      view.label(V.mul(u, 2.08), "u", { color: COL.axis, bold: true, size: 15 });
      // vết quay của mũi máy bay
      var p0 = [1.15, 0, 0], par = V.mul(u, V.dot(p0, u)), perp = V.sub(p0, par), r = V.len(perp);
      if (r > 1e-3) {
        view.circle(par, u, r, { color: "#8b5cf6", width: 1, dash: [3, 4], alpha: 0.6 });
        var arc = [], n = Math.max(2, Math.ceil(Math.abs(th) / (4 * D)));
        for (var i = 0; i <= n; i++) arc.push(Q.rotate(Q.axisAngle(u, th * i / n), p0));
        view.polyline(arc, { color: "#8b5cf6", width: 2.6 });
        view.line(par, p0, { color: "#8b5cf6", width: 1, alpha: 0.5 });
        view.line(par, arc[arc.length - 1], { color: "#8b5cf6", width: 1, alpha: 0.5 });
      }
      if ($(root, '[name="ghost"]').checked) view.plane(Q.id(), { ghost: true, alpha: 0.25 });
      view.plane(q, { axes: $(root, '[name="baxes"]').checked });
      view.render();
      var thd = num(root, "th");
      var s = "u   = (" + u.map(function (x) { return x.toFixed(3); }).join(", ") + ")    θ = " + thd.toFixed(0) + "°\n";
      s += "q   = cos(θ/2) + u·sin(θ/2) = " + Q.fmt(q) + "\n";
      s += "−q  = " + Q.fmt(Q.neg(q)) + "   (cùng một phép quay)\n";
      s += "|q| = " + Q.norm(q).toFixed(6) + "\n\n";
      s += "R(q) =\n" + matStr(Q.matrix(q));
      if (thd > 719.5) s += "\n\nθ = 720°: q = +1. Phải quay đủ hai vòng thì q mới trở về đúng giá trị ban đầu.";
      else if (thd >= 360) s += "\n\nθ ≥ 360°: vật đã quay hết một vòng nhưng q = " + (thd < 360.5 ? "−1 ≠ +1 (q lúc đầu)" : "−(q lúc θ−360°): cùng phép quay, ngược dấu") + ".";
      out.textContent = s;
    }
    view.onchange = draw;
    bindInputs(root, draw);
    $(root, "[data-play]").addEventListener("click", function () {
      if (anim.on) { anim.stop(); this.textContent = "▶ Quay"; this.classList.remove("on"); }
      else { anim.start(); this.textContent = "❚❚ Dừng"; this.classList.add("on"); }
    });
    onResize(function () { view.resize(); draw(); });
    draw();
  })();

  /* =====================================================
     3. Phép quay không giao hoán
     ===================================================== */
  (function () {
    var root = document.getElementById("w-noncomm"); if (!root) return;
    var cvs = root.querySelectorAll("canvas"), out = $(root, "[data-out]");
    var A = new V3D(cvs[0], { az: 0.9, el: 0.45, zoom: 1.15 }), B = new V3D(cvs[1], { az: 0.9, el: 0.45, zoom: 1.15 });
    var t = 2, anim;
    function rots() {
      var ax1 = $(root, '[name="r1"]').value, ax2 = $(root, '[name="r2"]').value;
      var e = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
      return [Q.axisAngle(e[ax1], 90 * D), Q.axisAngle(e[ax2], 90 * D), ax1, ax2];
    }
    function stage(qa, qb, tt) {   // quay qa trước rồi qb (theo trục cố định của thế giới)
      if (tt <= 1) return Q.slerp(Q.id(), qa, tt);
      return Q.mul(Q.slerp(Q.id(), qb, Math.min(1, tt - 1)), qa);
    }
    function scene(view, qa, qb) {
      view.begin(); view.worldAxes(1.75);
      view.plane(Q.id(), { ghost: true, alpha: 0.18 });
      view.plane(stage(qa, qb, t), { axes: true, axesLen: 1.3 });
      view.render();
    }
    function draw() {
      var r = rots(), qa = r[0], qb = r[1];
      // đồng bộ góc nhìn hai bên
      B.az = A.az; B.el = A.el;
      scene(A, qa, qb); scene(B, qb, qa);
      $(root, "[data-capA]").textContent = "90° quanh " + r[2] + ", rồi 90° quanh " + r[3] + "   ⇒   q = q_" + r[3] + "·q_" + r[2];
      $(root, "[data-capB]").textContent = "90° quanh " + r[3] + ", rồi 90° quanh " + r[2] + "   ⇒   q = q_" + r[2] + "·q_" + r[3];
      var p1 = Q.mul(qb, qa), p2 = Q.mul(qa, qb);
      out.textContent = "q_" + r[3] + "·q_" + r[2] + " = " + Q.fmt(p1) + "\nq_" + r[2] + "·q_" + r[3] + " = " + Q.fmt(p2) +
        "\nhai hướng cuối lệch nhau một góc " + (Q.angleBetween(p1, p2) / D).toFixed(1) + "°";
    }
    A.onchange = function () { draw(); };
    B.onchange = function () { A.az = B.az; A.el = B.el; draw(); };
    anim = new Anim(function (dt) { t = Math.min(2, t + dt * 0.8); draw(); return t < 2; });
    $(root, "[data-play]").addEventListener("click", function () { t = 0; anim.start(); });
    bindInputs(root, function () { t = 2; draw(); });
    onResize(function () { A.resize(); B.resize(); draw(); });
    draw();
  })();

  /* =====================================================
     4. 720°: phủ kép S³ → SO(3)
     ===================================================== */
  (function () {
    var root = document.getElementById("w-double"); if (!root) return;
    var cvs = root.querySelectorAll("canvas"), out = $(root, "[data-out]");
    var view = new V3D(cvs[0], { az: 0.6, el: 0.35, zoom: 1.05 });
    var P = new GTH.Plot(cvs[1], { xmin: 0, xmax: 720, ymin: -1.15, ymax: 1.15, pad: 26 });
    var u = V.unit([0, 0.35, 1]);
    var drive = Driver($(root, '[name="a"]'));
    var anim = new Anim(function (dt) {
      drive(120 * dt, function (v) { return v > 720 ? 0 : v; }); draw(); return true;
    });
    function draw() {
      var a = num(root, "a") * D, q = Q.axisAngle(u, a);
      view.begin(); view.worldAxes(1.6);
      view.arrow(V.mul(u, -1.6), V.mul(u, 1.7), { color: COL.axis, width: 2, head: 9 });
      view.plane(q, { axes: false });
      // vết của mũi máy bay
      var arc = [], n = Math.max(2, Math.ceil(a / (4 * D)));
      for (var i = 0; i <= n; i++) arc.push(Q.rotate(Q.axisAngle(u, a * i / n), [1.15, 0, 0]));
      view.polyline(arc, { color: "#8b5cf6", width: 2.2, alpha: 0.8 });
      view.render();
      // đồ thị bốn thành phần
      P.clear(); P.axes({ stepX: 90, stepY: 0.5, fmtX: function (x) { return x + "°"; } });
      var comps = [function (t) { return Math.cos(t * D / 2); }, function (t) { return u[0] * Math.sin(t * D / 2); },
        function (t) { return u[1] * Math.sin(t * D / 2); }, function (t) { return u[2] * Math.sin(t * D / 2); }];
      var cols = [COL.w, COL.x, COL.y, COL.z];
      comps.forEach(function (f, k) { P.fn(f, { color: cols[k], width: k === 0 ? 2.6 : 1.8, dash: k === 1 ? [4, 4] : null }); });
      P.vline(360, { dash: [4, 4], color: "#c0392b" });
      P.vline(num(root, "a"), { color: "#1f2328" });
      comps.forEach(function (f, k) { P.dot(num(root, "a"), f(num(root, "a")), { color: cols[k], r: 4 }); });
      var ad = num(root, "a");
      out.textContent = "α = " + ad.toFixed(0) + "°   q(α) = " + Q.fmt(q) +
        (Math.abs(ad - 360) < 3 ? "   ← vật trở về vị trí cũ nhưng q = −1" : Math.abs(ad - 720) < 3 || ad < 3 ? "   ← q = +1" : "");
    }
    view.onchange = draw;
    bindInputs(root, draw);
    $(root, "[data-play]").addEventListener("click", function () {
      if (anim.on) { anim.stop(); this.textContent = "▶ Chạy"; this.classList.remove("on"); }
      else { anim.start(); this.textContent = "❚❚ Dừng"; this.classList.add("on"); }
    });
    onResize(function () { view.resize(); P.resize(); draw(); });
    draw();
  })();

  /* =====================================================
     5. Góc Euler và khoá gimbal
     ===================================================== */
  (function () {
    var root = document.getElementById("w-gimbal"); if (!root) return;
    var cv = $(root, "canvas"), out = $(root, "[data-out]");
    var view = new V3D(cv, { az: 0.95, el: 0.32, zoom: 0.92 });
    function ring(q, r, planeA, planeB, color, pivot) {
      // vòng tròn nằm trong mặt phẳng span(planeA, planeB) đã quay bởi q
      var a = Q.rotate(q, planeA), b = Q.rotate(q, planeB), pts = [];
      for (var i = 0; i <= 90; i++) { var t = 2 * Math.PI * i / 90; pts.push(V.add(V.mul(a, r * Math.cos(t)), V.mul(b, r * Math.sin(t)))); }
      view.polyline(pts, { color: color, width: 6 });
      if (pivot) {
        var p = V.unit(Q.rotate(q, pivot));
        view.line(V.mul(p, -r - 0.18), V.mul(p, -r + 0.05), { color: color, width: 4 });
        view.line(V.mul(p, r - 0.05), V.mul(p, r + 0.18), { color: color, width: 4 });
      }
    }
    function draw() {
      var psi = num(root, "psi") * D, th = num(root, "th") * D, phi = num(root, "phi") * D;
      var qz = Q.axisAngle([0, 0, 1], psi), qzy = Q.mul(qz, Q.axisAngle([0, 1, 0], th)), q = Q.mul(qzy, Q.axisAngle([1, 0, 0], phi));
      view.begin();
      view.worldAxes(2.25, { alpha: 0.35 });
      // khung cố định: trục đứng
      view.line([0, 0, -2.25], [0, 0, -1.95], { color: "#5b6470", width: 5 });
      view.line([0, 0, 1.95], [0, 0, 2.25], { color: "#5b6470", width: 5 });
      ring(qz, 1.9, [0, 1, 0], [0, 0, 1], "#2a78d6", [0, 1, 0]);      // yaw: quay quanh z, giữ trục pitch (y)
      ring(qzy, 1.6, [1, 0, 0], [0, 1, 0], "#2fa36b", [1, 0, 0]);     // pitch: quay quanh y, giữ trục roll (x)
      ring(q, 1.32, [1, 0, 0], [0, 0, 1], "#d9483b", null);           // roll: quay quanh x
      // trục ba khớp
      var zA = [0, 0, 1], yA = Q.rotate(qz, [0, 1, 0]), xA = Q.rotate(qzy, [1, 0, 0]);
      view.arrow([0, 0, 0], V.mul(zA, 1.1), { color: "#2a78d6", width: 2.5, head: 8 });
      view.arrow([0, 0, 0], V.mul(yA, 1.1), { color: "#2fa36b", width: 2.5, head: 8 });
      view.arrow([0, 0, 0], V.mul(xA, 1.1), { color: "#d9483b", width: 2.5, head: 8 });
      view.plane(q, { scale: 0.85 });
      view.render();
      var c = Math.abs(Math.cos(th)), s = "";
      s += "ψ (yaw, quanh z)   = " + num(root, "psi").toFixed(0) + "°\nθ (pitch, quanh y) = " + num(root, "th").toFixed(0) + "°\nφ (roll, quanh x)  = " + num(root, "phi").toFixed(0) + "°\n";
      s += "q = q_z(ψ)·q_y(θ)·q_x(φ) = " + Q.fmt(q) + "\n";
      s += "|trục yaw · trục roll| = |cos(90° − θ)| = " + Math.abs(V.dot(zA, xA)).toFixed(3);
      out.textContent = s;
      var warn = $(root, "[data-warn]");
      if (c < 0.02) {
        var e = Math.sign(Math.sin(th)) > 0 ? num(root, "psi") - num(root, "phi") : num(root, "psi") + num(root, "phi");
        warn.innerHTML = "⚠ KHOÁ GIMBAL: trục roll trùng trục yaw. Hướng chỉ còn phụ thuộc " + (Math.sin(th) > 0 ? "ψ − φ" : "ψ + φ") + " = " + e.toFixed(0) + "°; kéo ψ hay φ đều cho cùng một kiểu quay, mất một bậc tự do.";
        warn.className = "warn";
      } else { warn.textContent = "Ba trục quay (xanh dương, xanh lá, đỏ) độc lập — đủ 3 bậc tự do."; warn.className = "hint"; }
    }
    view.onchange = draw;
    bindInputs(root, draw);
    $(root, "[data-lock]").addEventListener("click", function () { $(root, '[name="th"]').value = 90; draw(); });
    onResize(function () { view.resize(); draw(); });
    draw();
  })();

  /* =====================================================
     6. SLERP vs NLERP vs nội suy góc Euler
     ===================================================== */
  (function () {
    var root = document.getElementById("w-slerp"); if (!root) return;
    var cvs = root.querySelectorAll("canvas"), out = $(root, "[data-out]");
    var view = new V3D(cvs[0], { az: 0.7, el: 0.4, zoom: 1.0 });
    var P = new GTH.Plot(cvs[1], { xmin: 0, xmax: 1, ymin: 0, ymax: 2, pad: 28 });
    var q0 = Q.fromEuler(-20 * D, 10 * D, 0), q1 = Q.fromEuler(150 * D, -55 * D, 120 * D);
    var METHODS = {
      slerp: { name: "SLERP", col: "#2a78d6", f: function (t) { return Q.slerp(q0, q1, t); } },
      nlerp: { name: "NLERP", col: "#e0782b", f: function (t) { return Q.nlerp(q0, q1, t); } },
      euler: { name: "Nội suy góc Euler", col: "#2fa36b", f: function (t) {
        var e0 = Q.toEuler(q0), e1 = Q.toEuler(q1);
        return Q.fromEuler(e0[0] + (e1[0] - e0[0]) * t, e0[1] + (e1[1] - e0[1]) * t, e0[2] + (e1[2] - e0[2]) * t);
      } }
    };
    var drive = Driver($(root, '[name="t"]'));
    var anim = new Anim(function (dt) {
      drive(dt * 0.35, function (v) { return v > 1 ? 0 : v; }); draw(); return true;
    });
    function speed(f, t) {
      var h = 1e-3, a = f(Math.max(0, t - h)), b = f(Math.min(1, t + h));
      return Q.angleBetween(a, b) / (Math.min(1, t + h) - Math.max(0, t - h));
    }
    function draw() {
      var t = num(root, "t"), which = $(root, '[name="m"]').value, M = METHODS[which];
      var total = Q.angleBetween(q0, q1);
      view.begin(); view.worldAxes(1.7);
      view.sphere(1.15, { color: "#cbc6ba", width: 0.5, alpha: 0.4 });
      view.plane(q0, { ghost: true, alpha: 0.22 });
      view.plane(q1, { ghost: true, alpha: 0.22 });
      // vết mũi máy bay trên mặt cầu cho cả ba phương pháp
      Object.keys(METHODS).forEach(function (k) {
        var m = METHODS[k], pts = [];
        for (var i = 0; i <= 80; i++) pts.push(V.mul(Q.rotate(m.f(i / 80), [1, 0, 0]), 1.15));
        view.polyline(pts, { color: m.col, width: k === which ? 3 : 1.4, alpha: k === which ? 1 : 0.55 });
      });
      var q = M.f(t);
      view.dot(V.mul(Q.rotate(q, [1, 0, 0]), 1.15), { color: M.col, r: 5 });
      view.plane(q, { axes: true, axesLen: 1.3 });
      view.render();
      // tốc độ góc
      var sp = {}, ymax = 0;
      Object.keys(METHODS).forEach(function (k) {
        sp[k] = []; for (var i = 0; i <= 160; i++) { var tt = i / 160, s = speed(METHODS[k].f, tt) / total; sp[k].push([tt, s]); ymax = Math.max(ymax, s); }
      });
      P.ymax = Math.max(1.6, Math.ceil(ymax * 2.2) / 2);
      P.clear(); P.axes({ stepX: 0.25, stepY: 0.5 });
      Object.keys(METHODS).forEach(function (k) { P.path(sp[k], { color: METHODS[k].col, width: k === which ? 2.6 : 1.5 }); });
      P.vline(t, { color: "#1f2328", dash: [4, 3] });
      P.text("tốc độ góc / tốc độ trung bình", 0.01, P.ymax, { dy: 12, size: 11.5, color: "#5b6470" });
      out.textContent = "Góc quay tổng q₀ → q₁ : " + (total / D).toFixed(1) + "°\n" + M.name + "(t = " + t.toFixed(2) + ") = " + Q.fmt(q) +
        "\nĐã quay được " + (Q.angleBetween(q0, q) / D).toFixed(1) + "° (SLERP: đúng " + (t * total / D).toFixed(1) + "°)";
    }
    view.onchange = draw;
    bindInputs(root, draw);
    $(root, "[data-play]").addEventListener("click", function () {
      if (anim.on) { anim.stop(); this.textContent = "▶ Chạy"; this.classList.remove("on"); }
      else { anim.start(); this.textContent = "❚❚ Dừng"; this.classList.add("on"); }
    });
    $(root, "[data-rand]").addEventListener("click", function () {
      function r() { return Q.normalize([Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1]); }
      do { q0 = r(); q1 = r(); } while (Q.angleBetween(q0, q1) < 100 * D);
      draw();
    });
    onResize(function () { view.resize(); P.resize(); draw(); });
    draw();
  })();

  /* =====================================================
     7. Tích phân q̇ = ½ ω q
     ===================================================== */
  (function () {
    var root = document.getElementById("w-integ"); if (!root) return;
    var cv = $(root, "canvas"), out = $(root, "[data-out]");
    var P = new GTH.Plot(cv, { xmin: 0, xmax: 10, ymin: 0, ymax: 2, pad: 30 });
    function omega(kind, t) {
      if (kind === "const") return [0, 0.8, 1.6, 2.4];      // ω hằng, |ω| ≈ 3 rad/s
      return [0, 2 * Math.cos(1.3 * t), 2 * Math.sin(1.3 * t), 1.2];   // chuyển động "côn"
    }
    function f(kind, t, q) { return Q.scale(Q.mul(omega(kind, t), q), 0.5); }
    function stepEuler(kind, t, q, h) { return Q.add(q, Q.scale(f(kind, t, q), h)); }
    function stepRK4(kind, t, q, h) {
      var k1 = f(kind, t, q), k2 = f(kind, t + h / 2, Q.add(q, Q.scale(k1, h / 2))),
        k3 = f(kind, t + h / 2, Q.add(q, Q.scale(k2, h / 2))), k4 = f(kind, t + h, Q.add(q, Q.scale(k3, h)));
      return Q.add(q, Q.scale(Q.add(Q.add(k1, Q.scale(k2, 2)), Q.add(Q.scale(k3, 2), k4)), h / 6));
    }
    function stepExp(kind, t, q, h) { return Q.mul(Q.exp(Q.scale(omega(kind, t + h / 2), h / 2)), q); }
    function draw() {
      var kind = $(root, '[name="kind"]').value, h = num(root, "h"), what = $(root, '[name="what"]').value, T = 10;
      var meth = { euler: [stepEuler, "#c0392b", "Euler hiển"], rk4: [stepRK4, "#e0782b", "RK4 (không chuẩn hoá)"], exp: [stepExp, "#2a78d6", "Ánh xạ mũ"] };
      var series = {}, ymax = 0, ymin = 0, n = Math.round(T / h);
      // nghiệm tham chiếu: ánh xạ mũ bước rất nhỏ
      var ref = [[1, 0, 0, 0]], qr = [1, 0, 0, 0], sub = 40;
      for (var i = 0; i < n; i++) { for (var j = 0; j < sub; j++) qr = stepRK4(kind, (i + j / sub) * h, qr, h / sub); qr = Q.normalize(qr); ref.push(qr); }
      Object.keys(meth).forEach(function (k) {
        var q = [1, 0, 0, 0], pts = [];
        for (var i = 0; i <= n; i++) {
          var y = what === "norm" ? Q.norm(q) : Q.angleBetween(q, ref[i]) / D;
          pts.push([i * h, y]); ymax = Math.max(ymax, y); ymin = Math.min(ymin, y);
          q = meth[k][0](kind, i * h, q, h);
        }
        series[k] = pts;
      });
      if (what === "norm") { P.ymin = 0.9; P.ymax = Math.max(1.3, Math.min(6, ymax * 1.05)); }
      else { P.ymin = 0; P.ymax = Math.max(1, Math.min(180, ymax * 1.1)); }
      P.xmin = 0; P.xmax = T;
      P.clear(); P.axes({ stepX: 1 });
      if (what === "norm") P.path([[0, 1], [T, 1]], { color: "#5b6470", width: 1, dash: [4, 4] });
      Object.keys(meth).forEach(function (k) { P.path(series[k], { color: meth[k][1], width: k === "exp" ? 2.8 : 2 }); });
      P.text(what === "norm" ? "|q(t)|" : "sai số hướng (độ)", 0.1, P.ymax, { dy: 13, dx: 22, size: 12, color: "#5b6470" });
      P.text("t (giây)", T, P.ymin, { dy: -6, dx: -4, size: 11.5, align: "right", color: "#5b6470" });
      var last = {}; Object.keys(meth).forEach(function (k) { last[k] = series[k][series[k].length - 1][1]; });
      var wn = V.len(omega(kind, 0).slice(1));
      var s = "Δt = " + h.toFixed(3) + " s,  " + n + " bước,  |ω| ≈ " + wn.toFixed(2) + " rad/s\n";
      s += (what === "norm" ? "|q(10)|" : "sai số tại t = 10") + ":  Euler hiển = " + last.euler.toFixed(4) + ",  RK4 = " + last.rk4.toFixed(4) + ",  ánh xạ mũ = " + last.exp.toFixed(4);
      if (what === "norm" && kind === "const") s += "\nlý thuyết cho Euler: (1 + |ω|²Δt²/4)^(n/2) = " + Math.pow(1 + wn * wn * h * h / 4, n / 2).toFixed(4);
      out.textContent = s;
    }
    bindInputs(root, draw);
    onResize(function () { P.resize(); draw(); });
    draw();
  })();

  /* =====================================================
     8. Phân thớ Hopf
     ===================================================== */
  (function () {
    var root = document.getElementById("w-hopf"); if (!root) return;
    var cv = $(root, "canvas");
    var view = new V3D(cv, { az: 0.6, el: 0.5, zoom: 1.0, persp: 0 });
    function hsl(h, s, l) { return "hsl(" + h + "," + s + "%," + l + "%)"; }
    function fiber(p) {
      // q_p: quay i thành p;   thớ = { q_p · e^{it} }
      var a = [1, 0, 0], ax = V.cross(a, p), s = V.len(ax), qp;
      if (s < 1e-9) qp = p[0] > 0 ? Q.id() : [0, 0, 0, 1];
      else qp = Q.axisAngle(ax, Math.atan2(s, V.dot(a, p)));
      var pts = [];
      for (var i = 0; i <= 120; i++) {
        var t = 2 * Math.PI * i / 120, q = Q.mul(qp, [Math.cos(t), Math.sin(t), 0, 0]);
        // chiếu nổi từ cực w = 1:  (x, y, z) / (1 − w)
        var d = 1 - q[0];
        if (d < 0.02) { pts.push(null); continue; }
        pts.push([q[2] / d, q[3] / d, q[1] / d]);   // đặt thớ của i (trục x của ℝ³ chiếu) thẳng đứng
      }
      return pts;
    }
    function draw() {
      var nlat = num(root, "nlat"), nlon = num(root, "nlon"), lat0 = num(root, "lat") * D, twist = num(root, "rot") * D;
      view.begin();
      var base = [];
      for (var a = 0; a < nlat; a++) {
        var lat = nlat === 1 ? lat0 : lat0 - 60 * D * a / (nlat - 1);
        lat = Math.max(-85 * D, Math.min(85 * D, lat));
        for (var b = 0; b < nlon; b++) {
          var lon = 2 * Math.PI * b / nlon + twist;
          // điểm trên S²: dùng trục x làm "cực bắc" để tâm hình là thớ của i
          var p = [Math.sin(lat), Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon)];
          base.push({ p: p, col: hsl(Math.round(360 * b / nlon), 70, 30 + 40 * (a + 0.5) / nlat) });
        }
      }
      base.forEach(function (bp) {
        var pts = fiber(bp.p);
        for (var i = 0; i + 1 < pts.length; i++) if (pts[i] && pts[i + 1] && V.len(pts[i]) < 9 && V.len(pts[i + 1]) < 9)
          view.line(pts[i], pts[i + 1], { color: bp.col, width: 2.2 });
      });
      view.render();
      // hình nhỏ S² ở góc
      var c = view.ctx, R = Math.min(view.w, view.h) * 0.12, cx = view.w - R - 14, cy = R + 14;
      c.save(); c.fillStyle = "rgba(255,255,255,.85)"; c.strokeStyle = "#c9c4b8";
      c.beginPath(); c.arc(cx, cy, R, 0, 2 * Math.PI); c.fill(); c.stroke();
      base.forEach(function (bp) {
        var p = bp.p, vx = V.dot(p, view._r), vy = V.dot(p, view._u), vz = V.dot(p, view._c);
        c.globalAlpha = vz > 0 ? 1 : 0.35; c.fillStyle = bp.col;
        c.beginPath(); c.arc(cx + R * vx, cy - R * vy, 3.2, 0, 2 * Math.PI); c.fill();
      });
      c.globalAlpha = 1; c.fillStyle = "#5b6470"; c.font = "11px -apple-system, Segoe UI, Arial"; c.textAlign = "center";
      c.fillText("điểm trên S²", cx, cy + R + 13); c.restore();
    }
    view.onchange = draw;
    bindInputs(root, draw);
    onResize(function () { view.resize(); draw(); });
    draw();
  })();
});
