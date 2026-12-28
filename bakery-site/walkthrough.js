/* Scroll-driven bakery walkthrough behind the hero.
   Off unless SITE_CONFIG.walkthrough is a video path. Must load before hero.js.
   Scroll position = video time: stops with the scroll, runs back when scrolling up. */
(function () {
  "use strict";
  var CFG = window.SITE_CONFIG || {}, src = CFG.walkthrough;
  var hero = document.getElementById("top");
  if (!src || !hero) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // the regular hero stays

  /* existing elements, in the order they appear, each at a point (0-1) of the walk */
  var STEPS = [
    [".hero-logo", 0.12], [".hero h1", 0.19], [".hero-lead", 0.28],
    [".hero-cta .pill:nth-child(1)", 0.38], [".hero-cta .pill:nth-child(2)", 0.5],
    ['.dock a[href="#menu"]', 0.62], ['.dock a[href="#visit"]', 0.72], ["#dock-cart", 0.82]
  ];

  /* stage: the hero sticks while the taller track scrolls past */
  var track = document.createElement("div"); track.className = "wt-track";
  hero.parentNode.insertBefore(track, hero); track.appendChild(hero);
  hero.classList.add("wt"); document.body.classList.add("wt-on");
  var slides = document.getElementById("hero-slides"); if (slides) slides.remove(); // hero.js then skips the photo slideshow

  var v = document.createElement("video");
  v.className = "wt-video"; v.muted = true; v.playsInline = true; v.preload = "auto"; v.tabIndex = -1;
  v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
  if (CFG.walkthroughPoster) v.poster = CFG.walkthroughPoster;
  v.src = src; hero.insertBefore(v, hero.firstChild);

  var items = STEPS.map(function (s) { var el = document.querySelector(s[0]); if (el) el.classList.add("wt-item"); return { el: el, at: s[1] }; }).filter(function (i) { return i.el; });
  function show(i) { i.el.classList.add("wt-in"); }
  function showAll() { items.forEach(show); }
  /* keyboard users and a cart that already has items never wait for the scroll */
  items.forEach(function (i) { i.el.addEventListener("focus", function () { show(i); }); });
  var cart = document.getElementById("dock-cart");
  if (cart && cart.classList.contains("has")) cart.classList.add("wt-in");
  else if (cart && "MutationObserver" in window) new MutationObserver(function (_, mo) { if (cart.classList.contains("has")) { mo.disconnect(); cart.classList.add("wt-in"); } }).observe(cart, { attributes: true, attributeFilter: ["class"] });

  function progress() {
    var r = track.getBoundingClientRect(), len = r.height - window.innerHeight;
    return len > 0 ? Math.max(0, Math.min(1, -r.top / len)) : 1;
  }

  var pos = progress(), raf = 0, dead = false;
  function tick() {
    raf = 0; if (dead) return;
    var goal = progress(), d = goal - pos;
    pos = Math.abs(d) < 0.0004 ? goal : pos + d * 0.22; // short glide, so a wheel notch does not jump
    var end = v.duration ? v.duration - 0.02 : 0, t = pos * end;
    if (end && !v.seeking && Math.abs(v.currentTime - t) > 0.012) v.currentTime = t;
    items.forEach(function (i) { if (goal >= i.at) show(i); }); // stays once revealed
    if (pos !== goal || (end && Math.abs(v.currentTime - t) > 0.02)) wake();
  }
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", wake);
  v.addEventListener("loadedmetadata", wake); v.addEventListener("seeked", wake);
  v.addEventListener("error", function () { dead = true; hero.classList.add("wt-failed"); track.classList.add("wt-failed"); showAll(); });
  /* iOS paints seeks only after one play() inside a touch */
  window.addEventListener("touchstart", function () { var p = v.play(); if (p && p.then) p.then(function () { v.pause(); wake(); }, function () {}); else v.pause(); }, { once: true, passive: true });
  wake();
})();
