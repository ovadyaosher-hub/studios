/* תפריט נגישות: כפתור בצד המסך וחלון התאמות. נטען ב-head, לפני שאר הקוד.
   התפריט הוא תוספת נוחות. הנגישות עצמה (מקלדת, קורא מסך, ניגודיות) בנויה בעמודים. */
(function () {
  "use strict";
  var KEY = "bakery-a11y-v1", root = document.documentElement, st = {};
  try { st = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { st = {}; }
  var size = [0, 1, 2, 3].indexOf(st.size) > 0 ? st.size : 0, SIZES = ["רגיל", "גדול", "גדול יותר", "הכי גדול"];
  var OPTS = [["contrast", "ניגודיות גבוהה"], ["still", "עצירת תנועה וסרטונים"], ["links", "הדגשת קישורים וכפתורים"], ["space", "ריווח שורות ואותיות"], ["font", "גופן פשוט"], ["cursor", "סמן עכבר גדול"]];

  /* מי שבחר לעצור תנועה מקבל בטעינה את אותו אתר כמו מי שביקש פחות תנועה במכשיר */
  var native = !!st.still && !!window.matchMedia;
  if (native) {
    var mm = window.matchMedia.bind(window);
    window.matchMedia = function (q) { return /prefers-reduced-motion:\s*reduce/.test(q) ? { matches: true, media: q, onchange: null, addEventListener: function () {}, removeEventListener: function () {}, addListener: function () {}, removeListener: function () {}, dispatchEvent: function () { return false; } } : mm(q); };
  }
  function apply() {
    OPTS.forEach(function (o) { root.classList.toggle("a11y-" + o[0], !!st[o[0]]); });
    for (var i = 1; i < 4; i++) root.classList.toggle("a11y-size-" + i, size === i);
  }
  function save() { st.size = size; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* פועל עד סגירת הדף */ } apply(); window.dispatchEvent(new Event("resize")); }
  function motion() {
    /* האתר נטען במצב עצור, ולכן כדי להחזיר את התנועה טוענים אותו מחדש. ההזמנה והבחירות נשמרות */
    if (native && !st.still) { try { sessionStorage.setItem("bakery-a11y-focus", "1"); } catch (e) { /* לא חובה */ } location.reload(); return; }
    window.dispatchEvent(new CustomEvent("a11y:motion", { detail: { still: !!st.still } })); }
  window.A11Y = { still: function () { return !!st.still || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } };
  apply();

  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function build() {
    var wrap = make("div", "a11y"); wrap.setAttribute("role", "region"); wrap.setAttribute("aria-label", "נגישות");
    var btn = make("button", "a11y-btn"); btn.type = "button"; btn.setAttribute("aria-label", "תפריט נגישות"); btn.title = "תפריט נגישות"; btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "a11y-panel");
    btn.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" stroke-width="2.4"/><path transform="translate(7.2 7.2) scale(1.4)" fill="currentColor" d="M20.5 6c-2.610.7-5.670 1-8.500 1s-5.890-.3-8.500-1L3 8c1.860.5 4 .83 6 1v13h2v-6h2v6h2V9c2-.17 4.140-.5 6-1l-.5-2zM12 6c1.100 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z"/></svg>';
    var panel = make("div", "a11y-panel"); panel.id = "a11y-panel"; panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-labelledby", "a11y-h");
    var head = make("div", "a11y-head"), h = make("h2", "", "נגישות"); h.id = "a11y-h"; h.tabIndex = -1;
    var x = make("button", "a11y-x", "✕"); x.type = "button"; x.setAttribute("aria-label", "סגירת תפריט הנגישות"); head.appendChild(h); head.appendChild(x); panel.appendChild(head);

    var sz = make("div", "a11y-size"); sz.setAttribute("role", "group"); sz.setAttribute("aria-label", "גודל טקסט");
    var less = make("button", "", "א−"), now = make("span"), more = make("button", "", "א+"); less.type = more.type = "button"; less.setAttribute("aria-label", "א− הקטנת טקסט"); more.setAttribute("aria-label", "א+ הגדלת טקסט"); now.setAttribute("role", "status");
    [less, now, more].forEach(function (e) { sz.appendChild(e); }); panel.appendChild(sz);
    less.addEventListener("click", function () { if (size > 0) { size--; save(); draw(); } }); more.addEventListener("click", function () { if (size < 3) { size++; save(); draw(); } });

    var list = make("ul", "a11y-opts"), bs = OPTS.map(function (o) {
      var li = make("li"), b = make("button", "a11y-opt", o[1]); b.type = "button"; b.addEventListener("click", function () { st[o[0]] = !st[o[0]]; save(); draw(); if (o[0] === "still") motion(); });
      li.appendChild(b); list.appendChild(li); return b;
    }); panel.appendChild(list);
    var foot = make("div", "a11y-foot"), reset = make("button", "", "איפוס"), link = make("a", "", "הצהרת נגישות"); reset.type = "button"; link.href = "accessibility.html";
    reset.addEventListener("click", function () { var was = st.still; st = {}; size = 0; save(); draw(); if (was) motion(); }); foot.appendChild(link); foot.appendChild(reset); panel.appendChild(foot);

    function draw() {
      now.textContent = "טקסט " + SIZES[size]; less.setAttribute("aria-disabled", String(size === 0)); more.setAttribute("aria-disabled", String(size === 3));
      bs.forEach(function (b, i) { b.setAttribute("aria-pressed", String(!!st[OPTS[i][0]])); });
    }
    function toggle(open, keep) { panel.hidden = !open; btn.setAttribute("aria-expanded", String(open)); if (open) h.focus(); else if (!keep) btn.focus(); }
    btn.addEventListener("click", function () { toggle(panel.hidden); }); x.addEventListener("click", function () { toggle(false); });
    wrap.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { e.stopPropagation(); toggle(false); } });
    document.addEventListener("pointerdown", function (e) { if (!panel.hidden && !wrap.contains(e.target)) toggle(false, true); });
    wrap.addEventListener("focusout", function (e) { if (!panel.hidden && e.relatedTarget && !wrap.contains(e.relatedTarget)) toggle(false, true); });
    wrap.appendChild(btn); wrap.appendChild(panel); draw();
    var skip = document.querySelector(".skip"); if (skip) skip.parentNode.insertBefore(wrap, skip.nextSibling); else document.body.insertBefore(wrap, document.body.firstChild);

    /* כשחלון ההזמנה פתוח, גם הכפתור הזה וקישור הדילוג יוצאים מסדר המקלדת */
    function cart() { var host = document.getElementById("cart-host"), open = !!(host && host.children.length); wrap.inert = open; if (skip) skip.inert = open; }
    var host = document.getElementById("cart-host"); if (host) new MutationObserver(cart).observe(host, { childList: true });
    if (st.still) motion();
    try { if (sessionStorage.getItem("bakery-a11y-focus")) { sessionStorage.removeItem("bakery-a11y-focus"); btn.focus({ preventScroll: true }); } } catch (e) { /* לא חובה */ }
  }
  /* אחרי שהעגלה נבנתה */
  if (document.readyState === "complete") build(); else { var done = false; function go() { if (!done) { done = true; build(); } } document.addEventListener("DOMContentLoaded", function () { setTimeout(go, 0); }); window.addEventListener("load", go); }
})();
