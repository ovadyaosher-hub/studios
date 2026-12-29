/* סיור במאפייה כרקע לכל האתר. הגלילה מזיזה את המצלמה בין התמונות, לפי סדר ההליכה.
   שכבת תצוגה בלבד: לא נוגע בתפריט, בעגלה, בקישורים או בכפתורים. כיבוי: tour: false ב-config.js.
   נטען לפני hero.js. */
(function () {
  "use strict";
  var CFG = window.SITE_CONFIG || {};
  if (!CFG.tour) return;

  /* ===== מה שקל לשנות ===== */
  var SET = {
    zoom: 0.16,    // כמה המצלמה מתקדמת בתוך כל תמונה
    depth: 1,      // עוצמת הפרלקסה (0 = בלי)
    glide: 7,      // רכות הגלילה: קטן יותר = המצלמה ממשיכה לגלוש יותר זמן
    dust: 26,
    veil: [0.2, 0.66],  // כהות הרקע: כשרואים רק את הסיור, וכשיש מעליו טקסט
    fade: 0.6      // פייד מאחורי המוצרים: 0 = בלי, 1 = הרקע נעלם שם לגמרי
  };
  /* focus: החלק שרואים בנייד לרוחב (0 שמאל, 1 ימין). x0: איפה מתחיל החיתוך של קובץ הנייד. */
  var SHOTS = [
    { f: "01-door",        focus: .35, pan: [ 0, .1], power: .7 },
    { f: "02-door-opens",  focus: .50, pan: [.3, .1], power: .7 },
    { f: "03-inside",      focus: .44, pan: [.6, .1], power: .5 },
    { f: "04-trays",       focus: .60, pan: [-.8, .2], power: 1 },
    { f: "05-racks",       focus: .17, pan: [.8, .1], power: .9 },
    { f: "06-turn",        focus: .70, pan: [1, 0],   power: .9 },
    { f: "07-counter",     focus: .72, pan: [1, .1],  power: .9 },
    { f: "08-second-door", focus: .40, pan: [-.6, 0], power: .8 },
    { f: "09-going-out",   focus: .45, pan: [-.4, .1], power: .8 },
    { f: "10-patio",       focus: .42, pan: [.8, .2], power: .55 }
  ];
  /* באיזו תמונה נמצאים כשמגיעים לכל חלק באתר */
  /* מספר במקום שם של חלק = חלק מגובה המסך. הדלת נפתחת ונכנסים תוך כשליש מסך של גלילה */
  var STOPS = [["#top", 0], [0.3, 2], ["#menu", 2.3], ["#menu", 6, 1], ["#about", 7], ["#watch", 8], ["#visit", 9]];
  var DIR = "tour/", CROP = 932 / 1664, AR = 1664 / 936, N = SHOTS.length;

  var still = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var phone = Math.min(screen.width || innerWidth, innerWidth) < 800;
  function clamp(x, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a || 0, x)); }
  function ease(t) { return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function el(tag, cls, host) { var e = document.createElement(tag); if (cls) e.className = cls; if (host) host.appendChild(e); return e; }

  /* ---- במה ---- */
  document.body.classList.add("tour");
  var slides = document.getElementById("hero-slides"); if (slides) slides.remove();   // hero.js מדלג על מצגת התמונות הישנה
  var stage = el("div", "tour-stage"); stage.setAttribute("aria-hidden", "true"); document.body.insertBefore(stage, document.body.firstChild);
  var imgs = [el("img", "", stage), el("img", "", stage)], cv = el("canvas", "tour-gl", stage);
  el("div", "tour-glow", stage); var veil = el("div", "tour-veil", stage), dustC = el("canvas", "tour-dust", stage);
  var main = document.getElementById("main"), fade = el("div", "tour-fade"); fade.setAttribute("aria-hidden", "true"); fade.style.opacity = SET.fade; main.insertBefore(fade, main.firstChild);
  imgs.forEach(function (i) { i.alt = ""; });

  var W = 0, H = 0, tall = false, marks = [], covers = [], pos = -1, goal = 0, clock = 0, last = 0, mx = 0, my = 0, px = 0, py = 0, veilNow = SET.veil[0], tick = 0, slow = 0, quality = 1, gl3 = null;

  /* ---- טעינה: רק התמונות הקרובות. קובץ חתוך וקל למסך עומד ---- */
  var files = {};
  function file(name) {
    if (files[name]) return files[name];
    /* דרך fetch כדי ש-WebGL יקבל את התמונה גם בתוך מסגרת מבודדת */
    return files[name] = fetch(DIR + name).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return URL.createObjectURL(b); }, function () { return DIR + name; })
      .then(function (u) { var im = new Image(); im.src = u; return im.decode().then(function () { return im; }); }).catch(function (e) { delete files[name]; throw e; });
  }
  function photo(i) { return file(SHOTS[i].f + (tall ? "-m.webp" : ".webp")); }
  function left(i) { return tall ? clamp(SHOTS[i].focus - CROP / 2, 0, 1 - CROP) : 0; }

  /* ---- מצלמה: מתקדמים קדימה בכל תמונה, והבאה נכנסת תוך כדי תנועה ---- */
  function cam(i) {
    var k = still ? .4 : clamp((pos - i + .65) / 1.65), s = SHOTS[i], b = still ? 0 : Math.sin(clock * .32 + i);
    return { zoom: 1.06 + SET.zoom * k + b * .008, dolly: .17 * k + b * .012, x: still ? 0 : s.pan[0] * (k - .5) + Math.sin(clock * .21) * .22 + px, y: still ? 0 : s.pan[1] * (k - .5) + py };
  }

  var css = {
    ready: function () { return true; },
    draw: function (a, b, mix) {
      [[a, 1], [b, mix]].forEach(function (l, n) {
        var e = imgs[n], i = l[0]; if (!n && e._i !== i && imgs[1]._i === i) { imgs.reverse(); imgs[0].style.zIndex = 0; imgs[1].style.zIndex = 1; e = imgs[0]; }
        if (i === null || l[1] <= 0) { e.style.opacity = 0; return; }
        if (e._i !== i || e._t !== tall) { e._i = i; e._t = tall; e._ok = false; photo(i).then(function (im) { if (e._i === i) { e.src = im.src; e._ok = true; } }, function () {}); e.style.objectPosition = (tall ? (SHOTS[i].focus - left(i)) / CROP : SHOTS[i].focus) * 100 + "% 50%"; }
        var c = cam(i); e.style.opacity = e._ok || !n ? l[1] : 0;
        e.style.transform = "translate3d(" + (-c.x * 1.6).toFixed(3) + "%," + (-c.y * 1.6).toFixed(3) + "%,0) scale(" + (c.zoom + .03).toFixed(4) + ")";
      });
    }
  };
  var view = css;

  /* ---- WebGL: עומק אמיתי לפי מפת עומק לכל תמונה ---- */
  function makeGL() {
    var gl = cv.getContext("webgl", { antialias: false, powerPreference: "low-power" }); if (!gl) return null;
    var STEPS = phone ? 14 : 26, lost = false, bank = {}, order = 0;
    var vs = "attribute vec2 p;varying vec2 q;void main(){q=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
    var fs = "precision highp float;varying vec2 q;uniform sampler2D A,B,DA,DB;uniform vec4 wa,wb,ca,cb;uniform vec2 xa,xb;uniform float mixv;" +
      "vec2 at(vec2 e,vec4 w,vec4 c,float s){return w.xy+e*w.zw/(c.x*(1.+c.y*s))-c.zw*(s-.45);}" +
      "vec3 hit(sampler2D D,vec4 w,vec4 c){vec2 e=q-.5;float s=1.,st=1./float(" + STEPS + "),d=0.,pd=1.,ps=1.;" +
      "for(int i=0;i<=" + STEPS + ";i++){d=texture2D(D,at(e,w,c,s)).r;if(d>=s)break;pd=d;ps=s;s-=st;}" +
      "float k=clamp((ps-pd)/max((ps-pd)+(d-s),1e-4),0.,1.);s=mix(ps,s,k);return vec3(at(e,w,c,s),s);}" +
      "vec3 col(sampler2D T,vec2 u,vec2 x){return texture2D(T,vec2((u.x-x.x)/x.y,u.y)).rgb;}" +
      "void main(){vec3 h=hit(DA,wa,ca);vec3 o=col(A,h.xy,xa);if(mixv>0.){vec3 g=hit(DB,wb,cb);float m=smoothstep(0.,1.,clamp(mixv*1.5-(1.-g.z)*.5,0.,1.));o=mix(o,col(B,g.xy,xb),m);}gl_FragColor=vec4(o,1.);}";
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ["A", "B", "DA", "DB", "wa", "wb", "ca", "cb", "xa", "xb", "mixv"].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    ["A", "B", "DA", "DB"].forEach(function (n, i) { gl.uniform1i(U[n], i); });
    function tex(src) {
      var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
    }
    function drop(i) { var k = bank[i]; if (k && k.t) { gl.deleteTexture(k.t); gl.deleteTexture(k.d); } delete bank[i]; }
    function fail() { lost = true; cv.classList.remove("on"); view = css; }
    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); fail(); });
    function put(i, s, n) {
      var k = bank[i], c = cam(i), S = SHOTS[i], sc = W / H, w = sc < AR ? sc / AR : 1, h = sc < AR ? 1 : AR / sc, D = SET.depth * S.power, zoom = c.zoom + .035, off = .02 * D, half = w / 2 / zoom;
      var lo = k.x[0] + half + off, hi = k.x[0] + k.x[1] - half - off, cx = lo > hi ? (lo + hi) / 2 : clamp(S.focus, lo, hi);
      gl.uniform4f(U["w" + s], cx, .5, w, h); gl.uniform4f(U["c" + s], zoom, c.dolly * D, c.x * off, c.y * off); gl.uniform2f(U["x" + s], k.x[0], k.x[1]);
      gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, k.t); gl.activeTexture(gl.TEXTURE2 + n); gl.bindTexture(gl.TEXTURE_2D, k.d);
    }
    return {
      prep: function (i) {
        if (lost || bank[i]) return; var k = bank[i] = {}, x = [left(i), tall ? CROP : 1];
        Promise.all([photo(i), file(SHOTS[i].f + "-d.webp")]).then(function (r) { if (lost || bank[i] !== k) return; k.x = x; try { k.t = tex(r[0]); k.d = tex(r[1]); } catch (e) { fail(); } }, function () { if (bank[i] === k) delete bank[i]; });
      },
      keep: function (a) { for (var i in bank) if (Math.abs(i - a) > 2) drop(i); },
      reset: function () { for (var i in bank) drop(i); },
      ready: function (i) { return !!(bank[i] && bank[i].t); },
      off: fail,
      draw: function (a, b, mix) {
        var r = Math.min(window.devicePixelRatio || 1, phone ? 1.6 : 1.5) * quality, w = Math.round(W * r), h = Math.round(H * r);
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
        put(a, "a", 0); put(b === null ? a : b, "b", 1); gl.uniform1f(U.mixv, b === null ? 0 : mix); gl.drawArrays(gl.TRIANGLES, 0, 3); cv.classList.add("on");
      }
    };
  }

  /* ---- אבק קמח באור ---- */
  var dx = dustC.getContext("2d"), dot = document.createElement("canvas"); dot.width = dot.height = 32;
  (function () { var c = dot.getContext("2d"), g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "rgba(255,240,210,.95)"); g.addColorStop(.35, "rgba(255,232,190,.4)"); g.addColorStop(1, "rgba(255,225,170,0)"); c.fillStyle = g; c.fillRect(0, 0, 32, 32); })();
  var motes = []; for (var n = 0; n < (phone ? SET.dust / 2 : SET.dust); n++) motes.push({ x: Math.random(), y: Math.random(), r: 1.5 + Math.pow(Math.random(), 3) * 8, v: .006 + Math.random() * .014, f: Math.random() * 6.3 });
  function dust() {
    dx.clearRect(0, 0, W, H);
    motes.forEach(function (m) {
      var yy = ((m.y - clock * m.v - pos * .05 * m.r) % 1 + 1) % 1, xx = m.x + Math.sin(clock * .25 + m.f) * .03;
      dx.globalAlpha = (.25 + .3 * Math.pow(Math.sin(clock * .7 + m.f), 2)) * Math.min(1, yy * 6, (1 - yy) * 6); dx.drawImage(dot, xx * W - m.r, yy * H - m.r, m.r * 2, m.r * 2);
    });
  }

  /* ---- מיפוי: מיקום בעמוד -> מיקום בסיור ---- */
  function measure() {
    var r = stage.getBoundingClientRect(), t = r.width / r.height < .95, y = window.scrollY;
    W = r.width; H = r.height; if (t !== tall) { tall = t; if (gl3) gl3.reset(); }
    if (dustC.width !== Math.round(W) || dustC.height !== Math.round(H)) { dustC.width = W; dustC.height = H; }
    marks = STOPS.map(function (s) { if (typeof s[0] === "number") return [s[0] * H, s[1]]; var b = document.querySelector(s[0]).getBoundingClientRect(); return [s[0] === "#top" ? 0 : (s[2] ? b.bottom - H * .7 : b.top - H * .25) + y, s[1]]; });
    var end = document.documentElement.scrollHeight - H; marks.forEach(function (m, i) { if (i) m[0] = Math.max(m[0], marks[i - 1][0] + 1); }); var z = marks[marks.length - 1]; if (z[0] > end) z[0] = Math.max(end, marks[marks.length - 2][0] + 1);
    /* הפייד: מתחיל קצת מעל "חיפוש מוצר" ונגמר קצת אחרי "מהמטבח אל הצלחת" */
    var m0 = main.getBoundingClientRect().top, f0 = document.querySelector(".tools-row").getBoundingClientRect().top - m0 - 70, f1 = document.getElementById("watch-h").getBoundingClientRect().bottom - m0 + 150;
    fade.style.top = f0 + "px"; fade.style.height = Math.max(0, f1 - f0) + "px";
    covers = ["#menu", "#about", "#watch", "#visit"].map(function (s) { var b = document.querySelector(s).getBoundingClientRect(); return [b.top + y, b.bottom + y]; });
  }
  function where(y) { for (var i = 1; i < marks.length; i++) if (y < marks[i][0]) return lerp(marks[i - 1][1], marks[i][1], clamp((y - marks[i - 1][0]) / (marks[i][0] - marks[i - 1][0]))); return N - 1; }

  function frame(now) {
    requestAnimationFrame(frame);
    var raw = (now - last) / 1000 || 0, dt = Math.min(.1, raw); last = now; tick++;
    var y = window.scrollY; goal = where(y); if (still) goal = Math.round(goal);
    var d = goal - pos, busy = Math.abs(d) > .0015;
    pos = still || pos < 0 ? goal : busy ? pos + d * (1 - Math.exp(-dt * SET.glide)) : goal;
    if (view === gl3 && gl3 && raw < .5) { slow = clamp(slow + (raw > .045 ? 1 : -1), 0, 90); if (slow === 90) { slow = 0; if (quality > .6) quality -= .25; else gl3.off(); } }
    if (!still) { clock += dt; var g = 1 - Math.exp(-dt * 3); px = lerp(px, mx, g); py = lerp(py, my, g); }
    /* כהות לפי כמה מהמסך מכוסה בתוכן */
    var c = 0; covers.forEach(function (r) { c += Math.max(0, Math.min(r[1], y + H) - Math.max(r[0], y)); }); veilNow = lerp(SET.veil[0], SET.veil[1], ease(clamp(c / H * 1.5))); veil.style.opacity = veilNow.toFixed(3);
    if (!busy && !still && tick % 2) return;                 // בלי גלילה: חצי קצב, חוסך סוללה
    var a = Math.min(N - 1, Math.floor(pos)), f = pos - a, b = a + 1 < N ? a + 1 : null, mix = ease(clamp((f - .3) / .55)); if (mix <= 0) b = null; else if (mix >= 1) { a = b; b = null; }
    if (gl3 && !still) {
      [a, a + 1, a - 1].forEach(function (i) { if (i >= 0 && i < N) gl3.prep(i); }); gl3.keep(a);
      if (view === gl3 || (gl3.ready(a) && !gl3.dead)) { if (gl3.ready(a) && (b === null || gl3.ready(b))) { view = gl3; gl3.draw(a, b, mix); } else if (gl3.ready(a)) gl3.draw(a, null, 0); }
    } else [a + 1, a + 2].forEach(function (i) { if (i < N) photo(i).catch(function () {}); });
    if (view === css) css.draw(a, b, mix);
    if (!still) dust();
  }

  /* באתר המקורי תמונות מוצר נשארות לפעמים שחורות אחרי טעינה עצלה בתוך הגלגל. מציירים אותן מיד */
  var rings = document.getElementById("rings");
  function wakeImgs() { [].forEach.call(rings.querySelectorAll(".ring-img"), function (i) { if (i.loading !== "eager") { i.decoding = "sync"; i.loading = "eager"; } }); }
  if (rings) { wakeImgs(); if ("MutationObserver" in window) new MutationObserver(wakeImgs).observe(rings, { childList: true }); }

  function start() {
    measure();
    if (!still && window.WebGLRenderingContext) try { gl3 = makeGL(); if (gl3) { var off = gl3.off; gl3.off = function () { off(); gl3.dead = true; }; cv.addEventListener("webglcontextlost", function () { gl3.dead = true; }); } } catch (e) { gl3 = null; }
    /* התפריט משנה גובה כשמחליפים קטגוריה או מחפשים */
    if ("ResizeObserver" in window) new ResizeObserver(measure).observe(document.body);
    window.addEventListener("resize", measure); window.addEventListener("load", measure);
    if (window.matchMedia("(hover:hover)").matches) window.addEventListener("pointermove", function (e) { mx = (e.clientX / innerWidth - .5) * .6; my = (e.clientY / innerHeight - .5) * .4; }, { passive: true });
    requestAnimationFrame(frame);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
