/* Hero: crossfading photo background (optional video on top), glass header on scroll, gentle reveal of sections. */
(function () {
  "use strict";
  var CFG = window.SITE_CONFIG || {};
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var host = document.getElementById("hero-slides");
  var slides = CFG.hero || ["img-draft/ig-01.jpg", "img-draft/ig-07.jpg", "img-draft/ig-06.jpg", "img-draft/ig-08.jpg", "img-draft/ig-05.jpg", "img-draft/ig-04.jpg", "img-draft/ig-03.jpg", "img-draft/ig-02.jpg"];
  if (host) {
    var els = slides.map(function (src, i) {
      var s = document.createElement("div"); s.className = "slide" + (i === 0 ? " on" : "");
      var bg = document.createElement("img"); bg.className = "slide-bg"; bg.src = src; bg.alt = ""; bg.decoding = "async"; bg.draggable = false; if (i > 1) bg.loading = "lazy";
      var fg = document.createElement("img"); fg.className = "slide-fg"; fg.src = src; fg.alt = ""; fg.decoding = "async"; fg.draggable = false; if (i > 1) fg.loading = "lazy";
      s.appendChild(bg); s.appendChild(fg); host.appendChild(s); return s;
    });
    var cur = 0;
    if (!reduce && els.length > 1) setInterval(function () { els[cur].classList.remove("on"); cur = (cur + 1) % els.length; els[cur].classList.add("on"); }, 6000);
    if (CFG.heroVideo) {
      var v = document.createElement("video"); v.className = "hero-video"; v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
      v.addEventListener("canplay", function () { v.classList.add("on"); var p = v.play(); if (p && p.catch) p.catch(function () {}); });
      v.addEventListener("error", function () { v.remove(); });
      v.src = CFG.heroVideo; host.appendChild(v);
    }
  }
  var header = document.querySelector(".gh");
  var content = document.querySelector(".hero-content");
  function onScroll() {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle("scrolled", y > 40);
    if (content && !reduce && y < 900) { content.style.transform = "translateY(" + (y * 0.12) + "px)"; content.style.opacity = String(Math.max(0, 1 - y / 700)); }
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  var rev = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.12 });
    rev.forEach(function (r) { io.observe(r); });
  } else rev.forEach(function (r) { r.classList.add("in"); });
})();
