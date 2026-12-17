/* Hero v2: a paper bag opens as you scroll and the products rise out of it and float. Objects are swappable images
   (art/*.svg now; real transparent PNGs via SITE_CONFIG.heroAssets). Reveal-on-scroll for sections. */
(function () {
  "use strict";
  var CFG = window.SITE_CONFIG || {};
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hero = document.getElementById("top");
  var stage = document.getElementById("stage");

  /* real assets win when configured */
  var assets = CFG.heroAssets || {};
  Array.prototype.forEach.call(document.querySelectorAll("img[data-art]"), function (img) {
    var key = img.getAttribute("data-art");
    if (assets[key]) img.src = assets[key];
  });

  var objs = stage ? Array.prototype.slice.call(stage.querySelectorAll(".obj:not(.bag)")) : [];
  var bag = stage ? stage.querySelector(".bag") : null;
  var delays = [0.0, 0.1, 0.2, 0.3];
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function clamp(x) { return Math.max(0, Math.min(1, x)); }

  function apply(p) {
    objs.forEach(function (o, i) {
      var e = ease(clamp((p - 0.12 - delays[i % delays.length] * 0.5) / 0.55));
      o.style.setProperty("--e", e.toFixed(3));
    });
    if (bag) bag.style.setProperty("--open", clamp(p / 0.5).toFixed(3));
    var hint = hero && hero.querySelector(".hero-hint"); if (hint) hint.style.opacity = String(1 - clamp(p / 0.25));
  }
  function progress() {
    if (!hero) return 1;
    var total = hero.offsetHeight - window.innerHeight;
    return total > 0 ? clamp((window.scrollY - hero.offsetTop) / total) : 1;
  }
  if (hero) {
    if (reduce) { hero.classList.add("still"); apply(1); }
    else { var ticking = false; var upd = function () { ticking = false; apply(progress()); }; window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true }); window.addEventListener("resize", upd); apply(progress()); }
  }

  var rev = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.12 });
    rev.forEach(function (r) { io.observe(r); });
  } else rev.forEach(function (r) { r.classList.add("in"); });
})();
