/* ==========================================================
   Ba đường conic — các mô phỏng
   1. cắt mặt nón đôi (kèm quả cầu Dandelin)   2. đinh và dây
   3. tâm sai và đường chuẩn                    4. gương parabol / elip
   5. phương trình bậc hai tổng quát            6. quỹ đạo Kepler
   7. định vị hyperbol (LORAN)
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\Fa": "F_1",
    "\\Fb": "F_2",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange, arrow } = FX;
  const $ = id => document.getElementById(id);
  const D2R = PI / 180;
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 2) => { const s = x.toFixed(d); return (/^-0[.,]?0*$/.test(s) ? s.slice(1) : s).replace(".", ",").replace("-", "−"); };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.resize && opts.resize(C.w, C.h); opts.draw(C.ctx, C.w, C.h, 0); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h, dt); } });
    fit(); C.resize(); opts.resize && opts.resize(C.w, C.h); return C;
  }
  const pos = (cv, e) => { const R = cv.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; };
  const setRange = (id, v) => { const el = $(id); el.value = v; el.dispatchEvent(new Event("input")); };
  // vẽ đa tuyến, ngắt khi gặp null
  function poly(ctx, pts, { color = COL.ink, lw = 2, dash = null, alpha = 1 } = {}) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = "round"; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); let pen = false;
    for (const p of pts) { if (!p) { pen = false; continue; } pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true; }
    ctx.stroke(); ctx.restore();
  }
  const dot = (ctx, x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  // marching squares: lưới giá trị G (nx+1)×(ny+1), trả về các đoạn [x1,y1,x2,y2] theo chỉ số lưới
  function contour(G, nx, ny, lev) {
    const segs = [], at = (i, j) => G[j * (nx + 1) + i] - lev;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const v = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], p = [];
      for (let k = 0; k < 4; k++) { const a = v[k], b = v[(k + 1) % 4]; if ((a > 0) !== (b > 0)) { const s = a / (a - b), A = c[k], B = c[(k + 1) % 4]; p.push([A[0] + s * (B[0] - A[0]), A[1] + s * (B[1] - A[1])]); } }
      if (p.length === 2) segs.push([...p[0], ...p[1]]);
      else if (p.length === 4) { segs.push([...p[0], ...p[1]]); segs.push([...p[2], ...p[3]]); }
    }
    return segs;
  }
  function drawSegs(ctx, segs, map, { color, lw = 2, dash = null } = {}) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round"; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); for (const s of segs) { const a = map(s[0], s[1]), b = map(s[2], s[3]); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); } ctx.stroke(); ctx.restore();
  }

  /* ---------- 1. cắt mặt nón ---------- */
  (() => {
    const AL = 30 * D2R, TA = Math.tan(AL), SA = Math.sin(AL), CA = Math.cos(AL), H = 2.2, Z0 = 0.7, EPS = 0.3;
    let phi = 40 * D2R, dand = false, rot = true, psi = 0.5;
    bindRange("w1-phi", v => vn(v, v % 1 ? 1 : 0) + "°", v => { phi = v * D2R; });
    document.querySelectorAll("#w-cone [data-phi]").forEach(b => b.addEventListener("click", () => setRange("w1-phi", b.dataset.phi)));
    $("w1-dand").addEventListener("click", e => { dand = !dand; e.target.classList.toggle("on", dand); });
    $("w1-rot").addEventListener("click", e => { rot = !rot; e.target.classList.toggle("on", rot); });
    // điểm trên lát cắt theo góc t quanh trục; nappe = +1 (nhánh trên) hoặc −1 (nhánh dưới)
    function sect(t, nappe) {
      const k = TA * Math.tan(phi), den = 1 - nappe * k * Math.cos(t);
      if (nappe > 0 ? den <= 1e-6 : den >= -1e-6) return null;
      const z = Z0 / den, r = Math.abs(z) * TA;
      return [r * Math.cos(t), r * Math.sin(t), z];
    }
    // các quả cầu Dandelin: tâm (0,0,zc), bán kính |zc| sin α
    function spheres() {
      const c = Math.cos(phi), out = [], q = SA / c;
      out.push(Z0 / (1 + q));
      if (Math.abs(1 - q) > 0.015) out.push(Z0 / (1 - q));
      return out.map(zc => {
        const d = (zc - Z0) * Math.cos(phi);
        return { zc, r: Math.abs(zc) * SA, F: [d * Math.sin(phi), 0, zc - d * Math.cos(phi)], uF: (zc - Z0) * Math.sin(phi), zt: zc * CA * CA, rt: Math.abs(zc) * CA * SA };
      });
    }
    canvas("cone-cv", [560, 400], {
      step(dt) { if (rot) psi += dt * 0.25; },
      draw(ctx, w, h) {
        const wide = w >= 560;
        const R3 = wide ? { x: 0, y: 0, w: w * 0.56, h } : { x: 0, y: 0, w, h: h * 0.56 };
        const R2 = wide ? { x: w * 0.56, y: 0, w: w * 0.44, h } : { x: 0, y: h * 0.56, w, h: h * 0.44 };
        const e = Math.sin(phi) / CA, kind = Math.abs(e - 1) < 1e-3 ? "parabol" : e < 1e-6 ? "đường tròn" : e < 1 ? "elip" : "hyperbol";
        const kcol = e < 1 - 1e-3 ? COL.c1 : e > 1 + 1e-3 ? COL.c4 : COL.c3;
        /* --- hình 3D --- */
        const S = Math.min(R3.h / (2 * H + 0.9), R3.w / 4.6), cx = R3.x + R3.w / 2, cy = R3.y + R3.h / 2 + 4;
        const cp = Math.cos(psi), sp = Math.sin(psi), ce = Math.cos(EPS), se = Math.sin(EPS);
        const P = (x, y, z) => { const x1 = x * cp - y * sp, y1 = x * sp + y * cp; return [cx + S * x1, cy - S * (z * ce + y1 * se), y1]; };
        const RIM = H * TA;
        ctx.save(); ctx.beginPath(); ctx.rect(R3.x, R3.y, R3.w, R3.h); ctx.clip();
        for (let i = 0; i < 16; i++) {
          const t = i * TAU / 16, a = P(RIM * Math.cos(t), RIM * Math.sin(t), H), b = P(-RIM * Math.cos(t), -RIM * Math.sin(t), -H);
          ctx.strokeStyle = rgba(COL.muted, a[2] > 0 ? 0.18 : 0.38); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
        [H, -H].forEach(z => { const pts = []; for (let i = 0; i <= 64; i++) { const t = i * TAU / 64; pts.push(P(RIM * Math.cos(t), RIM * Math.sin(t), z)); } poly(ctx, pts, { color: COL.muted, lw: 1.2, alpha: 0.6 }); });
        // mặt phẳng cắt
        const sn = Math.sin(phi), cs = Math.cos(phi), V = 1.75;
        let u0 = -2.6, u1 = 2.6; if (sn > 1e-3) { u0 = Math.max(u0, (-H - 0.25 - Z0) / sn); u1 = Math.min(u1, (H + 0.25 - Z0) / sn); }
        const PP = (u, v) => P(u * cs, v, Z0 + u * sn), corners = [PP(u0, -V), PP(u1, -V), PP(u1, V), PP(u0, V)];
        ctx.fillStyle = rgba(COL.c1, 0.12); ctx.strokeStyle = rgba(COL.c1, 0.55); ctx.lineWidth = 1.2;
        ctx.beginPath(); corners.forEach((c, i) => i ? ctx.lineTo(c[0], c[1]) : ctx.moveTo(c[0], c[1])); ctx.closePath(); ctx.fill(); ctx.stroke();
        // quả cầu Dandelin
        const SPH = spheres();
        if (dand) SPH.forEach((s, i) => {
          if (Math.abs(s.zc) > 3.6) return;
          const c = P(0, 0, s.zc); ctx.fillStyle = rgba(COL.c3, 0.13); ctx.strokeStyle = rgba(COL.c3, 0.85); ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(c[0], c[1], s.r * S, 0, TAU); ctx.fill(); ctx.stroke();
          const ring = []; for (let k = 0; k <= 48; k++) { const t = k * TAU / 48; ring.push(P(s.rt * Math.cos(t), s.rt * Math.sin(t), s.zt)); }
          poly(ctx, ring, { color: COL.c3, lw: 1.4, dash: [4, 3] });
          const f = P(...s.F); dot(ctx, f[0], f[1], 4, COL.red);
          label(ctx, i ? "F₂" : "F₁", f[0] + 6, f[1] - 5, { size: 12, color: COL.red, weight: 700 });
        });
        // lát cắt trong 3D
        [1, -1].forEach(np => { const pts = []; for (let i = 0; i <= 360; i++) { const q = sect(i * TAU / 360, np); pts.push(q && Math.abs(q[2]) <= H ? P(...q) : null); } poly(ctx, pts, { color: kcol, lw: 3 }); });
        dot(ctx, ...P(0, 0, 0).slice(0, 2), 2.5, COL.ink);
        label(ctx, "mặt nón và mặt phẳng", R3.x + 8, R3.y + 16, { size: 11 });
        ctx.restore();
        /* --- hình dạng thật trong mặt phẳng cắt --- */
        ctx.save(); ctx.beginPath(); ctx.rect(R2.x, R2.y, R2.w, R2.h); ctx.clip();
        ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.beginPath(); wide ? (ctx.moveTo(R2.x + 0.5, 10), ctx.lineTo(R2.x + 0.5, h - 10)) : (ctx.moveTo(10, R2.y + 0.5), ctx.lineTo(w - 10, R2.y + 0.5)); ctx.stroke();
        const UL = e > 1.02 ? -2.8 : -1.0, UR = e > 1.02 ? 2.8 : 3.6, S2 = Math.min((R2.w - 16) / (UR - UL), (R2.h - 30) / 3.4), ox = R2.x + R2.w / 2 - S2 * (UL + UR) / 2, oy = R2.y + R2.h / 2 + 8;
        const M2 = (u, v) => [ox + S2 * u, oy - S2 * v], inWin = (u, v) => u > UL - 0.3 && u < UR + 0.3 && Math.abs(v) < (R2.h / 2) / S2 + 0.3;
        ctx.strokeStyle = COL.grid; ctx.beginPath(); ctx.moveTo(R2.x, oy); ctx.lineTo(R2.x + R2.w, oy); ctx.stroke();
        [1, -1].forEach(np => {
          const full = [], inside = [];
          for (let i = 0; i <= 1440; i++) {
            const q = sect(i * TAU / 1440, np); if (!q) { full.push(null); inside.push(null); continue; }
            const u = q[0] / cs, v = q[1], ok = inWin(u, v), m = ok ? M2(u, v) : null;
            full.push(m); inside.push(ok && Math.abs(q[2]) <= H ? m : null);
          }
          poly(ctx, full, { color: kcol, lw: 1.5, dash: [5, 4], alpha: 0.7 }); poly(ctx, inside, { color: kcol, lw: 3 });
        });
        if (dand) SPH.forEach((s, i) => {
          const f = M2(s.uF, 0); if (f[0] > R2.x && f[0] < R2.x + R2.w) { dot(ctx, f[0], f[1], 4, COL.red); label(ctx, i ? "F₂" : "F₁", f[0] + 5, f[1] - 6, { size: 12, color: COL.red, weight: 700 }); }
          if (sn > 0.05) { const ud = (s.zt - Z0) / sn, x = M2(ud, 0)[0]; if (x > R2.x && x < R2.x + R2.w) { ctx.strokeStyle = COL.c4; ctx.lineWidth = 1.3; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(x, R2.y + 24); ctx.lineTo(x, R2.y + R2.h - 6); ctx.stroke(); ctx.setLineDash([]); } }
        });
        label(ctx, w < 520 ? "lát cắt nhìn thẳng" : "hình dạng thật của lát cắt", R2.x + 10, R2.y + 16, { size: 11 });
        if (dand && sn > 0.05) label(ctx, "tím: đường chuẩn", R2.x + R2.w - 8, R2.y + 16, { size: 11, color: COL.c4, align: "right" });
        ctx.restore();
        let note = ""; if (dand) { const far = SPH.length < 2 ? " · chỉ một quả cầu" : SPH.some(s => Math.abs(s.zc) > 3.6) ? " · quả cầu thứ hai ở ngoài khung" : ""; note = far; }
        setHTML($("w1-stat"), `φ = ${vn(phi / D2R, 1)}° · e = sin φ / cos 30° = ${vn(e, 3)} · <b style="color:${kcol}">${kind}</b>${note}`);
      },
    });
  })();

  /* ---------- 2. đinh và dây ---------- */
  (() => {
    let mode = "ell", e = 0.6, time = 0, trace = [], tPrev = 0;
    const el = $("w2-e");
    bindRange("w2-e", v => vn(v, 2), v => { e = v; trace = []; time = 0; tPrev = 0; });
    btnGroup("#w-string [data-sm]", "sm", v => {
      mode = v; if (v === "ell") { el.min = 0; el.max = 0.95; setRange("w2-e", 0.6); } else { el.min = 1.05; el.max = 3; setRange("w2-e", 1.6); }
    });
    canvas("string-cv", [330, 360], {
      step(dt) { time += dt; },
      draw(ctx, w, h) {
        const ell = mode === "ell", a = ell ? 1 : 0.5, c = a * e, b = ell ? a * Math.sqrt(1 - e * e) : a * Math.sqrt(e * e - 1);
        const S = Math.min((w - 30) / 3.0, (h - 50) / 2.3), ox = w / 2, oy = h / 2 + 10, M = (x, y) => [ox + S * x, oy - S * y], YM = (h / 2 - 14) / S;
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(10, oy); ctx.lineTo(w - 10, oy); ctx.moveTo(ox, 24); ctx.lineTo(ox, h - 6); ctx.stroke();
        let Pp;
        if (ell) {
          const t = time * 0.9;
          if (t < TAU) { for (let s = tPrev; s <= t; s += 0.02) trace.push(M(a * Math.cos(s), b * Math.sin(s))); tPrev = t; }
          poly(ctx, Array.from({ length: 121 }, (_, i) => M(a * Math.cos(i * TAU / 120), b * Math.sin(i * TAU / 120))), { color: COL.line, lw: 1 });
          poly(ctx, t >= TAU ? Array.from({ length: 121 }, (_, i) => M(a * Math.cos(i * TAU / 120), b * Math.sin(i * TAU / 120))) : trace, { color: COL.c1, lw: 3 });
          Pp = [a * Math.cos(t), b * Math.sin(t)];
          // đoạn dây giữa hai đinh (vòng dây)
          ctx.strokeStyle = rgba(COL.muted, 0.6); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(...M(-c, 0)); ctx.lineTo(...M(c, 0)); ctx.stroke();
        } else {
          const sm = Math.asinh(YM / b), ph = (time * 0.3) % 2, br = ph < 1 ? 1 : -1, s = sm * 0.92 * Math.sin(PI * ((ph % 1) - 0.5));
          ctx.strokeStyle = rgba(COL.muted, 0.6); ctx.lineWidth = 1; ctx.setLineDash([5, 4]); ctx.beginPath();
          const xe = (w / 2) / S; ctx.moveTo(...M(-xe, -xe * b / a)); ctx.lineTo(...M(xe, xe * b / a)); ctx.moveTo(...M(-xe, xe * b / a)); ctx.lineTo(...M(xe, -xe * b / a)); ctx.stroke(); ctx.setLineDash([]);
          [1, -1].forEach(sg => poly(ctx, Array.from({ length: 121 }, (_, i) => { const q = -sm + 2 * sm * i / 120; return M(sg * a * Math.cosh(q), b * Math.sinh(q)); }), { color: COL.c4, lw: 3 }));
          Pp = [br * a * Math.cosh(s), b * Math.sinh(s)];
        }
        const P = M(...Pp), F1 = M(-c, 0), F2 = M(c, 0), d1 = Math.hypot(Pp[0] + c, Pp[1]), d2 = Math.hypot(Pp[0] - c, Pp[1]);
        ctx.lineWidth = 2; ctx.strokeStyle = COL.c2; ctx.beginPath(); ctx.moveTo(...F1); ctx.lineTo(...P); ctx.stroke();
        ctx.strokeStyle = COL.c5; ctx.beginPath(); ctx.moveTo(...F2); ctx.lineTo(...P); ctx.stroke();
        [[F1, "F₁"], [F2, "F₂"]].forEach(([q, s]) => { dot(ctx, q[0], q[1], 5, COL.ink); dot(ctx, q[0], q[1], 2.2, COL.faint); label(ctx, s, q[0], q[1] + 18, { size: 12, weight: 700, align: "center", color: COL.ink }); });
        dot(ctx, P[0], P[1], 5, COL.red); label(ctx, "P", P[0] + 7, P[1] - 7, { size: 12, weight: 700, color: COL.red });
        const mid = (A, B) => [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], m1 = mid(F1, P), m2 = mid(F2, P);
        label(ctx, vn(d1 / a, 2), m1[0] - 6, m1[1] - 6, { size: 11.5, color: COL.c2, weight: 700, align: "right" });
        label(ctx, vn(d2 / a, 2), m2[0] + 6, m2[1] - 6, { size: 11.5, color: COL.c5, weight: 700 });
        label(ctx, "độ dài đo theo đơn vị a", 10, 16, { size: 11 });
        setHTML($("w2-stat"), ell
          ? `<span style="color:${COL.c2}">PF₁</span> + <span style="color:${COL.c5}">PF₂</span> = ${vn(d1 / a)} + ${vn(d2 / a)} = <b>${vn((d1 + d2) / a)}</b> = 2a`
          : `<span style="color:${COL.c2}">PF₁</span> − <span style="color:${COL.c5}">PF₂</span> = ${vn(d1 / a)} − ${vn(d2 / a)} = <b>${vn((d1 - d2) / a)}</b> = ${d1 > d2 ? "" : "−"}2a`);
      },
    });
  })();

  /* ---------- 3. tâm sai và đường chuẩn ---------- */
  (() => {
    let e = 0.6, time = 0;
    bindRange("w3-e", v => vn(v, 2), v => { e = v; });
    document.querySelectorAll("#w-ecc [data-e]").forEach(b => b.addEventListener("click", () => setRange("w3-e", b.dataset.e)));
    const kindOf = e => e < 1e-9 ? "đường tròn" : Math.abs(e - 1) < 1e-9 ? "parabol" : e < 1 ? "elip" : "hyperbol";
    canvas("ecc-cv", [340, 380], {
      step(dt) { time += dt; },
      draw(ctx, w, h) {
        const XL = -4.4, XR = 2.7, S = Math.min((w - 16) / (XR - XL), (h - 30) / 5.2), ox = w / 2 - S * (XL + XR) / 2, oy = h / 2 + 8;
        const M = (x, y) => [ox + S * x, oy - S * y], inW = (x, y) => x > (0 - ox) / S - 1 && x < (w - ox) / S + 1 && Math.abs(y) < (h / 2) / S + 1;
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(w, oy); ctx.moveTo(ox, 20); ctx.lineTo(ox, h); ctx.stroke();
        const curve = ee => { const pts = []; let prev = null; for (let i = 0; i <= 2000; i++) { const th = i * TAU / 2000, den = 1 + ee * Math.cos(th); const sg = den > 0; if (Math.abs(den) < 1e-3 || (prev !== null && prev !== sg)) { pts.push(null); prev = sg; continue; } prev = sg; const r = 1 / den, x = r * Math.cos(th), y = r * Math.sin(th); pts.push(inW(x, y) ? M(x, y) : null); } return pts; };
        [0, 0.5, 1, 2].forEach(g => poly(ctx, curve(g), { color: COL.muted, lw: 1, alpha: 0.35 }));
        const kcol = e < 1 - 1e-9 ? COL.c1 : e > 1 + 1e-9 ? COL.c4 : COL.c3;
        poly(ctx, curve(e), { color: kcol, lw: 3 });
        // đường chuẩn
        if (e > 1e-9) { const xd = 1 / e; if (M(xd, 0)[0] < w) { const X = M(xd, 0)[0]; ctx.strokeStyle = COL.c4; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(X, 24); ctx.lineTo(X, h - 4); ctx.stroke(); ctx.setLineDash([]); label(ctx, "d", X + 5, 36, { size: 13, color: COL.c4, weight: 700, italic: true }); } }
        // điểm P
        let th;
        if (e < 0.75) th = time * 0.8; else { const tm = Math.acos(Math.max(-1, -0.75 / e)); th = 0.92 * tm * Math.sin(time * 0.7); }
        const r = 1 / (1 + e * Math.cos(th)), px = r * Math.cos(th), py = r * Math.sin(th), P = M(px, py), F = M(0, 0);
        ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(...F); ctx.lineTo(...P); ctx.stroke();
        let pd = Infinity;
        if (e > 1e-9) { pd = Math.abs(1 / e - px); const Dp = M(1 / e, py); ctx.strokeStyle = COL.c4; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(...P); ctx.lineTo(Math.min(Dp[0], w + 5), Dp[1]); ctx.stroke(); }
        dot(ctx, F[0], F[1], 5, COL.ink); label(ctx, "F", F[0] - 6, F[1] + 18, { size: 13, weight: 700, color: COL.ink, align: "center" });
        dot(ctx, P[0], P[1], 5, COL.red); label(ctx, "P", P[0] - 8, P[1] - 8, { size: 12, weight: 700, color: COL.red, align: "right" });
        label(ctx, "p = 1 · đường chuẩn x = 1/e", 10, 16, { size: 11 });
        setHTML($("w3-stat"), `<b style="color:${kcol}">${kindOf(e)}</b> · <span style="color:${COL.c2}">PF</span> = ${vn(r)} · <span style="color:${COL.c4}">Pd</span> = ${pd === Infinity ? "∞" : vn(pd)} · PF/Pd = ${pd === Infinity ? "0" : vn(r / pd)}`);
      },
    });
  })();

  /* ---------- 4. gương parabol / elip ---------- */
  (() => {
    let mode = "par", e = 0.7, s = 0, rays = [], span = 1;
    const refl = (d, n) => { const k = 2 * (d[0] * n[0] + d[1] * n[1]); return [d[0] - k * n[0], d[1] - k * n[1]]; };
    const norm = v => { const L = Math.hypot(v[0], v[1]); return [v[0] / L, v[1] / L]; };
    let Fc = [0, 0], lens = [0, 0];
    function build() {
      rays = [];
      if (mode === "par") {
        const f = 1, Yt = 3.4; Fc = [0, f];
        for (let i = 0; i < 13; i++) {
          const x0 = -2.7 + 5.4 * i / 12, hit = [x0, x0 * x0 / (4 * f)], d2 = refl([0, -1], norm([x0 / (2 * f), -1])), L1 = Yt - hit[1];
          rays.push({ p0: [x0, Yt], hit, L1, d2 });
        }
      } else {
        const a = 2.4, c = a * e, b = a * Math.sqrt(1 - e * e); Fc = [c, 0];
        for (let i = 0; i < 24; i++) {
          const th = (i + 0.5) * TAU / 24, u = [Math.cos(th), Math.sin(th)];
          const A = u[0] ** 2 / a ** 2 + u[1] ** 2 / b ** 2, B = -2 * c * u[0] / a ** 2, C = c * c / a ** 2 - 1, L1 = (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A);
          const hit = [-c + L1 * u[0], L1 * u[1]], d2 = refl(u, norm([hit[0] / a ** 2, hit[1] / b ** 2]));
          rays.push({ p0: [-c, 0], hit, L1, d2, d1: u });
        }
      }
      // quãng đường tới điểm gần tiêu điểm nhất trên tia phản xạ, và độ lệch khỏi tiêu điểm
      let mn = Infinity, mx = -Infinity, miss = 0;
      rays.forEach(r => { const v = [Fc[0] - r.hit[0], Fc[1] - r.hit[1]], along = v[0] * r.d2[0] + v[1] * r.d2[1], perp = Math.abs(v[0] * r.d2[1] - v[1] * r.d2[0]), L = r.L1 + along; mn = Math.min(mn, L); mx = Math.max(mx, L); miss = Math.max(miss, perp); r.Lf = L; });
      lens = [mn, mx, miss]; span = mx + 1.2; s = 0;
    }
    build();
    bindRange("w4-e", v => vn(v, 2), v => { e = v; if (mode === "ell") build(); });
    btnGroup("#w-mirror [data-mm]", "mm", v => { mode = v; build(); });
    const at = (r, q) => q <= r.L1 ? (r.d1 ? [r.p0[0] + q * r.d1[0], r.p0[1] + q * r.d1[1]] : [r.p0[0], r.p0[1] - q]) : [r.hit[0] + (q - r.L1) * r.d2[0], r.hit[1] + (q - r.L1) * r.d2[1]];
    canvas("mirror-cv", [340, 380], {
      step(dt) { s += dt * 1.1; if (s > span + 0.8) s = 0; },
      draw(ctx, w, h) {
        const par = mode === "par";
        const S = par ? Math.min((w - 20) / 6.2, (h - 40) / 4.0) : Math.min((w - 20) / 5.3, (h - 40) / (2 * 2.4 * Math.sqrt(1 - e * e) + 0.6));
        const ox = w / 2, oy = par ? h - 18 - S * 0.3 : h / 2 + 10, M = (x, y) => [ox + S * x, oy - S * y];
        // gương
        if (par) poly(ctx, Array.from({ length: 121 }, (_, i) => { const x = -3 + 6 * i / 120; return M(x, x * x / 4); }), { color: COL.ink, lw: 3.5 });
        else { const a = 2.4, b = a * Math.sqrt(1 - e * e); poly(ctx, Array.from({ length: 161 }, (_, i) => M(a * Math.cos(i * TAU / 160), b * Math.sin(i * TAU / 160))), { color: COL.ink, lw: 3.5 }); }
        const q = Math.min(s, span);
        rays.forEach(r => {
          const pts = [M(...r.p0)]; if (q > r.L1) pts.push(M(...r.hit)); pts.push(M(...at(r, q)));
          poly(ctx, pts, { color: COL.c2, lw: 1.2, alpha: 0.45 });
          const p = M(...at(r, q)); dot(ctx, p[0], p[1], 3.2, COL.c2);
        });
        const F = M(...Fc), flash = Math.max(0, 1 - Math.abs(q - lens[0]) * 3);
        if (flash > 0) { ctx.fillStyle = rgba(COL.red, 0.25 * flash); ctx.beginPath(); ctx.arc(F[0], F[1], 22 * flash + 4, 0, TAU); ctx.fill(); }
        dot(ctx, F[0], F[1], 5, COL.red); label(ctx, par ? "F" : "F₂", F[0] + 8, F[1] - 7, { size: 12.5, weight: 700, color: COL.red });
        if (!par) { const F1 = M(-Fc[0], 0); dot(ctx, F1[0], F1[1], 5, COL.c2); label(ctx, "F₁", F1[0] - 8, F1[1] - 7, { size: 12.5, weight: 700, color: COL.c2, align: "right" }); }
        label(ctx, par ? (w < 520 ? "chùm song song → tiêu điểm" : "chùm tia song song với trục, phản xạ về tiêu điểm") : (w < 520 ? "từ F₁, phản xạ về F₂" : "sóng phát từ F₁, phản xạ, hội tụ tại F₂"), 10, 16, { size: 11 });
        setHTML($("w4-stat"), `${rays.length} tia · quãng đường tới tiêu điểm: <b>${vn(lens[0], 3)}</b>${lens[1] - lens[0] > 5e-4 ? "–" + vn(lens[1], 3) : " cho mọi tia"}${par ? "" : " = 2a"} · lệch khỏi tiêu điểm &lt; ${lens[2] < 1e-9 ? "10⁻⁹" : vn(lens[2], 4)}`);
      },
    });
  })();

  /* ---------- 5. phương trình bậc hai tổng quát ---------- */
  (() => {
    const K = { A: 1, B: 1, C: 1, D: 0, E: 0, F: -3 };
    let segs = [], key = "", geo = null;
    ["A", "B", "C", "D", "E", "F"].forEach(k => bindRange("w5-" + k, v => vn(v, 1), v => { K[k] = v; }));
    document.querySelectorAll("#w-quad [data-q]").forEach(b => b.addEventListener("click", () => { const v = b.dataset.q.split(",").map(Number); ["A", "B", "C", "D", "E", "F"].forEach((k, i) => setRange("w5-" + k, v[i])); }));
    function det3({ A, B, C, D, E, F }) { const m = [[A, B / 2, D / 2], [B / 2, C, E / 2], [D / 2, E / 2, F]]; return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]); }
    function classify(k) {
      const { A, B, C } = k, dl = B * B - 4 * A * C, dt = det3(k), dg = Math.abs(dt) < 1e-9;
      if (Math.abs(A) < 1e-9 && Math.abs(B) < 1e-9 && Math.abs(C) < 1e-9) {
        // không còn bậc hai: Dx + Ey + F = 0
        if (Math.abs(k.D) > 1e-9 || Math.abs(k.E) > 1e-9) return ["không còn bậc hai: một đường thẳng", COL.muted];
        return [Math.abs(k.F) > 1e-9 ? "không còn bậc hai: rỗng" : "0 = 0: cả mặt phẳng", COL.muted];
      }
      if (dl < -1e-9) return dg ? ["một điểm (suy biến)", COL.muted] : (A + C) * dt < 0 ? [Math.abs(A - C) < 1e-9 && Math.abs(B) < 1e-9 ? "đường tròn" : "elip", COL.c1] : ["rỗng (elip ảo)", COL.muted];
      if (dl > 1e-9) return dg ? ["hai đường thẳng cắt nhau", COL.c2] : ["hyperbol", COL.c4];
      if (!dg) return ["parabol", COL.c3];
      // Δ = 0, suy biến: sau khi xoay còn λu² + D'u + F = 0 với λ = A + C, D'² = D² + E²
      const s = k.D * k.D + k.E * k.E - 4 * (A + C) * k.F;
      return s > 1e-9 ? ["hai đường thẳng song song", COL.c2] : s < -1e-9 ? ["rỗng (hai đường song song ảo)", COL.muted] : ["đường thẳng kép", COL.c2];
    }
    // Δ = 0, suy biến, s = 0: vế trái là λ(n·X + c)², trả về đường thẳng n·X = −k/(2λ)
    function doubleLine({ A, B, C, D, E }) {
      const lam = A + C; let n = Math.hypot(A, B / 2) > Math.hypot(B / 2, C) ? [A, B / 2] : [B / 2, C];
      const L = Math.hypot(n[0], n[1]); n = [n[0] / L, n[1] / L];
      return { n, c: -(D * n[0] + E * n[1]) / (2 * lam) };
    }
    const term = (c, s, first) => { if (Math.abs(c) < 1e-9) return ""; const sg = c < 0 ? "−" : first ? "" : "+", m = Math.abs(c), num = s && Math.abs(m - 1) < 1e-9 ? "" : vn(m, 1).replace(/,0$/, ""); return (first ? sg : " " + sg + " ") + num + s; };
    canvas("quad-cv", [380, 400], {
      draw(ctx, w, h) {
        const S = Math.min(w, h - 20) / 9, ox = w / 2, oy = h / 2 + 8, M = (x, y) => [ox + S * x, oy - S * y];
        const XL = -ox / S, XR = (w - ox) / S, YB = -(h - oy) / S, YT = oy / S, nx = Math.ceil(w / 4), ny = Math.ceil(h / 4);
        const k2 = JSON.stringify(K) + w + "x" + h;
        if (k2 !== key) {
          key = k2; const G = new Float64Array((nx + 1) * (ny + 1)), { A, B, C, D, E, F } = K;
          for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = XL + (XR - XL) * i / nx, y = YT - (YT - YB) * j / ny; G[j * (nx + 1) + i] = A * x * x + B * x * y + C * y * y + D * x + E * y + F; }
          segs = contour(G, nx, ny, 0);
          const dl = B * B - 4 * A * C;
          geo = Math.abs(dl) > 1e-9 ? { cx: (-2 * C * D + B * E) / (-dl), cy: (-2 * A * E + B * D) / (-dl), th: 0.5 * Math.atan2(B, A - C) } : null;
        }
        // lưới
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath();
        for (let x = Math.ceil(XL); x <= XR; x++) { ctx.moveTo(M(x, 0)[0], 0); ctx.lineTo(M(x, 0)[0], h); }
        for (let y = Math.ceil(YB); y <= YT; y++) { ctx.moveTo(0, M(0, y)[1]); ctx.lineTo(w, M(0, y)[1]); } ctx.stroke();
        ctx.strokeStyle = COL.axis; ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(w, oy); ctx.moveTo(ox, 0); ctx.lineTo(ox, h); ctx.stroke();
        [-3, 3].forEach(v => { label(ctx, vn(v, 0), M(v, 0)[0], oy + 13, { size: 10.5, align: "center" }); label(ctx, vn(v, 0), ox - 5, M(0, v)[1] + 4, { size: 10.5, align: "right" }); });
        const [kind, kcol] = classify(K);
        if (geo && Math.abs(geo.cx) < 20 && Math.abs(geo.cy) < 20) {
          const c = M(geo.cx, geo.cy), L = 2 * (w + h);
          ctx.strokeStyle = rgba(COL.muted, 0.7); ctx.lineWidth = 1.2; ctx.setLineDash([6, 4]); ctx.beginPath();
          [geo.th, geo.th + PI / 2].forEach(t => { ctx.moveTo(c[0] - L * Math.cos(t), c[1] + L * Math.sin(t)); ctx.lineTo(c[0] + L * Math.cos(t), c[1] - L * Math.sin(t)); }); ctx.stroke(); ctx.setLineDash([]);
          dot(ctx, c[0], c[1], 3.5, COL.muted);
        }
        drawSegs(ctx, segs, (i, j) => [i * w / nx, j * h / ny], { color: kcol, lw: 3 });
        if (kind === "một điểm (suy biến)" && geo) { const c = M(geo.cx, geo.cy); dot(ctx, c[0], c[1], 5, COL.ink); }
        if (kind === "đường thẳng kép") {
          const { n, c } = doubleLine(K), p0 = M(c * n[0], c * n[1]), L = 2 * (w + h), dx = -n[1], dy = n[0];
          ctx.save(); ctx.strokeStyle = kcol; ctx.lineWidth = 3; ctx.setLineDash([10, 6]); ctx.beginPath();
          ctx.moveTo(p0[0] - L * dx, p0[1] + L * dy); ctx.lineTo(p0[0] + L * dx, p0[1] - L * dy); ctx.stroke(); ctx.restore();
        }
        let eq = term(K.A, "x²", true); eq += term(K.B, "xy", !eq); eq += term(K.C, "y²", !eq); eq += term(K.D, "x", !eq); eq += term(K.E, "y", !eq); eq += term(K.F, "", !eq);
        eq = (eq || "0") + " = 0";
        ctx.fillStyle = rgba(COL.faint, 0.85); ctx.font = "600 12.5px " + FX.FONT; const tw = ctx.measureText(eq).width; ctx.fillRect(6, 4, tw + 12, 20);
        label(ctx, eq, 12, 18, { size: 12.5, weight: 600, color: COL.ink });
        const dl = K.B * K.B - 4 * K.A * K.C, th = geo ? geo.th / D2R : null;
        setHTML($("w5-stat"), `Δ = B² − 4AC = ${vn(dl, 2)} · <b style="color:${kcol}">${kind}</b>${th !== null && Math.abs(K.B) > 1e-9 ? ` · xoay θ = ${vn(th, 1)}°` : ""}`);
      },
    });
  })();

  /* ---------- 6. quỹ đạo Kepler ---------- */
  (() => {
    let e = 0.5, time = 0;
    const T = 10, N = 12;
    function kepler(M, e) { let E = e < 0.8 ? M : PI, n = 0; for (; n < 50; n++) { const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-12) { n++; break; } } return [E, n]; }
    bindRange("w6-e", v => vn(v, 3), v => { e = v; });
    document.querySelectorAll("#w-kepler [data-ke]").forEach(b => b.addEventListener("click", () => setRange("w6-e", b.dataset.ke)));
    canvas("kepler-cv", [340, 380], {
      step(dt) { time = (time + dt) % T; },
      draw(ctx, w, h) {
        const a = 1, b = Math.sqrt(1 - e * e), c = a * e;
        const S = Math.min((w - 24) / 2.15, (h - 46) / 2.1), ox = w / 2, oy = h / 2 + 10, Mp = (x, y) => [ox + S * x, oy - S * y];
        const pt = E => [a * Math.cos(E), b * Math.sin(E)], Sun = Mp(c, 0);
        // đường tròn phụ
        ctx.strokeStyle = rgba(COL.muted, 0.35); ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(ox, oy, a * S, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        // 12 hình quạt bằng nhau về thời gian
        const Mnow = TAU * time / T, [Enow, its] = kepler(Mnow, e), cur = Math.floor(Mnow / (TAU / N));
        for (let k = 0; k < N; k++) {
          const E0 = kepler(TAU * k / N, e)[0], E1 = k === N - 1 ? TAU : kepler(TAU * (k + 1) / N, e)[0];
          ctx.beginPath(); ctx.moveTo(...Sun); for (let i = 0; i <= 24; i++) ctx.lineTo(...Mp(...pt(E0 + (E1 - E0) * i / 24))); ctx.closePath();
          ctx.fillStyle = rgba(k % 2 ? COL.c1 : COL.c2, k === cur ? 0.42 : 0.15); ctx.fill();
          ctx.strokeStyle = rgba(COL.ink, 0.15); ctx.lineWidth = 1; ctx.stroke();
        }
        poly(ctx, Array.from({ length: 181 }, (_, i) => Mp(...pt(i * TAU / 180))), { color: COL.ink, lw: 2 });
        // hành tinh, điểm tương ứng trên đường tròn phụ, vận tốc
        const P = Mp(...pt(Enow)), Q = Mp(a * Math.cos(Enow), a * Math.sin(Enow));
        ctx.strokeStyle = rgba(COL.muted, 0.6); ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(...Q); ctx.lineTo(...P); ctx.moveTo(ox, oy); ctx.lineTo(...Q); ctx.stroke(); ctx.setLineDash([]);
        dot(ctx, Q[0], Q[1], 2.5, COL.muted);
        const dE = (TAU / T) / (1 - e * Math.cos(Enow)), vx = -a * Math.sin(Enow) * dE, vy = b * Math.cos(Enow) * dE, vs = S * 0.09;
        arrow(ctx, P[0], P[1], vx * vs, -vy * vs, COL.c3, 2, 7);
        ctx.strokeStyle = rgba(COL.red, 0.7); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(...Sun); ctx.lineTo(...P); ctx.stroke();
        dot(ctx, Sun[0], Sun[1], 7, COL.gold); dot(ctx, P[0], P[1], 5.5, COL.c1);
        label(ctx, "Mặt Trời", Sun[0], Sun[1] + 22, { size: 11, align: "center", color: COL.gold, weight: 700 });
        const pe = Mp(a, 0), ap = Mp(-a, 0);
        label(ctx, "cận điểm", Math.min(pe[0] + 4, w - 4), pe[1] - 8, { size: 10.5, align: "right" });
        label(ctx, "viễn điểm", Math.max(ap[0] - 4, 4), ap[1] - 8, { size: 10.5 });
        label(ctx, w < 520 ? "mỗi quạt = 1/12 chu kỳ" : "mỗi hình quạt = 1/12 chu kỳ, cùng diện tích πab/12", 10, 16, { size: 11 });
        const r = 1 - e * Math.cos(Enow);
        setHTML($("w6-stat"), `M = ${vn(Mnow)} → E = ${vn(Enow, 3)} (${its} bước Newton) · r = ${vn(r)}a · v<sub>max</sub>/v<sub>min</sub> = ${vn((1 + e) / (1 - e))}`);
      },
    });
  })();

  /* ---------- 7. định vị hyperbol ---------- */
  (() => {
    const cv = $("loran-cv"), CKM = 0.299792458, DEL = 15;   // km/μs; sai số phóng đại ±50 μs ≈ ±15 km
    let W = 800, Hk = 500, st = null, ship = [0.57, 0.6], err = false, grid = true, fam = [], hi = [[], []], blob = [], gw = 0, gh = 0, ppk = 1;
    const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    const shipKm = () => [ship[0] * W, ship[1] * Hk];
    function layout(w, h) {
      gw = w; gh = h; W = 800; ppk = w / W; Hk = h / ppk;
      st = { A: [0.5 * W, 0.2 * Hk], B: [0.16 * W, 0.78 * Hk], C: [0.84 * W, 0.78 * Hk] };
      const nx = Math.ceil(w / 6), ny = Math.ceil(h / 6), G1 = new Float64Array((nx + 1) * (ny + 1)), G2 = new Float64Array((nx + 1) * (ny + 1));
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const p = [i / nx * W, j / ny * Hk], dA = dist(p, st.A); G1[j * (nx + 1) + i] = dA - dist(p, st.B); G2[j * (nx + 1) + i] = dA - dist(p, st.C); }
      fam = [];
      [[G1, dist(st.A, st.B)], [G2, dist(st.A, st.C)]].forEach(([G, L]) => { const segs = []; for (let k = -Math.floor(L / 50) * 50; k < L; k += 50) if (Math.abs(k) < L - 1) segs.push(...contour(G, nx, ny, k)); fam.push(segs.map(s => [s[0] / nx * w, s[1] / ny * h, s[2] / nx * w, s[3] / ny * h])); });
      update();
    }
    function update() {
      if (!st) return;
      const P = shipKm(), k1 = dist(P, st.A) - dist(P, st.B), k2 = dist(P, st.A) - dist(P, st.C);
      const nx = Math.ceil(gw / 3), ny = Math.ceil(gh / 3), G1 = new Float64Array((nx + 1) * (ny + 1)), G2 = new Float64Array((nx + 1) * (ny + 1));
      blob = []; let ext = 0;
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        const p = [i / nx * W, j / ny * Hk], dA = dist(p, st.A), g1 = dA - dist(p, st.B), g2 = dA - dist(p, st.C);
        G1[j * (nx + 1) + i] = g1; G2[j * (nx + 1) + i] = g2;
        if (Math.abs(g1 - k1) <= DEL && Math.abs(g2 - k2) <= DEL) { blob.push([i / nx * gw, j / ny * gh]); ext = Math.max(ext, dist(p, P)); }
      }
      hi = [contour(G1, nx, ny, k1), contour(G2, nx, ny, k2)].map(sg => sg.map(s => [s[0] / nx * gw, s[1] / ny * gh, s[2] / nx * gw, s[3] / ny * gh]));
      update.k = [k1, k2]; update.ext = ext; update.cell = [gw / nx, gh / ny];
    }
    let drag = false;
    const setShip = e => { const [x, y] = pos(cv, e); ship = [clamp(x / gw, 0.01, 0.99), clamp(y / gh, 0.01, 0.99)]; update(); };
    cv.addEventListener("pointerdown", e => { drag = true; setShip(e); });
    cv.addEventListener("pointermove", e => { if (drag) setShip(e); });
    ["pointerup", "pointercancel", "pointerleave"].forEach(t => cv.addEventListener(t, () => { drag = false; }));
    $("w7-err").addEventListener("click", e => { err = !err; e.target.classList.toggle("on", err); });
    $("w7-grid").addEventListener("click", e => { grid = !grid; e.target.textContent = grid ? "Ẩn hải đồ" : "Hiện hải đồ"; });
    const id = (x, y) => [x, y];
    canvas("loran-cv", [400, 400], {
      resize: layout,
      draw(ctx, w, h) {
        if (Math.abs(w - gw) > 0.5 || Math.abs(h - gh) > 0.5) layout(w, h);
        const S = p => [p[0] * ppk, p[1] * ppk];
        if (grid) { drawSegs(ctx, fam[0], id, { color: rgba(COL.c2, 0.28), lw: 1 }); drawSegs(ctx, fam[1], id, { color: rgba(COL.c4, 0.28), lw: 1 }); }
        ctx.strokeStyle = rgba(COL.muted, 0.5); ctx.lineWidth = 1; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(...S(st.A)); ctx.lineTo(...S(st.B)); ctx.moveTo(...S(st.A)); ctx.lineTo(...S(st.C)); ctx.stroke(); ctx.setLineDash([]);
        if (err) { const [cw, ch] = update.cell; ctx.fillStyle = rgba(COL.red, 0.35); blob.forEach(p => ctx.fillRect(p[0] - cw / 2, p[1] - ch / 2, cw, ch)); }
        drawSegs(ctx, hi[0], id, { color: COL.c2, lw: 2.6 }); drawSegs(ctx, hi[1], id, { color: COL.c4, lw: 2.6 });
        [["A", COL.ink], ["B", COL.c2], ["C", COL.c4]].forEach(([n, c]) => { const p = S(st[n]); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 9); ctx.lineTo(p[0] - 7, p[1] + 5); ctx.lineTo(p[0] + 7, p[1] + 5); ctx.closePath(); ctx.fill(); label(ctx, n, p[0] + 10, p[1] + 4, { size: 13, weight: 700, color: c }); });
        const P = [ship[0] * w, ship[1] * h]; ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; ctx.fillStyle = COL.faint; ctx.beginPath(); ctx.arc(P[0], P[1], 7, 0, TAU); ctx.fill(); ctx.stroke(); dot(ctx, P[0], P[1], 2.5, COL.red);
        label(ctx, "tàu", P[0] + 10, P[1] - 8, { size: 11.5, weight: 700, color: COL.ink });
        // thước tỉ lệ
        const L100 = 100 * ppk; ctx.strokeStyle = COL.muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(10, h - 10); ctx.lineTo(10 + L100, h - 10); ctx.moveTo(10, h - 14); ctx.lineTo(10, h - 6); ctx.moveTo(10 + L100, h - 14); ctx.lineTo(10 + L100, h - 6); ctx.stroke();
        label(ctx, "100 km", 10 + L100 / 2, h - 16, { size: 10.5, align: "center" });
        const [k1, k2] = update.k, t1 = k1 / CKM, t2 = k2 / CKM;
        setHTML($("w7-stat"), `<span style="color:${COL.c2}">Δt<sub>AB</sub> = ${vn(t1, 1)} μs</span> · <span style="color:${COL.c4}">Δt<sub>AC</sub> = ${vn(t2, 1)} μs</span>${err ? ` · vùng sai số: tới ${vn(update.ext, 0)} km` : ""}`);
      },
    });
  })();
});
