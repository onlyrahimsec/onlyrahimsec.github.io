/* The two project demos. Demos.html(id) returns the markup, Demos.start(root) wires it up and returns a stop function. */
(function () {
  "use strict";
  function say(list) { return '<div class="say" aria-hidden="true">' + list.map(function (t) { return "<p>" + t + "</p>"; }).join("") + "</div>"; }
  function foot(t) { return '<div class="dfoot"><figcaption>' + t + '</figcaption><button type="button" class="replay">Replay</button></div>'; }
  function resp(cls, who, id, time) {
    return '<div class="resp ' + cls + '"><h4><span class="who">' + who + '</span>' + (cls === "bob" ? '<span class="both">Bob\'s answer over Alice\'s: identical</span>' : "") + "</h4><dl>" +
      [["owner", "alice"], ["secret", "alice-private-secret"], ["book_title", "alicebook"]].map(function (r) { return '<div class="same"><dt>' + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; }).join("") +
      '<div class="noise"><dt>request_id</dt><dd data-r="id">' + id + '</dd></div><div class="noise"><dt>served_at</dt><dd data-r="t">' + time + "</dd></div></dl></div>";
  }
  // [engine, text, column place at first, row in the ranked list, matched?]
  var ALERTS = [
    ["s", "timestamp", 0, 2], ["s", "suicidal", 1, 0, 1], ["s", "low-level-calls", 2, 3], ["s", "reentrancy-eth", 3, 1, 1],
    ["m", "SWC-107 <em>external call</em>", 0, 1, 1], ["m", "SWC-116 <em>block time</em>", 1, 2], ["m", "SWC-106 <em>selfdestruct</em>", 2, 0, 1]
  ];
  var HTML = {
    noisediff: function () {
      return '<figure class="demo nod" data-phase="0"><div class="screen" role="img" aria-label="NoiseDiff repeats Alice\'s request, hides the fields that change by themselves, then lays Bob\'s response over Alice\'s. Owner, secret and book title match, so Bob can read Alice\'s private book.">' +
        say(["Ask for Alice's book three times. Two fields keep changing.", "Changes on its own? That is noise. Cover it.", "Now send the same request as Bob.", "Lay Bob's answer over Alice's.", "Nothing differs. Bob is reading Alice's private data."]) +
        '<div class="field"><div class="req"><b>GET /books/v1/alicebook</b><span class="n"></span></div>' + resp("alice", "Alice <span>owns the book</span>", "8f2c41d0", "10:41:07") + resp("bob", "Bob <span>should be refused</span>", "c07d5e91", "10:41:12") +
        '<div class="verdict"><b>Likely broken access control (BOLA)</b></div></div></div>' + foot("A simplified example of how NoiseDiff works.") + "</figure>";
    },
    soltriage: function () {
      return '<figure class="demo tri" data-phase="0"><div class="screen" role="img" aria-label="Slither and Mythril read the same contract and raise seven alerts. The two bugs both engines found lock together and move to the top of one report.">' +
        say(["Two engines read the same contract.", "Seven alerts. Match the ones about the same bug.", "Both engines agree on two. Those go first."]) +
        '<div class="field"><pre class="code"><i>contract VulnerableBank {</i>\n  function close() external {\n    selfdestruct(payable(msg.sender));\n  }<span class="beam s"></span><span class="beam m"></span></pre>' +
        '<div class="names"><b class="s">Slither</b><b class="m">Mythril</b></div>' +
        ALERTS.map(function (a) { return '<div class="al ' + a[0] + (a[4] ? "" : " solo") + '"><span>' + a[1] + "</span></div>"; }).join("") +
        '<div class="win"><span>Anyone can call selfdestruct</span><small>Both engines</small></div><div class="win two"><span>Reentrancy in withdraw()</span><small>Both engines</small></div>' +
        "</div></div>" + foot("A simplified example. On the SmartBugs Curated set, findings both engines agreed on pointed at a known bug 69% of the time, against 8% for one engine alone.") + "</figure>";
    }
  };
  var STEPS = { nd: [[1, 0], [2, 2300], [3, 4100], [4, 5900], [5, 7000]], st: [[1, 0], [2, 2500], [3, 3900]] };

  function start(root) {
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, stops = [];
    root.querySelectorAll(".demo").forEach(function (el) {
      var nd = el.classList.contains("nod"), field = el.querySelector(".field"), says = el.querySelectorAll(".say p"), timers = [], played = false;
      function later(f, ms) { timers.push(setTimeout(f, ms)); }
      function clear() { timers.forEach(clearTimeout); timers = []; }
      function place(ph) {
        var W = field.clientWidth, small = W < 560, pad = parseFloat(getComputedStyle(field).paddingLeft);
        if (nd) {   // where the two answers meet
          var a = el.querySelector(".alice"), b = el.querySelector(".bob"), mx = (a.offsetLeft + b.offsetLeft) / 2, my = (a.offsetTop + b.offsetTop) / 2;
          [["--ax", mx - a.offsetLeft], ["--bx", mx - b.offsetLeft], ["--ay", my - a.offsetTop], ["--by", my - b.offsetTop]].forEach(function (p) { el.style.setProperty(p[0], p[1] + "px"); });
          return;
        }
        var gap = ph >= 2 ? 0 : small ? 10 : 56, w = (W - pad * 2 - gap) / 2, half = (W - pad * 2) / 2;
        el.querySelectorAll(".al").forEach(function (c, i) {
          var A = ALERTS[i], ranked = ph >= 2, right = A[0] === "m";
          c.style.setProperty("--w", (small ? half - 5 : half - 28) + "px");
          var cw = small ? half - 5 : half - 28;
          c.style.setProperty("--x", (right ? (ranked && A[4] ? pad + half : W - pad - cw) : ranked && A[4] ? pad + half - cw : pad) + "px");
          c.style.setProperty("--y", 184 + 50 * (ranked ? A[3] : A[2]) + "px");
          c.style.setProperty("--in", 420 + A[2] * 110 + (right ? 60 : 0) + "ms");
          c.style.setProperty("--d", ranked ? (A[4] ? A[3] * 70 : 0) + "ms" : "0ms");
        });
      }
      function phase(p) { place(p); el.dataset.phase = p; says.forEach(function (s, i) { s.classList.toggle("on", i === p - 1); }); }
      function roll() {   // the owner's request, sent three times
        var id = el.querySelector(".alice [data-r=id]"), t = el.querySelector(".alice [data-r=t]"), n = el.querySelector(".n"), rows = el.querySelectorAll(".alice .noise");
        [["8f2c41d0", "10:41:07"], ["51be07a4", "10:41:08"], ["e93d6c12", "10:41:09"]].forEach(function (v, i) {
          later(function () { id.textContent = v[0]; t.textContent = v[1]; n.textContent = "sent " + (i + 1) + " of 3"; if (i) rows.forEach(function (r) { r.classList.add("roll"); }); }, 500 + i * 560);
        });
        later(function () { rows.forEach(function (r) { r.classList.remove("roll"); }); n.textContent = "as Alice"; }, 2300);
        later(function () { n.textContent = "as Bob"; }, 4100);
      }
      function play() {
        clear(); played = true;
        if (reduce) { phase(STEPS[nd ? "nd" : "st"].length); return; }
        phase(0); el.getBoundingClientRect();
        later(function () { if (nd) roll(); STEPS[nd ? "nd" : "st"].forEach(function (s) { later(function () { phase(s[0]); }, s[1]); }); }, 60);
      }
      phase(0);
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting && !played) play(); }, { threshold: 0.55 });
      io.observe(el.querySelector(".screen"));
      var ro = new ResizeObserver(function () { place(+el.dataset.phase); }); ro.observe(field);
      var btn = el.querySelector(".replay"); btn.addEventListener("click", play);
      if (reduce) btn.hidden = true;
      stops.push(function () { clear(); io.disconnect(); ro.disconnect(); });
    });
    return function () { stops.forEach(function (f) { f(); }); };
  }
  window.Demos = { html: function (id) { return HTML[id] ? HTML[id]() : ""; }, start: start };
})();
