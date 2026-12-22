/* ==========================================================
   Khi trực giác đánh lừa — các mô phỏng
   1. Monty Hall          2. ngày sinh        3. chờ xe buýt
   4. bài toán thư ký     5. Bertrand         6. sợi dây quanh quả cầu
   7. kèn Gabriel         8. sắp lại chuỗi    9. nghịch lý Braess
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange, arrow } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const vn = (x, d = 2) => x.toFixed(d).replace(".", ",").replace("-", "−");
  const pct = (x, d = 1) => vn(100 * x, d) + "%";
  const th = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const rnd = Math.random, rint = n => Math.floor(rnd() * n);
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.draw(C.ctx, C.w, C.h, 0); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h, dt); } });
    fit(); C.resize(); return C;
  }
  const pos = (cv, e) => { const R = cv.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; };
  // thanh tỉ lệ nằm ngang có vạch lý thuyết
  function rateBar(ctx, x, y, w, h, val, theo, col, name, txt) {
    ctx.fillStyle = COL.faint; ctx.fillRect(x, y, w, h);
    if (val !== null) { ctx.fillStyle = col; ctx.fillRect(x, y, w * val, h); }
    if (theo !== null) { const tx = x + w * theo; ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(tx, y - 4); ctx.lineTo(tx, y + h + 4); ctx.stroke(); ctx.setLineDash([]); }
    label(ctx, name, x, y - 6, { color: col, size: 12.5, weight: 700 });
    label(ctx, txt, x + w, y - 6, { size: 11.5, align: "right" });
  }

  /* ---------- 1. Monty Hall ---------- */
  (() => {
    const cv = $("monty-cv");
    let n = 3, car = 0, pick = -1, left = -1, opened = new Set(), phase = "pick", won = null, choice = "", auto = false, rects = [];
    const S = { keep: [0, 0], sw: [0, 0] };
    const newRound = () => { car = rint(n); pick = -1; left = -1; opened = new Set(); phase = "pick"; won = null; choice = ""; };
    function host() { left = pick === car ? (() => { let d; do d = rint(n); while (d === pick); return d; })() : car; for (let i = 0; i < n; i++) if (i !== pick && i !== left) opened.add(i); phase = "decide"; }
    function decide(sw) { if (phase !== "decide") return; const fin = sw ? left : pick; won = fin === car; const k = sw ? "sw" : "keep"; S[k][1]++; if (won) S[k][0]++; choice = sw ? "đổi" : "giữ"; phase = "reveal"; if (sw) pick = left; }
    newRound();
    cv.addEventListener("click", e => {
      if (auto) return; const [x, y] = pos(cv, e);
      if (phase === "reveal") { newRound(); return; }
      const i = rects.findIndex(r => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]); if (i < 0) return;
      if (phase === "pick") { pick = i; host(); } else if (phase === "decide") { if (i === left) decide(true); else if (i === pick) decide(false); }
    });
    $("w1-keep").addEventListener("click", () => { if (!auto) decide(false); });
    $("w1-switch").addEventListener("click", () => { if (!auto) decide(true); });
    $("w1-auto").addEventListener("click", e => { auto = !auto; e.target.classList.toggle("on", auto); e.target.textContent = auto ? "Dừng máy" : "Máy chơi"; if (!auto) newRound(); });
    $("w1-reset").addEventListener("click", () => { S.keep = [0, 0]; S.sw = [0, 0]; newRound(); });
    btnGroup("#w-monty [data-n]", "n", v => { n = +v; S.keep = [0, 0]; S.sw = [0, 0]; newRound(); });
    let acc = 0;
    canvas("monty-cv", [340, 360], {
      step(dt) {
        if (!auto) return; acc += dt;
        // vài trăm ván mỗi giây; ván cuối được vẽ ra
        while (acc > 0.004) { acc -= 0.004; newRound(); pick = rint(n); host(); decide((S.keep[1] + S.sw[1]) % 2 === 1); }
      },
      draw(ctx, w, h) {
        const rows = n === 3 ? 1 : 2, cols = n / rows, top = 30, areaH = h * 0.6 - top, gap = 10;
        const dw = Math.min(110, (w - 20 - gap * (cols - 1)) / cols), dh = Math.min(rows === 1 ? 160 : 92, (areaH - gap * (rows - 1)) / rows), x0 = (w - (cols * dw + (cols - 1) * gap)) / 2;
        rects = [];
        for (let i = 0; i < n; i++) {
          const r = Math.floor(i / cols), c = i % cols, x = x0 + c * (dw + gap), y = top + r * (dh + gap); rects.push([x, y, dw, dh]);
          const open = opened.has(i) || phase === "reveal";
          ctx.fillStyle = open ? COL.faint : rgba(COL.c1, 0.16); ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.roundRect(x, y, dw, dh, 8); ctx.fill(); ctx.stroke();
          if (open) { const fs = Math.min(dw, dh) * 0.5; label(ctx, i === car ? "🚗" : "🐐", x + dw / 2, y + dh / 2 + fs * 0.35, { size: fs, align: "center" }); }
          else { label(ctx, String(i + 1), x + dw / 2, y + dh / 2 + 7, { color: COL.c1, size: Math.min(22, dh * 0.3), weight: 700, align: "center" });
            ctx.fillStyle = COL.ink; ctx.beginPath(); ctx.arc(x + dw * 0.86, y + dh * 0.55, 3, 0, TAU); ctx.fill(); }
          if (i === pick) { ctx.strokeStyle = COL.c2; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x - 3, y - 3, dw + 6, dh + 6, 10); ctx.stroke(); }
          if (phase === "decide" && i === left) { ctx.strokeStyle = COL.c4; ctx.lineWidth = 3; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.roundRect(x - 3, y - 3, dw + 6, dh + 6, 10); ctx.stroke(); ctx.setLineDash([]); }
        }
        const msg = auto ? "Máy đang chơi: nửa số ván giữ, nửa số ván đổi" : phase === "pick" ? "Bấm vào một cửa để chọn" :
          phase === "decide" ? (n === 3 ? "Người dẫn chương trình mở một cửa có dê. Giữ cửa cam, hay đổi sang cửa tím?" : "Mở hết cửa có dê, chỉ chừa cửa tím. Giữ hay đổi?") :
          (won ? `Bạn ${choice} và THẮNG. Bấm để chơi ván mới.` : `Bạn ${choice} và thua. Bấm để chơi ván mới.`);
        label(ctx, msg, w / 2, 18, { size: 13, align: "center", weight: 600, color: phase === "reveal" && !auto ? (won ? COL.c3 : COL.red) : COL.ink });
        const by = h * 0.6 + 34, bw = Math.min(w - 40, 520), bx = (w - bw) / 2;
        const r1 = S.keep[1] ? S.keep[0] / S.keep[1] : null, r2 = S.sw[1] ? S.sw[0] / S.sw[1] : null;
        rateBar(ctx, bx, by, bw, 16, r1, 1 / n, COL.c2, "Giữ", S.keep[1] ? `thắng ${th(S.keep[0])}/${th(S.keep[1])} = ${pct(r1)}` : "chưa có ván nào");
        rateBar(ctx, bx, by + 52, bw, 16, r2, (n - 1) / n, COL.c4, "Đổi", S.sw[1] ? `thắng ${th(S.sw[0])}/${th(S.sw[1])} = ${pct(r2)}` : "chưa có ván nào");
        label(ctx, `vạch đứt: lý thuyết (giữ 1/${n}, đổi ${n - 1}/${n})`, bx, by + 92, { size: 11 });
        setHTML($("w1-stat"), `${n} cửa · đổi thắng ${n - 1}/${n} số ván`);
      },
    });
  })();

  /* ---------- 2. ngày sinh ---------- */
  (() => {
    const ML = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MS = []; ML.reduce((a, b, i) => (MS[i] = a, a + b), 0);
    const md = d => { let m = 0; while (m < 11 && d >= MS[m + 1]) m++; return [m, d - MS[m]]; };
    const P = n => { let p = 1; for (let k = 0; k < n; k++) p *= 1 - k / 365; return 1 - p; };
    let people = [], n = 23, emp = null;
    const sync = () => { while (people.length < n) people.push(rint(365)); people.length = n; };
    bindRange("w2-n", v => v + " người", v => { n = v; sync(); emp = null; });
    $("w2-re").addEventListener("click", () => { people = []; sync(); });
    $("w2-many").addEventListener("click", () => { let hit = 0; for (let t = 0; t < 1000; t++) { const s = new Set(); let d = false; for (let i = 0; i < n; i++) { const b = rint(365); if (s.has(b)) { d = true; break; } s.add(b); } if (d) hit++; } emp = [n, hit / 1000]; });
    canvas("bday-cv", [380, 400], {
      draw(ctx, w, h) {
        const cnt = new Array(365).fill(0); people.forEach(d => cnt[d]++);
        const left = 34, cw = (w - left - 8) / 31, ch = Math.min(Math.max(cw, 13), (h * 0.52) / 12), top = 6;
        for (let m = 0; m < 12; m++) {
          label(ctx, "T" + (m + 1), 4, top + m * ch + ch * 0.75, { size: Math.min(10.5, ch * 0.8) });
          for (let d = 0; d < ML[m]; d++) {
            const k = MS[m] + d, x = left + d * cw, y = top + m * ch, c = cnt[k];
            ctx.fillStyle = c >= 2 ? COL.red : c === 1 ? rgba(COL.c1, 0.35) : COL.grid; ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
            if (c >= 2) label(ctx, String(c), x + cw / 2, y + ch * 0.72, { size: Math.min(11, ch * 0.7), align: "center", color: "#fff", weight: 700 });
          }
        }
        const dup = cnt.filter(c => c >= 2).length;
        // đường cong lý thuyết
        const pt = top + 12 * ch + 22, pb = h - 20, pl = left + 10, pr = w - 10, X = k => pl + (k - 1) / 79 * (pr - pl), Y = p => pb - p * (pb - pt);
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; [0, 0.5, 1].forEach(p => { ctx.beginPath(); ctx.moveTo(pl, Y(p)); ctx.lineTo(pr, Y(p)); ctx.stroke(); label(ctx, p * 100 + "%", pl - 6, Y(p) + 4, { size: 10.5, align: "right" }); });
        ctx.strokeStyle = COL.c4; ctx.lineWidth = 2.2; ctx.beginPath(); for (let k = 1; k <= 80; k++) { k > 1 ? ctx.lineTo(X(k), Y(P(k))) : ctx.moveTo(X(k), Y(P(k))); } ctx.stroke();
        [10, 23, 40, 57, 80].forEach(k => label(ctx, String(k), X(k), pb + 14, { size: 10.5, align: "center" }));
        ctx.fillStyle = COL.c4; ctx.beginPath(); ctx.arc(X(n), Y(P(n)), 5, 0, TAU); ctx.fill();
        if (emp && emp[0] === n) { ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X(n), Y(emp[1]), 8, 0, TAU); ctx.stroke();
          label(ctx, "1.000 lớp: " + pct(emp[1]), X(n) + 12, Y(emp[1]) + 18, { size: 11.5, color: COL.c2, weight: 700, align: n > 60 ? "right" : "left" }); }
        label(ctx, "xác suất có ít nhất một cặp trùng", pl + 4, pt - 6, { size: 11 });
        setHTML($("w2-stat"), `${n} người · ${th(n * (n - 1) / 2)} cặp · ${dup ? `<b style="color:${COL.red}">${dup} ngày trùng</b>` : "không ai trùng"} · lý thuyết ${pct(P(n))}`);
      },
    });
  })();

  /* ---------- 3. chờ xe buýt ---------- */
  (() => {
    const SPAN = 240, LONG = 30000, NP = 40000;   // vẽ 4 tiếng đầu, thống kê trên 500 tiếng
    let mode = "reg", buses = [], pax = [], shown = 0, mw = 0, mg = 0, bins = [];
    const B = 20, MAXW = 40;
    function gen() {
      buses = []; if (mode === "reg") { const ph = rnd() * 10; for (let t = ph; t < LONG + 60; t += 10) buses.push(t); }
      else { let t = -10 * Math.log(1 - rnd()); while (t < LONG + 60) { buses.push(t); t += -10 * Math.log(1 - rnd()); } }
      const arr = Array.from({ length: NP }, () => rnd() * LONG).sort((a, b) => a - b);
      pax = []; bins = new Array(B).fill(0); let j = 0, sw = 0;
      for (const a of arr) { while (buses[j] < a) j++; const wt = buses[j] - a; sw += wt; bins[Math.min(B - 1, Math.floor(wt / MAXW * B))]++; if (a < SPAN) pax.push([a, wt]); }
      mw = sw / NP; let gs = 0; for (let i = 1; i < buses.length; i++) gs += buses[i] - buses[i - 1]; mg = gs / (buses.length - 1);
      shown = 0;
    }
    gen();
    btnGroup("#w-bus [data-bus]", "bus", v => { mode = v; gen(); });
    $("w3-re").addEventListener("click", gen);
    canvas("bus-cv", [400, 420], {
      step(dt) { shown = Math.min(pax.length, shown + dt * 120); },
      draw(ctx, w, h) {
        const rows = 4, left = 42, right = w - 10, top = 8, rh = (h * 0.56) / rows, X = m => left + (m % 60) / 60 * (right - left);
        for (let r = 0; r < rows; r++) {
          const y = top + r * rh, base = y + rh * 0.78;
          label(ctx, (7 + r) + "h", 6, base + 4, { size: 11 });
          ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left, base + 0.5); ctx.lineTo(right, base + 0.5); ctx.stroke();
          buses.forEach(b => { if (b >= r * 60 && b < (r + 1) * 60) { const x = X(b); ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y + 3); ctx.lineTo(x, base + 3); ctx.stroke(); } });
        }
        const k = Math.floor(shown);
        for (let i = 0; i < k; i++) {
          const [a, wt] = pax[i], r = Math.floor(a / 60), y = top + r * rh + rh * 0.12 + (i * 37 % 100) / 100 * rh * 0.6, x = X(a), x2 = Math.min(right, x + wt / 60 * (right - left));
          ctx.strokeStyle = rgba(COL.c1, 0.35); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y); ctx.stroke();
          ctx.fillStyle = COL.c1; ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU); ctx.fill();
        }
        const ht = top + rows * rh + 26, hb = h - 22, hl = left, hr = right, mx = Math.max(...bins), bw = (hr - hl) / B;
        bins.forEach((c, i) => { const bh = c / mx * (hb - ht - 6); ctx.fillStyle = rgba(COL.c1, 0.55); ctx.fillRect(hl + i * bw + 1, hb - bh, bw - 2, bh); });
        ctx.strokeStyle = COL.axis; ctx.beginPath(); ctx.moveTo(hl, hb + 0.5); ctx.lineTo(hr, hb + 0.5); ctx.stroke();
        [0, 10, 20, 30, 40].forEach(m => label(ctx, m + "′", hl + m / MAXW * (hr - hl), hb + 14, { size: 10.5, align: "center" }));
        label(ctx, "thời gian chờ của " + th(NP) + " khách trong 500 tiếng (phút)", hl, ht - 8, { size: 11 });
        const xm = hl + Math.min(1, mw / MAXW) * (hr - hl); ctx.strokeStyle = COL.red; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(xm, ht); ctx.lineTo(xm, hb); ctx.stroke();
        let lb = B - 1; while (lb > 0 && bins[lb] / mx < 0.25) lb--; const lxm = Math.max(xm, hl + (lb + 1) * bw);
        if (lxm > xm) { ctx.strokeStyle = COL.red; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xm, ht + 8); ctx.lineTo(lxm + 3, ht + 8); ctx.stroke(); }
        label(ctx, "trung bình " + vn(mw, 1) + "′", lxm + 6, ht + 12, { size: 12, color: COL.red, weight: 700 });
        setHTML($("w3-stat"), `giữa 2 xe: TB ${vn(mg, 1)}′ · khách chờ: TB <b style="color:${COL.red}">${vn(mw, 1)}′</b>`);
      },
    });
  })();

  /* ---------- 4. bài toán thư ký ---------- */
  (() => {
    const N = 100;
    const Pk = k => { if (k === 0) return 1 / N; let s = 0; for (let i = k; i <= N - 1; i++) s += 1 / i; return k / N * s; };
    let k = 37, vals = [], chosen = -1, best = -1, shown = 0, succ = 0, tot = 0;
    function trial() { const v = Array.from({ length: N }, rnd); let mx = -1; for (let i = 0; i < k; i++) mx = Math.max(mx, v[i]); let c = N - 1; for (let i = k; i < N; i++) if (v[i] > mx) { c = i; break; } const b = v.indexOf(Math.max(...v)); return { v, c, b }; }
    function one() { const t = trial(); vals = t.v; chosen = t.c; best = t.b; shown = 0; tot++; if (t.c === t.b) succ++; }
    bindRange("w4-k", v => v + " người", v => { k = v; succ = 0; tot = 0; one(); });
    $("w4-one").addEventListener("click", one);
    $("w4-many").addEventListener("click", () => { for (let i = 0; i < 1000; i++) { const t = trial(); tot++; if (t.c === t.b) succ++; } });
    canvas("sec-cv", [400, 420], {
      step(dt) { shown = Math.min(N, shown + dt * 70); },
      draw(ctx, w, h) {
        const left = 40, right = w - 10, top = 24, bh = h * 0.40, bw = (right - left) / N, s = Math.floor(shown);
        ctx.fillStyle = rgba(COL.muted, 0.12); ctx.fillRect(left, top, k * bw, bh);
        for (let i = 0; i < s; i++) {
          const x = left + i * bw, y = top + bh - vals[i] * bh;
          ctx.fillStyle = i === chosen ? COL.c2 : i < k ? rgba(COL.muted, 0.5) : rgba(COL.c1, 0.55); ctx.fillRect(x + 0.5, y, Math.max(1, bw - 1), vals[i] * bh);
          if (i === best) { ctx.strokeStyle = COL.red; ctx.lineWidth = 2; ctx.strokeRect(x - 1, y - 1, bw + 1, vals[i] * bh + 1); }
        }
        if (s > k) { let mx = 0; for (let i = 0; i < k; i++) mx = Math.max(mx, vals[i]); const y = top + bh - mx * bh; ctx.strokeStyle = COL.c4; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke(); ctx.setLineDash([]); }
        if (s >= N) label(ctx, chosen === best ? "Chọn trúng người giỏi nhất!" : chosen === N - 1 && vals[N - 1] < Math.max(...vals) ? "Trượt: không ai vượt nhóm đầu, đành nhận người cuối" : "Trượt: người được chọn không phải người giỏi nhất", left, 15, { size: 12.5, weight: 700, color: chosen === best ? COL.c3 : COL.red });
        // đường cong P(k)
        const pt = top + bh + 34, pb = h - 22, X = q => left + q / (N - 1) * (right - left), Y = p => pb - p / 0.45 * (pb - pt);
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; [0, 0.2, 0.4].forEach(p => { ctx.beginPath(); ctx.moveTo(left, Y(p)); ctx.lineTo(right, Y(p)); ctx.stroke(); label(ctx, p * 100 + "%", left - 6, Y(p) + 4, { size: 10.5, align: "right" }); });
        ctx.strokeStyle = COL.c4; ctx.lineWidth = 2.2; ctx.beginPath(); for (let q = 0; q < N; q++) q ? ctx.lineTo(X(q), Y(Pk(q))) : ctx.moveTo(X(q), Y(Pk(q))); ctx.stroke();
        const xe = X(N / Math.E); ctx.strokeStyle = rgba(COL.ink, 0.3); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(xe, pt); ctx.lineTo(xe, pb); ctx.stroke(); ctx.setLineDash([]); label(ctx, "n/e", xe + 4, pt + 10, { size: 11 });
        ctx.fillStyle = COL.c4; ctx.beginPath(); ctx.arc(X(k), Y(Pk(k)), 5, 0, TAU); ctx.fill();
        if (tot) { ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X(k), Y(succ / tot), 8, 0, TAU); ctx.stroke(); }
        [0, 25, 50, 75, 99].forEach(q => label(ctx, String(q), X(q), pb + 14, { size: 10.5, align: "center" }));
        label(ctx, w < 520 ? "xác suất chọn trúng, theo số người bỏ qua" : "xác suất chọn trúng người giỏi nhất, theo số người bỏ qua", left + 4, pt - 8, { size: 11 });
        setHTML($("w4-stat"), `bỏ qua ${k} · lý thuyết ${pct(Pk(k))} · thực tế ${tot ? `<b style="color:${COL.c2}">${th(succ)}/${th(tot)} = ${pct(succ / tot)}</b>` : "—"}`);
      },
    });
    one();
  })();

  /* ---------- 5. Bertrand ---------- */
  (() => {
    let m = 0, chords = [], cnt = [0, 0];
    const L3 = Math.sqrt(3);
    function chord() {
      let a, b;
      if (m === 0) { a = rnd() * TAU; b = rnd() * TAU; return [[Math.cos(a), Math.sin(a)], [Math.cos(b), Math.sin(b)]]; }
      let cx, cy;
      if (m === 1) { const t = rnd() * TAU, d = rnd(); cx = d * Math.cos(t); cy = d * Math.sin(t); }
      else { do { cx = 2 * rnd() - 1; cy = 2 * rnd() - 1; } while (cx * cx + cy * cy > 1); }
      const d = Math.hypot(cx, cy), hl = Math.sqrt(1 - d * d), ux = d ? -cy / d : 1, uy = d ? cx / d : 0;
      return [[cx + ux * hl, cy + uy * hl], [cx - ux * hl, cy - uy * hl]];
    }
    btnGroup("#w-bert [data-b]", "b", v => { m = +v; chords = []; cnt = [0, 0]; });
    canvas("bert-cv", [270, 380], {
      step(dt) { if (cnt[1] < 3000) for (let i = 0; i < 8; i++) { const c = chord(), long = Math.hypot(c[0][0] - c[1][0], c[0][1] - c[1][1]) > L3; cnt[1]++; if (long) cnt[0]++; chords.push([c, long]); if (chords.length > 600) chords.shift(); } },
      draw(ctx, w, h) {
        const R = Math.min(w / 4 - 14, h / 2 - 26), c1 = [w / 4, h / 2 + 6], c2 = [3 * w / 4, h / 2 + 6];
        [c1, c2].forEach(c => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(c[0], c[1], R, 0, TAU); ctx.stroke(); });
        ctx.strokeStyle = rgba(COL.ink, 0.25); ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(c2[0], c2[1], R / 2, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        chords.forEach(([c, long]) => { ctx.strokeStyle = long ? rgba(COL.c2, 0.35) : rgba(COL.muted, 0.12); ctx.lineWidth = long ? 1.2 : 1; ctx.beginPath(); ctx.moveTo(c1[0] + c[0][0] * R, c1[1] - c[0][1] * R); ctx.lineTo(c1[0] + c[1][0] * R, c1[1] - c[1][1] * R); ctx.stroke();
          const mx = (c[0][0] + c[1][0]) / 2, my = (c[0][1] + c[1][1]) / 2; ctx.fillStyle = long ? COL.c2 : rgba(COL.muted, 0.6); ctx.fillRect(c2[0] + mx * R - 1, c2[1] - my * R - 1, 2, 2); });
        ctx.strokeStyle = COL.c4; ctx.lineWidth = 2.2; ctx.beginPath(); for (let i = 0; i <= 3; i++) { const a = PI / 2 + i * TAU / 3, x = c1[0] + Math.cos(a) * R, y = c1[1] - Math.sin(a) * R; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        label(ctx, "dây cung", c1[0], 16, { size: 12, align: "center", weight: 600 }); label(ctx, "trung điểm", c2[0], 16, { size: 12, align: "center", weight: 600 });
        const th0 = ["1/3", "1/2", "1/4"][m];
        setHTML($("w5-stat"), `dài hơn cạnh: ${th(cnt[0])}/${th(cnt[1])} = <b style="color:${COL.c2}">${cnt[1] ? pct(cnt[0] / cnt[1]) : "—"}</b> · lý thuyết ${th0}`);
      },
    });
  })();

  /* ---------- 6. sợi dây quanh quả cầu ---------- */
  (() => {
    const OBJ = [[0.033, "quả bóng tennis"], [0.11, "quả bóng đá"], [1, "quả cầu 1 m"], [1e3, "quả đồi 1 km"], [1.737e6, "Mặt Trăng"], [6.371e6, "Trái Đất"], [6.99e7, "Sao Mộc"], [6.96e8, "Mặt Trời"]];
    let R = 6.371e6, d = 1;
    const fmtL = x => x < 1 ? vn(x * 100, 1) + " cm" : x < 1000 ? vn(x, 1) + " m" : th(Math.round(x / 1000)) + " km";
    bindRange("w6-r", v => { R = 10 ** v; const o = OBJ.reduce((a, b) => Math.abs(Math.log10(b[0]) - v) < Math.abs(Math.log10(a[0]) - v) ? b : a); return Math.abs(Math.log10(o[0]) - v) < 0.12 ? o[1] : fmtL(R); }, () => {});
    bindRange("w6-d", v => vn(v, 1) + " m", v => d = v);
    canvas("rope-cv", [330, 330], {
      draw(ctx, w, h) {
        const g = d / TAU, lw = w * 0.5, cx = lw / 2, cy = h / 2 + 8, Rp = Math.min(lw / 2 - 14, h / 2 - 24);
        let sR, sG, ex = false; const s = Rp / (R + g); sR = R * s; sG = g * s; if (sG < 8) { ex = true; sG = 8; sR = Rp - 8; }
        ctx.fillStyle = rgba(COL.c1, 0.18); ctx.strokeStyle = COL.c1; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, Math.max(1, sR), 0, TAU); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.2; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.arc(cx, cy, sR + sG, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        label(ctx, ex ? "khe hở (vẽ phóng to)" : "đúng tỉ lệ", cx, 16, { size: 11.5, align: "center" });
        // nhìn sát, đúng tỉ lệ
        const px0 = lw + 20, px1 = w - 14, gy = h - 40, top = 34, cmPx = (gy - top) / 40, gp = g * 100 * cmPx;
        ctx.fillStyle = rgba(COL.c1, 0.18); ctx.fillRect(px0, gy, px1 - px0, h - gy - 14); ctx.strokeStyle = COL.c1; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px0, gy); ctx.lineTo(px1, gy); ctx.stroke();
        ctx.strokeStyle = COL.c2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px0, gy - gp); ctx.lineTo(px1, gy - gp); ctx.stroke();
        for (let c = 0; c <= 40; c += 5) { const y = gy - c * cmPx; ctx.strokeStyle = COL.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px0, y); ctx.lineTo(px0 + (c % 10 ? 5 : 10), y); ctx.stroke(); if (c % 10 === 0) label(ctx, c + " cm", px0 + 13, y + 4, { size: 10.5 }); }
        // bàn tay: dày khoảng 3 cm, rộng 8 cm, đặt nằm luồn dưới dây
        const hx = (px0 + px1) / 2 + 20, hw = Math.min(8 * cmPx * 2.2, (px1 - px0) * 0.45), hh = 3 * cmPx;
        ctx.fillStyle = rgba(COL.c2, 0.25); ctx.strokeStyle = COL.c2; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(hx - hw / 2, gy - 4 * cmPx - hh, hw, hh, hh / 2); ctx.fill(); ctx.stroke();
        label(ctx, "bàn tay", hx, gy - 4 * cmPx - hh - 5, { size: 10.5, align: "center" });
        label(ctx, "nhìn sát mặt đất (đúng tỉ lệ)", (px0 + px1) / 2, 16, { size: 11.5, align: "center" });
        label(ctx, "khe hở " + vn(g * 100, 1) + " cm", px1 - 2, gy - gp - 6, { size: 12, color: COL.c2, weight: 700, align: "right" });
        setHTML($("w6-stat"), `bán kính ${fmtL(R)} · chu vi ${fmtL(TAU * R)} · nối thêm ${vn(d, 1)} m → khe hở <b style="color:${COL.c2}">${vn(g * 100, 1)} cm</b>`);
      },
    });
  })();

  /* ---------- 7. kèn Gabriel ---------- */
  (() => {
    let lx = 2;
    const V = X => PI * (1 - 1 / X), S = X => { const T = Math.log(X), n = 400; let s = 0; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * T; s += Math.sqrt(1 + Math.exp(-4 * t)); } return TAU * s * T / n; };
    bindRange("w7-x", v => { const X = 10 ** v; return X < 1e4 ? th(Math.round(X)) : "10^" + vn(v, 1); }, v => lx = v);
    canvas("horn-cv", [380, 400], {
      draw(ctx, w, h) {
        const left = 44, right = w - 12, hh = h * 0.45, cy = 10 + hh / 2, R0 = hh / 2 - 6, U = u => left + u / 6 * (right - left);
        // bán kính thật 1/x, nhưng vẽ theo u = log₁₀x với bán kính co lại chậm hơn để thấy hình dáng
        const rad = u => R0 * 10 ** (-u * 0.45);
        for (let pass = 0; pass < 2; pass++) {
          const u1 = pass ? 6 : lx; ctx.beginPath();
          for (let i = 0; i <= 120; i++) { const u = (pass ? lx : 0) + (u1 - (pass ? lx : 0)) * i / 120; i ? ctx.lineTo(U(u), cy - rad(u)) : ctx.moveTo(U(u), cy - rad(u)); }
          for (let i = 120; i >= 0; i--) { const u = (pass ? lx : 0) + (u1 - (pass ? lx : 0)) * i / 120; ctx.lineTo(U(u), cy + rad(u)); }
          ctx.closePath();
          if (pass) { ctx.strokeStyle = rgba(COL.muted, 0.4); ctx.setLineDash([3, 4]); ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]); }
          else { ctx.fillStyle = rgba(COL.c4, 0.18); ctx.fill(); ctx.strokeStyle = COL.c4; ctx.lineWidth = 2; ctx.stroke(); }
        }
        for (let u = 0; u <= lx; u += 0.5) { ctx.strokeStyle = rgba(COL.c4, 0.35); ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(U(u), cy, Math.max(0.5, rad(u) * 0.25), rad(u), 0, 0, TAU); ctx.stroke(); }
        ctx.strokeStyle = COL.c4; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(U(lx), cy, Math.max(0.5, rad(lx) * 0.25), rad(lx), 0, 0, TAU); ctx.stroke();
        for (let u = 0; u <= 6; u++) label(ctx, u < 4 ? th(10 ** u) : "10" + "⁰¹²³⁴⁵⁶"[u], U(u), 10 + hh + 12, { size: 10.5, align: "center" });
        label(ctx, "x (thang logarit)", right, 10 + hh + 26, { size: 10.5, align: "right" });
        // hai đồ thị V và S theo log X
        const rows = [["thể tích V", COL.c1, 4, X => V(X), "π"], ["diện tích S", COL.c2, 90, X => S(X), ""]], pt = 10 + hh + 34, rh = (h - pt - 6) / 2;
        rows.forEach(([nm, col, mx, f, mark], r) => {
          const y0 = pt + r * rh, yb = y0 + rh - 10, Y = v => yb - v / mx * (rh - 22);
          ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left, yb); ctx.lineTo(right, yb); ctx.stroke();
          if (mark) { ctx.strokeStyle = rgba(COL.c1, 0.4); ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(left, Y(PI)); ctx.lineTo(right, Y(PI)); ctx.stroke(); ctx.setLineDash([]); label(ctx, "π", right - 2, Y(PI) - 4, { size: 12, align: "right", color: COL.c1, weight: 700 }); }
          ctx.strokeStyle = rgba(col, 0.3); ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const u = 6 * i / 120; i ? ctx.lineTo(U(u), Y(f(10 ** u))) : ctx.moveTo(U(u), Y(f(10 ** u))); } ctx.stroke();
          ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const u = lx * i / 120; i ? ctx.lineTo(U(u), Y(f(10 ** u))) : ctx.moveTo(U(u), Y(f(10 ** u))); } ctx.stroke();
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(U(lx), Y(f(10 ** lx)), 4.5, 0, TAU); ctx.fill();
          label(ctx, nm, 6, y0 + 14, { color: col, size: 11.5, weight: 700 });
        });
        const X = 10 ** lx;
        setHTML($("w7-stat"), `<span style="color:${COL.c1}">V = ${vn(V(X), 4)}</span> (tiến về π) · <span style="color:${COL.c2}">S = ${vn(S(X), 2)}</span> (không dừng)`);
      },
    });
  })();

  /* ---------- 8. sắp lại chuỗi ---------- */
  (() => {
    const M = 400;
    let T = 1.5, seq = [], nat = [];
    { let s = 0; for (let i = 1; i <= M; i++) { s += (i % 2 ? 1 : -1) / i; nat.push(s); } }
    function build() { seq = []; let p = 1, q = 2, s = 0; for (let i = 0; i < M; i++) { if (s <= T) { s += 1 / p; seq.push([s, "+1/" + p]); p += 2; } else { s -= 1 / q; seq.push([s, "−1/" + q]); q += 2; } } }
    bindRange("w8-t", v => vn(v, 2), v => { T = v; build(); });
    canvas("riem-cv", [360, 380], {
      draw(ctx, w, h) {
        const left = 44, right = w - 10, top = 44, bot = h - 24, lo = Math.min(-0.3, T - 0.6), hi = Math.max(1.5, T + 0.6), X = i => left + i / (M - 1) * (right - left), Y = v => bot - (v - lo) / (hi - lo) * (bot - top);
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; for (let v = Math.ceil(lo); v <= hi; v++) { ctx.beginPath(); ctx.moveTo(left, Y(v)); ctx.lineTo(right, Y(v)); ctx.stroke(); label(ctx, vn(v, 0), left - 6, Y(v) + 4, { size: 10.5, align: "right" }); }
        ctx.strokeStyle = rgba(COL.c1, 0.5); ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(left, Y(Math.LN2)); ctx.lineTo(right, Y(Math.LN2)); ctx.stroke(); ctx.setLineDash([]);
        label(ctx, "ln 2", right - 2, Y(Math.LN2) - 4, { size: 11, align: "right", color: COL.c1 });
        ctx.strokeStyle = rgba(COL.c1, 0.35); ctx.lineWidth = 1.5; ctx.beginPath(); nat.forEach((v, i) => i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v))); ctx.stroke();
        ctx.strokeStyle = COL.c2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(left, Y(T)); ctx.lineTo(right, Y(T)); ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1;
        ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.2; ctx.beginPath(); seq.forEach(([v], i) => i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v))); ctx.stroke();
        label(ctx, "đích", right - 2, Y(T) + 14, { size: 11, align: "right", color: COL.c2, weight: 700 });
        [0, 100, 200, 300, 400].forEach(i => label(ctx, String(i), X(Math.min(M - 1, i)), h - 8, { size: 10.5, align: "center" }));
        label(ctx, "số hạng đã dùng", right, h - 8 - 14, { size: 10.5, align: "right" });
        let txt = "1"; for (let i = 1; i < (w < 520 ? 7 : 14); i++) { const t = seq[i][1]; txt += (t[0] === "+" ? " + " : " − ") + t.slice(1); } txt += " …";
        label(ctx, txt, left, 20, { size: 12.5, weight: 600, color: COL.ink });
        const np = seq.filter(s => s[1][0] === "+").length;
        setHTML($("w8-stat"), `sau ${M} số hạng (${np} dương, ${M - np} âm): tổng = <b style="color:${COL.c2}">${vn(seq[M - 1][0], 4)}</b> · đích ${vn(T, 2)}`);
      },
    });
  })();

  /* ---------- 9. nghịch lý Braess ---------- */
  (() => {
    let br = 0, N = 4000, ph = 0;
    btnGroup("#w-braess [data-br]", "br", v => br = +v);
    bindRange("w9-n", v => th(v) + " xe", v => N = v);
    const eq = () => {
      if (!br) { const t = N / 200 + 45; return { routes: [["SAE", 0.5], ["SBE", 0.5]], f: { SA: N / 2, AE: N / 2, SB: N / 2, BE: N / 2, AB: 0 }, t }; }
      const n = Math.min(N, 4500); return { routes: [["SABE", 1]], f: { SA: N, AE: 0, SB: 0, BE: N, AB: N }, t: 2 * n / 100 };
    };
    canvas("braess-cv", [340, 380], {
      step(dt) { ph += dt; },
      draw(ctx, w, h) {
        const E = eq(), cy = h * 0.47, P = { S: [w * 0.1, cy], E: [w * 0.9, cy], A: [w * 0.5, cy - h * 0.33], B: [w * 0.5, cy + h * 0.33] };
        const cost = { SA: E.f.SA / 100, BE: E.f.BE / 100, AE: 45, SB: 45, AB: 0 };
        const edge = (k, col, lw, dash) => { const a = P[k[0]], b = P[k[1]]; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]); };
        ["SA", "BE"].forEach(k => edge(k, rgba(COL.red, 0.55), 5)); ["AE", "SB"].forEach(k => edge(k, rgba(COL.c3, 0.55), 12));
        if (br) edge("AB", rgba(COL.c4, 0.8), 6); else edge("AB", rgba(COL.muted, 0.35), 2, [5, 5]);
        const lab = (k, txt, dx, dy) => { const a = P[k[0]], b = P[k[1]]; label(ctx, txt, (a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy, { size: 12, align: "center", weight: 600 }); };
        lab("SA", `T/100 = ${vn(cost.SA, 0)}′`, -34, -8); lab("BE", `T/100 = ${vn(cost.BE, 0)}′`, 34, 18); lab("AE", "45′", 26, -8); lab("SB", "45′", -26, 18);
        lab("AB", br ? "0′" : "(đóng)", 26, 4);
        // dòng xe
        const segs = { S: "S", A: "A", B: "B", E: "E" };
        E.routes.forEach(([r, share]) => {
          const legs = []; for (let i = 0; i < r.length - 1; i++) legs.push(r[i] + r[i + 1]);
          const durs = legs.map(k => Math.max(4, cost[k])), tot = durs.reduce((a, b) => a + b, 0), nd = Math.round(N * share / 120);
          for (let j = 0; j < nd; j++) {
            let u = ((ph * 18 + j * tot / nd) % tot), li = 0; while (u > durs[li]) { u -= durs[li]; li++; }
            const k = legs[li], a = P[k[0]], b = P[k[1]], f = u / durs[li];
            ctx.fillStyle = COL.ink; ctx.beginPath(); ctx.arc(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 2.6, 0, TAU); ctx.fill();
          }
        });
        Object.entries(P).forEach(([k, p]) => { ctx.fillStyle = COL.paper || "#fff"; ctx.strokeStyle = COL.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 14, 0, TAU); ctx.fillStyle = k === "S" || k === "E" ? COL.c1 : COL.faint; ctx.fill(); ctx.stroke(); label(ctx, segs[k], p[0], p[1] + 5, { size: 13, weight: 700, align: "center", color: k === "S" || k === "E" ? "#fff" : COL.ink }); });
        label(ctx, w < 520 ? "đỏ: đường hẹp · xanh: đường rộng, luôn 45′" : "đỏ: đường hẹp, càng đông càng chậm · xanh: đường rộng, luôn 45 phút", w / 2, h - 8, { size: 11, align: "center" });
        const t0 = N / 200 + 45, t1 = 2 * Math.min(N, 4500) / 100;
        setHTML($("w9-stat"), `không đường tắt: ${vn(t0, 0)} phút · có đường tắt: <b style="color:${t1 > t0 ? COL.red : COL.c3}">${vn(t1, 0)} phút</b>`);
      },
    });
  })();
});
