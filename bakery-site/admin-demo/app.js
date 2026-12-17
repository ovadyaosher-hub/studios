/* STUDIOS bakery admin: interface. Logic lives in core.js. Data stays on this device (localStorage) with backup/restore. */
(function () {
  "use strict";
  var C = window.Core;
  var KEY = "bakery-admin-v1";
  var app = document.getElementById("app");
  var state = null;
  var view = "home";
  var ui = { orderFilter: "open", orderDate: "", prodQ: "", prodCat: "", stockTab: "products", weekStart: "", unlocked: false };
  var storageOk = true;

  /* ---------- tiny DOM helper ---------- */
  function el(tag, props) {
    var e = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (v === undefined || v === null || v === false) return;
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else if (k === "value") e.value = v;
      else if (k === "checked") e.checked = !!v;
      else e.setAttribute(k, v === true ? "" : v);
    });
    function add(kid) {
      if (kid === null || kid === undefined || kid === false) return;
      if (Array.isArray(kid)) kid.forEach(add);
      else e.appendChild(typeof kid === "string" ? document.createTextNode(kid) : kid);
    }
    for (var i = 2; i < arguments.length; i++) add(arguments[i]);
    return e;
  }
  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function dateHe(iso) { if (!iso) return ""; return "יום " + C.DAYS_HE[C.dayIndex(iso)] + " " + iso.slice(8) + "/" + iso.slice(5, 7); }
  function norm(t) { return String(t || "").toLowerCase().replace(/["'׳״]/g, "").trim(); }

  /* ---------- storage: failure is loud ---------- */
  function load() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { storageOk = false; }
    var s = null;
    if (raw) { try { s = C.migrate(JSON.parse(raw)); } catch (e) { s = null; } }
    if (!s) s = C.defaultState((window.SEED && window.SEED.products) || []);
    return s;
  }
  function save() {
    try {
      var text = JSON.stringify(state);
      localStorage.setItem(KEY, text);
      if (localStorage.getItem(KEY) !== text) throw new Error("verify");
      storageOk = true;
    } catch (e) { storageOk = false; }
    var b = document.getElementById("storage-banner");
    if (b) b.hidden = storageOk;
  }
  function commit(next, msg) { state = next; save(); if (msg) toast(msg); render(); }

  var toastTimer;
  function toast(msg) {
    var t = document.getElementById("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 3200);
  }

  /* ---------- bottom sheet ---------- */
  function sheet(title, body, actions) {
    var host = document.getElementById("sheet-host"); host.innerHTML = "";
    var back = el("div", { class: "backdrop", onclick: close });
    var box = el("div", { class: "sheet", role: "dialog", "aria-modal": "true", "aria-label": title },
      el("div", { class: "sheet-head" }, el("h2", { text: title }), el("button", { class: "icon-x", "aria-label": "סגירה", type: "button", onclick: close, text: "✕" })),
      el("div", { class: "sheet-body" }, body),
      actions ? el("div", { class: "sheet-actions" }, actions) : null);
    host.appendChild(back); host.appendChild(box);
    document.addEventListener("keydown", esc);
    var first = box.querySelector("input, select, textarea, button.btn"); if (first) setTimeout(function () { first.focus(); }, 30);
    function esc(e) { if (e.key === "Escape") close(); }
    function close() { host.innerHTML = ""; document.removeEventListener("keydown", esc); }
    sheet.close = close;
    return close;
  }
  function field(label, input, hint) { return el("label", { class: "field" }, el("span", { class: "flabel", text: label }), input, hint ? el("span", { class: "fhint", text: hint }) : null); }
  function inp(type, value, extra) { return el("input", Object.assign({ type: type, value: value == null ? "" : value }, extra || {})); }

  /* ---------- views ---------- */
  function homeView() {
    var t = today();
    var openToday = state.orders.filter(function (o) { return o.pickupDate === t && C.OPEN.indexOf(o.status) > -1; });
    var low = C.lowStock(state);
    var exp = C.expiringSoon(state, t, 3);
    var wk = C.weekStart(t);
    var slots = C.SLOTS.map(function (sl) {
      var names = C.shiftOf(state, t, sl.key).map(function (id) { var n = ""; state.staff.forEach(function (x) { if (x.id === id) n = x.name; }); return n; }).filter(Boolean);
      return el("li", {}, el("strong", { text: sl.he + ": " }), names.length ? names.join(", ") : "לא שובצו");
    });
    return el("div", { class: "view" },
      el("h1", { text: "בוקר טוב" }), el("p", { class: "muted", text: dateHe(t) }),
      el("button", { class: "btn btn-primary btn-big", type: "button", onclick: function () { openOrderForm(); }, text: "+ הזמנה חדשה" }),
      el("div", { class: "grid2" },
        el("section", { class: "card" }, el("h3", { text: "הזמנות להיום" }), el("p", { class: "big", text: String(openToday.length) }),
          el("button", { class: "link", type: "button", onclick: function () { go("orders"); ui.orderFilter = "today"; render(); }, text: "לרשימה" }),
          el("button", { class: "link", type: "button", onclick: function () { prepSheet(t); }, text: "רשימת הכנה" })),
        el("section", { class: "card" }, el("h3", { text: "מלאי נמוך" }), el("p", { class: "big " + (low.length ? "warn" : ""), text: String(low.length) }),
          el("button", { class: "link", type: "button", onclick: function () { go("stock"); }, text: "למלאי" }))),
      low.length ? el("section", { class: "card alert" }, el("h3", { text: "צריך להזמין" }), el("ul", { class: "plain" }, low.slice(0, 8).map(function (x) { return el("li", { text: x.label + ": נשארו " + x.stock + " (מינימום " + x.min + ")" }); }))) : null,
      exp.length ? el("section", { class: "card alert" }, el("h3", { text: "תפוגה קרובה" }), el("ul", { class: "plain" }, exp.map(function (x) { return el("li", { text: x.label + ": " + (x.expired ? "פג תוקף " : "עד ") + x.expiry }); }))) : null,
      el("section", { class: "card" }, el("h3", { text: "משמרות היום" }), el("ul", { class: "plain" }, slots), el("button", { class: "link", type: "button", onclick: function () { ui.weekStart = wk; go("shifts"); }, text: "לסידור השבוע" })),
      el("button", { class: "btn btn-big", type: "button", onclick: function () { go("reports"); }, text: "דוחות מכירות" }),
      state.products.length === 0 ? el("p", { class: "empty", text: "אין מוצרים עדיין. אפשר להוסיף במסך מוצרים." }) : null);
  }

  function itemsSummary(o) { return (o.items || []).map(function (it) { return it.qty + " " + C.productLabel(C.productById(state.products, it.pid)); }).join(", "); }

  function ordersView() {
    var t = today();
    var f = ui.orderFilter;
    var list = state.orders.filter(function (o) {
      if (f === "open") return C.OPEN.indexOf(o.status) > -1;
      if (f === "today") return o.pickupDate === t;
      if (f === "done") return o.status === "delivered" || o.status === "cancelled";
      return true;
    }).sort(function (a, b) { return (a.pickupDate + (a.pickupTime || "")) < (b.pickupDate + (b.pickupTime || "")) ? -1 : 1; });
    var chips = [["open", "פתוחות"], ["today", "להיום"], ["done", "הושלמו"], ["all", "הכול"]].map(function (c) {
      return el("button", { class: "chip", type: "button", "aria-pressed": String(f === c[0]), onclick: function () { ui.orderFilter = c[0]; render(); }, text: c[1] });
    });
    return el("div", { class: "view" },
      el("div", { class: "row-between" }, el("h1", { text: "הזמנות" }), el("button", { class: "btn btn-primary", type: "button", onclick: function () { openOrderForm(); }, text: "+ הזמנה" })),
      el("div", { class: "chips" }, chips,
        el("button", { class: "chip chip-ghost", type: "button", onclick: function () { prepSheet(ui.orderDate || t); }, text: "רשימת הכנה" })),
      list.length === 0 ? el("p", { class: "empty", text: "אין הזמנות במסנן הזה. לחצו על + הזמנה כדי להוסיף." }) :
        el("ul", { class: "cards" }, list.map(orderCard)));
  }

  function orderCard(o) {
    var total = C.orderTotal(o, state.products);
    var wa = C.whatsappLink(o.phone, C.orderMessage(o, state.products, state.business));
    return el("li", { class: "card order st-" + o.status },
      el("div", { class: "row-between" }, el("strong", { text: o.customer || "ללא שם" }), el("span", { class: "tag tag-" + o.status, text: C.STATUS_HE[o.status] })),
      el("p", { class: "muted", text: (o.type === "delivery" ? "משלוח" : "איסוף") + " · " + dateHe(o.pickupDate) + (o.pickupTime ? " · " + o.pickupTime : "") }),
      el("p", { text: itemsSummary(o) || "ללא פריטים" }),
      o.notes ? el("p", { class: "muted", text: "הערה: " + o.notes }) : null,
      el("div", { class: "row-between" }, el("strong", { class: "ltr", text: C.money(total) }),
        el("select", { "aria-label": "סטטוס הזמנה", onchange: function (e) { changeStatus(o.id, e.target.value); } },
          C.STATUSES.map(function (s) { return el("option", { value: s, selected: s === o.status ? "selected" : null, text: C.STATUS_HE[s] }); }))),
      el("div", { class: "actions" },
        el("button", { class: "link", type: "button", onclick: function () { openOrderForm(o); }, text: "עריכה" }),
        wa ? el("a", { class: "link", href: wa, target: "_blank", rel: "noopener", text: "וואטסאפ ללקוח" }) : el("span", { class: "muted", text: "אין טלפון תקין" })));
  }

  function changeStatus(id, status) {
    try {
      var r = C.setOrderStatus(state, id, status);
      commit(r.state, "הסטטוס עודכן");
      if (r.warnings.length) setTimeout(function () { toast(r.warnings[0] + (r.warnings.length > 1 ? " ועוד " + (r.warnings.length - 1) : "")); }, 500);
    } catch (e) { toast("שגיאה: " + e.message); }
  }

  function prepSheet(date) {
    var dateIn = inp("date", date);
    var out = el("div", {});
    function draw() {
      out.innerHTML = "";
      var list = C.prepList(state.orders, state.products, dateIn.value);
      if (!list.length) { out.appendChild(el("p", { class: "empty", text: "אין הזמנות פתוחות לתאריך הזה." })); return; }
      var cat = null, ul = el("ul", { class: "plain prep" });
      list.forEach(function (x) { if (x.category !== cat) { cat = x.category; ul.appendChild(el("li", { class: "prep-cat", text: cat || "אחר" })); } ul.appendChild(el("li", {}, el("span", { class: "ltr qty", text: x.qty + " ×" }), " " + x.label)); });
      out.appendChild(ul);
      out.appendChild(el("button", { class: "btn", type: "button", onclick: function () { window.print(); }, text: "הדפסה" }));
    }
    dateIn.addEventListener("change", function () { ui.orderDate = dateIn.value; draw(); });
    draw();
    sheet("רשימת הכנה", [field("תאריך", dateIn), out]);
  }

  function openOrderForm(existing) {
    var o = existing ? JSON.parse(JSON.stringify(existing)) : { id: C.uid("o"), created: Date.now(), customer: "", phone: "", type: "pickup", pickupDate: today(), pickupTime: "", items: [], status: "new", notes: "" };
    var name = inp("text", o.customer, { autocomplete: "name" });
    var phone = inp("tel", o.phone, { inputmode: "tel", autocomplete: "tel", dir: "ltr" });
    var type = el("select", {}, [["pickup", "איסוף"], ["delivery", "משלוח"]].map(function (x) { return el("option", { value: x[0], selected: o.type === x[0] ? "selected" : null, text: x[1] }); }));
    var date = inp("date", o.pickupDate);
    var time = inp("time", o.pickupTime);
    var notes = el("textarea", { rows: "2", text: o.notes || "" });
    var linesBox = el("ul", { class: "plain lines" });
    var totalEl = el("p", { class: "total" });
    var q = inp("search", "", { placeholder: "חיפוש מוצר להוספה", autocomplete: "off" });
    var results = el("ul", { class: "plain picker" });
    function drawLines() {
      linesBox.innerHTML = "";
      o.items.forEach(function (it, i) {
        var p = C.productById(state.products, it.pid);
        linesBox.appendChild(el("li", { class: "line" },
          el("span", { class: "line-name", text: C.productLabel(p) }),
          el("span", { class: "stepper" },
            el("button", { type: "button", "aria-label": "פחות", onclick: function () { it.qty -= 1; if (it.qty <= 0) o.items.splice(i, 1); drawLines(); }, text: "−" }),
            el("span", { class: "ltr", text: String(it.qty) }),
            el("button", { type: "button", "aria-label": "יותר", onclick: function () { it.qty += 1; drawLines(); }, text: "+" }))));
      });
      if (!o.items.length) linesBox.appendChild(el("li", { class: "empty", text: "עוד לא נבחרו מוצרים" }));
      totalEl.textContent = "סה\"כ: " + C.money(C.orderTotal(o, state.products));
    }
    function drawResults() {
      results.innerHTML = "";
      var s = norm(q.value); if (!s) return;
      state.products.filter(function (p) { return p.active !== false && norm(p.name).indexOf(s) > -1; }).slice(0, 8).forEach(function (p) {
        results.appendChild(el("li", {}, el("button", { class: "pick", type: "button", onclick: function () {
          var ex = o.items.filter(function (x) { return x.pid === p.id; })[0];
          if (ex) ex.qty += 1; else o.items.push({ pid: p.id, qty: 1, price: p.price });
          q.value = ""; drawResults(); drawLines(); q.focus();
        } }, el("span", { text: C.productLabel(p) }), el("span", { class: "ltr", text: p.price != null ? C.money(p.price) : "בלי מחיר" }))));
      });
    }
    q.addEventListener("input", drawResults);
    drawLines();
    var pasteBox = el("textarea", { rows: "3", placeholder: "הדביקו כאן הודעת הזמנה מהאתר", "aria-label": "הודעת הזמנה מהאתר" });
    var pasteBtn = el("button", { class: "btn", type: "button", text: "מילוי הטופס מההודעה", onclick: function () {
      var r = C.parseOrderText(pasteBox.value, state.products);
      if (!r.items.length) { toast(r.problems[0] || "לא הצלחתי לקרוא את ההודעה"); return; }
      if (r.customer) name.value = r.customer;
      phone.value = r.phone || phone.value; type.value = r.type; if (r.pickupDate) date.value = r.pickupDate; time.value = r.pickupTime || time.value;
      if (r.notes) notes.value = r.notes;
      o.items = r.items; drawLines(); drawResults();
      toast(r.problems.length ? "מולא, אבל: " + r.problems.join(" · ") : "ההזמנה מולאה. בדקו ולחצו יצירה.");
    } });
    var save = el("button", { class: "btn btn-primary", type: "button", text: existing ? "שמירה" : "יצירת הזמנה", onclick: function () {
      if (!name.value.trim()) { toast("חסר שם לקוח"); name.focus(); return; }
      if (!o.items.length) { toast("בחרו לפחות מוצר אחד"); q.focus(); return; }
      if (phone.value.trim() && !C.phoneDigits(phone.value)) { toast("מספר הטלפון לא נראה תקין"); phone.focus(); return; }
      o.customer = name.value.trim(); o.phone = phone.value.trim(); o.type = type.value; o.pickupDate = date.value; o.pickupTime = time.value; o.notes = notes.value.trim(); o.updated = Date.now();
      var next = Object.assign({}, state);
      next.orders = existing ? state.orders.map(function (x) { return x.id === o.id ? o : x; }) : state.orders.concat([o]);
      sheet.close(); commit(next, existing ? "ההזמנה עודכנה" : "ההזמנה נוצרה");
    } });
    var actions = [save];
    if (existing) actions.push(el("button", { class: "btn btn-danger", type: "button", text: "מחיקה", onclick: function () {
      if (!confirm("למחוק את ההזמנה של " + (o.customer || "הלקוח") + "? אי אפשר לשחזר.")) return;
      var r = existing.stockApplied ? C.setOrderStatus(state, o.id, "cancelled").state : state;
      var next = Object.assign({}, r); next.orders = r.orders.filter(function (x) { return x.id !== o.id; });
      sheet.close(); commit(next, "ההזמנה נמחקה");
    } }));
    sheet(existing ? "עריכת הזמנה" : "הזמנה חדשה", [existing ? null : field("הדבקת הזמנה מהאתר", pasteBox), existing ? null : pasteBtn, field("שם לקוח", name), field("טלפון", phone), field("סוג", type), field("תאריך", date), field("שעה", time), q, results, linesBox, totalEl, field("הערות", notes)], actions);
  }

  function productsView() {
    var cats = {}; state.products.forEach(function (p) { cats[p.category || "אחר"] = true; });
    var s = norm(ui.prodQ);
    var list = state.products.filter(function (p) { return (!ui.prodCat || (p.category || "אחר") === ui.prodCat) && (!s || norm(p.name).indexOf(s) > -1); }).slice(0, 200);
    var q = inp("search", ui.prodQ, { placeholder: "חיפוש מוצר", autocomplete: "off", "aria-label": "חיפוש מוצר" });
    q.addEventListener("input", function () { ui.prodQ = q.value; var pos = q.selectionStart; render(); var n = document.querySelector("input[type=search]"); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } });
    return el("div", { class: "view" },
      el("div", { class: "row-between" }, el("h1", { text: "מוצרים" }), el("button", { class: "btn btn-primary", type: "button", onclick: function () { openProductForm(); }, text: "+ מוצר" })),
      q,
      el("div", { class: "chips scroll" }, [el("button", { class: "chip", type: "button", "aria-pressed": String(!ui.prodCat), onclick: function () { ui.prodCat = ""; render(); }, text: "הכול" })].concat(Object.keys(cats).map(function (c) {
        return el("button", { class: "chip", type: "button", "aria-pressed": String(ui.prodCat === c), onclick: function () { ui.prodCat = c; render(); }, text: c });
      }))),
      el("p", { class: "muted", text: list.length + " מוצרים" + (state.products.length > list.length ? " (מתוך " + state.products.length + ")" : "") }),
      el("ul", { class: "cards" }, list.map(function (p) {
        var m = C.marginPct(p);
        return el("li", { class: "card prod" + (p.active === false ? " off" : "") },
          el("div", { class: "row-between" }, el("strong", { text: C.productLabel(p) }), el("strong", { class: "ltr", text: p.price != null ? C.money(p.price) : "ללא מחיר" })),
          el("p", { class: "muted", text: [p.category, p.kosher, p.supplier].filter(Boolean).join(" · ") }),
          el("p", { class: "muted", text: "מלאי: " + (p.stock || 0) + (p.min ? " (מינימום " + p.min + ")" : "") + (p.cost != null ? " · עלות " + C.money(p.cost) : "") + (m != null ? " · רווח " + m + "%" : "") }),
          el("button", { class: "link", type: "button", onclick: function () { openProductForm(p); }, text: "עריכה" }));
      })));
  }

  function openProductForm(existing) {
    var p = existing ? Object.assign({}, existing) : { id: C.uid("p"), name: "", size: "", category: "מאפים", kosher: "", price: null, supplier: "", cost: null, active: true, stock: 0, min: 0 };
    var name = inp("text", p.name), size = inp("text", p.size), cat = inp("text", p.category), kos = inp("text", p.kosher);
    var price = inp("number", p.price, { step: "0.5", min: "0", inputmode: "decimal" }), cost = inp("number", p.cost, { step: "0.01", min: "0", inputmode: "decimal" });
    var sup = inp("text", p.supplier), stock = inp("number", p.stock, { step: "1", inputmode: "numeric" }), min = inp("number", p.min, { step: "1", min: "0", inputmode: "numeric" });
    var active = inp("checkbox", "", { checked: p.active !== false });
    var save = el("button", { class: "btn btn-primary", type: "button", text: "שמירה", onclick: function () {
      if (!name.value.trim()) { toast("חסר שם מוצר"); name.focus(); return; }
      function num(i) { return i.value === "" ? null : +i.value; }
      if ((num(price) !== null && num(price) < 0) || (num(cost) !== null && num(cost) < 0)) { toast("מחיר לא יכול להיות שלילי"); return; }
      p.name = name.value.trim(); p.size = size.value.trim(); p.category = cat.value.trim() || "אחר"; p.kosher = kos.value.trim();
      p.price = num(price); p.cost = num(cost); p.supplier = sup.value.trim(); p.stock = +stock.value || 0; p.min = +min.value || 0; p.active = active.checked;
      var next = Object.assign({}, state);
      next.products = existing ? state.products.map(function (x) { return x.id === p.id ? p : x; }) : state.products.concat([p]);
      sheet.close(); commit(next, "המוצר נשמר");
    } });
    sheet(existing ? "עריכת מוצר" : "מוצר חדש", [field("שם", name), field("גודל", size, "למשל פס, בינוני, 150 גרם"), field("קטגוריה", cat), field("כשרות", kos), field("מחיר מכירה (₪)", price), field("עלות ליחידה (₪, פרטי)", cost), field("ספק (פרטי)", sup), field("מלאי נוכחי", stock), field("מינימום להתראה", min, "0 = בלי התראה"), el("label", { class: "check" }, active, " מוצג ופעיל")], [save]);
  }

  function stockView() {
    var tab = ui.stockTab;
    var tabs = el("div", { class: "chips" }, [["products", "מוצרים"], ["ingredients", "חומרי גלם"]].map(function (x) {
      return el("button", { class: "chip", type: "button", "aria-pressed": String(tab === x[0]), onclick: function () { ui.stockTab = x[0]; render(); }, text: x[1] });
    }));
    if (tab === "products") {
      var list = state.products.filter(function (p) { return p.active !== false; }).sort(function (a, b) { return ((a.stock || 0) - (a.min || 0)) - ((b.stock || 0) - (b.min || 0)); }).slice(0, 60);
      return el("div", { class: "view" }, el("h1", { text: "מלאי" }), tabs, el("p", { class: "muted", text: "ממוין לפי הכי דחוף. עדכנו כמות בלחיצה." }),
        el("ul", { class: "cards" }, list.map(function (p) {
          var low = (p.min || 0) > 0 && (p.stock || 0) <= p.min;
          return el("li", { class: "card row-between" + (low ? " alert" : "") }, el("span", { text: C.productLabel(p) }),
            el("span", { class: "stepper" },
              el("button", { type: "button", "aria-label": "פחות", onclick: function () { adjustProduct(p.id, -1); }, text: "−" }),
              el("span", { class: "ltr", text: String(p.stock || 0) }),
              el("button", { type: "button", "aria-label": "יותר", onclick: function () { adjustProduct(p.id, 1); }, text: "+" })));
        })));
    }
    return el("div", { class: "view" }, el("div", { class: "row-between" }, el("h1", { text: "מלאי" }), el("button", { class: "btn btn-primary", type: "button", onclick: function () { openIngredientForm(); }, text: "+ חומר גלם" })), tabs,
      state.ingredients.length === 0 ? el("p", { class: "empty", text: "אין חומרי גלם עדיין (קמח, שמרים, חמאה...). הוסיפו כדי לקבל התראות על חוסרים ותפוגה." }) :
        el("ul", { class: "cards" }, state.ingredients.map(function (g) {
          var low = (g.min || 0) > 0 && (g.stock || 0) <= g.min;
          return el("li", { class: "card" + (low ? " alert" : "") }, el("div", { class: "row-between" }, el("strong", { text: g.name }), el("span", { class: "ltr", text: (g.stock || 0) + " " + (g.unit || "") })),
            el("p", { class: "muted", text: [g.supplier, g.min ? "מינימום " + g.min : "", g.expiry ? "תפוגה " + g.expiry : ""].filter(Boolean).join(" · ") }),
            el("button", { class: "link", type: "button", onclick: function () { openIngredientForm(g); }, text: "עריכה" }));
        })));
  }

  function adjustProduct(id, d) {
    var next = Object.assign({}, state);
    next.products = state.products.map(function (p) { if (p.id !== id) return p; var q = Object.assign({}, p); q.stock = Math.max(0, (p.stock || 0) + d); return q; });
    commit(next);
  }

  function openIngredientForm(existing) {
    var g = existing ? Object.assign({}, existing) : { id: C.uid("g"), name: "", unit: "ק\"ג", stock: 0, min: 0, supplier: "", expiry: "" };
    var name = inp("text", g.name), unit = inp("text", g.unit), stock = inp("number", g.stock, { step: "0.1", inputmode: "decimal" }), min = inp("number", g.min, { step: "0.1", min: "0", inputmode: "decimal" }), sup = inp("text", g.supplier), exp = inp("date", g.expiry);
    var save = el("button", { class: "btn btn-primary", type: "button", text: "שמירה", onclick: function () {
      if (!name.value.trim()) { toast("חסר שם"); name.focus(); return; }
      g.name = name.value.trim(); g.unit = unit.value.trim(); g.stock = +stock.value || 0; g.min = +min.value || 0; g.supplier = sup.value.trim(); g.expiry = exp.value;
      var next = Object.assign({}, state); next.ingredients = existing ? state.ingredients.map(function (x) { return x.id === g.id ? g : x; }) : state.ingredients.concat([g]);
      sheet.close(); commit(next, "נשמר");
    } });
    var actions = [save];
    if (existing) actions.push(el("button", { class: "btn btn-danger", type: "button", text: "מחיקה", onclick: function () { if (!confirm("למחוק את " + g.name + "?")) return; var next = Object.assign({}, state); next.ingredients = state.ingredients.filter(function (x) { return x.id !== g.id; }); sheet.close(); commit(next, "נמחק"); } }));
    sheet(existing ? "עריכת חומר גלם" : "חומר גלם חדש", [field("שם", name), field("יחידה", unit), field("כמות במלאי", stock), field("מינימום להתראה", min), field("ספק", sup), field("תפוגה", exp)], actions);
  }

  function shiftsView() {
    var ws = ui.weekStart || C.weekStart(today());
    var dates = C.weekDates(ws);
    var head = el("div", { class: "row-between" },
      el("button", { class: "btn", type: "button", onclick: function () { ui.weekStart = C.addDays(ws, -7); render(); }, text: "השבוע הקודם ›" }),
      el("strong", { text: dateHe(dates[0]) + " – " + dateHe(dates[6]) }),
      el("button", { class: "btn", type: "button", onclick: function () { ui.weekStart = C.addDays(ws, 7); render(); }, text: "‹ השבוע הבא" }));
    var rows = dates.map(function (d) {
      return el("li", { class: "card" }, el("strong", { text: dateHe(d) }),
        C.SLOTS.map(function (sl) {
          var ids = C.shiftOf(state, d, sl.key);
          var names = ids.map(function (id) { var n = ""; state.staff.forEach(function (x) { if (x.id === id) n = x.name; }); return n; }).filter(Boolean);
          var w = C.shiftWarnings(state, d, sl.key);
          return el("button", { class: "slot" + (w.length ? " warnslot" : ""), type: "button", onclick: function () { openSlot(d, sl); } },
            el("span", { class: "slot-name", text: sl.he }), el("span", { text: names.length ? names.join(", ") : "לא שובץ" }), w.length ? el("span", { class: "slot-w", text: "⚠ " + w[0] }) : null);
        }));
    });
    return el("div", { class: "view" },
      el("div", { class: "row-between" }, el("h1", { text: "משמרות" }), el("button", { class: "btn", type: "button", onclick: function () { staffSheet(); }, text: "עובדים (" + state.staff.length + ")" })),
      head,
      state.staff.length === 0 ? el("p", { class: "empty", text: "קודם מוסיפים עובדים (כפתור עובדים), ואז משבצים אותם למשמרות." }) : null,
      el("ul", { class: "cards" }, rows),
      el("div", { class: "actions" },
        el("button", { class: "btn", type: "button", onclick: function () { var t = C.scheduleText(state, ws); if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast("הסידור הועתק"); }, function () { toast("ההעתקה נכשלה"); }); }, text: "העתקת הסידור" }),
        el("a", { class: "btn", href: "https://wa.me/?text=" + encodeURIComponent(C.scheduleText(state, ws)), target: "_blank", rel: "noopener", text: "שליחה בוואטסאפ" })));
  }

  function openSlot(date, slot) {
    var picks = state.staff.map(function (st) {
      var on = C.shiftOf(state, date, slot.key).indexOf(st.id) > -1;
      var cb = inp("checkbox", "", { checked: on });
      cb.addEventListener("change", function () { state = C.assignShift(state, date, slot.key, st.id, cb.checked); save(); warn.textContent = C.shiftWarnings(state, date, slot.key).join(" · "); });
      return el("label", { class: "check" }, cb, " " + st.name + (st.role ? " (" + st.role + ")" : ""));
    });
    var warn = el("p", { class: "slot-w", text: C.shiftWarnings(state, date, slot.key).join(" · ") });
    sheet(dateHe(date) + " · " + slot.he, [state.staff.length ? picks : el("p", { class: "empty", text: "אין עובדים. הוסיפו במסך המשמרות." }), warn], [el("button", { class: "btn btn-primary", type: "button", text: "סיום", onclick: function () { sheet.close(); render(); } })]);
  }

  function staffSheet() {
    var box = el("div", {});
    function draw() {
      box.innerHTML = "";
      state.staff.forEach(function (st) {
        box.appendChild(el("div", { class: "card row-between" }, el("span", { text: st.name + (st.role ? " · " + st.role : "") }),
          el("button", { class: "link", type: "button", onclick: function () { staffForm(st); }, text: "עריכה" })));
      });
      if (!state.staff.length) box.appendChild(el("p", { class: "empty", text: "אין עובדים עדיין." }));
    }
    draw();
    sheet("עובדים", [box], [el("button", { class: "btn btn-primary", type: "button", text: "+ עובד חדש", onclick: function () { staffForm(null); } })]);
  }

  function staffForm(existing) {
    var st = existing ? Object.assign({}, existing, { days: (existing.days || []).slice() }) : { id: C.uid("u"), name: "", role: "", phone: "", days: [0, 1, 2, 3, 4, 5] };
    var name = inp("text", st.name), role = inp("text", st.role), phone = inp("tel", st.phone, { dir: "ltr", inputmode: "tel" });
    var days = C.DAYS_HE.map(function (d, i) { var cb = inp("checkbox", "", { checked: st.days.indexOf(i) > -1 }); cb.addEventListener("change", function () { st.days = st.days.filter(function (x) { return x !== i; }); if (cb.checked) st.days.push(i); }); return el("label", { class: "check inline" }, cb, " " + d); });
    var save = el("button", { class: "btn btn-primary", type: "button", text: "שמירה", onclick: function () {
      if (!name.value.trim()) { toast("חסר שם"); name.focus(); return; }
      st.name = name.value.trim(); st.role = role.value.trim(); st.phone = phone.value.trim();
      var next = Object.assign({}, state); next.staff = existing ? state.staff.map(function (x) { return x.id === st.id ? st : x; }) : state.staff.concat([st]);
      sheet.close(); commit(next, "העובד נשמר"); staffSheet();
    } });
    var actions = [save];
    if (existing) actions.push(el("button", { class: "btn btn-danger", type: "button", text: "מחיקה", onclick: function () {
      if (!confirm("למחוק את " + st.name + "? הוא יוסר גם מהמשמרות.")) return;
      var next = Object.assign({}, state); next.staff = state.staff.filter(function (x) { return x.id !== st.id; });
      next.shifts = {}; Object.keys(state.shifts).forEach(function (d) { var day = {}; Object.keys(state.shifts[d]).forEach(function (k) { day[k] = state.shifts[d][k].filter(function (x) { return x !== st.id; }); }); next.shifts[d] = day; });
      sheet.close(); commit(next, "נמחק"); staffSheet();
    } }));
    sheet(existing ? "עריכת עובד" : "עובד חדש", [field("שם", name), field("תפקיד", role), field("טלפון", phone), el("fieldset", { class: "days" }, el("legend", { text: "ימים שהוא/היא יכול/ה לעבוד" }), days)], actions);
  }

  function reportsView() {
    var t = today();
    var ranges = { today: [t, t], week: [C.weekStart(t), C.addDays(C.weekStart(t), 6)], month: [t.slice(0, 8) + "01", t.slice(0, 8) + "31"], all: ["0000-01-01", "9999-12-31"] };
    var names = { today: "היום", week: "השבוע", month: "החודש", all: "הכול" };
    var key = ui.repRange || "week";
    var r = C.salesReport(state, ranges[key][0], ranges[key][1]);
    var chips = Object.keys(names).map(function (k) { return el("button", { class: "chip", type: "button", "aria-pressed": String(k === key), onclick: function () { ui.repRange = k; render(); }, text: names[k] }); });
    var profit = r.coverage > 0 ? C.money(r.revenue - 0 - r.cost) : "";
    return el("div", { class: "view" },
      el("div", { class: "row-between" }, el("h1", { text: "דוחות" }), el("button", { class: "link", type: "button", onclick: function () { go("home"); }, text: "חזרה" })),
      el("div", { class: "chips" }, chips),
      el("p", { class: "muted", text: "נספרות הזמנות בסטטוס \"נמסרה\" בלבד." }),
      el("div", { class: "grid2" },
        el("section", { class: "card" }, el("h3", { text: "מכירות" }), el("p", { class: "big ltr", text: C.money(r.revenue) })),
        el("section", { class: "card" }, el("h3", { text: "הזמנות" }), el("p", { class: "big", text: String(r.orders) }), el("p", { class: "muted", text: r.units + " יחידות" + (r.orders ? " · ממוצע " + C.money(r.avgOrder) : "") }))),
      r.units ? el("section", { class: "card" }, el("h3", { text: "רווחיות משוערת" }),
        r.coverage > 0 ? el("p", { text: "רווח גולמי על המוצרים שיש להם עלות: " + C.money(r.revenue - 0 - r.cost) + " (עלות " + C.money(r.cost) + ")" }) : el("p", { class: "muted", text: "אין עלויות ליחידה במוצרים שנמכרו." }),
        el("p", { class: "muted", text: "כיסוי עלויות: " + r.coverage + "% מהיחידות. מתחת ל-100% המספר חלקי." })) : null,
      r.byProduct.length ? el("section", { class: "card" }, el("h3", { text: "מוצרים מובילים" }),
        el("ul", { class: "plain" }, r.byProduct.slice(0, 15).map(function (x) { return el("li", { class: "row-between" }, el("span", { text: x.qty + " × " + x.label }), el("span", { class: "ltr", text: C.money(x.revenue) })); }))) : el("p", { class: "empty", text: "אין מכירות בתקופה הזו. הזמנה שסומנה \"נמסרה\" נכנסת לכאן." }));
  }

  function moreView() {
    var b = state.business;
    var f = {};
    function bf(key, label, type, hint) { f[key] = inp(type || "text", b[key]); return field(label, f[key], hint); }
    var fields = [bf("name", "שם העסק"), bf("address", "כתובת"), bf("phone", "טלפון/וואטסאפ", "tel"), bf("hours", "שעות פתיחה", "text", "למשל א-ה 7:00-17:00"), bf("employees", "מספר עובדים", "number"), bf("branches", "מספר סניפים", "number"),
      bf("minPerShift", "מינימום עובדים למשמרת", "number"), bf("delivery", "אזורי משלוח"), bf("payment", "אמצעי תשלום")];
    var notes = el("textarea", { rows: "3", text: b.notes || "" });
    var save = el("button", { class: "btn btn-primary", type: "button", text: "שמירת פרטי העסק", onclick: function () {
      var nb = Object.assign({}, b); Object.keys(f).forEach(function (k) { nb[k] = f[k].type === "number" ? (f[k].value === "" ? "" : +f[k].value) : f[k].value.trim(); }); nb.notes = notes.value.trim();
      var next = Object.assign({}, state); next.business = nb; commit(next, "נשמר");
    } });
    var imp = el("input", { type: "file", accept: "application/json", class: "file", "aria-label": "שחזור מגיבוי", onchange: function (e) {
      var file = e.target.files[0]; if (!file) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var obj = JSON.parse(r.result); var err = C.validateBackup(obj); if (err) { toast(err); return; }
          if (!confirm("לשחזר מהגיבוי? כל הנתונים הנוכחיים במכשיר יוחלפו.")) return;
          commit(C.migrate(obj), "השחזור הושלם");
        } catch (ex) { toast("קובץ הגיבוי לא תקין"); }
      };
      r.readAsText(file);
    } });
    return el("div", { class: "view" }, el("h1", { text: "הגדרות" }),
      el("section", { class: "card" }, el("h3", { text: "פרטי העסק" }), fields, field("הערות", notes), save),
      el("section", { class: "card" }, el("h3", { text: "נעילה (PIN)" }), el("p", { class: "muted", text: state.pinHash ? "האפליקציה נעולה בקוד. הקוד שומר על הנתונים (כולל עלויות וספקים) מעיניים סקרניות, לא מפני גישה מתקדמת." : "אפשר לנעול את האפליקציה בקוד, כי היא מכילה עלויות וספקים." }),
        el("button", { class: "btn", type: "button", onclick: pinSheet, text: state.pinHash ? "שינוי/הסרת קוד" : "הגדרת קוד" })),
      el("section", { class: "card" }, el("h3", { text: "גיבוי ושחזור" }), el("p", { class: "muted", text: "הנתונים נשמרים במכשיר הזה בלבד. תעשו גיבוי מדי פעם, ובמיוחד לפני החלפת טלפון." }),
        el("button", { class: "btn btn-primary", type: "button", onclick: backup, text: "הורדת גיבוי" }), el("label", { class: "field" }, el("span", { class: "flabel", text: "שחזור מקובץ גיבוי" }), imp)),
      el("section", { class: "card" }, el("h3", { text: "איפוס" }), el("button", { class: "btn btn-danger", type: "button", onclick: function () {
        if (!confirm("לאפס הכול? כל ההזמנות, העובדים והמשמרות יימחקו, והמוצרים יחזרו לרשימה המקורית.")) return;
        if (!confirm("בטוח? אי אפשר לבטל. מומלץ קודם להוריד גיבוי.")) return;
        commit(C.defaultState((window.SEED && window.SEED.products) || []), "האפליקציה אופסה");
      }, text: "איפוס כל הנתונים" })));
  }

  function backup() {
    var blob = new Blob([JSON.stringify(state)], { type: "application/json" });
    var a = el("a", { href: URL.createObjectURL(blob), download: "bakery-backup-" + today() + ".json" });
    document.body.appendChild(a); a.click(); a.remove(); toast("הגיבוי ירד לקבצים");
  }

  /* ---------- PIN ---------- */
  function sha(text) { return crypto.subtle.digest("SHA-256", new TextEncoder().encode("bakery-salt-v1:" + text)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }); }
  function pinSheet() {
    var a = inp("password", "", { inputmode: "numeric", autocomplete: "new-password", placeholder: "4 ספרות ומעלה" });
    var save = el("button", { class: "btn btn-primary", type: "button", text: "שמירת קוד", onclick: function () {
      if (!/^\d{4,12}$/.test(a.value)) { toast("הקוד חייב להיות 4 עד 12 ספרות"); return; }
      sha(a.value).then(function (h) { var next = Object.assign({}, state); next.pinHash = h; ui.unlocked = true; sheet.close(); commit(next, "הקוד נשמר"); });
    } });
    var actions = [save];
    if (state.pinHash) actions.push(el("button", { class: "btn btn-danger", type: "button", text: "הסרת הקוד", onclick: function () { var next = Object.assign({}, state); next.pinHash = null; sheet.close(); commit(next, "הקוד הוסר"); } }));
    sheet("קוד נעילה", [field("קוד חדש", a)], actions);
  }
  function lockScreen() {
    var a = inp("password", "", { inputmode: "numeric", autocomplete: "current-password", placeholder: "קוד" });
    var msg = el("p", { class: "slot-w", role: "alert" });
    function tryIt() { sha(a.value).then(function (h) { if (h === state.pinHash) { ui.unlocked = true; render(); } else { msg.textContent = "קוד שגוי"; a.value = ""; a.focus(); } }); }
    a.addEventListener("keydown", function (e) { if (e.key === "Enter") tryIt(); });
    return el("div", { class: "lock" }, el("h1", { text: "מערכת הניהול" }), el("p", { class: "muted", text: "הכניסו קוד" }), a, el("button", { class: "btn btn-primary btn-big", type: "button", onclick: tryIt, text: "כניסה" }), msg);
  }

  /* ---------- shell ---------- */
  var TABS = [["home", "בית"], ["orders", "הזמנות"], ["products", "מוצרים"], ["stock", "מלאי"], ["shifts", "משמרות"], ["more", "הגדרות"]];
  function go(v) { view = v; render(); window.scrollTo(0, 0); }
  function render() {
    app.innerHTML = "";
    if (state.pinHash && !ui.unlocked) { app.appendChild(lockScreen()); return; }
    app.appendChild(el("div", { id: "storage-banner", class: "banner", role: "alert", hidden: storageOk ? "hidden" : null, text: "אזהרה: הנתונים לא נשמרים במכשיר (אחסון חסום או מלא). הורידו גיבוי עכשיו." }));
    var views = { home: homeView, reports: reportsView, orders: ordersView, products: productsView, stock: stockView, shifts: shiftsView, more: moreView };
    app.appendChild((views[view] || homeView)());
    app.appendChild(el("nav", { class: "tabbar", "aria-label": "ניווט ראשי" }, TABS.map(function (t) {
      return el("button", { type: "button", "aria-current": view === t[0] ? "page" : null, onclick: function () { go(t[0]); }, text: t[1] });
    })));
  }

  state = load();
  window.__admin = { get state() { return state; }, render: render, Core: C };
  render();
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
