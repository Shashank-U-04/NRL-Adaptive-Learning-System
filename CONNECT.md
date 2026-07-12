# CONNECT.md — External Services Setup

CyberOps ships **de-wired**: no live credentials are in the repo. It runs only
after you connect the services below. This is the complete list — nothing else
is required (no OpenAI/AI keys, no analytics, no Redis, no cloud storage).

| # | Service | Needed for | Cost |
|---|---------|-----------|------|
| 1 | **Supabase** | Auth (sign-up / sign-in / JWT) | Free tier fine |
| 2 | **PostgreSQL** | App database (users, sessions, progress, content) | Free tier fine |
| 3 | Fly.io + Vercel | Deployment *(optional, only to go live)* | Free tier fine |

When you have the values, put them in the files marked below and hand them to me
(or fill them yourself). Every blank in `.env`, `frontend/.env.local` maps to a
step here.

---

## 1. Supabase (Authentication) — REQUIRED

1. Create a project at <https://supabase.com/dashboard> → **New project**.
   Pick a region near your users; save the database password it shows you.
2. Go to **Project Settings → API** and copy:
   - **Project URL** → `https://<project>.supabase.co`
   - **Project API keys → `anon` `public`** → the anon key
3. **JWT verification — nothing to copy.** New Supabase projects sign user
   tokens with **asymmetric keys (ES256)**. The backend verifies them against
   your project's public JWKS automatically — it only needs `SUPABASE_URL`.
   You do **not** need to find or copy any "JWT secret".
   *(Legacy projects still on HS256: copy the shared secret from
   **JWT Keys → Legacy JWT Secret → Reveal** into `SUPABASE_JWT_SECRET` instead.
   The backend accepts either.)*

**Where the values go**
- `SUPABASE_URL` → `.env`  (Project URL from step 2)
- `NEXT_PUBLIC_SUPABASE_URL` → `frontend/.env.local`  (Project URL)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` → `frontend/.env.local`  (anon key from step 2)
- `SUPABASE_JWT_SECRET` → leave **blank** unless you're on legacy HS256.

### Google sign-in (optional)
1. In **Google Cloud Console** → **APIs & Services → Credentials → Create
   Credentials → OAuth client ID → Web application**.
2. Under **Authorized redirect URIs** add the **Callback URL** shown in
   Supabase's Google provider panel:
   `https://<project>.supabase.co/auth/v1/callback`
3. Copy the generated **Client ID** and **Client Secret** into
   **Supabase → Authentication → Providers → Google**, then flip
   **Enable Sign in with Google** ON and Save.
4. In **Supabase → Authentication → URL Configuration**, set **Site URL** to
   `http://localhost:3000` and add redirect URLs `http://localhost:3000/**`
   (plus your production URL later). The app redirects OAuth back to
   `/auth/callback`, which is already implemented.

---

## 2. PostgreSQL (Database) — REQUIRED

**Use your Supabase project's own Postgres — no separate account needed.**
Every Supabase project includes a full Postgres database.

1. In the Supabase dashboard top bar, click **Connect** → **ORMs** (or **URI**)
   and copy the connection string. Prefer the **Session pooler** or the
   **Direct connection** (port `5432`) — the *transaction* pooler (port `6543`)
   doesn't support the prepared statements asyncpg uses.
   It looks like `postgresql://postgres:PASSWORD@db.<project>.supabase.co:5432/postgres`.
   (`postgresql://` is auto-converted to the async driver at runtime.)
2. Put it in `.env`:  `DATABASE_URL=postgresql://postgres:PASSWORD@...:5432/postgres`
3. Create the schema and seed content (one time, from `backend/`):
   ```bash
   alembic upgrade head      # create tables
   python seed.py            # load topics, modules, questions
   ```

---

## 3. Deployment — OPTIONAL (only when going live)

### Backend → Fly.io
1. `cd backend && flyctl launch --no-deploy` (set the app name in `fly.toml`).
2. `flyctl secrets set DATABASE_URL=... SUPABASE_URL=...` (add `SUPABASE_JWT_SECRET=...` only if on legacy HS256)
3. Set `CORS_ORIGINS` in `fly.toml` to your real frontend URL.
4. In GitHub → repo **Settings → Variables**, set `DEPLOY_ENABLED = true` and add
   the `FLY_API_TOKEN` secret. Pushes to `main` then auto-deploy (`.github/workflows/deploy.yml`).

### Frontend → Vercel
1. Import the repo, root = `frontend/`.
2. Add env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `NEXT_PUBLIC_API_URL` (your deployed backend origin).

---

## Quick local start (after steps 1 + 2)

```bash
# backend
cd backend && uvicorn app.main:app --reload
# frontend (separate terminal)
cd frontend && npm run dev        # → http://localhost:3000
```

If `SUPABASE_JWT_SECRET` or `DATABASE_URL` is blank, the backend stops on start
with a message pointing back to this file — that's expected until you connect them.
