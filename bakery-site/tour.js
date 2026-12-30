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
    glide: 7,      // רכות הגלילה: קטן יותר = המצלמה ממשיכה לגלוש יותר זמן
    dust: 26,
    veil: [0.2, 0.66],  // כהות הרקע: כשרואים רק את הסיור, וכשיש מעליו טקסט
    fade: 0.6,     // פייד מאחורי המוצרים: 0 = בלי, 1 = הרקע נעלם שם לגמרי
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
  var FILM = [["#top", 0], ["#menu", 6.5], ["#menu", 15.7, 1], ["#about", 19.7], ["#watch", 25.3], ["#visit", 31.7], ["end", 35.6]];
  /* שם הסצנה שמופיע לרגע בתחתית: [מאיזו שנייה, שם] */
  var SCENES = [[0, ""], [3, "ברוכים הבאים"], [7.2, "המאפים החמים"], [10.4, "מדפי הלחם"], [13.4, "הקופה והקינוחים"], [17.3, "יוצאים החוצה"], [23.8, "הישיבה בחוץ"], [33.3, "חוזרים לכניסה"]];
  var DIR = "tour/", CROP = 932 / 1664, AR = 1664 / 936, N = SHOTS.length;

  var calm = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false }, still = calm.matches;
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
  function measure() {
    var r = stage.getBoundingClientRect(), t = r.width / r.height < .95, y = window.scrollY;
    W = r.width; H = r.height; if (t !== tall) { tall = t; seen = {}; if (gl3) gl3.reset(); }
    if (dustC.width !== Math.round(W) || dustC.height !== Math.round(H)) { dustC.width = W; dustC.height = H; }
    function spots(list) { return list.map(function (s) { if (s[0] === "end") return [document.documentElement.scrollHeight - H, s[1]]; if (typeof s[0] === "number") return [s[0] * H, s[1]]; var b = document.querySelector(s[0]).getBoundingClientRect(); return [s[0] === "#top" ? 0 : (s[2] ? b.bottom - H * .7 : b.top - H * .25) + y, s[1]]; }); }
    marks = spots(STOPS); reel = spots(FILM);
    var end = document.documentElement.scrollHeight - H; marks.forEach(function (m, i) { if (i) m[0] = Math.max(m[0], marks[i - 1][0] + 1); }); var z = marks[marks.length - 1]; if (z[0] > end) z[0] = Math.max(end, marks[marks.length - 2][0] + 1);
    endY = Math.max(1, end); reel.forEach(function (m, i) { m[0] = Math.min(m[0], endY - (reel.length - 1 - i)); if (i) m[0] = Math.max(m[0], reel[i - 1][0] + 1); });
    /* הפייד: מתחיל קצת מעל "חיפוש מוצר" ונגמר קצת אחרי "מהמטבח אל הצלחת" */
    var m0 = main.getBoundingClientRect().top, f0 = document.querySelector(".tools-row").getBoundingClientRect().top - m0 - 70, f1 = document.getElementById("watch-h").getBoundingClientRect().bottom - m0 + 150;
    fade.style.top = f0 + "px"; fade.style.height = Math.max(0, f1 - f0) + "px";
    covers = ["#menu", "#about", "#watch", "#visit"].map(function (s) { var b = document.querySelector(s).getBoundingClientRect(); return [b.top + y, b.bottom + y]; });
  }
  function where(y) { for (var i = 1; i < marks.length; i++) if (y < marks[i][0]) return toPos(lerp(toCum(marks[i - 1][1]), toCum(marks[i][1]), clamp((y - marks[i - 1][0]) / (marks[i][0] - marks[i - 1][0])))); return N - 1; }

  function second(y) { for (var i = 1; i < reel.length; i++) if (y < reel[i][0]) return lerp(reel[i - 1][1], reel[i][1], clamp((y - reel[i - 1][0]) / (reel[i][0] - reel[i - 1][0]))); return reel[reel.length - 1][1]; }
  /* שם הסצנה: מופיע לרגע כשנכנסים אליה, ולא חוסם לחיצות */
  var tag = el("div", "tour-scene", document.body), scene = -1, tagT = 0; tag.setAttribute("aria-hidden", "true");
  function name(t) {
    var k = 0; SCENES.forEach(function (s, i) { if (t >= s[0]) k = i; }); if (k === scene) return; var first = scene < 0; scene = k; clearTimeout(tagT);
    if (first || !SCENES[k][1]) { tag.classList.remove("on"); return; }
    tag.textContent = SCENES[k][1]; tag.classList.add("on"); tagT = setTimeout(function () { tag.classList.remove("on"); }, 1800);
  }

  function shade(y) {
    /* כהות לפי כמה מהמסך מכוסה בתוכן */
    var c = 0; covers.forEach(function (r) { c += Math.max(0, Math.min(r[1], y + H) - Math.max(r[0], y)); });
    veil.style.opacity = lerp(SET.veil[0], SET.veil[1], ease(clamp(c / H * 1.5))).toFixed(3);
  }
  /* מציירים רק כשגוללים או כשתמונה הגיעה. שום דבר ברקע לא זז לבד */
  function wake() { if (!raf) { raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0; var raw = last ? (now - last) / 1000 : 0, dt = Math.min(.1, raw || .016), y = window.scrollY; shade(y);
    goal = still ? SET.still : where(y);
    var d = goal - pos, busy = !still && pos >= 0 && Math.abs(d) > .0012; pos = busy ? pos + d * (1 - Math.exp(-dt * SET.glide)) : goal;
    if (film && film.on) { var sec = second(y); film.seek(sec); name(sec); last = 0; return; }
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
  function makeFilm(src) {
    var v = document.createElement("video"), self = { on: false }, want = 0, blob = null; v.className = "tour-video"; v.muted = true; v.playsInline = true; v.preload = "auto"; v.tabIndex = -1; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.disableRemotePlayback = true;
    function drop() { if (self.dead) return; self.dead = true; self.on = false; clearTimeout(timer); v.classList.remove("on"); v.removeAttribute("src"); v.load(); v.remove(); if (blob) URL.revokeObjectURL(blob); stage.classList.remove("film"); wake(); }
    var timer = setTimeout(function () { if (!self.on) drop(); }, 20000);
    function step() { if (self.dead || !v.duration || v.seeking) return; var t = Math.min(want, Math.max(0, v.duration - .05)); if (Math.abs(v.currentTime - t) > .02) { var d = t - v.currentTime; v.currentTime = Math.abs(d) < .04 ? t : v.currentTime + d * .45; } }
    self.seek = function (p) { want = p; step(); };
    v.addEventListener("seeked", function () { if (!self.on && !self.dead && v.readyState >= 2) show(); step(); });
    v.addEventListener("loadeddata", function () { want = second(window.scrollY); if (isFinite(v.duration) && v.duration > 0) v.currentTime = Math.max(.001, Math.min(want, v.duration - .05)); else drop(); });
    v.addEventListener("error", function () { if (blob && !self.dead) { URL.revokeObjectURL(blob); blob = null; v.src = src; } else drop(); });
    function show() { self.on = true; clearTimeout(timer); v.classList.add("on"); stage.classList.add("film"); if (gl3 && !gl3.dead) setTimeout(function () { if (self.on) gl3.reset(); }, 800); wake(); }
    /* אייפון מציג פריימים רק אחרי play אחד בתוך נגיעה */
    window.addEventListener("touchend", function () { if (self.dead) return; var p = v.play(); if (p && p.then) p.then(function () { v.pause(); step(); }, function () {}); }, { once: true, passive: true });
    stage.insertBefore(v, glow);
    /* הורדה מלאה נותנת קפיצות זמן חלקות גם בשרת בלי תמיכה בטווחים */
    fetch(src).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { if (self.dead) return; blob = URL.createObjectURL(b); v.src = blob; }, function () { if (!self.dead) v.src = src; });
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

  function start() {
    measure();
    if (!still && window.WebGLRenderingContext) try { gl3 = makeGL(); if (gl3) { var off = gl3.off; gl3.off = function () { gl3.dead = true; off(); }; cv.addEventListener("webglcontextlost", function () { gl3.dead = true; wake(); }); } } catch (e) { gl3 = null; }
    function again() { measure(); wake(); }
    /* התפריט משנה גובה כשמחליפים קטגוריה או מחפשים */
    if ("ResizeObserver" in window) new ResizeObserver(again).observe(document.body);
    window.addEventListener("resize", again); window.addEventListener("load", again); window.addEventListener("scroll", wake, { passive: true });
    if (calm.addEventListener) calm.addEventListener("change", function () { location.reload(); });
    if (CFG.JOURNEY_VIDEO && !still) film = makeFilm(tall && CFG.JOURNEY_VIDEO_PHONE || CFG.JOURNEY_VIDEO);
    bar(); wake();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
