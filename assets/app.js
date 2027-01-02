/* RahimSec portfolio. Plain JavaScript, no build step.
   All content lives in data/*.js. Addresses, with no "#":
     /                         the home page
     /about, /skills, ...      the home page, scrolled to that section
     /project/<id>             a project page
     /labs/all, /lab/<id>      all labs, one lab
     /writeups/all             all write-ups
     /journey/log              the full 90-day log
     /report                   the sanitised sample report
   Each address has a small index.html in its folder (made by tools/build_pages.py) so a direct
   visit works on GitHub Pages; 404.html catches anything new. */
(function () {
  "use strict";

  var CD = window.CD || {};
  var P = CD.profile || {};
  var app = document.getElementById("app");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var SECTIONS = ["about", "experience", "projects", "samples", "writeups", "labs", "skills", "certifications", "learning", "journey", "contact"];
  // Old dashboard links that people may still have: send them somewhere sensible.
  // Old "#..." links still work: the dashboard's pages, and this site's earlier "#/..." addresses.
  var LEGACY = { top: "", overview: "", home: "", log: "/journey/log", report: "/report", roadmap: "/journey", tracker: "", companies: "", contacts: "", docs: "",
    "/labs": "/labs/all", "/writeups": "/writeups/all", "/journey": "/journey/log", "/report": "/report" };
  var NAV_FOR = { project: "projects", labs: "labs", lab: "labs", writeups: "writeups", journey: "journey", report: "samples" };

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtDate(s) {
    if (!s) return "";
    var p = String(s).split("-");
    return p.length === 3 ? +p[2] + " " + MONTHS[+p[1] - 1] + " " + p[0] : s;
  }
  function shortDate(s) { var d = fmtDate(s); return d.slice(0, d.lastIndexOf(" ")); }
  function safeUrl(u) { return /^(https?:\/\/|mailto:|#|\/|assets\/)/i.test(u || "") ? u : ""; }
  function ext(u) { return /^https?:\/\//i.test(u) ? ' target="_blank" rel="noopener noreferrer"' : ""; }
  function a(url, html, cls) {
    var u = safeUrl(url);
    return u ? '<a href="' + esc(u) + '"' + (cls ? ' class="' + cls + '"' : "") + ext(u) + ">" + html + "</a>" : "";
  }
  function dims(im) { return im.w && im.h ? ' width="' + im.w + '" height="' + im.h + '"' : ""; }
  function pill(text, tone) { return '<span class="pill' + (tone ? " " + tone : "") + '">' + esc(text) + "</span>"; }
  function clip(s, n) { s = String(s || ""); if (s.length <= n) return s; var c = s.slice(0, n); return c.slice(0, c.lastIndexOf(" ")) + "…"; }
  function dayNumber() {
    if (!P.startDate) return 0;
    var start = new Date(P.startDate + "T00:00:00"), now = new Date();
    now.setHours(0, 0, 0, 0);
    return Math.max(1, Math.min(90, Math.floor((now - start) / 864e5) + 1));
  }
  function sh(title, sub) {
    return '<div class="sh" data-enter="head"><h2>' + title + "</h2><p>" + sub + "</p></div>";
  }
  function byId(list, id) { for (var i = 0; i < (list || []).length; i++) if (list[i].id === id) return list[i]; return null; }
  var ARROW = '<span class="ar" aria-hidden="true">&rarr;</span>';
  // A word under a redaction bar. The bar lifts when the word gets the class "lift".
  function redact(w) { return '<span class="rw"><span class="rt">' + w + "</span></span>"; }
  var SHIELD = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"/><path class="ck" pathLength="1" d="M9 12l2 2 4-4"/></svg>';

  /* ---------- pieces used on more than one page ---------- */
  function labCard(l) {
    var tone = l.vuln === "BOLA" ? "good" : "";
    return '<a class="card hover lab" href="/lab/' + esc(l.id) + '"><div class="pills">' + pill(l.platform, "accent") + pill(l.vuln, tone) +
      (l.level ? pill(l.level) : "") + "</div><h3>" + esc(l.title) + '</h3><div class="tgt">' + esc(l.target) + "</div><ol>" +
      (l.steps || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" +
      '<div class="row"><span>' + esc(l.status) + " &middot; " + esc(shortDate(l.date)) + "</span><b>Full procedure " + ARROW + "</b></div></a>";
  }
  function thmStrip() {
    var t = CD.thm; if (!t) return "";
    return '<div class="card thm">' + t.stats.map(function (s) { return "<div><b>" + esc(s.n) + "</b><span>" + esc(s.l) + "</span></div>"; }).join("") +
      '<div class="paths"><span>TryHackMe paths completed &middot; as of ' + esc(t.asOf) + "</span>" + t.paths.map(function (p) { return pill(p, "good"); }).join("") + "</div></div>";
  }
  function ctfStrip() {
    var c = CD.ctfs || []; if (!c.length) return "";
    return '<div class="card ctf">' + c.map(function (x) {
      return "<div><b>" + esc(x.n) + " <small>" + esc(x.of) + "</small></b><h3>" + esc(x.name) + "</h3><span>" + esc(x.note) + "</span></div>";
    }).join("") + "</div>";
  }
  function writeupRow(w) {
    var tone = w.platform === "PortSwigger" ? "accent" : "amber";
    return '<a class="wr" data-platform="' + esc(w.platform) + '" href="' + esc(safeUrl(w.url)) + '"' + ext(w.url) + '><span class="d">' + esc(fmtDate(w.date)) + "</span><span>" + pill(w.platform, tone) +
      "</span><h3>" + esc(w.title) + "<small>" + esc(w.sub) + '</small></h3><span class="go">Read on Medium ' + ARROW + "</span></a>";
  }
  function filterBar(list, key, label) {
    var counts = {};
    list.forEach(function (x) { counts[x[key]] = (counts[x[key]] || 0) + 1; });
    return '<div class="filters" role="group" aria-label="' + label + '"><button type="button" data-f="" aria-pressed="true">All (' + list.length + ")</button>" +
      Object.keys(counts).map(function (k) { return '<button type="button" data-f="' + esc(k) + '" aria-pressed="false">' + esc(k) + " (" + counts[k] + ")</button>"; }).join("") + "</div>";
  }
  function wireFilter(root, itemSel, attr, limit) {
    var bar = root.querySelector(".filters"); if (!bar) return;
    var items = root.querySelectorAll(itemSel);
    function apply(f, animate) {
      // FLIP: note where every row is now (even mid-flight), change the list, then let rows travel to their new place
      var before = animate && !reduce ? Array.prototype.map.call(items, function (el) { return el.style.display === "none" ? null : el.getBoundingClientRect(); }) : null;
      var shown = 0;
      items.forEach(function (el) {
        var ok = !f || el.getAttribute(attr) === f;
        if (ok && limit && shown >= limit) ok = false;
        el.style.display = ok ? "" : "none";
        if (ok) shown++;
      });
      if (!before || !root.animate) return;
      items.forEach(function (el, i) {
        el.getAnimations().forEach(function (a) { a.cancel(); });
        if (el.style.display === "none") return;
        var b = before[i], n = el.getBoundingClientRect();
        if (!b) { el.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: EASE_OUT }); return; }
        var dx = b.left - n.left, dy = b.top - n.top;
        if (dx || dy) el.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }], { duration: 260, easing: EASE_OUT });
      });
    }
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      bar.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      apply(b.getAttribute("data-f"), true);
    });
    apply("");
  }
  function crumb(parts) {
    return '<div class="crumb"><a href="/">Home</a>' + parts.map(function (p) { return " / " + (p[1] ? '<a href="' + p[1] + '">' + esc(p[0]) + "</a>" : esc(p[0])); }).join("") + "</div>";
  }
  function pageHead(title, sub, right) {
    return '<div class="page-head"><div><h1>' + title + "</h1>" + (sub ? '<p class="sub">' + sub + "</p>" : "") + "</div>" + (right || "<div></div>") + "</div>";
  }

  /* ---------- home ---------- */
  // Work on one strand, certificates on the other, in the order they happened.
  function strands() {
    function when(t) { var y = (t.match(/\d{4}/) || ["9999"])[0], m = MONTHS.indexOf((t.match(/[A-Z][a-z]{2}/) || ["Jan"])[0]); return +y * 12 + m; }
    var ev = (CD.experience || []).map(function (j) { return { at: when(j.when), work: j }; }), rows = [];
    (CD.certs || []).concat(CD.paths || []).reverse().forEach(function (c) { if (c.date) ev.push({ at: when(c.date) + 0.5, cert: c }); });
    ev.sort(function (a, b) { return a.at - b.at; });
    ev.forEach(function (e) {
      var last = rows[rows.length - 1];
      if (e.cert && last && last.certs) last.certs.push(e.cert); else rows.push(e.cert ? { certs: [e.cert] } : { work: e.work });
    });
    return '<div class="dna"><div class="axis" aria-hidden="true"></div><ol>' + rows.map(function (x) {
      if (x.work) { var j = x.work; return '<li class="ev work" data-enter="ev"><div class="when">' + esc(j.when) + "</div><h3>" + esc(j.role) + '</h3><div class="org">' + esc(j.org) + (j.type ? " <span>&middot; " + esc(j.type) + "</span>" : "") + "</div><ul>" + (j.points || []).map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul></li>"; }
      return '<li class="ev learn" data-enter="ev">' + x.certs.map(function (c) { return "<p><span>" + esc(c.date) + "</span><b>" + esc(c.name) + "</b></p>"; }).join("") + "</li>";
    }).join("") + (CD.next ? '<li class="ev work next" data-enter="ev"><div class="when">Next</div><h3>' + esc(CD.next.role) + '</h3><div class="org">' + esc(CD.next.note) + '</div><a class="btn small primary" href="/contact" data-sec="contact">Contact me</a></li>' : "") + "</ol></div>";
  }
  // The certificates themselves, passing one by one.
  function certCard(x, cls) {
    var w = x.w || 1100, h = x.h || 850, inner = x.img ? '<img src="' + esc(x.img) + '" width="' + w + '" height="' + h + '" alt="' + esc(x.name + ", " + x.issuer + (x.date ? ", " + x.date : "")) + '" loading="lazy" decoding="async">' : '<span class="plate"><b>' + esc(x.name) + "</b>" + esc(x.issuer) + "</span>";
    return '<a class="' + cls + '" style="--r:' + (w / h).toFixed(4) + ";--mw:" + w + 'px" data-by="' + esc(x.issuer) + '" href="' + esc(safeUrl(x.verify) || safeUrl("/" + (x.img || ""))) + '" target="_blank" rel="noopener noreferrer">' + inner + "</a>";
  }
  function flow(head) {
    var c = CD.certs || [];
    return '<div class="flow tall" style="--n:' + c.length + '"><div class="pin"><div class="w">' + head + '</div><div class="ring">' + c.map(function (x) { return certCard(x, "cf"); }).join("") + '</div><p class="flow-cap" aria-hidden="true"><b></b><span></span></p></div></div>';
  }
  // Everything else I learned: two rows that slide past each other as the page scrolls.
  function rails(head) {
    var c = CD.paths || [], half = Math.ceil(c.length / 2);
    return '<div class="rails tall"><div class="pin"><div class="w">' + head + '</div><div class="rows">' + [c.slice(0, half), c.slice(half)].map(function (row) {
      return '<div class="rail">' + row.map(function (x) { return certCard(x, "rc"); }).join("") + "</div>";
    }).join("") + "</div></div></div>";
  }
  // A project: its facts, and the demo that acts out what it does (assets/demos.js). Without a demo, its first picture.
  function layered(p, i) {
    var shot = (p.images || [])[0], demo = window.Demos ? Demos.html(p.id) : "";
    var plinks = (p.links || []).slice(0, i ? 1 : 3).map(function (l, k) { return a(l.url, esc(l.label) + (k === 0 ? " " + ARROW : ""), "btn small" + (k === 0 ? " primary" : "")); }).join("") +
      '<a class="btn small" href="/project/' + esc(p.id) + '">Project page</a>';
    return '<div class="lay' + (i % 2 ? " flip" : "") + '"><div class="w"><div class="info"><div class="pills">' + pill(p.kind + (p.status ? " · " + p.status : ""), "good") + pill("MIT") + "</div><h3>" + esc(p.name) + '</h3><p class="sum">' + esc(p.summary) + "</p>" +
      (p.facts ? '<div class="facts3">' + p.facts.map(function (f) { return "<div><b>" + esc(f.n) + "</b><span>" + esc(f.l) + "</span></div>"; }).join("") + "</div>" : "") + '<div class="btns">' + plinks + "</div></div>" +
      (demo || (shot ? '<figure class="shot"><img src="' + esc(shot.src) + '"' + dims(shot) + ' alt="' + esc(shot.alt || "") + '"><figcaption>' + esc(shot.cap || "") + "</figcaption></figure>" : "")) + "</div></div>";
  }
  function home() {
    var day = dayNumber();
    var links = (P.links || []).map(function (l) { return a(l.url, esc(l.label)); }).join("");
    var labs = CD.labs || [], feat = labs.filter(function (l) { return l.featured; }).slice(0, 3);
    var wu = CD.writeups || [];
    var log = (CD.log || []).slice().sort(function (x, y) { return y.day - x.day; });

    var h = "";
    /* hero */
    h += '<canvas class="blocks" aria-hidden="true"></canvas>';
    h += '<section class="hero tall" id="top"><div class="pin"><div class="w"><div class="hero-copy">' +
      '<p class="open"><i></i>' + esc(P.status || "") + "</p>" +
      "<h1>" + String(P.name || "").split(" ").map(function (w) { return redact(esc(w)); }).join(" ") + "</h1>" +
      '<div class="role"><span class="vh">' + esc(P.role || "") + '</span><span id="role" aria-hidden="true">' + esc(P.role || "") + '</span><i aria-hidden="true"></i></div>' +
      '<p class="lead">' + esc(P.lead || "") + "</p>" +
      '<div class="btns"><a class="btn primary" href="/projects" data-sec="projects">See my work ' + ARROW + '</a><a class="btn" href="/report">Sample pentest report</a><a class="btn" href="/contact" data-sec="contact">Contact me</a></div>' +
      '<div class="hlinks">' + links + '</div></div><div class="lock-slot" aria-hidden="true"></div></div></div></section>';

    /* 01 about */
    h += '<section class="sec" id="about"><div class="w">' + sh("Who I am", "Penetration tester at CodemanBD and freelance on Upwork. I care about findings a developer can actually reproduce and fix.") +
      '<div class="about"><div class="card bio" data-enter="dock">' + (P.about || []).map(function (p) { return "<p>" + p + "</p>"; }).join("") + "</div>" +
      '<div class="card facts" data-enter="dock">' + (P.facts || []).map(function (f) { return '<div class="kv"><span>' + esc(f[0]) + "</span><b>" + esc(f[1]) + "</b></div>"; }).join("") + '<i class="join" aria-hidden="true"></i></div></div></div></section>';

    /* 02 experience */
    h += '<section class="sec helix" id="experience"><div class="w">' + sh("How I got here", "Two strands, oldest first: the work, and what I learned along the way.") + strands() + "</div></section>";

    /* 03 projects */
    h += '<section class="sec" id="projects"><div class="w">' + sh("What I've built", "Tools I built to solve problems I kept hitting in real tests, tested in the open, with their limits written down.");
    h += "</div>";
    (CD.projects || []).forEach(function (p, i) { h += layered(p, i); });
    h += "<div>";
    h += "</div></section>";

    /* 04 work samples */
    h += '<section class="sec" id="samples"><div class="w">' + sh("Read my actual work", "Full documents, not summaries. The client report is sanitised and shared with the client's permission.") +
      '<div class="grid c3" data-enter="pages">' + (CD.samples || []).map(function (s) {
        var href = s.page || s.url;
        return '<a class="card doc" href="' + esc(safeUrl(href)) + '"' + ext(href) + '><div class="thumb"><img src="' + esc(s.thumb) + '" width="620" height="877" alt="" loading="lazy"></div><div class="body">' + pill(s.kind, "good") +
          "<h3>" + esc(s.title) + "</h3><p>" + esc(s.desc) + '</p><div class="row"><span>' + esc(s.meta) + "</span><b>Open " + ARROW + "</b></div></div></a>";
      }).join("") + "</div></div></section>";

    /* 05 write-ups */
    h += '<section class="sec" id="writeups"><div class="w">' + sh("What I've written", "Step-by-step write-ups of labs I solved. Most are broken access control, the same class of bug NoiseDiff tests for.") +
      '<div id="wu-home">' + filterBar(wu, "platform", "Filter write-ups") + '<div class="wl">' + wu.map(writeupRow).join("") + "</div></div>" +
      (wu.length > 5 ? '<p class="more">' + wu.length + ' write-ups in total &middot; <a href="/writeups/all">See all write-ups ' + ARROW + "</a></p>" : "") + "</div></section>";

    /* 06 labs */
    var rest = labs.length - feat.length;
    h += '<section class="sec" id="labs"><div class="w">' + sh("Labs I've solved, and how", "Each lab shows the target, the bug, and the exact steps I took to find and confirm it. Open a lab for the full procedure.") +
      thmStrip() + ctfStrip() + '<div class="grid c3" data-enter>' + feat.map(labCard).join("") + "</div>" +
      (rest > 0 ? '<p class="more">+ ' + rest + ' more labs, including PortSwigger access control labs &middot; <a href="/labs/all">See all labs ' + ARROW + "</a></p>" : "") + "</div></section>";

    /* 07 skills */
    h += '<section class="sec" id="skills"><div class="w">' + sh("Toolkit", "Green is proven by client work or a certificate. Blue is used in labs and projects. Amber is what I'm learning now. Grey is planned.") +
      '<div class="legend" role="group" aria-label="Highlight skills by level">' + [["Proven", "good"], ["Used", "accent"], ["Learning", "amber"], ["Planned", "plan"]].map(function (x) {
        return '<button type="button" class="pill ' + x[1] + '" data-lv="' + x[0] + '" aria-pressed="false">' + x[0] + "</button>";
      }).join("") + "</div>" +
      '<div class="grid c3" id="sk">' + (CD.skills || []).map(function (g) {
        return '<div class="card sk"><h3>' + esc(g.group) + '</h3><div class="chips">' + g.items.map(function (i) {
          var tone = { Proven: "good", Used: "accent", Learning: "amber" }[i.status] || "";
          return '<span class="pill' + (tone ? " " + tone : "") + '" data-lv="' + esc(i.status) + '" title="' + esc(i.status + (i.note ? ": " + i.note : "")) + '">' + esc(i.name) + "</span>";
        }).join("") + "</div></div>";
      }).join("") + "</div></div></section>";

    /* 08 certifications */
    h += '<section class="sec" id="certifications">' + flow(sh("Industry certifications", "From EC-Council and AWS. Each one opens the issuer's own verification page.")) + "</section>";

    /* 09 guided learning */
    h += '<section class="sec" id="learning">' + rails(sh("Guided learning and pathways", "Courses, learning paths and CTFs: the practice behind the work.")) + "</section>";

    /* 09 journey */
    h += '<section class="sec" id="journey"><div class="w">' + sh("Building in public", "A 90-day challenge with " + esc(P.challenge || "") + ". One honest entry a day, mistakes included.") +
      '<div class="jr" data-enter="bar"><div class="card prog"><b>Day ' + day + "<small>/90</small></b>" + '<div class="bar"><i style="width:' + Math.round(day / 90 * 100) + '%"></i></div>' +
      "<p>Started " + esc(fmtDate(P.startDate)) + '. Every day is also posted on LinkedIn.</p><a class="btn" href="/journey/log">Open the full log ' + ARROW + "</a></div>" +
      '<div class="card">' + log.slice(0, 3).map(function (e) {
        return '<div class="ent"><div class="d">Day ' + e.day + "<small>" + esc(shortDate(e.date)) + "</small></div><div><h3>" + esc(e.title) + "</h3><p>" + esc(clip((e.did || [])[0], 190)) + "</p></div></div>";
      }).join("") + "</div></div></div></section>";

    /* contact */
    h += '<section class="contact" id="contact"><div class="w"><div><div data-enter="lift"><h2>Hiring a pentester, or shipping something that needs <em>' + redact("testing?") + "</em></h2>" +
      "<p>Full-time penetration testing and AppSec roles, or a web app, API or SaaS product to test before it ships.</p></div>" +
      '<div class="cl">' + a("mailto:" + P.email, "<span>Email</span><b>" + esc(P.email) + "</b>") +
      (P.links || []).filter(function (l) { return l.label === "LinkedIn" || l.label === "GitHub"; }).map(function (l) {
        return a(l.url, "<span>" + esc(l.label) + "</span><b>" + esc(l.url.replace(/^https?:\/\/(www\.)?/, "")) + "</b>");
      }).join("") +
      (P.resume ? a(P.resume, "<span>Resume</span><b>Download PDF &darr;</b>") : "") + '</div></div><div class="end"><div class="lock-slot" aria-hidden="true"></div><div class="orb-slot"><a class="orb" href="mailto:' + esc(P.email) + '">Email me</a></div></div></div></section>';

    return '<div id="story">' + h + "</div>";
  }
  function homeAfter(first) {
    wireFilter(document.getElementById("wu-home"), ".wr", "data-platform", 5);
    typeRoles();
    levelHighlight();
    if (!first) document.getElementById("top").classList.add("still");
    if (window.Story) Story.start({ reduce: reduce, built: !first });
    if (window.Demos) stopDemos = Demos.start(document.getElementById("story"));
    watchSections();
  }

  /* ---------- pages ---------- */
  function projectPage(id) {
    var p = byId(CD.projects, id);
    if (!p) return notFound();
    var right = '<div class="btns">' + (p.links || []).slice(0, 1).map(function (l) { return a(l.url, esc(l.label) + " " + ARROW, "btn primary"); }).join("") + "</div>";
    var h = '<div class="w page">' + crumb([["Projects", "/projects"], [p.name]]) +
      pageHead(esc(p.name), esc(p.summary), right) + '<div class="detail"><div>';
    if (p.why) h += '<div class="block"><h2>Why I built it</h2><p>' + esc(p.why) + "</p></div>";
    if ((p.what || []).length) h += '<div class="block"><h2>What it does</h2><ul class="bullets">' + p.what.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
    if ((p.images || []).length) h += '<div class="block"><h2>Screenshots</h2><div class="figs' + (p.images.length > 1 ? " two" : "") + '">' + p.images.map(function (im) {
      return '<figure class="shot"><img src="' + esc(im.src) + '"' + dims(im) + ' alt="' + esc(im.alt || "") + '" loading="lazy"><figcaption>' + esc(im.cap || "") + "</figcaption></figure>";
    }).join("") + "</div></div>";
    if ((p.challenges || []).length) h += '<div class="block"><h2>Challenges, and how I solved them</h2><ul class="pc">' + p.challenges.map(function (c) {
      return "<li><strong>" + esc(c.p) + "</strong><span>" + esc(c.f) + "</span></li>";
    }).join("") + "</ul></div>";
    if ((p.results || []).length) h += '<div class="block"><h2>What I tested, and what it found</h2><ul class="bullets">' + p.results.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
    if ((p.limits || []).length) h += '<div class="block"><h2>Honest limits</h2><ul class="bullets">' + p.limits.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
    h += "</div><aside class=\"side\"><div class=\"card\"><h3>At a glance</h3>" +
      (p.status ? '<div class="kv"><span>Version</span><b>' + esc(p.status) + "</b></div>" : "") +
      (p.started ? '<div class="kv"><span>Started</span><b>' + esc(fmtDate(p.started)) + "</b></div>" : "") +
      (p.rebuilt ? '<div class="kv"><span>Rebuilt</span><b>' + esc(p.rebuilt) + "</b></div>" : "") +
      '<div class="kv"><span>Type</span><b>' + esc(p.kind) + '</b></div><div class="chips" style="margin-top:14px">' + (p.tags || []).map(function (t) { return pill(t); }).join("") + "</div></div>" +
      ((p.links || []).length ? '<div class="card"><h3>Links</h3>' + p.links.map(function (l, i) { return a(l.url, esc(l.label) + " " + ARROW, "btn small" + (i === 0 ? " primary" : "")); }).join("") + "</div>" : "") +
      (p.about ? '<div class="callout"><h3>About the code</h3><p>' + esc(p.about) + "</p></div>" : "") +
      "</aside></div></div>";
    return h;
  }

  function labsPage() {
    var labs = CD.labs || [];
    return '<div class="w page">' + crumb([["Labs"]]) +
      pageHead("Labs I've solved, and how", "Every lab I've written up: the target, the bug, the exact steps, the root cause and the fix. The API labs were tested with NoiseDiff and confirmed by hand.") +
      thmStrip() + ctfStrip() + '<h2 class="vh">All labs</h2><div id="labs-all">' + filterBar(labs, "platform", "Filter labs") + '<div class="grid c3">' + labs.map(function (l) {
        return labCard(l).replace('class="card hover lab"', 'class="card hover lab" data-platform="' + esc(l.platform) + '"');
      }).join("") + "</div></div></div>";
  }

  function labPage(id) {
    var labs = CD.labs || [], l = byId(labs, id);
    if (!l) return notFound();
    var i = labs.indexOf(l), prev = labs[i - 1], next = labs[i + 1];
    var h = '<div class="w page">' + crumb([["Labs", "/labs/all"], [l.title]]) +
      pageHead(esc(l.title), esc(l.summary), "") + '<div class="detail"><div>' +
      '<div class="block"><h2>Target</h2><div class="tgt" style="font-size:15px;margin:0">' + esc(l.target) + "</div></div>" +
      '<div class="block"><h2>Procedure</h2><ol class="steps">' + (l.procedure || []).map(function (s) {
        return "<li><div><h3>" + esc(s.h) + "</h3><p>" + esc(s.p) + "</p></div></li>";
      }).join("") + "</ol></div>";
    if ((l.images || []).length) h += '<div class="block"><h2>Evidence</h2><div class="figs">' + l.images.map(function (im) {
      return '<figure class="shot"><img src="' + esc(im.src) + '"' + dims(im) + ' alt="' + esc(im.cap || "") + '" loading="lazy"><figcaption>' + esc(im.cap || "") + "</figcaption></figure>";
    }).join("") + "</div></div>";
    h += '<div class="block">' + (l.rootCause ? '<div class="callout"><h3>Root cause</h3><p>' + esc(l.rootCause) + "</p></div>" : "") +
      (l.fix ? '<div class="callout"><h3>Fix</h3><p>' + esc(l.fix) + "</p></div>" : "") + "</div>" +
      '<div class="btns">' + (prev ? '<a class="btn small" href="/lab/' + esc(prev.id) + '">&larr; ' + esc(clip(prev.title, 40)) + "</a>" : "") +
      (next ? '<a class="btn small" href="/lab/' + esc(next.id) + '">' + esc(clip(next.title, 40)) + " " + ARROW + "</a>" : "") + "</div>";
    h += '</div><aside class="side"><div class="card"><h3>Lab details</h3>' +
      '<div class="kv"><span>Platform</span><b>' + esc(l.platform) + '</b></div><div class="kv"><span>Bug class</span><b>' + esc(l.vuln) + "</b></div>" +
      (l.level ? '<div class="kv"><span>Level</span><b>' + esc(l.level) + "</b></div>" : "") +
      '<div class="kv"><span>Date</span><b>' + esc(fmtDate(l.date)) + '</b></div><div class="kv"><span>Status</span><b>' + esc(l.status) + "</b></div>" +
      '<div class="chips" style="margin-top:14px">' + (l.tools || []).map(function (t) { return pill(t); }).join("") + "</div></div>" +
      (l.writeup || (l.links || []).length ? '<div class="card"><h3>Read more</h3>' + (l.writeup ? a(l.writeup, "Full write-up on Medium " + ARROW, "btn small primary") : "") +
        (l.links || []).map(function (x) { return a(x.url, esc(x.label) + " " + ARROW, "btn small"); }).join("") + "</div>" : "") +
      "</aside></div></div>";
    return h;
  }

  function writeupsPage() {
    var wu = CD.writeups || [];
    return '<div class="w page">' + crumb([["Write-ups"]]) +
      pageHead("What I've written", "Step-by-step write-ups, published on Medium. The PortSwigger ones also have a lab page here with the root cause and the fix.") +
      '<h2 class="vh">All write-ups</h2><div id="wu-all">' + filterBar(wu, "platform", "Filter write-ups") + '<div class="wl">' + wu.map(writeupRow).join("") + "</div></div></div>";
  }

  function journeyPage() {
    var day = dayNumber();
    var log = (CD.log || []).slice().sort(function (x, y) { return y.day - x.day; });
    return '<div class="w page">' + crumb([["Journey"]]) +
      pageHead("90 days, in public", "Day " + day + " of 90 in the " + esc(P.challenge || "") + " challenge, started " + esc(fmtDate(P.startDate)) + ". One honest entry a day, mistakes included.",
        '<div style="min-width:260px"><div class="bar" style="margin:0 0 10px"><i style="width:' + Math.round(day / 90 * 100) + '%"></i></div><span class="mono muted" style="font-size:12.5px">' + Math.round(day / 90 * 100) + "% complete</span></div>") +
      '<h2 class="vh">Every day so far</h2><div class="log-list">' + log.map(function (e) {
        return '<div class="card log-entry"><div class="d">Day ' + e.day + "<small>" + esc(fmtDate(e.date)) + "</small></div><div><h3>" + esc(e.title) + "</h3><ul>" +
          (e.did || []).map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + '</ul><p class="note"><b>Learned:</b> ' + esc(e.learned) + " <b>Next:</b> " + esc(e.next) + "</p></div></div>";
      }).join("") + "</div></div>";
  }

  function reportPage() {
    var s = (CD.samples || [])[0] || {};
    var f = "/assets/sample-report/RahimSec_Sanitised_Pentest_Report.pdf";
    return '<div class="w page">' + crumb([["Work samples", "/samples"], ["Sample report"]]) +
      pageHead(esc(s.title || "Sample report"), "A sanitised web application and API penetration test report. All client details are removed, and the client agreed to this use. " + esc(s.desc || ""),
        '<div class="btns"><a class="btn primary" href="' + f + '" target="_blank" rel="noopener">Open PDF ' + ARROW + '</a><a class="btn" href="' + f + '" download>Download</a></div>') +
      '<iframe class="report-frame" src="' + f + '#view=FitH" title="Sanitised penetration test report"></iframe></div>';
  }

  function notFound() {
    return '<div class="w page">' + pageHead("Page not found", "That page does not exist. It may have moved when this site became a portfolio.", '<a class="btn primary" href="/">Go home ' + ARROW + "</a>") + "</div>";
  }

  /* ---------- effects ---------- */
  var EASE_OUT = "cubic-bezier(.23,1,.32,1)", EASE_IN_OUT = "cubic-bezier(.77,0,.175,1)";
  var timers = [], ios = [], sio = null;
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  var stopDemos = null;
  function stopFx() { if (stopDemos) { stopDemos(); stopDemos = null; } if (stopRole) { stopRole(); stopRole = null; } timers.forEach(clearTimeout); timers = []; ios.forEach(function (o) { o.disconnect(); }); ios = []; if (sio) sio.disconnect(); sio = null; if (window.Story) Story.stop(); }

  /* The role line types itself: it rests, goes back letter by letter like a held backspace, and writes the next one.
     It waits while the hero is off screen. Screen readers get the first role as plain text and nothing else. */
  var stopRole = null;
  function typeRoles() {
    var el = document.getElementById("role"); if (!el || reduce) return;
    var roles = P.roles && P.roles.length ? P.roles : [P.role]; if (roles.length < 2) return;
    var REST = 2000, GAP = 340, BACK = 30, KEY = 46;      // ms: a full line, an empty line, one letter off, one letter on
    var i = 0, n = roles[0].length, back = true, on = true, t = 0, io = null;
    function show(busy) { el.textContent = roles[i].slice(0, n); el.parentNode.classList.toggle("busy", busy); }
    function wait(ms) { clearTimeout(t); t = setTimeout(step, ms); }
    function step() {
      if (!on) return;
      n += back ? -1 : 1;
      if (back && !n) { show(false); i = (i + 1) % roles.length; back = false; return wait(GAP); }
      if (!back && n === roles[i].length) { show(false); back = true; return wait(REST); }
      show(true);
      wait(back ? BACK : KEY + Math.random() * 28 + (/[ ,]/.test(roles[i].charAt(n - 1)) ? 45 : 0));   // a hand is never perfectly even
    }
    wait(REST + 700);
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(function (en) { var now = en[en.length - 1].isIntersecting; if (now && !on) { on = true; wait(GAP); } else on = now; });
      io.observe(el.parentNode);
    }
    stopRole = function () { clearTimeout(t); on = false; if (io) io.disconnect(); };
  }

  /* Skills: point at a level (or press it) and only those skills stay lit. */
  function levelHighlight() {
    var bar = document.querySelector("#skills .legend"), box = document.getElementById("sk"); if (!bar || !box) return;
    var held = "";
    function light(lv) {
      if (lv) box.setAttribute("data-lv", lv); else box.removeAttribute("data-lv");
      box.querySelectorAll(".pill").forEach(function (p) { p.classList.toggle("off", !!lv && p.getAttribute("data-lv") !== lv); });
    }
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      held = held === b.getAttribute("data-lv") ? "" : b.getAttribute("data-lv");
      bar.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-lv") === held ? "true" : "false"); });
      light(held);
    });
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      bar.addEventListener("mouseover", function (e) { var b = e.target.closest("button"); if (b) light(b.getAttribute("data-lv")); });
      bar.addEventListener("mouseleave", function () { light(held); });
    }
  }

  /* Section titles rise line by line out of a hidden edge, the text beside them right after.
     The lines are measured at that moment and the plain text comes back when they have landed, so resizing stays safe. */
  function rise(g) {
    var parts = [], end = 0;
    Array.prototype.forEach.call(g.children, function (el, k) {
      var html = el.innerHTML, words = [], lines = [], top = null;
      Array.prototype.slice.call(el.childNodes).forEach(function (n) {
        if (n.nodeType === 3) n.textContent.split(/\s+/).forEach(function (t) { if (t) { var w = document.createElement("span"); w.textContent = t; words.push(w); } });
        else words.push(n);
      });
      el.textContent = "";
      words.forEach(function (w) { el.appendChild(w); el.appendChild(document.createTextNode(" ")); });
      words.forEach(function (w) {
        var y = w.getBoundingClientRect().top;
        if (top === null || Math.abs(y - top) > 8) { lines.push([]); top = y; }
        lines[lines.length - 1].push(w);
      });
      el.textContent = "";
      lines.forEach(function (l, i) {
        var mask = document.createElement("span"), row = document.createElement("span"), d = (k ? 200 : 0) + i * (k ? 70 : 100);
        mask.className = "ln"; row.style.animationDelay = d + "ms"; end = Math.max(end, d);
        l.forEach(function (w) { row.appendChild(w); row.appendChild(document.createTextNode(" ")); });
        mask.appendChild(row); el.appendChild(mask);
      });
      parts.push([el, html]);
    });
    timers.push(setTimeout(function () {
      parts.forEach(function (p) { p[0].innerHTML = p[1]; });
      g.classList.remove("go"); g.classList.add("seen");
    }, end + 1250));
  }

  /* Who I am: each half starts just outside its own side of the screen, whatever the screen is. */
  function aim(g) {
    var b = g.getBoundingClientRect();
    g.style.setProperty("--off", (g.classList.contains("bio") ? -b.right - 8 : innerWidth - b.left + 8) + "px");
  }

  /* Home page entrances: one per container, once, and only for what is still below the fold.
     A first visit that lands on a section (/skills) plays that section's title too, and /about its two halves. */
  function enter(first) {
    if (reduce || !("IntersectionObserver" in window)) return;
    var GAPS = [0, 70, 125, 165, 195, 215], titles = [], docks = [], rest = [];
    document.querySelectorAll("[data-enter]").forEach(function (g) {
      var kind = g.getAttribute("data-enter"), title = /^(head|lift)$/.test(kind), dock = kind === "dock", b = g.getBoundingClientRect();
      if (b.top < innerHeight * 0.92 && !((title || dock) && first && b.bottom > 0)) { g.classList.add("seen"); return; }
      g.classList.add("wait");
      (title ? titles : dock ? docks : rest).push(g);
      if (/^$/.test(g.getAttribute("data-enter"))) Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty("--d", (i < 5 ? GAPS[i] : GAPS[5]) + "ms"); c.style.setProperty("--t", i); });
    });
    function watch(list, margin, then) {
      var o = new IntersectionObserver(function (en) {
        en.forEach(function (x) {
          if (!x.isIntersecting && x.boundingClientRect.top > 0) return;
          o.unobserve(x.target);
          x.target.classList.remove("wait");
          x.target.classList.add(x.isIntersecting ? "go" : "seen");
          if (x.isIntersecting && then) then(x.target);
        });
      }, { threshold: 0, rootMargin: "0px 0px " + margin + " 0px" });
      list.forEach(function (g) { o.observe(g); });
      ios.push(o);
    }
    watch(rest, "-12%");
    watch(titles, "-20%", rise);      // a little later, so the rise is seen and not missed at the edge
    watch(docks, "-28%", aim);        // later still: the place where the halves meet has to be on screen
  }

  /* One underline that travels between the menu items. */
  var ind = null, held = 0, heldId = "";
  function holdNav(id) {   // a click on the menu goes straight to its target, without touching every section on the way
    held = Date.now() + 1400; heldId = id;
    window.addEventListener("scrollend", function () {   // if the visitor stopped it half-way, show where they really are
      held = 0; if (current !== "home") return;
      var y = innerHeight * 0.47, at = "top";
      SECTIONS.forEach(function (s) { var el = document.getElementById(s); if (el && el.getBoundingClientRect().top <= y) at = s; });
      setNav(navFor(at));
    }, { once: true });
  }
  function setNav(id) {
    if (Date.now() < held && id !== heldId) return;
    var nav = document.getElementById("nav"), on = null;
    nav.querySelectorAll("a").forEach(function (x) {
      var hit = !!id && x.getAttribute("data-sec") === id;
      x.classList.toggle("on", hit);
      if (hit) { on = x; x.setAttribute("aria-current", "true"); } else x.removeAttribute("aria-current");
    });
    if (!ind) { ind = document.createElement("i"); ind.className = "ind"; ind.setAttribute("aria-hidden", "true"); nav.appendChild(ind); }
    if (!on) { ind.style.opacity = "0"; return; }
    var fresh = ind.style.opacity !== "1";
    if (fresh) ind.style.transition = "opacity 200ms ease";
    ind.style.transform = "translateX(" + on.offsetLeft + "px) scaleX(" + on.offsetWidth / 100 + ")";
    ind.style.opacity = "1";
    if (fresh) { ind.getBoundingClientRect(); ind.style.transition = ""; }
    if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
  }
  function navFor(id) { return id === "contact" ? "" : id === "learning" ? "certifications" : id; }
  function watchSections() {
    if (!("IntersectionObserver" in window)) return;
    sio = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) setNav(navFor(x.target.id)); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    SECTIONS.forEach(function (s) { var el = document.getElementById(s); if (el) sio.observe(el); });
    var hero = document.getElementById("top"); if (hero) sio.observe(hero);
  }
  function placeInd() { var on = document.querySelector("#nav a.on"); if (on && ind) { ind.style.opacity = "0"; setNav(on.getAttribute("data-sec")); } }
  window.addEventListener("resize", placeInd);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeInd);

  /* Page changes. The header stays put, the page moves the way you are going, and a card's title
     becomes the title of the page it opens. Browsers without view transitions simply switch. */
  var here = null, moving = null;
  function direction(page, arg, nav) {
    if (nav && nav.back) return "back";
    if (page === "home") return "back";
    var list = page === "lab" ? CD.labs : page === "project" ? CD.projects : null;
    if (list && current === page) {
      var was = decodeURIComponent((here || "").split("/").pop());
      return list.indexOf(byId(list, arg)) < list.indexOf(byId(list, was)) ? "back" : "in";
    }
    return "in";
  }
  function titleOf(el) { return el && el.closest ? (el.closest(".lab, .proj, .small-proj") || document.createElement("i")).querySelector("h3") : null; }
  function onScreen(el) { if (!el) return false; var b = el.getBoundingClientRect(); return b.bottom > 80 && b.top < innerHeight; }
  function transition(link, change, dir, detail) {
    var root = document.documentElement;
    if (!dir || !document.startViewTransition || document.visibilityState !== "visible") { change(); return; }
    var from = null;
    if (dir === "in") from = titleOf(link); else if (dir === "back") from = document.querySelector(".page-head h1");
    if (reduce || !onScreen(from)) from = null;   // a title nobody can see has nothing to turn into
    root.setAttribute("data-nav", reduce ? "fade" : dir);
    if (from) from.style.viewTransitionName = "title";
    var t = moving = document.startViewTransition(function () {
      change();
      if (from) from.style.viewTransitionName = "";
      var to = null;
      if (dir === "in") to = from && document.querySelector(".page-head h1");
      else if (from && detail) { var card = document.querySelector('a[href="' + detail + '"]'); to = titleOf(card); if (!onScreen(to)) to = null; }
      if (to) { to.style.viewTransitionName = "title"; }
      t2 = to;
    });
    var t2 = null;
    t.ready.catch(function () { /* skipped by a newer one */ });
    t.finished.finally(function () { if (t2) t2.style.viewTransitionName = ""; if (from) from.style.viewTransitionName = ""; if (moving === t) { root.removeAttribute("data-nav"); moving = null; } });
  }


  /* ---------- router ---------- */
  var current = null;
  // "/labs/all" style pages: first part of the address, and the word that must follow it (or "" for an id)
  var PAGES = { labs: "all", writeups: "all", journey: "log", lab: "", project: "", report: null };
  var PROJECT_ALIASES = { "web3-scanner": "soltriage" };
  var PAGE_NAME = { labs: "labs", writeups: "writeups", journey: "journey", lab: "lab", project: "project", report: "report" };
  function parse(path) {
    var parts = path.replace(/^\/+|\/+$/g, "").split("/").filter(Boolean);
    if (!parts.length || parts[0] === "index.html") return { page: "home", section: "" };
    var head = parts[0], rest = parts.slice(1);
    if (Object.prototype.hasOwnProperty.call(PAGES, head)) {
      var want = PAGES[head];
      if (want === null && !rest.length) return { page: PAGE_NAME[head] };
      if (want && rest.length === 1 && rest[0] === want) return { page: PAGE_NAME[head] };
      if (want === "" && rest.length) return { page: PAGE_NAME[head], arg: decodeURIComponent(rest.join("/")) };
    }
    if (SECTIONS.indexOf(head) !== -1 && !rest.length) return { page: "home", section: head };
    return { page: "missing" };
  }
  function isAppPath(path) { return parse(path).page !== "missing" || path === "/"; }
  function clean(path) { return path.length > 1 ? path.replace(/\/+$/, "") : path; }
  function route(nav) {
    // old "#..." links: turn them into the address they stand for
    var hash = decodeURIComponent(location.hash.replace(/^#/, ""));
    var path = location.pathname;
    if (hash) {
      if (Object.prototype.hasOwnProperty.call(LEGACY, hash)) path = LEGACY[hash] || "/";
      else if (hash.charAt(0) === "/") path = hash;
      else if (SECTIONS.indexOf(hash) !== -1) path = "/" + hash;
    }
    path = clean(path);
    if (path !== location.pathname || location.hash) history.replaceState(null, "", path);

    var r = parse(path), page = r.page, arg = r.arg || "";
    if (page === "project" && Object.prototype.hasOwnProperty.call(PROJECT_ALIASES, arg)) {  // renamed projects keep their old links
      arg = PROJECT_ALIASES[arg];
      history.replaceState(null, "", "/project/" + arg);
    }
    if (page === "home" && current === "home") {
      if (nav && nav.y != null) window.scrollTo({ top: nav.y, behavior: "instant" }); else scrollToSection(r.section);
      return;
    }
    var first = current === null;
    transition(first ? null : nav && nav.from, function () { draw(r, page, arg, nav && nav.y != null ? nav.y : null, first); }, first || (nav && (nav.ua || nav.key)) ? "" : direction(page, arg, nav), here);
    here = location.pathname;
  }
  function draw(r, page, arg, y, first) {
    stopFx(); held = 0;
    var views = { home: home, project: function () { return projectPage(arg); }, labs: labsPage, lab: function () { return labPage(arg); },
      writeups: writeupsPage, journey: journeyPage, report: reportPage };
    app.innerHTML = (views[page] || notFound)();
    current = page;
    var titles = { project: (byId(CD.projects, arg) || {}).name, labs: "Labs", lab: (byId(CD.labs, arg) || {}).title, writeups: "Write-ups", journey: "Journey", report: "Sample report", missing: "Not found" };
    document.title = (titles[page] ? titles[page] + " · " : "") + (P.name || "RahimSec") + " · Penetration Tester";
    if (page === "home") {
      homeAfter(first && !r.section);   // a direct visit to /skills goes straight there, no intro
      if (y != null) window.scrollTo({ top: y, behavior: "instant" }); else scrollToSection(r.section, true);
      enter(first);
    }
    else {
      setNav(NAV_FOR[page] || "");
      window.scrollTo({ top: y || 0, behavior: "instant" });
      if (page === "labs") wireFilter(document.getElementById("labs-all"), ".lab", "data-platform", 0);
      if (page === "writeups") wireFilter(document.getElementById("wu-all"), ".wr", "data-platform", 0);
      app.focus({ preventScroll: true });
    }
  }
  var userMoved = false;
  ["wheel", "touchstart", "keydown"].forEach(function (ev) { window.addEventListener(ev, function () { userMoved = true; }, { passive: true }); });
  function scrollToSection(id, instant) {
    var how = instant || reduce ? "instant" : "smooth";
    if (!id || id === "top") { if (how === "smooth") { holdNav("top"); setNav("top"); } window.scrollTo({ top: 0, behavior: how }); return; }
    var el = document.getElementById(id); if (!el) return;
    if (how === "smooth") holdNav(id);
    el.scrollIntoView({ behavior: how, block: "start" });
    setNav(id);
    if (instant) {
      // fonts and images can still move things a little after the first paint: line up again, unless the visitor has scrolled
      userMoved = false;
      var again = function () { if (!userMoved && document.getElementById(id) === el) el.scrollIntoView({ block: "start", behavior: "instant" }); };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
      window.addEventListener("load", again, { once: true });
      later(again, 400);
    }
  }

  /* While a page is sliding in, the browser sends clicks to nothing. Finish the slide and pass the click on. */
  var caught = false;
  document.addEventListener("pointerdown", function () { caught = !!moving; if (moving) moving.skipTransition(); }, true);
  document.addEventListener("click", function (e) {
    if (!caught) return; caught = false;
    if (e.target !== document.documentElement) return;
    var el = document.elementFromPoint(e.clientX, e.clientY), hit = el && el.closest("a[href], button");
    if (hit) hit.click();
  });

  /* Links inside the site change the page without reloading, and never add "#" to the address. */
  document.addEventListener("click", function (e) {
    var link = e.target.closest && e.target.closest("a[href]");
    if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (link.hasAttribute("data-skip")) { e.preventDefault(); app.focus(); return; }
    if (link.target === "_blank" || link.hasAttribute("download")) return;
    var url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;
    var path = clean(url.pathname);
    if (!isAppPath(path)) return;
    e.preventDefault();
    if (path !== location.pathname) {
      history.replaceState({ y: window.scrollY }, "");   // so Back returns to this exact place
      history.pushState(null, "", path);
    } else if (current === "home") { scrollToSection(parse(path).section); return; }
    route({ from: link, key: e.detail === 0 });
  });
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("popstate", function (e) { route({ back: true, y: e.state && e.state.y != null ? e.state.y : null, ua: e.hasUAVisualTransition }); });
  window.addEventListener("hashchange", function () { route(); });
  route();
})();
