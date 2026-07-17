# HOSTING.md — Deployment Plan

How to take CyberOps live. The app has three moving parts; each has a free tier
that comfortably covers a demo or small class.

| Part | Host | What it serves |
|------|------|----------------|
| **Frontend** (Next.js) | **Vercel** | The UI at `https://<you>.vercel.app` |
| **Backend** (FastAPI) | **Fly.io** | The API at `https://cyberops-api.fly.dev` |
| **Auth + Database** (Supabase) | **Supabase** | Sign-in (JWT) + Postgres |

```
Browser ──► Vercel (Next.js) ──► Fly.io (FastAPI) ──► Supabase Postgres
   │                                                        ▲
   └──────────── Supabase Auth (JWT) ──────────────────────┘
```

The frontend calls the backend at `NEXT_PUBLIC_API_URL`; the backend verifies
Supabase JWTs and reads/writes Supabase Postgres. This plan assumes
**CONNECT.md is already done** (Supabase project created, `DATABASE_URL` and
`SUPABASE_URL` known, schema migrated + seeded). If not, do that first.

---

## 0. Pre-flight checklist

- [ ] `CONNECT.md` completed — Supabase project live, DB migrated (`alembic upgrade head`) and seeded (`python seed.py`).
- [ ] `git branch` merged/ready: deploy runs off **`main`**, so merge `relaunch/cyberops` → `main` when you're ready to ship.
- [ ] Accounts: [Vercel](https://vercel.com), [Fly.io](https://fly.io) (install `flyctl`).
- [ ] Decide the two public URLs up front — you need each side's URL to configure the other (CORS + API base + Supabase redirect).

> **Chicken-and-egg tip:** deploy the **backend first** to learn its URL, then
> deploy the frontend with that URL, then come back and set the backend's
> `CORS_ORIGINS` to the frontend URL. Detailed below.

---

## 1. Backend → Fly.io

Config already lives in `backend/fly.toml` (app name `cyberops-api`, region
`sin`, health check on `/health`, `AUTO_CREATE_TABLES=false`). Fly builds via
the Paketo Python buildpack — the `Dockerfile` is not used for Fly.

```bash
cd backend

# 1. One-time: create the Fly app (edit `app = "..."` in fly.toml first if the
#    name is taken). --no-deploy so we can set secrets before the first boot.
flyctl launch --no-deploy

# 2. Set the runtime secrets (never commit these):
flyctl secrets set \
  DATABASE_URL="postgresql://postgres:PASSWORD@db.<project>.supabase.co:5432/postgres" \
  SUPABASE_URL="https://<project>.supabase.co"
#   Add SUPABASE_JWT_SECRET=... ONLY if your Supabase project is legacy HS256.

# 3. Apply migrations against the production DB BEFORE the new code boots.
#    (Run locally with DATABASE_URL pointed at prod, or from any machine.)
alembic upgrade head

# 4. Ship it.
flyctl deploy
```

**Notes**
- Use the **Direct connection / Session pooler (port 5432)** URL, *not* the
  transaction pooler (6543) — asyncpg needs prepared statements. (Same rule as
  CONNECT.md.)
- `CORS_ORIGINS` in `fly.toml` defaults to a placeholder. Leave it for now; you
  set it in **step 3** once you know the Vercel URL. Override without editing
  the file via `flyctl secrets set CORS_ORIGINS="https://<you>.vercel.app"`.
- Verify: `curl https://cyberops-api.fly.dev/health` → `{"status":"ok"}` (or
  open it in a browser). A protected route should return `401` when unauthenticated.

---

## 2. Frontend → Vercel

```
1. Vercel → Add New Project → import the GitHub repo.
2. Framework preset: Next.js.  Root Directory: `frontend`.
3. Environment Variables (Production):
     NEXT_PUBLIC_SUPABASE_URL       = https://<project>.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY  = <anon public key>
     NEXT_PUBLIC_API_URL            = https://cyberops-api.fly.dev
4. Deploy.  Vercel gives you https://<you>.vercel.app
```

`frontend/src/lib/api.ts` reads `NEXT_PUBLIC_API_URL` (falls back to
`http://127.0.0.1:8000` for local dev), so the production build points at Fly
as long as that var is set at build time.

---

## 3. Wire the two sides together (post-deploy)

Once both URLs exist, close the loop:

1. **Backend CORS** → allow the frontend origin:
   ```bash
   flyctl secrets set CORS_ORIGINS="https://<you>.vercel.app" -a cyberops-api
   ```
   (Multiple origins: comma-separate. Restarts the app.)
2. **Supabase auth redirects** → Supabase → Authentication → URL Configuration:
   - **Site URL**: `https://<you>.vercel.app`
   - **Redirect URLs**: add `https://<you>.vercel.app/**` (keep
     `http://localhost:3000/**` for local dev). OAuth returns to `/auth/callback`.
3. **Google OAuth** (if enabled): add the production callback
   `https://<project>.supabase.co/auth/v1/callback` in Google Cloud (already
   there if you did CONNECT.md; no per-frontend change needed since the callback
   is Supabase's domain).

---

## 4. Continuous deployment (already wired)

`.github/workflows/deploy.yml` auto-deploys the **backend** to Fly on every push
to `main` — but it's **gated off** until you opt in:

1. GitHub repo → **Settings → Secrets and variables → Actions**:
   - **Variables** tab: add `DEPLOY_ENABLED = true`.
   - **Secrets** tab: add `FLY_API_TOKEN` (from `flyctl tokens create deploy`).
2. Push to `main` → the workflow runs `flyctl deploy --config backend/fly.toml`.

Until `DEPLOY_ENABLED=true`, the job is skipped (safe default). **Migrations are
not run by CI** — apply `alembic upgrade head` yourself before a
schema-changing deploy (or add a release step later).

The **frontend** redeploys automatically via Vercel's own GitHub integration on
every push to `main` — no workflow needed.

---

## 5. Secrets & env var reference

| Variable | Where | Value |
|----------|-------|-------|
| `DATABASE_URL` | Fly secret | `postgresql://postgres:…@db.<project>.supabase.co:5432/postgres` |
| `SUPABASE_URL` | Fly secret | `https://<project>.supabase.co` |
| `SUPABASE_JWT_SECRET` | Fly secret | *legacy HS256 projects only* |
| `CORS_ORIGINS` | Fly secret/env | `https://<you>.vercel.app` |
| `FLY_API_TOKEN` | GitHub secret | `flyctl tokens create deploy` |
| `DEPLOY_ENABLED` | GitHub variable | `true` to enable CD |
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel env | `https://<project>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Vercel env | Supabase anon public key |
| `NEXT_PUBLIC_API_URL` | Vercel env | `https://cyberops-api.fly.dev` |

Nothing else is required — no OpenAI/AI keys, analytics, Redis, or storage.

---

## 6. Cost & scaling notes

- **Fly free allowance** covers one `shared-cpu-1x` / 256–512 MB machine.
  `fly.toml` sets `auto_stop_machines = true` and `min_machines_running = 0`,
  so the API scales to zero when idle (first request after idle has a cold-start
  of a few seconds).
- **Vercel Hobby** is free for personal/non-commercial use.
- **Supabase free tier** pauses a project after ~1 week of inactivity — the
  original outage that started this relaunch. For anything you want to keep
  live, hit it periodically or upgrade.

---

## 7. Rollback

- **Backend**: `flyctl releases -a cyberops-api` then
  `flyctl deploy --image <previous-release-image>` (or `flyctl releases rollback`).
- **Frontend**: Vercel → Deployments → pick a previous build → **Promote to Production**.
- **Database**: migrations are reversible (`alembic downgrade -1`), but a
  downgrade that drops a column loses its data — snapshot in the Supabase
  dashboard before destructive changes.

---

## 8. Known pre-deploy nits (optional cleanup)

- **Python version drift**: `backend/runtime.txt` pins 3.12.7, `backend/Dockerfile`
  uses 3.11-slim, and Fly builds via the Paketo buildpack (honours `runtime.txt`).
  These don't conflict at deploy time (Fly ignores the Dockerfile), but align
  them if you ever switch Fly to Dockerfile builds.
- **`AUTO_CREATE_TABLES=false`** is correct for prod — the schema is owned by
  Alembic now (`alembic upgrade head` builds it from `0000_baseline`).
