(function () {
  "use strict";
  function rnd(i) { var x = Math.sin(i * 91.7 + 3) * 10000; return x - Math.floor(x); }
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
    var idx = 0; stopAt.forEach(function (s, i) { if (t >= s - 0.02) idx = i; });
    stops.forEach(function (s, i) { s.classList.toggle("on", i <= idx); });
    if (idx !== last) { last = idx; tt.textContent = steps[idx][0]; ts.textContent = steps[idx][1]; }
  }
  if (route && !reduce) {
    var tick = false;
    var upd = function () { tick = false; var r = route.getBoundingClientRect(), p = (innerHeight * 0.85 - r.top) / (r.height * 0.9); setRoute(Math.max(0, Math.min(1, p))); };
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener("resize", upd); upd();
  } else setRoute(1);

  function heroP() { var w = document.getElementById("heroWrap"); if (!w) return 0; return Math.max(0, Math.min(1, (scrollY - w.offsetTop) / Math.max(1, w.offsetHeight - innerHeight))); }
  /* sky: sunrise -> day -> sunset -> moon, driven by scroll through the hero (eased per frame) */
  var heroEl = document.getElementById("top"), sceneEl = document.getElementById("scene"), sg = document.getElementById("sg"), sun = document.getElementById("sun"), moon = document.getElementById("moon"), tint = document.getElementById("tint"), stars = document.getElementById("stars"), land = document.querySelector(".land");
  if (heroEl && sg) {
    for (var si = 0; si < 46; si++) { var st = document.createElement("i"); st.style.left = (rnd(si + 1) * 100).toFixed(1) + "%"; st.style.top = (rnd(si + 77) * 52).toFixed(1) + "%"; st.style.opacity = (0.4 + rnd(si + 9) * 0.6).toFixed(2); stars.appendChild(st); }
    var KEYS = [[0, [43, 58, 107], [255, 154, 98]], [0.3, [47, 111, 194], [159, 212, 245]], [0.72, [58, 47, 107], [255, 106, 61]], [1, [6, 10, 31], [20, 32, 74]]];
    var mix = function (a, b, t) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }); };
    var rgb = function (c) { return "rgb(" + c.join(",") + ")"; };
    var cp = 0, tp = 0, srun = false;
    var paint = function (p) {
      var k = 0; while (k < KEYS.length - 2 && p > KEYS[k + 1][0]) k++;
      var a = KEYS[k], b = KEYS[k + 1], t = Math.max(0, Math.min(1, (p - a[0]) / (b[0] - a[0])));
      sg.style.background = "linear-gradient(" + rgb(mix(a[1], b[1], t)) + "," + rgb(mix(a[2], b[2], t)) + ")";
      var W = sceneEl.offsetWidth, H = sceneEl.offsetHeight, lr = land.getBoundingClientRect(), hr = sceneEl.getBoundingClientRect(), horizon = lr.top - hr.top + lr.height * (150 / 360);
      var u = Math.min(1, p / 0.78), sx = W * (0.12 + 0.76 * u), sy = horizon + 30 - Math.sin(Math.PI * u) * (horizon - H * 0.2);
      sun.style.transform = "translate(" + sx.toFixed(0) + "px," + sy.toFixed(0) + "px)"; sun.style.opacity = String(Math.max(0, Math.min(1, (0.84 - p) / 0.1)));
      var m = Math.max(0, Math.min(1, (p - 0.78) / 0.22)), mx = W * (0.3 + 0.28 * m), my = horizon + 20 - m * (horizon - H * 0.22);
      moon.style.transform = "translate(" + mx.toFixed(0) + "px," + my.toFixed(0) + "px)"; moon.style.opacity = String(Math.min(1, m * 2));
      stars.style.opacity = String(Math.max(0, Math.min(1, (p - 0.8) / 0.2)));
      var night = Math.max(0, Math.min(1, (p - 0.7) / 0.3)), warm = Math.max(0, 1 - Math.abs(p - 0.72) / 0.14) * 0.2 + Math.max(0, 1 - p / 0.12) * 0.12;
      tint.style.background = night > 0.01 ? "rgba(6,12,44," + (night * 0.58).toFixed(2) + ")" : "rgba(255,120,40," + warm.toFixed(2) + ")";
      if (night > 0.01 && warm > 0.01) tint.style.background = "rgba(" + Math.round(255 - 249 * night) + "," + Math.round(120 - 108 * night) + "," + Math.round(40 + 4 * night) + "," + (warm * (1 - night) + night * 0.58).toFixed(2) + ")";
    };
    var sstep = function () { cp += (tp - cp) * 0.12; if (Math.abs(tp - cp) < 0.0008) { cp = tp; srun = false; } paint(cp); if (srun) requestAnimationFrame(sstep); };
    var saim = function () { tp = reduce ? 0.3 : heroP(); if (!srun) { srun = true; requestAnimationFrame(sstep); } };
    addEventListener("scroll", saim, { passive: true }); addEventListener("resize", saim); addEventListener("load", saim); saim();
  }

  var truck = document.querySelector(".truck.photo");
  if (truck && !reduce) {
    /* waits until the truck is about mid-screen, then drives; leaves the right edge exactly as it leaves the top of the screen; eased every frame so it never looks choppy */
    var cur = 0, target = 0, running = false, geo = null;
    var aim = function () { geo = { dist: innerWidth * 0.97 + 24 }; var p = Math.max(0, Math.min(1, (heroP() - 0.06) / 0.94)); target = p * geo.dist; if (!running) { running = true; requestAnimationFrame(step); } };
    var step = function () { cur += (target - cur) * 0.12; if (Math.abs(target - cur) < 0.4) { cur = target; running = false; } truck.style.setProperty("--tx", cur.toFixed(1) + "px"); if (running) requestAnimationFrame(step); };
    addEventListener("scroll", aim, { passive: true }); addEventListener("resize", aim); window.addEventListener("load", aim); aim();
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
