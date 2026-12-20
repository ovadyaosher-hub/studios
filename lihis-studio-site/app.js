(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CFG = window.SITE_CONFIG || { whatsapp: "" };
  var $ = function (id) { return document.getElementById(id); };
  var TABS = [
    { key: "bakery", label: "מאפייה", name: "חכמת הלחם (דוגמה)", acc: "#b3481f", photos: ["img/m-04.jpg", "img/m-05.jpg", "img/m-06.jpg", "img/m-08.jpg", "img/m-10.jpg", "img/m-11.jpg"], words: ["לחם טרי", "בוקר", "קפה", "עוגות", "מתוק", "היום"], pal: ["#f3e3c8", "#b3481f", "#fff8ec"], head: "לחם שנאפה הבוקר, במקום.", sub: "מאפייה ובית קפה. הזמנות בלחיצה." },
    { key: "drinks", label: "משקאות", name: "קוקטייל בפחית (דוגמה)", acc: "#d6336c", photos: [], words: ["TEQUILA", "RUM", "OUZO", "GIN", "NEW", "18+"], pal: ["#0a1a8c", "#d6336c", "#fff8ec"], head: "קוקטייל מוכן. פתחו והזמינו.", sub: "משקאות פרימיום לאירועים. הזמנה באתר." },
    { key: "yours", label: "העסק שלך", name: "העסק שלך", acc: "#0a1a8c", photos: [], words: ["חדש", "השבוע", "מבצע", "צוות", "סיפור", "קשר"], pal: ["#e0d6f5", "#0a1a8c", "#fff8ec"], head: "העסק שלך, בנוי נכון.", sub: "כל מה שלקוחות צריכים כדי לפנות." }
  ];
  var cur = TABS[0];
  function rnd(i) { var x = Math.sin(i * 91.7 + 3) * 10000; return x - Math.floor(x); }
  function tile(html, bg, color, img) { var d = document.createElement("div"); d.className = "t"; d.style.background = bg; d.style.color = color || "#fff"; if (img) { var im = document.createElement("img"); im.src = img; im.alt = ""; im.loading = "lazy"; d.appendChild(im); } else d.innerHTML = html; return d; }
  function fillBefore(el) { el.innerHTML = ""; var junk = ["!!!", "תמונה", "מבצע", "היי", "..", "שלום", "חדש!", "קניה", "##"]; for (var i = 0; i < 9; i++) { var g = Math.floor(120 + rnd(i) * 90); el.appendChild(tile(junk[i], "rgb(" + g + "," + (g - 20 + rnd(i + 5) * 30) + "," + (g - 40 + rnd(i + 9) * 60) + ")", "#444")); } }
  function fillAfter(el, t) { el.innerHTML = ""; for (var i = 0; i < 9; i++) { if (t.photos.length && i % 2 === 0) { el.appendChild(tile("", "#000", "#fff", t.photos[(i / 2) % t.photos.length])); } else { var dark = i % 4 === 1; el.appendChild(tile(t.words[i % t.words.length], dark ? t.pal[1] : t.pal[0], dark ? t.pal[2] : t.pal[1])); } } }
  function applyTab(t) {
    cur = t; var stack = $("stack"); stack.style.setProperty("--acc", t.acc); document.documentElement.style.setProperty("--acc", t.acc);
    $("ig-name").textContent = t.name; $("s-h").textContent = t.head; $("s-p").textContent = t.sub;
    fillBefore($("ig-before")); fillAfter($("ig-after"), t); fillBefore($("ba-b")); fillAfter($("ba-a"), t);
    [].forEach.call($("biz-tabs").children, function (b) { b.setAttribute("aria-selected", String(b.dataset.k === t.key)); });
  }
  var tabsEl = $("biz-tabs");
  TABS.forEach(function (t) { var b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.dataset.k = t.key; b.textContent = t.label; b.addEventListener("click", function () { applyTab(t); }); tabsEl.appendChild(b); });
  applyTab(TABS[0]);

  var T = [["שלב אחד", "עמוד אינסטגרם שמוכר.", "פיד אחיד, שפה ויזואלית ותוכן שמניע לפעולה."], ["שלב שני", "אתר שמביא פניות.", "מותאם לנייד, עם קופירייט, SEO והזמנות."], ["שלב שלוש", "מערכת ניהול שלך.", "הזמנות, מלאי ודוחות במקום אחד (חבילת פרימיום)."]];
  var stack = $("stack"), devs = [].slice.call(document.querySelectorAll(".dev")), steps = [].slice.call(document.querySelectorAll(".steps i"));
  var after = $("ig-after"), tag = $("ig-tag"), page = $("site-page"), kb = [].slice.call(document.querySelectorAll(".blur")), bars = [].slice.call($("chart").children);
  var lastA = -1;
  function ss(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function setStack(p) {
    var a = Math.min(2, Math.floor(p * 3)), t = p * 3 - a; if (p >= 1) { a = 2; t = 1; }
    devs.forEach(function (d, i) { d.classList.toggle("on", i === a); }); steps.forEach(function (s, i) { s.classList.toggle("on", i === a); });
    if (a !== lastA) { lastA = a; $("st-k").textContent = T[a][0]; $("st-h").textContent = T[a][1]; $("st-p").textContent = T[a][2]; }
    var o = a === 0 ? ss(.15, .85, t) : 1; after.style.opacity = o; tag.textContent = o > .5 ? "אחרי" : "לפני";
    var view = page.parentElement, max = Math.max(0, page.offsetHeight - view.clientHeight), s = a === 0 ? 0 : a === 1 ? ss(0, 1, t) : 1; page.style.transform = "translateY(" + (-max * s).toFixed(1) + "px)";
    var c = a === 2 ? ss(0, .8, t) : 0; kb.forEach(function (n) { n.textContent = Math.round(+n.dataset.n * c).toLocaleString("he-IL"); });
    bars.forEach(function (b, i) { b.style.height = (a === 2 ? 25 + 65 * rnd(i + 2) : 10) + "%"; });
  }
  if (reduce) { setStack(1); } else {
    var tick = false, upd = function () { tick = false; var total = stack.offsetHeight - innerHeight, y = (scrollY - stack.offsetTop) / total; setStack(Math.max(0, Math.min(1, y))); };
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener("resize", upd); upd();
  }

  var rng = $("ba-r"), line = $("ba-l"), baA = $("ba-a"); rng.dir = "ltr";
  function setBa(v) { baA.style.clipPath = "inset(0 0 0 " + v + "%)"; line.style.left = v + "%"; }
  rng.addEventListener("input", function () { setBa(+rng.value); }); setBa(50);

  var rv = [].slice.call(document.querySelectorAll(".r"));
  if ("IntersectionObserver" in window && !reduce) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .12 }); rv.forEach(function (x) { io.observe(x); }); } else rv.forEach(function (x) { x.classList.add("in"); });

  var f = $("cf"), sum = $("sum"), note = $("qnote");
  function chosen() { return [].slice.call(document.querySelectorAll(".chip[aria-pressed=true]")).map(function (c) { return c.textContent; }); }
  function text() { var d = f.elements; return ["שלום ליהיא, אשמח להצעה:", "שם: " + (d.name.value || "-"), "העסק: " + (d.biz.value || "-"), "מתעניינים ב: " + (chosen().join(", ") || "-")].join("\n"); }
  function refresh() { sum.textContent = text(); }
  f.addEventListener("input", refresh); $("chips").addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (!b) return; b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); refresh(); });
  $("copy").addEventListener("click", function () { (navigator.clipboard ? navigator.clipboard.writeText(text()) : Promise.reject()).then(function () { note.textContent = "הועתק."; }, function () { note.textContent = "לא הצלחנו להעתיק. סמנו ידנית."; }); });
  $("send").addEventListener("click", function () { if (!CFG.whatsapp) { note.textContent = "מספר הוואטסאפ עוד לא הוגדר (דמו). אפשר להעתיק את ההודעה."; return; } location.href = "https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(text()); });
  refresh();
})();
