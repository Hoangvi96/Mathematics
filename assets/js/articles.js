/* ==========================================================
   Danh sách bài viết + cột "Các bài khác" ở lề phải (màn hình rộng)
   Thêm bài mới: thêm một dòng vào ARTICLES (thứ tự = thứ tự đọc).
   Hình thu nhỏ lấy từ thẻ bài ở trang chủ.
   ========================================================== */
(() => {
  const ARTICLES = [
  {
    "slug": "fourier-series",
    "k": "Bài 1 · Giải tích Fourier",
    "t": "Chuỗi Fourier",
    "svg": "<svg viewBox=\"0 0 120 84\"><path d=\"M6 42 Q18 8 30 42 T54 42 T78 42 T102 42\" fill=\"none\" stroke=\"#2a78d6\" stroke-width=\"2\" opacity=\".45\"/> <path d=\"M6 62V22H34V62H62V22H90V62H114\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/></svg>"
  },
  {
    "slug": "fourier-transform",
    "k": "Bài 2 · Giải tích Fourier",
    "t": "Biến đổi Fourier",
    "svg": "<svg viewBox=\"0 0 120 84\"><path d=\"M6 70H114\" stroke=\"#b9b3a8\"/><path d=\"M10 70 C30 70 34 66 40 50 S50 14 60 14 S74 34 80 50 S90 70 110 70\" fill=\"rgba(224,120,43,.15)\" stroke=\"#e0782b\" stroke-width=\"2.4\"/> <circle cx=\"60\" cy=\"14\" r=\"3\" fill=\"#e0782b\"/></svg>"
  },
  {
    "slug": "navier-stokes",
    "k": "Cơ học chất lưu",
    "t": "Phương trình Navier–Stokes",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-width=\"2\" stroke-linecap=\"round\"> <path d=\"M4 30 C30 22 46 40 60 34 S94 22 116 30\" stroke=\"#2a78d6\"/><path d=\"M4 46 C28 40 48 56 62 50 S96 40 116 46\" stroke=\"#8b5cf6\"/> <path d=\"M4 62 C30 56 46 72 62 66 S94 56 116 62\" stroke=\"#e0782b\"/><circle cx=\"34\" cy=\"46\" r=\"9\" stroke=\"currentColor\"/></g></svg>"
  },
  {
    "slug": "svd",
    "k": "Đại số tuyến tính",
    "t": "Phân rã giá trị kỳ dị (SVD)",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-width=\"2.2\" stroke-linecap=\"round\"> <circle cx=\"30\" cy=\"42\" r=\"18\" stroke=\"#2fa36b\"/><path d=\"M30 42l13 -12\" stroke=\"#2fa36b\"/> <path d=\"M52 42h12\" stroke=\"#b9b3a8\"/><path d=\"M60 38l4 4-4 4\" stroke=\"#b9b3a8\"/> <ellipse cx=\"92\" cy=\"42\" rx=\"24\" ry=\"9\" transform=\"rotate(-28 92 42)\" stroke=\"#2a78d6\"/><path d=\"M92 42l21 -11\" stroke=\"#e0782b\"/></g></svg>"
  },
  {
    "slug": "quaternion",
    "k": "Đại số · Giải tích",
    "t": "Quaternion",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-width=\"2.2\" stroke-linecap=\"round\"> <path d=\"M60 46L104 58\" stroke=\"#d64545\"/><path d=\"M60 46L60 6\" stroke=\"#2fa36b\"/><path d=\"M60 46L24 70\" stroke=\"#2a78d6\"/> <ellipse cx=\"60\" cy=\"40\" rx=\"34\" ry=\"12\" stroke=\"#8b5cf6\" stroke-dasharray=\"4 4\"/> <path d=\"M90 34 l5 4 -6 2\" stroke=\"#8b5cf6\"/></g></svg>"
  },
  {
    "slug": "cycloid",
    "k": "Giải tích · Cơ học",
    "t": "Đường cycloid",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-width=\"2.2\" stroke-linecap=\"round\"> <path d=\"M4 66.5H116\" stroke=\"#b9b3a8\"/> <path d=\"M10.0 66.0 L10.0 65.9 L10.0 65.5 L10.2 64.8 L10.4 63.9 L10.7 62.7 L11.2 61.3 L12.0 59.8 L12.9 58.0 L14.0 56.2 L15.5 54.2 L17.1 52.2 L19.1 50.1 L21.3 48.0 L23.8 46.0 L26.5 44.0 L29.6 42.1 L32.8 40.4 L36.2 38.8 L39.9 37.5 L43.7 36.3 L47.7 35.4 L51.7 34.7 L55.8 34.3 L60.0 34.2 L64.2 34.3 L68.3 34.7 L72.3 35.4 L76.3 36.3 L80.1 37.5 L83.8 38.8 L87.2 40.4 L90.4 42.1 L93.5 44.0 L96.2 46.0 L98.7 48.0 L100.9 50.1 L102.9 52.2 L104.5 54.2 L106.0 56.2 L107.1 58.0 L108.0 59.8 L108.8 61.3 L109.3 62.7 L109.6 63.9 L109.8 64.8 L110.0 65.5 L110.0 65.9 L110.0 66.0\" stroke=\"#2a78d6\"/> <circle cx=\"45.0\" cy=\"50.1\" r=\"15.9\" stroke=\"currentColor\" stroke-width=\"1.6\" opacity=\".55\"/> <path d=\"M45.0 50.1L32.1 40.7\" stroke=\"currentColor\" stroke-width=\"1.4\" opacity=\".55\"/> <circle cx=\"32.1\" cy=\"40.7\" r=\"3.2\" fill=\"#e0782b\" stroke=\"#e0782b\"/></g></svg>"
  },
  {
    "slug": "bezier",
    "k": "Giải tích · Đồ hoạ máy tính",
    "t": "Đường cong Bézier",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-width=\"2.2\" stroke-linecap=\"round\"> <path d=\"M12 70L30 12L86 16L108 66\" stroke=\"#2a78d6\" stroke-width=\"1.4\" stroke-dasharray=\"4 3\"/> <path d=\"M12 70C30 12 86 16 108 66\" stroke=\"#e0782b\"/> <path d=\"M21 41L58 14L97 41\" stroke=\"#2fa36b\" stroke-width=\"1.4\"/><path d=\"M39.5 27.5L77.5 27.5\" stroke=\"#8b5cf6\" stroke-width=\"1.4\"/> <circle cx=\"12\" cy=\"70\" r=\"3\" fill=\"#2a78d6\" stroke=\"#2a78d6\"/><circle cx=\"30\" cy=\"12\" r=\"3\" fill=\"#2a78d6\" stroke=\"#2a78d6\"/><circle cx=\"86\" cy=\"16\" r=\"3\" fill=\"#2a78d6\" stroke=\"#2a78d6\"/><circle cx=\"108\" cy=\"66\" r=\"3\" fill=\"#2a78d6\" stroke=\"#2a78d6\"/> <circle cx=\"58.5\" cy=\"27.5\" r=\"3.4\" fill=\"#e0782b\" stroke=\"#e0782b\"/></g></svg>"
  },
  {
    "slug": "gamma",
    "k": "Giải tích · Hàm đặc biệt",
    "t": "Hàm Gamma",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-width=\"2.2\" stroke-linecap=\"round\"> <path d=\"M6 60.5H116M60.5 4V80\" stroke=\"#b9b3a8\" stroke-width=\"1\"/> <path d=\"M40 4V80\" stroke=\"#d64545\" stroke-width=\"1\" stroke-dasharray=\"3 3\"/> <path d=\"M63.0 16.5 L64.0 27.9 L65.0 34.6 L66.0 39.1 L67.0 42.2 L68.0 44.5 L69.0 46.2 L70.0 47.6 L71.0 48.7 L72.0 49.6 L73.0 50.3 L74.0 50.9 L75.0 51.4 L76.0 51.9 L77.0 52.2 L78.0 52.5 L79.0 52.8 L80.0 53.0 L81.0 53.2 L82.0 53.3 L83.0 53.5 L84.0 53.6 L85.0 53.7 L86.0 53.7 L87.0 53.8 L88.0 53.8 L89.0 53.8 L90.0 53.8 L91.0 53.8 L92.0 53.7 L93.0 53.7 L94.0 53.6 L95.0 53.6 L96.0 53.5 L97.0 53.4 L98.0 53.3 L99.0 53.1 L100.0 53.0 L101.0 52.8 L102.0 52.7 L103.0 52.5 L104.0 52.3 L105.0 52.1 L106.0 51.8 L107.0 51.6 L108.0 51.3 L109.0 51.0 L110.0 50.7 L111.0 50.4 L112.0 50.0 L113.0 49.6 L114.0 49.2 L115.0 48.7 L116.0 48.3 L117.0 47.8 L118.0 47.2 L119.0 46.6 L120.0 46.0 L121.0 45.3 L122.0 44.6 L123.0 43.9 L124.0 43.0 L125.0 42.2 L126.0 41.2 L127.0 40.2 L128.0 39.1 L129.0 38.0 L130.0 36.7 L131.0 35.4 L132.0 34.0 L133.0 32.4 L134.0 30.8 L135.0 29.0 L136.0 27.1 L137.0 25.1 L138.0 22.9 L139.0 20.5 L140.0 18.0 L141.0 15.3\" stroke=\"#e0782b\"/><path d=\"M41.6 116.0 L42.4 116.0 L43.2 108.4 L44.0 100.2 L44.8 94.9 L45.6 91.3 L46.4 88.8 L47.2 87.0 L48.0 85.9 L48.8 85.2 L49.6 84.8 L50.4 84.9 L51.2 85.3 L52.0 86.1 L52.8 87.3 L53.6 89.1 L54.4 91.7 L55.2 95.4 L56.0 100.7 L56.8 109.1 L57.6 116.0\" stroke=\"#e0782b\"/> <circle cx=\"80.0\" cy=\"53.0\" r=\"2.8\" fill=\"#2a78d6\" stroke=\"#2a78d6\"/><circle cx=\"100.0\" cy=\"53.0\" r=\"2.8\" fill=\"#2a78d6\" stroke=\"#2a78d6\"/><circle cx=\"120.0\" cy=\"46.0\" r=\"2.8\" fill=\"#2a78d6\" stroke=\"#2a78d6\"/><circle cx=\"140.0\" cy=\"18.0\" r=\"2.8\" fill=\"#2a78d6\" stroke=\"#2a78d6\"/></g></svg>"
  },
  {
    "slug": "fractional",
    "k": "Giải tích · Toán tử",
    "t": "Fractional Calculus",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-linecap=\"round\"> <path d=\"M6 42H80\" stroke=\"#b9b3a8\" stroke-width=\"1\"/> <path d=\"M6 42C12 22 18 22 24 42S36 62 42 42S54 22 60 42S72 62 78 42\" stroke=\"#2a78d6\" stroke-width=\"1.6\" stroke-dasharray=\"3 3\"/> <path d=\"M6 30C10 22 16 22 22 32S34 60 40 52S52 22 58 30S70 62 78 50\" stroke=\"#8b5cf6\" stroke-width=\"2.4\"/> <circle cx=\"100\" cy=\"42\" r=\"14\" stroke=\"#b9b3a8\" stroke-width=\"1\"/> <path d=\"M100 42L110 32\" stroke=\"#8b5cf6\" stroke-width=\"2.4\"/><path d=\"M114 42A14 14 0 0 0 110 32\" stroke=\"#8b5cf6\" stroke-width=\"1.4\"/> <text x=\"100\" y=\"72\" font-size=\"10\" fill=\"#8b5cf6\" text-anchor=\"middle\" stroke=\"none\" font-style=\"italic\">iᵅ</text></g></svg>"
  },
  {
    "slug": "isomorphism",
    "k": "Đại số · Cấu trúc",
    "t": "Đẳng cấu",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-linecap=\"round\"> <circle cx=\"26\" cy=\"42\" r=\"18\" stroke=\"#b9b3a8\" stroke-width=\"1\"/> <circle cx=\"26\" cy=\"24\" r=\"3.4\" fill=\"#d9632b\" stroke=\"none\"/><circle cx=\"41.6\" cy=\"33\" r=\"3.4\" fill=\"#a8a221\" stroke=\"none\"/><circle cx=\"41.6\" cy=\"51\" r=\"3.4\" fill=\"#2fa36b\" stroke=\"none\"/> <circle cx=\"26\" cy=\"60\" r=\"3.4\" fill=\"#2a9fc0\" stroke=\"none\"/><circle cx=\"10.4\" cy=\"51\" r=\"3.4\" fill=\"#5b5fd6\" stroke=\"none\"/><circle cx=\"10.4\" cy=\"33\" r=\"3.4\" fill=\"#c04fa8\" stroke=\"none\"/> <path d=\"M26 42L37 35.6\" stroke=\"#1f2328\" stroke-width=\"2.2\"/> <text x=\"60\" y=\"47\" font-size=\"16\" fill=\"#8b5cf6\" text-anchor=\"middle\" stroke=\"none\">≅</text> <path d=\"M94 24L109.6 33V51L94 60L78.4 51V33Z\" stroke=\"#1f2328\" stroke-width=\"1.8\" fill=\"rgba(217,99,43,.12)\"/> <circle cx=\"109.6\" cy=\"33\" r=\"3.4\" fill=\"#a8a221\" stroke=\"none\"/><path d=\"M94 42L109.6 33\" stroke=\"#a8a221\" stroke-width=\"2\"/></g></svg>"
  }
];
  window.MMLArticles = ARTICLES;

  function rail() {
    const layout = document.querySelector(".layout"); if (!layout || layout.querySelector(".rail")) return;
    const m = location.pathname.match(/\/([\w-]+)\/(?:index\.html)?$/), cur = m ? m[1] : "";
    if (!ARTICLES.some(a => a.slug === cur)) return;
    const el = document.createElement("aside"); el.className = "rail"; el.setAttribute("aria-label", "Các bài khác");
    el.innerHTML = '<h4>Các bài viết</h4><ol>' + ARTICLES.map((a, i) => {
      const inner = `<span class="rail-thumb" aria-hidden="true">${a.svg}</span><span class="rail-txt" title="${a.k}">${a.t}</span>`;
      return a.slug === cur ? `<li class="cur" aria-current="page"><span class="rail-item">${inner}</span></li>`
        : `<li><a class="rail-item" href="../${a.slug}/index.html">${inner}</a></li>`;
    }).join("") + '</ol><a class="rail-home" href="../index.html">← Trang chủ</a>';
    layout.appendChild(el); layout.classList.add("has-rail");
    const c = el.querySelector("li.cur"); if (c) requestAnimationFrame(() => { el.scrollTop = Math.max(0, c.offsetTop - el.clientHeight / 2 + c.offsetHeight / 2); });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", rail) : rail();
})();
