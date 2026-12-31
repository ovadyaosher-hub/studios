/* סיור במאפייה כרקע לכל האתר. הגלילה מזיזה את המצלמה בין התמונות, לפי סדר ההליכה.
   שכבת תצוגה בלבד: לא נוגע בתפריט, בעגלה, בקישורים או בכפתורים. כיבוי: tour: false ב-config.js.
   נטען לפני hero.js. */
(function () {
  "use strict";
  var CFG = window.SITE_CONFIG || {};
  if (!CFG.tour) return;

  /* ===== מה שקל לשנות =====
     סרטון אמיתי במקום התמונות: JOURNEY_VIDEO ב-config.js. */
  var SET = {
    zoom: 0.16,    // כמה המצלמה מתקדמת בתוך כל תמונה, גם בזמן ההחזקה
    depth: 1,      // עוצמת הפרלקסה (0 = בלי)
    /* תנועת המצלמה בסרטון, באחוזים מרוחב התמונה: soft = כמה רכה העצירה (קטן = רך יותר), speed = מהירות מרבית לשנייה, start = כמה מהר היא מתחילה לזוז */
    soft: 6, speed: 90, start: 320,
    /* גלילה בגלגלת: העמוד והמצלמה זזים יחד. ease = כמה מהר נעצרים (קטן = רך יותר), page = מהירות מרבית של העמוד בפיקסלים לשנייה, זהה בכל האתר */
    ease: 7, page: 1500,
    follow: 18,    // במגע (טלפון): כמה הרקע צמוד לאצבע. גדול = צמוד יותר
    glide: 7,      // רכות הגלילה: קטן יותר = המצלמה ממשיכה לגלוש יותר זמן
    dust: 26,
    veil: [0.2, 0.5],  // כהות הרקע: כשרואים רק את הסיור, וכשיש מעליו טקסט
    fade: 0,       // פייד מאחורי המוצרים: 0 = בלי, 1 = הרקע נעלם שם לגמרי
    still: 2       // התמונה הקבועה למי שביקש פחות תנועה במכשיר (מספר התמונה, מ-0)
  };
  /* tall / wide: נקודת המוקד לרוחב במסך עומד ובמסך רחב (0 שמאל, 1 ימין). y: המוקד לגובה במסך רחב מאוד.
     next: המעבר לתמונה הבאה. [מתי מתחיל, כמה נמשך] מתוך הקטע, ואחריו כמה גלילה הקטע מקבל יחסית לאחרים. */
  var SHOTS = [
    { f: "01-door",        tall: .375, wide: .45, y: .50, pan: [ 0, .1],  power: .7,  next: [.20, .55, .8] },  // הדלת נפתחת: אותה זווית, מעבר קצר
    { f: "02-door-opens",  tall: .61,  wide: .50, y: .50, pan: [.3, .1],  power: .7,  next: [.25, .60, 1] },   // נכנסים
    { f: "03-inside",      tall: .44,  wide: .47, y: .45, pan: [.6, .1],  power: .5,  next: [.35, .50, 1.2] }, // פונים למגשים
    { f: "04-trays",       tall: .66,  wide: .55, y: .62, pan: [-.8, .2], power: 1,   next: [.35, .50, 1.2] }, // פונים למדפים
    { f: "05-racks",       tall: .17,  wide: .45, y: .60, pan: [.8, .1],  power: .9,  next: [.35, .50, 1.1] },
    { f: "06-turn",        tall: .74,  wide: .55, y: .60, pan: [1, 0],    power: .9,  next: [.15, .75, .8] },  // שתי זוויות סמוכות: מעבר ארוך ורך
    { f: "07-counter",     tall: .74,  wide: .55, y: .60, pan: [1, .1],   power: .9,  next: [.40, .45, 1.2] },
    { f: "08-second-door", tall: .43,  wide: .45, y: .50, pan: [-.6, 0],  power: .8,  next: [.20, .70, 1] },   // יוצאים החוצה
    { f: "09-going-out",   tall: .63,  wide: .50, y: .55, pan: [-.4, .1], power: .8,  next: [.35, .50, 1] },
    { f: "10-patio",       tall: .33,  wide: .50, y: .60, pan: [.8, .2],  power: .55 }
  ];
  /* באיזו תמונה נמצאים כשמגיעים לכל חלק באתר. מספר במקום שם = חלק מגובה המסך */
  var STOPS = [["#top", 0], [0.3, 2], ["#menu", 2.3], ["#menu", 6, 1], ["#about", 7], ["#watch", 8], ["#visit", 9]];
  /* סרטון הסיור: באיזו שנייה נמצאים כשמגיעים לכל חלק באתר (אותו מבנה כמו STOPS) */
/* באזור המוצרים (#menu) המצלמה כמעט עומדת: רק הליכה איטית לאורך המאפים. הפניות הגדולות לפניו ואחריו */
  /* הפנייה שמאלה בחוץ (15.2 עד 21.4) קצרה: בטלפון בערך החלקה אחת, במחשב שתי שורות של סרטונים */
  var FILM = [["#top", 0], ["#menu", 7.2], ["#menu", 11, 1], [".vcard:nth-child(2)", 15.2], [".vcard:nth-child(4)", 21.4], [".foot", 24.8]], FILM_WIDE = [["#top", 0], ["#menu", 7.2], ["#menu", 11, 1], [".vcard:nth-child(1)", 15.2], [".vcard:nth-child(5)", 21.4], [".foot", 24.8]];
  /* כמה גלילה כל חלק נשאר במקומו (בגובה מסך), ובאיזה גובה במסך: 0 = למעלה, 1 = למטה */
  /* בפתיחה הלוגו והכיתוב נשארים במקומם והפס השחור מחליק מעליהם עד שהוא יוצא. משם העמוד והמצלמה ממשיכים יחד */
  var drifts = [];
  /* כמה המצלמה זזה עד כל פריים שמיני, באחוזים מרוחב התמונה. כך אותה גלילה מזיזה אותה אותו מרחק, גם בפנייה וגם בהליכה */
  var PATH = [0.0,2.8,7.1,13.0,19.6,26.4,33.2,40.7,48.1,53.9,57.7,60.5,63.7,67.0,69.8,72.6,75.5,78.8,82.2,85.6,89.9,98.8,111.1,122.6,130.4,134.7,138.6,142.1,145.1,146.7,148.6,150.6,153.0,155.6,158.4,161.3,164.5,167.9,171.3,174.3,176.6,180.0,182.7,188.2,196.3,204.8,213.2,218.6,223.9,228.1,232.8,237.4,241.9,247.9,257.1,269.7,284.6,300.4,315.2,327.5,336.9,343.6,348.2,351.4,359.8,369.1,378.9,388.4,397.3,405.5,412.6,418.1,421.9,424.7,428.7,434.0,440.5,448.0,455.9,464.1,472.3,479.8,486.7,492.5,497.1,500.4,502.8,504.5,505.7,507.4,510.2,515.7,525.6,540.6,560.2,582.2,603.5,620.9,632.6,639.3,642.6,644.0,644.7], STEP = 8 / 30;
  function moved(t) { var x = clamp(t / STEP, 0, PATH.length - 1), i = Math.min(PATH.length - 2, Math.floor(x)); return lerp(PATH[i], PATH[i + 1], x - i); }
  function when(m) { var a = 0, b = PATH.length - 1; while (b - a > 1) { var c = (a + b) >> 1; if (PATH[c] <= m) a = c; else b = c; } return (a + clamp((m - PATH[a]) / Math.max(1e-6, PATH[b] - PATH[a]))) * STEP; }
  /* שם הסצנה שמופיע לרגע בתחתית: [מאיזו שנייה, שם] */
  var SCENES = [[0, ""], [3, "ברוכים הבאים"], [5.6, "המאפים החמים"], [9.1, "מדפי הלחם"], [12.4, "יוצאים החוצה"], [15.7, "הישיבה בחוץ"], [24.8, "חוזרים לכניסה"]];
  var DIR = "tour/", CROP = 932 / 1664, AR = 1664 / 936, N = SHOTS.length;

  var calm = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false }, root = document.documentElement, still = calm.matches || root.classList.contains("a11y-still");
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
  var glow = el("div", "tour-glow", stage), veil = el("div", "tour-veil", stage), dustC = el("canvas", "tour-dust", stage);
  var main = document.getElementById("main"), fade = el("div", "tour-fade"); fade.setAttribute("aria-hidden", "true"); fade.style.opacity = SET.fade; main.insertBefore(fade, main.firstChild);
  imgs.forEach(function (i) { i.alt = ""; });

  var W = 0, H = 0, tall = false, marks = [], reel = [], covers = [], pos = -1, goal = 0, last = 0, raf = 0, slow = 0, quality = 1, gl3 = null, seen = {}, film = null, endY = 1;

  /* ---- טעינה: רק התמונות הקרובות. קובץ חתוך וקל למסך עומד ---- */
  var files = {};
  function file(name) {
    if (files[name]) return files[name];
    /* דרך fetch כדי ש-WebGL יקבל את התמונה גם בתוך מסגרת מבודדת */
    return files[name] = fetch(DIR + name).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return URL.createObjectURL(b); }, function () { return DIR + name; })
      .then(function (u) { var im = new Image(); im.src = u; return im.decode().then(function () { return im; }); }).catch(function (e) { delete files[name]; throw e; });
  }
  function photo(i) { return file(SHOTS[i].f + (tall ? "-m.webp" : ".webp")); }
  function left(i) { return tall ? clamp(SHOTS[i].tall - CROP / 2, 0, 1 - CROP) : 0; }
  function focus(i) { return lerp(SHOTS[i].tall, SHOTS[i].wide, clamp((W / H - .5) / .9)); }
  /* תמונה שהגיעה באיחור נכנסת בהדרגה ולא קופצת */
  function arrive(i) { return clamp(((performance.now() - (seen[i] || (seen[i] = performance.now()))) / 1000) / .35); }

  /* ---- מצלמה: מתקדמים קדימה בכל תמונה, והבאה נכנסת תוך כדי תנועה ---- */
  function cam(i) {
    var k = still ? .4 : clamp((pos - i + .65) / 1.65), s = SHOTS[i];
    return { zoom: 1.06 + SET.zoom * k, dolly: .17 * k, x: still ? 0 : s.pan[0] * (k - .5), y: still ? 0 : s.pan[1] * (k - .5) };
  }

  var css = {
    ready: function () { return true; },
    draw: function (a, b, mix) {
      [[a, 1], [b, mix]].forEach(function (l, n) {
        var e = imgs[n], i = l[0]; if (!n && e._i !== i && imgs[1]._i === i) { imgs.reverse(); imgs[0].style.zIndex = 0; imgs[1].style.zIndex = 1; e = imgs[0]; }
        if (i === null || l[1] <= 0) { e.style.opacity = 0; return; }
        if (e._i !== i || e._t !== tall) { e._i = i; e._t = tall; e._ok = false; photo(i).then(function (im) { if (e._i === i) { e.src = im.src; e._ok = true; seen[i] = performance.now(); wake(); } }, function () {}); }
        /* object-position במונחי מרכז החלון: ממקם את נקודת המוקד במרכז ככל שהתמונה מאפשרת */
        var ar = tall ? CROP * AR : AR, sc = W / H, wx = sc < ar ? sc / ar : 1, wy = sc < ar ? 1 : ar / sc, fx = tall ? (focus(i) - left(i)) / CROP : focus(i);
        e.style.objectPosition = (wx < 1 ? clamp((fx - wx / 2) / (1 - wx)) * 100 : 50) + "% " + (wy < 1 ? clamp((SHOTS[i].y - wy / 2) / (1 - wy)) * 100 : 50) + "%";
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
    function fail() { lost = true; cv.classList.remove("on"); view = css; wake(); }
    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); fail(); });
    function put(i, s, n) {
      var k = bank[i], c = cam(i), S = SHOTS[i], sc = W / H, w = sc < AR ? sc / AR : 1, h = sc < AR ? 1 : AR / sc, D = SET.depth * S.power, zoom = c.zoom + .035, off = .02 * D, half = w / 2 / zoom;
      var lo = k.x[0] + half + off, hi = k.x[0] + k.x[1] - half - off, cx = lo > hi ? (lo + hi) / 2 : clamp(focus(i), lo, hi), hh = h / 2 / zoom + off, cy = hh >= .5 ? .5 : clamp(S.y, hh, 1 - hh);
      gl.uniform4f(U["w" + s], cx, cy, w, h); gl.uniform4f(U["c" + s], zoom, c.dolly * D, c.x * off, c.y * off); gl.uniform2f(U["x" + s], k.x[0], k.x[1]);
      gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, k.t); gl.activeTexture(gl.TEXTURE2 + n); gl.bindTexture(gl.TEXTURE_2D, k.d);
    }
    return {
      prep: function (i) {
        if (lost || bank[i]) return; var k = bank[i] = {}, x = [left(i), tall ? CROP : 1];
        Promise.all([photo(i), file(SHOTS[i].f + "-d.webp")]).then(function (r) { if (lost || bank[i] !== k) return; k.x = x; try { k.t = tex(r[0]); k.d = tex(r[1]); seen[i] = performance.now(); wake(); } catch (e) { fail(); } }, function () { if (bank[i] === k) delete bank[i]; });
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
      var yy = ((m.y - pos * (.12 + .05 * m.r)) % 1 + 1) % 1, xx = m.x + Math.sin(pos * 1.4 + m.f) * .03;
      dx.globalAlpha = (.25 + .3 * Math.pow(Math.sin(pos * 3 + m.f), 2)) * Math.min(1, yy * 6, (1 - yy) * 6); dx.drawImage(dot, xx * W - m.r, yy * H - m.r, m.r * 2, m.r * 2);
    });
  }

  /* ---- מיפוי: מיקום בעמוד -> מיקום בסיור ---- */
  /* לכל זוג תמונות משקל גלילה משלו, ולכן הקצב שונה ממעבר למעבר */
  var CUM = [0]; for (var c = 0; c < N - 1; c++) CUM.push(CUM[c] + SHOTS[c].next[2]);
  function toCum(p) { var i = Math.min(N - 2, Math.floor(p)); return lerp(CUM[i], CUM[i + 1], p - i); }
  function toPos(q) { for (var i = 0; i < N - 1; i++) if (q <= CUM[i + 1]) return i + (q - CUM[i]) / (CUM[i + 1] - CUM[i]); return N - 1; }
  var strip = [1e9, 1e9];
  /* כל חלק אחרי המוצרים נשאר על המסך בזמן שהמצלמה ממשיכה, ולכן אין רקע ריק. התוכן עצמו לא משתנה */
  /* הקטגוריות חוזרות גם בישיבה בחוץ, כדי שיהיה תוכן על הרקע עד סוף הגלילה. לחיצה פותחת את אותה קטגוריה בתפריט */
  function cat(name, src, cls) {
    var tabs = document.getElementById("tabs"), b = document.createElement("button"), m = document.createElement("img"), n = document.createElement("span"), i = [].findIndex.call(tabs.children, function (t) { return t.querySelector(".cat-name").textContent.trim() === name; }); if (i < 0) return null;
    b.type = "button"; b.className = cls; m.src = src || tabs.children[i].querySelector("img").src; m.alt = ""; m.decoding = "async"; n.textContent = name; b.appendChild(m); b.appendChild(n);
    b.addEventListener("click", function () { tabs.children[i].click(); document.getElementById("menu").scrollIntoView({ behavior: "instant" }); var f = tabs.children[i]; if (f) f.focus({ preventScroll: true }); }); return b;
  }
  /* הקטגוריות חוזרות גם בישיבה בחוץ. לחיצה פותחת את אותה קטגוריה בתפריט */
  function spread() {
    var tabs = document.getElementById("tabs"), strip = document.querySelector(".marquee"), sec = document.querySelector("#visit"); if (!tabs || !tabs.children.length) return;
    function group(cls) { var w = el("div", cls); w.setAttribute("role", "group"); w.setAttribute("aria-label", "קטגוריות התפריט"); return w; }
    var top = document.getElementById("top"), open = el("div", "tour-open"); top.parentNode.insertBefore(open, top); open.appendChild(top); if (strip) open.appendChild(strip);
    /* הפתיחה נעוצה עד שהפס השחור יוצא מהמסך, ואז עולה עם הדף */
    var past = null; function pinned() { var on = window.scrollY >= open.offsetTop + open.offsetHeight - top.offsetHeight; if (on !== past) { past = on; open.classList.toggle("past", on); } } window.addEventListener("scroll", pinned, { passive: true }); window.addEventListener("resize", pinned); pinned();
    if (sec) { var w = group("wrap tour-shelf"); [].forEach.call(tabs.children, function (t) { var b = cat(t.querySelector(".cat-name").textContent.trim(), "", "tour-cat"); if (b) w.appendChild(b); }); sec.appendChild(w); }
    /* כל פריט זז קצת אחרת עם הגלילה: [בורר, למעלה ולמטה, לצדדים, סיבוב] */
    [[".vcard", .1, .05, 1.6], [".tour-cat", .09, .04, 1.6], ["#about .big, #watch .big, #visit .big", .05, .06, 0], ["#about .lead-l, .visit-links", .03, -.05, 0]].forEach(function (d) {
      [].forEach.call(document.querySelectorAll(d[0]), function (n, i) { var side = i % 2 ? -1 : 1, box = el("div", "tour-drift"); if (/tour-|vcard/.test(n.className)) box = n; else { n.parentNode.insertBefore(box, n); box.appendChild(n); } drifts.push({ n: box, y: d[1] * (i % 2 ? 1 : .45), x: d[2] * side, r: d[3] * side, c: 0, on: 1 }); });
    });
  }
  function place() { var y = window.scrollY; drifts.forEach(function (d) { var t = 0, n = d.n; for (var e = n; e; e = e.offsetParent) t += e.offsetTop; d.c = t + n.offsetHeight / 2; d.on = 1; }); drift(y); }
  function drift(y) {
    for (var i = 0; i < drifts.length; i++) {
      var d = drifts[i], p = still ? 0 : (d.c - y - H / 2) / H; if (Math.abs(p) > 1.1) { if (d.on) { d.on = 0; d.n.style.willChange = ""; } continue; }
      if (!d.on && !still) d.n.style.willChange = "transform"; d.on = 1; d.n.style.transform = still ? "" : "translate3d(" + (p * d.x * Math.min(W, 1100)).toFixed(1) + "px," + (p * d.y * H).toFixed(1) + "px,0) rotate(" + (p * d.r).toFixed(2) + "deg)";
    }
  }
  function measure() {
    var r = stage.getBoundingClientRect(), t = r.width / r.height < .95, y = window.scrollY;
    W = r.width; H = r.height; if (t !== tall) { tall = t; seen = {}; if (gl3) gl3.reset(); }
    if (dustC.width !== Math.round(W) || dustC.height !== Math.round(H)) { dustC.width = W; dustC.height = H; }
    place();
    function spots(list) { return list.map(function (s) { if (typeof s[0] === "number") return [s[0] * H, s[1]]; var n = document.querySelector(s[0]), b = n.getBoundingClientRect(), o = 0; if (/vcard/.test(s[0])) { for (; n; n = n.offsetParent) o += n.offsetTop; return [o - H * .35, s[1]]; } return [s[0] === "#top" ? 0 : (s[2] ? b.bottom - H * .7 : b.top - H * .25) + y, s[1]]; }); }
    marks = spots(STOPS); reel = spots(tall ? FILM : FILM_WIDE);
    var end = document.documentElement.scrollHeight - H; marks.forEach(function (m, i) { if (i) m[0] = Math.max(m[0], marks[i - 1][0] + 1); }); var z = marks[marks.length - 1]; if (z[0] > end) z[0] = Math.max(end, marks[marks.length - 2][0] + 1);
    endY = Math.max(1, end); reel.forEach(function (m, i) { m[0] = Math.min(m[0], endY - (reel.length - 1 - i)); if (i) m[0] = Math.max(m[0], reel[i - 1][0] + 1); });
    var fb = document.querySelector(".foot"); if (fb) { fb = fb.getBoundingClientRect(); strip = [fb.top + y, fb.bottom + y]; }
    /* הפייד: מתחיל קצת מעל "חיפוש מוצר" ונגמר קצת אחרי "מהמטבח אל הצלחת" */
    var m0 = main.getBoundingClientRect().top, f0 = document.querySelector(".tools-row").getBoundingClientRect().top - m0 - 70, f1 = document.getElementById("watch-h").getBoundingClientRect().bottom - m0 + 150;
    fade.style.top = f0 + "px"; fade.style.height = Math.max(0, f1 - f0) + "px";
    covers = ["#menu", "#about", "#watch", "#visit"].map(function (s) { var b = document.querySelector(s).getBoundingClientRect(); return [b.top + y, b.bottom + y, s === "#visit" ? .42 : 1]; });   // בישיבה בחוץ יש מעט טקסט, והרקע בהיר יותר
  }
  function where(y) { for (var i = 1; i < marks.length; i++) if (y < marks[i][0]) return toPos(lerp(toCum(marks[i - 1][1]), toCum(marks[i][1]), clamp((y - marks[i - 1][0]) / (marks[i][0] - marks[i - 1][0])))); return N - 1; }

  function second(y) { for (var i = 1; i < reel.length; i++) if (y < reel[i][0]) return when(lerp(moved(reel[i - 1][1]), moved(reel[i][1]), clamp((y - reel[i - 1][0]) / (reel[i][0] - reel[i - 1][0])))); return reel[reel.length - 1][1]; }
  /* שם הסצנה: מופיע לרגע כשנכנסים אליה, ולא חוסם לחיצות */
  var tag = el("div", "tour-scene", document.body), scene = -1, tagT = 0; tag.setAttribute("aria-hidden", "true");
  function name(t) {
    var k = 0; SCENES.forEach(function (s, i) { if (t >= s[0]) k = i; }); if (k === scene) return; var first = scene < 0; scene = k; clearTimeout(tagT);
    if (first || !SCENES[k][1] || drifts.length) { tag.classList.remove("on"); return; }
    tag.textContent = SCENES[k][1]; tag.classList.add("on"); tagT = setTimeout(function () { tag.classList.remove("on"); }, 1800);
  }

  /* גלגלת העכבר: העמוד עצמו גולש ברכות, והמצלמה נגזרת מאותו מקום בדיוק באותו פריים. לכן האייקונים והרקע זזים ונעצרים יחד.
     מגע, מקלדת ופס הגלילה נשארים של הדפדפן, והמצלמה עוקבת אחריהם. */
  var drive = { on: false, x: 0, v: 0, to: 0, id: 0, t: 0, put: 0 };
  function halt() { if (drive.id) cancelAnimationFrame(drive.id); drive.id = 0; drive.on = false; drive.v = 0; wake(); }
  function glideTo(now) {
    drive.id = 0; if (still) return halt(); var y = window.scrollY; if (Math.abs(y - drive.put) > 3) return halt();   // מישהו אחר גלל: מוותרים
    var dt = Math.min(.08, drive.t ? (now - drive.t) / 1000 : .016), n = Math.ceil(dt / .008), h = dt / n, e = SET.ease; drive.t = now;
    /* אותו גבול מהירות בכל האתר, לפני היציאה מהדלת ואחריה. הסרטון אף פעם לא מעכב את העמוד */
    var far = Math.abs(drive.to - drive.x), cap = SET.page * (1 + far / 900);
    while (n--) { drive.v += (e * e * (drive.to - drive.x) - 2 * e * drive.v) * h; drive.v += (clamp(drive.v, -cap, cap) - drive.v) * Math.min(1, h * 14); drive.x += drive.v * h; }
    var end = Math.abs(drive.to - drive.x) < .3 && Math.abs(drive.v) < 6; if (end) drive.x = drive.to;
    window.scrollTo({ top: drive.x, behavior: "instant" }); drive.put = window.scrollY; shade(drive.x);
    if (film && !film.dead) { var sec = second(drive.x); if (film.now) film.now(sec); else film.seek(sec); if (film.on && !film.named) name(sec); }
    if (end) { drive.on = false; drive.v = 0; wake(); } else drive.id = requestAnimationFrame(glideTo);
  }
  function wheel(e) {
    if (still || !film || film.dead || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    var host = document.getElementById("cart-host"); if (host && host.children.length) return;
    for (var n = e.target; n && n !== document.body && n.nodeType === 1; n = n.parentNode) if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY) && n.clientHeight && getComputedStyle(n).overflowX === "visible") return;
    e.preventDefault(); var y = window.scrollY, d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? H : 1);
    if (!drive.on) { drive.on = true; drive.x = drive.to = drive.put = y; drive.v = 0; drive.t = 0; }
    if ((drive.to - drive.x) * d < 0) drive.to = drive.x; drive.to = clamp(drive.to + d, 0, endY); drive.to = clamp(drive.to, drive.x - H * 2.5, drive.x + H * 2.5);
    if (!drive.id) drive.id = requestAnimationFrame(glideTo);
  }

  function shade(y) {
    drift(y);
    tag.classList.toggle("off", (y + H > strip[0] && y < strip[1]) || y < H * 1.7);   // שם הסצנה לא מכסה את הקישורים בפס התחתון
    /* כהות לפי כמה מהמסך מכוסה בתוכן */
    var c = 0; covers.forEach(function (r) { c += Math.max(0, Math.min(r[1], y + H) - Math.max(r[0], y)) * (r[2] || 1); });
    c = +lerp(SET.veil[0], SET.veil[1], ease(clamp(c / H * 1.5))).toFixed(3); veil.style.opacity = c; if (film && film.veil) film.veil(c);
  }
  /* מציירים רק כשגוללים או כשתמונה הגיעה. שום דבר ברקע לא זז לבד */
  function wake() { if (!raf) { raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0; var raw = last ? (now - last) / 1000 : 0, dt = Math.min(.1, raw || .016), y = window.scrollY; if (drive.on) return; shade(y);
    goal = still ? SET.still : where(y);
    var d = goal - pos, busy = !still && pos >= 0 && Math.abs(d) > .0012; pos = busy ? pos + d * (1 - Math.exp(-dt * SET.glide)) : goal;
    /* כל עוד יש סרטון (או שהוא בדרך) התמונות לא רצות. עד הפריים הראשון רואים את אותה דלת כתמונה */
    if (film && !film.dead) { var sec = second(y); film.seek(sec); if (film.on && !film.named) name(sec); last = 0; return; }
    if (view === gl3 && gl3 && raw && raw < .5) { slow = clamp(slow + (raw > .045 ? 1 : -1), 0, 90); if (slow === 90) { slow = 0; if (quality > .6) quality -= .25; else gl3.off(); } }
    var a = Math.min(N - 1, Math.floor(pos)), f = pos - a, b = null, mix = 0, ahead = goal >= pos ? 1 : -1;
    if (a + 1 < N && !still) { var t = SHOTS[a].next; mix = ease(clamp((f - t[0]) / t[1])); if (mix >= 1) { a++; mix = 0; } else if (mix > 0) b = a + 1; }
    if (gl3 && !gl3.dead && !still) {
      [a, a + ahead, a - ahead].forEach(function (i) { if (i >= 0 && i < N) gl3.prep(i); }); gl3.keep(a);
      if (gl3.ready(a)) {
        view = gl3; var late = 1; if (b !== null) { if (gl3.ready(b)) late = arrive(b); else late = 0; }
        gl3.draw(a, late ? b : null, mix * late); if (late && late < 1) busy = true;
      } else if (b !== null && gl3.ready(b)) gl3.draw(b, null, 0);
    }
    /* שתי התמונות הבאות בכיוון הגלילה כבר בדרך */
    if (!still) [a + ahead, a + 2 * ahead].forEach(function (i) { if (i >= 0 && i < N) photo(i).catch(function () {}); });
    if (view === css) css.draw(a, b, mix);
    if (!still) { dust(); glow.style.transform = "translate3d(" + (-8 + pos * 7.5).toFixed(2) + "vmax," + (-4 + pos * 2.8).toFixed(2) + "vmax,0)"; }
    if (busy) { last = now; wake(); } else last = 0;
  }

  /* ---- JOURNEY_VIDEO: סרטון הליכה אמיתי, הזמן בו נקבע לפי הגלילה ----
     התמונות נשארות עד שהסרטון באמת מוכן, וחוזרות אם הוא לא נטען או נתקע. */
  /* נגן רציף: הסרטון ארוז כפריימים, מגיע בזרימה מההתחלה, ומפוענח בזיכרון סביב מקום הגלילה.
     אין קפיצות זמן בתוך וידאו, ולכן התנועה חלקה גם אחורה. urls: קלה ואז חדה. */
  function makeReel(urls, flowUrl, onfail) {
    var self = { on: false }, cv = el("canvas", "tour-video"), cx = null, draw, flow = null, tiers = [], cache = {}, cur = 0, begun = false, goal = 0, dir = 1, drawn = -1, drawnTier = -1, busy = {}, lanes = [0], id = 0, prev = 0, bad = 0, fps = 30, G = 8, guard = 0, movedAt = 0, settle = 0, light = SET.veil[0], drawnLight = -1;
    stage.insertBefore(cv, glow);
    function fail() { if (self.dead) return; self.dead = true; self.on = false; stage.classList.remove("lit"); clearTimeout(guard); cv.remove(); for (var g in cache) free(g); tiers.forEach(function (t) { t.stop = true; (t.dec || []).forEach(function (d) { try { d.close(); } catch (e) {} }); }); onfail(); }
    function free(g) { cache[g].f.forEach(function (b) { if (!b) return; if (b.close) b.close(); }); delete cache[g]; }
    function load(k) {
      var t = tiers[k] = { n: 0 }, buf = null, got = 0, head = [], hl = 0;
      function feed(u) {
        if (!buf) {
          head.push(u); hl += u.length; if (hl < 4) return; var a = new Uint8Array(hl), o = 0; head.forEach(function (x) { a.set(x, o); o += x.length; }); head = [a];
          var L = new DataView(a.buffer).getUint32(0, true); if (hl < 4 + L) return;
          t.h = JSON.parse(new TextDecoder().decode(a.subarray(4, 4 + L))); t.off = [0]; t.h.sizes.forEach(function (z, i) { t.off.push(t.off[i] + z); }); fps = t.h.fps; G = t.h.gop;
          buf = t.buf = new Uint8Array(t.off[t.h.sizes.length]); u = a.subarray(4 + L);
        }
        buf.set(u, got); got += u.length; var N = t.h.sizes.length; while (t.n < N && t.off[t.n + 1] <= got) t.n++; if (!k && t.n === N) loadFlow();
        if (!self.on && !guard && t.n >= G) guard = setTimeout(function () { if (!self.on) fail(); }, 8000);
        kick();
      }
      fetch(urls[k], { priority: k ? "low" : "high" }).then(function (r) {
        if (!r.ok) throw 0; if (!r.body) return r.arrayBuffer().then(function (b) { feed(new Uint8Array(b)); });
        var rd = r.body.getReader(); return (function next() { return rd.read().then(function (x) { if (t.stop) { rd.cancel(); return; } if (x.done) return; feed(x.value); return !phone && k && k === urls.length - 1 ? quiet().then(next) : next(); }); })();
      }).then(function () { var c = navigator.connection; if (phone && !k && urls[2]) { if (!self.dead) loadFlow().then(function () { load(2); }); return; } if (phone) return; if (!self.dead && urls[k + 1] && !tiers[k + 1] && !(c && c.saveData)) (phone || k + 1 < urls.length - 1 ? loadFlow() : quiet()).then(function () { load(k + 1); }); }).catch(function () { if (!k && !self.on) fail(); });
    }
    /* הגרסה החדה יורדת רק כשלא גוללים, כדי שלא תתחרה בתנועה */
    function quiet() { return resting() ? Promise.resolve() : new Promise(function (y) { setTimeout(y, 200); }).then(quiet); }
    function top() { return tiers.length ? tiers[0].n - 1 : -1; }
    /* איכות קבועה: אותה גרסה בתנועה ובעצירה. cap = הגרסה הכי חדה שהמכשיר מציג חלק. אם היא כבדה מדי יורדים פעם אחת ונשארים שם */
    var cap = urls.length - 1, jam = 0, seen = 0;
    function best(g) { for (var k = Math.min(cap, tiers.length - 1); k >= 0; k--) { var t = tiers[k]; if (t && t.h && (k < 2 || t.c > 2 || resting()) && t.n >= Math.min((g + 1) * G, t.h.sizes.length)) return k; } return -1; }   // הגרסה החדה נבדקת קודם בעצירה
    function load60(ms) { if (cap < 2 || drawnTier !== cap || ms > 250) return; jam += (ms - jam) * .06; if (++seen > 45 && jam > (phone ? 42 : 27)) lower(); }
    function lower() { cap = 1; if (!tiers[1]) load(1); kick(); }
    /* בתנועה מוצגים פריימים קלים על קנבס קטן (60 תמונות בשנייה גם במחשב חלש), וברגע שעוצרים החדים מחליפים אותם */
    function resting() { return performance.now() - movedAt > 140; }
    function moving() { movedAt = performance.now(); if (!settle) settle = setTimeout(function again() { if (self.dead) return; if (resting()) { settle = 0; kick(); } else settle = setTimeout(again, 150); }, 150); }
    /* מחשב חלש בגלילה מהירה: הגרסה הקלה, כדי שהדלת לא תיתקע. בטלפון האיכות תמיד קבועה */
    function pick(g) { var k = best(g); return !phone && k > 0 && rate > 60 && (tiers[k].ms || 0) > 55 && tiers[0].n >= Math.min((g + 1) * G, tiers[0].h.sizes.length) ? 0 : k; }
    /* lanes = כמה מפענחים במקביל. אחד היה המהיר ביותר בבדיקות */
    function decoder(t, n) {
      if (!t.dec) { t.dec = []; t.out = []; } if (t.dec[n] && t.dec[n].state === "configured") return t.dec[n];
      var d = t.dec[n] = new VideoDecoder({ output: function (f) { t.out[n](f); }, error: function () {} }); d.configure({ codec: t.h.codec, codedWidth: t.h.w, codedHeight: t.h.h, optimizeForLatency: true }); return d;
    }
    /* ההעברה לכרטיס המסך היא החלק היקר, ולכן רק הפריים שמצויר עכשיו מועבר (ב-use), ולא כל מה שפוענח */
    function keep(f) {
      function copy() { var c = document.createElement("canvas"); c.width = f.displayWidth; c.height = f.displayHeight; c.getContext("2d").drawImage(f, 0, 0); f.close(); return c; }   // ספארי ישן
      try { return createImageBitmap(f).then(function (b) { f.close(); return b; }, copy); } catch (e) { return Promise.resolve(copy()); } }
    function decode(g, k) {
      var t = tiers[k], t0 = performance.now(), a = g * G, b = Math.min(a + G, t.h.sizes.length), P = [], n = lanes.indexOf(0); lanes[n] = 1; busy[g] = 1;
      var sink = function (f) { var i = Math.round(f.timestamp * fps / 1e6) - a; P[i] = keep(f); };
      Promise.resolve().then(function () {
        var d = decoder(t, n); t.out[n] = sink; for (var i = a; i < b; i++) d.decode(new EncodedVideoChunk({ type: i === a ? "key" : "delta", timestamp: Math.round(i * 1e6 / fps), data: t.buf.subarray(t.off[i], t.off[i + 1]) }));
        return d.flush();
      }).then(function () { return Promise.all(P); }).then(function (f) { if (f.length < b - a) throw 0; bad = 0; t.c = (t.c || 0) + 1; var took = performance.now() - t0; t.ms = t.ms ? t.ms * .6 + took * .4 : took; if (k > 1 && k === cap && t.c > 2 && t.ms > 140) lower(); if (self.dead) return; if (cache[g]) free(g); cache[g] = { f: f, k: k }; })
        .catch(function () { try { t.dec[n].close(); } catch (e) {} if (t.dec) t.dec[n] = null; if (++bad > 3) fail(); }).then(function () { lanes[n] = 0; delete busy[g]; kick(); });
    }
    /* קודם הקטע שרואים, אחר כך הבאים בכיוון הגלילה. כשעומדים, הגרסה החדה מחליפה את הקלה */
    function pump() {
      if (lanes.indexOf(0) < 0 || self.dead || !begun) return; var g = Math.floor(ix(cur) / G), M = Math.ceil(tiers[0].h.sizes.length / G), L = (phone ? [g, g + dir, g + 2 * dir, g + 3 * dir, g - dir] : [g, g + dir, g + 2 * dir, g + 3 * dir, g + 4 * dir, g + 5 * dir, g - dir]).map(function (v) { return v >= M ? v - M : v; }), i, k, rest = resting();
      for (var c in cache) if (L.indexOf(+c) < 0) free(c);
      for (i = 0; i < L.length; i++) if (L[i] >= 0 && !cache[L[i]] && !busy[L[i]] && (k = pick(L[i])) >= 0) { decode(L[i], k); return pump(); }
      if (lanes.indexOf(1) < 0 && (phone || rest)) for (i = 0; i < L.length; i++) if (L[i] >= 0 && cache[L[i]] && (k = best(L[i])) > cache[L[i]].k) { decode(L[i], k); break; }
    }
    function ix(x) { var i = Math.round(x); return i < 0 && tiers[0].h ? Math.max(0, i + tiers[0].h.sizes.length - 1) : i; }
    function at(i) { var c = cache[Math.floor(i / G)]; return c && c.f[i % G]; }
    /* מצייר נקודה בין שני פריימים: מזיז כל אחד מהם לאורך התנועה שבין שניהם, ולכן גם תזוזה של חצי פיקסל נראית */
    function painter() {
      var gl = cv.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" }); if (!gl) return null;
      function sh(t, x) { var o = gl.createShader(t); gl.shaderSource(o, x); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw 0; return o; }
      var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 q;void main(){q=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}"));
      /* האור החם וההכהיה הם חלק מהציור, ולא שכבות נפרדות מעל המסך: השכבות האלה האטו מחשבים חלשים */
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, "precision highp float;varying vec2 q;uniform sampler2D A,B,F;uniform float t,k,v,s;uniform vec2 e;uniform vec4 g;void main(){vec2 f=vec2(0.);if(k>0.){vec4 c=texture2D(F,q);f=(vec2(c.r,c.a)*255.-128.)/127.*k;}vec3 c=t<=0.?texture2D(A,q).rgb:mix(texture2D(A,q-f*t).rgb,texture2D(B,q+f*(1.-t)).rgb,t);if(s>0.){vec2 a=q-f*t;vec3 n=texture2D(A,a+vec2(e.x,0.)).rgb+texture2D(A,a-vec2(e.x,0.)).rgb+texture2D(A,a+vec2(0.,e.y)).rgb+texture2D(A,a-vec2(0.,e.y)).rgb;c=clamp(c+(texture2D(A,a).rgb*4.-n)*s,0.,1.);}float d=length((q-g.xy)*g.zw);if(d<1.){float a=d<.45?mix(.3,.1,d/.45):.1*(1.-(d-.45)/.55);c=mix(c,vec3(1.,.77,.47),a);}gl_FragColor=vec4(mix(c,vec3(.086,.051,.024),v),1.);}"));
      gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw 0; gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      var u = {}; ["A", "B", "F", "t", "k", "v", "g", "s", "e"].forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); }); gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1); gl.uniform1i(u.F, 2); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      function tex() { var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (v) { gl.texParameteri(gl.TEXTURE_2D, v[0], v[1]); }); return x; }
      var pool = [{ x: tex() }, { x: tex() }, { x: tex() }, { x: tex() }], ft = tex(), fi = -1, n = 0;
      function use(b, unit) {
        var s = pool.filter(function (v) { return v.b === b; })[0]; gl.activeTexture(gl.TEXTURE0 + unit);
        if (s) gl.bindTexture(gl.TEXTURE_2D, s.x); else {
          s = pool.slice().sort(function (v, w) { return (v.n || 0) - (w.n || 0); })[0]; gl.bindTexture(gl.TEXTURE_2D, s.x);
          if (s.w === b.width && s.h === b.height) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, b); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); s.b = b; s.w = b.width; s.h = b.height;
        } s.n = ++n;
      }
      cv.addEventListener("webglcontextlost", function () { if (!self.dead) fail(); });
      var api = function (a, b, i, t) {
        var bw = a.width, bh = Math.round(bw * a.height / a.width); if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
        var z = Math.max(W / bw, H / bh), dw = bw * z, dh = bh * z, vm = Math.max(W, H); gl.uniform4f(u.g, (.1 * vm - W / 2) / dw + .5, (-.1 * vm - H / 2) / dh + .5, dw / (.6 * vm), dh / (.6 * vm)); gl.uniform1f(u.v, light); gl.uniform1f(u.s, .22); gl.uniform2f(u.e, 1 / bw, 1 / bh); gl.viewport(0, 0, cv.width, cv.height);
        use(a, 0); if (b) use(b, 1); var k = 0;
        if (b && flow) { k = flow.s[i]; if (fi !== i) { fi = i; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, ft); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, flow.w, flow.h, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, flow.at(i)); } }
        gl.uniform1f(u.t, b ? t : 0); gl.uniform1f(u.k, k); gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      return api;
    }
    /* מפת התנועה בין כל שני פריימים: קובץ אחד קטן, יורד אחרי תחילת הסרטון. עד שהוא מגיע מוצג הפריים הקרוב */
    function readFlow(url) {
      return fetch(url).then(function (r) { if (!r.ok) throw 0; return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); }).then(function (B) {
        var d = new DataView(B), n = d.getUint32(0, true), w = d.getUint32(4, true), h = d.getUint32(8, true), q = new Uint8Array(B, 12 + 4 * n), out = new Uint8Array(w * h * 2); if (flow && flow.n > n) return;
        flow = { w: w, h: h, n: n, s: new Float32Array(B.slice(12, 12 + 4 * n)), at: function (i) { for (var c = 0; c < 2; c++) for (var y = 0; y < h; y++) { var o = ((i * 2 + c) * h + y) * w, v = 0; for (var x = 0; x < w; x++) { v = (v + q[o + x]) & 255; out[(y * w + x) * 2 + c] = v; } } return out; } }; drawn = -1; kick();
      });
    }
    /* קודם מפה קטנה של פתיחת הדלת, יחד עם הסרטון הקל. המפה המלאה אחריו, ורק אז הגרסאות החדות */
    var mapped = null;
    function loadFlow() { return mapped || (mapped = flowUrl && window.DecompressionStream ? readFlow(flowUrl).catch(function () {}) : Promise.resolve()); }
    if (flowUrl && window.DecompressionStream) readFlow(flowUrl.replace("-flow.gz", "-flow-door.gz")).catch(function () {});
    function both(v) { var x = v < 0 ? v + tiers[0].h.sizes.length - 1 : v, i = Math.floor(x + 1e-4); return at(i) && (x - i < .02 || at(Math.min(i + 1, tiers[0].h.sizes.length - 1))); }
    function paint() {
      var x = cur < 0 ? cur + tiers[0].h.sizes.length - 1 : cur, i = Math.floor(x + 1e-4), t = x - i, a, b = null; if (t < .02) t = 0;
      if (t && draw && flow && i < flow.n && rate < 130) b = at(i + 1); if (!b && t) { i = Math.round(x); t = 0; }
      a = at(i); if (!a) return false;
      if (draw === undefined) { try { draw = painter(); } catch (e) { fail(); return false; } if (!draw) cx = cv.getContext("2d"); }
      var k = cache[Math.floor(i / G)].k; if (drawn !== i + t) moving(); else if (k === drawnTier && (!draw || light === drawnLight)) return true;
      if (draw) draw(a, b, i, t); else { if (cv.width !== a.width || cv.height !== a.height) { cv.width = a.width; cv.height = a.height; } cx.drawImage(a, 0, 0); }
      drawn = i + t; drawnTier = k; drawnLight = light;
      if (!self.on) { self.on = true; clearTimeout(guard); cv.classList.add("on"); stage.classList.add("film"); if (draw) stage.classList.add("lit"); wake(); } return true;
    }
    /* המצלמה: מאיצה בעדינות עד מהירות נעימה ומאטה לקראת היעד, ולכן קליקים של הגלגלת מתחברים לתנועה אחת. בגלילה ארוכה היא מהירה יותר */
    var PERIOD = moved(1e9), place = 0, speed = 0, rate = 0, seenAt = 0, wait = 0, holds = 0;
    function tick(now) {
      id = 0; if (self.dead) return; if (prev) load60(now - prev); var dt = prev ? Math.min(.08, (now - prev) / 1000) : .016, end = Math.min(goal, top()); prev = now;
      if (end < 0) { prev = 0; return; } var to = moved(end / fps); if (!begun) { begun = true; cur = end; place = to; }
      /* צמוד לגלילה: מרכך רק את הרעד של האצבע, בלי הגבלת מהירות, כדי שהרקע לא יפגר אחרי העמוד */
      var d = to - place, far = Math.abs(d), was = [place, cur], rest = far < .04; place = rest ? to : place + d * (1 - Math.exp(-dt * SET.follow)); speed = 0; if (far >= .2) dir = d >= 0 ? 1 : -1;
      cur = rest ? end : place < 0 ? when(place + PERIOD) * fps - (tiers[0].h.sizes.length - 1) : when(place) * fps;
      /* הפריים עוד לא מוכן: מחכים לו רגע במקום לדלג */
      if (!at(Math.round(cur))) { var c1 = Math.round(cur), c0 = Math.round(was[1]), st = c0 < c1 ? 1 : -1; while (c1 !== c0 && !at(c1)) c1 -= st; if (at(c1)) { cur = c1; place = moved(cur / fps); holds++; } rest = false; }
      rate = Math.abs(cur - was[1]) / Math.max(dt, .008); var ok = paint(); pump(); if (self.on) name(ix(cur) / fps); if (!rest || !ok) kick(); else prev = 0;
    }
    function kick() { if (!id && !self.dead) id = requestAnimationFrame(tick); }
    self.seek = function (t) { goal = Math.max(0, t * fps); kick(); };
    /* נעול לגלילה: מצייר מיד את הפריים של המקום הזה */
    self.now = function (t) {
      goal = Math.max(0, t * fps); if (self.dead || top() < 0 || !begun) { kick(); return; } var x = Math.min(goal, top()), d = moved(x / fps) - place; if (Math.abs(d) > .01) dir = d > 0 ? 1 : -1;
      if (Math.abs(d) > 40) { kick(); return; }   // המצלמה עוד בדרך למקום הזה (למשל אחרי קפיצה בעמוד): ממשיכים לעקוב ברכות
      var want = Math.round(x), from = Math.round(cur), step = from < want ? 1 : -1; if (!at(want)) { while (want !== from && !at(want)) want -= step; x = want; d = moved(x / fps) - place; if (!settle) moving(); if (!id) id = requestAnimationFrame(tick); }   // הפריים עוד לא מוכן: מציגים את הקרוב ביותר בדרך אליו
      var n0 = performance.now(); load60(n0 - seenAt); var dt = clamp((n0 - seenAt) / 1000, .008, .1); seenAt = n0; rate += (Math.abs(x - cur) / dt - rate) * .4; speed = d / dt; place += d; cur = x; prev = 0; paint(); pump(); if (self.on) name(ix(cur) / fps);
    };
    self.veil = function (v) { light = v; };
    self.late = function () { return begun && (Math.abs(moved(Math.min(goal, top()) / fps) - place) > 2 || (cur < tiers[0].n - 1 && !both(cur))); };
    self.stop = function () { onfail = function () {}; fail(); };
    self.named = true;
    self.info = function () { return { cur: cur, goal: goal, drawn: drawn, tier: drawnTier, cap: cap, holds: holds, flow: !!flow, loaded: tiers.map(function (t) { return t.n; }), ms: tiers.map(function (t) { return Math.round(t.ms || 0); }) }; };
    window.__reel = self; load(0); return self;
  }

  /* גיבוי לדפדפן בלי פענוח פריימים: תגית וידאו רגילה */
  function makeFilm(src, lite, onfail) {
    /* קודם גרסה קלה שמתחילה לזרום מיד, ואחריה הגרסה החדה מחליפה אותה באותה שנייה בדיוק */
    var self = { on: false }, want = second(window.scrollY), clips = [], cur = null;
    function clip(url, first) {
      var v = document.createElement("video"), c = { v: v, dead: false, blob: null, shown: false }; clips.push(c);
      v.className = "tour-video"; v.muted = true; v.playsInline = true; v.preload = "auto"; v.tabIndex = -1; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.disableRemotePlayback = true;
      c.end = function () { if (c.dead) return; c.dead = true; clearTimeout(c.timer); v.removeAttribute("src"); v.load(); v.remove(); if (c.blob) URL.revokeObjectURL(c.blob); };
      c.step = function () { if (c.dead || !v.duration || v.seeking) return; var t = Math.min(want, Math.max(0, v.duration - .05)), d = t - v.currentTime; if (Math.abs(d) > .02) v.currentTime = Math.abs(d) < .04 || !c.shown ? t : v.currentTime + d * .45; else if (!c.shown && v.readyState >= 2) show(); };
      function show() {
        if (c.shown || c.dead) return; c.shown = true; clearTimeout(c.timer); var old = cur; cur = c; self.on = true; v.classList.add("on"); stage.classList.add("film");
        if (old) setTimeout(old.end, 900); else if (gl3 && !gl3.dead) setTimeout(function () { if (self.on) gl3.reset(); }, 800);
        if (first && src !== url) sharp(); wake();
      }
      function fail() { if (c.dead) return; c.end(); if (first && src !== url && !self.on) { clip(src, true); return; } if (cur === c) { cur = null; self.on = false; } if (!self.on && !self.dead) { self.dead = true; onfail(); } }
      c.timer = setTimeout(fail, first ? 25000 : 180000);
      v.addEventListener("seeked", c.step); v.addEventListener("canplay", c.step);
      v.addEventListener("loadeddata", function () { if (isFinite(v.duration) && v.duration > 0) { v.currentTime = Math.max(.001, Math.min(want, v.duration - .05)); prime(); } else fail(); });
      v.addEventListener("error", fail);
      /* אייפון מציג פריימים רק אחרי play אחד. סרטון מושתק מותר גם בלי נגיעה, ואם לא, מחכים לנגיעה */
      function prime() { if (c.dead) return; var p = v.play(); if (p && p.then) p.then(function () { v.pause(); c.step(); }, function () {}); }
      window.addEventListener("touchend", prime, { once: true, passive: true });
      stage.insertBefore(v, glow);
      if (first) v.src = url;
      else fetch(url, { priority: "low" }).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { if (c.dead) return; c.blob = URL.createObjectURL(b); v.src = c.blob; }).catch(fail);
    }
    /* הגרסה החדה יורדת רק אחרי שהקלה ירדה כולה, כדי שלא יתחרו על הרשת */
    function sharp() { var n = 0, w = setInterval(function () { var v = cur && cur.v, b = v && v.buffered; if (++n > 20 || (b && b.length && b.end(b.length - 1) >= v.duration - .5 && b.start(0) < .5 && b.length === 1)) { clearInterval(w); clip(src, false); } }, 500); }
    self.seek = function (t) { want = t; clips.forEach(function (c) { if (c === cur || !c.shown) c.step(); }); };
    self.stop = function () { onfail = function () {}; self.dead = true; self.on = false; cur = null; clips.slice().forEach(function (c) { c.end(); }); };
    clip(lite || src, true);
    return self;
  }

  /* ---- התפריט הצף: מופיע כשהכותרת יוצאת מהמסך, ולא מכסה את חלון הסל ---- */
  function bar() {
    var dock = document.querySelector(".dock"), h1 = document.querySelector(".hero h1"), cart = document.getElementById("dock-cart"), away = false;
    if (!dock || !h1 || !("IntersectionObserver" in window)) return;
    function set() { dock.classList.toggle("tour-wait", !away && !cart.classList.contains("has")); }
    new IntersectionObserver(function (e) { away = !e[0].isIntersecting; set(); }, { threshold: 0 }).observe(h1);
    new MutationObserver(set).observe(cart, { attributes: true, attributeFilter: ["class"] });
    /* כשהסל פתוח: המקלדת וקורא המסך נשארים בתוכו, והפוקוס חוזר לכפתור הסל בסגירה */
    var was = false, main = document.getElementById("main"), foot = document.querySelector(".foot");
    function sync() { var host = document.getElementById("cart-host"), open = !!(host && host.children.length); if (open === was) return; was = open; [main, dock, foot].forEach(function (n) { if (n) n.inert = open; }); dock.classList.toggle("tour-under", open); if (!open) cart.focus({ preventScroll: true }); }
    new MutationObserver(sync).observe(document.body, { childList: true }); var tries = setInterval(function () { var host = document.getElementById("cart-host"); if (host) { clearInterval(tries); new MutationObserver(sync).observe(host, { childList: true }); } }, 200);
  }

  /* באתר המקורי תמונות מוצר נשארות לפעמים שחורות אחרי טעינה עצלה בתוך הגלגל. מציירים אותן מיד */
  var rings = document.getElementById("rings");
  function wakeImgs() { [].forEach.call(rings.querySelectorAll(".ring-img"), function (i) { if (i.loading !== "eager") { i.decoding = "sync"; i.loading = "eager"; } }); }
  if (rings) { wakeImgs(); if ("MutationObserver" in window) new MutationObserver(wakeImgs).observe(rings, { childList: true }); }

  /* התמונות: רק אם אין סרטון או שהוא נכשל */
  function photos() {
    stage.classList.remove("film", "wait"); stage.style.backgroundImage = "";
    if (!still && window.WebGLRenderingContext) try { gl3 = makeGL(); if (gl3) { var off = gl3.off; gl3.off = function () { gl3.dead = true; off(); }; cv.addEventListener("webglcontextlost", function () { gl3.dead = true; wake(); }); } } catch (e) { gl3 = null; }
    wake();
  }
  function startFilm() {
    var m = tall && CFG.JOURNEY_FRAMES_PHONE, F = m ? CFG.JOURNEY_FRAMES_PHONE : CFG.JOURNEY_FRAMES, src = m ? CFG.JOURNEY_VIDEO_PHONE : CFG.JOURNEY_VIDEO, lite = m ? CFG.JOURNEY_VIDEO_PHONE_LITE : CFG.JOURNEY_VIDEO_LITE;
    function plain() { film = makeFilm(src, lite, photos); wake(); }
    if (F && F.first) { stage.classList.add("wait"); stage.style.backgroundImage = "url(" + F.first + ")"; }
    if (F && window.VideoDecoder && window.EncodedVideoChunk && window.createImageBitmap) film = makeReel(F.packs, F.flow, plain); else plain();
  }
  function motion(off) {
    if (off === still) return; still = off; clearTimeout(tagT); tag.classList.remove("on");
    if (!off) { if (CFG.JOURNEY_VIDEO) startFilm(); else photos(); wake(); return; }
    if (film) { film.stop(); film = null; } if (gl3 && !gl3.dead) gl3.off(); gl3 = null; view = css; pos = -1; photos();
  }
  function start() {
    if (CFG.JOURNEY_VIDEO) spread();
    measure();
    function again() { measure(); wake(); }
    /* התפריט משנה גובה כשמחליפים קטגוריה או מחפשים */
    if ("ResizeObserver" in window) new ResizeObserver(again).observe(document.body);
    window.addEventListener("resize", again); window.addEventListener("load", again); window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("wheel", wheel, { passive: false }); ["pointerdown", "keydown", "touchstart", "click"].forEach(function (t) { window.addEventListener(t, function () { if (drive.on) halt(); }, { passive: true, capture: true }); });
    /* כפתור הנגישות: עצירת התנועה ברקע והחזרתה, בלי לטעון מחדש את העמוד */
    window.addEventListener("a11y:motion", function () { motion(calm.matches || root.classList.contains("a11y-still")); });
    if (calm.addEventListener) calm.addEventListener("change", function () { location.reload(); });
    if (CFG.JOURNEY_VIDEO && !still) startFilm(); else photos();
    bar(); wake();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
