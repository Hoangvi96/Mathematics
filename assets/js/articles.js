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
  },
  {
    "slug": "ode",
    "k": "Giải tích · Vật lý",
    "t": "Phương trình vi phân",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"> <path d=\"M8 6H32\" stroke=\"#5d6670\" stroke-width=\"3\"/> <path d=\"M20 6V12L27 15L13 19L27 23L13 27L27 31L13 35L20 38V42\" stroke=\"#1f2328\" stroke-width=\"1.6\"/> <rect x=\"11\" y=\"42\" width=\"18\" height=\"14\" rx=\"2\" fill=\"#2a78d6\" stroke=\"none\"/> <path d=\"M40 42H118\" stroke=\"#b9b3a8\" stroke-width=\"1\"/> <path d=\"M42.0 16.0 L42.8 16.6 L43.5 17.3 L44.2 17.9 L45.0 18.5 L45.8 19.1 L46.5 19.6 L47.2 20.2 L48.0 20.7 L48.8 21.2 L49.5 21.8 L50.2 22.3 L51.0 22.7 L51.8 23.2 L52.5 23.7 L53.2 24.1 L54.0 24.6 L54.8 25.0 L55.5 25.4 L56.2 25.8 L57.0 26.2 L57.8 26.6 L58.5 27.0 L59.2 27.4 L60.0 27.7 L60.8 28.1 L61.5 28.4 L62.2 28.8 L63.0 29.1 L63.8 29.4 L64.5 29.7 L65.2 30.0 L66.0 30.3 L66.8 30.6 L67.5 30.9 L68.2 31.2 L69.0 31.4 L69.8 31.7 L70.5 31.9 L71.2 32.2 L72.0 32.4 L72.8 32.7 L73.5 32.9 L74.2 33.1 L75.0 33.3 L75.8 33.6 L76.5 33.8 L77.2 34.0 L78.0 34.2 L78.8 34.4 L79.5 34.6 L80.2 34.7 L81.0 34.9 L81.8 35.1 L82.5 35.3 L83.2 35.4 L84.0 35.6 L84.8 35.7 L85.5 35.9 L86.2 36.1 L87.0 36.2 L87.8 36.3 L88.5 36.5 L89.2 36.6 L90.0 36.8 L90.8 36.9 L91.5 37.0 L92.2 37.1 L93.0 37.3 L93.8 37.4 L94.5 37.5 L95.2 37.6 L96.0 37.7 L96.8 37.8 L97.5 37.9 L98.2 38.0 L99.0 38.1 L99.8 38.2 L100.5 38.3 L101.2 38.4 L102.0 38.5 L102.8 38.6 L103.5 38.7 L104.2 38.7 L105.0 38.8 L105.8 38.9 L106.5 39.0 L107.2 39.0 L108.0 39.1 L108.8 39.2 L109.5 39.3 L110.2 39.3 L111.0 39.4 L111.8 39.5 L112.5 39.5 L113.2 39.6 L114.0 39.6 L114.8 39.7 L115.5 39.8 L116.2 39.8 L117.0 39.9\" stroke=\"#e0782b\" stroke-width=\"1\" stroke-dasharray=\"3 3\"/><path d=\"M42.0 68.0 L42.8 67.4 L43.5 66.7 L44.2 66.1 L45.0 65.5 L45.8 64.9 L46.5 64.4 L47.2 63.8 L48.0 63.3 L48.8 62.8 L49.5 62.2 L50.2 61.7 L51.0 61.3 L51.8 60.8 L52.5 60.3 L53.2 59.9 L54.0 59.4 L54.8 59.0 L55.5 58.6 L56.2 58.2 L57.0 57.8 L57.8 57.4 L58.5 57.0 L59.2 56.6 L60.0 56.3 L60.8 55.9 L61.5 55.6 L62.2 55.2 L63.0 54.9 L63.8 54.6 L64.5 54.3 L65.2 54.0 L66.0 53.7 L66.8 53.4 L67.5 53.1 L68.2 52.8 L69.0 52.6 L69.8 52.3 L70.5 52.1 L71.2 51.8 L72.0 51.6 L72.8 51.3 L73.5 51.1 L74.2 50.9 L75.0 50.7 L75.8 50.4 L76.5 50.2 L77.2 50.0 L78.0 49.8 L78.8 49.6 L79.5 49.4 L80.2 49.3 L81.0 49.1 L81.8 48.9 L82.5 48.7 L83.2 48.6 L84.0 48.4 L84.8 48.3 L85.5 48.1 L86.2 47.9 L87.0 47.8 L87.8 47.7 L88.5 47.5 L89.2 47.4 L90.0 47.2 L90.8 47.1 L91.5 47.0 L92.2 46.9 L93.0 46.7 L93.8 46.6 L94.5 46.5 L95.2 46.4 L96.0 46.3 L96.8 46.2 L97.5 46.1 L98.2 46.0 L99.0 45.9 L99.8 45.8 L100.5 45.7 L101.2 45.6 L102.0 45.5 L102.8 45.4 L103.5 45.3 L104.2 45.3 L105.0 45.2 L105.8 45.1 L106.5 45.0 L107.2 45.0 L108.0 44.9 L108.8 44.8 L109.5 44.7 L110.2 44.7 L111.0 44.6 L111.8 44.5 L112.5 44.5 L113.2 44.4 L114.0 44.4 L114.8 44.3 L115.5 44.2 L116.2 44.2 L117.0 44.1\" stroke=\"#e0782b\" stroke-width=\"1\" stroke-dasharray=\"3 3\"/> <path d=\"M42.0 16.0 L42.8 16.9 L43.5 18.4 L44.2 20.4 L45.0 22.8 L45.8 25.5 L46.5 28.5 L47.2 31.7 L48.0 34.9 L48.8 38.2 L49.5 41.3 L50.2 44.4 L51.0 47.2 L51.8 49.8 L52.5 52.1 L53.2 54.0 L54.0 55.6 L54.8 56.7 L55.5 57.4 L56.2 57.8 L57.0 57.7 L57.8 57.3 L58.5 56.6 L59.2 55.5 L60.0 54.2 L60.8 52.6 L61.5 50.9 L62.2 49.0 L63.0 47.1 L63.8 45.1 L64.5 43.2 L65.2 41.3 L66.0 39.6 L66.8 37.9 L67.5 36.5 L68.2 35.3 L69.0 34.2 L69.8 33.4 L70.5 32.9 L71.2 32.6 L72.0 32.5 L72.8 32.7 L73.5 33.0 L74.2 33.6 L75.0 34.3 L75.8 35.2 L76.5 36.2 L77.2 37.3 L78.0 38.5 L78.8 39.6 L79.5 40.8 L80.2 41.9 L81.0 43.0 L81.8 44.0 L82.5 45.0 L83.2 45.8 L84.0 46.4 L84.8 47.0 L85.5 47.3 L86.2 47.6 L87.0 47.7 L87.8 47.7 L88.5 47.5 L89.2 47.2 L90.0 46.8 L90.8 46.3 L91.5 45.7 L92.2 45.1 L93.0 44.4 L93.8 43.7 L94.5 43.0 L95.2 42.3 L96.0 41.7 L96.8 41.0 L97.5 40.4 L98.2 39.9 L99.0 39.5 L99.8 39.1 L100.5 38.9 L101.2 38.7 L102.0 38.6 L102.8 38.6 L103.5 38.7 L104.2 38.8 L105.0 39.0 L105.8 39.3 L106.5 39.6 L107.2 40.0 L108.0 40.4 L108.8 40.8 L109.5 41.2 L110.2 41.6 L111.0 42.0 L111.8 42.4 L112.5 42.8 L113.2 43.1 L114.0 43.4 L114.8 43.6 L115.5 43.8 L116.2 43.9 L117.0 44.0\" stroke=\"#2a78d6\" stroke-width=\"2.2\"/></g></svg>"
  },
  {
    "slug": "fengshui",
    "k": "Đại số · Văn hoá",
    "t": "Phong thuỷ và tử vi",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-linecap=\"round\"><circle cx=\"40\" cy=\"42\" r=\"32\" stroke=\"#e0782b\" stroke-width=\"1\" opacity=\".5\"/><circle cx=\"40\" cy=\"42\" r=\"19\" stroke=\"#2a78d6\" stroke-width=\"1\" opacity=\".5\"/><circle cx=\"40.0\" cy=\"10.0\" r=\"2.6\" fill=\"#e0782b\" stroke=\"none\"/><circle cx=\"56.0\" cy=\"14.3\" r=\"2.6\" fill=\"#e0782b\" stroke=\"none\"/><circle cx=\"67.7\" cy=\"26.0\" r=\"2.6\" fill=\"#e0782b\" stroke=\"none\"/><circle cx=\"72.0\" cy=\"42.0\" r=\"2.6\" fill=\"#e0782b\" stroke=\"none\"/><circle cx=\"67.7\" cy=\"58.0\" r=\"2.6\" fill=\"#e0782b\" stroke=\"none\"/><circle cx=\"56.0\" cy=\"69.7\" r=\"2.6\" fill=\"#e0782b\" stroke=\"none\"/><circle cx=\"40.0\" cy=\"74.0\" r=\"4\" fill=\"#e0782b\" stroke=\"none\"/><circle cx=\"24.0\" cy=\"69.7\" r=\"2.6\" fill=\"#e0782b\" stroke=\"none\"/><circle cx=\"12.3\" cy=\"58.0\" r=\"2.6\" fill=\"#e0782b\" stroke=\"none\"/><circle cx=\"8.0\" cy=\"42.0\" r=\"2.6\" fill=\"#e0782b\" stroke=\"none\"/><circle cx=\"12.3\" cy=\"26.0\" r=\"2.6\" fill=\"#e0782b\" stroke=\"none\"/><circle cx=\"24.0\" cy=\"14.3\" r=\"2.6\" fill=\"#e0782b\" stroke=\"none\"/><circle cx=\"40.0\" cy=\"23.0\" r=\"2.3\" fill=\"#2a78d6\" stroke=\"none\"/><circle cx=\"51.2\" cy=\"26.6\" r=\"2.3\" fill=\"#2a78d6\" stroke=\"none\"/><circle cx=\"58.1\" cy=\"36.1\" r=\"3.6\" fill=\"#2a78d6\" stroke=\"none\"/><circle cx=\"58.1\" cy=\"47.9\" r=\"2.3\" fill=\"#2a78d6\" stroke=\"none\"/><circle cx=\"51.2\" cy=\"57.4\" r=\"2.3\" fill=\"#2a78d6\" stroke=\"none\"/><circle cx=\"40.0\" cy=\"61.0\" r=\"2.3\" fill=\"#2a78d6\" stroke=\"none\"/><circle cx=\"28.8\" cy=\"57.4\" r=\"2.3\" fill=\"#2a78d6\" stroke=\"none\"/><circle cx=\"21.9\" cy=\"47.9\" r=\"2.3\" fill=\"#2a78d6\" stroke=\"none\"/><circle cx=\"21.9\" cy=\"36.1\" r=\"2.3\" fill=\"#2a78d6\" stroke=\"none\"/><circle cx=\"28.8\" cy=\"26.6\" r=\"2.3\" fill=\"#2a78d6\" stroke=\"none\"/><path d=\"M84 70H114\" stroke=\"#8b5cf6\" stroke-width=\"4.5\"/><path d=\"M84 61H96M102 61H114\" stroke=\"#8b5cf6\" stroke-width=\"4.5\"/><path d=\"M84 52H114\" stroke=\"#8b5cf6\" stroke-width=\"4.5\"/><path d=\"M84 43H96M102 43H114\" stroke=\"#8b5cf6\" stroke-width=\"4.5\"/><path d=\"M84 34H114\" stroke=\"#8b5cf6\" stroke-width=\"4.5\"/><path d=\"M84 25H96M102 25H114\" stroke=\"#8b5cf6\" stroke-width=\"4.5\"/></g></svg>"
  },
  {
    "slug": "reuleaux",
    "k": "Hình học · Cơ khí",
    "t": "Tam giác Reuleaux",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"25\" y=\"7\" width=\"70\" height=\"70\" rx=\"2.5\" stroke=\"#d64545\" stroke-width=\"1.4\" opacity=\".55\"/><path d=\"M25.3 45.9L25.1 49.0L25.0 52.0L25.1 55.1L25.3 58.1L25.6 61.1L26.1 64.2L26.7 67.2L27.4 70.1L28.3 73.1L29.2 75.9L32.3 76.4L35.3 76.7L38.3 76.9L41.4 77.0L44.5 76.9L47.5 76.7L50.5 76.4L53.6 75.9L56.5 75.3L59.5 74.6L62.4 73.7L65.3 72.8L68.2 71.6L71.0 70.4L73.7 69.1L76.4 67.6L79.0 66.0L81.5 64.3L84.0 62.5L86.4 60.6L88.7 58.6L90.9 56.5L93.0 54.2L95.0 51.9L93.9 49.1L92.7 46.3L91.3 43.6L89.8 40.9L88.2 38.3L86.5 35.7L84.7 33.3L82.8 30.9L80.8 28.6L78.7 26.4L76.5 24.3L74.2 22.3L71.8 20.4L69.3 18.6L66.8 16.9L64.2 15.3L61.5 13.8L58.8 12.5L56.0 11.3L53.1 10.1L50.2 9.2L47.3 8.3L44.3 7.6L41.3 7.0L39.4 9.4L37.6 11.8L35.9 14.4L34.3 17.0L32.9 19.7L31.5 22.4L30.3 25.2L29.2 28.1L28.2 31.0L27.4 33.9L26.6 36.9L26.1 39.9L25.6 42.9Z\" fill=\"rgba(42,120,214,.14)\" stroke=\"#2a78d6\" stroke-width=\"2.4\"/><circle cx=\"60\" cy=\"42\" r=\"5.6\" stroke=\"#8b5cf6\" stroke-width=\"1.2\" opacity=\".8\"/><circle cx=\"55.8\" cy=\"45.6\" r=\"2.4\" fill=\"#8b5cf6\" stroke=\"none\"/></g></svg>"
  },
  {
    "slug": "pid",
    "k": "Điều khiển · Phương trình vi phân",
    "t": "Bộ điều khiển PID",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 78H116\" stroke=\"#b9b3a8\" stroke-width=\"1\"/><path d=\"M8 34.8H116\" stroke=\"#e0782b\" stroke-width=\"1.4\" stroke-dasharray=\"4 3\"/><path d=\"M8.0 70.7L14.4 70.7L16.5 65.1L18.6 48.5L20.7 29.1L22.8 16.3L25.0 16.2L27.1 28.5L29.2 47.0L31.3 62.6L33.4 67.7L35.6 60.2L37.7 44.0L39.8 27.1L41.9 17.8L44.0 20.4L46.2 33.3L48.3 50.1L50.4 62.5L52.5 64.6L54.6 55.6L56.8 40.2L58.9 26.0L61.0 19.8L63.1 24.4L65.2 37.4L67.4 52.3L69.5 61.7L71.6 61.3L73.7 51.5L75.8 37.2L78.0 25.6L80.1 22.1L82.2 28.2L84.3 40.9L86.4 53.7L88.6 60.5L90.7 58.1L92.8 47.9L94.9 35.0L97.0 25.8L99.2 24.5L101.3 31.8L103.4 43.7L105.5 54.5L107.6 58.9L109.8 54.9L111.9 44.7L114.0 33.4\" stroke=\"#2a78d6\" stroke-width=\"1.6\" opacity=\".55\"/><path d=\"M8.0 70.7L14.4 70.7L16.5 66.4L18.6 57.2L20.7 48.9L22.8 43.7L25.0 41.1L27.1 40.4L29.2 40.6L31.3 41.1L33.4 41.5L35.6 41.8L37.7 41.9L114.0 41.9\" stroke=\"#8b5cf6\" stroke-width=\"1.8\"/><path d=\"M8.0 63.6L14.4 63.6L16.5 59.2L18.6 49.5L20.7 40.4L22.8 34.2L25.0 30.9L27.1 29.9L29.2 30.1L31.3 30.7L33.4 31.5L35.6 32.1L37.7 32.5L39.8 32.8L44.0 33.1L50.4 33.4L58.9 33.7L67.4 34.0L78.0 34.2L90.7 34.4L103.4 34.6L114.0 34.6\" stroke=\"currentColor\" stroke-width=\"2.4\"/></g></svg>"
  },
  {
    "slug": "tidal-lock",
    "k": "Cơ học thiên thể",
    "t": "Khoá thuỷ triều",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-linecap=\"round\"><circle cx=\"46\" cy=\"42\" r=\"34\" stroke=\"#b9b3a8\" stroke-width=\"1\" stroke-dasharray=\"3 3\"/><ellipse cx=\"46\" cy=\"42\" rx=\"17\" ry=\"12\" transform=\"rotate(-24 46 42)\" fill=\"#2a78d6\" fill-opacity=\".16\" stroke=\"#2a78d6\" stroke-width=\"1.4\"/><circle cx=\"46\" cy=\"42\" r=\"11\" stroke=\"currentColor\" stroke-width=\"1.8\"/><path d=\"M46 42L80 42\" stroke=\"#8b5cf6\" stroke-width=\"1.2\" stroke-dasharray=\"3 2\"/><circle cx=\"80\" cy=\"42\" r=\"6\" stroke=\"currentColor\" stroke-width=\"1.8\"/><circle cx=\"76.5\" cy=\"42\" r=\"1.8\" fill=\"#d64545\" stroke=\"none\"/><path d=\"M28 22A26 26 0 0 1 52 17\" stroke=\"#e0782b\" stroke-width=\"2\"/><path d=\"M52 17l-5-3.5M52 17l-4.5 4\" stroke=\"#e0782b\" stroke-width=\"2\"/><path d=\"M100 70V14\" stroke=\"#2fa36b\" stroke-width=\"1.4\"/><path d=\"M96 20l4-6 4 6\" stroke=\"#2fa36b\" stroke-width=\"1.4\"/></g></svg>"
  },
  {
    "slug": "diffgeo",
    "k": "Hình học · Giải tích",
    "t": "Hình học vi phân",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"60\" cy=\"44\" r=\"34\" stroke=\"#b9b3a8\" stroke-width=\"1.2\"/><ellipse cx=\"60\" cy=\"44\" rx=\"34\" ry=\"10\" stroke=\"#b9b3a8\" stroke-width=\"1\" stroke-dasharray=\"3 3\"/><path d=\"M60 14Q46 34 33 49Q60 60 86 49Q74 34 60 14Z\" fill=\"#e0782b\" fill-opacity=\".18\" stroke=\"#e0782b\" stroke-width=\"2\"/><circle cx=\"60\" cy=\"14\" r=\"2.6\" fill=\"#2fa36b\" stroke=\"none\"/><circle cx=\"33\" cy=\"49\" r=\"2.6\" fill=\"#2fa36b\" stroke=\"none\"/><circle cx=\"86\" cy=\"49\" r=\"2.6\" fill=\"#2fa36b\" stroke=\"none\"/><path d=\"M8 78Q30 78 40 68\" stroke=\"#2a78d6\" stroke-width=\"1.6\"/></g></svg>"
  },
  {
    "slug": "pww",
    "k": "Hình học · Số học",
    "t": "Chứng minh không dùng lời",
    "svg": "<svg viewBox=\"0 0 120 84\"><g stroke-linejoin=\"round\"><rect x=\"32\" y=\"12\" width=\"60\" height=\"60\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M32 72L53 72L32 33Z M53 72L92 72L92 51Z M92 51L92 12L71 12Z M71 12L32 12L32 33Z\" fill=\"#b9b3a8\" fill-opacity=\".5\" stroke=\"currentColor\" stroke-width=\"1.2\"/><path d=\"M53 72L92 51L71 12L32 33Z\" fill=\"#e0782b\" fill-opacity=\".22\" stroke=\"#e0782b\" stroke-width=\"1.8\"/><text x=\"62\" y=\"47\" font-size=\"13\" font-weight=\"700\" fill=\"#e0782b\" text-anchor=\"middle\" font-family=\"Georgia,serif\">c²</text></g></svg>"
  },
  {
    "slug": "probability",
    "k": "Xác suất",
    "t": "Xác suất",
    "svg": "<svg viewBox=\"0 0 120 84\"><g stroke-linecap=\"round\"><g fill=\"#8a8478\"><circle cx=\"60\" cy=\"10\" r=\"1.6\"/><circle cx=\"54\" cy=\"18\" r=\"1.6\"/><circle cx=\"66\" cy=\"18\" r=\"1.6\"/><circle cx=\"48\" cy=\"26\" r=\"1.6\"/><circle cx=\"60\" cy=\"26\" r=\"1.6\"/><circle cx=\"72\" cy=\"26\" r=\"1.6\"/><circle cx=\"42\" cy=\"34\" r=\"1.6\"/><circle cx=\"54\" cy=\"34\" r=\"1.6\"/><circle cx=\"66\" cy=\"34\" r=\"1.6\"/><circle cx=\"78\" cy=\"34\" r=\"1.6\"/><circle cx=\"36\" cy=\"42\" r=\"1.6\"/><circle cx=\"48\" cy=\"42\" r=\"1.6\"/><circle cx=\"60\" cy=\"42\" r=\"1.6\"/><circle cx=\"72\" cy=\"42\" r=\"1.6\"/><circle cx=\"84\" cy=\"42\" r=\"1.6\"/></g><rect x=\"19\" y=\"75.4\" width=\"10\" height=\"2.6\" fill=\"#2a78d6\" fill-opacity=\".55\"/><rect x=\"31\" y=\"68.9\" width=\"10\" height=\"9.1\" fill=\"#2a78d6\" fill-opacity=\".55\"/><rect x=\"43\" y=\"57.2\" width=\"10\" height=\"20.8\" fill=\"#2a78d6\" fill-opacity=\".55\"/><rect x=\"55\" y=\"49.4\" width=\"10\" height=\"28.6\" fill=\"#2a78d6\" fill-opacity=\".55\"/><rect x=\"67\" y=\"57.2\" width=\"10\" height=\"20.8\" fill=\"#2a78d6\" fill-opacity=\".55\"/><rect x=\"79\" y=\"68.9\" width=\"10\" height=\"9.1\" fill=\"#2a78d6\" fill-opacity=\".55\"/><rect x=\"91\" y=\"75.4\" width=\"10\" height=\"2.6\" fill=\"#2a78d6\" fill-opacity=\".55\"/><path d=\"M20 77.5 L22 77.3 L24 76.9 L26 76.5 L28 75.8 L30 75.0 L32 74.0 L34 72.7 L36 71.2 L38 69.4 L40 67.4 L42 65.1 L44 62.6 L46 60.1 L48 57.6 L50 55.1 L52 52.9 L54 51.1 L56 49.7 L58 48.8 L60 48.5 L62 48.8 L64 49.7 L66 51.1 L68 52.9 L70 55.1 L72 57.6 L74 60.1 L76 62.6 L78 65.1 L80 67.4 L82 69.4 L84 71.2 L86 72.7 L88 74.0 L90 75.0 L92 75.8 L94 76.5 L96 76.9 L98 77.3 L100 77.5\" fill=\"none\" stroke=\"#e0782b\" stroke-width=\"2\"/><circle cx=\"54\" cy=\"44\" r=\"2.6\" fill=\"#d64545\"/></g></svg>"
  },
  {
    "slug": "statistics",
    "k": "Thống kê",
    "t": "Thống kê",
    "svg": "<svg viewBox=\"0 0 120 84\"><g stroke-linecap=\"round\"><path d=\"M46.3 12H74.3\" stroke=\"#8b5cf6\" stroke-width=\"1.8\" stroke-opacity=\"0.7\"/><circle cx=\"60.3\" cy=\"12\" r=\"1.8\" fill=\"#2fa36b\"/><path d=\"M49.3 18H77.3\" stroke=\"#8b5cf6\" stroke-width=\"1.8\" stroke-opacity=\"0.7\"/><circle cx=\"63.3\" cy=\"18\" r=\"1.8\" fill=\"#2fa36b\"/><path d=\"M42.8 24H70.8\" stroke=\"#8b5cf6\" stroke-width=\"1.8\" stroke-opacity=\"0.7\"/><circle cx=\"56.8\" cy=\"24\" r=\"1.8\" fill=\"#2fa36b\"/><path d=\"M48.5 30H76.5\" stroke=\"#8b5cf6\" stroke-width=\"1.8\" stroke-opacity=\"0.7\"/><circle cx=\"62.5\" cy=\"30\" r=\"1.8\" fill=\"#2fa36b\"/><path d=\"M52.5 36H80.5\" stroke=\"#8b5cf6\" stroke-width=\"1.8\" stroke-opacity=\"0.7\"/><circle cx=\"66.5\" cy=\"36\" r=\"1.8\" fill=\"#2fa36b\"/><path d=\"M48.9 42H76.9\" stroke=\"#8b5cf6\" stroke-width=\"1.8\" stroke-opacity=\"0.7\"/><circle cx=\"62.9\" cy=\"42\" r=\"1.8\" fill=\"#2fa36b\"/><path d=\"M56.9 48H84.9\" stroke=\"#8b5cf6\" stroke-width=\"1.8\" stroke-opacity=\"0.7\"/><circle cx=\"70.9\" cy=\"48\" r=\"1.8\" fill=\"#2fa36b\"/><path d=\"M39.8 54H67.8\" stroke=\"#8b5cf6\" stroke-width=\"1.8\" stroke-opacity=\"0.7\"/><circle cx=\"53.8\" cy=\"54\" r=\"1.8\" fill=\"#2fa36b\"/><path d=\"M46.5 60H74.5\" stroke=\"#8b5cf6\" stroke-width=\"1.8\" stroke-opacity=\"0.7\"/><circle cx=\"60.5\" cy=\"60\" r=\"1.8\" fill=\"#2fa36b\"/><path d=\"M41.1 66H69.1\" stroke=\"#8b5cf6\" stroke-width=\"1.8\" stroke-opacity=\"0.7\"/><circle cx=\"55.1\" cy=\"66\" r=\"1.8\" fill=\"#2fa36b\"/><path d=\"M40.5 72H68.5\" stroke=\"#8b5cf6\" stroke-width=\"1.8\" stroke-opacity=\"0.7\"/><circle cx=\"54.5\" cy=\"72\" r=\"1.8\" fill=\"#2fa36b\"/><path d=\"M60 6V78\" stroke=\"#2a78d6\" stroke-width=\"2\"/></g></svg>"
  },
  {
    "slug": "music",
    "k": "Âm nhạc · Fourier",
    "t": "Âm nhạc và Toán học",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-linecap=\"round\"><path d=\"M14 28H74\" stroke=\"#b9b3a8\" stroke-width=\"1\"/><path d=\"M14.0 28.0 L15.5 27.3 L17.0 26.6 L18.5 25.9 L20.0 25.2 L21.5 24.6 L23.0 23.9 L24.5 23.3 L26.0 22.7 L27.5 22.2 L29.0 21.6 L30.5 21.2 L32.0 20.7 L33.5 20.3 L35.0 20.0 L36.5 19.7 L38.0 19.4 L39.5 19.2 L41.0 19.1 L42.5 19.0 L44.0 19.0 L45.5 19.0 L47.0 19.1 L48.5 19.2 L50.0 19.4 L51.5 19.7 L53.0 20.0 L54.5 20.3 L56.0 20.7 L57.5 21.2 L59.0 21.6 L60.5 22.2 L62.0 22.7 L63.5 23.3 L65.0 23.9 L66.5 24.6 L68.0 25.2 L69.5 25.9 L71.0 26.6 L72.5 27.3 L74.0 28.0\" stroke=\"#2a78d6\" stroke-width=\"2.2\"/><circle cx=\"14\" cy=\"28\" r=\"2.4\" fill=\"currentColor\"/><circle cx=\"74\" cy=\"28\" r=\"2.4\" fill=\"currentColor\"/><path d=\"M14 58H54\" stroke=\"#b9b3a8\" stroke-width=\"1\"/><path d=\"M14.0 58.0 L15.0 57.3 L16.0 56.6 L17.0 55.9 L18.0 55.2 L19.0 54.6 L20.0 53.9 L21.0 53.3 L22.0 52.7 L23.0 52.2 L24.0 51.6 L25.0 51.2 L26.0 50.7 L27.0 50.3 L28.0 50.0 L29.0 49.7 L30.0 49.4 L31.0 49.2 L32.0 49.1 L33.0 49.0 L34.0 49.0 L35.0 49.0 L36.0 49.1 L37.0 49.2 L38.0 49.4 L39.0 49.7 L40.0 50.0 L41.0 50.3 L42.0 50.7 L43.0 51.2 L44.0 51.6 L45.0 52.2 L46.0 52.7 L47.0 53.3 L48.0 53.9 L49.0 54.6 L50.0 55.2 L51.0 55.9 L52.0 56.6 L53.0 57.3 L54.0 58.0\" stroke=\"#e0782b\" stroke-width=\"2.2\"/><circle cx=\"14\" cy=\"58\" r=\"2.4\" fill=\"currentColor\"/><circle cx=\"54\" cy=\"58\" r=\"2.4\" fill=\"currentColor\"/><path d=\"M94.0 35.8 L95.7 33.5 L97.3 31.5 L98.9 29.8 L100.5 28.3 L102.0 27.2 L103.4 26.4 L104.7 26.0 L105.9 26.1 L106.9 26.5 L107.9 27.3 L108.6 28.4 L109.2 29.9 L109.7 31.7 L109.9 33.7 L110.0 36.0 L109.9 38.4 L109.7 40.9 L109.2 43.4 L108.6 45.8 L107.9 48.2 L106.9 50.5 L105.9 52.5 L104.7 54.2 L103.4 55.7 L102.0 56.8 L100.5 57.6 L98.9 58.0 L97.3 57.9 L95.7 57.5 L94.0 56.7 L92.3 55.6 L90.7 54.1 L89.1 52.3 L87.5 50.3 L86.0 48.0 L84.6 45.6 L83.3 43.1 L82.1 40.6 L81.1 38.2 L80.1 35.8 L79.4 33.5 L78.8 31.5 L78.3 29.8 L78.1 28.3 L78.0 27.2 L78.1 26.4 L78.3 26.0 L78.8 26.1 L79.4 26.5 L80.1 27.3 L81.1 28.4 L82.1 29.9 L83.3 31.7 L84.6 33.7 L86.0 36.0 L87.5 38.4 L89.1 40.9 L90.7 43.4 L92.3 45.8 L94.0 48.2 L95.7 50.5 L97.3 52.5 L98.9 54.2 L100.5 55.7 L102.0 56.8 L103.4 57.6 L104.7 58.0 L105.9 57.9 L106.9 57.5 L107.9 56.7 L108.6 55.6 L109.2 54.1 L109.7 52.3 L109.9 50.3 L110.0 48.0 L109.9 45.6 L109.7 43.1 L109.2 40.6 L108.6 38.2 L107.9 35.8 L106.9 33.5 L105.9 31.5 L104.7 29.8 L103.4 28.3 L102.0 27.2 L100.5 26.4 L98.9 26.0 L97.3 26.1 L95.7 26.5 L94.0 27.3 L92.3 28.4 L90.7 29.9 L89.1 31.7 L87.5 33.7 L86.0 36.0 L84.6 38.4 L83.3 40.9 L82.1 43.4 L81.1 45.8 L80.1 48.2 L79.4 50.5 L78.8 52.5 L78.3 54.2 L78.1 55.7 L78.0 56.8 L78.1 57.6 L78.3 58.0 L78.8 57.9 L79.4 57.5 L80.1 56.7 L81.1 55.6 L82.1 54.1 L83.3 52.3 L84.6 50.3 L86.0 48.0 L87.5 45.6 L89.1 43.1 L90.7 40.6 L92.3 38.2 L94.0 35.8\" stroke=\"#8b5cf6\" stroke-width=\"1.6\"/></g></svg>"
  },
  {
    "slug": "epsilon-delta",
    "k": "Giải tích · Nền móng",
    "t": "Epsilon-Delta",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-linecap=\"round\"><rect x=\"4\" y=\"44.9\" width=\"112\" height=\"15.7\" fill=\"#e0782b\" fill-opacity=\".16\" stroke=\"none\"/><rect x=\"61.3\" y=\"4\" width=\"17.5\" height=\"76\" fill=\"#2a78d6\" fill-opacity=\".16\" stroke=\"none\"/><path d=\"M4 44.9H116M4 60.7H116\" stroke=\"#e0782b\" stroke-width=\"1\" stroke-dasharray=\"3 2\"/><path d=\"M61.3 4V80M78.7 4V80\" stroke=\"#2a78d6\" stroke-width=\"1\"/><rect x=\"61.3\" y=\"44.9\" width=\"17.5\" height=\"15.7\" stroke=\"currentColor\" stroke-width=\"1.2\"/><path d=\"M10.0 78.0 L11.7 78.0 L13.3 77.9 L15.0 77.8 L16.7 77.7 L18.3 77.5 L20.0 77.3 L21.7 77.0 L23.3 76.8 L25.0 76.4 L26.7 76.1 L28.3 75.6 L30.0 75.2 L31.7 74.7 L33.3 74.2 L35.0 73.6 L36.7 73.0 L38.3 72.4 L40.0 71.7 L41.7 71.0 L43.3 70.2 L45.0 69.4 L46.7 68.6 L48.3 67.7 L50.0 66.8 L51.7 65.8 L53.3 64.9 L55.0 63.8 L56.7 62.8 L58.3 61.6 L60.0 60.5 L61.7 59.3 L63.3 58.1 L65.0 56.8 L66.7 55.5 L68.3 54.2 L70.0 52.8 L71.7 51.4 L73.3 49.9 L75.0 48.4 L76.7 46.9 L78.3 45.3 L80.0 43.7 L81.7 42.0 L83.3 40.4 L85.0 38.6 L86.7 36.9 L88.3 35.0 L90.0 33.2 L91.7 31.3 L93.3 29.4 L95.0 27.4 L96.7 25.4 L98.3 23.4 L100.0 21.3 L101.7 19.2 L103.3 17.0 L105.0 14.8 L106.7 12.6 L108.3 10.3 L110.0 8.0\" stroke=\"#1f9d55\" stroke-width=\"2.2\"/></g></svg>"
  },
  {
    "slug": "euler-characteristic",
    "k": "Tô pô · Hình học",
    "t": "Đặc số Euler",
    "svg": "<svg viewBox=\"0 0 120 84\"><g fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M22 8H98V76H22Z\" fill=\"#2fa36b\" fill-opacity=\".10\" stroke=\"#e0782b\" stroke-width=\"2\"/><path d=\"M45 29H75V55H45Z\" fill=\"#2fa36b\" fill-opacity=\".24\" stroke=\"#e0782b\" stroke-width=\"2\"/><path d=\"M22 8L45 29M98 8L75 29M98 76L75 55M22 76L45 55\" stroke=\"#e0782b\" stroke-width=\"2\"/><g fill=\"#2a78d6\" stroke=\"none\"><circle cx=\"22\" cy=\"8\" r=\"3.2\"/><circle cx=\"98\" cy=\"8\" r=\"3.2\"/><circle cx=\"98\" cy=\"76\" r=\"3.2\"/><circle cx=\"22\" cy=\"76\" r=\"3.2\"/><circle cx=\"45\" cy=\"29\" r=\"3.2\"/><circle cx=\"75\" cy=\"29\" r=\"3.2\"/><circle cx=\"75\" cy=\"55\" r=\"3.2\"/><circle cx=\"45\" cy=\"55\" r=\"3.2\"/></g></g></svg>"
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
