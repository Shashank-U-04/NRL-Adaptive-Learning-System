"""
CyberOps — Application Configuration

All settings loaded from environment variables / .env file.
Supabase handles authentication; SUPABASE_JWT_SECRET is required at startup.
See CONNECT.md for how to provision the external services this app expects.
"""

import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env from project root  (backend/app/core/ → root is 4 levels up)
ROOT_DIR = Path(__file__).resolve().parent.parent.parent.parent
load_dotenv(ROOT_DIR / ".env")

# ── App ──────────────────────────────────────────────────
APP_NAME = os.getenv("APP_NAME", "CyberOps")
APP_VERSION = "3.0.0"
DEBUG = os.getenv("DEBUG", "true").lower() == "true"
ENVIRONMENT = os.getenv("ENVIRONMENT", "development")

# ── Database (PostgreSQL via Neon, or local) ─────────────
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+asyncpg://postgres:password@localhost:5432/nrl_db",
)

# Normalize: Neon dashboard often shows `postgresql://` — convert to async driver
if DATABASE_URL.startswith("postgresql://") and "+asyncpg" not in DATABASE_URL:
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://", 1)

# ── Supabase Auth ─────────────────────────────────────────
# Two verification modes are supported:
#   • Asymmetric (recommended, Supabase's new signing keys, ES256/RS256):
#     set SUPABASE_URL — tokens are verified against the project's public JWKS.
#   • Legacy symmetric (HS256): set SUPABASE_JWT_SECRET (the old shared secret).
# At least one must be configured or the app refuses to start.
SUPABASE_JWT_SECRET: str = os.getenv("SUPABASE_JWT_SECRET", "").strip()
SUPABASE_URL: str = os.getenv("SUPABASE_URL", "").strip().rstrip("/")

if not SUPABASE_URL and not SUPABASE_JWT_SECRET:
    raise ValueError(
        "No Supabase auth is configured — CyberOps cannot start.\n"
        "Set SUPABASE_URL (recommended — verifies tokens via the project's public "
        "JWKS, no secret needed) or SUPABASE_JWT_SECRET (legacy HS256) in your .env.\n"
        "See CONNECT.md for the full setup checklist."
    )

# ── CORS ─────────────────────────────────────────────────
_cors_raw = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
CORS_ORIGINS = [o.strip() for o in _cors_raw.split(",") if o.strip()]

# ── RL Engine ────────────────────────────────────────────
RL_MODEL_PATH = ROOT_DIR / "backend" / "app" / "ml" / "models" / "dqn_agent.pt"
RL_EXPLORATION_RATE = float(os.getenv("RL_EXPLORATION_RATE", "0.05"))

# ── Session TTL ──────────────────────────────────────────
SESSION_TTL_SECONDS = int(os.getenv("SESSION_TTL_SECONDS", "3600"))  # 1 hour

# ── Observability ────────────────────────────────────────
LOG_LEVEL = os.getenv("LOG_LEVEL", "DEBUG" if DEBUG else "INFO").upper()
