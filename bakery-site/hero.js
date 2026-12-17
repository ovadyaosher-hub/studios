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
    var cur = 0;
    if (!reduce && els.length > 1) setInterval(function () { els[cur].classList.remove("on"); cur = (cur + 1) % els.length; els[cur].classList.add("on"); }, 5200);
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

  /* ---- story: three acts scrubbed by scroll ---- */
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
        var imgs = acts[a].querySelectorAll(".act-art img");
        imgs.forEach(function (im, i) { im.style.setProperty("--ar", ((t - 0.5) * 16 * (i ? -1 : 1)).toFixed(2) + "deg"); im.style.setProperty("--ay", ((0.5 - t) * 36).toFixed(1) + "px"); im.style.setProperty("--as", (0.94 + 0.08 * Math.sin(Math.PI * t)).toFixed(3)); });
      };
      window.addEventListener("scroll", function () { if (!sTick) { sTick = true; requestAnimationFrame(supd); } }, { passive: true }); window.addEventListener("resize", supd); supd();
    }
  }

  /* ---- videos: each plays only while visible; sound is the visitor's choice ---- */
  var cards = Array.prototype.slice.call(document.querySelectorAll(".vcard"));
  cards.forEach(function (c) {
    var v = c.querySelector("video"), b = c.querySelector(".vsound");
    if ("IntersectionObserver" in window && !reduce) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }); }, { threshold: 0.6 }).observe(v);
    }
    if (b) b.addEventListener("click", function () {
      var turnOn = v.muted;
      cards.forEach(function (o) { var ov = o.querySelector("video"), ob = o.querySelector(".vsound"); ov.muted = true; ob.setAttribute("aria-pressed", "false"); ob.textContent = "הפעלת קול"; });
      if (turnOn) { v.muted = false; b.setAttribute("aria-pressed", "true"); b.textContent = "השתקה"; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
  });

  /* ---- reveal ---- */
  var rev = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.12 });
    rev.forEach(function (r) { io.observe(r); });
  } else rev.forEach(function (r) { r.classList.add("in"); });
})();
