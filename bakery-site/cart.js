/* Order cart for the public site. No payment: it builds a structured message the bakery receives in WhatsApp
   (or copied by hand). The admin app can read the same message back (admin/core.js parseOrderText). */
(function () {
  "use strict";
  var CFG = window.SITE_CONFIG || { whatsapp: "", name: "חכמת הלחם" };
  var KEY = "bakery-cart-v1";
  var NL = String.fromCharCode(10);
  var items = [];
  try { items = JSON.parse(localStorage.getItem(KEY) || "[]").filter(function (x) { return x && x.id && x.qty > 0; }); } catch (e) { items = []; }
  var bar, host;

  function save() { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { /* cart still works in memory */ } }
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function money(n) { return "₪" + (Math.round(n * 100) / 100).toString().replace(/[.]0+$/, ""); }
  function count() { return items.reduce(function (a, x) { return a + x.qty; }, 0); }
  function total() { return items.reduce(function (a, x) { return a + x.qty * x.price; }, 0); }
  function label(x) { return x.name + (x.size ? " (" + x.size + ")" : ""); }
  function todayISO() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }

  function add(v, fromEl) {
    var ex = items.filter(function (x) { return x.id === v.id; })[0];
    if (ex) ex.qty += 1; else items.push({ id: v.id, name: v.name, size: v.size || "", price: v.price, qty: 1 });
    save(); drawBar(); fly(fromEl);
    var live = document.getElementById("cart-live"); if (live) live.textContent = "נוסף להזמנה: " + label(v) + ". בהזמנה " + count() + " פריטים.";
  }

  function buildOrderText(f) {
    var lines = ["הזמנה מהאתר - " + CFG.name];
    lines.push("שם: " + f.name);
    if (f.phone) lines.push("טלפון: " + f.phone);
    lines.push("סוג: " + (f.type === "delivery" ? "משלוח" : "איסוף"));
    if (f.type === "delivery" && f.address) lines.push("כתובת: " + f.address);
    if (f.date) lines.push("תאריך: " + f.date);
    if (f.time) lines.push("שעה: " + f.time);
    lines.push("פריטים:");
    items.forEach(function (x) { lines.push(x.qty + " x " + label(x) + " [" + x.id + "]"); });
    lines.push("סה\"כ: " + total() + " ₪ (המחיר הסופי יאושר על ידי המאפייה)");
    if (f.notes) lines.push("הערות: " + f.notes);
    return lines.join(NL);
  }

  function drawBar() {
    if (!host) {
      var dock = document.getElementById("dock-cart");
      if (dock) { bar = dock; bar.addEventListener("click", open); }
      else { bar = make("button", "cart-bar"); bar.type = "button"; bar.addEventListener("click", open); document.body.appendChild(bar); }
      var live = make("div", "sr"); live.id = "cart-live"; live.setAttribute("role", "status"); live.setAttribute("aria-live", "polite"); document.body.appendChild(live);
      host = make("div"); host.id = "cart-host"; document.body.appendChild(host);
    }
    var n = count();
    if (bar.id === "dock-cart") {
      var badge = bar.querySelector(".dock-n"); if (badge) badge.textContent = String(n);
      bar.classList.toggle("has", n > 0);
      bar.setAttribute("aria-label", n ? "ההזמנה שלי: " + n + " פריטים, " + money(total()) : "ההזמנה שלי: ריקה");
    } else {
      bar.hidden = n === 0;
      bar.textContent = "ההזמנה שלי · " + n + " פריטים · " + money(total());
    }
  }

  /* a small card flies from the button into the bag in the dock */
  function fly(fromEl) {
    var dock = document.getElementById("dock-cart");
    if (!dock || !fromEl || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) || !fromEl.animate) { bumpBag(); return; }
    var a = fromEl.getBoundingClientRect(), b = dock.getBoundingClientRect();
    var dot = make("div", "fly"); document.body.appendChild(dot);
    var x0 = a.left + a.width / 2 - 20, y0 = a.top + a.height / 2 - 20, x1 = b.left + b.width / 2 - 20, y1 = b.top + b.height / 2 - 20;
    var anim = dot.animate([
      { transform: "translate(" + x0 + "px," + y0 + "px) scale(1)", opacity: 1 },
      { transform: "translate(" + ((x0 + x1) / 2) + "px," + (Math.min(y0, y1) - 90) + "px) scale(.9)", opacity: 1, offset: .5 },
      { transform: "translate(" + x1 + "px," + y1 + "px) scale(.35)", opacity: .2 }
    ], { duration: 720, easing: "cubic-bezier(.4,.1,.3,1)" });
    anim.onfinish = function () { dot.remove(); bumpBag(); };
  }
  function bumpBag() { var d = document.getElementById("dock-cart"); if (!d || !d.animate) return; d.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 380, easing: "ease-out" }); }

  function close() { host.innerHTML = ""; document.removeEventListener("keydown", onKey); bar && bar.focus(); }
  function onKey(e) { if (e.key === "Escape") close(); }

  function open() {
    host.innerHTML = "";
    var back = make("div", "cart-back"); back.addEventListener("click", close);
    var box = make("div", "cart-box"); box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "ההזמנה שלי");
    var head = make("div", "cart-head"); head.appendChild(make("h2", "", "ההזמנה שלי"));
    var x = make("button", "cart-x", "✕"); x.type = "button"; x.setAttribute("aria-label", "סגירה"); x.addEventListener("click", close); head.appendChild(x);
    var list = make("ul", "cart-lines");
    var totalEl = make("p", "cart-total");
    function drawLines() {
      list.innerHTML = "";
      items.forEach(function (it, i) {
        var li = make("li", "cart-line");
        li.appendChild(make("span", "cart-name", label(it)));
        var st = make("span", "cart-step");
        var minus = make("button", "", "−"); minus.type = "button"; minus.setAttribute("aria-label", "פחות: " + label(it));
        minus.addEventListener("click", function () { it.qty -= 1; if (it.qty <= 0) items.splice(i, 1); save(); drawBar(); if (!items.length) { close(); } else { drawLines(); back2(Math.min(i, items.length - 1), 0); } });
        var q = make("span", "cart-q", String(it.qty)); q.setAttribute("dir", "ltr"); q.setAttribute("role", "status");
        var plus = make("button", "", "+"); plus.type = "button"; plus.setAttribute("aria-label", "יותר: " + label(it));
        plus.addEventListener("click", function () { it.qty += 1; save(); drawBar(); drawLines(); back2(i, 1); });
        st.appendChild(minus); st.appendChild(q); st.appendChild(plus); li.appendChild(st);
        var pr = make("span", "cart-price", money(it.price * it.qty)); pr.setAttribute("dir", "ltr"); li.appendChild(pr);
        list.appendChild(li);
      });
      totalEl.textContent = "סה\"כ משוער: " + money(total());
    }
    /* הרשימה נבנית מחדש, ולכן מחזירים את הפוקוס לאותו כפתור */
    function back2(i, n) { var li = list.children[i]; if (li) li.querySelectorAll("button")[n].focus(); }
    drawLines();

    function fld(lbl, input) { var l = make("label", "cart-field"); l.appendChild(make("span", "", lbl)); l.appendChild(input); return l; }
    var name = make("input"); name.type = "text"; name.autocomplete = "name"; name.required = true; name.setAttribute("aria-describedby", "cart-msg");
    var phone = make("input"); phone.type = "tel"; phone.autocomplete = "tel"; phone.setAttribute("inputmode", "tel"); phone.setAttribute("dir", "ltr");
    var type = make("select"); [["pickup", "איסוף מהמאפייה"], ["delivery", "משלוח (לתיאום)"]].forEach(function (o) { var op = make("option", "", o[1]); op.value = o[0]; type.appendChild(op); });
    /* כתובת: מופיעה רק כשבוחרים משלוח, ואז היא חובה כמו הטלפון */
    var addr = make("input"); addr.type = "text"; addr.autocomplete = "street-address"; addr.setAttribute("aria-describedby", "cart-msg"); var addrF = fld("כתובת למשלוח", addr); addrF.hidden = true;
    phone.setAttribute("aria-describedby", "cart-msg");
    type.addEventListener("change", function () { var d = type.value === "delivery"; addrF.hidden = !d; addr.required = phone.required = d; });
    var date = make("input"); date.type = "date"; date.min = todayISO(); date.value = todayISO();
    var time = make("input"); time.type = "time";
    var notes = make("textarea"); notes.rows = 2;
    var msg = make("p", "cart-msg"); msg.id = "cart-msg"; msg.setAttribute("role", "alert");

    function bad(el, text) { msg.textContent = text; el.setAttribute("aria-invalid", "true"); el.focus(); return null; }
    function valid() {
      [name, phone, addr].forEach(function (e) { e.removeAttribute("aria-invalid"); });
      if (!items.length) { msg.textContent = "ההזמנה ריקה. הוסיפו מוצר מהתפריט."; return null; }
      if (!name.value.trim()) return bad(name, "נא למלא שם.");
      var digits = phone.value.replace(/\D/g, ""), del = type.value === "delivery";
      if ((del || phone.value.trim()) && (digits.length < 9 || digits.length > 13)) return bad(phone, "נא למלא מספר טלפון תקין.");
      if (del && !addr.value.trim()) return bad(addr, "נא למלא כתובת למשלוח.");
      msg.textContent = "";
      return { name: name.value.trim(), phone: phone.value.trim(), type: type.value, address: addr.value.trim(), date: date.value, time: time.value, notes: notes.value.trim() };
    }
    function copyText(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
      var ta = make("textarea"); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) { /* ignore */ } ta.remove(); return Promise.resolve();
    }
    /* הודעה לפי סעיף 11 לחוק הגנת הפרטיות, לפני מסירת הפרטים */
    function privacy() {
      var p = make("p", "cart-note", "אין חובה לפי חוק למסור את הפרטים. בלי שם אי אפשר להכין את ההזמנה, ובלי טלפון ייתכן שלא נוכל לתאם אותה. חכמת הלחם תשתמש בהם רק לטיפול בהזמנה. יש לכם זכות לעיין במידע ולבקש לתקן אותו. ");
      [["privacy.html", "מדיניות הפרטיות"], ["terms.html", "תנאי ההזמנה והביטול"]].forEach(function (l, i) { if (i) p.appendChild(document.createTextNode(" · ")); var a = make("a", "", l[1]); a.href = l[0]; a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", l[1] + " (נפתח בלשונית חדשה)"); p.appendChild(a); });
      return p;
    }
    var actions = make("div", "cart-actions");
    var wa = make("button", "cbtn cbtn-primary", CFG.whatsapp ? "שליחה בוואטסאפ" : "העתקת ההזמנה"); wa.type = "button";
    wa.addEventListener("click", function () {
      var f = valid(); if (!f) return; var text = buildOrderText(f);
      if (CFG.whatsapp) { window.open("https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(text), "_blank", "noopener"); msg.textContent = "נפתח וואטסאפ. לחצו שליחה שם כדי להשלים."; }
      else copyText(text).then(function () { msg.textContent = "ההזמנה הועתקה. הדביקו אותה בוואטסאפ של המאפייה."; }, function () { msg.textContent = "ההעתקה נכשלה. סמנו והעתיקו את ההודעה ידנית."; });
    });
    actions.appendChild(wa);
    if (CFG.whatsapp) {
      var cp = make("button", "cbtn", "העתקת ההזמנה"); cp.type = "button";
      cp.addEventListener("click", function () { var f = valid(); if (!f) return; copyText(buildOrderText(f)).then(function () { msg.textContent = "ההזמנה הועתקה."; }, function () { msg.textContent = "ההעתקה נכשלה."; }); });
      actions.appendChild(cp);
    }
    var clear = make("button", "cbtn cbtn-ghost", "ריקון ההזמנה"); clear.type = "button";
    clear.addEventListener("click", function () { if (!confirm("לרוקן את ההזמנה?")) return; items = []; save(); drawBar(); close(); });
    actions.appendChild(clear);

    var body = make("div", "cart-body");
    [list, totalEl, fld("שם", name), fld("טלפון (לתיאום)", phone), fld("סוג", type), addrF, fld("תאריך", date), fld("שעה", time), fld("הערות", notes), privacy(), msg, actions,
      make("p", "cart-note", "אין תשלום באתר. ההזמנה נשלחת למאפייה, והיא תאשר מחיר וזמינות.")].forEach(function (n) { body.appendChild(n); });
    box.appendChild(head); box.appendChild(body); host.appendChild(back); host.appendChild(box);
    document.addEventListener("keydown", onKey);
    name.focus();
  }

  window.Cart = { add: add, open: open, items: function () { return items.slice(); }, buildOrderText: buildOrderText, count: count };
  document.addEventListener("DOMContentLoaded", drawBar);
  if (document.readyState !== "loading") drawBar();
})();
