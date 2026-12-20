(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CFG = window.SITE_CONFIG || { whatsapp: "" };
  var steps = [["איסוף.", "מגיעים אליכם בשעה שקבענו."], ["העמסה.", "קשירה ובדיקה לפני שיוצאים."], ["דרך.", "עדכון בדרך, בלי שתצטרכו לשאול."], ["מסירה.", "נמסר, מתועד, ונסגר."]];
  var route = document.getElementById("route"), p = document.getElementById("path"), on = document.getElementById("path-on"), mini = document.getElementById("mini");
  var stops = [].slice.call(document.querySelectorAll(".stop")), tt = document.getElementById("route-title"), ts = document.getElementById("route-sub");
  var len = p ? p.getTotalLength() : 0, stopAt = [0, 0.34, 0.66, 1], last = -1;
  if (on) { on.style.strokeDasharray = len; }
  function setRoute(t) {
    if (!p) return;
    on.style.strokeDashoffset = String(len * (1 - t));
    var pt = p.getPointAtLength(len * t); mini.setAttribute("transform", "translate(" + pt.x + " " + pt.y + ")");
    var idx = 0; stopAt.forEach(function (s, i) { if (t >= s - 0.001) idx = i; });
    stops.forEach(function (s, i) { s.classList.toggle("on", i <= idx); });
    if (idx !== last) { last = idx; tt.textContent = steps[idx][0]; ts.textContent = steps[idx][1]; }
  }
  if (route && !reduce) {
    var tick = false;
    var upd = function () { tick = false; var r = route.getBoundingClientRect(), p = (innerHeight * 0.85 - r.top) / (r.height * 0.9); setRoute(Math.max(0, Math.min(1, p))); };
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener("resize", upd); upd();
  } else setRoute(1);

  var truck = document.querySelector(".truck.photo");
  if (truck && !reduce) {
    /* waits until the truck is about mid-screen, then drives; leaves the right edge exactly as it leaves the top of the screen; eased every frame so it never looks choppy */
    var cur = 0, target = 0, running = false, geo = null;
    var measure = function () { var prev = truck.style.getPropertyValue("--tx"); truck.style.setProperty("--tx", "0px"); var r = truck.getBoundingClientRect(), center = r.top + scrollY + r.height / 2; truck.style.setProperty("--tx", prev || "0px"); geo = { start: center - innerHeight * 0.55, end: center + r.height / 2, dist: innerWidth * 0.97 + 24 }; };
    var aim = function () { if (!geo) measure(); var p = Math.max(0, Math.min(1, (scrollY - geo.start) / Math.max(1, geo.end - geo.start))); target = p * geo.dist; if (!running) { running = true; requestAnimationFrame(step); } };
    var step = function () { cur += (target - cur) * 0.12; if (Math.abs(target - cur) < 0.4) { cur = target; running = false; } truck.style.setProperty("--tx", cur.toFixed(1) + "px"); if (running) requestAnimationFrame(step); };
    addEventListener("scroll", aim, { passive: true }); addEventListener("resize", function () { geo = null; aim(); }); window.addEventListener("load", function () { geo = null; aim(); }); aim();
  }

  var rv = [].slice.call(document.querySelectorAll(".r"));
  if ("IntersectionObserver" in window && !reduce) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .12 }); rv.forEach(function (x) { io.observe(x); }); }
  else rv.forEach(function (x) { x.classList.add("in"); });

  var f = document.getElementById("qf"), sum = document.getElementById("sum"), note = document.getElementById("qnote");
  function chosen() { return [].slice.call(document.querySelectorAll(".chip[aria-pressed=true]")).map(function (c) { return c.textContent; }); }
  function text() {
    var d = f.elements, bits = ["שלום, אשמח להצעת מחיר להובלה:"];
    bits.push("מאיפה: " + (d.from.value || "-")); bits.push("לאן: " + (d.to.value || "-"));
    bits.push("מה מובילים: " + (chosen().join(", ") || "-")); bits.push("מתי: " + (d.when.value || "-")); bits.push("שם וטלפון: " + (d.who.value || "-"));
    return bits.join("\n");
  }
  function refresh() { sum.textContent = text(); }
  f.addEventListener("input", refresh);
  document.getElementById("chips").addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (!b) return; b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); refresh(); });
  document.getElementById("copy").addEventListener("click", function () { (navigator.clipboard ? navigator.clipboard.writeText(text()) : Promise.reject()).then(function () { note.textContent = "הבקשה הועתקה."; }, function () { note.textContent = "לא הצלחנו להעתיק. סמנו את הטקסט ידנית."; }); });
  document.getElementById("send").addEventListener("click", function () {
    if (!CFG.whatsapp) { note.textContent = "מספר הוואטסאפ של החברה עוד לא הוגדר (דמו). אפשר להעתיק את הבקשה."; return; }
    location.href = "https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(text());
  });
  refresh();
})();
