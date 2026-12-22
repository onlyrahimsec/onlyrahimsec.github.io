// PUBLIC data. One entry per project. The first one is the big featured card on the home page
// and every project with a "why" gets its own page (/project/<id>).
window.CD = window.CD || {};
CD.projects = [
  {
    id: "noisediff",
    name: "NoiseDiff",
    kind: "Open-source security tool",
    status: "v0.4.0",
    started: "2026-12-08",
    summary: "A noise-aware response differ for BOLA / IDOR testing. It learns which parts of an API response change on their own, hides them, and compares what is left.",
    tags: ["Python", "BOLA / IDOR", "API security", "Retest", "HAR import", "Open source (MIT)"],
    facts: [{ n: "3", l: "Practice APIs, BOLA confirmed" }, { n: "34", l: "Automated tests" }, { n: "0", l: "Dependencies" }],
    why: "Broken object level authorization is number one in the OWASP API Security Top 10. Testing it means comparing what two users get from the same request, but timestamps, request IDs, CSRF tokens and shuffled lists make almost every response look different, so the real leak gets buried. I wanted a tool that removes the noise first. I did not find a popular noise-learning differ made for pentesters, so I built one. I do not claim it is the first of its kind.",
    what: [
      "Repeats the owner's request several times and learns which fields change by themselves",
      "Sends the same request as another user, and optionally with no login, then compares ignoring the noise",
      "Gives a verdict: likely BOLA, review, blocked, public data, different, invalid or error",
      "Retest mode compares a new run with an earlier one: fixed, still vulnerable, regressed, still safe",
      "Reads requests from a browser HAR capture, and has a small local web page with my branding"
    ],
    challenges: [
      { p: "Deciding what counts as noise without hiding real data", f: "Learn noise from repeated owner requests and match list items by an id-like key instead of position." },
      { p: "A credential leak I found in my own tool: a saved token could be sent as the other user", f: "Authentication headers are always removed from request files and HAR files. Each identity supplies its own. I added tests for it." },
      { p: "A replayed HAR could repeat a delete request and change real data", f: "HAR import is read-only by default, skips out-of-scope hosts and duplicates, and needs an explicit switch for writes." },
      { p: "A local web page can be attacked by other websites", f: "It binds to 127.0.0.1 only, needs a random per-run token, checks Host and Origin, and sets a content security policy." },
      { p: "My practice target crashed on my newest Python", f: "I ran it in Docker, which carries the right library versions, and wrote the fix into the guide." },
      { p: "I pasted my own token in the wrong format twice while testing (cache headers caused a false 304, then a token split over three lines caused a false 401)", f: "v0.3.1 stops replaying cache headers and explains a 304. v0.3.2 lets you paste only the token, joins a token split over lines, and stops with a clear error on a bad credential line." },
      { p: "A field that is both user-specific and random (a signed URL) was dropped whole as noise, so a leak hidden inside it would not be caught", f: "v0.4.0 splits a URL-shaped field into its scheme, host, path segments and query parameters, learns noise per part, and compares the stable parts. A deliberately buggy test endpoint proves it now catches the leak." }
    ],
    results: [
      "Built-in lab: likely BOLA found, 5 raw differences of which 4 were learned as noise",
      "VAmPI, a deliberately vulnerable API: a second user could read the first user's private book",
      "Retest after switching VAmPI to its secure mode: 1 fixed, 2 still safe",
      "OWASP Juice Shop (a noisier app): likely BOLA found on the basket endpoint, where a second user received the first user's basket, and 5 public endpoints were correctly marked as public data",
      "OWASP crAPI: a second BOLA found, one user's token read another user's vehicle location, email and name, confirmed by hand",
      "NoisyLab, a small API I built myself to have genuinely noisy fields: noise correctly learned and ignored, a real BOLA found with the noisy field hidden, and real per-user data correctly left as a difference, not a false BOLA",
      "A leak hidden inside a noisy signed URL, missed by v0.3.2, correctly found as likely BOLA after the v0.4.0 fix",
      "34 automated tests, run on GitHub for Python 3.9 and 3.12"
    ],
    limits: [
      "Compound-field decomposition only understands URL-shaped strings so far. A composite value in another shape (base64, a custom delimiter) is still compared as one whole field",
      "It suggests, a human confirms every finding. It checks BOLA only, and it is not a scanner",
      "Next: a Burp Suite extension, and more composite-value shapes if I find a real one that needs it"
    ],
    about: "The idea, the requirements, the safety rules and the testing are mine. The code was written with AI assistance, which is why it comes with automated tests. Authorized testing only.",
    images: [
      { src: "assets/projects/noisediff-finding.png", w: 740, h: 518, alt: "NoiseDiff finding a broken access control bug on a practice API", cap: "A finding on a practice API. Credentials are hidden." },
      { src: "assets/projects/noisediff-retest.png", w: 650, h: 563, alt: "NoiseDiff retest result: 1 fixed, 2 still safe", cap: "The retest after the fix: 1 fixed, 2 still safe." }
    ],
    links: [
      { label: "GitHub repo", url: "https://github.com/onlyrahimsec/noisediff", primary: true },
      { label: "Case study (PDF)", url: "https://github.com/onlyrahimsec/noisediff/blob/main/docs/NoiseDiff_Case_Study.pdf" },
      { label: "Beginner's guide (PDF)", url: "https://github.com/onlyrahimsec/noisediff/blob/main/docs/NoiseDiff_Beginner_Guide.pdf" },
      { label: "Release v0.4.0", url: "https://github.com/onlyrahimsec/noisediff/releases/tag/v0.4.0" },
      { label: "Send feedback", url: "https://github.com/onlyrahimsec/noisediff/issues" }
    ]
  },
  {
    id: "soltriage",
    name: "SolTriage",
    kind: "Open-source security tool",
    status: "v1.0.0",
    started: "Mar 2026", rebuilt: "Dec 2026",
    summary: "Slither + Mythril, one triaged report. It runs both smart-contract analysers with the right compiler for every file, merges what they find, ranks the findings both engines agree on first, and never calls a file clean when an engine did not finish.",
    tags: ["Python", "Web3 / Solidity", "Slither + Mythril", "SARIF", "Docker", "Open source (MIT)"],
    facts: [{ n: "132/207", l: "SmartBugs bugs caught" }, { n: "62", l: "Automated tests" }, { n: "0", l: "Dependencies" }],
    why: "A first automated pass on a smart contract means running Slither (static analysis) and Mythril (symbolic execution). Each prints its own noisy list, the same bug shows up several times, and when a tool fails, an empty list reads as safe. My own first version of this tool, a Web3 scanner I built in March 2026, did exactly that: when I audited it in December, it had reported a contract that does not even compile as \"No Vulnerabilities Detected\". So I rebuilt it around one rule: never call a file clean unless every engine finished on it.",
    what: [
      "Picks the newest official solc release that satisfies each file's pragma and its imports, downloads it once and checks its SHA-256",
      "Runs Slither and Mythril locally or in Docker (no network, compilers read-only), with hard time limits",
      "Merges alerts with the same root cause in the same function and marks findings both engines report as confirmed, ranked first",
      "Shows every engine's status for every file: ok, failed (with the compiler's message), timeout or unavailable",
      "Writes a branded HTML report, PDF, JSON, SARIF for GitHub code scanning and Markdown, and has a local web page like NoiseDiff"
    ],
    challenges: [
      { p: "My first version reported failed scans as \"No Vulnerabilities Detected\", including a file that does not compile", f: "Every engine run now ends in one explicit status. Any failure makes the scan incomplete in every report and in the exit code, and tests check it." },
      { p: "One compiler for every file made old contracts (pragma ^0.5.0) fail, and the failure was hidden", f: "A pragma resolver picks the right official release per file; downloads are SHA-256 checked and shared by both engines." },
      { p: "Slither writes no JSON at all on a compile error, and prints nothing when told to write JSON to the screen", f: "SolTriage writes Slither's JSON to a file, reads the compiler message from the error output, and treats missing output as a failure." },
      { p: "The engines disagree on where a bug is: Slither names a whole function, Mythril one line, sometimes inside compiler-generated code", f: "A small source index maps every line to its function, so alerts with the same root cause in the same function merge into one finding." },
      { p: "Stopping a stuck `docker run` command leaves its container running", f: "Every container gets a unique name and is killed by name on timeout or Ctrl+C; a stand-in Docker CLI in the tests checks it without a Docker daemon." }
    ],
    results: [
      "SmartBugs Curated (143 labelled vulnerable contracts, 60 s Mythril budget per file): the two engines together caught 132 of 207 labelled vulnerabilities (64%), against 113 for Slither alone and 91 for Mythril alone",
      "Findings confirmed by both engines pointed at a labelled vulnerability 69% of the time, against 8% for single-engine findings, so confirmed findings are ranked first",
      "2637 raw engine alerts became 1961 findings after removing duplicates and merging alerts with the same root cause",
      "My old test contracts: a file the first version called clean now shows a high finding (anyone can drain the Ether), and the file that does not compile is reported as failed",
      "62 automated tests on Python 3.9 and 3.12, plus a CI job that runs the real engines on the examples"
    ],
    limits: [
      "It suggests, a person confirms. Slither and Mythril miss business-logic, economic and oracle-manipulation flaws and report false positives",
      "Files are compiled one by one with remappings; projects that need a full Foundry or Hardhat build are next on the list",
      "Mythril's results depend on its time budget; a bigger budget finds more"
    ],
    about: "The idea, the requirements, the safety rules and the testing are mine. The code was written with AI assistance, which is why it comes with automated tests and a public benchmark. Authorized testing only.",
    images: [
      { src: "assets/projects/soltriage-report.png", w: 1180, h: 1227, alt: "SolTriage report summary with findings ranked by severity", cap: "The report for the example contracts: findings ranked by severity, then by whether both engines agree." },
      { src: "assets/projects/soltriage-finding.png", w: 1180, h: 684, alt: "One SolTriage finding confirmed by Slither and Mythril", cap: "One finding, two engines: Slither's suicidal detector and Mythril's SWC-106 merged and confirmed." }
    ],
    links: [
      { label: "GitHub repo", url: "https://github.com/onlyrahimsec/soltriage", primary: true },
      { label: "Beginner's guide (PDF)", url: "https://github.com/onlyrahimsec/soltriage/blob/main/docs/SolTriage_Beginner_Guide.pdf" },
      { label: "Sample report (PDF)", url: "https://github.com/onlyrahimsec/soltriage/blob/main/docs/SolTriage_Sample_Report.pdf" },
      { label: "Benchmark results", url: "https://github.com/onlyrahimsec/soltriage/blob/main/benchmarks/RESULTS.md" },
      { label: "Send feedback", url: "https://github.com/onlyrahimsec/soltriage/issues" }
    ]
  }
];
