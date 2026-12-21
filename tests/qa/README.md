# QA automation
`python3 tests/qa/qa.py [base_url]` (default http://localhost:4173, run `npx vite build && npx vite preview --port 4173` first).
Needs Python Playwright. Runs all pages, the full 7-world x meal/snacks flow, budget/guest cost, invitation share, hover menus, on desktop (1440) and phone (390, iPhone UA). Writes `report.md`.
