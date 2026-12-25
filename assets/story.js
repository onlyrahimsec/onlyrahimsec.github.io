/* The home page story. One set of blocks, three pictures: the RahimSec lock, the two strands of
   my experience, and the lock again at the end.
   No library: a small WebGL2 renderer for the blocks, CSS for everything else.
   app.js calls Story.start() after it has drawn the home page, and Story.stop() before it leaves it. */
(function () {
  "use strict";
  // The logo as blocks. k = shackle, s = body (both lime), r = the white R.
  var MARK = [
    "...........kkkk...........",
    "........kkkkkkkkkk........",
    "......kkkkkkkkkkkkkk......",
    ".....kkkkkkkkkkkkkkkk.....",
    "....kkkkkkk....kkkkkkk....",
    "....kkkkk........kkkkk....",
    "...kkkkk..........kkkkk...",
    "...kkkk............kkkk...",
    "...kkkk............kkkk...",
    "..kkkkk............kkkkk..",
    "..kkkk..............kkkk..",
    "..kkkk..............kkkk..",
    "..kkkk..............kkkk..",
    "..kkkk..............kkkk..",
    "...kkk..............kkk...",
    ".rrrrrrrrrrrr.............",
    "rrrrrrrrrrrrrrr.......ssss",
    "rrrrrrrrrrrrrrrr......ssss",
    "..rrrrrrrrrrrrrr......ssss",
    "rrrrr........rrrr.....ssss",
    "..............rrr.s...ssss",
    "rrrrr........rrrr.ssssssss",
    "......rrrrrrrrrr.sssssssss",
    "......rrrrrrrrr..sssssssss",
    "ssss..rrrrrrrr.....sssssss",
    "ssss......rrrr......ssssss",
    "ssss......rrrrr......sssss",
    "ssss.......rrrr.......ssss",
    "ssss........rrrr......ssss",
    "sssss.......rrrrr....sssss",
    ".sssss..............sssss.",
    ".ssssssss.sssssssssssssss.",
    "..sssssss.ssssssssssssss..",
    "...ssssss.sssssssssssss...",
    "....sssss.ssssssssssss...."
  ];
  var COLS = MARK[0].length, ROWS = MARK.length;
  var LIME = [0.686, 1, 0], WHITE = [0.94, 0.95, 0.92], GREY = [0.25, 0.27, 0.23];

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t); return t * t * (3 - 2 * t); }
  function out(t) { t = 1 - clamp(t); return 1 - t * t * t; }
  function inOut(t) { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function span(v, a, b) { return clamp((v - a) / (b - a)); }
  // the same "random" blocks on every visit
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  /* ---------- blocks ---------- */
  function build() {
    var r = rng(77), list = [], x, y, z, i;
    for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) {
      var c = MARK[y][x]; if (c === ".") continue;
      for (z = 0; z < 2; z++) list.push({ lx: x - (COLS - 1) / 2, ly: (ROWS - 1) / 2 - y, lz: z - 0.5, part: c });
    }
    // a shuffled queue: the strands take as many blocks as they need, the rest drift as dust
    var queue = list.map(function (_, k) { return k; });
    for (i = queue.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = queue[i]; queue[i] = queue[j]; queue[j] = t; }
    queue.forEach(function (at, k) { list[at].q = k; });
    list.forEach(function (b) {
      b.sx = r() * 2 - 1; b.sy = r() * 2 - 1; b.sz = r(); b.w = r(); b.ax = r() * 6.28; b.ay = r() * 6.28; b.sp = 0.3 + r() * 0.7; b.sc = 0.45 + r() * 0.75;
      // the lock fills from the bottom up, loosely
      b.d = clamp((b.ly + ROWS / 2) / ROWS * 0.6 + r() * 0.4);
    });
    return list;
  }

  /* ---------- renderer: one unit cube, drawn many times ---------- */
  var VS = "#version 300 es\nin vec3 p;in vec3 n;in vec2 u;in vec4 a;in vec4 q;in vec4 c;uniform vec3 v;out vec4 k;out vec2 w;out float s;" +
    "vec3 rot(vec4 q,vec3 x){return x+2.*cross(q.xyz,cross(q.xyz,x)+q.w*x);}" +
    "void main(){vec3 m=rot(q,p*a.w)+a.xyz;vec3 N=rot(q,n);float z=v.z-m.z;gl_Position=vec4(m.x*2.*v.z/v.x,m.y*2.*v.z/v.y,(z-v.z)*.9+z*.02,z);" +
    "s=.3+.92*max(dot(N,normalize(vec3(-.3,.5,.85))),0.)+.14*max(N.y,0.);k=c;w=u;}";
  var FS = "#version 300 es\nprecision mediump float;in vec4 k;in vec2 w;in float s;out vec4 o;" +
    "void main(){vec2 e=min(w,1.-w);float b=smoothstep(.0,.07,min(e.x,e.y));o=vec4(k.rgb*s*mix(.45,1.,b)*k.a,k.a);if(k.a<.01)discard;}";
  function Renderer(canvas, count) {
    var gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power" });
    if (!gl) return null;
    var pr = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(pr, s); });
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    var v = [];
    [[0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0]].forEach(function (n) {
      var a = Math.abs(n[1]) ? [1, 0, 0] : [0, 1, 0], b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]];
      [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(function (t) {
        for (var i = 0; i < 3; i++) v.push(n[i] / 2 + (t[0] - 0.5) * b[i] + (t[1] - 0.5) * a[i]);
        v.push(n[0], n[1], n[2], t[0], t[1]);
      });
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    function attr(name, size, stride, off, div) { var l = gl.getAttribLocation(pr, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride, off); gl.vertexAttribDivisor(l, div); }
    attr("p", 3, 32, 0, 0); attr("n", 3, 32, 12, 0); attr("u", 2, 32, 24, 0);
    var data = new Float32Array(count * 12), buf = gl.createBuffer(), view = gl.getUniformLocation(pr, "v");
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    attr("a", 4, 48, 0, 1); attr("q", 4, 48, 16, 1); attr("c", 4, 48, 32, 1);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    return {
      data: data,
      size: function (w, h, dpr) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height); },
      draw: function (w, h, dist, n) {
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        if (!n) return;
        gl.uniform3f(view, w, h, dist); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 12); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, n);
      },
      free: function () { var x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); }
    };
  }

  /* ---------- small 3D maths (yaw, then pitch) ---------- */
  function turn(p, yaw, pitch) {
    var c = Math.cos(yaw), s = Math.sin(yaw), x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c;
    c = Math.cos(pitch); s = Math.sin(pitch);
    return [x, p[1] * c - z * s, p[1] * s + z * c];
  }
  function quat(yaw, pitch) { var a = Math.sin(pitch / 2), b = Math.cos(pitch / 2), c = Math.sin(yaw / 2), d = Math.cos(yaw / 2); return [a * d, b * c, a * c, b * d]; }
  function nlerp(a, b, t) {
    var s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, o = [0, 0, 0, 0], l = 0, i;
    for (i = 0; i < 4; i++) { o[i] = a[i] * (1 - t) + b[i] * s * t; l += o[i] * o[i]; }
    l = Math.sqrt(l) || 1; for (i = 0; i < 4; i++) o[i] /= l; return o;
  }

  var live = null;
  function stop() { if (live) { live.stop(); live = null; } }

  function start(opts) {
    stop();
    var home = document.getElementById("story"); if (!home) return;
    var $ = function (s) { return home.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(home.querySelectorAll(s)); };
    if (opts.reduce) home.classList.add("calm");
    var canvas = $(".blocks"), blocks = build(), gfx = null;
    try { gfx = Renderer(canvas, blocks.length); } catch (e) { gfx = null; }
    if (!gfx) home.classList.add("noblocks");

    var hero = $(".hero"), heroSlot = $(".hero .lock-slot"), dna = $(".dna"), axis = $(".axis"), events = $$(".ev"), contact = $(".contact"), endSlot = $(".contact .lock-slot"),
      orb = $(".orb"), stacks = $$(".stack"), flow = $(".flow"), cards = $$(".cf"), cap = $(".flow-cap"), rails = $(".rails"), rows = $$(".rail");
    var W = 0, H = 0, TOP = 72, CH = 0, dist = 0, small = false, raf = 0, t0 = performance.now(), last = t0, sy = window.scrollY, px = 0, py = 0, tx = 0, ty = 0;
    var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    function measure() {
      var w = document.documentElement.clientWidth, h = canvas.clientHeight || innerHeight;
      if (w === W && h === CH) return;
      W = w; CH = h; H = innerHeight; TOP = document.querySelector(".top").offsetHeight; small = W < 760; dist = Math.max(900, CH * 1.9);
      if (gfx) gfx.size(W, CH, Math.min(window.devicePixelRatio || 1, 1.75));
    }
    function onMove(e) { tx = e.clientX / W * 2 - 1; ty = e.clientY / CH * 2 - 1; }

    function setText(el, t) { if (el.textContent !== t) el.textContent = t; }

    function frame(now) {
      raf = 0;
      var dt = Math.min(0.1, (now - last) / 1000); last = now;
      var time = (now - t0) / 1000;
      measure();
      // the page scrolls natively; the picture follows it with a little weight
      var y = window.scrollY, ease = 1 - Math.exp(-dt * 11);
      sy = opts.reduce || Math.abs(y - sy) > CH * 3 ? y : sy + (y - sy) * ease;
      var lag = y - sy;
      px += (tx - px) * (1 - Math.exp(-dt * 5)); py += (ty - py) * (1 - Math.exp(-dt * 5));
      var box = function (el) { var r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, b: r.bottom }; };
      // how far a tall section has been scrolled through while its content is pinned
      var through = function (r) { return clamp((TOP - lag - r.y) / Math.max(1, r.h - (H - TOP))); };

      var bh = box(hero), bx = box(dna), bc = box(contact), be = box(endSlot);
      var made = opts.reduce || opts.built ? 1 : clamp((time - 0.1) / 1.9);
      var hp = through(bh), leave = clamp((TOP - lag - bh.y - (bh.h - H + TOP)) / (H * 0.8));
      var open = inOut(span(hp, 0.05, 0.6)) , break_ = Math.max(span(hp, 0.62, 1) * 0.5, leave * 0.5 + (leave > 0 ? 0.5 : 0));
      var end = opts.reduce ? 1 : clamp((H - be.y - lag) / (be.h * 1.1));

      var act = bc.y < H ? "end" : bx.y < H * 1.05 && bx.b > 0 ? "dna" : bh.b > 0 ? "hero" : "none";
      if (act === "end") open = 1 - inOut(span(end, 0.72, 1));      // and it locks again
      if (opts.reduce) { open = 0; break_ = 0; if (act === "dna") act = "none"; }

      /* exploded sheets that flatten into one report */
      if (!opts.reduce) stacks.forEach(function (st) {
        var pin = st.closest(".tall"), r = (pin || st.parentNode).getBoundingClientRect();
        if (r.top > H * 1.2 || r.bottom < -80) return;
        var p = opts.reduce ? 1 : pin && getComputedStyle(pin.firstElementChild).position === "sticky" ? through({ y: r.top, h: r.height }) : clamp((H * 0.95 - r.top - lag) / (H * 0.72));
        var flat = inOut(span(p, 0.3, 0.72)), n = st.children.length;
        st.style.transform = "rotateX(" + (56 * (1 - flat)).toFixed(2) + "deg) rotateZ(" + (-34 * (1 - flat)).toFixed(2) + "deg) scale(" + mix(0.64, 1, flat).toFixed(3) + ")";
        st.nextElementSibling.style.opacity = smooth(span(flat, 0.6, 1)).toFixed(3);
        Array.prototype.forEach.call(st.children, function (sh, i) {
          sh.style.transform = "translateZ(" + ((n - 1) / 2 - i) * -mix(small ? 92 : 150, 0.5, flat) + "px)";
          if (i < n - 1) sh.style.opacity = "1"; if (i > 0) sh.style.opacity = "1";
          // the last sheet is the result; the ones above fade once everything lines up
        });
        for (var i = 1; i < n; i++) st.children[i].style.opacity = (1 - span(p, 0.7, 0.86)).toFixed(3);
        st.classList.toggle("quiet", p > 0.2);
      });

      /* certificates pass one by one; the one in the middle lies flat and can be read */
      if (flow && !opts.reduce) {
        var bf = box(flow);
        if (bf.y < H * 1.3 && bf.b > -60) {
          var fp = through(bf) * (cards.length - 1), fi = Math.floor(fp), at = fi + inOut(span(fp - fi, 0.2, 0.8)), rise = out(clamp((H * 1.05 - bf.y - lag) / (H * 0.95))), cw = cards[0].parentNode.clientWidth, base = Math.min(small ? cw * 0.86 : 660, cw * 0.86);
          cards.forEach(function (c, i) {
            var d = i - at, ad = Math.abs(d), sg = d < 0 ? -1 : 1, x = sg * (Math.min(ad, 1) * base * 0.66 + Math.max(0, ad - 1) * base * 0.2), z = -Math.min(ad, 1) * 260 - Math.max(0, ad - 1) * 110, o = clamp(1 - (ad - (small ? 1.2 : 3)) / 1.2);
            c.style.transform = "translate(-50%,-50%) translate3d(" + x.toFixed(1) + "px," + ((1 - rise) * (160 + ad * 90)).toFixed(1) + "px," + z.toFixed(1) + "px) rotateY(" + (-Math.max(-1, Math.min(1, d)) * 50).toFixed(2) + "deg) rotateX(" + ((1 - rise) * 38).toFixed(2) + "deg)";
            c.style.zIndex = 100 - Math.round(ad * 10); c.style.visibility = o > 0.01 ? "visible" : "hidden"; c.style.opacity = o.toFixed(3);
            c.firstElementChild.style.opacity = mix(1, 0.42, clamp(ad)).toFixed(3); c.classList.toggle("front", ad < 0.5);
          });
          var fr = Math.round(at); setText(cap.firstChild, (fr + 1) + " / " + cards.length); setText(cap.lastChild, "Click to verify with " + cards[fr].getAttribute("data-by")); cap.style.opacity = rise.toFixed(3);
        }
      }

      /* the other certificates: two rows, sliding in opposite directions */
      if (rails && !opts.reduce) {
        var br = box(rails);
        if (br.y < H * 1.2 && br.b > -60) {
          var rp = through(br), come = out(clamp((H - br.y - lag) / (H * 0.9)));
          rows.forEach(function (row, i) {
            var room = Math.max(0, row.scrollWidth - W), x = (i ? 1 - rp : rp) * -room + (i ? -1 : 1) * (1 - come) * W * 0.35;
            row.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
          });
        }
      }

      /* ---------- blocks ---------- */
      var slot = null, size, cx, cy, n = 0, i, a, b, turnYaw = 0, turnPitch = 0;
      if (act === "hero" || act === "end") {
        slot = box(act === "hero" ? heroSlot : endSlot);
        size = Math.min(slot.h / (ROWS + 5), slot.w / (COLS + 1)); cx = slot.x + slot.w / 2 - W / 2; cy = CH / 2 - (slot.y + slot.h / 2) - size * 1.6;
        turnYaw = -0.42 + Math.sin(time * 0.5) * 0.07 + px * 0.3 + (act === "hero" ? hp * 0.55 : (1 - end) * -0.9); turnPitch = 0.1 + Math.sin(time * 0.37) * 0.03 + py * 0.14;
        if (opts.reduce) { turnYaw = -0.4; turnPitch = 0.1; }
      }
      // the strands: one block step per few pixels of the page, so the shape scrolls with the text beside it
      var ax0 = act === "dna" ? box(axis) : null, hs = small ? 12 : 15, rad = small ? 25 : Math.min(118, W * 0.075), LV = Math.ceil((CH + 240) / hs), k0 = 0, head = H * 0.86, spinH = time * 0.35 + sy * 0.0011, marks = [];
      if (ax0) {
        cx = ax0.x + ax0.w / 2 - W / 2; k0 = Math.floor((-ax0.y - 120) / hs);
        events.forEach(function (e) { var q = e.getBoundingClientRect(); marks.push([q.top + 26, e.classList.contains("work") ? 1 : 0]); });
      }
      if (gfx) {
        var D = gfx.data, spread = 0.55, face = quat(turnYaw, turnPitch), pivot = 9.5, lift = open * 4.2, sw = open * 0.62;
        if (act !== "none") for (i = 0; i < blocks.length; i++) {
          b = blocks[i];
          // loose: anywhere on the screen, drifting
          var fx = b.sx * W * 0.56 + Math.sin(time * 0.22 * b.sp + b.ax) * 26, fy = b.sy * CH * 0.62 + Math.cos(time * 0.19 * b.sp + b.ay) * 22, fz = -420 + b.sz * 620, fs = (small ? 7 : 11) * b.sc, fa = 0.5 + b.sz * 0.35;
          var spin = quat(b.ax + time * 0.25 * b.sp, b.ay + time * 0.18 * b.sp), w = 0, X = 0, Y = 0, Z = 0, S = 0, Q = face, C = GREY, P, arc = 0, dust = GREY, u;
          if (act === "hero" || act === "end") {
            a = act === "hero" ? made * (1 - break_) : end; w = inOut(clamp(a * (1 + spread) - b.d * spread));
            var lx = b.lx, ly = b.ly, lz = b.lz;
            if (b.part === "k") {                       // the shackle lifts, then swings round its right leg
              var ox = lx - pivot, co = Math.cos(sw), si = Math.sin(sw); ly += lift; lx = pivot + ox * co + lz * si; lz = -ox * si + lz * co;
            }
            P = turn([lx * size, ly * size, lz * size], turnYaw, turnPitch); X = cx + P[0]; Y = cy + P[1]; Z = P[2]; S = size * 0.93; C = b.part === "r" ? WHITE : LIME; dust = C; arc = Math.sin(w * Math.PI) * 60 * (b.w - 0.5);
            if (act === "hero") { fx += break_ * b.sx * 160; fy += break_ * (240 + b.w * 340); fa *= made < 1 ? smooth(time / 0.5) : 1 - smooth(leave * 1.3); if (small) fa *= 0.55; else if (fx < 60) fa *= 0.5; dust = [mix(C[0], GREY[0], leave), mix(C[1], GREY[1], leave), mix(C[2], GREY[2], leave)]; }   // keep the text readable
            else { fa *= smooth(end * 2) * (small ? 0.5 : fx < 60 ? 0.35 : 1); fy -= (1 - end) * 200; }
          } else {                                    // the strands
            var per = 4, inStrand = b.q < LV * per, rungAt = b.q - LV * per, RG = Math.ceil(LV / 5) + 1, rl = small ? 5 : 8, k, th, g, near = 0;
            fa *= 0.12;
            if (inStrand || rungAt < RG * rl) {
              var slotK = inStrand ? Math.floor(b.q / per) : Math.floor(rungAt / rl), len = inStrand ? LV : RG, kb = inStrand ? k0 : Math.floor(k0 / 5);
              k = kb + (((slotK - kb) % len) + len) % len; if (!inStrand) k *= 5;
              var yd = ax0.y + k * hs;
              th = k * 0.21 + spinH; g = clamp((head - yd) / (H * 0.34) * (1 + 0.5) - b.w * 0.5);
              if (yd > ax0.y - 6 && yd < ax0.b + 6 && yd > -140) {
                w = out(g); var side = inStrand ? (b.q % per < 2 ? 0 : Math.PI) : 0, rr = inStrand ? rad + (b.q % 2 ? hs * 0.8 : 0) : ((rungAt % rl + 0.5) / rl * 2 - 1) * (rad - hs * 0.7);
                X = cx + Math.cos(th + side) * rr; Z = Math.sin(th + side) * rr; Y = CH / 2 - yd; S = hs * (inStrand ? 0.92 : 0.6); Q = quat(-th, 0.0);
                marks.forEach(function (mk) { near = Math.max(near, clamp(1 - Math.abs(mk[0] - yd) / (hs * 2.6)) * (mk[1] ? 1 : 0.999)); if (!inStrand && Math.abs(mk[0] - yd) < hs * 2.6) C = mk[1] ? LIME : WHITE; });
                if (inStrand) C = side ? WHITE : LIME;
                fx = X + b.sx * (small ? 46 : 260); fy = Y - 90 - b.w * 160; fa = 0.0;
                dust = C; var fog = clamp(0.62 + Z / rad * 0.38); C = [C[0] * fog, C[1] * fog, C[2] * fog];
              }
            }
          }
          var al = mix(fa, 1, w), o = n * 12;
          if (al < 0.012) continue;
          var q = w > 0.999 ? Q : w < 0.001 ? spin : nlerp(spin, Q, w), dim = 0.55 + b.sz * 0.35;
          D[o] = mix(fx, X, w); D[o + 1] = mix(fy, Y, w) + arc; D[o + 2] = mix(fz, Z, w); D[o + 3] = mix(fs, S, w);
          D[o + 4] = q[0]; D[o + 5] = q[1]; D[o + 6] = q[2]; D[o + 7] = q[3];
          D[o + 8] = mix(dust[0] * dim, C[0], w); D[o + 9] = mix(dust[1] * dim, C[1], w); D[o + 10] = mix(dust[2] * dim, C[2], w); D[o + 11] = al; n++;
        }
        gfx.draw(W, CH, dist, n);
      }

      /* at the end the button grows out of the closed lock */
      if (act === "end" && !opts.reduce) {
        var grow = out(span(end, 0.72, 1));
        orb.style.transform = "scale(" + Math.max(0.05, grow).toFixed(3) + ")"; orb.style.opacity = grow > 0 ? 1 : 0;
      } else if (opts.reduce) { orb.style.transform = "none"; orb.style.opacity = 1; }
      canvas.style.visibility = act === "none" ? "hidden" : "visible";
      // nothing on screen moves by itself here: sleep until the next scroll
      if (opts.reduce) return;
      var busy = act !== "none" || Math.abs(lag) > 0.5 || stacks.some(function (st) { var r = st.getBoundingClientRect(); return r.top < H && r.bottom > 0 && Math.abs(lag) > 0.1; });
      if (busy) wake();
    }
    function wake() { if (!raf && live) { raf = requestAnimationFrame(frame); } }
    function onScroll() { if (!raf) last = performance.now(); wake(); }
    window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll);
    if (fine && !opts.reduce) window.addEventListener("pointermove", onMove, { passive: true });
    live = { stop: function () {
      cancelAnimationFrame(raf); raf = 0; window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); window.removeEventListener("pointermove", onMove);
      if (gfx) gfx.free();
    } };
    // keyboard: a certificate that gets the focus comes to the front
    cards.forEach(function (c, i) { c.addEventListener("focus", function () {
      if (opts.reduce || !c.matches(":focus-visible")) return;
      var q = flow.getBoundingClientRect(); window.scrollTo({ top: window.scrollY + q.top - TOP + (q.height - (H - TOP)) * i / Math.max(1, cards.length - 1), behavior: "instant" });
    }); c.addEventListener("click", function (e) {      // a card at the side first comes to the middle
      if (opts.reduce || c.classList.contains("front") || e.detail === 0) return; e.preventDefault();
      var q = flow.getBoundingClientRect(); window.scrollTo({ top: window.scrollY + q.top - TOP + (q.height - (H - TOP)) * i / Math.max(1, cards.length - 1), behavior: "smooth" });
    }); });
    $$(".rc").forEach(function (c) { c.addEventListener("focus", function () {
      if (opts.reduce || !c.matches(":focus-visible")) return;
      var row = c.parentNode, room = Math.max(1, row.scrollWidth - W), at = clamp((c.offsetLeft + c.offsetWidth / 2 - W / 2) / room), q = rails.getBoundingClientRect();
      if (rows.indexOf(row)) at = 1 - at;
      window.scrollTo({ top: window.scrollY + q.top - TOP + (q.height - (H - TOP)) * at, behavior: "instant" });
    }); });
    frame(performance.now());
    if (opts.reduce) wake();
  }

  window.Story = { start: start, stop: stop };
})();
