/* ==========================================================
   Mã hoá RSA — các mô phỏng
   1. bánh xe nhân modulo n            2. Euclid mở rộng từng bước
   3. vòng lũy thừa a^k mod n           4. phòng thí nghiệm RSA (mã hoá, giải mã, phá khoá)
   5. bình phương liên tiếp             6. nhân thì dễ, phân tích thì khó
   Quy ước màu: công khai xanh dương (c1) · bí mật đỏ (red)
   ========================================================== */
const NT = (() => {
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  // các dòng của Euclid mở rộng: r = x·a + y·n
  function egcd(a, n) {
    const R = [{ r: n, x: 0, y: 1, q: null }, { r: a, x: 1, y: 0, q: null }];
    while (R[R.length - 1].r !== 0) {
      const A = R[R.length - 2], B = R[R.length - 1], q = Math.floor(A.r / B.r);
      R.push({ r: A.r - q * B.r, x: A.x - q * B.x, y: A.y - q * B.y, q });
    }
    return R;
  }
  const inv = (a, n) => { const R = egcd(a, n), g = R[R.length - 2]; return g.r === 1 ? ((g.x % n) + n) % n : null; };
  // lũy thừa modulo; an toàn với n < 9·10^7 (tích < 2^53)
  const mulmod = (a, b, n) => (a * b) % n;
  function powmod(b, e, n) { let r = 1 % n; b %= n; while (e > 0) { if (e & 1) r = mulmod(r, b, n); b = mulmod(b, b, n); e = Math.floor(e / 2); } return r; }
  const powBig = (b, e, n) => { b = BigInt(b) % BigInt(n); e = BigInt(e); n = BigInt(n); let r = 1n; while (e > 0n) { if (e & 1n) r = r * b % n; b = b * b % n; e >>= 1n; } return r; };
  const phi = n => { let c = 0; for (let k = 1; k <= n; k++) if (gcd(k, n) === 1) c++; return c; };
  const isPrime = n => { if (n < 2) return false; if (n % 2 === 0) return n === 2; for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false; return true; };
  // thử chia: trả về [thừa số nhỏ nhất, số phép chia]
  function trial(n) { let c = 1; if (n % 2 === 0) return [2, c]; for (let i = 3; i * i <= n; i += 2) { c++; if (n % i === 0) return [i, c]; } return [n, c]; }
  return { gcd, egcd, inv, powmod, powBig, phi, isPrime, trial };
})();

document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, {
    "\\kn": "\\htmlClass{sym sym-pub}{n}",
    "\\ke": "\\htmlClass{sym sym-pub}{e}",
    "\\kd": "\\htmlClass{sym sym-sec}{d}",
    "\\kp": "\\htmlClass{sym sym-sec}{p}",
    "\\kq": "\\htmlClass{sym sym-sec}{q}",
    "\\kphi": "\\htmlClass{sym sym-sec}{\\varphi}",
  });
  MML.init();

  const { COL, PI, TAU, makeCanvas, register, label, rgba, btnGroup, bindRange, arrow } = FX;
  const $ = id => document.getElementById(id);
  const setHTML = (el, s) => { if (el && el._s !== s) { el._s = s; el.innerHTML = s; } };
  const fitH = (cv, narrow, wide, br = 560) => () => { cv.style.height = (cv.getBoundingClientRect().width < br ? narrow : wide) + "px"; };
  const th = n => (n < 0 ? "−" : "") + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const sg = n => (n < 0 ? "−" : "") + Math.abs(n);   // số có dấu trừ chuẩn, không tách nghìn
  const rnd = Math.random, rint = n => Math.floor(rnd() * n);
  const SUP = s => String(s).replace(/[0-9−-]/g, c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c] || "⁻");
  function canvas(id, sizes, opts) {
    const cv = $(id), C = makeCanvas(cv), fit = fitH(cv, ...sizes);
    register(cv, { resize: () => { fit(); C.resize(); opts.draw(C.ctx, C.w, C.h, 0); }, step(dt) { opts.step && opts.step(dt); C.ctx.clearRect(0, 0, C.w, C.h); opts.draw(C.ctx, C.w, C.h, dt); } });
    fit(); C.resize(); return C;
  }
  // xuống dòng theo từ cho chuỗi dài trên canvas
  function wrap(ctx, words, maxW, size) {
    ctx.font = `400 ${size}px ${FX.FONT}`; const lines = []; let cur = "";
    for (const w of words) { const t = cur ? cur + " " + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur); return lines;
  }
  // vòng tròn các số dư 0..n−1, 0 ở đỉnh, đi theo chiều kim đồng hồ
  function ring(cx, cy, R, n) { return k => [cx + R * Math.sin(TAU * k / n), cy - R * Math.cos(TAU * k / n)]; }
  function chord(ctx, A, B, col, lw, r0) {
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy); if (L < 1) return;
    const ux = dx / L, uy = dy / L; arrow(ctx, A[0] + ux * r0, A[1] + uy * r0, dx - 2 * ux * r0, dy - 2 * uy * r0, col, lw, 7);
  }
  function selfLoop(ctx, P, cx, cy, col, lw) {
    const dx = P[0] - cx, dy = P[1] - cy, L = Math.hypot(dx, dy) || 1;
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(P[0] - dx / L * 11, P[1] - dy / L * 11, 6.5, 0, TAU); ctx.stroke();
  }

  /* ---------- 1. bánh xe nhân ---------- */
  (() => {
    let n = 12, a = 5;
    const aEl = $("w1-a");
    bindRange("w1-n", v => v, v => { n = v; aEl.max = n - 1; if (a > n - 1) { aEl.value = n - 1; } aEl.dispatchEvent(new Event("input")); });
    bindRange("w1-a", v => v, v => { a = Math.min(v, n - 1); });
    canvas("wheel-cv", [380, 420], {
      draw(ctx, w, h) {
        const narrow = w < 520, top = 24, bot = 46, R = Math.min(w / 2 - 26, (h - top - bot) / 2 - 18), cx = w / 2, cy = top + 18 + R;
        const P = ring(cx, cy, R, n), g = NT.gcd(a, n), ok = g === 1, ai = ok ? NT.inv(a, n) : null;
        const hit = new Array(n).fill(0); for (let k = 0; k < n; k++) hit[(a * k) % n]++;
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
        const base = ok ? rgba(COL.c1, 0.5) : rgba(COL.c2, 0.55);
        for (let k = 0; k < n; k++) {
          const t = (a * k) % n;
          if (k === ai) continue;
          if (t === k) selfLoop(ctx, P(k), cx, cy, base, 1.3); else chord(ctx, P(k), P(t), base, 1.3, 6);
        }
        if (ok) { if (ai === 1) selfLoop(ctx, P(1), cx, cy, COL.c3, 2.6); else chord(ctx, P(ai), P(1), COL.c3, 2.6, 7); }
        const fs = n > 30 ? 10.5 : 11.5;
        for (let k = 0; k < n; k++) {
          const [x, y] = P(k), empty = hit[k] === 0, isInv = k === ai;
          ctx.beginPath(); ctx.arc(x, y, isInv ? 6 : 4.5, 0, TAU);
          if (empty) { ctx.fillStyle = COL.grid; ctx.fill(); ctx.strokeStyle = COL.red; ctx.lineWidth = 1.6; ctx.stroke(); }
          else { ctx.fillStyle = isInv ? COL.c3 : k === 1 ? COL.ink : COL.c1; ctx.fill(); }
          const dx = x - cx, dy = y - cy, L = Math.hypot(dx, dy) || 1;
          label(ctx, String(k), x + dx / L * 15, y + dy / L * 15 + 4, { size: fs, align: "center", color: isInv ? COL.c3 : empty ? COL.red : COL.muted, weight: isInv || k === 1 ? 700 : 400 });
        }
        label(ctx, `nhân với ${a} modulo ${n}`, w / 2, 16, { size: 13, align: "center", weight: 600, color: COL.ink });
        const empties = hit.map((c, k) => c ? null : k).filter(x => x !== null);
        let msg, col;
        if (ok) { msg = `${a} · ${ai} = ${a * ai} ≡ 1 (mod ${n}), nên ${a}${SUP(-1)} ≡ ${ai}`; col = COL.c3; }
        else { const img = [...new Set([...Array(n).keys()].map(k => (a * k) % n))].sort((x, y) => x - y);
          const list = img.length <= 8 ? img.join(", ") : img.slice(0, 6).join(", ") + ", …";
          msg = narrow ? `gcd = ${g}: chỉ tới ${list}` : `gcd(${a}, ${n}) = ${g}: chỉ tới được ${list}; không tới được 1`; col = COL.red; }
        label(ctx, msg, w / 2, h - 26, { size: narrow ? 11.5 : 13, align: "center", weight: 600, color: col });
        label(ctx, ok ? "mỗi điểm nhận đúng một mũi tên: hoán vị" : `${empties.length} điểm không ai tới (vòng rỗng)`, w / 2, h - 8, { size: 11.5, align: "center" });
        setHTML($("w1-stat"), ok ? `gcd(${a}, ${n}) = 1 · nghịch đảo ${ai}` : `gcd(${a}, ${n}) = ${g} · không có nghịch đảo`);
      },
    });
  })();

  /* ---------- 2. Euclid mở rộng ---------- */
  (() => {
    let a = 17, n = 3120, R = NT.egcd(a, n), shown = 2;
    const set = (A, N) => { a = A; n = N; R = NT.egcd(a, n); shown = 2; };
    $("w2-step").addEventListener("click", () => { if (shown < R.length) shown++; });
    $("w2-all").addEventListener("click", () => { shown = R.length; });
    btnGroup("#w-euclid [data-eu]", "eu", v => {
      if (v === "rand") { let A, N; do { N = 50 + rint(950); A = 2 + rint(N - 2); } while (NT.egcd(A, N).length > 9); set(A, N); }
      else { const [A, N] = v.split(",").map(Number); set(A, N); }
    });
    canvas("euclid-cv", [400, 380], {
      draw(ctx, w, h) {
        const narrow = w < 520, rh = 26, x0 = 8, top = 30;
        const cols = narrow ? [["r", 0.2], ["q", 0.4], ["x", 0.62], ["y", 0.86]] : [["số dư r", 0.14], ["thương q", 0.3], ["x", 0.46], ["y", 0.6], ["kiểm tra x·a + y·n", 0.84]];
        const cx = f => x0 + f * (w - 2 * x0);
        label(ctx, `a = ${th(a)}, n = ${th(n)}`, w / 2, 16, { size: 13, align: "center", weight: 600, color: COL.ink });
        cols.forEach(([t, f]) => label(ctx, t, cx(f), top + 14, { size: 12, align: "center", weight: 700, color: COL.muted }));
        ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, top + 22); ctx.lineTo(w - x0, top + 22); ctx.stroke();
        const done = shown >= R.length, gi = R.length - 2, g = R[gi].r;
        for (let i = 0; i < shown; i++) {
          const r = R[i], y = top + 22 + (i + 1) * rh - 8, last = i === shown - 1 && !done, isG = done && i === gi;
          if (last || isG) { ctx.fillStyle = isG ? rgba(COL.c3, 0.18) : rgba(COL.c1, 0.12); ctx.fillRect(x0, y - rh + 9, w - 2 * x0, rh); }
          const vals = [th(r.r), r.q === null ? "" : th(r.q), th(r.x), th(r.y)];
          if (!narrow) vals.push(`${sg(r.x)}·${a} + ${sg(r.y)}·${n} = ${r.x * a + r.y * n}`);
          vals.forEach((v, j) => label(ctx, v, cx(cols[j][1]), y, { size: j === 4 ? 11.5 : 13, align: "center", color: j === 0 ? (isG ? COL.c3 : COL.ink) : j === 2 ? COL.c4 : COL.muted, weight: j === 0 || (isG && j === 2) ? 700 : 400 }));
        }
        // lời giải thích bước vừa làm
        const ly = top + 22 + Math.max(shown, 4) * rh + 22;
        let lines = [];
        if (shown === 2) lines = [`Hai dòng đầu: ${n} = 0·a + 1·n và ${a} = 1·a + 0·n.`, "Bấm \"Bước tiếp\"."];
        else {
          const i = shown - 1, A = R[i - 2], B = R[i - 1], C = R[i];
          lines = [`${th(A.r)} = ${th(C.q)} · ${th(B.r)} + ${th(C.r)}`, `x: ${sg(A.x)} − ${C.q}·(${sg(B.x)}) = ${sg(C.x)}`];
          if (done) {
            lines = [`Số dư bằng 0: gcd(${a}, ${n}) = ${g}.`];
            if (g === 1) { const xi = R[gi].x, iv = ((xi % n) + n) % n; lines.push(`1 = ${sg(xi)}·${a} + ${sg(R[gi].y)}·${n}`, `⇒ ${a}${SUP(-1)} ≡ ${sg(xi)} ≡ ${th(iv)} (mod ${th(n)})`); }
            else lines.push(`gcd ≠ 1 nên ${a} không có nghịch đảo modulo ${n}.`);
          }
        }
        lines.forEach((s, k) => label(ctx, s, w / 2, ly + k * 20, { size: narrow ? 12 : 13, align: "center", color: done && k > 0 ? (g === 1 ? COL.c3 : COL.red) : COL.ink, weight: k === 0 || done ? 600 : 400 }));
        setHTML($("w2-stat"), done ? `gcd = ${g} · ${R.length - 2} phép chia` : `đã làm ${shown - 2} phép chia`);
      },
    });
  })();

  /* ---------- 3. vòng lũy thừa ---------- */
  (() => {
    let n = 11, a = 2, seq = [], shown = 1, acc = 0;
    const aEl = $("w3-a");
    function build() { seq = []; const seen = new Map(); let v = a % n, k = 1; while (!seen.has(v)) { seen.set(v, k); seq.push(v); v = (v * a) % n; k++; } seq.loopTo = seen.get(v); shown = 1; acc = 0; }
    bindRange("w3-n", v => v, v => { n = v; aEl.max = n - 1; if (+aEl.value > n - 1) aEl.value = n - 1; aEl.dispatchEvent(new Event("input")); });
    bindRange("w3-a", v => v, v => { a = Math.min(v, n - 1); build(); });
    $("w3-re").addEventListener("click", build);
    canvas("cycle-cv", [400, 420], {
      step(dt) { acc += dt; if (acc > 0.45 && shown < seq.length + 1) { acc = 0; shown++; } },
      draw(ctx, w, h) {
        const narrow = w < 520, top = 24, bot = 70, R = Math.min(w / 2 - 26, (h - top - bot) / 2 - 18), cx = w / 2, cy = top + 18 + R, P = ring(cx, cy, R, n);
        const g = NT.gcd(a, n), ph = NT.phi(n), m = Math.min(shown, seq.length);
        const inSeq = new Set(seq.slice(0, m));
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
        for (let i = 0; i + 1 < m; i++) chord(ctx, P(seq[i]), P(seq[i + 1]), rgba(COL.c4, 0.4 + 0.6 * (i + 1) / m), 1.8, 6);
        if (shown > seq.length) { const back = seq[seq.loopTo - 1], last = seq[seq.length - 1];
          if (back === last) selfLoop(ctx, P(last), cx, cy, COL.c2, 2.2); else chord(ctx, P(last), P(back), COL.c2, 2.2, 6); }
        const fs = n > 30 ? 10.5 : 11.5;
        for (let k = 0; k < n; k++) {
          const [x, y] = P(k), on = inSeq.has(k), co = NT.gcd(k, n) === 1;
          ctx.beginPath(); ctx.arc(x, y, k === 1 ? 6 : 4.5, 0, TAU);
          ctx.fillStyle = k === 1 ? COL.c3 : on ? COL.c4 : co ? COL.axis : COL.grid; ctx.fill();
          if (!co) { ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.stroke(); }
          const dx = x - cx, dy = y - cy, L = Math.hypot(dx, dy) || 1;
          label(ctx, String(k), x + dx / L * 15, y + dy / L * 15 + 4, { size: fs, align: "center", color: k === 1 ? COL.c3 : on ? COL.c4 : COL.muted, weight: on || k === 1 ? 700 : 400 });
        }
        label(ctx, `lũy thừa của ${a} modulo ${n}`, w / 2, 16, { size: 13, align: "center", weight: 600, color: COL.ink });
        const toks = seq.slice(0, m).map((v, i) => `${a}${SUP(i + 1)}≡${v}`);
        const lines = wrap(ctx, toks.map((t, i) => i < m - 1 ? t + "," : t), w - 20, 12).slice(0, 2);
        lines.forEach((s, i) => label(ctx, s, w / 2, h - 46 + i * 17, { size: 12, align: "center", color: COL.c4 }));
        const ord = g === 1 ? seq.length : null, full = shown > seq.length;
        const msg = g === 1 ? (full ? `bậc ${ord}, là ước của φ(${n}) = ${ph}${ord === ph ? " (đi hết mọi số nguyên tố cùng nhau với " + n + ")" : ""}` : "đang đi…")
          : (full ? `gcd(${a}, ${n}) = ${g}: dãy kẹt trong vòng, không bao giờ về 1` : "đang đi…");
        label(ctx, narrow && msg.length > 46 ? msg.replace(/ \(đi hết.*\)/, " (đi hết)") : msg, w / 2, h - 8, { size: 12, align: "center", weight: 600, color: g === 1 ? COL.c3 : COL.red });
        setHTML($("w3-stat"), g === 1 ? `bậc ${ord} · φ(${n}) = ${ph} · ${a}${SUP(ph)} ≡ 1` : `gcd(${a}, ${n}) = ${g} · không về 1`);
      },
    });
  })();

  /* ---------- 4. phòng thí nghiệm RSA ---------- */
  (() => {
    const PR = []; for (let k = 17; k < 256; k++) if (NT.isPrime(k)) PR.push(k);
    const pS = $("w4-p"), qS = $("w4-q"), eS = $("w4-e"), msgEl = $("w4-msg"), tbl = $("w4-table"), out = $("w4-crack-out");
    const opts = (sel, arr, v) => { sel.innerHTML = arr.map(x => `<option value="${x}"${x === v ? " selected" : ""}>${x}</option>`).join(""); };
    opts(pS, PR, 61); opts(qS, PR, 53);
    let K = null;
    function keys() {
      const p = +pS.value, q = +qS.value;
      if (p === q) return { p, q, bad: true };
      const n = p * q, ph = (p - 1) * (q - 1);
      const es = []; for (let e = 3; e < Math.min(ph, 100); e += 2) if (NT.gcd(e, ph) === 1) es.push(e);
      const cur = +eS.value, e = es.includes(cur) ? cur : es.includes(17) ? 17 : es[0];
      opts(eS, es, e);
      return { p, q, n, ph, e, d: NT.inv(e, ph) };
    }
    const enc = new TextEncoder(), dec = new TextDecoder("utf-8", { fatal: false });
    function update() {
      K = keys(); out.textContent = "Kẻ nghe lén thấy n, e và các bản mã c. Bấm \"Phá khoá\" để xem hắn cần làm gì.";
      if (K.bad) { tbl.innerHTML = ""; out.textContent = "p và q phải khác nhau (nếu n = p² thì φ(n) = p(p − 1), công thức ở trên không còn đúng)."; setHTML($("w4-stat"), "p phải khác q"); return; }
      const bytes = [...enc.encode(msgEl.value)], chars = [];
      for (const ch of msgEl.value) { const b = enc.encode(ch); chars.push(ch); for (let i = 1; i < b.length; i++) chars.push(null); }
      const C = bytes.map(m => NT.powmod(m, K.e, K.n)), M = C.map(c => NT.powmod(c, K.d, K.n));
      K.C = C; K.text = dec.decode(new Uint8Array(M));
      const cnt = new Map(); C.forEach(c => cnt.set(c, (cnt.get(c) || 0) + 1));
      const rep = new Map(); let ri = 0; C.forEach(c => { if (cnt.get(c) > 1 && !rep.has(c)) rep.set(c, ri++ % 5); });
      let s = `<tr><th class="wide">#</th><th>ký tự</th><th>byte $m$</th><th>$c=m^{e}\\bmod n$</th><th>$c^{d}\\bmod n$</th><th class="wide">khớp?</th></tr>`;
      bytes.forEach((m, i) => {
        const ch = chars[i], disp = ch === null ? "(tiếp)" : ch === " " ? "␣" : ch.replace(/&/g, "&amp;").replace(/</g, "&lt;");
        const rc = rep.has(C[i]) ? ` rep rep${rep.get(C[i])}` : "";
        s += `<tr class="${ch === null ? "cont" : ""}"><td class="num wide">${i + 1}</td><td class="ch">${disp}</td><td class="num">${m}</td><td class="num${rc}">${C[i]}</td><td class="num">${M[i]}</td><td class="wide ${M[i] === m ? "ok" : ""}">${M[i] === m ? "✓" : "✗"}</td></tr>`;
      });
      tbl.innerHTML = s; MML.renderMath(tbl);
      const nr = [...cnt.values()].filter(v => v > 1).length;
      setHTML($("w4-stat"), `${bytes.length} khối · ${nr} bản mã lặp lại`);
    }
    [pS, qS, eS].forEach(el => el.addEventListener("change", update)); msgEl.addEventListener("input", update);
    $("w4-crack").addEventListener("click", () => {
      if (!K || K.bad) return;
      const [f, c] = NT.trial(K.n), g = K.n / f, ph = (f - 1) * (g - 1), d = NT.inv(K.e, ph);
      out.innerHTML = `Thử chia n = ${th(K.n)} cho 2, 3, 5, 7, …: sau <b>${c}</b> phép chia tìm ra ${th(K.n)} = ${f} · ${g}. Suy ra φ = ${th(ph)}, rồi d = ${K.e}⁻¹ mod ${th(ph)} = <b style="color:var(--red)">${th(d)}</b> bằng Euclid. Kẻ nghe lén đọc được: «${K.text.replace(/&/g, "&amp;").replace(/</g, "&lt;")}». Với n dài 617 chữ số, bước đầu tiên này mới là bức tường.`;
    });
    update();
    canvas("rsa-cv", [285, 300], {
      draw(ctx, w, h) {
        if (!K) return;
        const narrow = w < 520, pad = 8, gap = narrow ? 10 : 22, bw = (w - 2 * pad - 2 * gap) / 3, bh = narrow ? 54 : 58, y1 = 10, y2 = y1 + bh + (narrow ? 34 : 38);
        const X = i => pad + i * (bw + gap);
        const box = (i, y, title, val, pub) => {
          const x = X(i), col = pub ? COL.c1 : COL.red;
          ctx.fillStyle = rgba(col, 0.08); ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.roundRect(x, y, bw, bh, 9); ctx.fill(); ctx.stroke();
          label(ctx, title, x + bw / 2, y + 18, { size: narrow ? 11 : 12, align: "center", color: col, weight: 600 });
          label(ctx, val, x + bw / 2, y + bh - 12, { size: narrow ? 16 : 20, align: "center", color: COL.ink, weight: 700 });
        };
        const mid = (i, y) => [X(i) + bw / 2, y];
        const link = (A, B) => { const dx = B[0] - A[0], dy = B[1] - A[1]; arrow(ctx, A[0], A[1], dx, dy, COL.axis, 1.4, 6); };
        if (K.bad) { label(ctx, "Chọn p khác q", w / 2, h / 2, { size: 15, align: "center", color: COL.red, weight: 700 }); return; }
        link(mid(0, y1 + bh), mid(0, y2)); link(mid(1, y1 + bh), mid(1, y2));
        link([X(0) + bw * 0.8, y1 + bh], [X(1) + bw * 0.2, y2]); link([X(1) + bw * 0.2, y1 + bh], [X(0) + bw * 0.8, y2]);
        link(mid(2, y1 + bh), mid(2, y2)); link([X(1) + bw, y2 + bh / 2], [X(2), y2 + bh / 2]);
        box(0, y1, "p (bí mật)", String(K.p), false); box(1, y1, "q (bí mật)", String(K.q), false); box(2, y1, narrow ? "e" : "e (công khai)", String(K.e), true);
        box(0, y2, "n = p·q", th(K.n), true); box(1, y2, narrow ? "φ" : "φ = (p−1)(q−1)", th(K.ph), false); box(2, y2, narrow ? "d = e⁻¹ mod φ" : "d = e⁻¹ mod φ", th(K.d), false);
        let y = y2 + bh + 26; const fs = narrow ? 12 : 13.5;
        label(ctx, `khoá công khai (n, e) = (${th(K.n)}, ${K.e})`, pad, y, { size: fs, color: COL.c1, weight: 700 });
        if (!narrow) label(ctx, `khoá bí mật d = ${th(K.d)}`, w - pad, y, { size: fs, color: COL.red, weight: 700, align: "right" });
        else { y += 20; label(ctx, `khoá bí mật d = ${th(K.d)}`, pad, y, { size: fs, color: COL.red, weight: 700 }); }
        y += 22; label(ctx, `kiểm tra: e·d = ${th(K.e * K.d)} ≡ 1 (mod ${th(K.ph)})`, pad, y, { size: 12, color: COL.muted });
        y += 22; const nc = narrow ? 6 : 10, cs = K.C.slice(0, nc).join(" ") + (K.C.length > nc ? " …" : "");
        label(ctx, "bản mã: " + cs, pad, y, { size: 12, color: COL.ink });
        if (y + 22 < h) { y += 22; const mx = narrow ? 26 : 60, tx = [...K.text].length > mx ? [...K.text].slice(0, mx).join("") + "…" : K.text;
          label(ctx, "giải mã: «" + tx + "»", pad, y, { size: 12, color: COL.c3, weight: 600 }); }
      },
    });
  })();

  /* ---------- 5. bình phương liên tiếp ---------- */
  (() => {
    const M = 65, N = 3233; let e = 2753;
    const eEl = $("w5-e"), pw = [...document.querySelectorAll("#w-pow [data-pw]")];
    bindRange("w5-e", v => v, v => { e = v; pw.forEach(b => b.classList.toggle("on", +b.dataset.pw === v)); });
    pw.forEach(b => b.addEventListener("click", () => { eEl.value = b.dataset.pw; eEl.dispatchEvent(new Event("input")); }));
    canvas("pow-cv", [470, 440], {
      draw(ctx, w, h) {
        const narrow = w < 520, bits = e.toString(2), L = bits.length, wt = [...bits].filter(c => c === "1").length;
        // ô bit
        const bx = Math.min(30, (w - 20) / L), x0 = (w - bx * L) / 2;
        label(ctx, `${e} = ${bits}₂`, w / 2, 16, { size: 13, align: "center", weight: 600, color: COL.ink });
        for (let i = 0; i < L; i++) { const on = bits[i] === "1";
          ctx.fillStyle = on ? rgba(COL.c4, 0.2) : COL.grid; ctx.strokeStyle = on ? COL.c4 : COL.line; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.roundRect(x0 + i * bx + 1, 26, bx - 2, 24, 5); ctx.fill(); ctx.stroke();
          label(ctx, bits[i], x0 + i * bx + bx / 2, 43, { size: 13, align: "center", color: on ? COL.c4 : COL.muted, weight: 700 }); }
        // bảng các bước
        const cols = narrow ? [["bit", 0.08], ["số mũ", 0.28], ["bình phương", 0.58], ["× 65", 0.86]] : [["bit", 0.06], ["số mũ", 0.2], ["bình phương (mod 3233)", 0.48], ["nhân thêm 65 (mod 3233)", 0.8]];
        const X = f => 10 + f * (w - 20), top = 76, rh = narrow ? 21 : 22;
        cols.forEach(([t, f]) => label(ctx, t, X(f), top, { size: 11.5, align: "center", weight: 700 }));
        ctx.strokeStyle = COL.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(10, top + 7); ctx.lineTo(w - 10, top + 7); ctx.stroke();
        let x = M, ex = 1, sq = 0, mu = 0;
        for (let i = 0; i < L; i++) {
          const y = top + 7 + (i + 1) * rh - 5, b = bits[i];
          if (i === 0) { label(ctx, "1", X(cols[0][1]), y, { size: 12.5, align: "center", color: COL.c4, weight: 700 }); label(ctx, "1", X(cols[1][1]), y, { size: 12.5, align: "center", color: COL.ink });
            label(ctx, narrow ? "bắt đầu" : "bắt đầu với 65", X(cols[2][1]), y, { size: 12, align: "center" }); label(ctx, "65", X(cols[3][1]), y, { size: 12.5, align: "center", color: COL.ink }); continue; }
          const s = (x * x) % N; sq++; ex *= 2;
          let txt2 = "·"; if (b === "1") { x = (s * M) % N; mu++; ex += 1; txt2 = String(x); } else x = s;
          label(ctx, b, X(cols[0][1]), y, { size: 12.5, align: "center", color: b === "1" ? COL.c4 : COL.muted, weight: 700 });
          label(ctx, String(ex), X(cols[1][1]), y, { size: 12.5, align: "center", color: COL.ink });
          label(ctx, narrow ? String(s) : `x² → ${s}`, X(cols[2][1]), y, { size: 12.5, align: "center", color: COL.c1 });
          label(ctx, txt2, X(cols[3][1]), y, { size: 12.5, align: "center", color: b === "1" ? COL.c2 : COL.muted });
        }
        const yEnd = top + 7 + L * rh + 18;
        label(ctx, `65${SUP(e)} mod 3233 = ${x}`, w / 2, yEnd, { size: 13.5, align: "center", weight: 700, color: COL.c3 });
        // so sánh số phép nhân
        const naive = e - 1, fast = sq + mu, bw = w - 20, by = h - 52;
        const bar = (y, v, col, t) => { ctx.fillStyle = COL.faint; ctx.fillRect(10, y, bw, 12); ctx.fillStyle = col; ctx.fillRect(10, y, Math.max(v ? 2 : 0, bw * v / Math.max(1, naive)), 12);
          label(ctx, t, 10, y - 4, { size: 11.5, color: col, weight: 600 }); };
        bar(by, naive, COL.red, `nhân lặp: ${th(naive)} phép nhân`);
        bar(by + 36, fast, COL.c3, `bình phương liên tiếp: ${sq} + ${mu} = ${fast} phép nhân`);
        setHTML($("w5-stat"), `${fast} phép nhân thay vì ${th(naive)}`);
      },
    });
  })();

  /* ---------- 6. nhân thì dễ, phân tích thì khó ---------- */
  (() => {
    let D = 12, pts = [], last = null, busy = false;
    bindRange("w6-d", v => v + " chữ số", v => { D = v; });
    function randPrime(k) {
      const lo = 10 ** (k - 1), hi = 10 ** k; let x = lo + rint(hi - lo); if (x % 2 === 0) x++;
      for (;;) { if (x >= hi) x = lo + 1; if (NT.isPrime(x)) return x; x += 2; }
    }
    function run(d) {
      let p, q, n; do { p = randPrime(Math.ceil(d / 2)); q = randPrime(Math.floor(d / 2)); n = p * q; } while (p === q || n < 10 ** (d - 1) || n >= 10 ** d);
      const t0 = performance.now(), [f, c] = NT.trial(n), ms = performance.now() - t0;
      last = { d, n, f, g: n / f, c, ms }; pts.push(last);
    }
    for (let d = 4; d <= 12; d++) run(d);   // vài điểm sẵn để đồ thị không trống
    $("w6-go").addEventListener("click", () => { if (!busy) run(D); });
    $("w6-clr").addEventListener("click", () => { pts = []; last = null; });
    $("w6-all").addEventListener("click", () => {
      if (busy) return; busy = true; let d = 4;
      const next = () => { run(d); d++; if (d <= 15) setTimeout(next, 30); else busy = false; }; next();
    });
    canvas("factor-cv", [400, 400], {
      draw(ctx, w, h) {
        const narrow = w < 520, l = 40, r = w - 12, t = 22, b = h - 74, Y0 = 0, Y1 = 8;
        const X = d => l + (d - 3.5) / 12 * (r - l), Y = v => b - (v - Y0) / (Y1 - Y0) * (b - t);
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1;
        for (let v = 0; v <= 8; v++) { ctx.beginPath(); ctx.moveTo(l, Y(v)); ctx.lineTo(r, Y(v)); ctx.stroke(); if (v % (narrow ? 2 : 1) === 0) label(ctx, "10" + SUP(v), l - 6, Y(v) + 4, { size: 11, align: "right" }); }
        for (let d = 4; d <= 15; d++) if (!narrow || d % 2 === 0 || d === 15) label(ctx, String(d), X(d), b + 15, { size: 11, align: "center" });
        label(ctx, "số chữ số D của n", (l + r) / 2, b + 31, { size: 11.5, align: "center" });
        label(ctx, "số phép tính (thang log)", l, t - 8, { size: 11.5 });
        // đường lý thuyết: thử chia ~ √n/2; nhân ~ (D/2)² phép nhân chữ số
        ctx.setLineDash([5, 4]); ctx.strokeStyle = COL.c1; ctx.lineWidth = 1.6; ctx.beginPath();
        for (let d = 3.5; d <= 15.5; d += 0.1) { const v = (d - 0.5) / 2 - Math.log10(2); d === 3.5 ? ctx.moveTo(X(d), Y(v)) : ctx.lineTo(X(d), Y(v)); } ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = COL.c2; ctx.lineWidth = 2.2; ctx.beginPath();
        for (let d = 3.5; d <= 15.5; d += 0.1) { const v = Math.log10((d / 2) ** 2); d === 3.5 ? ctx.moveTo(X(d), Y(v)) : ctx.lineTo(X(d), Y(v)); } ctx.stroke();
        label(ctx, "thử chia ≈ √n / 2", X(narrow ? 6.2 : 7.6), Y(narrow ? 4.6 : 5.0), { size: 11.5, color: COL.c1, weight: 600, align: "right" });
        label(ctx, narrow ? "nhân p·q ≈ (D/2)²" : "nhân p·q ≈ (D/2)² phép nhân chữ số", X(15.3), Y(Math.log10(56)) + 20, { size: 11.5, color: COL.c2, weight: 600, align: "right" });
        for (const P of pts) { ctx.fillStyle = P === last ? COL.c1 : rgba(COL.c1, 0.55); ctx.beginPath(); ctx.arc(X(P.d), Y(Math.log10(P.c)), P === last ? 5.5 : 4, 0, TAU); ctx.fill(); }
        const fs = narrow ? 11.5 : 12.5;
        if (last) {
          label(ctx, `n = ${th(last.n)} = ${th(last.f)} · ${th(last.g)}`, l - 30, h - 26, { size: fs, color: COL.ink, weight: 600 });
          label(ctx, `${th(last.c)} phép chia, ${last.ms < 1 ? "dưới 1" : th(Math.round(last.ms))} ms (nhân lại: 1 phép tính)`, l - 30, h - 8, { size: fs });
        } else label(ctx, "Bấm \"Sinh và phân tích\" hoặc \"Chạy cả loạt\".", l - 30, h - 16, { size: fs });
        setHTML($("w6-stat"), last ? `${last.d} chữ số · ${th(last.c)} phép chia` : "617 chữ số: cỡ 10³⁰⁸ phép chia");
      },
    });
  })();
});
