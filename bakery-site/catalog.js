(function () {
  var all = (window.CATALOG || []).slice();
  var order = ["לחמים", "מאפים", "עוגות", "קינוחים", "ממרחים", "שתייה"];
  var state = { q: "", cat: "", kos: "" };
  var intro = {
    "לחמים": "לחמים טריים שנאפים אצלנו במקום בכל יום.",
    "מאפים": "מאפים להפסקה קטנה עם קפה טוב.",
    "עוגות": "עוגות לצד כוס הקפה שלכם.",
    "קינוחים": "קינוחים לסיום מתוק של ארוחת הבוקר.",
    "ממרחים": "ממרחים שילוו את הלחם הטרי.",
    "שתייה": "קפה טוב ושתייה לצד המאפים."
  };
  var elCatalog = document.getElementById("catalog");
  var elCats = document.getElementById("cats");
  var elKos = document.getElementById("kos");
  var elQ = document.getElementById("q");
  var elCount = document.getElementById("count");
  if (!elCatalog) return;

  function norm(t) { return (t || "").toLowerCase().replace(/[֑-ׇ]/g, "").replace(/["'׳״]/g, "").trim(); }
  function money(n) { return "₪" + (Math.round(n * 100) / 100).toString().replace(/\.0+$/, ""); }
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }

  function chip(container, label, value, key, count) {
    var b = make("button", "chip", label);
    b.type = "button";
    if (count !== undefined) { var c = make("span", "chip-n", String(count)); b.appendChild(c); }
    b.setAttribute("aria-pressed", String(state[key] === value));
    b.addEventListener("click", function () { state[key] = value; render(); });
    container.appendChild(b);
  }

  function visible(excludeCat) {
    return all.filter(function (p) {
      if (!excludeCat && state.cat && p.category !== state.cat) return false;
      if (state.kos && p.kosher !== state.kos) return false;
      if (state.q && norm(p.name).indexOf(norm(state.q)) === -1) return false;
      return true;
    });
  }

  function buildChips() {
    elCats.innerHTML = ""; elKos.innerHTML = "";
    var base = visible(true);
    chip(elCats, "הכול", "", "cat", base.length);
    order.forEach(function (c) {
      var n = base.filter(function (p) { return p.category === c; }).length;
      if (n) chip(elCats, c, c, "cat", n);
    });
    chip(elKos, "כל סוגי הכשרות", "", "kos");
    ["חלבי", "פרווה", "טבעוני"].forEach(function (k) {
      if (all.some(function (p) { return p.kosher === k; })) chip(elKos, k, k, "kos");
    });
  }

  function card(p) {
    var li = make("li", "pc");
    var head = make("div", "pc-head");
    head.appendChild(make("h4", "pc-name", p.name));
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

  function render() {
    buildChips();
    var list = visible(false);
    elCount.textContent = list.length ? "מוצגים " + list.length + " מוצרים" : "לא נמצאו מוצרים. נסו חיפוש אחר.";
    elCatalog.innerHTML = "";
    order.forEach(function (cat) {
      var items = list.filter(function (p) { return p.category === cat; });
      if (!items.length) return;
      var sec = make("section", "cat"); sec.setAttribute("aria-label", cat);
      sec.appendChild(make("h3", "", cat)); if (intro[cat]) sec.appendChild(make("p", "cat-intro", intro[cat]));
      var ul = make("ul", "pgrid");
      items.forEach(function (p) { ul.appendChild(card(p)); });
      sec.appendChild(ul); elCatalog.appendChild(sec);
    });
  }

  elQ.addEventListener("input", function () {
    state.q = elQ.value; var pos = elQ.selectionStart; render();
    elQ.focus(); try { elQ.setSelectionRange(pos, pos); } catch (e) {}
  });
  render();
})();
