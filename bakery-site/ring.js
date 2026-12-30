/* Menu v5: category tabs, and for each group of related products a 3D ring ("roulette") you spin with a finger.
   The nearest card to the front is the selected product; its details and add buttons sit under the ring. */
(function () {
  "use strict";
  var CFG = window.SITE_CONFIG || {};
  var all = (window.CATALOG || []).slice();
  var order = ["לחמים", "מאפים", "עוגות", "קינוחים", "ממרחים", "שתייה"];
  var rows = {
    "לחמים": [["לחמים וחלות", ["לחם", "פית", "חלה", "באגט"]], ["לחמניות", []]],
    "מאפים": [["קרואסונים ובורקס", ["קוראסון", "קרואסון", "בורקס", "פילו", "גביניות"]], ["עוד מאפים", []]],
    "עוגות": [
      ["עוגות גבינה וטירמיסו", ["גבינה", "ציזקייק", "טירמיסו", "לוטוס", "פאי", "מרנג", "פריזייה"]],
      ["שוקולד ואוראו", ["שוקולד", "אוראו", "סניקרס", "ניקול", "טופי", "סופרנו", "בראוניס", "באסקית", "בלגי", "רד ו", "קינדר", "נוצ'ולטו", "היער", "קנדי", "אלפחורס", "מדגסקר", "הוואנה", "3 "]],
      ["עוגות ושמרים", []]
    ],
    "קינוחים": [["עוגיות", ["עוגיות", "קוקי", "קראמבל"]], ["דונאטס, מאפינס וקאפקייק", ["דונאט", "מאפינס", "קאפ", "מארז", "סינבון"]], ["שוקולד ומתוקים", []]],
    "ממרחים": [["ממרחים", []]],
    "שתייה": [["שתייה קרה", []]]
  };
  /* Stand-in photos from the bakery's own Instagram until product photos arrive. img/products/<id>.jpg wins when listed in SITE_CONFIG.productImages. */
  var photos = {
    bread: ["img-draft/more/m-10.jpg", "img-draft/more/m-03.jpg", "img-draft/more/m-09.jpg", "img-draft/more/m-12.jpg"],
    roll: ["img-draft/more/m-12.jpg", "img-draft/more/m-09.jpg"],
    croissant: ["img-draft/more/m-02.jpg", "img-draft/more/m-09.jpg"],
    pie: ["img-draft/more/m-04.jpg"],
    cake: ["img-draft/more/m-08.jpg", "img-draft/more/m-06.jpg", "img-draft/more/m-05.jpg"],
    donut: ["img-draft/more/m-06.jpg", "img-draft/more/m-01.jpg", "img-draft/more/m-08.jpg"],
    cookie: ["img-draft/more/m-06.jpg"],
    cup: ["img-draft/more/m-11.jpg", "img-draft/more/m-05.jpg"],
    bottle: ["img-draft/more/m-05.jpg"],
    cupcake: ["img-draft/more/m-08.jpg", "img-draft/more/m-06.jpg", "img-draft/more/m-05.jpg"],
    jar: ["img-draft/more/m-04.jpg"]
  };
  var NS = "http://www.w3.org/2000/svg";
  var ICONS = {
    bread: "M8 38c0-10 9-18 24-18s24 8 24 18c0 3-2 5-5 5H13c-3 0-5-2-5-5z M22 27l5 9 M32 25l4 10 M42 28l3 7",
    roll: "M8 42a24 18 0 0 1 48 0z M20 34l4 8 M32 30l2 12 M44 34l-2 8",
    croissant: "M6 42c4-15 14-24 26-24s22 9 26 24c-5-4-9-4-13 0-3-5-8-7-13-7s-10 2-13 7c-4-4-8-4-13 0z M24 26l3 9 M32 24v10 M40 26l-3 9",
    pie: "M8 44a24 24 0 0 1 48 0z M16 40l9-12 M26 40l9-14 M36 40l9-12",
    cake: "M8 48h48 M12 48V34h40v14 M12 34c4-6 8 2 13-2s8 4 13 0 9 2 14-2 M32 22v6 M32 18a2 2 0 1 0 0 .1",
    donut: "M32 10a22 22 0 1 0 .1 0z M32 26a6 6 0 1 0 .1 0z M18 20l4 3 M42 18l-3 4 M46 34l-5 1 M20 44l4-3",
    cookie: "M32 10a22 22 0 1 0 .1 0z M24 24l1 .1 M38 22l1 .1 M30 34l1 .1 M42 36l1 .1 M22 40l1 .1",
    cup: "M12 22h30v16a12 12 0 0 1-12 12h-6A12 12 0 0 1 12 38z M42 26h4a6 6 0 0 1 0 12h-4 M20 10c-3 3 3 5 0 8 M30 10c-3 3 3 5 0 8",
    bottle: "M26 8h12v8l4 8v30H22V24l4-8z M22 34h20",
    cupcake: "M16 32h32l-4 20H20z M14 32c0-10 8-18 18-18s18 8 18 18",
    jar: "M18 16h28v6H18z M20 22h24v30H20z M24 32h16v10H24z"
  };
  function iconFor(p) {
    var n = p.name;
    function has(list) { for (var i = 0; i < list.length; i++) if (n.indexOf(list[i]) > -1) return true; return false; }
    if (p.category === "שתייה") return has(["קפה", "אייס", "קולה", "פיוז", "מים"]) && !has(["קולה", "פיוז"]) ? "cup" : "bottle";
    if (has(["קוראסון", "קרואסון"])) return "croissant";
    if (has(["בורקס", "פילו", "פשטידה", "גביניות", "פריך"])) return "pie";
    if (has(["דונאט", "סופגני", "אוזני"])) return "donut";
    if (has(["קאפ", "מאפינס"])) return "cupcake";
    if (has(["עוגיות", "קוקי", "קראמבל", "כדורי"])) return "cookie";
    if (has(["לחמני", "שמני", "אצבע", "בייגל", "המבורגר"]) && p.category === "לחמים") return "roll";
    if (p.category === "לחמים") return "bread";
    if (p.category === "ממרחים") return "jar";
    if (p.category === "עוגות") return "cake";
    return p.category === "מאפים" ? "pie" : "cake";
  }
  function svgIcon(kind) {
    var s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 64 64"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false"); s.setAttribute("class", "ico");
    var p = document.createElementNS(NS, "path"); p.setAttribute("d", ICONS[kind] || ICONS.cake); s.appendChild(p); return s;
  }

  var state = { cat: "לחמים", q: "", kos: "" };
  var elTabs = document.getElementById("tabs");
  var elRings = document.getElementById("rings");
  var elKos = document.getElementById("kos");
  var elQ = document.getElementById("q");
  var elCount = document.getElementById("count");
  if (!elRings) return;
  var rings = [];
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function norm(t) { return (t || "").toLowerCase().replace(/[֑-ׇ]/g, "").replace(/["'׳״]/g, "").replace(/קרואסון|קוראסון|קורסאון|קרוסון/g, "קרואסון").replace(/רוגעלך|רוגלעך|רוגלאך/g, "רוגלך").trim(); }
  function money(n) { return "₪" + (Math.round(n * 100) / 100).toString().replace(/[.]0+$/, ""); }
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function rowOf(cat, p) {
    var defs = rows[cat] || [["", []]];
    for (var i = 0; i < defs.length; i++) { var w = defs[i][1]; if (!w.length) return defs[i][0]; for (var j = 0; j < w.length; j++) if (p.name.indexOf(w[j]) > -1) return defs[i][0]; }
    return defs[defs.length - 1][0];
  }
  function filtered() { return all.filter(function (p) { return (!state.kos || p.kosher === state.kos) && (!state.q || norm(p.name).indexOf(norm(state.q)) > -1); }); }
  function photoFor(p, idx) {
    var pid = p.variants[0].id;
    if (CFG.productImages && CFG.productImages[pid]) return "img/products/" + pid + ".jpg";
    var kind = iconFor(p);
    if (CFG.typeImages && CFG.typeImages.indexOf(kind) > -1) return "img/types/" + kind + ".jpg";
    var list = photos[kind] || photos.bread; var n = typeof idx === "number" ? idx : (parseInt(String(pid).replace(/\D/g, ""), 10) || 0);
    return list[n % list.length];
  }

  /* ---------- the ring ---------- */
  function Ring(items, mount, label) {
    var self = this;
    var N = items.length;
    var wide = window.innerWidth >= 900;
    var CW = wide ? 230 : 150, CH = wide ? 300 : 205, GAP = wide ? 20 : 10;
    var step = 360 / Math.max(N, 1);
    var R = N >= 6 ? Math.max(wide ? 640 : 300, (CW + GAP) / (2 * Math.tan(Math.PI / N))) : 0;
    var theta = 0, vel = 0, sel = -1, raf = 0, dragging = false, moved = 0, lastX = 0, lastT = 0, samples = [];
    var view = make("div", "ring-view");
    var stage = make("div", "ring-stage");
    view.style.height = (CH + 60) + "px";
    view.setAttribute("role", "group"); view.setAttribute("aria-roledescription", "קרוסלה"); view.setAttribute("aria-label", label + ". גללו עם האצבע או עם החיצים"); view.tabIndex = 0;
    var cards = items.map(function (p, i) {
      var c = make("div", "ring-card"); c.setAttribute("role", "button"); c.tabIndex = -1; c.style.width = CW + "px"; c.style.height = CH + "px"; c.style.marginLeft = (-CW / 2) + "px"; c.style.marginTop = (-CH / 2) + "px";
      var img = make("img", "ring-img"); img.alt = ""; img.src = photoFor(p, i); img.loading = "lazy"; img.decoding = "async"; img.draggable = false;
      var shade = make("div", "ring-shade");
      var ico = svgIcon(iconFor(p));
      var meta = make("div", "ring-meta"); meta.appendChild(make("span", "ring-name", p.name));
      var lo = Math.min.apply(null, p.variants.map(function (v) { return v.price; }));
      var pr = make("span", "ring-price", (p.variants.length > 1 ? "מ-" : "") + money(lo)); pr.setAttribute("dir", "ltr"); meta.appendChild(pr);
      c.setAttribute("aria-label", p.name + ", " + (p.variants.length > 1 ? "החל מ-" : "") + money(lo));
      c.appendChild(img); c.appendChild(shade); c.appendChild(ico); c.appendChild(meta);
      c.addEventListener("click", function () { if (moved > 6) return; self.to(i); });
      stage.appendChild(c); return c;
    });
    view.appendChild(stage); mount.appendChild(view);
    var live = make("p", "sr"); live.setAttribute("aria-live", "polite"); mount.appendChild(live);
    var detail = make("div", "ring-detail"); mount.appendChild(detail);
    var nav = make("div", "ring-nav");
    var prev = make("button", "rbtn", "›"); prev.type = "button"; prev.setAttribute("aria-label", "הקודם: " + label);
    var next = make("button", "rbtn", "‹"); next.type = "button"; next.setAttribute("aria-label", "הבא: " + label);
    prev.addEventListener("click", function () { self.to(((sel - 1) + N) % N, true); });
    next.addEventListener("click", function () { self.to((sel + 1) % N, true); });
    nav.appendChild(prev); nav.appendChild(next); mount.appendChild(nav);

    function mark() { cards.forEach(function (c, i) { c.classList.toggle("sel", i === sel); c.setAttribute("aria-pressed", String(i === sel)); }); }
    function paint() {
      if (R > 0) {
        stage.style.transform = "translateZ(" + (-R) + "px) rotateY(" + theta + "deg)";
        for (var i = 0; i < N; i++) {
          var a = i * step + theta; var f = Math.cos(a * Math.PI / 180);
          var o = reduce ? 1 : 0.22 + 0.78 * Math.pow((f + 1) / 2, 1.6);
          cards[i].style.opacity = String(Math.max(0.18, Math.min(1, o)));
          cards[i].style.transform = "rotateY(" + (i * step) + "deg) translateZ(" + R + "px)";
          cards[i].style.pointerEvents = f > 0.2 ? "auto" : "none";
        }
      }
      var idx = ((Math.round(-theta / step) % N) + N) % N;
      if (idx !== sel) { sel = idx; showDetail(); mark(); }
    }
    function showDetail() {
      var p = items[sel]; detail.innerHTML = "";
      var top = make("div", "dt-top"); top.appendChild(make("h4", "dt-name", p.name));
      if (p.kosher) top.appendChild(make("span", "dt-kos", p.kosher));
      detail.appendChild(top);
      var ul = make("ul", "dt-vars");
      p.variants.forEach(function (v) {
        var li = make("li", "dt-var"); li.appendChild(make("span", "dt-size", v.size || "מחיר"));
        var pr = make("span", "dt-price", money(v.price)); pr.setAttribute("dir", "ltr"); li.appendChild(pr);
        var b = make("button", "add", "הוספה"); b.type = "button"; b.setAttribute("aria-label", "הוספה להזמנה: " + p.name + (v.size ? " (" + v.size + ")" : ""));
        b.addEventListener("click", function () { if (window.Cart) window.Cart.add({ id: v.id, name: p.name, size: v.size, price: v.price }, b); });
        li.appendChild(b); ul.appendChild(li);
      });
      detail.appendChild(ul);
      live.textContent = p.name + ", " + (sel + 1) + " מתוך " + N;
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    function snapTo(targetTheta) {
      stop();
      if (reduce) { theta = targetTheta; paint(); return; }
      var from = theta, t0 = performance.now(), dur = 380;
      (function tick(t) { var k = Math.min(1, (t - t0) / dur); var e = 1 - Math.pow(1 - k, 3); theta = from + (targetTheta - from) * e; paint(); if (k < 1) raf = requestAnimationFrame(tick); else raf = 0; })(t0);
    }
    function nearest() { return Math.round(theta / step) * step; }
    function coast() {
      stop(); if (reduce) { theta = nearest(); paint(); return; }
      var last = performance.now();
      (function tick(t) {
        var dt = Math.min(40, t - last); last = t;
        theta += vel * dt; vel *= Math.exp(-dt / 520); paint();
        if (Math.abs(vel) > 0.012) raf = requestAnimationFrame(tick); else { raf = 0; snapTo(nearest()); }
      })(last);
    }
    function keys(e) { if (e.key === "ArrowLeft") { e.preventDefault(); next.click(); } else if (e.key === "ArrowRight") { e.preventDefault(); prev.click(); } }
    self.to = function (i, force) {
      if (R === 0) { sel = i; showDetail(); mark(); return; }
      var cur = ((Math.round(-theta / step) % N) + N) % N; var d = i - cur;
      if (d > N / 2) d -= N; if (d < -N / 2) d += N;
      snapTo(theta - d * step);
    };
    if (R === 0) { /* fewer than six items: plain row instead of a ring */
      view.classList.add("flat"); stage.style.transform = "none";
      cards.forEach(function (c, i) { c.style.position = "relative"; c.style.margin = "0 6px"; c.style.transform = "none"; });
      view.addEventListener("keydown", keys); sel = 0; showDetail(); mark(); nav.hidden = true; return;
    }
    function down(e) { stop(); dragging = true; moved = 0; lastX = e.clientX; lastT = performance.now(); samples = []; vel = 0; try { view.setPointerCapture(e.pointerId); } catch (x) {} view.classList.add("drag"); }
    function move(e) {
      if (!dragging) return; var dx = e.clientX - lastX; moved += Math.abs(dx); lastX = e.clientX;
      var gain = (wide ? 0.42 : 0.62); theta += dx * gain;
      var now = performance.now(); samples.push([now, theta]); while (samples.length > 6) samples.shift(); paint();
    }
    function up() {
      if (!dragging) return; dragging = false; view.classList.remove("drag");
      var a = samples[0], b = samples[samples.length - 1];
      vel = a && b && b[0] > a[0] && performance.now() - b[0] < 120 ? ((b[1] - a[1]) / (b[0] - a[0])) * 1.5 : 0;
      vel = Math.max(-2.2, Math.min(2.2, vel));
      if (Math.abs(vel) > 0.05) coast(); else snapTo(nearest());
    }
    view.addEventListener("pointerdown", down); view.addEventListener("pointermove", move); view.addEventListener("pointerup", up); view.addEventListener("pointercancel", up);
    view.addEventListener("wheel", function (e) { var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0); if (!d) return; e.preventDefault(); stop(); theta -= d * 0.3; paint(); clearTimeout(self._w); self._w = setTimeout(function () { snapTo(nearest()); }, 140); }, { passive: false });
    view.addEventListener("keydown", keys);
    paint();
    self.destroy = function () { stop(); };
  }

  /* ---------- page ---------- */
  var catPhoto = { "לחמים": "img-draft/more/m-10.jpg", "מאפים": "img-draft/more/m-04.jpg", "עוגות": "img-draft/more/m-08.jpg", "קינוחים": "img-draft/more/m-06.jpg", "ממרחים": "img-draft/more/m-04.jpg", "שתייה": "img-draft/more/m-05.jpg" };
  /* הכפתורים נבנים מחדש בכל בחירה, ולכן מחזירים אליהם את הפוקוס */
  function refocus(host, q) { var n = host.querySelector(q); if (n) n.focus({ preventScroll: true }); }
  function renderTabs(counts) {
    elTabs.innerHTML = "";
    order.forEach(function (c) {
      if (!counts[c]) return;
      var sel = !state.q && state.cat === c;
      var b = make("button", "cat" + (sel ? " on" : "")); b.type = "button"; b.setAttribute("aria-pressed", String(sel));
      var ph = make("span", "cat-ph"); var im = make("img"); im.src = catPhoto[c]; im.alt = ""; im.loading = "lazy"; im.draggable = false; ph.appendChild(im);
      b.appendChild(ph); b.appendChild(make("span", "cat-name", c)); b.appendChild(make("span", "cat-n", counts[c] + " מוצרים"));
      b.addEventListener("click", function () { state.cat = c; state.q = ""; if (elQ) elQ.value = ""; render(); refocus(elTabs, ".cat.on"); });
      elTabs.appendChild(b);
    });
  }
  function renderKos() {
    elKos.innerHTML = "";
    ["חלבי", "פרווה", "טבעוני"].forEach(function (k) {
      if (!all.some(function (p) { return p.kosher === k; })) return;
      var b = make("button", "ktog", k); b.type = "button"; b.setAttribute("aria-pressed", String(state.kos === k));
      b.addEventListener("click", function () { state.kos = state.kos === k ? "" : k; render(); [].forEach.call(elKos.children, function (n) { if (n.textContent === k) n.focus({ preventScroll: true }); }); });
      elKos.appendChild(b);
    });
  }
  function render() {
    rings.forEach(function (r) { r.destroy && r.destroy(); }); rings = [];
    var list = filtered(); var counts = {}; list.forEach(function (p) { counts[p.category] = (counts[p.category] || 0) + 1; });
    if (!counts[state.cat]) { var first = order.filter(function (c) { return counts[c]; })[0]; if (first) state.cat = first; }
    renderTabs(counts); renderKos();
    var pool = state.q ? list : list.filter(function (p) { return p.category === state.cat; });
    elCount.textContent = list.length ? (state.q ? "נמצאו " + list.length + " מוצרים" : "") : "לא נמצאו מוצרים. נסו חיפוש אחר.";
    elRings.innerHTML = "";
    var groups = {}, names = [];
    pool.forEach(function (p) { var r = state.q ? p.category + ": " + rowOf(p.category, p) : rowOf(p.category, p); if (!groups[r]) { groups[r] = []; names.push(r); } groups[r].push(p); });
    names.sort(function (a, b) {
      function rank(n) { var parts = n.split(": "); var cat = parts.length > 1 ? parts[0] : state.cat; var row = parts.length > 1 ? parts[1] : n; var ci = order.indexOf(cat); var defs = (rows[cat] || []).map(function (d) { return d[0]; }); return ci * 10 + Math.max(0, defs.indexOf(row)); }
      return rank(a) - rank(b);
    });
    names.forEach(function (n) {
      var block = make("section", "ring-block");
      block.appendChild(make("h3", "ring-title", n.indexOf(": ") > -1 ? n.split(": ")[1] : n));
      var mount = make("div", "ring-mount"); block.appendChild(mount); elRings.appendChild(block);
      rings.push(new Ring(groups[n], mount, n));
    });
  }
  if (elQ) elQ.addEventListener("input", function () { state.q = elQ.value; var pos = elQ.selectionStart; render(); elQ.focus(); try { elQ.setSelectionRange(pos, pos); } catch (e) {} });
  render();
})();
