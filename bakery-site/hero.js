/* Page behaviour: crossfading photo hero, three-act story, video row (plays when visible), reveal on scroll. */
(function () {
  "use strict";
  var CFG = window.SITE_CONFIG || {};
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function clamp(x) { return Math.max(0, Math.min(1, x)); }

  /* ---- hero: photos that crossfade (optional video on top) ---- */
  var host = document.getElementById("hero-slides");
  var slides = CFG.hero || ["img-draft/more/m-06.jpg", "img-draft/more/m-08.jpg", "img-draft/more/m-05.jpg", "img-draft/more/m-10.jpg", "img-draft/more/m-09.jpg", "img-draft/more/m-11.jpg", "img-draft/more/m-12.jpg", "img-draft/more/m-04.jpg", "img-draft/more/m-01.jpg"];
  if (host) {
    var els = slides.map(function (src, i) {
      var s = document.createElement("div"); s.className = "slide" + (i === 0 ? " on" : "");
      var bg = document.createElement("img"); bg.className = "slide-bg"; bg.src = src; bg.alt = ""; bg.decoding = "async"; bg.draggable = false; if (i > 1) bg.loading = "lazy";
      var fg = document.createElement("img"); fg.className = "slide-fg"; fg.src = src; fg.alt = ""; fg.decoding = "async"; fg.draggable = false; if (i > 1) fg.loading = "lazy";
      s.appendChild(bg); s.appendChild(fg); host.appendChild(s); return s;
    });
    var cur = 0, zoomIn = true;
    function play(el) { el.classList.remove("zin", "zout", "run"); void el.offsetWidth; el.classList.add(zoomIn ? "zin" : "zout", "run"); }
    play(els[0]);
    if (!reduce && els.length > 1) setInterval(function () {
      var old = els[cur]; old.classList.remove("on");
      setTimeout(function () { old.classList.remove("run"); }, 1100);
      cur = (cur + 1) % els.length; zoomIn = !zoomIn;
      els[cur].classList.add("on"); play(els[cur]);
    }, 2600);
    if (CFG.heroVideo) {
      var v = document.createElement("video"); v.className = "hero-video"; v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
      v.addEventListener("canplay", function () { v.classList.add("on"); var p = v.play(); if (p && p.catch) p.catch(function () {}); });
      v.addEventListener("error", function () { v.remove(); });
      v.src = CFG.heroVideo; host.appendChild(v);
    }
  }
  var content = document.querySelector(".hero-content");
  function onScroll() {
    var y = window.scrollY || 0;
    if (content && !reduce && y < 900) { content.style.transform = "translateY(" + (y * 0.12) + "px)"; content.style.opacity = String(Math.max(0, 1 - y / 700)); }
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---- videos: each plays only while visible; sound is the visitor's choice ---- */
  var cards = Array.prototype.slice.call(document.querySelectorAll(".vcard"));
  cards.forEach(function (c) {
    var v = c.querySelector("video"), b = c.querySelector(".vsound");
    if ("IntersectionObserver" in window && !reduce) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !c._held && !(window.A11Y && window.A11Y.still())) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }); }, { threshold: 0.6 }).observe(v);
    }
    /* השהיה והפעלה לכל סרטון. מי שעצר סרטון, הוא לא יתחיל שוב לבד */
    var what = (v.getAttribute("aria-label") || "").replace("סרטון: ", ""), pb = document.createElement("button"); pb.type = "button"; pb.className = "vplay"; c.insertBefore(pb, b);
    function look() { pb.innerHTML = v.paused ? '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.500v15l12-7.500z" fill="currentColor"/></svg>' : '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 3h4v14H4zM12 3h4v14h-4z" fill="currentColor"/></svg>'; pb.setAttribute("aria-label", (v.paused ? "הפעלת הסרטון: " : "השהיית הסרטון: ") + what); }
    ["play", "pause"].forEach(function (n) { v.addEventListener(n, look); }); look();
    pb.addEventListener("click", function () { if (v.paused) { c._held = false; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else { c._held = true; v.pause(); } });
    window.addEventListener("a11y:motion", function (e) { if (e.detail.still) v.pause(); });
    if (b) { b.removeAttribute("aria-pressed"); b.setAttribute("aria-label", "הפעלת קול: " + what); }
    if (b) b.addEventListener("click", function () {
      var turnOn = v.muted;
      cards.forEach(function (o) { var ov = o.querySelector("video"), ob = o.querySelector(".vsound"); ov.muted = true; ob.textContent = "הפעלת קול"; ob.setAttribute("aria-label", "הפעלת קול: " + (ov.getAttribute("aria-label") || "").replace("סרטון: ", "")); });
      if (turnOn) { v.muted = false; c._held = false; b.textContent = "השתקה"; b.setAttribute("aria-label", "השתקה: " + what); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
  });

  /* ---- reveal ---- */
  var rev = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.12 });
    rev.forEach(function (r) { io.observe(r); });
  } else rev.forEach(function (r) { r.classList.add("in"); });
})();
