# Just Throw a Party

"Pick a vibe. We did the rest." A party-planning site that sells ideas only: a generated invitation, a menu, a shopping list and a to-do.

## Product decisions (do not reopen without asking)
- 7 worlds (Italian, Greek, Disco, Café, Garden, Pink Champagne (replaced Wine Tasting), Old Hollywood Night; ids and page names still say wine and coquette). The world shows through colour only, never through doodles or polaroids.
- The budget chosen in step 2 drives the menu. Allergies and special food needs are always on the page as a row; the details are collapsed by default.
- One cost number. One WhatsApp button. No RSVP. No task tracking (no checkboxes on to-dos or shopping).
- Guest page: chip-in only if the host switched it on.
- Snacks mode = Snacks + Drinks only (own dishes and menu card follow). A change started from the finished plan returns straight to it ("Back to my plan"). The plan page is finished before guests arrive: nothing is cooked at the party.
- Past parties lead to a "the day after" page (not built yet).

## Code
- React + Vite, hash routing. Dishes and ingredient pack sizes live in `data/table.json`.
- `design/` has the original canvas sources for reference only.
- State is in localStorage (`jtap2`, 3 h expiry) until there is a backend.

## Data and analytics
- Supabase holds worlds, dishes and events (`supabase/schema.sql`). Without env vars the site uses the bundled JSON in `data/` and still works.
- Own analytics in `src/lib/track.js`; admin page `#/admin` (magic-link login, `admins` table).

## Invitation and menu cards
- Designs are in `scripts/helpers-extra.js`: `DESIGNS` (invitations) and `MCARD` (menus); artwork without text in `public/media/inv-bg` and `public/media/menu-bg`. Every word on them is live: never bake wording into the artwork, and never name dishes in a fixed line (dishes change).
- `coquette-2` and `coquette-3` belong to the two pictures uploaded in the admin (`1798629904447.png`, `1798630303611.png`). A new upload gets a new file name: add it to `DESIGN_OF`, with cleaned artwork in `inv-bg`, or its words stay fixed.
- The host's own text is in `inv[lang][role]`: 0 intro, 1 party name, 2 host, 3 short line. Name and short line also show on the menu; the name also goes to the calendar and WhatsApp.

## Admin = site (do not break this)
- One source: `data/table.json` plus the admin's edits in the Supabase table `content`, merged in `src/lib/content.js` and published as `window.__jtapC`. The admin and the site both read it. Never write a world's text, picture, colour, link, dish or list into a page or a script: add a field to the table and to `src/pages/AdminContent.jsx`.
- `scripts/live.mjs` is the last step of the page build: it swaps everything that belongs to a world for `{{ holes }}` and stops the build when an anchor is missing.
- Empty or turned off (`off_<category>`) = not on the site. The same function, `partShown`, decides for the admin label and for the page.
- Categories on the finished plan are rows (`cats`); a world's content for one is in the fields `<id>`, `<id>Img`, `<id>Pdf`, `<id>Link`. Pinterest sections (`sections`) are shared by all the worlds.
- `fullMeal` off = snacks only, also for saved plans. Table lists are `titems`. The text under the tags is written from the tags (`tagSentence`). Songs come from the Spotify embed, never from a list of ours.
- Bunting is coloured in the browser from `flag1..3` (`src/lib/bunting.js`).
- Invitations: the admin's three pictures, in order. A picture listed in `DESIGN_OF` (`scripts/helpers-extra.js`) gets live words; any other upload shows as it is, or with words where the admin says. Every design must have `g`, the world's sentence (`invLine`): it is on all the invitations.
- An open page follows the admin (other tab at once; other device on focus or the next page).
- After any change here run `python3 tests/qa/admin_sync.py`: it edits every field in every world and checks the site.

## Design port
- Pages are the canvas boards themselves: `design/canvas-sources/*.dc.html` -> `node scripts/build-pages.mjs` -> `src/dc/pages/` (generated, rerun after changing a board). `src/dc/runtime.jsx` interprets them. Images in `public/blob/`.
- All canvas boards are copied. The six `World<Name>` inspiration pages are generated from `WorldItalian2` (mood cards instead of photos until real photos exist).
- `scripts/build-pages.mjs` also applies small edits to the boards (date and place from the plan, no footer tagline, no "All vibes" in the nav). Change boards there, not in `src/dc/pages/`.
- Pages scale to the screen width (desktop boards 1440 wide, mobile boards 390 wide below 900 px); page changes cross-fade via the View Transitions API.
