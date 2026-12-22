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
  var SECTIONS = ["about", "experience", "projects", "samples", "writeups", "labs", "skills", "certifications", "journey", "contact"];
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
  function sh(tag, n, title, sub) {
    return '<div class="sh reveal"><div><span class="tag">&gt;_ ' + tag + '</span><h2><span class="n">' + n + "</span>" + title + "</h2></div><p>" + sub + "</p></div>";
  }
  function byId(list, id) { for (var i = 0; i < (list || []).length; i++) if (list[i].id === id) return list[i]; return null; }
  var ARROW = "&rarr;";
  var SHIELD = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>';

  /* ---------- pieces used on more than one page ---------- */
  function labCard(l) {
    var tone = l.vuln === "BOLA" ? "good" : "";
    return '<a class="card hover lab reveal" href="/lab/' + esc(l.id) + '"><div class="pills">' + pill(l.platform, "accent") + pill(l.vuln, tone) +
      (l.level ? pill(l.level) : "") + "</div><h3>" + esc(l.title) + '</h3><div class="tgt">' + esc(l.target) + "</div><ol>" +
      (l.steps || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" +
      '<div class="row"><span>' + esc(l.status) + " &middot; " + esc(shortDate(l.date)) + "</span><b>Full procedure " + ARROW + "</b></div></a>";
  }
  function thmStrip() {
    var t = CD.thm; if (!t) return "";
    return '<div class="card thm reveal">' + t.stats.map(function (s) { return "<div><b>" + esc(s.n) + "</b><span>" + esc(s.l) + "</span></div>"; }).join("") +
      '<div class="paths"><span>TryHackMe paths completed &middot; as of ' + esc(t.asOf) + "</span>" + t.paths.map(function (p) { return pill(p, "good"); }).join("") + "</div></div>";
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
    function apply(f) {
      var shown = 0;
      items.forEach(function (el) {
        var ok = !f || el.getAttribute(attr) === f;
        if (ok && limit && shown >= limit) ok = false;
        el.style.display = ok ? "" : "none";
        if (ok) shown++;
      });
    }
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      bar.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      apply(b.getAttribute("data-f"));
    });
    apply("");
  }
  function crumb(parts) {
    return '<div class="crumb"><a href="/">Home</a>' + parts.map(function (p) { return " / " + (p[1] ? '<a href="' + p[1] + '">' + esc(p[0]) + "</a>" : esc(p[0])); }).join("") + "</div>";
  }
  function pageHead(tag, title, sub, right) {
    return '<div class="page-head"><div><span class="tag">&gt;_ ' + tag + "</span><h1>" + title + "</h1>" + (sub ? '<p class="sub">' + sub + "</p>" : "") + "</div>" + (right || "<div></div>") + "</div>";
  }

  /* ---------- home ---------- */
  function home() {
    var day = dayNumber();
    var links = (P.links || []).map(function (l) { return a(l.url, esc(l.label)); }).join("");
    var proj = (CD.projects || [])[0];
    var labs = CD.labs || [], feat = labs.filter(function (l) { return l.featured; }).slice(0, 3);
    var wu = CD.writeups || [];
    var log = (CD.log || []).slice().sort(function (x, y) { return y.day - x.day; });

    var h = "";
    /* hero */
    h += '<section class="hero" id="top"><div class="scan" aria-hidden="true"></div><div class="w"><div class="hero-copy">' +
      '<span class="tag live"><i class="pulse"></i>&gt;_ ' + esc(P.status || "") + "</span>" +
      "<h1>" + esc(P.name || "") + "</h1>" +
      '<div class="role"><span id="typed">' + esc(P.role || "") + '</span><span class="caret"></span></div>' +
      '<p class="lead">' + esc(P.lead || "") + "</p>" +
      '<div class="btns"><a class="btn primary" href="/projects" data-sec="projects">See my work ' + ARROW + '</a><a class="btn" href="/report">Sample pentest report</a><a class="btn" href="/contact" data-sec="contact">Contact me</a></div>' +
      '<div class="hlinks">' + links + "</div></div>" +
      '<div class="term" aria-hidden="true"><div class="tbar"><i></i><i></i><i></i><span>' + esc((P.handle || "rahimsec").toLowerCase()) + '@portfolio:~</span></div><div class="tbody" id="term"></div></div>' +
      "</div></section>";

    /* number strip */
    h += '<section class="strip" aria-label="Key numbers"><div class="w">' + (CD.stats || []).map(function (s) {
      return '<div class="st"><b>' + esc(s.n) + "</b><span>" + esc(s.l) + "</span></div>";
    }).join("") + "</div></section>";

    /* 01 about */
    h += '<section class="sec" id="about"><div class="w">' + sh("about", "01", "Who I am", "Penetration tester at CodemanBD and freelance on Upwork. I care about findings a developer can actually reproduce and fix.") +
      '<div class="about"><div class="card bio reveal">' + (P.about || []).map(function (p) { return "<p>" + p + "</p>"; }).join("") + "</div>" +
      '<div class="card facts reveal">' + (P.facts || []).map(function (f) { return '<div class="kv"><span>' + esc(f[0]) + "</span><b>" + esc(f[1]) + "</b></div>"; }).join("") + "</div></div></div></section>";

    /* 02 experience */
    h += '<section class="sec" id="experience"><div class="w">' + sh("experience", "02", "Where I've worked", "Client work first. Every number here matches my LinkedIn and resume.") +
      '<div class="tl">' + (CD.experience || []).map(function (j) {
        return '<div class="job reveal' + (j.now ? " now" : "") + '"><div class="when">' + esc(j.when) + "</div><h3>" + esc(j.role) + '</h3><div class="org">' + esc(j.org) + (j.type ? " <span>&middot; " + esc(j.type) + "</span>" : "") +
          "</div><ul>" + (j.points || []).map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul></div>";
      }).join("") + "</div></div></section>";

    /* 03 projects */
    h += '<section class="sec" id="projects"><div class="w">' + sh("projects", "03", "What I've built", "Tools I built to solve problems I kept hitting in real tests, tested in the open, with their limits written down.");
    if (proj) {
      var shot = (proj.images || [])[0];
      var plinks = (proj.links || []).slice(0, 3).map(function (l, i) { return a(l.url, esc(l.label) + (i === 0 ? " " + ARROW : ""), "btn small" + (i === 0 ? " primary" : "")); }).join("") +
        '<a class="btn small" href="/project/' + esc(proj.id) + '">Project page</a>';
      h += '<div class="card proj reveal"><div><div class="pills">' + pill(proj.kind + (proj.status ? " · " + proj.status : ""), "good") + (proj.tags || []).slice(0, 1).map(function (t) { return pill(t); }).join("") + pill("MIT") +
        "</div><h3>" + esc(proj.name) + '</h3><p class="sum">' + esc(proj.summary) + "</p>" +
        (proj.facts ? '<div class="facts3">' + proj.facts.map(function (f) { return "<div><b>" + esc(f.n) + "</b><span>" + esc(f.l) + "</span></div>"; }).join("") + "</div>" : "") +
        '<div class="btns">' + plinks + "</div></div>" +
        (shot ? '<figure class="shot"><img src="' + esc(shot.src) + '"' + dims(shot) + ' alt="' + esc(shot.alt || "") + '" loading="lazy"><figcaption>' + esc(shot.cap || "") + "</figcaption></figure>" : "") + "</div>";
    }
    (CD.projects || []).slice(1).forEach(function (p) {
      var first = (p.links || [])[0];
      h += '<div class="card small-proj reveal"><div><div class="pills">' + pill(p.kind, "accent") + (p.tags || []).slice(1, 4).map(function (t) { return pill(t); }).join("") +
        "</div><h3>" + esc(p.name) + "</h3><p>" + esc(p.summary) + '</p></div><div class="btns"><a class="btn small" href="/project/' + esc(p.id) + '">Details</a>' + (first ? a(first.url, esc(first.label) + " " + ARROW, "btn small") : "") + "</div></div>";
    });
    h += "</div></section>";

    /* 04 work samples */
    h += '<section class="sec" id="samples"><div class="w">' + sh("work samples", "04", "Read my actual work", "Full documents, not summaries. The client report is sanitised and shared with the client's permission.") +
      '<div class="grid c3">' + (CD.samples || []).map(function (s) {
        var href = s.page || s.url;
        return '<a class="card doc reveal" href="' + esc(safeUrl(href)) + '"' + ext(href) + '><div class="thumb"><img src="' + esc(s.thumb) + '" width="620" height="877" alt="" loading="lazy"></div><div class="body">' + pill(s.kind, "good") +
          "<h3>" + esc(s.title) + "</h3><p>" + esc(s.desc) + '</p><div class="row"><span>' + esc(s.meta) + "</span><b>Open " + ARROW + "</b></div></div></a>";
      }).join("") + "</div></div></section>";

    /* 05 write-ups */
    h += '<section class="sec" id="writeups"><div class="w">' + sh("write-ups", "05", "What I've written", "Step-by-step write-ups of labs I solved. Most are broken access control, the same class of bug NoiseDiff tests for.") +
      '<div class="reveal" id="wu-home">' + filterBar(wu, "platform", "Filter write-ups") + '<div class="wl">' + wu.map(writeupRow).join("") + "</div></div>" +
      (wu.length > 5 ? '<p class="more">' + wu.length + ' write-ups in total &middot; <a href="/writeups/all">See all write-ups ' + ARROW + "</a></p>" : "") + "</div></section>";

    /* 06 labs */
    var rest = labs.length - feat.length;
    h += '<section class="sec" id="labs"><div class="w">' + sh("labs", "06", "Labs I've solved, and how", "Each lab shows the target, the bug, and the exact steps I took to find and confirm it. Open a lab for the full procedure.") +
      thmStrip() + '<div class="grid c3">' + feat.map(labCard).join("") + "</div>" +
      (rest > 0 ? '<p class="more">+ ' + rest + ' more labs, including PortSwigger access control labs &middot; <a href="/labs/all">See all labs ' + ARROW + "</a></p>" : "") + "</div></section>";

    /* 07 skills */
    h += '<section class="sec" id="skills"><div class="w">' + sh("skills", "07", "Toolkit", "Green is proven by client work or a certificate. Blue is used in labs and projects. Amber is what I'm learning now. Grey is planned.") +
      '<div class="legend reveal">' + pill("Proven", "good") + pill("Used", "accent") + pill("Learning", "amber") + pill("Planned") + "</div>" +
      '<div class="grid c3">' + (CD.skills || []).map(function (g) {
        return '<div class="card sk reveal"><h3>' + esc(g.group) + '</h3><div class="chips">' + g.items.map(function (i) {
          var tone = { Proven: "good", Used: "accent", Learning: "amber" }[i.status] || "";
          return '<span class="pill' + (tone ? " " + tone : "") + '" title="' + esc(i.status + (i.note ? ": " + i.note : "")) + '">' + esc(i.name) + "</span>";
        }).join("") + "</div></div>";
      }).join("") + "</div></div></section>";

    /* 08 certifications */
    h += '<section class="sec" id="certifications"><div class="w">' + sh("certifications", "08", "Credentials", "Every certification links to the issuer\'s own verification page, with its credential ID, so you can check it in one click.") +
      '<div class="grid c5">' + (CD.certs || []).map(function (c) {
        return '<div class="card cert reveal"><div class="seal">' + SHIELD + "</div><h3>" + esc(c.name) + '</h3><div class="kvs">' +
          '<div class="kv"><span>Issuer</span><b>' + esc(c.issuer || "—") + "</b></div>" +
          (c.date ? '<div class="kv"><span>Date</span><b>' + esc(c.date) + "</b></div>" : "") +
          (c.id ? '<div class="kv cid"><span>Credential ID</span><b>' + esc(c.id) + "</b></div>" : "") +
          (c.verify ? '<div class="kv"><span>Verify</span><b>' + a(c.verify, "Check &nearr;") + "</b></div>" : "") + "</div></div>";
      }).join("") + "</div></div></section>";

    /* 09 journey */
    h += '<section class="sec" id="journey"><div class="w">' + sh("journey", "09", "Building in public", "A 90-day challenge with " + esc(P.challenge || "") + ". One honest entry a day, mistakes included.") +
      '<div class="jr"><div class="card prog reveal"><b>Day ' + day + "<small>/90</small></b>" + '<div class="bar"><i style="width:' + Math.round(day / 90 * 100) + '%"></i></div>' +
      "<p>Started " + esc(fmtDate(P.startDate)) + '. Every day is also posted on LinkedIn.</p><a class="btn" href="/journey/log">Open the full log ' + ARROW + "</a></div>" +
      '<div class="card reveal">' + log.slice(0, 3).map(function (e) {
        return '<div class="ent"><div class="d">Day ' + e.day + "<small>" + esc(shortDate(e.date)) + "</small></div><div><h3>" + esc(e.title) + "</h3><p>" + esc(clip((e.did || [])[0], 190)) + "</p></div></div>";
      }).join("") + "</div></div></div></section>";

    /* contact */
    h += '<section class="contact" id="contact"><div class="w"><div class="reveal"><span class="tag">&gt;_ contact</span><h2>Hiring a pentester, or shipping something that needs <em>testing?</em></h2>' +
      "<p>Full-time penetration testing and AppSec roles, or a web app, API or SaaS product to test before it ships.</p></div>" +
      '<div class="cl reveal">' + a("mailto:" + P.email, "<span>Email</span><b>" + esc(P.email) + "</b>") +
      (P.links || []).filter(function (l) { return l.label === "LinkedIn" || l.label === "GitHub"; }).map(function (l) {
        return a(l.url, "<span>" + esc(l.label) + "</span><b>" + esc(l.url.replace(/^https?:\/\/(www\.)?/, "")) + "</b>");
      }).join("") +
      (P.resume ? a(P.resume, "<span>Resume</span><b>Download PDF &darr;</b>") : "") + "</div></div></section>";

    return h;
  }
  function homeAfter() {
    wireFilter(document.getElementById("wu-home"), ".wr", "data-platform", 5);
    typeRoles();
    runTerminal([
      ["p", "whoami"], ["o", esc((P.handle || "").toLowerCase()) + " &mdash; " + esc((P.role || "").toLowerCase()) + ", " + esc(P.location || "")],
      ["p", "cat focus.txt"], ["o", "web apps &nbsp;&middot;&nbsp; APIs &nbsp;&middot;&nbsp; broken access control &nbsp;&middot;&nbsp; AWS"],
      ["p", "ls ./built"], ["o", "noisediff/ &nbsp; soltriage/"],
      ["p", "status"], ['o', '<span class="g">available</span> &mdash; remote, hybrid or on-site']
    ]);
    watchSections();
  }

  /* ---------- pages ---------- */
  function projectPage(id) {
    var p = byId(CD.projects, id);
    if (!p) return notFound();
    var right = '<div class="btns">' + (p.links || []).slice(0, 1).map(function (l) { return a(l.url, esc(l.label) + " " + ARROW, "btn primary"); }).join("") + "</div>";
    var h = '<div class="w page">' + crumb([["Projects", "/projects"], [p.name]]) +
      pageHead(esc(p.kind.toLowerCase()), esc(p.name), esc(p.summary), right) + '<div class="detail"><div>';
    if (p.why) h += '<div class="block reveal"><h2>Why I built it</h2><p>' + esc(p.why) + "</p></div>";
    if ((p.what || []).length) h += '<div class="block reveal"><h2>What it does</h2><ul class="bullets">' + p.what.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
    if ((p.images || []).length) h += '<div class="block reveal"><h2>Screenshots</h2><div class="figs' + (p.images.length > 1 ? " two" : "") + '">' + p.images.map(function (im) {
      return '<figure class="shot"><img src="' + esc(im.src) + '"' + dims(im) + ' alt="' + esc(im.alt || "") + '" loading="lazy"><figcaption>' + esc(im.cap || "") + "</figcaption></figure>";
    }).join("") + "</div></div>";
    if ((p.challenges || []).length) h += '<div class="block reveal"><h2>Challenges, and how I solved them</h2><ul class="pc">' + p.challenges.map(function (c) {
      return "<li><strong>" + esc(c.p) + "</strong><span>" + esc(c.f) + "</span></li>";
    }).join("") + "</ul></div>";
    if ((p.results || []).length) h += '<div class="block reveal"><h2>What I tested, and what it found</h2><ul class="bullets">' + p.results.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
    if ((p.limits || []).length) h += '<div class="block reveal"><h2>Honest limits</h2><ul class="bullets">' + p.limits.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
    h += "</div><aside class=\"side\"><div class=\"card\"><h3>At a glance</h3>" +
      (p.status ? '<div class="kv"><span>Version</span><b>' + esc(p.status) + "</b></div>" : "") +
      (p.started ? '<div class="kv"><span>Started</span><b>' + esc(fmtDate(p.started)) + "</b></div>" : "") +
      '<div class="kv"><span>Type</span><b>' + esc(p.kind) + '</b></div><div class="chips" style="margin-top:14px">' + (p.tags || []).map(function (t) { return pill(t); }).join("") + "</div></div>" +
      ((p.links || []).length ? '<div class="card"><h3>Links</h3>' + p.links.map(function (l, i) { return a(l.url, esc(l.label) + " " + ARROW, "btn small" + (i === 0 ? " primary" : "")); }).join("") + "</div>" : "") +
      (p.about ? '<div class="callout"><h3>About the code</h3><p>' + esc(p.about) + "</p></div>" : "") +
      "</aside></div></div>";
    return h;
  }

  function labsPage() {
    var labs = CD.labs || [];
    return '<div class="w page">' + crumb([["Labs"]]) +
      pageHead("labs", "Labs I've solved, and how", "Every lab I've written up: the target, the bug, the exact steps, the root cause and the fix. The API labs were tested with NoiseDiff and confirmed by hand.") +
      thmStrip() + '<div id="labs-all">' + filterBar(labs, "platform", "Filter labs") + '<div class="grid c3">' + labs.map(function (l) {
        return labCard(l).replace('class="card hover lab reveal"', 'class="card hover lab reveal" data-platform="' + esc(l.platform) + '"');
      }).join("") + "</div></div></div>";
  }

  function labPage(id) {
    var labs = CD.labs || [], l = byId(labs, id);
    if (!l) return notFound();
    var i = labs.indexOf(l), prev = labs[i - 1], next = labs[i + 1];
    var h = '<div class="w page">' + crumb([["Labs", "/labs/all"], [l.title]]) +
      pageHead(esc(l.platform.toLowerCase()), esc(l.title), esc(l.summary), "") + '<div class="detail"><div>' +
      '<div class="block reveal"><h2>Target</h2><div class="tgt" style="font-size:15px;margin:0">' + esc(l.target) + "</div></div>" +
      '<div class="block reveal"><h2>Procedure</h2><ol class="steps">' + (l.procedure || []).map(function (s) {
        return "<li><div><h3>" + esc(s.h) + "</h3><p>" + esc(s.p) + "</p></div></li>";
      }).join("") + "</ol></div>";
    if ((l.images || []).length) h += '<div class="block reveal"><h2>Evidence</h2><div class="figs">' + l.images.map(function (im) {
      return '<figure class="shot"><img src="' + esc(im.src) + '"' + dims(im) + ' alt="' + esc(im.cap || "") + '" loading="lazy"><figcaption>' + esc(im.cap || "") + "</figcaption></figure>";
    }).join("") + "</div></div>";
    h += '<div class="block reveal">' + (l.rootCause ? '<div class="callout"><h3>Root cause</h3><p>' + esc(l.rootCause) + "</p></div>" : "") +
      (l.fix ? '<div class="callout"><h3>Fix</h3><p>' + esc(l.fix) + "</p></div>" : "") + "</div>" +
      '<div class="btns reveal">' + (prev ? '<a class="btn small" href="/lab/' + esc(prev.id) + '">&larr; ' + esc(clip(prev.title, 40)) + "</a>" : "") +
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
      pageHead("write-ups", "What I've written", "Step-by-step write-ups, published on Medium. The PortSwigger ones also have a lab page here with the root cause and the fix.") +
      '<div id="wu-all">' + filterBar(wu, "platform", "Filter write-ups") + '<div class="wl">' + wu.map(writeupRow).join("") + "</div></div></div>";
  }

  function journeyPage() {
    var day = dayNumber();
    var log = (CD.log || []).slice().sort(function (x, y) { return y.day - x.day; });
    return '<div class="w page">' + crumb([["Journey"]]) +
      pageHead("journey", "90 days, in public", "Day " + day + " of 90 in the " + esc(P.challenge || "") + " challenge, started " + esc(fmtDate(P.startDate)) + ". One honest entry a day, mistakes included.",
        '<div style="min-width:260px"><div class="bar" style="margin:0 0 10px"><i style="width:' + Math.round(day / 90 * 100) + '%"></i></div><span class="mono muted" style="font-size:12.5px">' + Math.round(day / 90 * 100) + "% complete</span></div>") +
      '<div class="log-list">' + log.map(function (e) {
        return '<div class="card log-entry reveal"><div class="d">Day ' + e.day + "<small>" + esc(fmtDate(e.date)) + "</small></div><div><h3>" + esc(e.title) + "</h3><ul>" +
          (e.did || []).map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + '</ul><p class="note"><b>Learned:</b> ' + esc(e.learned) + " <b>Next:</b> " + esc(e.next) + "</p></div></div>";
      }).join("") + "</div></div>";
  }

  function reportPage() {
    var s = (CD.samples || [])[0] || {};
    var f = "/assets/sample-report/RahimSec_Sanitised_Pentest_Report.pdf";
    return '<div class="w page">' + crumb([["Work samples", "/samples"], ["Sample report"]]) +
      pageHead("sample report", esc(s.title || "Sample report"), "A sanitised web application and API penetration test report. All client details are removed, and the client agreed to this use. " + esc(s.desc || ""),
        '<div class="btns"><a class="btn primary" href="' + f + '" target="_blank" rel="noopener">Open PDF ' + ARROW + '</a><a class="btn" href="' + f + '" download>Download</a></div>') +
      '<iframe class="report-frame reveal" src="' + f + '#view=FitH" title="Sanitised penetration test report"></iframe></div>';
  }

  function notFound() {
    return '<div class="w page">' + pageHead("404", "Page not found", "That page does not exist. It may have moved when this site became a portfolio.", '<a class="btn primary" href="/">Go home ' + ARROW + "</a>") + "</div>";
  }

  /* ---------- effects ---------- */
  var timers = [], io = null, sio = null;
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function stopFx() { timers.forEach(clearTimeout); timers = []; if (io) io.disconnect(); if (sio) sio.disconnect(); io = sio = null; }

  function typeRoles() {
    var el = document.getElementById("typed"); if (!el) return;
    var roles = ["Penetration Tester", "Web, API & Cloud Security", "Ethical Hacker", "VAPT Specialist"], r = 0, i = 0, del = false;
    if (reduce) { el.textContent = roles[0]; return; }
    (function tick() {
      if (!document.body.contains(el)) return;
      var word = roles[r];
      el.textContent = word.slice(0, i);
      if (!del && i === word.length) { del = true; return later(tick, 1700); }
      if (del && i === 0) { del = false; r = (r + 1) % roles.length; return later(tick, 350); }
      i += del ? -1 : 1;
      later(tick, del ? 28 : 70);
    })();
  }
  function runTerminal(lines) {
    var box = document.getElementById("term"); if (!box) return;
    var html = function (l) { return l[0] === "p" ? '<div><span class="g">$</span> ' + l[1] + "</div>" : '<div class="o">' + l[1] + "</div>"; };
    if (reduce) { box.innerHTML = lines.map(html).join(""); return; }
    var n = 0;
    (function next() {
      if (n >= lines.length) return;
      var l = lines[n++];
      if (l[0] === "o") { box.insertAdjacentHTML("beforeend", html(l)); later(next, 260); return; }
      var div = document.createElement("div"); div.innerHTML = '<span class="g">$</span> '; box.appendChild(div);
      var t = l[1], k = 0;
      (function ch() { if (k <= t.length) { div.innerHTML = '<span class="g">$</span> ' + t.slice(0, k++); later(ch, 45); } else later(next, 180); })();
    })();
  }
  function reveal() {
    var els = document.querySelectorAll(".reveal");
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } });
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
    els.forEach(function (e, i) { e.style.transitionDelay = (i % 4) * 60 + "ms"; io.observe(e); });
  }
  function setNav(id) {
    document.querySelectorAll("#nav a").forEach(function (x) {
      var on = !!id && x.getAttribute("data-sec") === id;
      x.classList.toggle("on", on);
      if (on) x.setAttribute("aria-current", "true"); else x.removeAttribute("aria-current");
    });
  }
  function watchSections() {
    if (!("IntersectionObserver" in window)) return;
    sio = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) setNav(x.target.id === "contact" ? "" : x.target.id); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    SECTIONS.forEach(function (s) { var el = document.getElementById(s); if (el) sio.observe(el); });
    var hero = document.getElementById("top"); if (hero) sio.observe(hero);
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
  function route() {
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
    if (page === "home" && current === "home") { scrollToSection(r.section); return; }

    stopFx();
    var views = { home: home, project: function () { return projectPage(arg); }, labs: labsPage, lab: function () { return labPage(arg); },
      writeups: writeupsPage, journey: journeyPage, report: reportPage };
    app.innerHTML = (views[page] || notFound)();
    current = page;
    var titles = { project: (byId(CD.projects, arg) || {}).name, labs: "Labs", lab: (byId(CD.labs, arg) || {}).title, writeups: "Write-ups", journey: "Journey", report: "Sample report", missing: "Not found" };
    document.title = (titles[page] ? titles[page] + " · " : "") + (P.name || "RahimSec") + " · Penetration Tester";
    reveal();
    if (page === "home") { homeAfter(); scrollToSection(r.section, true); }
    else {
      setNav(NAV_FOR[page] || "");
      window.scrollTo(0, 0);
      if (page === "labs") wireFilter(document.getElementById("labs-all"), ".lab", "data-platform", 0);
      if (page === "writeups") wireFilter(document.getElementById("wu-all"), ".wr", "data-platform", 0);
      app.focus({ preventScroll: true });
    }
  }
  var userMoved = false;
  ["wheel", "touchstart", "keydown"].forEach(function (ev) { window.addEventListener(ev, function () { userMoved = true; }, { passive: true }); });
  function scrollToSection(id, instant) {
    var how = instant || reduce ? "auto" : "smooth";
    if (!id || id === "top") { window.scrollTo({ top: 0, behavior: how }); return; }
    var el = document.getElementById(id); if (!el) return;
    el.querySelectorAll(".reveal").forEach(function (e) { e.classList.add("in"); });
    el.scrollIntoView({ behavior: how, block: "start" });
    setNav(id);
    if (instant) {
      // fonts and images can still move things a little after the first paint: line up again, unless the visitor has scrolled
      userMoved = false;
      var again = function () { if (!userMoved && document.getElementById(id) === el) el.scrollIntoView({ block: "start" }); };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
      window.addEventListener("load", again, { once: true });
      later(again, 400);
    }
  }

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
    if (path !== location.pathname) history.pushState(null, "", path);
    else if (current === "home") { scrollToSection(parse(path).section); return; }
    route();
  });
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("popstate", route);
  window.addEventListener("hashchange", route);
  route();
})();
