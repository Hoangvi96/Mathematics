/* ==========================================================
   Đặc số Euler — các mô phỏng
   1. đếm V, E, F trên khối đa diện, biểu đồ Schlegel
   2. tự vẽ đồ thị phẳng, đếm mặt bằng cách đi quanh biên
   3. tấm ván g lỗ ghép từ ô vuông, chia nhỏ, góc khuyết
   4. dán cạnh đa giác
   5. Gauss–Bonnet: tích phân độ cong
   6. chỉ số của trường vectơ
   Quy ước màu: V xanh dương (c1) · E cam (c2) · F xanh lá (c3) · χ tím (c4)
   ========================================================== */
const EC = (() => {
  const PHI = (1 + Math.sqrt(5)) / 2;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
  // bao lồi bằng cách thử mọi bộ ba đỉnh; trả về các mặt (danh sách chỉ số đỉnh theo thứ tự vòng)
  function hull(P) {
    const n = P.length, eps = 1e-7, planes = new Map(), faces = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      let nr = cross(sub(P[j], P[i]), sub(P[k], P[i])); const L = Math.hypot(...nr); if (L < 1e-9) continue;
      nr = nr.map(x => x / L); let d = dot3(nr, P[i]), pos = 0, neg = 0;
      for (let m = 0; m < n; m++) { const s = dot3(nr, P[m]) - d; if (s > eps) pos++; else if (s < -eps) neg++; if (pos && neg) break; }
      if (pos && neg) continue; if (pos) { nr = nr.map(x => -x); d = -d; }
      const key = nr.map(x => Math.round(x * 1e5)).join(",") + "," + Math.round(d * 1e5);
      if (!planes.has(key)) planes.set(key, [nr, d]);
    }
    for (const [nr, d] of planes.values()) {
      const idx = []; for (let m = 0; m < n; m++) if (Math.abs(dot3(nr, P[m]) - d) < 1e-6) idx.push(m);
      const c = [0, 0, 0]; idx.forEach(m => { c[0] += P[m][0] / idx.length; c[1] += P[m][1] / idx.length; c[2] += P[m][2] / idx.length; });
      const e1 = norm(sub(P[idx[0]], c)), e2 = cross(nr, e1);
      idx.sort((a, b) => { const A = sub(P[a], c), B = sub(P[b], c); return Math.atan2(dot3(A, e2), dot3(A, e1)) - Math.atan2(dot3(B, e2), dot3(B, e1)); });
      faces.push(idx);
    }
    return faces;
  }
  function edgesOf(faces) { const s = new Set(); faces.forEach(f => f.forEach((a, i) => { const b = f[(i + 1) % f.length]; s.add(a < b ? a + "," + b : b + "," + a); })); return [...s].map(k => k.split(",").map(Number)); }
  // tổng góc khuyết: 2πV − Σ góc trong các mặt
  function defects(P, faces) {
    const D = new Array(P.length).fill(2 * Math.PI);
    faces.forEach(f => f.forEach((v, i) => { const a = P[f[(i + f.length - 1) % f.length]], b = P[f[(i + 1) % f.length]];
      const u = norm(sub(a, P[v])), w = norm(sub(b, P[v])); D[v] -= Math.acos(Math.max(-1, Math.min(1, dot3(u, w)))); }));
    return D;
  }
  const scaleTo1 = P => { const r = Math.max(...P.map(p => Math.hypot(...p))); return P.map(p => p.map(x => x / r)); };
  function cyc(list) { const out = []; list.forEach(p => { out.push(p, [p[1], p[2], p[0]], [p[2], p[0], p[1]]); }); return out; }
  function signs(p) { let out = [[]]; p.forEach(x => { out = out.flatMap(q => x === 0 ? [[...q, 0]] : [[...q, x], [...q, -x]]); }); return out; }
  function solid(name) {
    let P;
    if (name === "tet") P = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
    else if (name === "cube") P = signs([1, 1, 1]);
    else if (name === "oct") P = cyc(signs([1, 0, 0])).filter((p, i, a) => a.findIndex(q => q.join() === p.join()) === i);
    else if (name === "ico") P = cyc(signs([0, 1, PHI]));
    else if (name === "dod") P = [...signs([1, 1, 1]), ...cyc(signs([0, 1 / PHI, PHI]))];
    else if (name === "prism") { P = []; for (let k = 0; k < 5; k++) { const a = 2 * Math.PI * k / 5; P.push([Math.cos(a), Math.sin(a), 0.75], [Math.cos(a), Math.sin(a), -0.75]); } }
    else if (name === "ball") P = [...cyc(signs([0, 1, 3 * PHI])), ...cyc(signs([1, 2 + PHI, 2 * PHI])), ...cyc(signs([PHI, 2, PHI ** 3]))];
    if (name === "frame") {
      const o = 1, ii = 0.42, z = 0.3, sq = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
      P = [...sq.map(([x, y]) => [x * o, y * o, z]), ...sq.map(([x, y]) => [x * ii, y * ii, z]), ...sq.map(([x, y]) => [x * o, y * o, -z]), ...sq.map(([x, y]) => [x * ii, y * ii, -z])];
      const F = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4;
        F.push([i, j, 4 + j, 4 + i], [8 + i, 12 + i, 12 + j, 8 + j], [i, 8 + i, 8 + j, j], [4 + i, 4 + j, 12 + j, 12 + i]); }
      return { P: scaleTo1(P), F, convex: false };
    }
    P = scaleTo1(P); return { P, F: hull(P), convex: true };
  }
  /* ---- đồ thị phẳng: đếm mặt bằng cách đi vòng quanh biên ---- */
  function faceWalks(pts, edges) {
    const adj = pts.map(() => []);
    edges.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
    const ang = (u, v) => Math.atan2(pts[v][1] - pts[u][1], pts[v][0] - pts[u][0]);
    adj.forEach((l, u) => l.sort((a, b) => ang(u, a) - ang(u, b)));
    const used = new Set(), walks = [];
    for (const [a0, b0] of edges) for (const [s, t] of [[a0, b0], [b0, a0]]) {
      if (used.has(s + ">" + t)) continue;
      const w = []; let u = s, v = t, guard = 0;
      while (!used.has(u + ">" + v) && guard++ < 10000) { used.add(u + ">" + v); w.push(u); const l = adj[v], i = l.indexOf(u); const nx = l[(i - 1 + l.length) % l.length]; u = v; v = nx; }
      let A = 0; for (let i = 0; i < w.length; i++) { const p = pts[w[i]], q = pts[w[(i + 1) % w.length]]; A += p[0] * q[1] - q[0] * p[1]; }
      walks.push({ w, A: A / 2 });
    }
    return walks;
  }
  function components(n, edges) { const par = [...Array(n).keys()], f = x => par[x] === x ? x : (par[x] = f(par[x]));
    edges.forEach(([a, b]) => { par[f(a)] = f(b); }); return new Set([...Array(n).keys()].map(f)).size; }
  /* ---- tấm ván g lỗ ghép từ ô vuông ---- */
  function board(g, n) {
    const W = Math.max(3, 2 * g + 1), H = 3, solidAt = (x, y, z) => x >= 0 && x < W && y >= 0 && y < H && z === 0 && !(y === 1 && x % 2 === 1 && (x - 1) / 2 < g);
    const quads = [];
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { if (!solidAt(x, y, 0)) continue;
      for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        if (solidAt(x + dx, y + dy, dz)) continue;
        const c = [x + 0.5 + dx / 2, y + 0.5 + dy / 2, 0.5 + dz / 2], ax = dx ? [[0, 1, 0], [0, 0, 1]] : dy ? [[0, 0, 1], [1, 0, 0]] : [[1, 0, 0], [0, 1, 0]];
        const nrm = [dx, dy, dz];
        // bảo đảm hướng: (u × v) cùng chiều pháp tuyến
        let [u, v] = ax; if (dot3(cross(u, v), nrm) < 0) [u, v] = [v, u];
        quads.push({ c, u, v, n: nrm });
      } }
    const vk = new Map(), vinc = new Map(), ek = new Set(), fl = [], key = p => p.map(t => Math.round(t * n * 2)).join(","), vdeg = new Map();
    for (const q of quads) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const corner = (a, b) => [0, 1, 2].map(k => q.c[k] + (a / n - 0.5) * q.u[k] + (b / n - 0.5) * q.v[k]);
      const cs = [corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)], ks = cs.map(key);
      ks.forEach((k, m) => { vk.set(k, cs[m]); vdeg.set(k, (vdeg.get(k) || 0) + 1); if (!vinc.has(k)) vinc.set(k, []); vinc.get(k).push(fl.length); const k2 = ks[(m + 1) % 4]; ek.add(k < k2 ? k + "|" + k2 : k2 + "|" + k); });
      fl.push({ cs, q, edgeI: i === 0, edgeJ: j === 0 });
    }
    // góc khuyết: mỗi ô góp π/2 tại mỗi góc của nó
    let defSum = 0; const defs = []; for (const [k, d] of vdeg) { const df = 2 * Math.PI - d * Math.PI / 2; defSum += df; if (Math.abs(df) > 1e-9) defs.push([vk.get(k), df, vinc.get(k)]); }
    return { W, H, quads, fl, V: vk.size, E: ek.size, F: fl.length, defSum, defs };
  }
  /* ---- dán cạnh đa giác ---- */
  function parseWord(s) {
    const t = []; s = s.replace(/\^-1|⁻¹|−1/g, "'");
    for (let i = 0; i < s.length; i++) { const c = s[i]; if (/\s|,/.test(c)) continue;
      if (/[a-zA-Z]/.test(c)) { let inv = c === c.toUpperCase(); if (s[i + 1] === "'") { inv = !inv; i++; } t.push({ l: c.toLowerCase(), inv }); }
      else return { err: `Không hiểu ký tự “${c}”.` }; }
    if (t.length < 3) return { err: "Cần ít nhất 3 cạnh." };
    if (t.length > 16) return { err: "Tối đa 16 cạnh." };
    const cnt = {}; t.forEach(x => cnt[x.l] = (cnt[x.l] || 0) + 1);
    const bad = Object.keys(cnt).find(k => cnt[k] > 2); if (bad) return { err: `Chữ “${bad}” xuất hiện quá 2 lần.` };
    return { t, cnt };
  }
  function glue(t) {
    const n = t.length, par = [...Array(n).keys()], f = x => par[x] === x ? x : (par[x] = f(par[x])), uni = (a, b) => { par[f(a)] = f(b); };
    const tail = i => t[i].inv ? (i + 1) % n : i, head = i => t[i].inv ? i : (i + 1) % n, pos = {};
    t.forEach((x, i) => (pos[x.l] = pos[x.l] || []).push(i));
    let orient = true; const free = [];
    for (const l in pos) { const p = pos[l]; if (p.length === 2) { uni(tail(p[0]), tail(p[1])); uni(head(p[0]), head(p[1])); if (t[p[0]].inv === t[p[1]].inv) orient = false; } else free.push(p[0]); }
    const roots = [...new Set([...Array(n).keys()].map(f))], cls = [...Array(n).keys()].map(i => roots.indexOf(f(i)));
    const V = roots.length, E = Object.keys(pos).length, chi = V - E + 1;
    // số đường biên = số thành phần của đồ thị biên (trên các lớp đỉnh)
    let b = 0; if (free.length) { const p2 = roots.map((_, i) => i), g = x => p2[x] === x ? x : (p2[x] = g(p2[x]));
      free.forEach(i => { p2[g(cls[i])] = g(cls[(i + 1) % n]); }); const S = new Set(); free.forEach(i => S.add(g(cls[i]))); b = S.size; }
    return { cls, V, E, F: 1, chi, orient, b, free };
  }
  function surfName(chi, orient, b) {
    if (orient) { const g = (2 - chi - b) / 2;
      if (!b) return g === 0 ? "mặt cầu" : g === 1 ? "mặt xuyến" : `mặt ${g} quai`;
      if (g === 0) return b === 1 ? "đĩa" : b === 2 ? "hình trụ" : `mặt cầu khoét ${b} lỗ`;
      return `mặt ${g} quai khoét ${b} lỗ`; }
    const k = 2 - chi - b;
    if (!b) return k === 1 ? "mặt phẳng xạ ảnh" : k === 2 ? "chai Klein" : `tổng của ${k} mặt phẳng xạ ảnh`;
    return k === 1 && b === 1 ? "dải Möbius" : k === 2 && b === 1 ? "chai Klein khoét 1 lỗ" : `tổng của ${k} mặt phẳng xạ ảnh, khoét ${b} lỗ`;
  }
  /* ---- Gauss–Bonnet ---- */
  function surfFn(mode, a) {
    if (mode === "sph") return (u, v) => { const x = Math.sin(v) * Math.cos(u), y = Math.sin(v) * Math.sin(u), z = Math.cos(v);
      const r = 1 + 0.42 * a * ((3 * z * z - 1) / 2 + 0.9 * (x * x * x - 3 * x * y * y)); return [r * x, r * y, r * z]; };
    return (u, v) => { const rr = 0.42 * (1 + 0.35 * a * Math.sin(3 * u) * Math.cos(2 * v)), R = 1 + 0.22 * a * Math.cos(2 * u);
      return [(R + rr * Math.cos(v)) * Math.cos(u), (R + rr * Math.cos(v)) * Math.sin(u), rr * Math.sin(v) * (1 + 0.4 * a * Math.cos(u))]; };
  }
  function curv(X, u, v, h = 1e-3) {
    const P = (du, dv) => X(u + du * h, v + dv * h), c = P(0, 0), pu = P(1, 0), mu = P(-1, 0), pv = P(0, 1), mv = P(0, -1);
    const Xu = sub(pu, mu).map(t => t / (2 * h)), Xv = sub(pv, mv).map(t => t / (2 * h));
    const Xuu = [0, 1, 2].map(k => (pu[k] - 2 * c[k] + mu[k]) / (h * h)), Xvv = [0, 1, 2].map(k => (pv[k] - 2 * c[k] + mv[k]) / (h * h));
    const pp = P(1, 1), pm = P(1, -1), mp = P(-1, 1), mm = P(-1, -1), Xuv = [0, 1, 2].map(k => (pp[k] - pm[k] - mp[k] + mm[k]) / (4 * h * h));
    const E = dot3(Xu, Xu), F = dot3(Xu, Xv), G = dot3(Xv, Xv), N0 = cross(Xu, Xv), W = Math.hypot(...N0), N = N0.map(t => t / W);
    const L = dot3(Xuu, N), M = dot3(Xuv, N), Nn = dot3(Xvv, N);
    return { K: (L * Nn - M * M) / (E * G - F * F), dA: W, N };
  }
  function totalK(mode, a, Nu = 240, Nv = 120) {
    const X = surfFn(mode, a), vmax = mode === "sph" ? Math.PI : 2 * Math.PI; let pos = 0, neg = 0;
    const du = 2 * Math.PI / Nu, dv = vmax / Nv;
    for (let i = 0; i < Nu; i++) for (let j = 0; j < Nv; j++) { const { K, dA } = curv(X, (i + 0.5) * du, (j + 0.5) * dv); const s = K * dA * du * dv; if (s > 0) pos += s; else neg += s; }
    return { pos, neg, tot: pos + neg };
  }
  return { PHI, hull, edgesOf, defects, solid, faceWalks, components, board, parseWord, glue, surfName, surfFn, curv, totalK, cross, dot3, sub, norm };
})();

document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\cV": "\\htmlClass{sym sym-v}{V}",
    "\\cE": "\\htmlClass{sym sym-ed}{E}",
    "\\cF": "\\htmlClass{sym sym-f}{F}",
    "\\cchi": "\\htmlClass{sym sym-x}{\\chi}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange, arrow } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 2) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const sg = k => k < 0 ? "−" + -k : "" + k;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  let _pp = null, _pt = 0;
  const PAPER = () => { const t = performance.now(); if (!_pp || t - _pt > 400) { _pp = getComputedStyle(document.documentElement).getPropertyValue("--paper").trim() || "#fbf8f1"; _pt = t; } return _pp; };
  const sV = x => `<span style="color:${COL.c1}">V = ${x}</span>`, sE = x => `<span style="color:${COL.c2}">E = ${x}</span>`,
    sF = x => `<span style="color:${COL.c3}">F = ${x}</span>`, sX = x => `<b style="color:${COL.c4}">${x}</b>`;
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.draw(C.ctx, C.w, C.h, 0); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h, dt); } });
    fit(); C.resize(); return C;
  }
  const pos = (cv, e) => { const R = cv.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; };
  // xoay: p ↦ Rx(pitch)·Ry(yaw)·p
  const rot = (p, yaw, pitch) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x = p[0] * cy + p[2] * sy, z1 = -p[0] * sy + p[2] * cy; return [x, p[1] * cp - z1 * sp, p[1] * sp + z1 * cp]; };
  function dragRotate(cv, st, enabled = () => true) {
    let last = null;
    cv.addEventListener("pointerdown", e => { if (!enabled()) return; last = pos(cv, e); st.hold = 1e9; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; });
    cv.addEventListener("pointermove", e => { if (!last) return; const p = pos(cv, e); st.yaw += (p[0] - last[0]) * 0.01; st.pitch = clamp(st.pitch + (p[1] - last[1]) * 0.01, -1.5, 1.5); last = p; });
    const up = () => { if (last) { last = null; st.hold = 1.5; cv.style.cursor = ""; } };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  }
  const shade = (n, L = [-0.4, 0.55, 0.73]) => 0.55 + 0.45 * Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);

  /* ---------- 1. khối đa diện ---------- */
  (() => {
    const st = { yaw: 0.6, pitch: -0.45, hold: 0, t: 0, yaw0: 0.6, pitch0: -0.45, Rs: 1 };
    let S, E, f0, n0, h0, dEye, defDeg;
    const slider = $("w1-t");
    function load(name) {
      S = EC.solid(name); E = EC.edgesOf(S.F);
      defDeg = EC.defects(S.P, S.F).reduce((a, b) => a + b, 0) * 180 / PI;
      S.N = S.F.map(f => { const c = [0, 0, 0]; f.forEach(i => { for (let k = 0; k < 3; k++) c[k] += S.P[i][k] / f.length; });
        let n = EC.norm(EC.cross(EC.sub(S.P[f[1]], S.P[f[0]]), EC.sub(S.P[f[2]], S.P[f[0]]))); if (S.convex && EC.dot3(n, c) < 0) n = n.map(x => -x); return { c, n }; });
      const dir = EC.norm([0.25, 0.45, 0.86]); let best = -1;
      S.F.forEach((f, i) => { const sc = f.length * 10 + EC.dot3(S.N[i].n, dir); if (S.convex && sc > best) { best = sc; f0 = i; } });
      if (S.convex) { n0 = S.N[f0].n; h0 = EC.dot3(n0, S.N[f0].c);
        // mắt đặt trên trục qua tâm mặt f0, ngoài mặt phẳng của f0 nhưng còn trong mặt phẳng của mọi mặt khác
        let dMax = Infinity; S.N.forEach((o, j) => { const c = EC.dot3(n0, o.n); if (j !== f0 && c > 1e-6) dMax = Math.min(dMax, EC.dot3(o.n, o.c) / c); });
        dEye = Math.min(h0 + 0.8 * (dMax - h0), 3); }
      slider.disabled = !S.convex; if (!S.convex) { slider.value = 0; st.t = 0; $("w1-t-out").textContent = "—"; }
    }
    load("tet");
    btnGroup("#w-poly [data-p]", "p", v => load(v));
    bindRange("w1-t", v => (v === 0 ? "0" : Math.round(v * 100) + "%"), v => { if (st.t === 0 && v > 0) { st.yaw0 = st.yaw; st.pitch0 = st.pitch; } st.t = v; });
    const cv = $("poly-cv");
    dragRotate(cv, st, () => st.t === 0);
    canvas("poly-cv", [320, 380], {
      step(dt) { if (st.t === 0) { if (st.hold > 0) st.hold -= dt; else st.yaw += dt * 0.35; st.yaw0 = st.yaw; st.pitch0 = st.pitch; } },
      draw(ctx, w, h, dt) {
        const e1 = smooth(st.t / 0.4), e2 = smooth((st.t - 0.3) / 0.7);
        let yaw = st.yaw, pitch = st.pitch;
        if (st.t > 0 && S.convex) {
          const yT = Math.atan2(-n0[0], n0[2]), z1 = -n0[0] * Math.sin(yT) + n0[2] * Math.cos(yT), pT = Math.atan2(n0[1], z1);
          let dy = yT - st.yaw0; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
          yaw = st.yaw0 + dy * e1; pitch = st.pitch0 + (pT - st.pitch0) * e1;
        }
        const D0 = 6, D = 1 / lerp(1 / D0, 1 / (S.convex ? dEye : D0), e2);
        const R = S.P.map(p => rot(p, yaw, pitch)), Q = R.map(p => { const k = D / (D - p[2]); return [p[0] * k, p[1] * k]; });
        const target = Math.max(...Q.map(q => Math.hypot(q[0], q[1])));
        st.Rs = dt ? st.Rs + (target - st.Rs) * Math.min(1, dt * 6) : target;
        const cx = w / 2, cy = h / 2, s = Math.min(w, h) * 0.42 / st.Rs, X = q => [cx + q[0] * s, cy - q[1] * s];
        const P2 = Q.map(X);
        // cạnh khuất: nét đứt mờ
        ctx.setLineDash([4, 4]); ctx.strokeStyle = rgba(COL.c2, 0.35 + 0.4 * e2); ctx.lineWidth = 1.2;
        ctx.beginPath(); E.forEach(([a, b]) => { ctx.moveTo(...P2[a]); ctx.lineTo(...P2[b]); }); ctx.stroke(); ctx.setLineDash([]);
        const order = S.F.map((f, i) => [i, f.reduce((a, v) => a + R[v][2], 0) / f.length]).sort((a, b) => a[1] - b[1]);
        const fillA = lerp(0.9, 0.16, e2);
        for (const [i] of order) {
          const f = S.F[i], nr = rot(S.N[i].n, yaw, pitch), b = shade(nr);
          if (S.convex && e2 < 0.02 && nr[2] < -0.02 && D > 3) continue;
          ctx.beginPath(); f.forEach((v, k) => k ? ctx.lineTo(...P2[v]) : ctx.moveTo(...P2[v])); ctx.closePath();
          ctx.fillStyle = PAPER(); ctx.globalAlpha = fillA; ctx.fill();
          ctx.fillStyle = i === f0 && e2 > 0 ? rgba(COL.c4, 0.10) : rgba(COL.c3, 0.10 + 0.22 * b); ctx.fill(); ctx.globalAlpha = 1;
          ctx.strokeStyle = COL.c2; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.stroke();
        }
        if (e2 > 0) { ctx.strokeStyle = rgba(COL.c2, e2); ctx.lineWidth = 2; ctx.beginPath(); E.forEach(([a, b]) => { ctx.moveTo(...P2[a]); ctx.lineTo(...P2[b]); }); ctx.stroke(); }
        P2.forEach((p, i) => { if (!S.convex || e2 > 0.02 || R[i][2] > -0.05 || D <= 3) { ctx.beginPath(); ctx.arc(p[0], p[1], 3.6, 0, TAU); ctx.fillStyle = COL.c1; ctx.fill(); } });
        if (e2 > 0.6) label(ctx, "mặt ta nhìn qua trở thành mặt ngoài", 12, h - 12, { size: 12, color: COL.c4, weight: 700 });
        const V = S.P.length, Ec = E.length, F = S.F.length, chi = V - Ec + F;
        setHTML($("w1-stat"), `${sV(V)} · ${sE(Ec)} · ${sF(F)} · V − E + F = ${sX(sg(chi))}<br>tổng góc khuyết = ${vn(defDeg, 0)}° = ${chi === 0 ? "0" : (2 * chi === 1 ? "" : sg(2 * chi)) + "π"}`);
      },
    });
  })();

  /* ---------- 2. đồ thị phẳng ---------- */
  (() => {
    const cv = $("graph-cv");
    let pts = [], edges = [], hist = [], drag = null, flash = null, W = 1, H = 1;
    const P = () => pts.map(p => [p[0] * W, p[1] * H]);
    const save = () => { hist.push(JSON.stringify([pts, edges])); if (hist.length > 80) hist.shift(); };
    const near = (p, r) => { const Q = P(); let best = -1, bd = r; Q.forEach((q, i) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; best = i; } }); return best; };
    const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const segX = (a, b, c, d) => { const d1 = cr(c, d, a), d2 = cr(c, d, b), d3 = cr(a, b, c), d4 = cr(a, b, d); return (d1 > 0) !== (d2 > 0) && (d3 > 0) !== (d4 > 0) && d1 * d2 < 0 && d3 * d4 < 0; };
    const segDist = (p, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], t = clamp(((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy), 0, 1); return Math.hypot(p[0] - a[0] - t * vx, p[1] - a[1] - t * vy); };
    function edgeOk(a, b, Q, extra) {
      if (a === b) return "trùng đỉnh"; if (edges.some(([u, v]) => (u === a && v === b) || (u === b && v === a))) return "cạnh này đã có";
      const A = Q[a], B = Q[b];
      for (const [u, v] of edges) { if (u === a || u === b || v === a || v === b) continue; if (segX(A, B, Q[u], Q[v])) return "cạnh mới cắt một cạnh cũ"; }
      for (let i = 0; i < Q.length; i++) if (i !== a && i !== b && segDist(Q[i], A, B) < 9) return "cạnh mới đi sát qua một đỉnh khác";
      // hai cạnh chung đỉnh mà chồng lên nhau
      for (const [u, v] of edges) { const o = u === a ? v : v === a ? u : u === b ? v : v === b ? u : -1; if (o < 0) continue; const s = (u === a || v === a) ? A : B;
        const d1 = [Q[o][0] - s[0], Q[o][1] - s[1]], d2 = [(s === A ? B : A)[0] - s[0], (s === A ? B : A)[1] - s[1]];
        if (Math.abs(Math.atan2(d1[0] * d2[1] - d1[1] * d2[0], d1[0] * d2[0] + d1[1] * d2[1])) < 0.08) return "cạnh mới chồng lên cạnh cũ"; }
      return null;
    }
    function vertexOk(p, Q) {
      if (p[0] < 14 || p[1] < 14 || p[0] > W - 14 || p[1] > H - 14) return "quá sát mép";
      if (Q.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 20)) return "quá sát một đỉnh khác";
      if (edges.some(([u, v]) => segDist(p, Q[u], Q[v]) < 10)) return "đỉnh nằm trên một cạnh";
      return null;
    }
    const say = m => { flash = { m, t: 1.8 }; };
    cv.addEventListener("pointerdown", e => { const p = pos(cv, e), i = near(p, 14); drag = { from: i, start: p, cur: p }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => { if (drag) drag.cur = pos(cv, e); });
    cv.addEventListener("pointerup", e => {
      if (!drag) return; const p = pos(cv, e), moved = Math.hypot(p[0] - drag.start[0], p[1] - drag.start[1]) > 8, Q = P();
      if (drag.from >= 0 && moved) {
        const j = near(p, 16);
        if (j >= 0) { const er = edgeOk(drag.from, j, Q); if (er) say(er); else { save(); edges.push([drag.from, j]); } }
        else { const er = vertexOk(p, Q); if (er) say(er); else { const Q2 = [...Q, p]; pts.push([p[0] / W, p[1] / H]); const er2 = edgeOk(drag.from, pts.length - 1, Q2);
          if (er2) { pts.pop(); say(er2); } else { pts.pop(); save(); pts.push([p[0] / W, p[1] / H]); edges.push([drag.from, pts.length - 1]); } } }
      } else if (drag.from < 0 && !moved) { const er = vertexOk(p, Q); if (er) say(er); else { save(); pts.push([p[0] / W, p[1] / H]); } }
      drag = null;
    });
    const PRE = {
      tree: { p: [[0.5, 0.2], [0.3, 0.45], [0.7, 0.45], [0.18, 0.75], [0.4, 0.75], [0.62, 0.75], [0.85, 0.72]], e: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]] },
      cube: { p: [[0.22, 0.1], [0.78, 0.1], [0.78, 0.9], [0.22, 0.9], [0.4, 0.34], [0.6, 0.34], [0.6, 0.66], [0.4, 0.66]], e: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]] },
      wheel: { p: [[0.5, 0.5], ...[0, 1, 2, 3, 4, 5].map(k => [0.5 + 0.3 * Math.cos(k * PI / 3) * 0.75, 0.5 + 0.4 * Math.sin(k * PI / 3)])], e: [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6]] },
      two: { p: [[0.15, 0.3], [0.38, 0.25], [0.28, 0.72], [0.58, 0.3], [0.88, 0.3], [0.88, 0.75], [0.58, 0.75], [0.73, 0.52]], e: [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 6], [6, 3], [3, 7]] },
    };
    btnGroup("#w-graph [data-g]", "g", v => { save(); pts = PRE[v].p.map(p => [...p]); edges = PRE[v].e.map(e => [...e]); });
    $("w2-undo").addEventListener("click", () => { if (hist.length) [pts, edges] = JSON.parse(hist.pop()); });
    $("w2-clear").addEventListener("click", () => { save(); pts = []; edges = []; });
    pts = PRE.cube.p.map(p => [...p]); edges = PRE.cube.e.map(e => [...e]);
    const FC = () => [COL.c1, COL.c3, COL.c4, COL.c5, COL.gold, COL.c2, COL.red];
    canvas("graph-cv", [340, 380], {
      step(dt) { if (flash && (flash.t -= dt) <= 0) flash = null; },
      draw(ctx, w, h) {
        W = w; H = h; const Q = P(), walks = EC.faceWalks(Q, edges), bounded = walks.filter(x => x.A > 1e-6).sort((a, b) => b.A - a.A);
        bounded.forEach((f, k) => { ctx.beginPath(); f.w.forEach((v, i) => i ? ctx.lineTo(...Q[v]) : ctx.moveTo(...Q[v])); ctx.closePath();
          ctx.fillStyle = PAPER(); ctx.fill(); ctx.fillStyle = rgba(FC()[k % 7], 0.2); ctx.fill(); });
        ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.6; ctx.lineCap = "round"; ctx.beginPath(); edges.forEach(([a, b]) => { ctx.moveTo(...Q[a]); ctx.lineTo(...Q[b]); }); ctx.stroke();
        if (drag && drag.from >= 0) { ctx.setLineDash([5, 4]); ctx.strokeStyle = COL.muted; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(...Q[drag.from]); ctx.lineTo(...drag.cur); ctx.stroke(); ctx.setLineDash([]); }
        Q.forEach(q => { ctx.beginPath(); ctx.arc(q[0], q[1], 6, 0, TAU); ctx.fillStyle = COL.c1; ctx.fill(); ctx.strokeStyle = PAPER(); ctx.lineWidth = 1.5; ctx.stroke(); });
        if (!pts.length) label(ctx, "bấm vào đây để đặt đỉnh đầu tiên", w / 2, h / 2, { align: "center", size: 14, color: COL.muted });
        if (flash) label(ctx, "✗ " + flash.m, 12, h - 12, { size: 13, weight: 700, color: COL.red });
        const V = pts.length, E = edges.length, F = bounded.length + 1, C = EC.components(V, edges);
        setHTML($("w2-stat"), V ? `${sV(V)} · ${sE(E)} · ${sF(F)} · ${C} mảnh · V − E + F = ${sX(V - E + F)}${C > 1 ? ` = 1 + ${C}` : ""}` : "chưa có đỉnh nào");
      },
    });
  })();

  /* ---------- 3. tấm ván g lỗ ---------- */
  (() => {
    const st = { yaw: -0.5, pitch: -0.75, hold: 0 };
    let g = 1, n = 1, def = false, B = EC.board(1, 1);
    const re = () => { B = EC.board(g, n); };
    btnGroup("#w-surf [data-s]", "s", v => { g = +v; re(); });
    bindRange("w3-n", v => v + "×" + v, v => { n = v; re(); });
    const bt = $("w3-def"); bt.addEventListener("click", () => { def = !def; bt.classList.toggle("on", def); });
    dragRotate($("surf-cv"), st);
    canvas("surf-cv", [300, 360], {
      step(dt) { if (st.hold > 0) st.hold -= dt; else st.yaw += dt * 0.25; },
      draw(ctx, w, h) {
        const sc = 1 / Math.max(B.W, 3) * 2.1, off = [B.W / 2, B.H / 2, 0.5], D = 7;
        const T = p => rot([(p[0] - off[0]) * sc, (p[1] - off[1]) * sc, (p[2] - off[2]) * sc * 0.5], st.yaw, st.pitch);
        const s = Math.min(w * 0.36, h * 0.52), Pj = p => { const k = D / (D - p[2]); return [w / 2 + p[0] * k * s, h / 2 - p[1] * k * s]; };
        const items = [];
        const zc = new Array(B.fl.length).fill(null);
        for (const [ci, c] of B.fl.entries()) {
          const nr = rot(EC.norm([c.q.n[0] * 0.5, c.q.n[1] * 0.5, c.q.n[2]]), st.yaw, st.pitch), cs = c.cs.map(T), ctr = cs.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4, a[2] + p[2] / 4], [0, 0, 0]);
          const view = [-ctr[0], -ctr[1], D - ctr[2]]; if (EC.dot3(nr, view) <= 0) continue;
          items.push({ z: ctr[2], cs, nr }); zc[ci] = ctr[2];
        }
        if (def) B.defs.forEach(([p, d, inc]) => { const zs = inc.map(i => zc[i]).filter(z => z !== null); if (zs.length) items.push({ z: Math.max(...zs) + 1e-4, dot: T(p), d }); });
        items.sort((a, b) => a.z - b.z);
        for (const it of items) {
          if (it.dot) { const [x, y] = Pj(it.dot); ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fillStyle = it.d > 0 ? COL.red : COL.c1; ctx.fill(); ctx.strokeStyle = PAPER(); ctx.lineWidth = 1.2; ctx.stroke(); continue; }
          const P2 = it.cs.map(Pj); ctx.beginPath(); P2.forEach((p, k) => k ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath();
          ctx.fillStyle = PAPER(); ctx.fill(); ctx.fillStyle = rgba(COL.c3, 0.08 + 0.32 * shade(it.nr)); ctx.fill();
          ctx.strokeStyle = rgba(COL.c2, n > 3 ? 0.55 : 0.8); ctx.lineWidth = n > 3 ? 0.8 : 1.2; ctx.stroke();
        }
        const chi = B.V - B.E + B.F;
        setHTML($("w3-stat"), `${sV(B.V)} · ${sE(B.E)} · ${sF(B.F)} · χ = ${sX(sg(chi))} = 2 − 2·${g}` + (def ? `<br>tổng góc khuyết = ${vn(B.defSum * 180 / PI, 0)}° = 2π·(${sg(chi)})` : ""));
      },
    });
  })();

  /* ---------- 4. dán cạnh đa giác ---------- */
  (() => {
    let cur = null, err = null;
    const inp = $("w4-word");
    function go(word, fromPreset) {
      const p = EC.parseWord(word); if (p.err) { err = p.err; cur = null; return; }
      err = null; const G = EC.glue(p.t); cur = { t: p.t, G, name: EC.surfName(G.chi, G.orient, G.b) };
      if (!fromPreset) document.querySelectorAll("#w-glue [data-w]").forEach(b => b.classList.remove("on"));
    }
    btnGroup("#w-glue [data-w]", "w", v => { inp.value = v; go(v, true); });
    $("w4-go").addEventListener("click", () => go(inp.value));
    inp.addEventListener("keydown", e => { if (e.key === "Enter") go(inp.value); });
    go("a b a' b'", true);
    canvas("glue-cv", [330, 360], {
      draw(ctx, w, h) {
        if (!cur) { label(ctx, err || "", w / 2, h / 2, { align: "center", size: 14, color: COL.red, weight: 700 }); setHTML($("w4-stat"), `<span style="color:${COL.red}">${err}</span>`); return; }
        const { t, G } = cur, n = t.length, R = Math.min(w * 0.36, h * 0.36), cx = w / 2, cy = h / 2 + 4;
        const ang = i => -PI / 2 - PI / n + TAU * i / n, V = i => [cx + R * Math.cos(ang(i)), cy + R * Math.sin(ang(i))];
        const letters = [...new Set(t.map(x => x.l))], LC = [COL.c1, COL.c2, COL.c3, COL.c4, COL.c5, COL.gold, COL.red, COL.muted];
        const VC = [COL.red, COL.ink, COL.c5, COL.gold, COL.c4, COL.c1, COL.c3, COL.c2];
        ctx.beginPath(); for (let i = 0; i < n; i++) i ? ctx.lineTo(...V(i)) : ctx.moveTo(...V(i)); ctx.closePath(); ctx.fillStyle = rgba(COL.c3, 0.1); ctx.fill();
        label(ctx, "1 ô", cx, cy + 5, { align: "center", size: 14, color: COL.c3, weight: 700 });
        for (let i = 0; i < n; i++) {
          const a = V(i), b = V((i + 1) % n), x = t[i], isFree = G.free.includes(i), col = isFree ? COL.muted : LC[letters.indexOf(x.l) % LC.length];
          ctx.strokeStyle = col; ctx.lineWidth = isFree ? 2 : 3.2; if (isFree) ctx.setLineDash([6, 5]);
          ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); ctx.setLineDash([]);
          const [s, e] = x.inv ? [b, a] : [a, b], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = e[0] - s[0], dy = e[1] - s[1], L = Math.hypot(dx, dy);
          if (!isFree) { arrow(ctx, mx - dx / L * 9, my - dy / L * 9, dx / L * 18, dy / L * 18, col, 3, 10); if (L > 70) arrow(ctx, mx + dx / L * 10, my + dy / L * 10, dx / L * 14, dy / L * 14, col, 3, 10); }
          const ox = (mx - cx) / R, oy = (my - cy) / R;
          label(ctx, isFree ? "biên" : x.l + (x.inv ? "⁻¹" : ""), mx + ox * 24, my + oy * 24 + 5, { align: "center", size: 15, weight: 700, color: col, italic: !isFree });
        }
        for (let i = 0; i < n; i++) { const p = V(i); ctx.beginPath(); ctx.arc(p[0], p[1], 7.5, 0, TAU); ctx.fillStyle = VC[G.cls[i] % VC.length]; ctx.fill(); ctx.strokeStyle = PAPER(); ctx.lineWidth = 2; ctx.stroke(); }
        setHTML($("w4-stat"), `${sV(G.V)} · ${sE(G.E)} · ${sF(1)} · χ = ${sX(sg(G.chi))} · ${G.orient ? "định hướng được" : "<b>không</b> định hướng được"} · ${G.b ? G.b + " đường biên" : "kín"} → <b>${cur.name}</b>`);
      },
    });
  })();

  /* ---------- 5. Gauss–Bonnet ---------- */
  (() => {
    const st = { yaw: 0.4, pitch: -1.05, hold: 0 };
    let mode = "sph", a = 0.5, mesh = null, tot = null, dirty = true;
    function build() {
      const X = EC.surfFn(mode, a), Nu = 64, Nv = mode === "sph" ? 32 : 28, vmax = mode === "sph" ? PI : TAU, G = [];
      for (let i = 0; i <= Nu; i++) { const row = []; for (let j = 0; j <= Nv; j++) row.push(X(TAU * i / Nu, vmax * j / Nv)); G.push(row); }
      const ref = mode === "sph" ? EC.curv(X, 0.3, PI / 2) : EC.curv(X, 0.3, 0), refP = X(...(mode === "sph" ? [0.3, PI / 2] : [0.3, 0]));
      const sgn = mode === "sph" ? Math.sign(EC.dot3(ref.N, refP)) : Math.sign(EC.dot3(ref.N, [Math.cos(0.3), Math.sin(0.3), 0]));
      const cells = [];
      for (let i = 0; i < Nu; i++) for (let j = 0; j < Nv; j++) { const c = EC.curv(X, TAU * (i + 0.5) / Nu, vmax * (j + 0.5) / Nv);
        cells.push({ q: [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]], K: c.K, n: c.N.map(x => x * sgn) }); }
      mesh = cells; tot = EC.totalK(mode, a); dirty = false;
    }
    btnGroup("#w-gb [data-m]", "m", v => { mode = v; dirty = true; st.pitch = v === "tor" ? -0.62 : -1.05; });
    bindRange("w5-a", v => vn(v, 2), v => { a = v; dirty = true; });
    dragRotate($("gb-cv"), st);
    canvas("gb-cv", [300, 360], {
      step(dt) { if (st.hold > 0) st.hold -= dt; else st.yaw += dt * 0.3; },
      draw(ctx, w, h) {
        if (dirty) build();
        const D = 7, s = Math.min(w * 0.3, h * 0.36) * (mode === "sph" ? 1 : 0.9), Pj = p => { const k = D / (D - p[2]); return [w / 2 + p[0] * k * s, h / 2 - p[1] * k * s]; };
        const cz = Math.cos(st.yaw), sz = Math.sin(st.yaw), tilt = p => rot([p[0] * cz - p[1] * sz, p[0] * sz + p[1] * cz, p[2]], 0, st.pitch);
        const items = [];
        for (const c of mesh) { const nr = tilt(c.n), q = c.q.map(tilt), z = (q[0][2] + q[1][2] + q[2][2] + q[3][2]) / 4;
          const ctr = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2, z]; if (EC.dot3(nr, [-ctr[0], -ctr[1], D - z]) <= 0) continue; items.push({ z, q, nr, K: c.K }); }
        items.sort((u, v) => u.z - v.z);
        for (const it of items) { const P2 = it.q.map(Pj); ctx.beginPath(); P2.forEach((p, k) => k ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath();
          const k = Math.tanh(it.K / 2.2), b = shade(it.nr);
          ctx.fillStyle = PAPER(); ctx.fill(); ctx.fillStyle = rgba(COL.ink, 0.22 * (1 - b)); ctx.fill();
          ctx.fillStyle = rgba(k >= 0 ? COL.c2 : COL.c1, 0.12 + 0.75 * Math.abs(k)); ctx.fill();
          ctx.strokeStyle = rgba(COL.ink, 0.07); ctx.lineWidth = 0.6; ctx.stroke(); }
        const T = tot, f = x => vn(x / TAU, 2).replace("−0,00", "0,00");
        setHTML($("w5-stat"), `∬K dA / 2π = ${sX(f(T.tot))} · phần dương <span style="color:${COL.c2}">+${f(T.pos)}</span> · phần âm <span style="color:${COL.c1}">${f(T.neg)}</span> · χ = ${mode === "sph" ? 2 : 0}`);
      },
    });
  })();

  /* ---------- 6. trường vectơ ---------- */
  (() => {
    const cv = $("field-cv"), TY = { src: [1, 0], snk: [1, PI], vor: [1, PI / 2], sad: [-1, 0] };
    let kind = "src", S = [], loop = [0.36, 0.5], rad = 70, drag = null, W = 1, H = 1;
    btnGroup("#w-field [data-k]", "k", v => kind = v);
    bindRange("w6-r", v => v + " px", v => rad = v);
    $("w6-undo").addEventListener("click", () => S.pop());
    S = [{ x: 0.36, y: 0.5, k: "src" }, { x: 0.66, y: 0.42, k: "sad" }, { x: 0.8, y: 0.68, k: "vor" }];
    const theta = (x, y) => { let t = 0; for (const s of S) { const [sg2, c] = TY[s.k]; t += sg2 * Math.atan2(-(y - s.y * H), x - s.x * W) + c; } return t; };
    cv.addEventListener("pointerdown", e => { const [x, y] = pos(cv, e); cv.setPointerCapture(e.pointerId);
      if (Math.hypot(x - loop[0] * W, y - loop[1] * H) < 14) { drag = { loop: true }; return; }
      const i = S.findIndex(s => Math.hypot(x - s.x * W, y - s.y * H) < 14); if (i >= 0) { drag = { i }; return; }
      if (S.length < 12) S.push({ x: x / W, y: y / H, k: kind }); drag = null; });
    cv.addEventListener("pointermove", e => { if (!drag) return; const [x, y] = pos(cv, e), X = clamp(x / W, 0.02, 0.98), Y = clamp(y / H, 0.03, 0.97);
      if (drag.loop) loop = [X, Y]; else { S[drag.i].x = X; S[drag.i].y = Y; } });
    const up = () => { drag = null; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    const KC = () => ({ src: COL.c2, snk: COL.c1, vor: COL.c4, sad: COL.c3 });
    canvas("field-cv", [340, 380], {
      draw(ctx, w, h) {
        W = w; H = h; const sp = w < 500 ? 24 : 28;
        for (let y = sp / 2; y < h; y += sp) for (let x = sp / 2; x < w; x += sp) {
          if (S.some(s => Math.hypot(x - s.x * w, y - s.y * h) < 9)) continue;
          const t = theta(x, y), dx = Math.cos(t), dy = -Math.sin(t); arrow(ctx, x - dx * 7, y - dy * 7, dx * 14, dy * 14, rgba(COL.ink, 0.42), 1.2, 4.5);
        }
        const cx = loop[0] * w, cy = loop[1] * h, M = 720; let sum = 0, prev = null, minD = Infinity;
        for (let i = 0; i <= M; i++) { const ph = TAU * i / M, x = cx + rad * Math.cos(ph), y = cy - rad * Math.sin(ph), t = theta(x, y);
          S.forEach(s => { minD = Math.min(minD, Math.hypot(x - s.x * w, y - s.y * h)); });
          if (prev !== null) { let d = t - prev; d = Math.atan2(Math.sin(d), Math.cos(d)); sum += d; } prev = t; }
        const k = Math.round(sum / TAU), bad = minD < 4;
        ctx.strokeStyle = COL.red; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.stroke();
        for (let i = 0; i < 24; i++) { const ph = TAU * i / 24, x = cx + rad * Math.cos(ph), y = cy - rad * Math.sin(ph), t = theta(x, y); arrow(ctx, x, y, Math.cos(t) * 16, -Math.sin(t) * 16, COL.red, 2, 6); }
        ctx.beginPath(); ctx.arc(cx, cy, 5, 0, TAU); ctx.fillStyle = COL.red; ctx.fill();
        for (const s of S) { const x = s.x * w, y = s.y * h, c = KC()[s.k]; ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = PAPER(); ctx.lineWidth = 2; ctx.stroke();
          label(ctx, TY[s.k][0] > 0 ? "+1" : "−1", x, y + 4, { align: "center", size: 10, weight: 700, color: "#fff" }); }
        const nTot = S.reduce((a, s) => a + TY[s.k][0], 0);
        setHTML($("w6-stat"), (bad ? `<span style="color:${COL.red}">vòng đỏ đang đi qua một điểm kỳ dị</span>` : `trong vòng đỏ: mũi tên quay ${sX(sg(k))} vòng`) +
          ` · tổng các điểm đã đặt n = ${sg(nTot)} · điểm ∞: 2 − n = ${sg(2 - nTot)} · cả mặt cầu: ${sX(2)}`);
      },
    });
  })();
});
