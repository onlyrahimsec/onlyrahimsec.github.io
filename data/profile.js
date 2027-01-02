// PUBLIC data. Everything in data/*.js is visible to anyone who opens the site.
// Edit these files to update the portfolio. No build step: save, commit, done.
window.CD = window.CD || {};

CD.profile = {
  name: "Md Rahim Rahman",
  handle: "Rahimsec",
  role: "Penetration Tester",
  // The line under the name writes these one after another. Keep the first one equal to role.
  roles: ["Penetration Tester", "Web, API & Cloud Security", "Ethical Hacker", "VAPT Specialist"],
  headline: "Penetration Tester | Web, API & Cloud Security",
  status: "Open to full-time pentest roles",
  location: "Dhaka, Bangladesh",
  email: "onlyrahimsec@gmail.com",
  lead: "I test web applications and APIs: finding the weaknesses before attackers do, then helping development teams fix them properly.",
  // Put a PDF in assets/resume/ and set its path here, e.g. "assets/resume/Md_Rahim_Rahman_Resume.pdf".
  // While this is empty, every Resume button is hidden.
  resume: "assets/resume/Md_Rahim_Rahman_Resume.pdf",
  startDate: "2026-11-22",   // Day 1 of the 90-day Career Crackerz challenge
  challenge: "Career Crackerz (Programming Hero)",
  links: [
    { label: "LinkedIn", url: "https://linkedin.com/in/rahimsec" },
    { label: "GitHub", url: "https://github.com/onlyrahimsec" },
    { label: "Medium", url: "https://medium.com/@rahimsec0" },
    { label: "TryHackMe", url: "https://tryhackme.com/p/rahimsec" }
  ],
  about: [
    "I've completed <b>25+ penetration tests</b> on web applications, APIs and SaaS products, and reported <b>7+ vulnerabilities</b> to development teams, each with reproduction steps, a risk rating and a fix, then retested to confirm the fix worked.",
    "I pay particular attention to <b>broken access control</b>. That focus led me to build <b>NoiseDiff</b>, an open-source tool for testing it in APIs, and to write up the access control labs I've solved.",
    "Outside client work I practise daily on TryHackMe (top 1%, a 528-day streak) and PortSwigger Academy, compete in CTFs (73rd of 1,071 at Hack The Holidays 2026), and serve on EC-Council's CCT Beta Testing Committee."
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

// The last step of the experience section.
CD.next = { role: "Full-time penetration tester", note: "Remote, hybrid or on-site." };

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
    points: ["Hands-on offensive security training: recon, enumeration, vulnerability identification, exploitation and validation in authorized labs",
             "Best Intern, ranked 6th of 256"] }
];

// id: the credential ID shown on the card. verify: the official verification link.
// img, w, h: the certificate picture (assets/certs/) and its size. Without img, a plain plate with the name is shown.
// Industry certifications: the big gallery, and the number the blocks spell out.
CD.certs = [
  { name: "Certified Ethical Hacker (Master)", issuer: "EC-Council", date: "Oct 2026", id: "ECC8423165097",
    verify: "https://aspen.eccouncil.org/VerifyBadge?type=certification&a=OdQFCd1Ch0rb2jBHx/RxZer2JWYPNLdJQi7/v2prSAQ=",
    img: "assets/certs/ceh-master.webp", w: 1056, h: 1360 },
  { name: "AWS Certified Solutions Architect – Associate", issuer: "Amazon Web Services", date: "Nov 2026", id: "f65d7cfa8553402880e12d04a767bdc6",
    verify: "https://cp.certmetrics.com/amazon/en/public/verify/credential/f65d7cfa8553402880e12d04a767bdc6",
    img: "assets/certs/aws-saa.webp", w: 1100, h: 845 },
  { name: "AWS Certified Cloud Practitioner", issuer: "Amazon Web Services", date: "Nov 2026", id: "e61f774781da4fd88ed878b2200d4d63",
    verify: "https://cp.certmetrics.com/amazon/en/public/verify/credential/e61f774781da4fd88ed878b2200d4d63",
    img: "assets/certs/aws-clf.webp", w: 1100, h: 845 },
  { name: "Certified Ethical Hacker (Practical)", issuer: "EC-Council", date: "Oct 2026", id: "ECC8026193754",
    verify: "https://aspen.eccouncil.org/VerifyBadge?type=certification&a=y30nBxCOnEjkBCGT6t0lPBLJsmdw2r1AI7Cd4/IrHLw=",
    img: "assets/certs/ceh-practical.webp", w: 1055, h: 1360 },
  { name: "Certified Ethical Hacker (CEH)", issuer: "EC-Council", date: "Apr 2026", id: "ECC5710986423",
    verify: "https://aspen.eccouncil.org/VerifyBadge?type=certification&a=8Je/sQkHHkx4535G6XpM8O2EJjqBt5i2+jaT5iP9zV4=",
    img: "assets/certs/ceh.webp", w: 1213, h: 936 },
  { name: "Certified Cybersecurity Technician (CCT)", issuer: "EC-Council", date: "Apr 2026", id: "ECC8231047569",
    verify: "https://aspen.eccouncil.org/VerifyBadge?type=certification&a=hKz236OdcBjSwo6EcRzl42b6PDcm5FfryQTglggWntI=",
    img: "assets/certs/cct.webp", w: 1215, h: 938 }
];

// Guided learning, pathways and CTFs: the two moving rows. Without a verify link, a click opens the picture.
CD.paths = [
  { name: "Hack The Holidays CTF 2026, 73rd of 1,071", issuer: "Peshawar Pentesters", date: "Dec 2026", id: "HTH26-SJRV-GNPE",
    verify: "https://peshawarpentesters.org/verify?id=HTH26-SJRV-GNPE",
    img: "assets/certs/hack-the-holidays-2026.webp", w: 1240, h: 877 },
  { name: "BCS CTF 2026, global rank #94", issuer: "Bangladesh Computer Society", date: "Sep 2026", id: "BCS-CTF-2026-5bPCHdgEhfnm5HAi", verify: "",
    img: "assets/certs/bcs-ctf-2026.webp", w: 1240, h: 877 },
  { name: "TryHackMe: Advent of Cyber 2026 Side Quest, all 10 rooms", issuer: "TryHackMe", date: "Jan 2027", id: "THM-IS1VYRDW5N", verify: "",
    img: "assets/certs/thm-side-quest-2026.webp", w: 1020, h: 620 },
  { name: "TryHackMe: Advent of Cyber 2026", issuer: "TryHackMe", date: "Jan 2027", id: "THM-5MEJJIXB2Y", verify: "",
    img: "assets/certs/thm-advent-of-cyber-2026.webp", w: 1020, h: 620 },
  { name: "ISO/IEC 27001:2022 Lead Auditor", issuer: "Mastermind", date: "Jul 2025", id: "kjrehrdubu",
    verify: "https://learn.mastermindassurance.com/certificates/kjrehrdubu",
    img: "assets/certs/iso-27001-la.webp", w: 1240, h: 876 },
  { name: "Certified Red Team Operations Management (CRTOM)", issuer: "Red Team Leaders", date: "Dec 2025", id: "ad7e05f4bad5cc14",
    verify: "https://courses.redteamleaders.com/exam-completion/ad7e05f4bad5cc14",
    img: "assets/certs/crtom.webp", w: 464, h: 354 },
  { name: "TryHackMe: Jr Penetration Tester", issuer: "TryHackMe", date: "Apr 2026", id: "THM-TZR17CLOPN",
    verify: "https://tryhackme.com/certificate/THM-TZR17CLOPN",
    img: "assets/certs/thm-jr-pentester.webp", w: 1240, h: 878 },
  { name: "TryHackMe: SOC Level 1", issuer: "TryHackMe", date: "Feb 2026", id: "THM-CZBOW9AJ9H",
    verify: "https://tryhackme.com/certificate/THM-CZBOW9AJ9H",
    img: "assets/certs/thm-soc-l1.webp", w: 1240, h: 878 },
  { name: "CCNA: Introduction to Networks", issuer: "Cisco", date: "Sep 2025", id: "",
    verify: "https://www.credly.com/badges/394038b6-0b66-479c-b0c2-5a1f46f715d8/linked_in_profile",
    img: "assets/certs/ccna-itn.webp", w: 1240, h: 826 },
  { name: "Google Cybersecurity Certificate", issuer: "Google", date: "Jan 2025", id: "Z2E2H8NPOYMP",
    verify: "https://www.coursera.org/account/accomplishments/specialization/Z2E2H8NPOYMP",
    img: "assets/certs/google-cyber.webp", w: 1240, h: 958 },
  { name: "Microsoft Cybersecurity Analyst", issuer: "Microsoft", date: "Apr 2025", id: "J03MKQ6SPV7H",
    verify: "https://www.coursera.org/account/accomplishments/specialization/J03MKQ6SPV7H",
    img: "assets/certs/microsoft-cyber.webp", w: 1240, h: 958 },
  { name: "Gemini Certified Educator", issuer: "Google for Education", date: "Oct 2025", id: "", verify: "",
    img: "assets/certs/gemini-educator.webp", w: 1240, h: 958 },
  { name: "cPanel Professional Certification", issuer: "cPanel University", date: "Jul 2025", id: "7d0213e5-427b-4609-b2f2-4a8043be7690", verify: "",
    img: "assets/certs/cpanel-pro.webp", w: 1240, h: 876 },
  { name: "TryHackMe: Pre Security", issuer: "TryHackMe", date: "Aug 2025", id: "THM-KAHDTAQ7RG",
    verify: "https://tryhackme.com/certificate/THM-KAHDTAQ7RG",
    img: "assets/certs/thm-pre-security.webp", w: 1240, h: 878 }
];

// TryHackMe numbers shown on the Labs section. Update "asOf" when you change them.
CD.thm = {
  asOf: "31 Dec 2026",
  stats: [
    { n: "Top 1%", l: "Global rank 5,671" },
    { n: "444", l: "Rooms completed" },
    { n: "56", l: "Badges" },
    { n: "528", l: "Day streak" }
  ],
  paths: ["Jr Penetration Tester", "SOC Level 1"]
};

// CTF results, shown under the TryHackMe numbers on the Labs section. Best or newest first; three fit on one line.
CD.ctfs = [
  { n: "73rd", of: "of 1,071", name: "Hack The Holidays CTF 2026", note: "3-hour web CTF with players from 92 countries: 8 challenges solved, 2,275 points." },
  { n: "#94", of: "global rank", name: "BCS CTF 2026", note: "48-hour international CTF, played as a one-person team." },
  { n: "10/10", of: "rooms", name: "Advent of Cyber 2026: Side Quest", note: "Every room of TryHackMe's harder December track solved, 810 XP." }
];
