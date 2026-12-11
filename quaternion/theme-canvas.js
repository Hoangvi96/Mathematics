/* =========================================================
   Quaternion — đổi màu nét vẽ canvas theo giao diện
   Các hình 3D (quat3d.js, widgets.js) vẽ bằng màu cố định của
   theme sáng. File này "dịch" những màu đó sang bảng màu của
   theme Tối / Học thuật ngay lúc gán fillStyle / strokeStyle,
   nên không phải sửa code vẽ. Đổi theme thì vẽ lại toàn bộ.
   Nạp file này TRƯỚC quat3d.js và widgets.js.
   ========================================================= */
(function () {
  "use strict";
  var MAP = {
    dark: {
      "#1f2328": "#e8edff", "#5b6470": "#a9b4cf",                       // chữ, nét chính
      "#2a78d6": "#4cc9f0", "#d9483b": "#ff6b5e", "#2fa36b": "#5be37d",  // trục z, x, y
      "#8b5cf6": "#b794ff", "#e0782b": "#ffa94d", "#c0392b": "#ff5d8f", "#0f766e": "#2ee6c5", "#5b8fd6": "#7fb0ff",
      "#c9c4b8": "#33416a", "#c4bfb3": "#33416a", "#cbc6ba": "#33416a", "#b9b4a8": "#3c4b76", // lưới, mặt cầu
      "#cfc9bb": "#41507c", "#9a9488": "#6f7ca3", "#ccc": "#41507c",
      "rgba(40,40,40,.35)": "rgba(220,228,255,.25)", "rgba(255,255,255,.85)": "rgba(16,24,49,.88)"
    },
    academia: {
      "#1f2328": "#2e2418", "#5b6470": "#6b5a43",
      "#2a78d6": "#2f5d8a", "#d9483b": "#a3352b", "#2fa36b": "#4f7a3a",
      "#8b5cf6": "#6f4a8e", "#e0782b": "#b25a1e", "#c0392b": "#8f2a22", "#0f766e": "#2f7f73", "#5b8fd6": "#4f78a6",
      "#c9c4b8": "#cdbd98", "#c4bfb3": "#cdbd98", "#cbc6ba": "#cdbd98", "#b9b4a8": "#bba886",
      "#cfc9bb": "#d6c7a5", "#9a9488": "#9a8a68", "#ccc": "#d6c7a5",
      "rgba(40,40,40,.35)": "rgba(60,40,20,.35)", "rgba(255,255,255,.85)": "rgba(250,244,229,.9)"
    }
  };
  var root = document.documentElement, proto = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (!proto) return;
  ["fillStyle", "strokeStyle", "shadowColor"].forEach(function (prop) {
    var d = Object.getOwnPropertyDescriptor(proto, prop);
    if (!d || !d.set) return;
    Object.defineProperty(proto, prop, {
      configurable: true, enumerable: d.enumerable,
      get: function () { return d.get.call(this); },
      set: function (v) {
        var m = MAP[root.dataset.theme];
        if (m && typeof v === "string") { var k = v.replace(/\s+/g, "").toLowerCase(); if (m[k]) v = m[k]; }
        d.set.call(this, v);
      }
    });
  });
  // ô màu chú giải (style="--sw:#…") dùng cùng bảng dịch màu với canvas
  function legends() {
    var m = MAP[root.dataset.theme] || {};
    document.querySelectorAll("[style*='--sw']").forEach(function (el) {
      if (!el.dataset.sw) el.dataset.sw = el.style.getPropertyValue("--sw").trim().toLowerCase();
      el.style.setProperty("--sw", m[el.dataset.sw] || el.dataset.sw);
    });
  }
  document.addEventListener("DOMContentLoaded", legends);
  window.addEventListener("themechange", legends);
  // đổi theme → phát sự kiện resize để mọi widget tự vẽ lại (widgets.js vẽ lại khi resize)
  window.addEventListener("themechange", function () { window.dispatchEvent(new Event("resize")); });
})();
