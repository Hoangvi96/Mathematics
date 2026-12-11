/* ==========================================================
   Google Analytics 4 + Consent Mode v2 + thanh hỏi đồng ý cookie
   - Chưa đồng ý: không đặt cookie; Google chỉ nhận lượt ẩn danh (cookieless ping).
   - Lựa chọn lưu trong localStorage "mml-consent" = granted | denied.
   - Không chạy trên localhost / file:// (để khỏi đếm lượt khi soạn bài),
     trừ khi thêm ?ga=1 vào URL để thử.
   - Sự kiện "widget_interact": mỗi mô phỏng gửi tối đa một lần mỗi lượt xem trang.
   Đổi mã đo lường hoặc gỡ bỏ: chỉ cần sửa file này.
   ========================================================== */
(() => {
  const GA_ID = "G-745L5CN4RR";
  const KEY = "mml-consent";
  const local = location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  if (local && !/[?&]ga=1\b/.test(location.search)) return;

  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const set = v => { try { localStorage.setItem(KEY, v); } catch (e) {} };

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("consent", "default", {
    analytics_storage: get() === "granted" ? "granted" : "denied",
    ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
  });
  gtag("js", new Date());
  gtag("config", GA_ID, local ? { debug_mode: true } : {});
  const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
  document.head.appendChild(s);

  function choose(v) {
    set(v);
    gtag("consent", "update", { analytics_storage: v });
    const b = document.querySelector(".consent-bar"); if (b) b.remove();
  }
  // cho phép mở lại thanh hỏi: MMLConsent.ask()
  window.MMLConsent = { ask: () => { if (!document.querySelector(".consent-bar")) bar(); }, choose };

  function bar() {
    if (!document.getElementById("consent-css")) {
      const st = document.createElement("style"); st.id = "consent-css";
      st.textContent = `
.consent-bar { position: fixed; left: 50%; bottom: 62px; transform: translateX(-50%); z-index: 70; width: min(560px, calc(100vw - 24px));
  display: flex; gap: 12px; align-items: center; flex-wrap: wrap; padding: 12px 14px; border-radius: 12px;
  background: var(--paper, #fff); color: var(--ink, var(--text, #222)); border: 1px solid var(--line, #ddd);
  box-shadow: 0 6px 24px rgba(0,0,0,.14); font-size: 14.5px; line-height: 1.45; }
.consent-bar p { margin: 0; flex: 1 1 260px; }
.consent-bar .cb-btns { display: flex; gap: 8px; margin-left: auto; }
.consent-bar button { font: inherit; font-size: 14px; padding: 6px 14px; border-radius: 999px; cursor: pointer;
  border: 1px solid var(--line, #ccc); background: transparent; color: inherit; }
.consent-bar button.ok { background: var(--accent, #2a78d6); border-color: var(--accent, #2a78d6); color: var(--on-accent, #fff); }
@media print { .consent-bar { display: none !important; } }`;
      document.head.appendChild(st);
    }
    const b = document.createElement("div"); b.className = "consent-bar"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "Đồng ý cookie");
    b.innerHTML = `<p>Trang dùng Google Analytics để đếm lượt đọc và xem bài nào được quan tâm. Không có quảng cáo. Bạn có đồng ý cho lưu cookie thống kê không?</p>
<div class="cb-btns"><button type="button" class="no">Từ chối</button><button type="button" class="ok">Đồng ý</button></div>`;
    b.querySelector(".ok").onclick = () => choose("granted");
    b.querySelector(".no").onclick = () => choose("denied");
    document.body.appendChild(b);
  }

  function ready() {
    if (!get()) bar();
    // mô phỏng nào được dùng
    const seen = new Set();
    const hit = e => { const w = e.target.closest && e.target.closest(".widget[id]"); if (!w || seen.has(w.id)) return;
      seen.add(w.id); gtag("event", "widget_interact", { widget_id: w.id }); };
    document.addEventListener("pointerdown", hit, { passive: true });
    document.addEventListener("input", hit, { passive: true });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", ready) : ready();
})();
