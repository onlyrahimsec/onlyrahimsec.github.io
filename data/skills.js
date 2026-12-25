// status: Proven (certificate or client work) | Used | Learning | Planned
CD.skills = [
  { group: "Offensive security", items: [
    { name: "Web application penetration testing", status: "Proven", note: "25+ client tests at CodemanBD; OWASP Top 10 methodology" },
    { name: "API security testing", status: "Proven", note: "Client work (CodemanBD, Upwork)" },
    { name: "Manual exploitation and validation", status: "Proven", note: "Reproduction steps and PoC in every report" },
    { name: "Reconnaissance and enumeration", status: "Proven", note: "Client work and lab practice" },
    { name: "Vulnerability assessment and CVSS scoring", status: "Proven", note: "Risk ratings in reports" },
    { name: "Security reporting and retesting", status: "Proven", note: "Fix recommendations, retest to confirm" },
    { name: "Network testing and Active Directory", status: "Used", note: "Nmap, Metasploit, BloodHound in labs and some client work" },
    { name: "Red team operations", status: "Used", note: "CRTOM; lab practice" }
  ]},
  { group: "Tools", items: [
    { name: "Burp Suite Professional", status: "Proven", note: "Main web testing tool" },
    { name: "OWASP ZAP, Postman, Nikto", status: "Used", note: "" },
    { name: "Nmap, Wireshark", status: "Used", note: "" },
    { name: "Nessus, OpenVAS", status: "Used", note: "" },
    { name: "NoiseDiff (my own tool)", status: "Used", note: "BOLA testing on VAmPI, Juice Shop and crAPI" }
  ]},
  { group: "Cloud", items: [
    { name: "AWS architecture (IAM, S3, VPC, EC2)", status: "Proven", note: "Solutions Architect Associate and Cloud Practitioner, Nov 2026" },
    { name: "Cloud security testing and misconfiguration review", status: "Learning", note: "Next step after the AWS exams" }
  ]},
  { group: "Programming and systems", items: [
    { name: "Python, Bash, PowerShell", status: "Used", note: "Scripts and tooling" },
    { name: "Linux and Windows administration", status: "Used", note: "" },
    { name: "Docker", status: "Used", note: "SolTriage runs its engines in isolated containers" }
  ]},
  { group: "Web3 and AI security", items: [
    { name: "Smart contract analysis (Slither, Mythril)", status: "Used", note: "SolTriage, my open-source triage tool, benchmarked on SmartBugs Curated" },
    { name: "AI security", status: "Learning", note: "Community Vote Winner, #39 of the global Top 100 in TryHackMe's AI Security L1 community vote" }
  ]},
  { group: "Planned", items: [
    { name: "Burp Suite Certified Practitioner (BSCP)", status: "Planned", note: "Goal; PortSwigger Academy practice" },
    { name: "Cloud security specialisation", status: "Planned", note: "To decide: next certificate after the job search" }
  ]}
];
