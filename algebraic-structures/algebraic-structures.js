/* Cấu trúc đại số
   1. Sửa bảng Cayley   2. Bậc tiên đề   3. Đối xứng D₃   4. Đồng hồ
   5. Nhóm con   6. Vành   7. Hai bảng nhân   8. Bản đồ
   9. Đồng cấu giữa hai đồng hồ   10. Sửa một ký hiệu trên ℤ₅ */
document.addEventListener("DOMContentLoaded", () => {
  Object.assign(MML.MACROS, { "\\Z": "\\mathbb{Z}" });
  MML.init();

  const { COL, TAU, label, makeCanvas, register, rgba } = FX;
  const $ = id => document.getElementById(id);
  const seq = n => Array.from({length: n}, (_, i) => i);
  const val = id => +$(id).value;
  const stat = (id, s) => $(id + "-stat").textContent = s;
  const result = (id, s) => $(id + "-result").innerHTML = s;
  const list = xs => xs.join(", ") || "không có";
  const gcd = (a, b) => b ? gcd(b, a % b) : a;

  function ranges(ids, update) {
    function refresh() {
      update();
      for (const id of ids) $(id + "-out").value = val(id);
    }
    for (const id of ids) $(id).oninput = refresh;
    refresh();
    return () => {
      for (const id of ids) $(id).value = $(id).defaultValue;
      refresh();
    };
  }

  // Vẽ lại khi dữ liệu, kích thước hoặc bảng màu thay đổi.
  function canvas(id, heights, draw) {
    const cv = $(id + "-cv");
    const C = makeCanvas(cv);
    let dirty = true;
    const invalidate = () => { dirty = true; };
    function resize() {
      cv.style.height = heights[+(cv.clientWidth >= 520)] + "px";
      C.resize();
      invalidate();
    }
    resize();
    addEventListener("themechange", invalidate);
    register(cv, {resize, step() {
      if (!dirty) return;
      dirty = false;
      C.ctx.clearRect(0, 0, C.w, C.h);
      draw(C.ctx, C.w, C.h);
    }});
    return invalidate;
  }
  function dot(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  function center(ctx, s, x, y, color = COL.ink, size = 14) {
    label(ctx, s, x, y, {align: "center", base: "middle", weight: 600, color, size});
  }

  // Các ô thật sự là nút để có thể dùng bàn phím, chuột hoặc chạm.
  function grid(id, names, op, compute, click, head = () => "", mark = () => "") {
    const el = $(id), focus = el.contains(document.activeElement) ? document.activeElement.dataset.index : null;
    const n = names.length;
    let html = `<table class="grid-op" aria-label="${el.getAttribute("aria-label") || op}"><thead><tr><th>${op}</th>`;
    names.forEach((x,i) => html += `<th scope="col" class="${head(i)}">${x}</th>`);
    html += "</tr></thead><tbody>";
    names.forEach((a,i) => {
      html += `<tr><th scope="row" class="${head(i)}">${a}</th>`;
      names.forEach((b,j) => {
        const x = compute(i,j);
        html += `<td class="${mark(i,j,x)}"><button data-index="${i*n+j}" aria-label="${a} ${op} ${b} = ${names[x]}">${names[x]}</button></td>`;
      });
      html += "</tr>";
    });
    el.innerHTML = html + "</tbody></table>";
    if (focus != null) el.querySelector(`[data-index="${focus}"]`)?.focus({preventScroll:true});
    el.onclick = e => {
      const index = e.target.closest("button")?.dataset.index;
      if (index != null) click(Math.floor(index / n), index % n);
    };
  }

  const levels = ["Magma", "Nửa nhóm", "Vị nhóm", "Nhóm", "Nhóm Abel"];
  // Một phản ví dụ là đủ, nhưng phải xét đủ mọi cặp khi tìm nghịch đảo.
  function inspect(t) {
    const S = seq(t.length);
    let assoc, comm;
    for (const a of S) for (const b of S) {
      if (!comm && t[a][b] !== t[b][a])
        comm = `${a}⋆${b} = ${t[a][b]} ≠ ${t[b][a]} = ${b}⋆${a}`;
      for (const c of S) {
        const l = t[t[a][b]][c], r = t[a][t[b][c]];
        if (!assoc && l !== r) assoc = `(${a}⋆${b})⋆${c} = ${l} ≠ ${r} = ${a}⋆(${b}⋆${c})`;
      }
    }
    const e = S.find(a => S.every(b => t[a][b] === b && t[b][a] === b));
    const inv = e == null ? [] : S.map(a => S.filter(b => t[a][b] === e && t[b][a] === e));
    const all = inv.every(xs => xs.length);
    const level = assoc ? 0 : e == null ? 1 : !all ? 2 : comm ? 3 : 4;
    return {assoc, comm, e, inv, level};
  }
  {
    const S = seq(3);
    let t;
    function show(row, col) {
      grid("ed-table", S, "⋆", (i,j) => t[i][j], (i,j) => {
        t[i][j] = (t[i][j] + 1) % 3;
        show(i,j);
      }, undefined, (i,j) => i === row && j === col ? "marked" : "");
      const {assoc, comm, e, inv, level} = inspect(t);
      stat("ed", levels[level]);
      $("ed-test").innerHTML = [
        "Đóng ✓ (mọi ô thuộc S)",
        "Kết hợp " + (assoc ? "✗<br>" + assoc : "✓"),
        "Giao hoán " + (comm ? "✗<br>" + comm : "✓"),
        "Đơn vị hai phía " + (e == null ? "✗" : "e = " + e),
        "Nghịch đảo " + (e == null ? "chưa xét được" : inv.map((xs,a) => `${a} ↦ ${xs.length ? "{"+list(xs)+"}" : "∅"}`).join(" · "))
      ].join("<br>");
    }
    function preset(fn) {
      t = S.map(i => S.map(j => fn(i,j)));
      show();
    }
    $("ed-add").onclick = () => preset((a,b) => (a+b)%3);
    $("ed-sub").onclick = () => preset((a,b) => (a-b+3)%3);
    $("ed-max").onclick = () => preset(Math.max);
    $("ed-left").onclick = () => preset(a => a);
    $("ed-add").onclick();
  }

  function chain(id, names, level, reverse, click) {
    const indices = seq(names.length);
    if (reverse) indices.reverse();
    const tag = click ? "button" : "span";
    $(id).innerHTML = indices.map(i => {
      const on = i === level && click;
      return `<${tag} class="${click ? 'btn ' : ''}${i <= level ? 'passed' : ''}${on ? ' on' : ''}">${i <= level ? "✓ " : ""}${names[i]}</${tag}>`;
    }).join("<i>→</i>");
    if (click) $(id).querySelectorAll("button").forEach((b,i) => {
      b.setAttribute("aria-pressed", i === level);
      b.onclick = () => {
        click(i);
        $(id).querySelectorAll("button")[i].focus({preventScroll:true});
      };
    });
  }
  {
    const cases = [
      ["Ghép một cặp", "Trừ số nguyên", "Hai số cho đúng một số nguyên. Đổi ngoặc có thể đổi kết quả."],
      ["Thêm kết hợp", "Cộng số nguyên dương", "Gom từng đoạn rồi cộng tiếp được. Chưa có số 0 để biểu diễn tổng rỗng."],
      ["Thêm đơn vị", "Nối các chuỗi", "Nối với chuỗi rỗng giữ nguyên chữ. Không thể nối để xoá một chữ đã viết."],
      ["Thêm nghịch đảo", "Các đối xứng của tam giác đều", "Gỡ được từng bước. Đổi thứ tự quay và lật có thể đưa một đỉnh sang chỗ khác."],
      ["Thêm giao hoán", "Cộng số nguyên", "Có thể vừa gỡ vừa đổi chỗ. Chẳng hạn 7 + 4 − 7 = 7 − 7 + 4 = 4."]
    ];
    function select(i) {
      chain("lad-steps", levels, i, false, select);
      stat("lad", cases[i][0]);
      result("lad", `<b>${cases[i][1]}.</b> ${cases[i][2]}`);
    }
    select(2);
  }

  // Đánh số phần tử theo r^i s^j. Hoán vị ghi ảnh của từng vị trí, bắt đầu từ 0.
  const D = ["e","r","r²","s","rs","r²s"];
  const perm = D.map((_,i) => seq(3).map(j => (i + (i < 3 ? j : -j)) % 3));
  const mul = (a,b) => perm.findIndex(p => p.every((x,i) => x === perm[a][perm[b][i]]));
  const invD = a => seq(6).find(b => mul(a,b) === 0);
  {
    let a = 0, b = 0, current = 0;
    const draw = canvas("tri", [219,255], (ctx,w,h) => {
      const x = w/2, y = h*0.57, R = Math.min(w*0.35, h*0.36);
      const point = (i,k) => [x - k*Math.sin(i*TAU/3), y - k*Math.cos(i*TAU/3)];
      ctx.beginPath();
      ctx.moveTo(x,y-R-19); ctx.lineTo(x,h-5);
      ctx.setLineDash([5,5]); ctx.strokeStyle = COL.axis; ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath();
      for (let i=0; i<3; i++) ctx.lineTo(...point(i,R));
      ctx.closePath();
      ctx.fillStyle = rgba(COL.c1,0.08); ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = COL.c1; ctx.stroke();
      perm[current].forEach((pos,i) => {
        const [px,py] = point(pos,R);
        dot(ctx,px,py,15,[COL.c1,COL.c2,COL.c4][i]);
        center(ctx,"ABC"[i],px,py,COL.grid,16);
        center(ctx,String(pos+1),...point(pos,R+29),COL.muted);
      });
    });
    function apply(left,right) {
      a = left; b = right;
      current = mul(a,b);
      const cycle = ["đồng nhất", "(1 2 3)", "(1 3 2)", "(2 3)", "(1 2)", "(1 3)"][current];
      const positions = perm[current].map((x,i) => `${"ABC"[i]} → ${x+1}`);
      stat("tri", `${D[a]} · ${D[b]} = ${D[current]}`);
      grid("tri-table",D,"·",mul,apply,undefined,(i,j) => i === a && j === b ? "marked" : "");
      result("tri", `<b>${positions.join(" · ")}</b><br>Hoán vị ${cycle} · Đổi thứ tự được ${D[mul(b,a)]} (${mul(b,a) === current ? "giống" : "khác"}).`);
      draw();
    }
    $("tri-r").onclick = () => apply(1,current);
    $("tri-s").onclick = () => apply(3,current);
    $("tri-swap").onclick = () => apply(b,a);
    $("tri-reset").onclick = () => apply(0,0);
    apply(0,0);
  }

  {
    let n, a, orbit, step;
    const draw = canvas("clock",[263,295], (ctx,w,h) => {
      const R = Math.min(h,w)/2 - 24, x = w/2, y = h/2;
      const point = i => [x+R*Math.sin(TAU*i/n), y-R*Math.cos(TAU*i/n)];
      ctx.beginPath(); ctx.arc(x,y,R,0,TAU);
      ctx.strokeStyle = COL.line; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath();
      orbit.forEach(i => ctx.lineTo(...point(i)));
      ctx.closePath(); ctx.strokeStyle = COL.c1; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(...point(step*a%n));
      ctx.strokeStyle = COL.red; ctx.lineWidth = 3; ctx.stroke(); dot(ctx,x,y,4,COL.red);
      for (let i=0; i<n; i++) {
        const [px,py] = point(i), active = step*a%n === i;
        dot(ctx,px,py,14,active ? COL.red : orbit.includes(i) ? COL.c1 : COL.faint);
        center(ctx,i,px,py,orbit.includes(i) ? COL.grid : COL.ink,13);
      }
    });
    function show() {
      stat("clock", `Bước ${step} · Kim ở ${step*a%n}`);
      result("clock", `${[...orbit,0].join(" → ")}<br>ƯCLN(${n}, ${a}) = ${gcd(n,a)} · Cấp ${orbit.length}. <b>${a} ${orbit.length === n ? "sinh cả nhóm" : "không sinh cả nhóm"}.</b>`);
      draw();
    }
    const reset = ranges(["clock-n","clock-a"], () => {
      n = val("clock-n");
      $("clock-a").max = n-1;
      a = val("clock-a");
      step = 0;
      orbit = [0];
      for (let k=a; k!==0; k=(k+a)%n) orbit.push(k);
      show();
    });
    $("clock-reset").onclick = () => {
      $("clock-a").max = Number($("clock-n").defaultValue) - 1;
      reset();
    };
    $("clock-step").onclick = () => { step++; show(); };
  }

  {
    const buttons = D.map(name => {
      const btn = document.createElement("button");
      btn.textContent = name;
      $("sub-pick").append(btn);
      btn.onclick = () => select(buttons.flatMap((b,i) => b.classList.contains("on") !== (b===btn) ? [i] : []));
      return btn;
    });
    function select(H) {
      buttons.forEach((b,i) => {
        b.className = H.includes(i) ? "btn on" : "btn";
        b.setAttribute("aria-pressed", H.includes(i));
      });
      stat("sub","Không phải nhóm con");
      if (!H.length) return result("sub","H rỗng, thiếu phần tử đơn vị.");
      for (const a of H) for (const b of H) {
        const x = mul(a,invD(b));
        if (!H.includes(x)) return result("sub",`${D[a]} · (${D[b]})⁻¹ = ${D[x]} ∉ H.`);
      }
      const seen = new Set(), rows = [];
      for (const g of seq(6)) {
        if (seen.has(g)) continue;
        const coset = H.map(h => mul(g,h));
        coset.forEach(x => seen.add(x));
        rows.push(`<div>${D[g]}H = ${coset.map(x => `<span>${D[x]}</span>`).join("")}</div>`);
      }
      stat("sub",`Nhóm con cấp ${H.length}`);
      result("sub",`${rows.length} lớp × ${H.length} phần tử = 6<div class="cosets">${rows.join("")}</div>`);
    }
    $("sub-rot").onclick = () => select([0,1,2]);
    $("sub-flip").onclick = () => select([0,3]);
    $("sub-all").onclick = () => select(seq(6));
    select([0,1,2]);
  }

  // Dò các hàng bằng số nguyên. Không giả định trước n nguyên tố hay hợp số.
  function modulo(n) {
    const S = seq(n), times = (a,b) => a*b%n;
    const inverses = S.map(a => S.find(b => times(a,b) === 1));
    const units = S.filter(a => inverses[a] != null);
    const zeros = S.filter(a => a && S.some(b => b && times(a,b) === 0));
    const head = a => !a ? "" : units.includes(a) ? "good" : "bad";
    function table(id, click, marked, add = false) {
      grid(id, S, add ? "+" : "×", add ? (a,b) => (a+b)%n : times, click, head, (i,j,x) => {
        const color = add ? "" : x === 1 ? "good" : i && j && !x ? "bad" : "";
        return color + (marked(i,j) ? " marked" : "");
      });
    }
    return {table, units, zeros, inverses, field: units.length === n-1};
  }
  {
    let a = 2, b = 3;
    function show() {
      const n = val("ring-n"), {table, units, zeros} = modulo(n);
      a %= n; b %= n;
      const choose = (i,j) => { a=i; b=j; show(); };
      const marked = (i,j) => a===i && b===j;
      table("ring-add",choose,marked,true);
      table("ring-mul",choose,marked);
      stat("ring", `Tính theo modulo ${n}`);
      result("ring", `<b>${a} + ${b} ≡ ${(a+b)%n} (mod ${n})<br>${a} × ${b} ≡ ${a*b%n} (mod ${n})</b><br>Phần tử khả nghịch gồm ${list(units)}.<br>${zeros.length ? "Ước của không gồm " + list(zeros) : "Không có ước của không"}.`);
    }
    const reset = ranges(["ring-n"],show);
    $("ring-reset").onclick = () => { a=2; b=3; reset(); };
  }
  {
    const rows = [2,2];
    function show() {
      const kinds = ["field-l","field-r"].map((id,side) => {
        const n = val(id), {table, units, zeros, inverses, field} = modulo(n);
        const a = rows[side] % n;
        rows[side] = a;
        table(id+"-table", i => { rows[side]=i; show(); }, i => i===a);
        const pairs = units.filter(i => i <= inverses[i]).map(i => i+"↔"+inverses[i]);
        $(id+"-info").innerHTML = [
          `<b>Modulo ${n} · ${field ? "n nguyên tố nên ℤₙ là trường" : "n hợp số nên ℤₙ không là trường"}</b>`,
          `${a}x ≡ 1 (mod ${n}) ${inverses[a] == null ? "vô nghiệm" : "khi x = "+inverses[a]}.`,
          "Các cặp nghịch đảo gồm " + list(pairs) + ".",
          zeros.length ? "Ước của không gồm " + list(zeros) + "." : "Không có ước của không.",
          list([0,...zeros]) + " không có nghịch đảo nhân."
        ].join("<br>");
        return field;
      });
      stat("field",kinds.every(Boolean) ? "Cả hai là trường" : kinds.some(Boolean) ? "Chỉ một trường" : "Cả hai đều không là trường");
    }
    const reset = ranges(["field-l","field-r"],show);
    $("field-reset").onclick = () => { rows.fill(2); reset(); };
  }

  {
    const rings = ["Vành", "Vành giao hoán có đơn vị", "Miền nguyên", "Trường"];
    const examples = [
      [0,"Phép trừ không kết hợp."],
      [1,"Tổng không đổi khi đổi ngoặc, nhưng tập này thiếu số 0."],
      [2,"Có chuỗi rỗng, nhưng ghép thêm không xoá được ký tự."],
      [3,"Có nghịch đảo cho mọi thao tác. Quay và lật không giao hoán."],
      [4,"Cộng modulo 6 có đủ các luật trên dòng một."],
      [0,"Có ma trận đơn vị, nhưng phép nhân không giao hoán."],
      [0,"Phép nhân giao hoán nhưng thiếu 1."],
      [1,"Có 1 nhưng 2 × 3 = 0 trong vành này."],
      [2,"Không có ước của không, nhưng 2 không có nghịch đảo."],
      [3,"Mỗi lớp khác 0 đều có nghịch đảo nhân."]
    ];
    let reverse = false;
    function show() {
      const i = $("map-select").selectedIndex, [level,why] = examples[i];
      stat("map",reverse ? "→ Suy ra" : "→ Thêm tiên đề");
      chain("map-one",levels,i<5 ? level : -1,reverse);
      chain("map-two",rings,i>=5 ? level : -1,reverse);
      result("map",why + (reverse ? " Đọc từ lớp hẹp đến lớp rộng." : " Đọc từ lớp rộng đến lớp hẹp."));
    }
    $("map-select").onchange = show;
    $("map-toggle").onclick = () => { reverse = !reverse; show(); };
    show();
  }

  {
    const f = x => val("hom-k")*x%6;
    const draw = canvas("hom",[182,220],(ctx,w,h) => {
      const X = (i,n) => (i+0.5)*w/n;
      const a = val("hom-a"), r = Math.min(15,w/26);
      const active = i => f(i) === f(a);
      for (const strong of [false,true]) for (const i of seq(12)) {
        if (active(i) !== strong) continue;
        ctx.beginPath(); ctx.moveTo(X(i,12),32+r); ctx.lineTo(X(f(i),6),h-50);
        ctx.lineWidth = strong ? 2 : 1;
        ctx.strokeStyle = strong ? COL.c1 : COL.axis; ctx.stroke();
      }
      center(ctx,"ℤ₁₂",w/2,10,COL.muted,13);
      center(ctx,"ℤ₆",w/2,h-10,COL.muted,13);
      for (const i of seq(12)) {
        const x = X(i,12);
        dot(ctx,x,32,r,i===a ? COL.red : active(i) ? COL.c1 : COL.faint);
        center(ctx,i,x,32,active(i) ? COL.grid : COL.ink,w<400 ? 11 : 14);
      }
      for (const i of seq(6)) {
        const x = X(i,6);
        dot(ctx,x,h-34,16,i===f(a) ? COL.c1 : COL.faint);
        center(ctx,i,x,h-34,i===f(a) ? COL.grid : COL.ink);
      }
    });
    $("hom-reset").onclick = ranges(["hom-k","hom-a","hom-b"], () => {
      const k = val("hom-k"), a = val("hom-a"), b = val("hom-b");
      const ker = seq(12).filter(x => f(x)===0);
      const image = seq(6).filter(x => seq(12).some(i => f(i)===x));
      stat("hom", `f(x) = ${k===1 ? "" : k}x mod 6`);
      result("hom",[
        `Cộng trước → f(${(a+b)%12}) = ${f(a+b)}`,
        `Chuyển trước → ${f(a)} + ${f(b)} ≡ ${(f(a)+f(b))%6} (mod 6)`,
        `Hạt nhân {${list(ker)}} · Ảnh {${list(image)}}`
      ].join("<br>"));
      draw();
    });
  }

  // Thử khớp chỉ với dữ liệu nhận, không dùng vị trí lỗi hay hệ số đã gửi.
  const encode = (u,v) => seq(4).map(x => (u+v*x)%5);
  function decode(received) {
    for (const u of seq(5)) for (const v of seq(5)) {
      const word = encode(u,v);
      const errors = seq(4).filter(i => word[i]!==received[i]);
      if (errors.length <= 1) return {u,v,word,errors};
    }
  }
  {
    let pos = 2, shift = 1;
    function show() {
      const sent = encode(val("code-u"),val("code-v"));
      const received = sent.map((y,x) => (y+(pos===x ? shift : 0))%5);
      const {u,v,word,errors} = decode(received);
      stat("code", `Khôi phục (${u}, ${v})`);
      const row = (title, values) => `<tr><th scope="row">${title}</th>${values.map(x => `<td>${x}</td>`).join("")}</tr>`;
      const cells = received.map((y,x) => `<td class="${errors.includes(x) ? 'bad' : ''}"><button aria-label="Đổi giá trị ${y} tại x bằng ${x}">${y}</button></td>`);
      const buttons = $("code-table").querySelectorAll("button");
      const focus = [...buttons].indexOf(document.activeElement);
      $("code-table").innerHTML = `<table class="grid-op" aria-label="Mã trên trường năm phần tử"><tbody>
        ${row("x",seq(4))}${row("Gửi",sent)}
        <tr><th scope="row">Nhận</th>${cells.join("")}</tr>
        ${row("Sửa",word)}</tbody></table>`;
      $("code-table").querySelectorAll("button").forEach((b,i) => {
        if (focus===i) b.focus({preventScroll:true});
        b.onclick = () => { shift = i===pos ? (shift+1)%5 : 1; pos=i; show(); };
      });
      const x = errors[0];
      result("code",`f(x) = ${u} + ${v}x (mod 5) khớp ${4-errors.length}/4 điểm. ` +
        (errors.length ? `Tại x = ${x}, sửa ${received[x]} thành ${word[x]}.` : "Không cần sửa."));
    }
    ranges(["code-u","code-v"],show);
    $("code-reset").onclick = () => { shift=0; show(); };
  }
});
