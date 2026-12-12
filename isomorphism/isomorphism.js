/* ==========================================================
   Đẳng cấu — các widget tương tác
   1. ba thế giới ℤ₆ / quay lục giác / căn bậc 6 của 1
   2. tìm đẳng cấu bằng bảng Cayley (ℤ₄ với quay hình vuông / nhóm Klein)
   3. đi bộ trên hình xuyến ℤₘ × ℤₙ (định lý phần dư Trung Hoa)
   4. thước loga
   5. đa thức bậc ≤ 2 ↔ vectơ trong ℝ³
   6. đẳng cấu đồ thị: kéo đỉnh, biến hình, bảng bất biến
   7. logarit rời rạc mod 53
   Quy ước màu: G xanh dương · H cam · φ tím; phần tử thứ k có màu riêng
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\cG": "\\htmlClass{sym sym-g}{G}",
    "\\cH": "\\htmlClass{sym sym-h}{H}",
    "\\cphi": "\\htmlClass{sym sym-phi}{\\varphi}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange, arrow } = FX;
  const $ = id => document.getElementById(id);
  const mod = (a, n) => ((a % n) + n) % n;
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const fmt = (v, d = 2) => v.toFixed(d).replace(".", ",");
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUB = "₀₁₂₃₄₅₆₇₈₉";
  const sup = n => String(n).split("").map(c => SUP[c]).join("");
  const sub = n => String(n).split("").map(c => SUB[c]).join("");
  // màu riêng cho phần tử k trong n phần tử; theo theme
  const hue = (k, n, a = 1) => { const L = FX.DARK ? 64 : FX.theme === "academia" ? 40 : 47, S = FX.DARK ? 72 : 58;
    return `hsla(${(18 + 360 * k / n) % 360}, ${S}%, ${L}%, ${a})`; };
  const dot = (ctx, x, y, r, fill, line, lw = 1.5) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); } };
  const ring = (ctx, x, y, r, col, dash) => { ctx.setLineDash(dash ? [3, 3] : []); dot(ctx, x, y, r, null, col, 2); ctx.setLineDash([]); };
  const approach = (cur, goal, dt, k = 7) => cur + (goal - cur) * (1 - Math.exp(-k * dt));
  // kéo thả bằng pointer events, toạ độ theo CSS px của canvas
  function drag(cv, { down, move, up }) {
    let on = false; MML.grabTouch(cv);
    const xy = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = xy(e); if (down(x, y) !== false) { on = true; cv.setPointerCapture(e.pointerId); e.preventDefault(); } });
    cv.addEventListener("pointermove", e => { if (on) { const [x, y] = xy(e); move(x, y); } });
    const end = () => { if (on) { on = false; up && up(); } };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  }

  /* ======================================================
     1. Ba thế giới
     ====================================================== */
  (() => {
    const cv = $("three-cv"); if (!cv) return;
    const fit = () => { cv.style.height = (cv.getBoundingClientRect().width < 520 ? 620 : 280) + "px"; }; fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    let a = 4, b = 3, mode = "sum", runN = 1, runT = 0, pos = 1, goal = 1;
    const target = () => mode === "sum" ? (a + b) % 6 : (runN * a) % 6;
    const setGoal = () => { const cur = Math.round(goal); goal = cur + mod(target() - mod(cur, 6), 6); };
    const ord = x => 6 / gcd(x, 6);

    const picks = {};
    document.querySelectorAll("#w-three .pick").forEach(sp => {
      const key = sp.dataset.pick; picks[key] = [];
      for (let k = 0; k < 6; k++) { const bt = document.createElement("button"); bt.textContent = k; bt.type = "button";
        bt.addEventListener("click", () => { if (key === "a") a = k; else b = k; mode = "sum"; setGoal(); paintPicks(); });
        sp.appendChild(bt); picks[key].push(bt); }
    });
    function paintPicks() {
      for (const key of ["a", "b"]) picks[key].forEach((bt, k) => { bt.style.setProperty("--el", hue(k, 6)); bt.classList.toggle("on", (key === "a" ? a : b) === k); });
    }
    paintPicks(); addEventListener("themechange", paintPicks);
    $("w1-run").addEventListener("click", () => { mode = "run"; runN = 1; runT = 0; setGoal(); });

    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const narrow = w < 520, rowH = h / 3, cur = mod(Math.round(pos), 6);
      const R = narrow ? Math.min(rowH / 2 - 30, w * 0.21) : Math.max(40, Math.min(w / 6 - 40, 88));
      const r = target(), seq = mode === "run" ? Array.from({ length: runN }, (_, i) => ((i + 1) * a) % 6) : null;
      const titles = ["ℤ₆: cộng mod 6", "quay lục giác", "căn bậc 6 của 1, phép nhân"];
      const caps = mode === "sum"
        ? [`${a} + ${b} ≡ ${r}  (mod 6)`, `${60 * a}° rồi ${60 * b}° = ${60 * r}°`, `ω${sup(a)} · ω${sup(b)} = ω${sup(r)}`]
        : [`${runN}·${a} ≡ ${r}`, `quay ${60 * a}° × ${runN} = ${60 * r}°`, `(ω${sup(a)})${sup(runN)} = ω${sup(r)}`];
      for (let i = 0; i < 3; i++) {
        const cx = narrow ? w * 0.34 : w * (i + 0.5) / 3, cy = narrow ? rowH * (i + 0.5) : 34 + R + 22, tx = narrow ? w * 0.78 : cx;
        label(ctx, titles[i].replace(", phép nhân", ""), tx, narrow ? cy - 6 : 18, { align: "center", size: narrow ? 12 : 13, weight: 600, color: COL.ink });
        label(ctx, caps[i], tx, narrow ? cy + 16 : h - 12, { align: "center", size: narrow ? 12 : 14, weight: 700, color: hue(r, 6) });
        if (i < 2) label(ctx, "≅", narrow ? tx : w * (i + 1) / 3, narrow ? rowH * (i + 1) + 8 : cy + 8, { align: "center", size: 26, color: COL.c4 });
        if (i === 0) { // đồng hồ: 0 ở đỉnh, chiều kim đồng hồ
          dot(ctx, cx, cy, R, rgba(COL.faint, 0.35), COL.line);
          const ang = k => -PI / 2 + k * TAU / 6;
          for (let k = 0; k < 6; k++) { const x = cx + R * Math.cos(ang(k)), y = cy + R * Math.sin(ang(k));
            dot(ctx, x, y, 11, hue(k, 6)); label(ctx, k, x, y + 0.5, { align: "center", base: "middle", size: 13, weight: 700, color: "#fff" });
            if (k === a) ring(ctx, x, y, 16, hue(k, 6)); if (k === b && mode === "sum") ring(ctx, x, y, 20, hue(k, 6), true); }
          const t = ang(pos); ctx.strokeStyle = COL.ink; ctx.lineWidth = 3; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 0.66 * R * Math.cos(t), cy + 0.66 * R * Math.sin(t)); ctx.stroke(); ctx.lineCap = "butt";
          dot(ctx, cx, cy, 4, COL.ink);
        } else if (i === 1) { // lục giác quay ngược chiều kim đồng hồ
          const Rh = R * 0.8, rot = pos * TAU / 6, vx = j => cx + Rh * Math.cos(-PI / 2 - rot + j * TAU / 6), vy = j => cy + Rh * Math.sin(-PI / 2 - rot + j * TAU / 6);
          for (let k = 0; k < 6; k++) { const t = -PI / 2 - k * TAU / 6, x = cx + (R + 4) * Math.cos(t), y = cy + (R + 4) * Math.sin(t);
            dot(ctx, x, y, 5, hue(k, 6, 0.9));
            if (k === a) ring(ctx, x, y, 10, hue(k, 6)); if (k === b && mode === "sum") ring(ctx, x, y, 14, hue(k, 6), true); }
          ctx.beginPath(); for (let j = 0; j <= 6; j++) j ? ctx.lineTo(vx(j), vy(j)) : ctx.moveTo(vx(j), vy(j));
          ctx.fillStyle = hue(cur, 6, 0.16); ctx.fill(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; ctx.stroke();
          arrow(ctx, cx, cy, vx(0) - cx, vy(0) - cy, hue(cur, 6), 2.4, 8);
          dot(ctx, vx(0), vy(0), 6, hue(cur, 6));
        } else { // mặt phẳng phức
          ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - R - 14, cy); ctx.lineTo(cx + R + 14, cy); ctx.moveTo(cx, cy - R - 14); ctx.lineTo(cx, cy + R + 14); ctx.stroke();
          dot(ctx, cx, cy, R, null, COL.line, 1.2);
          const names = ["1", "ω", "ω²", "ω³", "ω⁴", "ω⁵"];
          for (let k = 0; k < 6; k++) { const t = -k * TAU / 6, x = cx + R * Math.cos(t), y = cy + R * Math.sin(t);
            dot(ctx, x, y, 6, hue(k, 6));
            if (k === a) ring(ctx, x, y, 11, hue(k, 6)); if (k === b && mode === "sum") ring(ctx, x, y, 15, hue(k, 6), true);
            label(ctx, names[k], cx + (R + 24) * Math.cos(t), cy + (R + 22) * Math.sin(t) + 4, { align: "center", size: 12, color: hue(k, 6), weight: 700 }); }
          const t = -pos * TAU / 6; arrow(ctx, cx, cy, R * Math.cos(t), R * Math.sin(t), hue(cur, 6), 2.4, 8);
        }
      }
      setHTML($("w1-stat"), seq ? `a, 2a, 3a, … = ${seq.join(", ")}${runN >= ord(a) ? " ↺" : ""}` : "φ(k) = quay 60k° = ωᵏ");
    }
    register(cv, {
      resize: () => { fit(); C.resize(); draw(); },
      step(dt) {
        if (mode === "run" && Math.abs(goal - pos) < 0.05) { runT += dt; if (runT > 0.6 && runN < ord(a)) { runN++; runT = 0; setGoal(); } }
        pos = Math.abs(goal - pos) < 0.002 ? goal : pos + Math.sign(goal - pos) * Math.min(Math.abs(goal - pos), dt * Math.max(2.5, Math.abs(goal - pos) * 4));
        draw();
      },
    });
  })();

  /* ======================================================
     2. Bảng Cayley
     ====================================================== */
  (() => {
    const cv = $("cayley-cv"); if (!cv) return;
    const fit = () => { cv.style.height = (cv.getBoundingClientRect().width < 520 ? 590 : 300) + "px"; }; fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    const GR = {
      rot: { names: ["0°", "90°", "180°", "270°"], op: (x, y) => (x + y) % 4, legend: "H = bốn phép quay hình vuông quanh tâm, phép toán là quay liên tiếp." },
      klein: { names: ["e", "h", "v", "r"], op: (x, y) => x ^ y, legend: "H = đối xứng của hình chữ nhật: e giữ nguyên, h lật ngang, v lật dọc, r quay 180°. Mỗi phép làm hai lần đều về e." },
    };
    let g = "rot", perm = [0, 2, 1, 3], sel = -1, note = "";
    const matches = p => { let m = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (p.indexOf(GR[g].op(p[i], p[j])) === (i + j) % 4) m++; return m; };
    let geo = {};
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const narrow = w < 520;
      const s = narrow ? Math.min(46, (w - 30) / 5) : Math.max(26, Math.min(48, (w - 90) / 10, (h - 50) / 5));
      const gap = narrow ? 56 : Math.max(40, w - 10 * s - 40), x0 = narrow ? (w - 5 * s) / 2 : (w - 10 * s - gap) / 2, x1 = narrow ? x0 : x0 + 5 * s + gap;
      const yL = 34, yR = narrow ? yL + 5 * s + gap : yL;
      geo = { s, x1, y0: yR };
      label(ctx, "G = ℤ₄ (cộng mod 4)", x0 + 2.5 * s, yL - 14, { align: "center", size: 13, weight: 700, color: COL.c1 });
      label(ctx, "H, đổi tên qua φ", x1 + 2.5 * s, yR - 14, { align: "center", size: 13, weight: 700, color: COL.c2 });
      const cell = (x, y, fill, txt, tc = "#fff", bold = true) => { ctx.fillStyle = fill; ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
        label(ctx, txt, x + s / 2, y + s / 2 + 1, { align: "center", base: "middle", size: s > 36 ? 14 : 12, weight: bold ? 700 : 500, color: tc }); };
      // bảng trái
      cell(x0, yL, rgba(COL.faint, 0.6), "+", COL.muted);
      for (let i = 0; i < 4; i++) { cell(x0 + (i + 1) * s, yL, rgba(COL.faint, 0.6), i, hue(i, 4)); cell(x0, yL + (i + 1) * s, rgba(COL.faint, 0.6), i, hue(i, 4)); }
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) cell(x0 + (j + 1) * s, yL + (i + 1) * s, hue((i + j) % 4, 4, 0.85), (i + j) % 4);
      // bảng phải
      const G = GR[g], m = matches(perm);
      cell(x1, yR, rgba(COL.faint, 0.6), "∘", COL.muted);
      for (let i = 0; i < 4; i++) {
        const hl = sel === i ? rgba(COL.c4, 0.25) : rgba(COL.faint, 0.6);
        cell(x1 + (i + 1) * s, yR, hl, G.names[perm[i]], hue(i, 4)); cell(x1, yR + (i + 1) * s, hl, G.names[perm[i]], hue(i, 4));
      }
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const prod = G.op(perm[i], perm[j]), pre = perm.indexOf(prod), x = x1 + (j + 1) * s, y = yR + (i + 1) * s;
        cell(x, y, hue(pre, 4, 0.85), G.names[prod]);
        if (pre === (i + j) % 4) label(ctx, "✓", x + s - 5, y + 12, { align: "right", size: 10, weight: 700, color: "#fff" });
        else { ctx.strokeStyle = COL.red; ctx.lineWidth = 2.5; ctx.strokeRect(x + 2.5, y + 2.5, s - 5, s - 5); }
      }
      // mũi tên φ
      if (narrow) { const mx = x0 + 2.5 * s, my = yL + 5 * s + 6; arrow(ctx, mx - 40, my, 0, gap - 26, COL.c4, 2, 7);
        label(ctx, "φ", mx - 52, my + 22, { align: "center", size: 15, weight: 700, color: COL.c4, italic: true }); }
      else { const mx = x0 + 5 * s + gap / 2, my = yL + 2.5 * s;
        arrow(ctx, mx - gap / 2 + 10, my, gap - 20, 0, COL.c4, 2, 7);
        label(ctx, "φ", mx, my - 8, { align: "center", size: 15, weight: 700, color: COL.c4, italic: true }); }
      setHTML($("w2-stat"), m === 16 ? "16/16 ô khớp ✓ đẳng cấu" : `${m}/16 ô khớp`);
      const map = [0, 1, 2, 3].map(i => `<b style="color:${hue(i, 4)}">${i}</b> ↦ ${G.names[perm[i]]}`).join(", ");
      setHTML($("w2-read"), `φ: ${map}.<br><span class="muted small">${G.legend}</span>${note ? "<br>" + note : ""}`);
    }
    btnGroup("#w-cayley [data-grp]", "grp", v => { g = v; perm = [0, 2, 1, 3]; sel = -1; note = ""; draw(); });
    $("w2-all").addEventListener("click", () => {
      const all = []; const rec = (p, rest) => { if (!rest.length) return all.push(p); rest.forEach((x, i) => rec([...p, x], rest.filter((_, j) => j !== i))); }; rec([], [0, 1, 2, 3]);
      const sc = all.map(p => [matches(p), p]), isos = sc.filter(x => x[0] === 16), best = Math.max(...sc.map(x => x[0]));
      if (isos.length) { perm = isos[isos.length - 1][1]; note = `<b>Có ${isos.length} đẳng cấu</b> trong 24 song ánh (đang hiện một cái). Cả hai đều gửi 0 ↦ 0° và 2 ↦ 180°, chỉ khác ở chỗ 1 ↦ 90° hay 270°.`; }
      else { perm = sc.find(x => x[0] === best)[1]; note = `<b>Không có đẳng cấu nào</b>: cả 24 song ánh, tốt nhất chỉ khớp ${best}/16 ô. Lý do: trong ℤ₄ có 1 + 1 = 2 ≠ 0, còn trong H mọi phần tử đều có x ∘ x = e.`; }
      sel = -1; draw();
    });
    cv.addEventListener("click", e => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, { s, x1, y0 } = geo;
      let k = -1;
      if (y >= y0 && y < y0 + s && x >= x1 + s && x < x1 + 5 * s) k = Math.floor((x - x1) / s) - 1;
      if (x >= x1 && x < x1 + s && y >= y0 + s && y < y0 + 5 * s) k = Math.floor((y - y0) / s) - 1;
      if (k < 0) return;
      if (sel < 0) sel = k; else { if (sel !== k) [perm[sel], perm[k]] = [perm[k], perm[sel]]; sel = -1; note = ""; }
      draw();
    });
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step() {}, });
    addEventListener("themechange", draw); requestAnimationFrame(draw);
  })();

  /* ======================================================
     3. Hình xuyến ℤₘ × ℤₙ
     ====================================================== */
  (() => {
    const cv = $("torus-cv"); if (!cv) return;
    const C = makeCanvas(cv), ctx = C.ctx;
    let m = 4, n = 5, t = 0, hold = 0;
    bindRange("w3-m", null, v => { m = v; t = 0; hold = 0; });
    bindRange("w3-n", null, v => { n = v; t = 0; hold = 0; });
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const N = m * n, L = N / gcd(m, n), s = Math.min((w - 70) / m, (h - 56) / n, 46), gx = (w - m * s) / 2 + 10, gy = 14;
      const shown = Math.min(L, Math.floor(t)), cx = a => gx + (a + 0.5) * s, cy = b => gy + (b + 0.5) * s;
      const vis = new Map(); for (let k = 0; k <= Math.min(shown, L - 1); k++) vis.set(`${k % m},${k % n}`, k);
      for (let a = 0; a < m; a++) for (let b = 0; b < n; b++) {
        const k = vis.get(`${a},${b}`), x = gx + a * s, y = gy + b * s;
        ctx.fillStyle = k === undefined ? rgba(COL.faint, 0.45) : hue(k, N, 0.82); ctx.fillRect(x + 1.5, y + 1.5, s - 3, s - 3);
        if (k !== undefined && s >= 20) label(ctx, k, x + s / 2, y + s / 2 + 1, { align: "center", base: "middle", size: s > 34 ? 13 : 11, weight: 700, color: "#fff" });
      }
      ctx.strokeStyle = rgba(COL.ink, 0.55); ctx.lineWidth = 1.6;
      for (let k = 0; k < Math.min(shown, L - 1); k++) { const a = k % m, b = k % n, a2 = (k + 1) % m, b2 = (k + 1) % n;
        if (a2 === a + 1 && b2 === b + 1) { ctx.beginPath(); ctx.moveTo(cx(a) + s * 0.18, cy(b) + s * 0.18); ctx.lineTo(cx(a2) - s * 0.18, cy(b2) - s * 0.18); ctx.stroke(); } }
      const hk = Math.min(shown, L - 1); ring(ctx, cx(hk % m), cy(hk % n), s * 0.42, COL.ink);
      label(ctx, `a mod ${m} →`, gx + m * s / 2, gy + n * s + 18, { align: "center", size: 12 });
      ctx.save(); ctx.translate(gx - 12, gy + n * s / 2); ctx.rotate(-PI / 2); label(ctx, `b mod ${n} →`, 0, 0, { align: "center", size: 12 }); ctx.restore();
      const d = gcd(m, n);
      setHTML($("w3-stat"), d === 1 ? `gcd(${m}, ${n}) = 1 → phủ hết ${N} ô: ℤ${sub(m)} × ℤ${sub(n)} ≅ ℤ${sub(N)}`
        : `gcd(${m}, ${n}) = ${d} → về chỗ cũ sau ${L} bước, chỉ phủ ${L}/${N} ô`);
    }
    register(cv, {
      resize: () => { C.resize(); draw(); },
      step(dt) { const L = m * n / gcd(m, n); if (t < L) t += dt * Math.max(3, L / 5); else { hold += dt; if (hold > 2.5) { t = 0; hold = 0; } } draw(); },
    });
  })();

  /* ======================================================
     4. Thước loga
     ====================================================== */
  (() => {
    const cv = $("slide-cv"); if (!cv) return;
    const C = makeCanvas(cv), ctx = C.ctx, ra = $("w4-a");
    let a = 2, b = 3.5, grab = null;
    const lg = Math.log10;
    const getA = bindRange("w4-a", v => fmt(v), v => { a = v; draw(); });
    bindRange("w4-b", v => fmt(v), v => { b = v; draw(); });
    function geom() { const { w } = C, Lx = 28, W1 = (w - 2 * Lx) / 2; return { Lx, W1, yT: 56, yM: 100, yB: 144 }; }
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const { Lx, W1, yT, yM, yB } = geom(), X = v => Lx + W1 * lg(v), Xb = v => Lx + W1 * (lg(a) + lg(v)), ab = a * b;
      // thân thước
      ctx.fillStyle = rgba(COL.faint, 0.55); ctx.fillRect(Lx - 10, yT, 2 * W1 + 20, yM - yT);
      ctx.fillStyle = rgba(COL.c1, 0.1); ctx.fillRect(Xb(1) - 10, yM, W1 + 20, yB - yM);
      ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.strokeRect(Lx - 10, yT, 2 * W1 + 20, yM - yT); ctx.strokeRect(Xb(1) - 10, yM, W1 + 20, yB - yM);
      const tick = (x, y, len, up) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + (up ? -len : len)); ctx.stroke(); };
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 1;
      for (const dcd of [1, 10]) for (let i = 1; i <= 10; i++) {
        const v = dcd * i; if (dcd === 10 && i === 1) continue; const lab = w < 520 ? [1, 2, 3, 5, 10].includes(i) : !(dcd === 10 && (i === 7 || i === 9));
        tick(X(v), yM, 14, true); if (lab) label(ctx, v, X(v), yM - 18, { align: "center", size: 11, color: COL.ink });
        for (const f of (i === 1 ? [1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9] : i < 10 ? [i + 0.5] : [])) tick(X(dcd * f), yM, f === 1.5 || i > 1 ? 8 : 5, true);
      }
      for (let i = 1; i <= 10; i++) { tick(Xb(i), yM, 14, false); if (w >= 520 || [1, 2, 3, 5, 10].includes(i)) label(ctx, i, Xb(i), yM + 27, { align: "center", size: 11, color: COL.c1 });
        for (const f of (i === 1 ? [1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9] : i < 10 ? [i + 0.5] : [])) tick(Xb(f), yM, f === 1.5 || i > 1 ? 8 : 5, false); }
      // vạch a, b, ab
      const vline = (x, y0, y1, col) => { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); };
      vline(X(a), yT - 4, yB + 4, COL.c2); vline(Xb(b), yT - 4, yB + 4, COL.c4);
      dot(ctx, X(a), yT - 4, 5, COL.c2); dot(ctx, Xb(b), yB + 4, 5, COL.c1); dot(ctx, X(ab), yT - 4, 5, COL.c4);
      // độ dài log
      const brace = (x0, x1, y, col, txt, below) => { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y + (below ? -5 : 5)); ctx.lineTo(x0, y); ctx.lineTo(x1, y); ctx.lineTo(x1, y + (below ? -5 : 5)); ctx.stroke();
        label(ctx, txt, (x0 + x1) / 2, y + (below ? 15 : -6), { align: "center", size: 12, weight: 700, color: col }); };
      brace(X(1), X(a), yT - 16, COL.c2, "log a");
      brace(X(a), X(ab), yT - 16, COL.c1, "log b");
      brace(X(1), X(ab), yB + 22, COL.c4, `log(ab) = log ${fmt(ab)}`, true);
      if (w >= 520) label(ctx, "thước trên: vạch tại log x", w - 28, yT + 14, { align: "right", size: 11 });
      setHTML($("w4-stat"), `${fmt(a)} × ${fmt(b)} = <b>${fmt(ab)}</b>  ·  ${fmt(lg(a), 3)} + ${fmt(lg(b), 3)} = ${fmt(lg(ab), 3)}`);
    }
    drag(cv, {
      down: (x, y) => { const { Lx, W1, yT, yB } = geom(); if (y < yT - 20 || y > yB + 10) return false; grab = x - (Lx + W1 * lg(a)); },
      move: x => { const { Lx, W1 } = geom(); const v = Math.min(10, Math.max(1, 10 ** ((x - grab - Lx) / W1))); ra.value = v; ra.dispatchEvent(new Event("input")); },
    });
    register(cv, { resize: () => { C.resize(); draw(); }, step() {} });
    addEventListener("themechange", draw); requestAnimationFrame(draw); void getA;
  })();

  /* ======================================================
     5. Đa thức ↔ vectơ
     ====================================================== */
  (() => {
    const cv = $("poly-cv"); if (!cv) return;
    const C = makeCanvas(cv), ctx = C.ctx;
    let p = [0.5, 1, 0.8], showSum = true, yaw = 0.6, pitch = 0.42, grab = null;
    const q = [1, -1, 0.5];
    const ev = (c, x) => c[0] + c[1] * x + c[2] * x * x;
    const term = c => { const s = (v, t) => (v < 0 ? " − " : " + ") + fmt(Math.abs(v)) + t; return fmt(c[0]) + s(c[1], "x") + s(c[2], "x²"); };
    ["a", "b", "c"].forEach((k, i) => bindRange("w5-" + k, v => fmt(v), v => { p[i] = v; draw(); }));
    const ck = $("w5-sum"); ck.addEventListener("change", () => { showSum = ck.checked; draw(); }); showSum = ck.checked;
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const half = w / 2, s = [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
      // --- đồ thị ---
      const L = 30, R = half - 14, T = 16, B = h - 22, xr = 1.6, yr = 5;
      const X = x => L + (x + xr) / (2 * xr) * (R - L), Y = y => T + (yr - y) / (2 * yr) * (B - T);
      ctx.strokeStyle = COL.grid; ctx.lineWidth = 1;
      for (let y = -4; y <= 4; y += 2) { ctx.beginPath(); ctx.moveTo(L, Y(y)); ctx.lineTo(R, Y(y)); ctx.stroke(); label(ctx, y, L - 6, Y(y) + 4, { align: "right", size: 10 }); }
      for (let x = -1; x <= 1; x++) { ctx.beginPath(); ctx.moveTo(X(x), T); ctx.lineTo(X(x), B); ctx.stroke(); label(ctx, x, X(x), B + 14, { align: "center", size: 10 }); }
      ctx.strokeStyle = COL.axis; ctx.beginPath(); ctx.moveTo(L, Y(0)); ctx.lineTo(R, Y(0)); ctx.moveTo(X(0), T); ctx.lineTo(X(0), B); ctx.stroke();
      const curve = (c, col, lw) => { ctx.save(); ctx.beginPath(); ctx.rect(L, T, R - L, B - T); ctx.clip(); ctx.beginPath();
        for (let i = 0; i <= 160; i++) { const x = -xr + 2 * xr * i / 160, px = X(x), py = Y(ev(c, x)); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); ctx.restore(); };
      curve(q, COL.c2, 2); curve(p, COL.c1, 2.4); if (showSum) curve(s, COL.c4, 2.8);
      label(ctx, "p(x)", L + 6, T + 12, { size: 12, weight: 700, color: COL.c1 });
      label(ctx, "q(x)", L + 46, T + 12, { size: 12, weight: 700, color: COL.c2 });
      if (showSum) label(ctx, "p + q", L + 86, T + 12, { size: 12, weight: 700, color: COL.c4 });
      // --- ℝ³ ---
      const cx = half + half / 2, cy = h / 2 + 10, S = Math.min(half, h) / 5.4, cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const P = ([x, y, z]) => { const x1 = x * cyw - y * syw, y1 = x * syw + y * cyw; return [cx + S * x1, cy - S * (z * cp + y1 * sp)]; };
      const seg = (u, v, col, lw, dash) => { const [x0, y0] = P(u), [x1, y1] = P(v); ctx.setLineDash(dash ? [4, 4] : []); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]); };
      const vec = (v, col, lw) => { const [x0, y0] = P([0, 0, 0]), [x1, y1] = P(v); arrow(ctx, x0, y0, x1 - x0, y1 - y0, col, lw, 9); };
      [[[2.4, 0, 0], "1"], [[0, 2.4, 0], "x"], [[0, 0, 2.4], "x²"]].forEach(([e, nm]) => { seg(e.map(v => -v), e, COL.axis, 1);
        const [x, y] = P(e.map(v => v * 1.1)); label(ctx, nm, x, y + 4, { align: "center", size: 12, weight: 700, color: COL.muted }); });
      for (let i = -2; i <= 2; i++) { seg([i, -2, 0], [i, 2, 0], rgba(COL.grid, 0.9), 1); seg([-2, i, 0], [2, i, 0], rgba(COL.grid, 0.9), 1); }
      seg(p, [p[0], p[1], 0], rgba(COL.c1, 0.5), 1, true);
      if (showSum) { seg(p, s, rgba(COL.c2, 0.7), 1.4, true); seg(q, s, rgba(COL.c1, 0.7), 1.4, true); vec(s, COL.c4, 2.8); }
      vec(q, COL.c2, 2.2); vec(p, COL.c1, 2.6);
      label(ctx, "kéo để xoay", w - 10, h - 8, { align: "right", size: 11 });
      setHTML($("w5-stat"), `p = ${term(p)} ↦ (${fmt(p[0])}; ${fmt(p[1])}; ${fmt(p[2])})`);
    }
    drag(cv, { down: x => { if (x < C.w / 2) return false; grab = [x, 0]; }, move: (x, y) => {
      if (grab[1] === 0) grab = [x, y]; yaw += (x - grab[0]) * 0.01; pitch = Math.max(-0.2, Math.min(1.3, pitch + (y - grab[1]) * 0.01)); grab = [x, y]; draw(); } });
    register(cv, { resize: () => { C.resize(); draw(); }, step() {} });
    addEventListener("themechange", draw); requestAnimationFrame(draw);
  })();

  /* ======================================================
     6. Đẳng cấu đồ thị
     ====================================================== */
  (() => {
    const cv = $("graph-cv"); if (!cv) return;
    const fit = () => { cv.style.height = (cv.getBoundingClientRect().width < 520 ? 640 : 330) + "px"; }; fit();
    const C = makeCanvas(cv), ctx = C.ctx;
    const circle = (n, r = 1, off = -PI / 2) => Array.from({ length: n }, (_, i) => [r * Math.cos(off + i * TAU / n), r * Math.sin(off + i * TAU / n)]);
    const PAIRS = []; for (let i = 1; i <= 5; i++) for (let j = i + 1; j <= 5; j++) PAIRS.push([i, j]);
    const SIG = [3, 6, 0, 5, 1, 7, 4, 2];
    const PAIRSETS = {
      petersen: {
        n: 10,
        G: [...Array(5).keys()].flatMap(i => [[i, (i + 1) % 5], [i, i + 5], [5 + i, 5 + (i + 2) % 5]]),
        posG: [...circle(5, 1), ...circle(5, 0.45)],
        H: PAIRS.flatMap((u, i) => PAIRS.map((v, j) => j > i && !u.some(x => v.includes(x)) ? [i, j] : null).filter(Boolean)),
        posH: circle(10, 1), namesH: PAIRS.map(p => p.join("")),
        titles: ["ngũ giác + ngôi sao", "cặp số rời nhau trong {1,…,5}"],
      },
      cube: {
        n: 8,
        G: [...Array(8).keys()].flatMap(v => [1, 2, 4].filter(b => (v & b) === 0).map(b => [v, v | b])),
        posG: [...Array(8).keys()].map(v => { const k = v & 4 ? 0.45 : 1; return [(v & 1 ? 1 : -1) * k * 0.85, (v & 2 ? 1 : -1) * k * 0.85]; }),
        H: [...Array(8).keys()].flatMap(v => [1, 2, 4].filter(b => (v & b) === 0).map(b => [SIG[v], SIG[v | b]])),
        posH: circle(8, 1), namesH: "ABCDEFGH".split(""),
        titles: ["hình lập phương nhìn từ trên", "8 đỉnh xếp trên một vòng"],
      },
      hex: {
        n: 6,
        G: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]],
        posG: circle(6, 1),
        H: [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3]],
        posH: [...circle(3, 0.5).map(([x, y]) => [x - 0.62, y + 0.1]), ...circle(3, 0.5).map(([x, y]) => [x + 0.62, y + 0.1])],
        namesH: "ABCDEF".split(""),
        titles: ["hình lục giác", "hai tam giác"],
      },
    };
    const adjM = (n, E) => { const A = Array.from({ length: n }, () => new Array(n).fill(false)); E.forEach(([u, v]) => { A[u][v] = A[v][u] = true; }); return A; };
    function findIso(n, A, B) { // quay lui: gán lần lượt đỉnh 0, 1, … của G
      const map = new Array(n).fill(-1), used = new Array(n).fill(false), dA = A.map(r => r.filter(Boolean).length), dB = B.map(r => r.filter(Boolean).length);
      const go = v => { if (v === n) return true;
        for (let x = 0; x < n; x++) { if (used[x] || dA[v] !== dB[x]) continue; let ok = true;
          for (let u = 0; u < v && ok; u++) if (A[v][u] !== B[x][map[u]]) ok = false;
          if (!ok) continue; map[v] = x; used[x] = true; if (go(v + 1)) return true; used[x] = false; }
        map[v] = -1; return false; };
      return go(0) ? map : null;
    }
    function invariants(n, A) {
      const deg = A.map(r => r.filter(Boolean).length), E = deg.reduce((s, d) => s + d, 0) / 2;
      let tri = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (A[i][j]) for (let k = j + 1; k < n; k++) if (A[i][k] && A[j][k]) tri++;
      const seen = new Array(n).fill(false), st = [0]; seen[0] = true; while (st.length) { const u = st.pop(); for (let v = 0; v < n; v++) if (A[u][v] && !seen[v]) { seen[v] = true; st.push(v); } }
      let girth = Infinity; // BFS từ mỗi đỉnh
      for (let s = 0; s < n; s++) { const d = new Array(n).fill(-1), par = new Array(n).fill(-1), Q = [s]; d[s] = 0;
        while (Q.length) { const u = Q.shift(); for (let v = 0; v < n; v++) if (A[u][v]) { if (d[v] < 0) { d[v] = d[u] + 1; par[v] = u; Q.push(v); } else if (par[u] !== v) girth = Math.min(girth, d[u] + d[v] + 1); } } }
      const ds = [...deg].sort((x, y) => y - x), cnt = {}; ds.forEach(d => cnt[d] = (cnt[d] || 0) + 1);
      return [["số đỉnh", n], ["số cạnh", E], ["bậc các đỉnh", Object.keys(cnt).sort((x, y) => y - x).map(d => `${cnt[d]} đỉnh bậc ${d}`).join(", ")],
        ["số tam giác", tri], ["chu trình ngắn nhất", girth === Infinity ? "không có" : girth], ["liên thông", seen.every(Boolean) ? "có" : "không"]];
    }
    let cur, phi, inv, iso, rp, rt, dragV = -1;
    function load(key) {
      const S = PAIRSETS[key], A = adjM(S.n, S.G), B = adjM(S.n, S.H), f = findIso(S.n, A, B);
      iso = !!f; phi = f || [...Array(S.n).keys()]; inv = new Array(S.n); phi.forEach((x, v) => inv[x] = v);
      cur = { ...S, A, B }; rp = S.posH.map(p => [...p]); rt = null; readout();
    }
    function readout() {
      const a = invariants(cur.n, cur.A), b = invariants(cur.n, cur.B);
      const rows = a.map(([k, va], i) => { const vb = b[i][1], same = String(va) === String(vb);
        return `<tr><td>${k}</td><td>${va}</td><td class="${same ? "ok" : "bad"}">${vb}</td></tr>`; }).join("");
      const msg = iso ? "Mọi bất biến trùng nhau, và φ (màu đỉnh) là một đẳng cấu thật sự: mọi cạnh bên này ứng với một cạnh bên kia."
        : "Hai đồ thị có cùng số đỉnh, số cạnh và bậc, nhưng khác ở các dòng tô đỏ, nên <b>không có</b> song ánh nào giữ cạnh. Cạnh đứt nét đỏ là cạnh không có ảnh qua φ đang thử.";
      setHTML($("w6-read"), `<table class="inv"><tr><th>bất biến</th><th>G (trái)</th><th>H (phải)</th></tr>${rows}</table><p class="small" style="margin:8px 0 0">${msg}</p>`);
    }
    let geo = {};
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 520, S = nar ? Math.min(w / 2 - 34, h / 4 - 40) : Math.min(w / 4 - 26, h / 2 - 34);
      const lc = nar ? [w / 2, h / 4 + 12] : [w / 4, h / 2 + 10], rc = nar ? [w / 2, 3 * h / 4 + 12] : [3 * w / 4, h / 2 + 10];
      geo = { S, rc };
      const L = v => [lc[0] + S * cur.posG[v][0], lc[1] + S * cur.posG[v][1]], R = x => [rc[0] + S * rp[x][0], rc[1] + S * rp[x][1]];
      label(ctx, "G: " + cur.titles[0], lc[0], nar ? lc[1] - S - 22 : 18, { align: "center", size: 13, weight: 700, color: COL.c1 });
      label(ctx, "H: " + cur.titles[1], rc[0], nar ? rc[1] - S - 22 : 18, { align: "center", size: 13, weight: 700, color: COL.c2 });
      ctx.strokeStyle = COL.faint; ctx.lineWidth = 1; ctx.beginPath(); if (nar) { ctx.moveTo(10, h / 2); ctx.lineTo(w - 10, h / 2); } else { ctx.moveTo(w / 2, 30); ctx.lineTo(w / 2, h - 10); } ctx.stroke();
      let ok = 0;
      const edge = (p, q, good) => { ctx.setLineDash(good ? [] : [5, 4]); ctx.strokeStyle = good ? COL.ink : COL.red; ctx.lineWidth = good ? 2.2 : 1.6;
        ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.stroke(); ctx.setLineDash([]); };
      cur.G.forEach(([u, v]) => edge(L(u), L(v), cur.B[phi[u]][phi[v]]));
      cur.H.forEach(([x, y]) => { const g = cur.A[inv[x]][inv[y]]; if (g) ok++; edge(R(x), R(y), g); });
      const rr = cur.n > 8 ? 10 : 12;
      for (let v = 0; v < cur.n; v++) { const [x, y] = L(v); dot(ctx, x, y, rr, hue(v, cur.n), COL.ink, 1); }
      for (let x = 0; x < cur.n; x++) { const [px, py] = R(x); dot(ctx, px, py, rr, hue(inv[x], cur.n), x === dragV ? COL.c4 : COL.ink, x === dragV ? 3 : 1);
        label(ctx, cur.namesH[x], px, py + 1, { align: "center", base: "middle", size: cur.n > 8 ? 9.5 : 11, weight: 700, color: "#fff" }); }
      setHTML($("w6-stat"), `${ok}/${cur.H.length} cạnh của H có cạnh tương ứng trong G`);
    }
    function animTo(target) { rt = { from: rp.map(p => [...p]), to: target, t: 0 }; }
    btnGroup("#w-graph [data-gp]", "gp", k => { load(k); draw(); });
    $("w6-morph").addEventListener("click", () => animTo(rp.map((_, x) => [...cur.posG[inv[x]]])));
    $("w6-shuffle").addEventListener("click", () => { const c = circle(cur.n, 1, -PI / 2 + Math.random()); const o = [...Array(cur.n).keys()].sort(() => Math.random() - 0.5); animTo(o.map(i => c[i])); });
    drag(cv, {
      down: (x, y) => { const { S, rc } = geo; let best = -1, bd = 16;
        rp.forEach((p, i) => { const d = Math.hypot(rc[0] + S * p[0] - x, rc[1] + S * p[1] - y); if (d < bd) { bd = d; best = i; } });
        if (best < 0) return false; dragV = best; rt = null; },
      move: (x, y) => { const { S, rc } = geo; rp[dragV] = [Math.max(-1.25, Math.min(1.25, (x - rc[0]) / S)), Math.max(-1.25, Math.min(1.25, (y - rc[1]) / S))]; draw(); },
      up: () => { dragV = -1; draw(); },
    });
    load("petersen");
    register(cv, {
      resize: () => { fit(); C.resize(); draw(); },
      step(dt) { if (rt) { rt.t = Math.min(1, rt.t + dt / 1.2); const e = rt.t * rt.t * (3 - 2 * rt.t);
        rp = rt.from.map((p, i) => [p[0] + (rt.to[i][0] - p[0]) * e, p[1] + (rt.to[i][1] - p[1]) * e]); if (rt.t >= 1) rt = null; } draw(); },
    });
    addEventListener("themechange", readout);
  })();

  /* ======================================================
     7. Logarit rời rạc mod 53
     ====================================================== */
  (() => {
    const cv = $("dlog-cv"); if (!cv) return;
    const fit = () => { cv.style.height = (cv.getBoundingClientRect().width < 520 ? 660 : 320) + "px"; }; fit();
    const C = makeCanvas(cv), ctx = C.ctx, p = 53, n = 52;
    const pw = [1]; for (let k = 1; k < n; k++) pw.push(pw[k - 1] * 2 % p);
    const lg = []; pw.forEach((y, k) => lg[y] = k);
    let k = 10, path = true, kd = 10;
    bindRange("w7-k", null, v => { k = v; });
    const ck = $("w7-path"); ck.addEventListener("change", () => { path = ck.checked; }); path = ck.checked;
    function draw() {
      const { w, h } = C; ctx.clearRect(0, 0, w, h);
      const nar = w < 520, R = nar ? Math.min(w / 2 - 34, h / 4 - 42) : Math.min(w / 4 - 30, h / 2 - 40);
      const cl = nar ? [w / 2, h / 4 + 14] : [w / 4, h / 2 + 12], cr = nar ? [w / 2, 3 * h / 4 + 10] : [3 * w / 4, h / 2 + 12];
      const angL = j => -PI / 2 + j * TAU / n, angR = y => -PI / 2 + (y - 1) * TAU / n;
      const PL = (j, r = R) => [cl[0] + r * Math.cos(angL(j)), cl[1] + r * Math.sin(angL(j))], PR = (y, r = R) => [cr[0] + r * Math.cos(angR(y)), cr[1] + r * Math.sin(angR(y))];
      label(ctx, "(ℤ₅₂, +): mỗi bước +1", cl[0], nar ? cl[1] - R - 26 : 18, { align: "center", size: 13, weight: 700, color: COL.c1 });
      label(ctx, "(ℤ₅₃*, ×): mỗi bước ×2 mod 53", cr[0], nar ? cr[1] - R - 26 : 18, { align: "center", size: 13, weight: 700, color: COL.c2 });
      const ki = Math.round(kd);
      // trái: cung từ 0 tới k
      ctx.strokeStyle = rgba(COL.c4, 0.35); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cl[0], cl[1], R, angL(0), angL(kd) + 1e-6); ctx.stroke();
      // phải: đường đi 2⁰ → 2¹ → …
      if (path) { ctx.lineWidth = 1; ctx.strokeStyle = rgba(COL.muted, 0.28); ctx.beginPath(); pw.forEach((y, j) => { const [x, yy] = PR(y); j ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }); ctx.closePath(); ctx.stroke();
        ctx.lineWidth = 2; ctx.strokeStyle = rgba(COL.c4, 0.75); ctx.beginPath(); for (let j = 0; j <= ki; j++) { const [x, yy] = PR(pw[j]); j ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); }
      for (let j = 0; j < n; j++) { const [x, y] = PL(j); dot(ctx, x, y, 4.5, hue(j, n));
        if (j % 4 === 0) { const [lx, ly] = PL(j, R + 14); label(ctx, j, lx, ly + 4, { align: "center", size: 10 }); } }
      for (let y = 1; y <= n; y++) { const [x, yy] = PR(y); dot(ctx, x, yy, 4.5, hue(lg[y], n)); const [lx, ly] = PR(y, R + 13); label(ctx, y, lx, ly + 3.5, { align: "center", size: 9 }); }
      const [ax, ay] = PL(ki), [bx, by] = PR(pw[ki]);
      dot(ctx, ax, ay, 8, hue(ki, n), COL.ink, 2); dot(ctx, bx, by, 8, hue(ki, n), COL.ink, 2);
      label(ctx, `k = ${ki}`, cl[0], cl[1] + 5, { align: "center", size: 16, weight: 700, color: COL.ink });
      label(ctx, `2${sup(ki)} ≡ ${pw[ki]}`, cr[0], cr[1] + 5, { align: "center", size: 16, weight: 700, color: COL.ink });
      if (nar) { arrow(ctx, w - 30, cl[1] + R - 10, 0, cr[1] - cl[1] - 2 * R + 20, COL.c4, 2, 7); label(ctx, "φ", w - 18, h / 2 + 4, { size: 14, weight: 700, color: COL.c4 }); }
      else { arrow(ctx, w / 2 - 22, cl[1] - R - 6, 44, 0, COL.c4, 2, 7);
        label(ctx, "φ(k) = 2ᵏ", w / 2, cl[1] - R - 14, { align: "center", size: 12, weight: 700, color: COL.c4 }); }
      const bits = ki ? Math.floor(Math.log2(ki)) + ki.toString(2).split("1").length - 2 : 0;
      setHTML($("w7-stat"), `2${sup(ki)} ≡ ${pw[ki]} (mod 53), chỉ cần ${bits} phép nhân`);
    }
    register(cv, { resize: () => { fit(); C.resize(); draw(); }, step(dt) { kd = Math.abs(k - kd) < 0.01 ? k : approach(kd, k, dt, 9); draw(); } });
  })();
});
