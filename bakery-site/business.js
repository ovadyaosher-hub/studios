/* פרטי העסק לדפים המשפטיים. ממלאים כאן פעם אחת, והם מופיעים בכל הדפים.
   שדה ריק מוצג באתר כ-[חסר: ...]. לא לנחש פרטים. */
window.BUSINESS = {
  legalName: "",        // שם העסק הרשום (עוסק או חברה)
  businessId: "",       // מספר עוסק / ח"פ
  phone: "",            // טלפון לפניות
  email: "",            // דוא"ל לפניות
  accessContact: "",    // שם מי שמטפל בפניות נגישות
  accessBuilding: "",   // נגישות החנות עצמה: כניסה, חניה, שירותים, ישיבה
  hours: "",            // שעות פתיחה
  delivery: "",         // אזורי משלוח, מחיר וזמנים
  cancelBefore: "",     // עד מתי אפשר לבטל הזמנה לפני ההכנה
  keepFor: ""           // כמה זמן נשמרות הודעות ההזמנה אצל העסק
};
(function () {
  "use strict";
  function fill() {
    [].forEach.call(document.querySelectorAll("[data-biz]"), function (e) {
      var v = window.BUSINESS[e.getAttribute("data-biz")]; if (!v) return;
      var kind = e.getAttribute("data-link");
      if (kind) { var a = document.createElement("a"); a.href = kind + ":" + (kind === "tel" ? v.replace(/[^\d+]/g, "") : v); a.textContent = v; a.dir = "ltr"; e.textContent = ""; e.appendChild(a); }
      else e.textContent = v;
      e.classList.remove("missing");
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fill); else fill();
})();
