// PUBLIC data. One entry per lab, newest first. featured: true puts it on the home page (keep it to 3).
// steps: the short version shown on the card. procedure: the full version on the lab's own page.
// images: optional screenshots in assets/labs/ or assets/projects/. writeup: link to a full write-up, if any.
CD.labs = [
  {
    id: "juice-shop-basket", featured: true,
    platform: "OWASP Juice Shop", vuln: "BOLA", level: "", date: "2026-12-13", status: "Confirmed",
    title: "Reading another user's basket",
    target: "GET /rest/basket/<id>",
    summary: "Juice Shop returns a shopping basket by its ID without checking that it belongs to the logged-in user, so one user can read another user's basket.",
    steps: ["Ran Juice Shop in Docker with two users, Alice and Bob",
            "Captured the traffic as a HAR file in DevTools",
            "Replayed Alice's basket request with Bob's token in NoiseDiff",
            "Bob received Alice's basket; no login got 401"],
    procedure: [
      { h: "Set up", p: "Ran OWASP Juice Shop in Docker on my own computer and registered two users, Alice (the owner) and Bob (the other user)." },
      { h: "Capture", p: "Logged in as Alice, used the app normally and saved the traffic from Chrome DevTools as a HAR file, then imported it into NoiseDiff." },
      { h: "First run: INVALID", p: "Both users got 304 Not Modified with an empty body, because my tool replayed the browser's cache headers (If-None-Match). The result was not a real answer from the server. I fixed this in NoiseDiff v0.3.1: cache headers are no longer replayed, and a 304 now explains the cause." },
      { h: "Second run: a mistake on my side", p: "A false 401: I had pasted a token split over three lines, the way DevTools copies it. I added this to my troubleshooting notes, and v0.3.2 now joins split lines and stops with a clear message." },
      { h: "Third run: the finding", p: "Alice's request to GET /rest/basket/<id>, replayed with Bob's token, returned Alice's basket. The same request with no login got 401, so the endpoint does check that someone is logged in, just not who. Five other endpoints were correctly marked as public data." }
    ],
    rootCause: "The endpoint checks authentication but not ownership: any logged-in user can request any basket ID.",
    fix: "Look up the basket from the logged-in user's session, or check that basket.owner equals the current user before returning it.",
    tools: ["Docker", "Chrome DevTools (HAR)", "NoiseDiff"],
    images: [],
    links: [{ label: "NoiseDiff on GitHub", url: "https://github.com/onlyrahimsec/noisediff" }]
  },
  {
    id: "crapi-vehicle-location", featured: true,
    platform: "OWASP crAPI", vuln: "BOLA", level: "", date: "2026-12-14", status: "Confirmed",
    title: "Another user's vehicle location",
    target: "GET /identity/api/v2/vehicle/<id>/location",
    summary: "crAPI returns a vehicle's location for any vehicle ID, along with the owner's email and name, without checking that the vehicle belongs to the caller.",
    steps: ["Ran crAPI in Docker with two users, Alice and Bob",
            "Took the vehicle location request from Alice's session",
            "Sent it with Bob's token through NoiseDiff",
            "Got Alice's location, email and name; confirmed with curl"],
    procedure: [
      { h: "Set up", p: "Ran OWASP crAPI in Docker on my own computer with two users, Alice (the owner) and Bob (the other user)." },
      { h: "Test", p: "Took Alice's request to GET /identity/api/v2/vehicle/<id>/location and ran it through NoiseDiff with Bob's token as the other identity." },
      { h: "Result", p: "Bob's token returned Alice's vehicle location, together with her email and name. NoiseDiff marked it likely BOLA." },
      { h: "Confirm by hand", p: "Repeated the request with curl, outside the tool, and got the same data. A tool only suggests; the curl request is the confirmation." }
    ],
    rootCause: "The endpoint trusts the vehicle ID in the URL and never checks that the vehicle belongs to the logged-in user. It also returns personal data (email, name) that the caller does not need.",
    fix: "Check vehicle ownership against the session before returning anything, and remove the owner's email and name from this response.",
    tools: ["Docker", "NoiseDiff", "curl"],
    images: [],
    links: [{ label: "NoiseDiff on GitHub", url: "https://github.com/onlyrahimsec/noisediff" }]
  },
  {
    id: "vampi-book", featured: true,
    platform: "VAmPI", vuln: "BOLA", level: "", date: "2026-12-09", status: "Confirmed & retested",
    title: "Reading another user's private book",
    target: "GET /books/v1/<title>",
    summary: "VAmPI, a deliberately vulnerable API, returns a book's owner and secret to any logged-in user. After switching it to secure mode, a retest confirmed the fix.",
    steps: ["Ran VAmPI in Docker with two users",
            "Requested Alice's book with Bob's token",
            "Got Alice's owner and secret fields",
            "Secure mode on, retest: fixed (404)"],
    procedure: [
      { h: "Set up", p: "VAmPI crashed on my newest Python (old SQLAlchemy and Werkzeug), so I stopped patching it and ran it in Docker, which carries the right library versions. Two users: Alice owns a book, Bob does not." },
      { h: "Capture", p: "Saved the traffic from Chrome DevTools as a HAR file and imported it into NoiseDiff: 18 requests across 3 endpoints." },
      { h: "Finding", p: "Alice's request to GET /books/v1/alicebook, replayed with Bob's token, returned her private fields $.owner and $.secret at a 100% match. Verdict: likely BOLA." },
      { h: "Retest", p: "Switched VAmPI to its secure mode and ran NoiseDiff's retest against the first run: 1 fixed, 2 still safe. The book endpoint now returns 404 to the other user." }
    ],
    rootCause: "The endpoint returns any book by title to any logged-in user, without checking that the caller owns it.",
    fix: "Return a book's private fields only to its owner, as VAmPI's secure mode does (it answers 404 to other users).",
    tools: ["Docker", "Chrome DevTools (HAR)", "NoiseDiff"],
    images: [
      { src: "assets/labs/vampi-har-import.png", w: 1221, h: 1400, cap: "The HAR capture imported into NoiseDiff: 18 requests across 3 endpoints, one flagged likely BOLA." },
      { src: "assets/projects/noisediff-finding.png", w: 740, h: 518, cap: "The finding: Bob's request returned Alice's $.owner and $.secret. Credentials are hidden." },
      { src: "assets/projects/noisediff-retest.png", w: 650, h: 563, cap: "The retest after secure mode: 1 fixed, 2 still safe." }
    ],
    links: [{ label: "NoiseDiff on GitHub", url: "https://github.com/onlyrahimsec/noisediff" },
            { label: "Case study (PDF)", url: "https://github.com/onlyrahimsec/noisediff/blob/main/docs/NoiseDiff_Case_Study.pdf" }]
  },
  {
    id: "ps-url-based-access-control",
    platform: "PortSwigger Academy", vuln: "Access control", level: "Practitioner", date: "2026-05-13", status: "Solved",
    title: "URL-based access control can be circumvented",
    target: "X-Original-URL header",
    summary: "A front-end blocks /admin by URL, but the back-end reads the X-Original-URL header instead, so the block can be walked around.",
    steps: ["GET /admin: Access Denied from the front-end",
            "GET / with X-Original-URL: /invalid gave 404",
            "Same request with X-Original-URL: /admin showed the panel",
            "Deleted carlos via /admin/delete in the header"],
    procedure: [
      { h: "Baseline", p: "Requested /admin directly and got a plain \"Access Denied\", which looked like it came from a front-end filter." },
      { h: "Header test", p: "In Burp Repeater, changed the request line to GET / and added X-Original-URL: /invalid. The server answered 404, which means the back-end was reading the header instead of the main URL." },
      { h: "Bypass", p: "Kept GET / and changed the header to X-Original-URL: /admin. The admin panel was rendered." },
      { h: "Delete", p: "Sent the main URL /?username=carlos with X-Original-URL: /admin/delete. The user carlos was deleted and the lab was solved." }
    ],
    rootCause: "The front-end and the back-end decide which URL is being requested in two different ways. The front-end checks the request line; the back-end trusts the X-Original-URL header.",
    fix: "Make the access check in the back-end itself, and strip or ignore X-Original-URL and X-Rewrite-URL from client requests.",
    tools: ["Burp Suite (Repeater)"],
    images: [], writeup: "https://medium.com/@rahimsec0/portswigger-lab-broken-access-control-url-based-access-control-can-be-circumvented-writeup-6920a23aafa1", links: []
  },
  {
    id: "ps-role-modified-in-profile",
    platform: "PortSwigger Academy", vuln: "Access control", level: "Apprentice", date: "2026-05-11", status: "Solved",
    title: "User role can be modified in user profile",
    target: "POST change-email, JSON roleid",
    summary: "The update-email request accepts extra fields, including the user's role ID, so a normal user can make themselves an admin.",
    steps: ["Logged in as wiener and updated the email",
            "Sent the request to Repeater; the response showed \"roleid\": 1",
            "Added \"roleid\": 2 to the JSON body",
            "Got 200 OK and an Admin panel link; deleted carlos"],
    procedure: [
      { h: "Explore", p: "Logged in as wiener and used the update-email feature." },
      { h: "Intercept", p: "Intercepted the Update Email request in Burp Suite and sent it to Repeater. The response returned the user's details as JSON, including \"roleid\": 1." },
      { h: "Modify", p: "Added \"roleid\": 2 to the JSON body of the POST request, below the email field. The server returned 200 OK." },
      { h: "Use it", p: "Refreshed the account page, found the new Admin panel link, and used it to delete carlos." }
    ],
    rootCause: "The server copies every field from the request into the user record (mass assignment), including the role.",
    fix: "Accept only the fields the form is meant to change (here, just the email) and never take a role from the client.",
    tools: ["Burp Suite (Proxy, Repeater)"],
    images: [], writeup: "https://medium.com/@rahimsec0/portswigger-lab-broken-access-control-user-role-can-be-modified-in-user-profile-writeup-24efc48b2718", links: []
  },
  {
    id: "ps-role-request-parameter",
    platform: "PortSwigger Academy", vuln: "Access control", level: "Apprentice", date: "2026-05-11", status: "Solved",
    title: "User role controlled by request parameter",
    target: "Cookie: Admin=false",
    summary: "The app decides who is an admin from a cookie the browser sends, so changing it to true gives admin access.",
    steps: ["Logged in as wiener:peter with Burp running",
            "Found Admin=false in the Cookie header",
            "Changed it to Admin=true in Burp Proxy",
            "Opened /admin and deleted carlos"],
    procedure: [
      { h: "Explore", p: "Logged in with the normal user credentials wiener:peter and watched the HTTP requests in Burp Suite." },
      { h: "Spot it", p: "Found Admin=false in the Cookie header: a sign that the server trusts the browser to say what role the user has." },
      { h: "Change it", p: "Intercepted a request in Burp Proxy, changed Admin=false to Admin=true and forwarded it. The server accepted it and showed an Admin panel link." },
      { h: "Use it", p: "Opened the admin panel at /admin and deleted carlos, intercepting that request to confirm Admin=true was still being sent. The lab was solved." }
    ],
    rootCause: "The role lives in a value the user controls. Anything the client sends can be changed.",
    fix: "Keep the user's role on the server (in the session or database) and check it there on every admin request.",
    tools: ["Burp Suite (Proxy)"],
    images: [], writeup: "https://medium.com/@rahimsec0/portswigger-lab-broken-access-control-user-role-controlled-by-request-parameter-writeup-74c76fb1c950", links: []
  },
  {
    id: "ps-unpredictable-admin-url",
    platform: "PortSwigger Academy", vuln: "Access control", level: "Apprentice", date: "2026-05-09", status: "Solved",
    title: "Unprotected admin functionality with unpredictable URL",
    target: "Admin path leaked in page source",
    summary: "The admin panel has a random-looking URL instead of a login check, and that URL is written in the page's own JavaScript.",
    steps: ["No admin link on the home page",
            "Viewed the page source (Ctrl + U)",
            "Found the admin path in a JavaScript variable",
            "Opened it with no login and deleted carlos"],
    procedure: [
      { h: "Look", p: "The home page had no admin button." },
      { h: "Read the source", p: "Opened View Page Source (Ctrl + U) and searched it for links and scripts." },
      { h: "Find the path", p: "A JavaScript variable held a random-looking string that led to the admin path." },
      { h: "Use it", p: "Opened that path in the browser. The admin panel asked for no password and made no admin check. Deleted carlos and the lab was solved." }
    ],
    rootCause: "A hidden URL is not access control. The path was sent to every visitor in the page's JavaScript.",
    fix: "Protect the admin panel with a real role check on the server, and do not send admin-only paths to normal users.",
    tools: ["Browser (view source)"],
    images: [], writeup: "https://medium.com/@rahimsec0/portswigger-lab-broken-access-control-unprotected-admin-functionality-with-unpredictable-url-942676836b6d", links: []
  },
  {
    id: "ps-unprotected-admin",
    platform: "PortSwigger Academy", vuln: "Access control", level: "Apprentice", date: "2026-05-09", status: "Solved",
    title: "Unprotected admin functionality",
    target: "/robots.txt → /administrator-panel",
    summary: "robots.txt names the admin panel, and the panel has no access check at all.",
    steps: ["Checked /robots.txt for hidden paths",
            "Found Disallow: /administrator-panel",
            "Opened it: full user management, no login",
            "Deleted carlos"],
    procedure: [
      { h: "Recon", p: "Opened /robots.txt to look for paths the site did not want indexed." },
      { h: "Find", p: "The file listed /administrator-panel." },
      { h: "Open", p: "Browsed to /administrator-panel and found a dashboard with user management, with no login or role check." },
      { h: "Use it", p: "Clicked Delete next to the user carlos, which solved the lab." }
    ],
    rootCause: "The admin panel has no access check, and robots.txt tells everyone where it is.",
    fix: "Require an admin role on the server for every admin page and action. Do not list sensitive paths in robots.txt.",
    tools: ["Browser"],
    images: [], writeup: "https://medium.com/@rahimsec0/portswigger-lab-broken-access-control-unprotected-admin-functionality-writeup-0d0b7e816da0", links: []
  }
];
