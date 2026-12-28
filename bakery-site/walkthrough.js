/* Scroll-driven bakery walkthrough behind the whole page.
   Off unless SITE_CONFIG.walkthrough is a video path.
   The page itself is not touched: same elements, order, buttons and links. The video is one fixed
   layer behind it, and page scroll = video time (stops with the scroll, runs back when scrolling up).
   If the video cannot load, or the visitor asks for reduced motion, the regular site is shown. */
(function () {
  "use strict";
  var CFG = window.SITE_CONFIG || {}, src = CFG.walkthrough;
  if (!src) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var root = document.documentElement, blobUrl = "", dead = false, raf = 0;
  var layer = document.createElement("div"); layer.className = "wt-layer"; layer.setAttribute("aria-hidden", "true");
  if (CFG.walkthroughPoster) layer.style.backgroundImage = 'url("' + CFG.walkthroughPoster + '")';
  var v = document.createElement("video");
  v.className = "wt-video"; v.muted = true; v.playsInline = true; v.preload = "auto"; v.tabIndex = -1;
  v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
  layer.appendChild(v); document.body.insertBefore(layer, document.body.firstChild);
  document.body.classList.add("wt-on");

  function progress() {
    var len = root.scrollHeight - window.innerHeight;
    return len > 0 ? Math.max(0, Math.min(1, window.scrollY / len)) : 0;
  }
  var pos = progress();
  function tick() {
    raf = 0; if (dead) return;
    var goal = progress(), d = goal - pos;
    pos = Math.abs(d) < 0.0003 ? goal : pos + d * 0.2; // short glide, so a wheel notch does not jump
    var end = v.duration ? v.duration - 0.02 : 0, t = pos * end;
    if (end && !v.seeking && Math.abs(v.currentTime - t) > 0.012) v.currentTime = t;
    if (pos !== goal || (end && Math.abs(v.currentTime - t) > 0.02)) wake();
  }
  function wake() { if (!raf && !dead) raf = requestAnimationFrame(tick); }
  function fail() { // back to the regular site
    if (dead) return; dead = true;
    document.body.classList.remove("wt-on"); layer.remove();
    if (blobUrl) URL.revokeObjectURL(blobUrl);
  }
  /* iPhone paints seeks only after the video has played once */
  function prime() { var p = v.play(); if (p && p.then) p.then(function () { v.pause(); wake(); }, function () {}); else v.pause(); }

  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", wake);
  if ("ResizeObserver" in window) new ResizeObserver(wake).observe(document.body); // switching category changes the page height
  v.addEventListener("loadeddata", function () { layer.classList.add("wt-ready"); prime(); wake(); });
  v.addEventListener("seeked", wake);
  v.addEventListener("error", fail);
  window.addEventListener("touchend", prime, { once: true, passive: true });

  /* the whole file is fetched first, so seeking never waits for the network; the poster shows meanwhile */
  fetch(src).then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.blob(); })
    .then(function (b) { if (dead) return; blobUrl = URL.createObjectURL(b.type.indexOf("video/") === 0 ? b : new Blob([b], { type: "video/mp4" })); v.src = blobUrl; })
    .catch(function () { if (!dead) v.src = src; });
})();
