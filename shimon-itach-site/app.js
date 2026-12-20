(function () {
  "use strict";
  function rnd(i) { var x = Math.sin(i * 91.7 + 3) * 10000; return x - Math.floor(x); }
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CFG = window.SITE_CONFIG || { whatsapp: "" };
  if (!location.hash) { try { history.scrollRestoration = "manual"; } catch (e) {} scrollTo(0, 0); }
  var vhProbe = document.createElement("div"); vhProbe.style.cssText = "position:fixed;left:0;top:0;width:0;height:100svh;pointer-events:none;visibility:hidden"; document.body.appendChild(vhProbe);
  var VH = function () { return vhProbe.offsetHeight || innerHeight; };
  var lastW = innerWidth; var widthChanged = function () { if (innerWidth !== lastW) { lastW = innerWidth; return true; } return false; };
  /* slogan strip: only as many copies as needed to cover the screen plus one tile (keeps the animated layer small, which iOS needs), one tile per loop */
  var stripTrack = document.getElementById("strip-track");
  function buildStrip() {
    if (!stripTrack) return;
    var first = stripTrack.firstElementChild.cloneNode(true); stripTrack.innerHTML = ""; stripTrack.appendChild(first);
    var tile = first.getBoundingClientRect().width; if (!tile) return;
    var copies = Math.ceil(innerWidth / tile) + 2; for (var i = 1; i < copies; i++) stripTrack.appendChild(first.cloneNode(true));
    stripTrack.style.setProperty("--tile", tile.toFixed(2) + "px"); stripTrack.style.setProperty("--dur", (tile / 55).toFixed(2) + "s");
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildStrip); else addEventListener("load", buildStrip);
  buildStrip();
  var stripW = innerWidth; addEventListener("resize", function () { if (innerWidth !== stripW) { stripW = innerWidth; buildStrip(); } });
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
    var upd = function () { tick = false; var top = tt.getBoundingClientRect().top, from = VH() * 0.95, to = 90; setRoute(Math.max(0, Math.min(1, (from - top) / (from - to)))); };
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener("resize", upd); upd();
  } else setRoute(1);

  /* progress 0..1 of the normal page scroll: from the top until the horizon of the scene is near the top of the screen (the page scrolls normally, nothing is pinned) */
  var heroEnd = 400;
  function measureHero() { var sc = document.getElementById("scene"), ld = document.querySelector(".land"); if (!sc || !ld) return; var lr = ld.getBoundingClientRect(); heroEnd = Math.max(250, lr.top + scrollY + lr.height * (150 / 360) - 90); document.documentElement.dataset.heroEnd = String(Math.round(heroEnd)); }
  function heroP() { return Math.max(0, Math.min(1, scrollY / heroEnd)); }
  addEventListener("resize", function () { if (widthChanged()) measureHero(); }); addEventListener("load", measureHero); measureHero();
  /* sky: sunrise -> day -> sunset -> moon, driven by scroll through the hero (eased per frame) */
  var heroEl = document.getElementById("top"), sceneEl = document.getElementById("scene"), sg = document.getElementById("sg"), sun = document.getElementById("sun"), tint = document.getElementById("tint"), land = document.querySelector(".land");
  if (heroEl && sg) {
    var layers = [].slice.call(sg.children);
    var cp = 0, tp = 0, srun = false, sw = innerWidth;
    var paint = function (p) {
      var o0 = p < 0.35 ? 1 - p / 0.35 : 0, o1 = p < 0.35 ? p / 0.35 : p < 0.85 ? 1 - (p - 0.35) / 0.5 : 0, o2 = p < 0.35 ? 0 : p < 0.85 ? (p - 0.35) / 0.5 : 1;
      layers[0].style.opacity = o0.toFixed(3); layers[1].style.opacity = o1.toFixed(3); layers[2].style.opacity = o2.toFixed(3);
      var W = sceneEl.offsetWidth, H = sceneEl.offsetHeight, lr = land.getBoundingClientRect(), hr = sceneEl.getBoundingClientRect(), horizon = lr.top - hr.top + lr.height * (150 / 360);
      var sx = W * (0.12 + 0.76 * p), sy = horizon + 34 - Math.sin(Math.PI * p) * (horizon + 34 - H * 0.2);
      sun.style.transform = "translate3d(" + sx.toFixed(0) + "px," + sy.toFixed(0) + "px,0)";
      tint.style.opacity = (Math.max(0, (p - 0.6) / 0.4) + Math.max(0, 1 - p / 0.12) * 0.55).toFixed(2);
    };
    var sstep = function () { cp += (tp - cp) * 0.12; if (Math.abs(tp - cp) < 0.0008) { cp = tp; srun = false; } paint(cp); if (srun) requestAnimationFrame(sstep); };
    var saim = function () { tp = reduce ? 0.35 : heroP(); if (!srun) { srun = true; requestAnimationFrame(sstep); } };
    addEventListener("scroll", saim, { passive: true }); addEventListener("resize", function () { if (innerWidth !== sw) { sw = innerWidth; saim(); } }); addEventListener("load", saim); saim();
  }

  var truck = document.querySelector(".truck.photo");
  if (truck && !reduce) {
    /* waits until the truck is about mid-screen, then drives; leaves the right edge exactly as it leaves the top of the screen; eased every frame so it never looks choppy */
    var cur = 0, target = 0, running = false, geo = null, tw = innerWidth;
    /* the truck waits (rising with the page) until it is about mid-screen, then drives; it leaves the right edge as it leaves the top */
    var aim = function () { if (!geo) { var r = truck.getBoundingClientRect(), c0 = r.top + scrollY + r.height / 2, st = Math.max(0, c0 - VH() * 0.5); geo = { dist: innerWidth * 0.97 + 24, start: st, end: st + 420 }; } var p = Math.max(0, Math.min(1, (scrollY - geo.start) / (geo.end - geo.start))); target = p * geo.dist; if (!running) { running = true; requestAnimationFrame(step); } };
    var step = function () { cur += (target - cur) * 0.12; if (Math.abs(target - cur) < 0.4) { cur = target; running = false; } truck.style.setProperty("--tx", cur.toFixed(1) + "px"); if (running) requestAnimationFrame(step); };
    addEventListener("scroll", aim, { passive: true }); addEventListener("resize", function () { if (innerWidth !== tw) { tw = innerWidth; geo = null; aim(); } }); window.addEventListener("load", function () { geo = null; aim(); }); aim();
  }

  /* dock: the blue pill follows the section in view, and the visitor's click */
  var dockLinks = [].slice.call(document.querySelectorAll(".dock a[data-s]")), dockSecs = dockLinks.map(function (a) { return document.getElementById(a.dataset.s); });
  var setDock = function (id) { dockLinks.forEach(function (a) { a.classList.toggle("on", a.dataset.s === id); }); };
  var dtick = false, lockUntil = 0, spy = function () { dtick = false; if (Date.now() < lockUntil) return; var mid = VH() * 0.45, cur = null; dockSecs.forEach(function (s) { if (!s) return; var r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) cur = s.id; }); setDock(cur); };
  addEventListener("scroll", function () { if (!dtick) { dtick = true; requestAnimationFrame(spy); } }, { passive: true }); spy();
  dockLinks.forEach(function (a) { a.addEventListener("click", function () { setDock(a.dataset.s); lockUntil = Date.now() + 1200; setTimeout(spy, 1250); }); });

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
