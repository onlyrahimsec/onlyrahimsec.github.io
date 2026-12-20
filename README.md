# RahimSec Portfolio

The portfolio of **Md Rahim Rahman (Rahimsec)**, penetration tester: web and API security.

**Live:** https://onlyrahimsec.github.io

A static site with no build step. Everything you see comes from the files in `data/`.

## What is on it

| Section | Where the content lives |
|---|---|
| Hero, about, quick facts, number strip | `data/profile.js` (`CD.profile`, `CD.stats`) |
| Experience timeline | `data/profile.js` (`CD.experience`) |
| Projects, and a page per project | `data/projects.js` |
| Work samples (report, case study, guide) | `data/samples.js`, covers in `assets/samples/` |
| Write-ups | `data/writeups.js` |
| Labs, and a page per lab with the full procedure | `data/labs.js`, screenshots in `assets/labs/` |
| TryHackMe numbers | `data/profile.js` (`CD.thm`) |
| Skills | `data/skills.js` |
| Certifications, with verify links | `data/profile.js` (`CD.certs`) |
| 90-day journey and the full log | `data/log.js` |
| Sanitised sample pentest report | `assets/sample-report/` |

## Pages

| Link | Page |
|---|---|
| `#about`, `#projects`, `#labs`, ... | A section of the home page |
| `#/project/noisediff` | A project page |
| `#/labs`, `#/lab/<id>` | All labs, one lab |
| `#/writeups` | All write-ups |
| `#/journey` | The full 90-day log |
| `#/report` | The sample report |

Old dashboard links still work. `Rahimsec_Career_Dashboard/index.html` sends the old address (`onlyrahimsec.github.io/Rahimsec_Career_Dashboard/`) here, `#report` opens the report, `#log` opens the journey, and the removed job-hunt pages open the home page.

## Common updates

- **New day in the challenge:** add an entry at the end of `data/log.js`.
- **New lab:** copy an entry in `data/labs.js`, give it a new `id`, fill in `steps` (short) and `procedure` (full). Put screenshots in `assets/labs/`. Set `featured: true` to show it on the home page (keep it to three).
- **New write-up:** add a line at the top of `data/writeups.js`. If it belongs to a lab, add `lab: "<lab id>"`.
- **Verify link for a certificate:** set `verify` in `data/profile.js` (`CD.certs`). The Verify row appears by itself.
- **Resume button:** put the PDF in `assets/resume/` and set `resume` in `data/profile.js`. While it is empty, the button is hidden.
- **TryHackMe link:** add it to `links` in `data/profile.js`.

## Run locally

Run `python3 -m http.server 8000` in this folder and open `http://localhost:8000`.

## Rules

- Only true claims. Numbers must match LinkedIn and the resume.
- No client names, targets, findings or report details anywhere in the repo. One exception: `assets/sample-report/` holds a fully sanitised report that the client agreed could be used in my portfolio.
- Job-hunt material (applications, companies, contacts, notes) does not belong in this public repo. It lives in a separate private repo.
