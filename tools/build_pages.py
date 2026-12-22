"""Make a small index.html for every page of the portfolio, so a direct visit to an address like
/lab/vampi-book or /skills works on GitHub Pages (status 200) and shows the right title in link previews.

Run it from the repo folder after adding or renaming a lab or project, or after editing index.html:
    python tools/build_pages.py
It also writes 404.html, which catches any address that has no folder yet."""
import html, os, re, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://onlyrahimsec.github.io"
shell = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()


def entries(path, title_key):
    """Read id, title and summary of each entry in a data file (simple, matches how the files are written)."""
    text = open(os.path.join(ROOT, "data", path), encoding="utf-8").read()
    out = []
    for block in re.split(r"\n  \{\s*\n", text)[1:]:
        get = lambda k: (re.search(r'\b' + k + r':\s*"((?:[^"\\]|\\.)*)"', block) or [None, ""])[1]
        if get("id"):
            out.append((get("id"), get(title_key).replace('\\"', '"'), get("summary").replace('\\"', '"')))
    return out


def page(path, title, desc, canonical=None):
    full = title + " · Md Rahim Rahman · Penetration Tester"
    url = SITE + "/" + (canonical or path).rstrip("/")
    t, d = html.escape(full, quote=True), html.escape(desc, quote=True)
    s = shell
    s = re.sub(r"<title>.*?</title>", "<title>" + t + "</title>", s, count=1)
    s = re.sub(r'(<meta name="description" content=")[^"]*', r"\g<1>" + d, s, count=1)
    s = re.sub(r'(<link rel="canonical" href=")[^"]*', r"\g<1>" + url, s, count=1)
    s = re.sub(r'(<meta property="og:url" content=")[^"]*', r"\g<1>" + url, s, count=1)
    for k in ('property="og:title"', 'name="twitter:title"'):
        s = re.sub(r'(<meta ' + k + r' content=")[^"]*', r"\g<1>" + t, s, count=1)
    for k in ('property="og:description"', 'name="twitter:description"'):
        s = re.sub(r'(<meta ' + k + r' content=")[^"]*', r"\g<1>" + d, s, count=1)
    os.makedirs(os.path.join(ROOT, path), exist_ok=True)
    open(os.path.join(ROOT, path, "index.html"), "w", encoding="utf-8").write(s)
    print("  /" + path)


SECTIONS = [("about", "About"), ("experience", "Experience"), ("projects", "Projects"), ("samples", "Work samples"),
            ("writeups", "Write-ups"), ("labs", "Labs"), ("skills", "Skills"), ("certifications", "Certifications"),
            ("learning", "Guided learning"), ("journey", "Journey"), ("contact", "Contact")]
HOME_DESC = re.search(r'<meta name="description" content="([^"]*)"', shell).group(1)

# start clean so removed labs or projects do not leave old pages behind
for d in [x for x, _ in SECTIONS] + ["lab", "project", "report"]:
    shutil.rmtree(os.path.join(ROOT, d), ignore_errors=True)

# each home-page section gets its own address, e.g. /skills
for slug, name in SECTIONS:
    page(slug + "/", name, HOME_DESC)
page("labs/all/", "Labs", "Labs I've solved: the target, the bug, the exact steps, the root cause and the fix.")
page("writeups/all/", "Write-ups", "Step-by-step write-ups of PortSwigger and TryHackMe labs.")
page("journey/log/", "Journey", "90 days, in public: one honest entry a day in the Career Crackerz challenge.")
page("report/", "Sample report", "A sanitised web application and API penetration test report, shared with the client's permission.")
for i, title, summary in entries("labs.js", "title"):
    page("lab/" + i + "/", title, summary)
projects = entries("projects.js", "name")
for i, name, summary in projects:
    page("project/" + i + "/", name, summary)
# old addresses of renamed projects still answer (the page script forwards them to the new address)
ALIASES = {"web3-scanner": "soltriage"}
for old, new in ALIASES.items():
    hit = [p for p in projects if p[0] == new]
    if hit:
        page("project/" + old + "/", hit[0][1], hit[0][2], canonical="project/" + new + "/")
open(os.path.join(ROOT, "404.html"), "w", encoding="utf-8").write(shell.replace('<meta name="theme-color"', '<meta name="robots" content="noindex">\n<meta name="theme-color"', 1))
print("  /404.html")
