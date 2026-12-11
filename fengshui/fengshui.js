/* ==========================================================
   Phong thuỷ và tử vi dưới góc nhìn đại số — các widget
   1. hai vòng can chi + bảng 10 × 12
   2. máy tính can chi năm / tháng / ngày / giờ
   3. ngũ hành: ngũ giác sinh, ngôi sao khắc, phép nhân 2
   4. đồng hồ 12 chi, lớp kề của các nhóm con, lục hợp
   5. lá số: an cung Mệnh, cung Thân
   6. bát quái trên hình lập phương và vòng Tiên thiên
   7. 64 quẻ: hào động, thác, tổng, hỗ quái
   8. cửu cung phi tinh
   Quy ước màu: can xanh dương · chi cam · ngũ hành xanh lá · hào tím
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\cc": "\\htmlClass{sym sym-can}{c}",
    "\\cz": "\\htmlClass{sym sym-chi}{z}",
    "\\ch": "\\htmlClass{sym sym-hanh}{h}",
    "\\cv": "\\htmlClass{sym sym-hao}{\\mathbf v}",
    "\\Z": "\\mathbb{Z}",
    "\\F": "\\mathbb{F}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange } = FX;
  const $ = id => document.getElementById(id);
  const mod = (a, n) => ((a % n) + n) % n;
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const dot = (ctx, x, y, r, fill, line, lw = 1.5) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); } };
  const line = (ctx, x0, y0, x1, y1, col, lw = 1.5, dash) => { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); };
  function arrowTo(ctx, x0, y0, x1, y1, col, lw = 2, pad = 0, head = 9) {
    const a = Math.atan2(y1 - y0, x1 - x0); x0 += Math.cos(a) * pad; y0 += Math.sin(a) * pad; x1 -= Math.cos(a) * pad; y1 -= Math.sin(a) * pad;
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(a) * head * 0.7, y1 - Math.sin(a) * head * 0.7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - head * Math.cos(a - 0.42), y1 - head * Math.sin(a - 0.42)); ctx.lineTo(x1 - head * Math.cos(a + 0.42), y1 - head * Math.sin(a + 0.42)); ctx.closePath(); ctx.fill();
  }
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const onTheme = f => addEventListener("themechange", f);
  const pos = (cv, e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  const CAN = "Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý".split(" ");
  const CHI = "Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi".split(" ");
  const HANH = ["Mộc", "Hoả", "Thổ", "Kim", "Thuỷ"];
  const hanhCol = () => [COL.c3, COL.red, COL.c2, COL.muted, COL.c1];
  const yCan = Y => mod(Y - 4, 10), yChi = Y => mod(Y - 4, 12);

  /* ======================================================
     1. Hai vòng can chi
     ====================================================== */
  (() => {
    const cv = $("gear-cv"); if (!cv) return;
    const fit = fitH(cv, 640, 340); fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    let Y = 2026, p = 2026, playing = false, acc = 0; const seen = new Set();
    const mark = () => seen.add(yCan(Y) * 12 + yChi(Y));
    const ry = $("w1-y");
    bindRange("w1-y", v => `${v} · ${CAN[yCan(v)]} ${CHI[yChi(v)]}`, v => { Y = v; mark(); });
    $("w1-play").addEventListener("click", e => { playing = !playing; e.target.textContent = playing ? "❚❚ Dừng" : "▶ Chạy"; });
    $("w1-reset").addEventListener("click", () => { seen.clear(); mark(); });
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560, R2 = nar ? Math.min(w * 0.42, 130) : Math.min(h * 0.44, w * 0.2), cx = nar ? w / 2 : R2 + 22, cy = nar ? R2 + 22 : h / 2, R1 = R2 * 0.62;
      // vòng
      ctx.strokeStyle = COL.line; ctx.lineWidth = 1; [R1, R2].forEach(r => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); });
      const ring = (n, R, names, off, col, cur) => names.forEach((s, i) => {
        const a = (i - off) * TAU / n - PI / 2, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), on = i === cur;
        dot(ctx, x, y, on ? 17 : 14, on ? col : (FX.DARK ? "#101831" : "#fff"), col, on ? 2 : 1.2);
        label(ctx, s, x, y, { align: "center", base: "middle", size: on ? 11.5 : 10.5, weight: on ? 700 : 500, color: on ? "#fff" : col });
      });
      const off = p - 4;
      ring(12, R2, CHI, mod(off, 12), COL.c2, yChi(Y)); ring(10, R1, CAN, mod(off, 10), COL.c1, yCan(Y));
      ctx.fillStyle = COL.ink; ctx.beginPath(); ctx.moveTo(cx, cy - R2 - 22); ctx.lineTo(cx - 7, cy - R2 - 34); ctx.lineTo(cx + 7, cy - R2 - 34); ctx.closePath(); ctx.fill();
      label(ctx, String(Y), cx, cy - 6, { align: "center", size: 20, weight: 700, color: COL.ink });
      label(ctx, `${CAN[yCan(Y)]} ${CHI[yChi(Y)]}`, cx, cy + 16, { align: "center", size: 14, weight: 700, color: COL.ink });
      // bảng 10 × 12
      const gx = nar ? 50 : cx + R2 + 70, gy = nar ? cy + R2 + 60 : 34, gw = w - gx - 10, gh = nar ? h - gy - 22 : h - gy - 12;
      const cw = gw / 12, chh = gh / 10;
      for (let c = 0; c < 10; c++) for (let z = 0; z < 12; z++) {
        const x = gx + z * cw, y = gy + c * chh, ok = c % 2 === z % 2, f = seen.has(c * 12 + z), cur = c === yCan(Y) && z === yChi(Y);
        ctx.fillStyle = f ? rgba(COL.c4, 0.55) : ok ? rgba(COL.c4, 0.07) : rgba(COL.muted, 0.12);
        ctx.fillRect(x + 1, y + 1, cw - 2, chh - 2);
        if (!ok) line(ctx, x + cw * 0.3, y + chh * 0.3, x + cw * 0.7, y + chh * 0.7, rgba(COL.muted, 0.35), 1);
        if (cur) { ctx.strokeStyle = COL.ink; ctx.lineWidth = 2.2; ctx.strokeRect(x + 1, y + 1, cw - 2, chh - 2); }
      }
      CAN.forEach((s, c) => label(ctx, s, gx - 6, gy + (c + 0.5) * chh, { align: "right", base: "middle", size: nar ? 10 : 11, color: c === yCan(Y) ? COL.c1 : COL.muted, weight: c === yCan(Y) ? 700 : 400 }));
      CHI.forEach((s, z) => label(ctx, nar ? String(z) : s, gx + (z + 0.5) * cw, gy - 7, { align: "center", size: nar ? 9.5 : 11, color: z === yChi(Y) ? COL.c2 : COL.muted, weight: z === yChi(Y) ? 700 : 400 }));
      if (nar) label(ctx, "cột: số thứ tự của chi, 0 = Tý … 11 = Hợi", gx + gw / 2, h - 2, { align: "center", size: 10, color: COL.muted });
      setHTML($("w1-stat"), `đã tô ${seen.size} / 120 ô · ô có thể tô: 60`);
    }
    mark();
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) {
      if (playing) { acc += dt; if (acc > 0.22) { acc = 0; Y = Y >= +ry.max ? +ry.min : Y + 1; ry.value = Y; ry.dispatchEvent(new Event("input")); } }
      p += (Y - p) * Math.min(1, dt * 10); if (Math.abs(Y - p) > 30) p = Y; draw(); } });
    onTheme(draw);
  })();

  /* ======================================================
     2. Máy tính can chi
     ====================================================== */
  (() => {
    const out = $("w2-out"); if (!out) return;
    const ms = $("w2-month"), hs = $("w2-hour");
    ms.innerHTML = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1 === 1 ? "Giêng" : i + 1 === 12 ? "Chạp" : i + 1}</option>`).join("");
    ms.value = 10;
    hs.innerHTML = Array.from({ length: 24 }, (_, H) => `<option value="${H}">${H}h (giờ ${CHI[Math.floor((H + 1) / 2) % 12]})</option>`).join("");
    hs.value = 9;
    const jdn = (y, m, d) => { const a = Math.floor((14 - m) / 12), Y = y + 4800 - a, M = m + 12 * a - 3;
      return d + Math.floor((153 * M + 2) / 5) + 365 * Y + Math.floor(Y / 4) - Math.floor(Y / 100) + Math.floor(Y / 400) - 32045; };
    const res = (c, z) => `<span class="c">${CAN[c]}</span> <span class="z">${CHI[z]}</span>`;
    function calc() {
      const Y = Math.round(+$("w2-year").value || 2026), m = +ms.value, H = +hs.value;
      const [dy, dm, dd] = ($("w2-date").value || "2026-12-12").split("-").map(Number);
      const cy = yCan(Y), zy = yChi(Y);
      const cm = mod(2 * cy + 2 + m - 1, 10), zm = mod(m + 1, 12);
      let J = jdn(dy, dm, dd); const late = H === 23; if (late) J += 1;
      const cd = mod(J + 9, 10), zd = mod(J + 1, 12);
      const zh = Math.floor((H + 1) / 2) % 12, chh = mod(2 * cd + zh, 10);
      const rows = [
        ["Năm", res(cy, zy), `${Y} − 4 = ${Y - 4}; chia 10 dư ${cy}, chia 12 dư ${zy}`],
        ["Tháng", res(cm, zm), `can tháng Giêng = 2·${cy} + 2 ≡ ${mod(2 * cy + 2, 10)} (${CAN[mod(2 * cy + 2, 10)]}); tháng ${m} tiến thêm ${m - 1} → ${cm}; chi = ${m} + 1 ≡ ${zm}`],
        ["Ngày", res(cd, zd), `J = ${J}${late ? " (23h tính sang ngày sau)" : ""}; J + 9 ≡ ${cd} (mod 10), J + 1 ≡ ${zd} (mod 12)`],
        ["Giờ", res(chh, zh), `chi giờ = ${zh}; can giờ Tý = 2·${cd} ≡ ${mod(2 * cd, 10)} (${CAN[mod(2 * cd, 10)]}), cộng ${zh} → ${chh}`],
      ];
      setHTML(out, `<table>${rows.map(r => `<tr><th>${r[0]}</th><td class="res">${r[1]}</td><td class="steps">${r[2]}</td></tr>`).join("")}</table>`);
      setHTML($("w2-stat"), `${CAN[cy]} ${CHI[zy]} · ${CAN[cm]} ${CHI[zm]} · ${CAN[cd]} ${CHI[zd]} · ${CAN[chh]} ${CHI[zh]}`);
    }
    ["w2-year", "w2-month", "w2-date", "w2-hour"].forEach(id => { $(id).addEventListener("input", calc); $(id).addEventListener("change", calc); });
    calc();
  })();

  /* ======================================================
     3. Ngũ hành
     ====================================================== */
  (() => {
    const cv = $("wx-cv"); if (!cv) return;
    const C = makeCanvas(cv), ctx = C.ctx;
    let k = 0, rel = "both", sel = 0, kt = 0; const nodes = [];
    bindRange("w3-k", v => v < 0.01 ? "h ↦ h" : v > 0.99 ? "h ↦ 2h" : v.toFixed(2).replace(".", ","), v => { kt = v; });
    btnGroup("#w-wuxing [data-rel]", "rel", v => { rel = v; });
    cv.addEventListener("pointerdown", e => { const [x, y] = pos(cv, e); nodes.forEach((n, i) => { if (Math.hypot(n[0] - x, n[1] - y) < 30) sel = i; }); });
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560, cx = nar ? w / 2 : w * 0.36, cy = h / 2 + 6, R = Math.min(h * 0.38, nar ? w * 0.36 : w * 0.26), HC = hanhCol();
      // đỉnh: hành x nằm ở góc của đỉnh x (k = 0) hoặc đỉnh 3x (k = 1), để bước +2 thành cạnh ngũ giác
      for (let x = 0; x < 5; x++) {
        let a0 = x * TAU / 5, a1 = mod(3 * x, 5) * TAU / 5, d = a1 - a0; if (d > PI) d -= TAU; if (d < -PI) d += TAU;
        const a = a0 + d * k - PI / 2; nodes[x] = [cx + R * Math.cos(a), cy + R * Math.sin(a)];
      }
      const edges = (step, col) => { for (let x = 0; x < 5; x++) { const [x0, y0] = nodes[x], [x1, y1] = nodes[(x + step) % 5];
        const hi = x === sel || (x + step) % 5 === sel; arrowTo(ctx, x0, y0, x1, y1, hi ? col : rgba(col, 0.45), hi ? 2.8 : 1.8, 26, 11); } };
      if (rel !== "khac") edges(1, COL.c3);
      if (rel !== "sinh") edges(2, COL.red);
      nodes.forEach(([x, y], i) => { dot(ctx, x, y, i === sel ? 25 : 22, HC[i], i === sel ? COL.ink : "#fff", i === sel ? 3 : 2);
        label(ctx, HANH[i], x, y, { align: "center", base: "middle", size: 13, weight: 700, color: "#fff" }); });
      if (!nar) {
        const x0 = w * 0.68; let y = 40;
        label(ctx, `Quan hệ của ${HANH[sel]} (ℤ₅)`, x0, y, { size: 14, weight: 700, color: COL.ink }); y += 28;
        const L = [[0, `cùng hành: ${HANH[sel]}`, COL.muted], [1, `${HANH[sel]} sinh ${HANH[(sel + 1) % 5]}`, COL.c3], [2, `${HANH[sel]} khắc ${HANH[(sel + 2) % 5]}`, COL.red],
          [3, `${HANH[(sel + 3) % 5]} khắc ${HANH[sel]}`, COL.red], [4, `${HANH[(sel + 4) % 5]} sinh ${HANH[sel]}`, COL.c3]];
        L.forEach(([d, s, c]) => { label(ctx, `+${d}`, x0, y, { size: 13, weight: 700, color: c }); label(ctx, s, x0 + 34, y, { size: 13, color: COL.ink }); y += 24; });
        y += 14; label(ctx, "sinh = +1, khắc = +2 = sinh ∘ sinh", x0, y, { size: 12, color: COL.muted });
        label(ctx, k > 0.99 ? "bây giờ vòng khắc là ngũ giác" : k < 0.01 ? "vòng sinh là ngũ giác" : "đang đổi chỗ theo h ↦ 2h", x0, y + 20, { size: 12, color: COL.muted, italic: true });
      }
      setHTML($("w3-stat"), `chọn: ${HANH[sel]} · sinh ${HANH[(sel + 1) % 5]}, khắc ${HANH[(sel + 2) % 5]}`);
      setHTML($("w3-read"), `<b>${HANH[sel]}</b>: sinh ${HANH[(sel + 1) % 5]} (+1) · khắc ${HANH[(sel + 2) % 5]} (+2) · bị ${HANH[(sel + 3) % 5]} khắc (+3 ≡ −2) · được ${HANH[(sel + 4) % 5]} sinh (+4 ≡ −1). Phép nhân 2 đổi tên ${HANH.map((s, i) => `${s} → ${HANH[2 * i % 5]}`).join(", ")}: mỗi câu “A sinh B” thành một câu “A′ khắc B′”.`);
    }
    register(cv, { resize: () => { C.resize(); draw(); }, step(dt) { k += (kt - k) * Math.min(1, dt * 8); draw(); } });
  })();

  /* ======================================================
     4. Đồng hồ 12 chi
     ====================================================== */
  (() => {
    const cv = $("z12-cv"); if (!cv) return;
    const fit = fitH(cv, 640, 360); fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    let sub = "4", sel = 6; const P = [];
    btnGroup("#w-z12 [data-sub]", "sub", v => { sub = v; draw(); });
    const TAMHOP = ["Thuỷ", "Kim", "Hoả", "Mộc"];
    cv.addEventListener("pointerdown", e => { const [x, y] = pos(cv, e); P.forEach((q, i) => { if (Math.hypot(q[0] - x, q[1] - y) < 24) { sel = i; draw(); } }); });
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560, R = nar ? Math.min(w * 0.38, 135) : Math.min(h * 0.4, w * 0.24), cx = nar ? w / 2 : w * 0.3, cy = nar ? R + 34 : h / 2;
      const cols = [COL.c1, COL.c2, COL.c3, COL.c4, COL.red, COL.gold];
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12 - PI / 2; P[i] = [cx + R * Math.cos(a), cy + R * Math.sin(a)]; }
      ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
      if (sub === "hop") {
        const a = -PI / 2 + TAU / 24; line(ctx, cx + (R + 24) * Math.cos(a), cy + (R + 24) * Math.sin(a), cx - (R + 24) * Math.cos(a), cy - (R + 24) * Math.sin(a), COL.c4, 1.5, [6, 5]);
        for (let i = 0; i < 6; i++) { const j = mod(1 - i, 12), on = i === sel || j === sel; line(ctx, ...P[i], ...P[j], on ? COL.c4 : rgba(COL.c4, 0.4), on ? 3 : 1.8); }
      } else {
        const d = +sub;
        for (let r = 0; r < d; r++) {
          const on = mod(sel, d) === r, col = cols[r % cols.length];
          ctx.beginPath(); for (let t = 0; t < 12 / d; t++) { const q = P[r + t * d]; t ? ctx.lineTo(...q) : ctx.moveTo(...q); } ctx.closePath();
          ctx.strokeStyle = on ? col : rgba(col, 0.42); ctx.lineWidth = on ? 3 : 1.6; ctx.stroke();
          if (on && 12 / d > 2) { ctx.fillStyle = rgba(col, 0.1); ctx.fill(); }
        }
      }
      P.forEach(([x, y], i) => { const on = i === sel; dot(ctx, x, y, on ? 19 : 16, on ? COL.c2 : (FX.DARK ? "#101831" : "#fff"), COL.c2, on ? 2.4 : 1.4);
        label(ctx, CHI[i], x, y, { align: "center", base: "middle", size: 11.5, weight: 700, color: on ? "#fff" : COL.c2 });
        const a = i * TAU / 12 - PI / 2; label(ctx, String(i), cx + (R + 30) * Math.cos(a), cy + (R + 30) * Math.sin(a), { align: "center", base: "middle", size: 10, color: COL.muted }); });
      // sơ đồ nhóm con
      const hx = nar ? 0 : w * 0.6, hy = nar ? cy + R + 52 : 20, hw = nar ? w : w * 0.4, hh = nar ? h - hy - 8 : h - 40;
      const N = { 1: [0.5, 0], 2: [0.22, 1 / 3], 3: [0.78, 1 / 3], 4: [0.22, 2 / 3], 6: [0.78, 2 / 3], 12: [0.5, 1] };
      const NM = { 1: "ℤ₁₂", 2: "⟨2⟩ âm / dương", 3: "⟨3⟩ tứ hành xung", 4: "⟨4⟩ tam hợp", 6: "⟨6⟩ lục xung", 12: "{0}" };
      const XY = d => [hx + 20 + N[d][0] * (hw - 40), hy + 16 + N[d][1] * (hh - 40)];
      [[1, 2], [1, 3], [2, 4], [2, 6], [3, 6], [4, 12], [6, 12]].forEach(([a, b]) => line(ctx, ...XY(a), ...XY(b), COL.line, 1.5));
      Object.keys(N).forEach(d => { const [x, y] = XY(+d), on = d === sub; ctx.font = `700 12px ${FX.FONT}`; const tw = ctx.measureText(NM[d]).width + 18;
        ctx.fillStyle = on ? COL.c2 : (FX.DARK ? "#101831" : "#fff"); ctx.strokeStyle = on ? COL.c2 : COL.line; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - tw / 2, y - 12, tw, 24, 12) : ctx.rect(x - tw / 2, y - 12, tw, 24); ctx.fill(); ctx.stroke();
        label(ctx, NM[d], x, y, { align: "center", base: "middle", size: 12, weight: 700, color: on ? "#fff" : COL.ink }); });
      label(ctx, "nhóm con của ℤ₁₂ (đường nối: chứa nhau)", hx + hw / 2, hy + hh - 2, { align: "center", size: 11, color: COL.muted });
      const s = sel, th = [0, 4, 8].map(t => CHI[mod(s + t, 12)]).join(" "), tx = [0, 3, 6, 9].map(t => CHI[mod(s + t, 12)]).join(" ");
      setHTML($("w4-stat"), `${CHI[s]}: xung ${CHI[mod(s + 6, 12)]} · hợp ${CHI[mod(1 - s, 12)]}`);
      setHTML($("w4-read"), `<b>${CHI[s]}</b> (số ${s}) · lục xung: ${CHI[mod(s + 6, 12)]} (${s} + 6) · tam hợp: ${th} (${TAMHOP[mod(s, 4)]} cục, lớp ${s} + ⟨4⟩) · tứ hành xung: ${tx} · lục hợp: ${CHI[mod(1 - s, 12)]} (1 − ${s} ≡ ${mod(1 - s, 12)}) · ${s % 2 ? "chi âm" : "chi dương"}.`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step() {} });
    onTheme(draw); requestAnimationFrame(draw);
  })();

  /* ======================================================
     5. Lá số: Mệnh và Thân
     ====================================================== */
  (() => {
    const cv = $("menh-cv"); if (!cv) return;
    const fit = () => { cv.style.height = Math.min(420, cv.getBoundingClientRect().width + 8) + "px"; }; fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    const CUNG = ["Mệnh", "Huynh đệ", "Phu thê", "Tử tức", "Tài bạch", "Tật ách", "Thiên di", "Nô bộc", "Quan lộc", "Điền trạch", "Phúc đức", "Phụ mẫu"];
    const CELL = { 5: [0, 0], 6: [1, 0], 7: [2, 0], 8: [3, 0], 9: [3, 1], 10: [3, 2], 11: [3, 3], 0: [2, 3], 1: [1, 3], 2: [0, 3], 3: [0, 2], 4: [0, 1] };
    let m = 3, hz = 2, anim = 0;
    bindRange("w5-m", v => v === 1 ? "Giêng" : v === 12 ? "Chạp" : String(v), v => { m = v; anim = 0; });
    bindRange("w5-h", v => CHI[v], v => { hz = v; anim = 0; });
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const S = Math.min(w - 8, h - 8), x0 = (w - S) / 2, y0 = (h - S) / 2, c = S / 4, fs = Math.max(10, Math.min(14, c / 7));
      const menh = mod(m + 1 - hz, 12), than = mod(m + 1 + hz, 12), mon = mod(m + 1, 12);
      const ctr = z => { const [i, j] = CELL[z]; return [x0 + (i + 0.5) * c, y0 + (j + 0.5) * c]; };
      const tam = new Set([menh, mod(menh - 4, 12), mod(menh - 8, 12), mod(menh + 6, 12)]);
      for (let z = 0; z < 12; z++) {
        const [i, j] = CELL[z], x = x0 + i * c, y = y0 + j * c, k = mod(menh - z, 12);
        ctx.fillStyle = z === menh ? rgba(COL.c2, 0.16) : z === than ? rgba(COL.c4, 0.12) : rgba(COL.muted, 0.04); ctx.fillRect(x + 2, y + 2, c - 4, c - 4);
        ctx.strokeStyle = tam.has(z) ? COL.c2 : COL.line; ctx.lineWidth = tam.has(z) ? 2.4 : 1; ctx.strokeRect(x + 2, y + 2, c - 4, c - 4);
        label(ctx, CHI[z], x + 8, y + 8 + fs, { size: fs, weight: 700, color: COL.c2 });
        label(ctx, CUNG[k], x + c / 2, y + c * 0.58, { align: "center", size: fs + 1, weight: k === 0 ? 700 : 600, color: COL.ink });
        const tags = []; if (z === menh) tags.push("MỆNH"); if (z === than) tags.push("THÂN");
        if (tags.length) label(ctx, tags.join(" · "), x + c / 2, y + c * 0.8, { align: "center", size: fs - 1, weight: 700, color: z === menh ? COL.c2 : COL.c4 });
      }
      // ô giữa
      const mx = x0 + c, my = y0 + c, mw = 2 * c;
      label(ctx, `tháng ${m === 1 ? "Giêng" : m}, giờ ${CHI[hz]}`, mx + mw / 2, my + mw * 0.2, { align: "center", size: fs + 2, weight: 700, color: COL.ink });
      label(ctx, `Mệnh ≡ ${m} + 1 − ${hz} ≡ ${menh} (${CHI[menh]})`, mx + mw / 2, my + mw * 0.36, { align: "center", size: fs, color: COL.c2, weight: 600 });
      label(ctx, `Thân ≡ ${m} + 1 + ${hz} ≡ ${than} (${CHI[than]})`, mx + mw / 2, my + mw * 0.48, { align: "center", size: fs, color: COL.c4, weight: 600 });
      label(ctx, menh === than ? "Mệnh Thân đồng cung" : `Thân − Mệnh ≡ 2·${hz} ≡ ${mod(2 * hz, 12)}`, mx + mw / 2, my + mw * 0.62, { align: "center", size: fs, color: COL.muted, italic: true });
      label(ctx, "viền cam: tam phương tứ chính", mx + mw / 2, my + mw * 0.8, { align: "center", size: fs - 1.5, color: COL.muted });
      // đếm: Dần → tháng (xanh), rồi giờ (cam)
      const steps = []; for (let i = 0; i < m; i++) steps.push([mod(2 + i, 12), COL.c1]);
      for (let i = 1; i <= hz; i++) steps.push([mod(mon - i, 12), COL.c2]);
      const shown = Math.min(steps.length, Math.floor(anim));
      for (let s = 0; s < shown; s++) { const [z, col] = steps[s], [x, y] = ctr(z), [i, j] = CELL[z];
        const dx = s < m ? x0 + (i + 1) * c - 14 : x0 + (i + 1) * c - 34; dot(ctx, dx, y0 + j * c + 14, 8, col); label(ctx, String(s < m ? s + 1 : s - m + 1), dx, y0 + j * c + 14.5, { align: "center", base: "middle", size: 9.5, weight: 700, color: "#fff" }); }
      setHTML($("w5-stat"), `Mệnh tại ${CHI[menh]} · Thân tại ${CHI[than]}`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) { anim += dt * 5; draw(); } });
  })();

  /* ======================================================
     Dữ liệu bát quái, 64 quẻ
     ====================================================== */
  const TRI = { "111": "Càn", "110": "Đoài", "101": "Ly", "100": "Chấn", "011": "Tốn", "010": "Khảm", "001": "Cấn", "000": "Khôn" };
  const IMG = { Càn: "Thiên", Đoài: "Trạch", Ly: "Hoả", Chấn: "Lôi", Tốn: "Phong", Khảm: "Thuỷ", Cấn: "Sơn", Khôn: "Địa" };
  const ORD = ["Càn", "Chấn", "Khảm", "Cấn", "Khôn", "Tốn", "Ly", "Đoài"];
  const KWT = [[1, 34, 5, 26, 11, 9, 14, 43], [25, 51, 3, 27, 24, 42, 21, 17], [6, 40, 29, 4, 7, 59, 64, 47], [33, 62, 39, 52, 15, 53, 56, 31],
    [12, 16, 8, 23, 2, 20, 35, 45], [44, 32, 48, 18, 46, 57, 50, 28], [13, 55, 63, 22, 36, 37, 30, 49], [10, 54, 60, 41, 19, 61, 38, 58]];
  const SHORT = ("Càn,Khôn,Truân,Mông,Nhu,Tụng,Sư,Tỷ,Tiểu Súc,Lý,Thái,Bĩ,Đồng Nhân,Đại Hữu,Khiêm,Dự,Tuỳ,Cổ,Lâm,Quán,Phệ Hạp,Bí,Bác,Phục,Vô Vọng,Đại Súc,Di,Đại Quá," +
    "Khảm,Ly,Hàm,Hằng,Độn,Đại Tráng,Tấn,Minh Di,Gia Nhân,Khuê,Kiển,Giải,Tổn,Ích,Quải,Cấu,Tuỵ,Thăng,Khốn,Tỉnh,Cách,Đỉnh,Chấn,Cấn,Tiệm,Quy Muội,Phong,Lữ,Tốn,Đoài,Hoán,Tiết,Trung Phu,Tiểu Quá,Ký Tế,Vị Tế").split(",");
  const hexInfo = v => { const lo = TRI[v.slice(0, 3).join("")], up = TRI[v.slice(3).join("")], n = KWT[ORD.indexOf(lo)][ORD.indexOf(up)];
    return { lo, up, n, name: lo === up ? "Thuần " + up : `${IMG[up]} ${IMG[lo]} ${SHORT[n - 1]}`, short: SHORT[n - 1] }; };
  const byKW = {}; for (let i = 0; i < 64; i++) { const v = [0, 1, 2, 3, 4, 5].map(b => (i >> (5 - b)) & 1); byKW[hexInfo(v).n] = v; }
  // vẽ một quẻ: v[0] là hào dưới cùng
  function drawLines(ctx, v, x, y, W, H, col, opts = {}) {
    const n = v.length, gap = H / n, th = Math.max(2, gap * 0.52);
    for (let i = 0; i < n; i++) { const yy = y + H - (i + 0.5) * gap - th / 2, c = opts.colAt ? opts.colAt(i) : col; ctx.fillStyle = c;
      if (v[i]) ctx.fillRect(x, yy, W, th); else { const g = W * 0.16; ctx.fillRect(x, yy, (W - g) / 2, th); ctx.fillRect(x + (W + g) / 2, yy, (W - g) / 2, th); } }
  }

  /* ======================================================
     6. Bát quái trên hình lập phương
     ====================================================== */
  (() => {
    const cv = $("cube-cv"); if (!cv) return;
    const fit = fitH(cv, 640, 340); fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    const V = []; for (let i = 0; i < 8; i++) V.push([(i >> 2) & 1, (i >> 1) & 1, i & 1]); // [hào dưới, giữa, trên]
    const FUXI = ["Càn", "Đoài", "Ly", "Chấn", "Khôn", "Cấn", "Khảm", "Tốn"]; // từ đỉnh, ngược chiều kim đồng hồ: Nam trên, Đông trái
    let ax = -0.5, ay = 0.6, spin = true, comp = true, sel = "Ly", drag = null; const hitC = {}, hitR = {};
    $("w6-comp").addEventListener("change", e => { comp = e.target.checked; });
    $("w6-spin").addEventListener("change", e => { spin = e.target.checked; });
    const key = v => v.join("");
    cv.addEventListener("pointerdown", e => { const [x, y] = pos(cv, e);
      for (const [nm, [px, py]] of [...Object.entries(hitC), ...Object.entries(hitR)]) if (Math.hypot(px - x, py - y) < 26) { sel = nm; return; }
      drag = [x, y, ax, ay]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => { if (!drag) return; const [x, y] = pos(cv, e); ay = drag[3] + (x - drag[0]) * 0.01; ax = drag[2] + (y - drag[1]) * 0.01; });
    cv.addEventListener("pointerup", () => { drag = null; });
    const ECOL = () => [COL.red, COL.c3, COL.c1];
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 560, cx = nar ? w / 2 : w * 0.27, cy = nar ? 160 : h / 2, S = nar ? Math.min(w * 0.26, 95) : Math.min(h * 0.27, w * 0.14);
      const pr = v => { let [x, y, z] = v.map(b => (b - 0.5) * 2); // quay quanh trục y rồi x
        let X = x * Math.cos(ay) + z * Math.sin(ay), Z = -x * Math.sin(ay) + z * Math.cos(ay); let Y = y * Math.cos(ax) - Z * Math.sin(ax); Z = y * Math.sin(ax) + Z * Math.cos(ax);
        const f = 1 / (1 - Z * 0.12); return [cx + X * S * f, cy - Y * S * f, Z]; };
      const P = V.map(pr), EC = ECOL(), sk = sel ? Object.keys(TRI).find(k => TRI[k] === sel) : null, ck = sk && sk.split("").map(b => 1 - b).join("");
      for (let i = 0; i < 8; i++) for (let b = 0; b < 3; b++) { const j = i ^ (4 >> b); if (j < i) continue;
        const on = sk && (key(V[i]) === sk || key(V[j]) === sk); line(ctx, P[i][0], P[i][1], P[j][0], P[j][1], on ? EC[b] : rgba(EC[b], 0.55), on ? 3 : 2); }
      if (comp) for (let i = 0; i < 4; i++) { const j = 7 - i, on = sk && (key(V[i]) === sk || key(V[j]) === sk); line(ctx, P[i][0], P[i][1], P[j][0], P[j][1], on ? COL.c4 : rgba(COL.c4, 0.3), on ? 2.2 : 1.2, [4, 4]); }
      [...V.keys()].sort((a, b) => P[a][2] - P[b][2]).forEach(i => { const nm = TRI[key(V[i])], [x, y] = P[i], on = nm === sel || key(V[i]) === ck;
        ctx.fillStyle = FX.DARK ? "#101831" : "#fffdf7"; ctx.strokeStyle = on ? COL.c4 : COL.line; ctx.lineWidth = on ? 2.4 : 1.2;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 22, y - 20, 44, 40, 7) : ctx.rect(x - 22, y - 20, 44, 40); ctx.fill(); ctx.stroke();
        drawLines(ctx, V[i], x - 12, y - 16, 24, 20, COL.ink); label(ctx, nm, x, y + 14, { align: "center", size: 10, weight: 700, color: on ? COL.c4 : COL.ink }); hitC[nm] = [x, y]; });
      label(ctx, "𝔽₂³: cạnh = khác một hào", cx, nar ? 24 : 22, { align: "center", size: 12, color: COL.muted });
      // vòng Tiên thiên
      const rx = nar ? w / 2 : w * 0.74, ry = nar ? 470 : h / 2 + 6, RR = nar ? Math.min(w * 0.34, 130) : Math.min(h * 0.36, w * 0.17);
      ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(rx, ry, RR, 0, TAU); ctx.stroke();
      const cpos = i => { const a = -PI / 2 - i * TAU / 8; return [rx + RR * Math.cos(a), ry + RR * Math.sin(a)]; };
      if (comp) for (let i = 0; i < 4; i++) { const on = FUXI[i] === sel || FUXI[i + 4] === sel; line(ctx, ...cpos(i), ...cpos(i + 4), on ? COL.c4 : rgba(COL.c4, 0.3), on ? 2.2 : 1.2, [4, 4]); }
      FUXI.forEach((nm, i) => { const [x, y] = cpos(i), v = Object.keys(TRI).find(k => TRI[k] === nm).split("").map(Number), on = nm === sel || key(v) === ck;
        ctx.fillStyle = FX.DARK ? "#101831" : "#fffdf7"; ctx.strokeStyle = on ? COL.c4 : COL.line; ctx.lineWidth = on ? 2.4 : 1.2;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 24, y - 21, 48, 42, 7) : ctx.rect(x - 24, y - 21, 48, 42); ctx.fill(); ctx.stroke();
        drawLines(ctx, v, x - 13, y - 17, 26, 21, COL.ink); label(ctx, nm, x, y + 15, { align: "center", size: 10, weight: 700, color: on ? COL.c4 : COL.ink }); hitR[nm] = [x, y]; });
      label(ctx, "Nam", rx, ry - RR - 30, { align: "center", size: 11, color: COL.muted }); label(ctx, "Bắc", rx, ry + RR + 38, { align: "center", size: 11, color: COL.muted });
      label(ctx, "vòng Tiên thiên", nar ? rx : w - 10, nar ? ry - RR - 50 : 22, { align: nar ? "center" : "right", size: 12, color: COL.muted });
      if (sk) setHTML($("w6-stat"), `${sel} ${sk} · đối: ${TRI[ck]} ${ck} (cộng 111)`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) { if (spin && !drag) ay += dt * 0.35; draw(); } });
  })();

  /* ======================================================
     7. 64 quẻ
     ====================================================== */
  (() => {
    const cv = $("hex-cv"); if (!cv) return;
    const fit = fitH(cv, 480, 320); fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    let v = [1, 0, 1, 0, 1, 0], flash = [0, 0, 0, 0, 0, 0], note = ""; const hitL = [], hitN = [];
    const set = (nv, why) => { flash = nv.map((b, i) => b !== v[i] ? 1 : 0); v = nv; note = why; update(); };
    $("w7-cuo").addEventListener("click", () => set(v.map(b => 1 - b), "thác: cộng 111111, đổi mọi hào"));
    $("w7-zong").addEventListener("click", () => set([...v].reverse(), "tổng: đọc quẻ từ trên xuống"));
    $("w7-hu").addEventListener("click", () => set([v[1], v[2], v[3], v[2], v[3], v[4]], "hỗ quái: (v₂, v₃, v₄, v₃, v₄, v₅)"));
    $("w7-pair").addEventListener("click", () => { const n = hexInfo(v).n, m = n % 2 ? n + 1 : n - 1; set([...byKW[m]], `quẻ cặp với số ${n} trong thứ tự Văn Vương`); });
    $("w7-rand").addEventListener("click", () => set(v.map(() => Math.random() < 0.5 ? 1 : 0), "quẻ ngẫu nhiên"));
    cv.addEventListener("pointerdown", e => { const [x, y] = pos(cv, e);
      hitL.forEach(([x0, y0, x1, y1], i) => { if (x >= x0 && x <= x1 && y >= y0 && y <= y1) { const nv = [...v]; nv[i] ^= 1; set(nv, `hào ${i + 1} động: cộng e${"₁₂₃₄₅₆"[i]}`); } });
      hitN.forEach(([x0, y0, x1, y1, i]) => { if (x >= x0 && x <= x1 && y >= y0 && y <= y1) { const nv = [...v]; nv[i] ^= 1; set(nv, `chuyển sang quẻ hàng xóm: hào ${i + 1} động`); } }); });
    function update() {
      const I = hexInfo(v), rev = [...v].reverse(), sym = rev.join("") === v.join(""), num = v.reduce((a, b) => a * 2 + b, 0);
      const pn = I.n % 2 ? I.n + 1 : I.n - 1, rel = sym ? "thác (vì quẻ này lật ngược vẫn là chính nó)" : "tổng (lật ngược)";
      setHTML($("w7-stat"), `số ${I.n}: ${I.name}`);
      setHTML($("w7-read"), `${note ? `<i>${note}</i>. ` : ""}Vector (hào 1 → 6) <b>${v.join("")}</b> · nhị phân đọc hào dưới là chữ số cao nhất: <b>${num}</b> · quái thượng ${I.up} (${IMG[I.up]}), quái hạ ${I.lo} (${IMG[I.lo]}) · trong thứ tự Văn Vương, quẻ ${I.n} cặp với quẻ ${pn} (${SHORT[pn - 1]}) qua phép ${rel}.`);
    }
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h); hitL.length = 0; hitN.length = 0;
      const nar = w < 560, I = hexInfo(v), HW = nar ? Math.min(150, w * 0.42) : 170, HH = nar ? 190 : h - 70, hx = nar ? 30 : 40, hy = 34;
      flash = flash.map(f => Math.max(0, f - 0.03));
      drawLines(ctx, v, hx, hy, HW, HH, COL.ink, { colAt: i => flash[i] > 0 ? rgba(COL.c4, 0.4 + 0.6 * flash[i]) : (i < 3 ? COL.ink : rgba(COL.ink, 0.85)) });
      for (let i = 0; i < 6; i++) { const gap = HH / 6, yy = hy + HH - (i + 1) * gap; hitL[i] = [hx - 10, yy, hx + HW + 10, yy + gap];
        label(ctx, String(i + 1), hx - 14, yy + gap / 2, { align: "right", base: "middle", size: 11, color: COL.muted });
        label(ctx, String(v[i]), hx + HW + 12, yy + gap / 2, { base: "middle", size: 12, weight: 700, color: COL.c4 }); }
      line(ctx, hx - 6, hy + HH / 2, hx + HW + 6, hy + HH / 2, rgba(COL.muted, 0.4), 1, [3, 3]);
      label(ctx, `${I.up} ↑`, hx + HW + 30, hy + HH * 0.25, { base: "middle", size: 11, color: COL.muted });
      label(ctx, `${I.lo} ↓`, hx + HW + 30, hy + HH * 0.75, { base: "middle", size: 11, color: COL.muted });
      if (!nar) { label(ctx, `${I.n}`, hx + HW + 86, hy + 30, { size: 34, weight: 700, color: COL.c4 }); label(ctx, I.name, hx + HW + 86, hy + 58, { size: 15, weight: 700, color: COL.ink }); }
      else { label(ctx, `${I.n} · ${I.short}`, hx + HW + 30, hy + 8, { size: 15, weight: 700, color: COL.c4 }); }
      label(ctx, "nhấn vào hào để đổi", hx, nar ? hy + HH + 18 : h - 12, { size: 11, color: COL.muted, italic: true });
      // 6 hàng xóm
      const gx = nar ? 10 : w * 0.6, gy = nar ? 280 : 30, gw = nar ? w - 20 : w * 0.4 - 12, cols = 3, cw = gw / cols, chh = nar ? 92 : (h - 60) / 2;
      label(ctx, "6 quẻ cách một hào (khoảng cách Hamming 1)", gx + gw / 2, gy - 10, { align: "center", size: 11.5, color: COL.muted });
      for (let i = 0; i < 6; i++) { const nv = [...v]; nv[i] ^= 1; const J = hexInfo(nv), x = gx + (i % 3) * cw, y = gy + Math.floor(i / 3) * chh, bw = Math.min(54, cw * 0.5), bh = chh * 0.52;
        ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.strokeRect(x + 4, y + 4, cw - 8, chh - 8);
        drawLines(ctx, nv, x + (cw - bw) / 2, y + 12, bw, bh, COL.ink, { colAt: k => k === i ? COL.c4 : COL.ink });
        label(ctx, `${J.n} · ${J.short}`, x + cw / 2, y + chh - 14, { align: "center", size: 11, weight: 700, color: COL.ink }); hitN.push([x, y, x + cw, y + chh, i]); }
    }
    update();
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step() { draw(); } });
  })();

  /* ======================================================
     8. Cửu cung phi tinh
     ====================================================== */
  (() => {
    const cv = $("star-cv"); if (!cv) return;
    const fit = fitH(cv, 580, 380); fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    const LO = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];
    const PAL = [["Tốn · Đông Nam", "Ly · Nam", "Khôn · Tây Nam"], ["Chấn · Đông", "Trung cung", "Đoài · Tây"], ["Cấn · Đông Bắc", "Khảm · Bắc", "Càn · Tây Bắc"]];
    const NAME = ["", "Nhất Bạch", "Nhị Hắc", "Tam Bích", "Tứ Lục", "Ngũ Hoàng", "Lục Bạch", "Thất Xích", "Bát Bạch", "Cửu Tử"];
    let Y = 2026, dir = 1, fly = 9, T = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]];
    const star = y => mod(10 - mod(y, 9), 9) + 1;
    bindRange("w8-y", v => `${v} · sao ${star(v)}`, v => { Y = v; });
    btnGroup("#w-star [data-fly]", "fly", v => { dir = +v; fly = 0; });
    $("w8-fly").addEventListener("click", () => { fly = 0; });
    $("w8-rot").addEventListener("click", () => { T = T.map(([r, c]) => [c, 2 - r]); });
    $("w8-flip").addEventListener("click", () => { T = T.map(([r, c]) => [r, 2 - c]); });
    const scol = n => [null, COL.muted, COL.ink, COL.c3, COL.c3, COL.gold, COL.muted, COL.red, COL.muted, COL.c4][n];
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const k = star(Y), nar = w < 560, S = nar ? Math.min(w - 84, 330) : Math.min(h - 56, w * 0.5), x0 = nar ? (w - S) / 2 : 40, y0 = 30, c = S / 3;
      const val = L => dir > 0 ? mod(L - 5 + k - 1, 9) + 1 : mod(k - (L - 5) - 1, 9) + 1;
      const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], cell = (r, cc) => [x0 + (cc + 0.5) * c, y0 + (r + 0.5) * c];
      const disp = []; for (let r = 0; r < 3; r++) for (let cc = 0; cc < 3; cc++) { const [R, CC] = T[r * 3 + cc]; M[R][CC] = val(LO[r][cc]); disp[LO[r][cc]] = [R, CC]; }
      label(ctx, "Nam", x0 + S / 2, y0 - 10, { align: "center", size: 11, color: COL.muted }); label(ctx, "Bắc", x0 + S / 2, y0 + S + 16, { align: "center", size: 11, color: COL.muted });
      label(ctx, "Đông", x0 - 8, y0 + S / 2, { align: "right", base: "middle", size: 11, color: COL.muted }); label(ctx, "Tây", x0 + S + 8, y0 + S / 2, { base: "middle", size: 11, color: COL.muted });
      const shown = Math.min(9, Math.floor(fly) + 1);
      for (let r = 0; r < 3; r++) for (let cc = 0; cc < 3; cc++) {
        const x = x0 + cc * c, y = y0 + r * c;
        ctx.fillStyle = r === 1 && cc === 1 ? rgba(COL.c4, 0.1) : rgba(COL.muted, 0.04); ctx.fillRect(x + 2, y + 2, c - 4, c - 4);
        ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.strokeRect(x + 2, y + 2, c - 4, c - 4);
        label(ctx, PAL[r][cc], x + c / 2, y + 15, { align: "center", size: Math.min(11, c / 9), color: COL.muted });
      }
      // đường bay: thứ tự L = 5, 6, 7, 8, 9, 1, 2, 3, 4
      const path = [5, 6, 7, 8, 9, 1, 2, 3, 4].map(L => cell(...disp[L]));
      ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = rgba(COL.c4, 0.35); ctx.lineWidth = 1.4; ctx.beginPath(); path.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); ctx.restore();
      for (let i = 1; i < shown; i++) { const [a, b] = [path[i - 1], path[i]]; const mx = a[0] + (b[0] - a[0]) * 0.62, my = a[1] + (b[1] - a[1]) * 0.62; arrowTo(ctx, a[0], a[1], mx, my, rgba(COL.c4, 0.7), 1.6, 0, 7); }
      [5, 6, 7, 8, 9, 1, 2, 3, 4].forEach((L, i) => { if (i >= shown) return; const [R, CC] = disp[L], [x, y] = cell(R, CC), n = M[R][CC];
        label(ctx, String(n), x, y + 4, { align: "center", base: "middle", size: Math.min(34, c * 0.32), weight: 700, color: scol(n) });
        label(ctx, NAME[n], x, y + c * 0.33, { align: "center", size: Math.min(11.5, c / 9), weight: 600, color: COL.ink }); });
      // tổng 8 đường
      const lines = [["hàng trên", [0, 0], [0, 1], [0, 2]], ["hàng giữa", [1, 0], [1, 1], [1, 2]], ["hàng dưới", [2, 0], [2, 1], [2, 2]], ["cột trái", [0, 0], [1, 0], [2, 0]],
        ["cột giữa", [0, 1], [1, 1], [2, 1]], ["cột phải", [0, 2], [1, 2], [2, 2]], ["chéo ↘", [0, 0], [1, 1], [2, 2]], ["chéo ↙", [0, 2], [1, 1], [2, 0]]];
      const lx = nar ? 20 : x0 + S + 50, ly = nar ? y0 + S + 46 : y0 + 10, lh = nar ? 0 : 0;
      label(ctx, `sao ${k} nhập trung, bay ${dir > 0 ? "thuận" : "nghịch"}`, lx, ly, { size: 13, weight: 700, color: COL.ink });
      lines.forEach(([nm, ...q], i) => { const vs = q.map(([r, cc]) => M[r][cc]), s = vs[0] + vs[1] + vs[2], col = 0, row = i;
        const xx = lx + col, yy = ly + 24 + row * (nar ? 22 : 24);
        label(ctx, `${nm}: ${vs.join(" + ")} = ${s} ≡ ${mod(s, 9)}`, xx, yy, { size: 12, color: s === 15 ? COL.c3 : COL.ink }); });
      const ref = mod(15 + 3 * (k - 5), 9);
      label(ctx, dir > 0 ? `mọi tổng ≡ 15 + 3·(${k} − 5) ≡ ${ref} (mod 9)` : "bay nghịch: L ↦ k − (L − 5), một phép phản xạ", lx, ly + 24 + 8 * (nar ? 22 : 24) + 4, { size: 12, weight: 700, color: COL.c4 });
      setHTML($("w8-stat"), `${Y}: sao ${k} (${NAME[k]}) nhập trung cung`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) { if (fly < 9) fly += dt * 2.6; draw(); } });
  })();
});
