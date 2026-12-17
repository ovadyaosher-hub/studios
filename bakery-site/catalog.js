/* Catalog v4: each category is a tab that opens; inside it, one to three horizontal scrolling rows of related products. */
(function () {
  "use strict";
  var all = (window.CATALOG || []).slice();
  var order = ["לחמים", "מאפים", "עוגות", "קינוחים", "ממרחים", "שתייה"];
  var intro = {
    "לחמים": "לחמים טריים שנאפים אצלנו במקום בכל יום.",
    "מאפים": "מאפים להפסקה קטנה עם קפה טוב.",
    "עוגות": "עוגות לצד כוס הקפה שלכם.",
    "קינוחים": "קינוחים לסיום מתוק של ארוחת הבוקר.",
    "ממרחים": "ממרחים שילוו את הלחם הטרי.",
    "שתייה": "קפה טוב ושתייה לצד המאפים."
  };
  /* Rows per category: the first row whose words appear in the product name wins; the last row takes the rest. */
  var rows = {
    "לחמים": [["לחמים וחלות", ["לחם", "פית", "חלה", "באגט"]], ["לחמניות", []]],
    "מאפים": [["קרואסונים ובורקס", ["קוראסון", "קרואסון", "בורקס", "פילו", "גביניות"]], ["עוד מאפים", []]],
    "עוגות": [
      ["עוגות גבינה וטירמיסו", ["גבינה", "ציזקייק", "טירמיסו", "לוטוס", "פאי", "מרנג", "פריזייה"]],
      ["שוקולד ואוראו", ["שוקולד", "אוראו", "סניקרס", "ניקול", "טופי", "סופרנו", "בראוניס", "באסקית", "בלגי", "רד ו", "קינדר", "נוצ'ולטו", "היער", "קנדי", "אלפחורס", "מדגסקר", "הוואנה", "3 "]],
      ["עוגות ושמרים", []]
    ],
    "קינוחים": [
      ["עוגיות", ["עוגיות", "קוקי", "קראמבל"]],
      ["דונאטס, מאפינס וקאפקייק", ["דונאט", "מאפינס", "קאפ", "מארז", "סינבון"]],
      ["שוקולד ומתוקים", []]
    ],
    "ממרחים": [["ממרחים", []]],
    "שתייה": [["שתייה קרה", []]]
  };
  var state = { q: "", kos: "", open: "" };
  var elCatalog = document.getElementById("catalog");
  var elKos = document.getElementById("kos");
  var elQ = document.getElementById("q");
  var elCount = document.getElementById("count");
  var elCats = document.getElementById("cats");
  if (!elCatalog) return;
  if (elCats) elCats.hidden = true;

  function norm(t) { return (t || "").toLowerCase().replace(/[֑-ׇ]/g, "").replace(/["'׳״]/g, "").trim(); }
  function money(n) { return "₪" + (Math.round(n * 100) / 100).toString().replace(/[.]0+$/, ""); }
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }

  function rowOf(cat, p) {
    var defs = rows[cat] || [["", []]];
    var n = p.name;
    for (var i = 0; i < defs.length; i++) {
      var words = defs[i][1];
      if (!words.length) return defs[i][0];
      for (var j = 0; j < words.length; j++) if (n.indexOf(words[j]) > -1) return defs[i][0];
    }
    return defs[defs.length - 1][0];
  }

  function visible() {
    return all.filter(function (p) {
      if (state.kos && p.kosher !== state.kos) return false;
      if (state.q && norm(p.name).indexOf(norm(state.q)) === -1) return false;
      return true;
    });
  }

  function buildKos() {
    elKos.innerHTML = "";
    function chip(label, value) {
      var b = make("button", "chip", label); b.type = "button"; b.setAttribute("aria-pressed", String(state.kos === value));
      b.addEventListener("click", function () { state.kos = value; render(); });
      elKos.appendChild(b);
    }
    chip("כל סוגי הכשרות", "");
    ["חלבי", "פרווה", "טבעוני"].forEach(function (k) { if (all.some(function (p) { return p.kosher === k; })) chip(k, k); });
  }

  function card(p) {
    var li = make("li", "pc");
    var head = make("div", "pc-head");
    head.appendChild(make("h5", "pc-name", p.name));
    if (p.kosher) head.appendChild(make("span", "pill pill-" + (p.kosher === "חלבי" ? "d" : p.kosher === "פרווה" ? "p" : "o"), p.kosher));
    li.appendChild(head);
    var ul = make("ul", "vars");
    p.variants.forEach(function (v) {
      var row = make("li", "var");
      row.appendChild(make("span", "var-size", v.size || "מחיר"));
      var pr = make("span", "var-price", money(v.price)); pr.setAttribute("dir", "ltr"); row.appendChild(pr);
      var addBtn = make("button", "add", "הוספה"); addBtn.type = "button";
      addBtn.setAttribute("aria-label", "הוספה להזמנה: " + p.name + (v.size ? " (" + v.size + ")" : ""));
      addBtn.addEventListener("click", function () { if (window.Cart) window.Cart.add({ id: v.id, name: p.name, size: v.size, price: v.price }); });
      row.appendChild(addBtn);
      ul.appendChild(row);
    });
    li.appendChild(ul);
    return li;
  }

  function scrollRow(title, items, catName) {
    var wrap = make("div", "rowblock");
    var head = make("div", "row-head");
    head.appendChild(make("h4", "", title + " (" + items.length + ")"));
    var nav = make("span", "row-nav");
    var scroller = make("ul", "scroller");
    scroller.setAttribute("tabindex", "0");
    scroller.setAttribute("role", "region");
    scroller.setAttribute("aria-label", catName + ": " + title + ". גלילה לצדדים");
    items.forEach(function (p) { scroller.appendChild(card(p)); });
    function step(dir) {
      var rtl = getComputedStyle(scroller).direction === "rtl";
      var amount = Math.max(240, scroller.clientWidth * 0.8) * dir * (rtl ? -1 : 1);
      scroller.scrollBy({ left: amount, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    var prev = make("button", "arrow", "›"); prev.type = "button"; prev.setAttribute("aria-label", "הקודמים");
    var next = make("button", "arrow", "‹"); next.type = "button"; next.setAttribute("aria-label", "הבאים");
    prev.addEventListener("click", function () { step(-1); });
    next.addEventListener("click", function () { step(1); });
    nav.appendChild(prev); nav.appendChild(next); head.appendChild(nav);
    wrap.appendChild(head); wrap.appendChild(scroller);
    return wrap;
  }

  function render() {
    buildKos();
    var list = visible();
    var searching = !!state.q;
    var byCat = {};
    list.forEach(function (p) { (byCat[p.category] = byCat[p.category] || []).push(p); });
    elCount.textContent = list.length ? "מוצגים " + list.length + " מוצרים" : "לא נמצאו מוצרים. נסו חיפוש אחר.";
    elCatalog.innerHTML = "";
    order.forEach(function (cat) {
      var items = byCat[cat];
      if (!items || !items.length) return;
      var isOpen = searching || state.open === cat;
      var sec = make("section", "acc" + (isOpen ? " open" : ""));
      var h = make("h3", "acc-h");
      var btn = make("button", "acc-btn"); btn.type = "button";
      btn.setAttribute("aria-expanded", String(isOpen));
      var panelId = "panel-" + order.indexOf(cat);
      btn.setAttribute("aria-controls", panelId);
      btn.appendChild(make("span", "acc-title", cat));
      btn.appendChild(make("span", "acc-count", items.length + " מוצרים"));
      btn.appendChild(make("span", "acc-chev", isOpen ? "−" : "+"));
      btn.addEventListener("click", function () { state.open = state.open === cat ? "" : cat; render(); var el = document.getElementById("acc-" + order.indexOf(cat)); if (el && state.open) el.scrollIntoView({ block: "start", behavior: "smooth" }); });
      h.appendChild(btn); sec.appendChild(h); sec.id = "acc-" + order.indexOf(cat);
      var panel = make("div", "acc-panel"); panel.id = panelId; panel.hidden = !isOpen;
      if (intro[cat]) panel.appendChild(make("p", "cat-intro", intro[cat]));
      var groups = {}, names = [];
      items.forEach(function (p) { var r = rowOf(cat, p); if (!groups[r]) { groups[r] = []; names.push(r); } groups[r].push(p); });
      var defs = (rows[cat] || []).map(function (d) { return d[0]; });
      names.sort(function (a, b) { return defs.indexOf(a) - defs.indexOf(b); });
      names.forEach(function (n) { if (isOpen) panel.appendChild(scrollRow(n, groups[n], cat)); });
      sec.appendChild(panel); elCatalog.appendChild(sec);
    });
  }

  elQ.addEventListener("input", function () {
    state.q = elQ.value; var pos = elQ.selectionStart; render();
    elQ.focus(); try { elQ.setSelectionRange(pos, pos); } catch (e) {}
  });
  render();
})();
