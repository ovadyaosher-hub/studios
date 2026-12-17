/* STUDIOS bakery admin: pure logic (no DOM). Tested in Node (admin/test.cjs) and used by app.js in the browser.
   Data lives on the device (localStorage); every function takes state in and returns a new value, nothing hidden. */
(function (root) {
  "use strict";

  var STATUSES = ["new", "preparing", "ready", "delivered", "cancelled"];
  var STATUS_HE = { new: "חדשה", preparing: "בהכנה", ready: "מוכנה", delivered: "נמסרה", cancelled: "בוטלה" };
  var OPEN = ["new", "preparing", "ready"];
  var SLOTS = [{ key: "morning", he: "בוקר" }, { key: "evening", he: "ערב" }];
  var DAYS_HE = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];

  var seq = 0;
  function uid(prefix) { seq += 1; return prefix + Date.now().toString(36) + seq.toString(36) + Math.random().toString(36).slice(2, 5); }

  function defaultState(seedProducts) {
    return {
      v: 1,
      business: { name: "חכמת הלחם", address: "רוגוזין 27, אשדוד", phone: "", hours: "", employees: "", branches: "1", delivery: "", payment: "", minPerShift: 1, notes: "" },
      products: (seedProducts || []).map(function (p) { return Object.assign({}, p); }),
      orders: [],
      ingredients: [],
      staff: [],
      shifts: {},
      pinHash: null
    };
  }

  function migrate(s) {
    if (!s || typeof s !== "object") return null;
    var d = defaultState([]);
    var out = Object.assign({}, d, s);
    out.business = Object.assign({}, d.business, s.business || {});
    ["products", "orders", "ingredients", "staff"].forEach(function (k) { if (!Array.isArray(out[k])) out[k] = []; });
    if (!out.shifts || typeof out.shifts !== "object") out.shifts = {};
    out.v = 1;
    return out;
  }

  function productById(products, id) { for (var i = 0; i < products.length; i++) if (products[i].id === id) return products[i]; return null; }
  function productLabel(p) { return p ? p.name + (p.size ? " (" + p.size + ")" : "") : "מוצר שנמחק"; }

  function orderTotal(order, products) {
    var t = 0;
    (order.items || []).forEach(function (it) {
      var p = productById(products, it.pid);
      var price = it.price != null ? it.price : (p && p.price != null ? p.price : 0);
      t += price * (it.qty || 0);
    });
    return Math.round(t * 100) / 100;
  }

  /* items on open orders for a pickup date: [{pid, qty}] sorted by category then name */
  function prepList(orders, products, date) {
    var acc = {};
    orders.forEach(function (o) {
      if (o.pickupDate !== date || OPEN.indexOf(o.status) === -1) return;
      (o.items || []).forEach(function (it) { acc[it.pid] = (acc[it.pid] || 0) + (it.qty || 0); });
    });
    return Object.keys(acc).map(function (pid) {
      var p = productById(products, pid);
      return { pid: pid, qty: acc[pid], label: productLabel(p), category: p ? p.category : "" };
    }).sort(function (a, b) { return a.category < b.category ? -1 : a.category > b.category ? 1 : a.label < b.label ? -1 : 1; });
  }

  /* stock moves when an order is delivered, once. Returns {state, warnings}. Pure: clones what it changes. */
  function setOrderStatus(state, orderId, status) {
    if (STATUSES.indexOf(status) === -1) throw new Error("bad status");
    var s = Object.assign({}, state);
    s.orders = state.orders.map(function (o) { return o; });
    s.products = state.products.map(function (p) { return Object.assign({}, p); });
    var warnings = [];
    var idx = -1;
    s.orders.forEach(function (o, i) { if (o.id === orderId) idx = i; });
    if (idx < 0) throw new Error("order not found");
    var o = Object.assign({}, s.orders[idx]);
    var wasApplied = !!o.stockApplied;
    if (status === "delivered" && !wasApplied) {
      (o.items || []).forEach(function (it) {
        var p = productById(s.products, it.pid);
        if (!p) return;
        if ((p.stock || 0) < it.qty) warnings.push("אין מספיק מלאי: " + productLabel(p) + " (יש " + (p.stock || 0) + ", הוזמן " + it.qty + ")");
        p.stock = (p.stock || 0) - it.qty;
      });
      o.stockApplied = true;
    } else if (status !== "delivered" && wasApplied) {
      (o.items || []).forEach(function (it) { var p = productById(s.products, it.pid); if (p) p.stock = (p.stock || 0) + it.qty; });
      o.stockApplied = false;
    }
    o.status = status;
    o.updated = Date.now();
    s.orders[idx] = o;
    return { state: s, warnings: warnings };
  }

  function lowStock(state) {
    var out = [];
    state.products.forEach(function (p) { if (p.active !== false && (p.min || 0) > 0 && (p.stock || 0) <= p.min) out.push({ kind: "product", id: p.id, label: productLabel(p), stock: p.stock || 0, min: p.min }); });
    state.ingredients.forEach(function (g) { if ((g.min || 0) > 0 && (g.stock || 0) <= g.min) out.push({ kind: "ingredient", id: g.id, label: g.name, stock: g.stock || 0, min: g.min, unit: g.unit }); });
    return out;
  }

  function expiringSoon(state, todayISO, days) {
    var limit = addDays(todayISO, days);
    return state.ingredients.filter(function (g) { return g.expiry && g.expiry <= limit; }).map(function (g) { return { id: g.id, label: g.name, expiry: g.expiry, expired: g.expiry < todayISO }; });
  }

  /* dates as "YYYY-MM-DD" strings, computed in UTC so DST never shifts a day */
  function parseISO(s) { var p = s.split("-"); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function toISO(d) { return d.getUTCFullYear() + "-" + ("0" + (d.getUTCMonth() + 1)).slice(-2) + "-" + ("0" + d.getUTCDate()).slice(-2); }
  function addDays(iso, n) { var d = parseISO(iso); d.setUTCDate(d.getUTCDate() + n); return toISO(d); }
  function weekStart(iso) { var d = parseISO(iso); return addDays(iso, -d.getUTCDay()); } /* Sunday */
  function weekDates(startISO) { var out = []; for (var i = 0; i < 7; i++) out.push(addDays(startISO, i)); return out; }
  function dayIndex(iso) { return parseISO(iso).getUTCDay(); }

  function shiftOf(state, date, slot) { return ((state.shifts[date] || {})[slot] || []).slice(); }

  function assignShift(state, date, slot, staffId, on) {
    var s = Object.assign({}, state);
    s.shifts = Object.assign({}, state.shifts);
    var day = Object.assign({}, s.shifts[date] || {});
    var list = (day[slot] || []).filter(function (x) { return x !== staffId; });
    if (on) list.push(staffId);
    day[slot] = list;
    s.shifts[date] = day;
    return s;
  }

  /* warnings for one slot: understaffed, assigned on a day the person said they can't work */
  function shiftWarnings(state, date, slot) {
    var w = [];
    var list = shiftOf(state, date, slot);
    var min = +state.business.minPerShift || 0;
    if (list.length < min) w.push("חסרים עובדים: " + list.length + " מתוך " + min);
    list.forEach(function (id) {
      var st = null; state.staff.forEach(function (x) { if (x.id === id) st = x; });
      if (st && Array.isArray(st.days) && st.days.length && st.days.indexOf(dayIndex(date)) === -1) w.push(st.name + " לא זמין/ה ביום הזה");
    });
    return w;
  }

  function scheduleText(state, startISO) {
    var lines = ["סידור עבודה: " + startISO + " עד " + addDays(startISO, 6)];
    weekDates(startISO).forEach(function (d) {
      var parts = SLOTS.map(function (sl) {
        var names = shiftOf(state, d, sl.key).map(function (id) { var n = ""; state.staff.forEach(function (x) { if (x.id === id) n = x.name; }); return n; }).filter(Boolean);
        return sl.he + ": " + (names.length ? names.join(", ") : "-");
      });
      lines.push("יום " + DAYS_HE[dayIndex(d)] + " " + d.slice(8) + "/" + d.slice(5, 7) + ": " + parts.join(" | "));
    });
    return lines.join("\n");
  }

  /* Israeli numbers: 05x... -> 9725x...; anything already international is kept. Returns "" if it cannot be a phone. */
  function phoneDigits(raw) {
    var d = String(raw || "").replace(/[^\d+]/g, "");
    if (d.indexOf("+") === 0) d = d.slice(1);
    d = d.replace(/\D/g, "");
    if (d.indexOf("00") === 0) d = d.slice(2);
    if (d.indexOf("0") === 0) d = "972" + d.slice(1);
    return d.length >= 11 && d.length <= 13 ? d : "";
  }
  function whatsappLink(phone, text) { var d = phoneDigits(phone); return d ? "https://wa.me/" + d + "?text=" + encodeURIComponent(text || "") : ""; }

  function orderMessage(order, products, business) {
    var lines = ["שלום " + (order.customer || "") + ", כאן " + (business.name || "המאפייה") + "."];
    lines.push("ההזמנה שלך (" + STATUS_HE[order.status] + "):");
    (order.items || []).forEach(function (it) { lines.push("- " + it.qty + " x " + productLabel(productById(products, it.pid))); });
    lines.push("סה\"כ: " + orderTotal(order, products) + " ₪");
    if (order.pickupDate) lines.push((order.type === "delivery" ? "משלוח" : "איסוף") + ": " + order.pickupDate + (order.pickupTime ? " בשעה " + order.pickupTime : ""));
    return lines.join("\n");
  }


  /* The website builds this text (see site/catalog.js buildOrderText); the admin reads it back. Items carry [productId]. */
  function parseOrderText(text, products) {
    var out = { customer: "", phone: "", type: "pickup", pickupDate: "", pickupTime: "", notes: "", items: [], problems: [] };
    String(text || "").split(/\r?\n/).forEach(function (raw) {
      var line = raw.trim(); if (!line) return;
      var m;
      if ((m = /^שם\s*:\s*(.*)$/.exec(line))) { out.customer = m[1].trim(); return; }
      if ((m = /^טלפון\s*:\s*(.*)$/.exec(line))) { out.phone = m[1].trim(); return; }
      if ((m = /^סוג\s*:\s*(.*)$/.exec(line))) { out.type = /משלוח/.test(m[1]) ? "delivery" : "pickup"; return; }
      if ((m = /^תאריך\s*:\s*(\d{4}-\d{2}-\d{2})/.exec(line))) { out.pickupDate = m[1]; return; }
      if ((m = /^שעה\s*:\s*(\d{1,2}:\d{2})/.exec(line))) { out.pickupTime = ("0" + m[1]).slice(-5); return; }
      if ((m = /^הערות\s*:\s*(.*)$/.exec(line))) { out.notes = m[1].trim(); return; }
      if ((m = /^(\d{1,3})\s*[x×]\s*.*\[([\w-]+)\]\s*$/i.exec(line))) {
        var pid = m[2], qty = +m[1], p = productById(products, pid);
        if (!p) { out.problems.push("מוצר לא נמצא: " + line); return; }
        var ex = null; out.items.forEach(function (it) { if (it.pid === pid) ex = it; });
        if (ex) ex.qty += qty; else out.items.push({ pid: pid, qty: qty, price: p.price });
        return;
      }
    });
    if (!out.items.length) out.problems.push("לא נמצאו פריטים בהודעה");
    if (!out.customer) out.problems.push("חסר שם");
    return out;
  }


  /* Sales for delivered orders whose pickup date is in [from, to] (ISO strings). Revenue uses the price saved on each order line. */
  function salesReport(state, from, to) {
    var rep = { orders: 0, units: 0, revenue: 0, cost: 0, costKnownUnits: 0, byProduct: [] };
    var map = {};
    state.orders.forEach(function (o) {
      if (o.status !== "delivered" || !o.pickupDate || o.pickupDate < from || o.pickupDate > to) return;
      rep.orders += 1;
      (o.items || []).forEach(function (it) {
        var p = productById(state.products, it.pid);
        var price = it.price != null ? it.price : (p && p.price != null ? p.price : 0);
        var q = it.qty || 0;
        rep.units += q; rep.revenue += price * q;
        var row = map[it.pid] || (map[it.pid] = { pid: it.pid, label: productLabel(p), qty: 0, revenue: 0, cost: 0, costKnown: false });
        row.qty += q; row.revenue += price * q;
        if (p && p.cost != null && p.cost > 0) { row.cost += p.cost * q; row.costKnown = true; rep.cost += p.cost * q; rep.costKnownUnits += q; }
      });
    });
    rep.revenue = Math.round(rep.revenue * 100) / 100; rep.cost = Math.round(rep.cost * 100) / 100;
    rep.avgOrder = rep.orders ? Math.round((rep.revenue / rep.orders) * 100) / 100 : 0;
    rep.byProduct = Object.keys(map).map(function (k) { var r = map[k]; r.revenue = Math.round(r.revenue * 100) / 100; r.profit = r.costKnown ? Math.round((r.revenue - r.cost) * 100) / 100 : null; return r; })
      .sort(function (a, b) { return b.revenue - a.revenue; });
    rep.coverage = rep.units ? Math.round((rep.costKnownUnits / rep.units) * 100) : 0;
    return rep;
  }

  function validateBackup(obj) {
    if (!obj || typeof obj !== "object") return "הקובץ לא תקין";
    if (obj.v !== 1) return "גרסת גיבוי לא מוכרת";
    ["products", "orders", "ingredients", "staff"].forEach(function (k) { if (!Array.isArray(obj[k])) throw new Error("חסר שדה " + k); });
    return "";
  }

  function money(n) { return (Math.round((+n || 0) * 100) / 100).toString().replace(/\.0+$/, "") + " ₪"; }

  function marginPct(p) {
    if (p.price == null || p.cost == null || !(p.cost > 0)) return null;
    return Math.round(((p.price - p.cost) / p.cost) * 100);
  }

  var api = { STATUSES: STATUSES, STATUS_HE: STATUS_HE, OPEN: OPEN, SLOTS: SLOTS, DAYS_HE: DAYS_HE, uid: uid, defaultState: defaultState, migrate: migrate,
    productById: productById, productLabel: productLabel, orderTotal: orderTotal, prepList: prepList, setOrderStatus: setOrderStatus, lowStock: lowStock,
    expiringSoon: expiringSoon, parseISO: parseISO, toISO: toISO, addDays: addDays, weekStart: weekStart, weekDates: weekDates, dayIndex: dayIndex,
    shiftOf: shiftOf, assignShift: assignShift, shiftWarnings: shiftWarnings, scheduleText: scheduleText, phoneDigits: phoneDigits, whatsappLink: whatsappLink,
    orderMessage: orderMessage, parseOrderText: parseOrderText, salesReport: salesReport, validateBackup: validateBackup, money: money, marginPct: marginPct };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Core = api;
})(typeof window !== "undefined" ? window : globalThis);
