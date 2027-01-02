# RahimSec Portfolio

The portfolio of **Md Rahim Rahman (Rahimsec)**, penetration tester: web and API security.

**Live:** https://onlyrahimsec.github.io

A static site with no build step. Everything you see comes from the files in `data/`.

## What is on it

| Section | Where the content lives |
|---|---|
| Hero, the roles that type themselves, about, quick facts | `data/profile.js` (`CD.profile`, `roles` inside it) |
| Experience helix: work on one side, certificates on the other, oldest first | `data/profile.js` (`CD.experience`, `CD.next`; certificates come from the two lists below) |
| Projects, and a page per project | `data/projects.js`; the two home-page demos are in `assets/demos.js` |
| Work samples (report, case study, guide) | `data/samples.js`, covers in `assets/samples/` |
| Write-ups | `data/writeups.js` |
| Labs, and a page per lab with the full procedure | `data/labs.js`, screenshots in `assets/labs/` |
| TryHackMe numbers | `data/profile.js` (`CD.thm`) |
| CTF results, under the TryHackMe numbers | `data/profile.js` (`CD.ctfs`) |
| Skills | `data/skills.js` |
| Industry certifications (big gallery) | `data/profile.js` (`CD.certs`), pictures in `assets/certs/` |
| Guided learning, pathways and CTFs (two moving rows) | `data/profile.js` (`CD.paths`), pictures in `assets/certs/` |
| 90-day journey and the full log | `data/log.js` |
| Sanitised sample pentest report | `assets/sample-report/` |

## Pages

Clean addresses, no `#`:

| Address | Page |
|---|---|
| `/` | Home |
| `/about`, `/projects`, `/skills`, ... | Home, scrolled to that section (the menu uses these) |
| `/project/noisediff` | A project page |
| `/labs/all`, `/lab/<id>` | All labs, one lab |
| `/writeups/all` | All write-ups |
| `/journey/log` | The full 90-day log |
| `/report` | The sample report |

Each address has a small `index.html` in its folder so a direct visit works on GitHub Pages and shows the right title in link previews. `tools/build_pages.py` makes them. Run `python tools/build_pages.py` after adding or renaming a lab or project, or after editing `index.html`. Until then a new page still opens through `404.html`.

Old links still work: `Rahimsec_Career_Dashboard/` sends the old dashboard address here, and old `#report`, `#log`, `#skills`, `#/labs` style links open the right page.

## Common updates

- **New day in the challenge:** add an entry at the end of `data/log.js`.
- **New lab:** copy an entry in `data/labs.js`, give it a new `id`, fill in `steps` (short) and `procedure` (full). Put screenshots in `assets/labs/`. Set `featured: true` to show it on the home page (keep it to three). Then run `python tools/build_pages.py`.
- **New write-up:** add a line at the top of `data/writeups.js`. If it belongs to a lab, add `lab: "<lab id>"`.
- **New certificate:** put the picture in `assets/certs/` (WebP or JPG, about 1200 px wide), then add an entry to `CD.certs` (industry) or `CD.paths` (everything else) in `data/profile.js` with `img`, `w` and `h`. It joins the gallery and the experience helix by itself. Without a `verify` link, a click opens the picture.
- **After changing a script, a style or a data file:** raise the `?v=` number in `index.html` and run `python tools/build_pages.py`, so returning visitors get the new files at once.
- **Resume button:** put the PDF in `assets/resume/` and set `resume` in `data/profile.js`. While it is empty, the button is hidden.
- **TryHackMe link:** add it to `links` in `data/profile.js`.

## Motion

`assets/story.js` draws the 3D blocks (WebGL2, no library, about 10 KB compressed) and everything that follows the scroll. `assets/app.js` starts and stops it, types the role line, raises the section titles and locks the two Who I am cards together. With "reduce motion" turned on in the system, or without WebGL, the page shows the same content without the movement.

## Run locally

Run `python3 -m http.server 8000` in this folder and open `http://localhost:8000`.

## Rules

- Only true claims. Numbers must match LinkedIn and the resume.
- No client names, targets, findings or report details anywhere in the repo. One exception: `assets/sample-report/` holds a fully sanitised report that the client agreed could be used in my portfolio.
- Job-hunt material (applications, companies, contacts, notes) does not belong in this public repo. It lives in a separate private repo.
