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

  function sizeStage() { if (stage) stage.style.setProperty("--sh", stage.clientHeight + "px"); }
  sizeStage(); window.addEventListener("resize", sizeStage);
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


  /* Story: three acts scrubbed by scroll; the background colour and the floating products change with the act. */
  var story = document.getElementById("story");
  if (story) {
    var acts = Array.prototype.slice.call(story.querySelectorAll(".act"));
    var bgs = ["#fbf0df", "#efe8dc", "#fde8ee"];
    if (reduce) { story.classList.add("still"); }
    else {
      var sTick = false;
      var supd = function () {
        sTick = false;
        var total = story.offsetHeight - window.innerHeight;
        var p = total > 0 ? clamp((window.scrollY - story.offsetTop) / total) : 0;
        var a = Math.min(acts.length - 1, Math.floor(p * acts.length)); var t = p * acts.length - a;
        acts.forEach(function (el, i) { el.classList.toggle("on", i === a); });
        story.style.setProperty("--sbg", bgs[a]);
        var el = acts[a]; var imgs = el.querySelectorAll(".act-art img");
        imgs.forEach(function (im, i) { im.style.setProperty("--ar", ((t - 0.5) * 16 * (i ? -1 : 1)).toFixed(2) + "deg"); im.style.setProperty("--ay", ((0.5 - t) * 36).toFixed(1) + "px"); im.style.setProperty("--as", (0.94 + 0.08 * Math.sin(Math.PI * t)).toFixed(3)); });
      };
      window.addEventListener("scroll", function () { if (!sTick) { sTick = true; requestAnimationFrame(supd); } }, { passive: true }); window.addEventListener("resize", supd); supd();
    }
  }


  /* Video: plays only while visible; the sound button is the user's choice. */
  var vid = document.getElementById("vid"), vs = document.getElementById("vsound");
  if (vid) {
    if ("IntersectionObserver" in window && !reduce) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } else vid.pause(); }); }, { threshold: 0.35 }).observe(vid);
    }
    if (vs) vs.addEventListener("click", function () { vid.muted = !vid.muted; vs.setAttribute("aria-pressed", String(!vid.muted)); vs.textContent = vid.muted ? "הפעלת קול" : "השתקה"; if (!vid.muted) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } });
  }

  var rev = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.12 });
    rev.forEach(function (r) { io.observe(r); });
  } else rev.forEach(function (r) { r.classList.add("in"); });
})();
