# The Self Love App — Neon migration

Original interface copied from the app owner's Base44 project. All records start empty; no personal data is stored in this repository. React/Vite, Vercel Node.js functions, Neon Postgres and Google authentication via Auth.js. 

## Setup
1. Connect a new Neon Free database to the Vercel project using Storage → Neon integration. It should provide `DATABASE_URL`.
2. Create a Google OAuth web client, set the authorized redirect URI to `https://<your-vercel-domain>/api/auth/callback/google` and add the intended account as a test user if necessary.
3. Add Vercel environment variables `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_SECRET` (random 32+ bytes), `ALLOWED_EMAIL` (your personal Google account), and `DATABASE_URL`.
4. Redeploy. The server creates the wellness table and index on first authenticated request. Database access is scoped to the verified account and never exposed to the browser.
5. Verify sign-in, profile editing, entry CRUD, saved meals and fasting/timer sessions before relying on the app.

Local: npm install; npm run dev (UI only). Use vercel dev for full backend. No Base44/Supabase services required.
