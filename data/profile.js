// PUBLIC data. Everything in data/*.js is visible to anyone who opens the site.
// Edit these files to update the portfolio. No build step: save, commit, done.
window.CD = window.CD || {};

CD.profile = {
  name: "Md Rahim Rahman",
  handle: "Rahimsec",
  role: "Penetration Tester",
  headline: "Penetration Tester | Web, API & Cloud Security",
  status: "Open to full-time pentest roles",
  location: "Dhaka, Bangladesh",
  email: "onlyrahimsec@gmail.com",
  lead: "I test web applications and APIs: finding the weaknesses before attackers do, then helping development teams fix them properly. Most of my work is broken access control: the bugs where one user can read another user's data.",
  // Put a PDF in assets/resume/ and set its path here, e.g. "assets/resume/Md_Rahim_Rahman_Resume.pdf".
  // While this is empty, every Resume button is hidden.
  resume: "",
  startDate: "2026-11-22",   // Day 1 of the 90-day Career Crackerz challenge
  challenge: "Career Crackerz (Programming Hero)",
  links: [
    { label: "LinkedIn", url: "https://linkedin.com/in/rahimsec" },
    { label: "GitHub", url: "https://github.com/onlyrahimsec" },
    { label: "Medium", url: "https://medium.com/@rahimsec0" }
    // Add TryHackMe here once you have the public profile link:
    // { label: "TryHackMe", url: "https://tryhackme.com/p/YOUR_USERNAME" }
  ],
  about: [
    "I've completed <b>25+ penetration tests</b> on web applications, APIs and SaaS products, and reported <b>7+ vulnerabilities</b> to development teams, each with reproduction steps, a risk rating and a fix, then retested to confirm the fix worked.",
    "I pay particular attention to <b>broken access control</b>. That focus led me to build <b>NoiseDiff</b>, an open-source tool for testing it in APIs, and to write up the access control labs I've solved.",
    "Outside client work I practise daily on TryHackMe (top 1%, a 500-day streak) and PortSwigger Academy, and I serve on EC-Council's CCT Beta Testing Committee."
  ],
  facts: [
    ["Based in", "Dhaka, Bangladesh"],
    ["Focus", "Web, API, cloud"],
    ["Looking for", "Full-time pentest / AppSec"],
    ["Work mode", "Remote, hybrid, on-site"],
    ["Languages", "Bangla, English"],
    ["Email", "onlyrahimsec@gmail.com"]
  ]
};

// The number strip under the hero.
CD.stats = [
  { n: "25+", l: "Penetration tests" },
  { n: "7+", l: "Findings reported & retested" },
  { n: "Top 1%", l: "TryHackMe global" },
  { n: "10+", l: "Certifications" },
  { n: "5.0", l: "Upwork client rating" }
];

// Newest first. now: true marks a current role.
CD.experience = [
  { when: "May 2025 – now", now: true, role: "Cyber Security Specialist (VAPT)", org: "CodemanBD", type: "Remote, part-time, project-based",
    points: ["25+ penetration tests, mostly web applications, plus API and network testing",
             "7+ vulnerabilities reported to development teams, each with reproduction steps, a risk rating and a fix",
             "Retested after every fix to confirm it worked"] },
  { when: "Jul 2026 – now", now: true, role: "Freelance SaaS Penetration Tester", org: "Upwork", type: "Remote",
    points: ["Web app and API test of a pre-launch SaaS platform, 5.0 client rating",
             "Authentication, authorization, injection, API and configuration testing against the OWASP Top 10, scored with CVSS v3.1",
             "A sanitised version of the report is public, with the client's permission"] },
  { when: "Sep 2026 – now", now: true, role: "Beta Testing Committee Member", org: "EC-Council (CCT)", type: "Remote, 3-year term",
    points: ["Validate exam items, scenario-based questions and assessment accuracy before release",
             "Give structured feedback to EC-Council's product and curriculum teams"] },
  { when: "Jan – Mar 2025", now: false, role: "Cyber Security Analyst Intern", org: "SecureByte (now ResearchSec)", type: "Remote",
    points: ["Hands-on offensive security training: recon, enumeration, vulnerability identification, exploitation and validation in authorized labs"] }
];

// verify: the official verification link. Leave "" until you have it; the card then shows no Verify row.
CD.certs = [
  { name: "Certified Ethical Hacker (Master)", issuer: "EC-Council", date: "Oct 2026", verify: "" },
  { name: "AWS Certified Solutions Architect – Associate", issuer: "Amazon Web Services", date: "Nov 2026", verify: "" },
  { name: "AWS Certified Cloud Practitioner", issuer: "Amazon Web Services", date: "Nov 2026", verify: "" },
  { name: "Certified Cybersecurity Technician (CCT)", issuer: "EC-Council", date: "Apr 2026", verify: "" },
  { name: "Certified Ethical Hacker (CEH)", issuer: "EC-Council", date: "Apr 2026", verify: "" },
  { name: "ISO/IEC 27001:2022 Lead Auditor", issuer: "", date: "", verify: "" },
  { name: "Certified Red Team Operations Management (CRTOM)", issuer: "", date: "", verify: "" },
  { name: "Microsoft Cybersecurity Analyst", issuer: "Microsoft", date: "Mar 2025", verify: "" },
  { name: "Google Cybersecurity Certificate", issuer: "Google", date: "Jan 2025", verify: "" },
  { name: "TryHackMe: SOC Level 1 and Jr Penetration Tester", issuer: "TryHackMe", date: "", verify: "" }
];

// TryHackMe numbers shown on the Labs section. Update "asOf" when you change them.
CD.thm = {
  asOf: "3 Dec 2026",
  stats: [
    { n: "Top 1%", l: "Global rank" },
    { n: "398", l: "Rooms completed" },
    { n: "54", l: "Badges" },
    { n: "500", l: "Day streak" }
  ],
  paths: ["Jr Penetration Tester", "SOC Level 1"]
};
