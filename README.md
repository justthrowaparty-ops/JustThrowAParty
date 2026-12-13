# Just Throw a Party

`npm install`, then `npm run dev`. Product notes in `CLAUDE.md`, dish schema in `docs/dish-schema.md`.

## Go live (all free tiers)

### 1. Database and login: Supabase
1. supabase.com -> New project (any region near you).
2. SQL Editor -> paste `supabase/schema.sql` -> Run.
3. In the same editor run: `insert into admins (email) values ('YOUR EMAIL');`
4. Project Settings -> API: copy **Project URL** and the **anon public** key (both are safe to expose).
5. Authentication -> URL Configuration: set Site URL to your live address (step 2 below).

### 2. Hosting: Vercel
1. vercel.com -> Add New Project -> import this GitHub repo.
2. Environment variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from step 1.4.
3. Deploy. Every push to `main` redeploys.

### 3. Fill the database
Open `<your site>/#/admin`, sign in with the email link, then Worlds -> "Upload the built-in worlds and dishes".
After that, new worlds and dishes are added from the admin page and appear on the site immediately.

## Analytics (built in, free)
No cookies and no personal data; typed text is never recorded. Every click on a button or link, every page view and every world pick is stored in the `events` table. The admin page shows visitors, drop-off between steps, the most clicked things and the worlds picked. Without a database, events queue in the browser only.
