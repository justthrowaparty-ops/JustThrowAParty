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
- React + Vite, hash routing. `src/lib/engine.js` holds cost, menu, shopping and to-do logic. Dish data lives in `data/dishes/<world>.json` (schema: `docs/dish-schema.md`), ingredient pack sizes in `data/catalog.json`.
- `design/` has the original canvas sources for reference only.
- State is in localStorage (`jtap2`, 3 h expiry) until there is a backend.

## Data and analytics
- Supabase holds worlds, dishes and events (`supabase/schema.sql`). Without env vars the site uses the bundled JSON in `data/` and still works.
- Own analytics in `src/lib/track.js`; admin page `#/admin` (magic-link login, `admins` table).
- A world with no dishes shows "Menu coming soon" and cannot be picked.

## Invitation and menu cards
- Designs are in `scripts/helpers-extra.js`: `INVD` (invitations per world) and `MCARD` (menus); artwork without text in `public/media/inv-bg` and `public/media/menu-bg`. Every word on them is live: never bake wording into the artwork, and never name dishes in a fixed line (dishes change).
- The host's own text is in `inv[lang][role]`: 0 intro, 1 party name, 2 host, 3 short line. Name and short line also show on the menu; the name also goes to the calendar and WhatsApp.

## Table and admin (what the site reads)
- `data/table.json` (worlds, dishes, decor, ingredient `catalog`) plus admin edits in Supabase `content` is the single source. `src/lib/content.js` merges them and publishes `window.__jtapC`; the pages wait for it (App.jsx, max 2 s).
- Dishes: `src/lib/dishes.js` turns a world's live dishes (cost + type, not hidden) into the board's `DL`, `STEPS`, `CAT` and default menus per budget; `scripts/build-pages.mjs` (`dishPatch`) swaps the boards' Italian data for it. Snacks mode shows dishes tagged Snack or Starter, plus drinks. Pages that use it are rebuilt on every visit (`dynamic` in `src/dc/runtime.jsx`).
- Also live from the table: colour, Spotify, Shein, Pinterest link, world card picture, table photos, print files, extras and decor ideas on the plan page. Not live: bunting colours (pre-coloured pictures), invitations and menu card art (see the section above).

## Design port
- Pages are the canvas boards themselves: `design/canvas-sources/*.dc.html` -> `node scripts/build-pages.mjs` -> `src/dc/pages/` (generated, rerun after changing a board). `src/dc/runtime.jsx` interprets them. Images in `public/blob/`.
- All canvas boards are copied. The six `World<Name>` inspiration pages are generated from `WorldItalian2` (mood cards instead of photos until real photos exist). World-coloured bunting: `python3 scripts/recolor_bunting.py`.
- Dishes inside the pages come from the boards' own data; Supabase dishes are not wired into them yet.
- `scripts/build-pages.mjs` also applies small edits to the boards (date and place from the plan, no footer tagline, no "All vibes" in the nav). Change boards there, not in `src/dc/pages/`.
- Pages scale to the screen width (desktop boards 1440 wide, mobile boards 390 wide below 900 px); page changes cross-fade via the View Transitions API.
