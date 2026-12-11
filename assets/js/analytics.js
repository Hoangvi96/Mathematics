/* ==========================================================
   Google Analytics 4 + Consent Mode v2, không hiện thanh hỏi cookie
   - Mặc định được đếm (có cookie). Ai không muốn thì bấm "Không muốn được đếm"
     ở chân trang chủ: lưu localStorage "mml-consent" = denied, từ đó không đặt cookie.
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
    analytics_storage: get() === "denied" ? "denied" : "granted",
    ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
  });
  gtag("js", new Date());
  gtag("config", GA_ID, local ? { debug_mode: true } : {});
  const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
  document.head.appendChild(s);

  // người đọc có thể tắt việc đếm: MMLConsent.optOut() (link ở chân trang chủ)
  window.MMLConsent = {
    optOut: () => { set("denied"); gtag("consent", "update", { analytics_storage: "denied" }); },
    optIn: () => { set("granted"); gtag("consent", "update", { analytics_storage: "granted" }); },
    get,
  };

  function ready() {
    // mô phỏng nào được dùng
    const seen = new Set();
    const hit = e => { const w = e.target.closest && e.target.closest(".widget[id]"); if (!w || seen.has(w.id)) return;
      seen.add(w.id); gtag("event", "widget_interact", { widget_id: w.id }); };
    document.addEventListener("pointerdown", hit, { passive: true });
    document.addEventListener("input", hit, { passive: true });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", ready) : ready();
})();
