"""
CyberOps — Auth Dependencies

Validates Supabase-issued JWTs and syncs users into the application DB on
first login. Downstream routes depend on get_current_user without any
knowledge of how auth is performed.

Two token-signing schemes are supported, dispatched on the token's ``alg``:

  * Asymmetric (ES256/RS256) — Supabase's new JWT Signing Keys. Verified
    against the project's public JWKS at ``{SUPABASE_URL}/auth/v1/.well-known/jwks.json``.
    No shared secret is needed. This is the default for new projects.
  * Symmetric (HS256) — the legacy shared secret (``SUPABASE_JWT_SECRET``).
    Kept for older projects and the test suite.
"""

import asyncio
import base64
import logging

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import SUPABASE_JWT_SECRET, SUPABASE_URL
from app.core.database import get_db
from app.models.models import User
from app.services.auth_service import sync_user

logger = logging.getLogger(__name__)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token", auto_error=False)

_ASYMMETRIC_ALGS = ("ES256", "RS256")

# JWKS client for Supabase's asymmetric signing keys. Created once; it caches
# fetched keys internally so verification does not hit the network per request.
_jwks_client: "jwt.PyJWKClient | None" = (
    jwt.PyJWKClient(f"{SUPABASE_URL}/auth/v1/.well-known/jwks.json")
    if SUPABASE_URL
    else None
)


def _candidate_keys(secret: str) -> list[str | bytes]:
    """Return every plausible HS256 key derived from the configured secret.

    Supabase has two legacy secret formats in circulation:

    Old format (pre-2025):
      The JWT secret is a base64-encoded string (typically ending in ==). We
      try both the raw string and the decoded bytes.

    New format (sb_secret_ prefix, 2025+):
      The signing material is the URL-safe base64 payload after the prefix.
    """
    keys: list[str | bytes] = [secret]

    if secret.startswith("sb_secret_"):
        payload = secret[len("sb_secret_"):]
        if payload not in keys:
            keys.append(payload)
        try:
            padding = (4 - len(payload) % 4) % 4
            decoded = base64.urlsafe_b64decode(payload + "=" * padding)
            if decoded and decoded not in [k if isinstance(k, bytes) else k.encode() for k in keys]:
                keys.append(decoded)
        except (ValueError, Exception):
            pass

    try:
        decoded = base64.b64decode(secret, validate=True)
        if decoded and decoded != secret.encode():
            keys.append(decoded)
    except (ValueError, base64.binascii.Error):
        pass

    return keys


_JWT_KEYS: list[str | bytes] = _candidate_keys(SUPABASE_JWT_SECRET) if SUPABASE_JWT_SECRET else []


def _decode_symmetric(token: str) -> dict:
    """Verify an HS256 token against the legacy shared secret candidates."""
    last_error: Exception | None = None
    for key in _JWT_KEYS:
        try:
            return jwt.decode(token, key, algorithms=["HS256"], options={"verify_aud": False})
        except jwt.ExpiredSignatureError:
            raise
        except jwt.InvalidTokenError as exc:
            last_error = exc
            continue
    raise last_error or jwt.InvalidTokenError("No HS256 secret configured")


async def _decode_asymmetric(token: str) -> dict:
    """Verify an ES256/RS256 token against the project's public JWKS."""
    if _jwks_client is None:
        raise jwt.InvalidTokenError("SUPABASE_URL not configured for JWKS verification")
    # PyJWKClient performs blocking network I/O — run it off the event loop.
    signing_key = await asyncio.to_thread(_jwks_client.get_signing_key_from_jwt, token)
    return jwt.decode(
        token,
        signing_key.key,
        algorithms=list(_ASYMMETRIC_ALGS),
        options={"verify_aud": False},
    )


async def get_current_user(
    token: str | None = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db),
) -> User:
    """Validate a Supabase JWT and return the corresponding application User row.

    On first login the user and profile rows are auto-created (idempotent
    upsert). Raises 401 for missing/invalid/expired tokens and 403 for
    deactivated accounts.

    Audience verification by PyJWT is disabled because Supabase has shipped
    multiple ``aud`` shapes (string vs list, ``"authenticated"`` vs project
    URL). We perform an explicit, narrow check below instead:

      * ``sub`` (user id) must be present.
      * The token must represent an end-user — either ``role == "authenticated"``
        or ``aud`` contains ``"authenticated"``. This rejects ``service_role``
        and ``anon`` keys.
    """
    credentials_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    expired_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token has expired",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if not token:
        raise credentials_error

    try:
        alg = jwt.get_unverified_header(token).get("alg")
    except jwt.InvalidTokenError:
        raise credentials_error

    try:
        if alg in _ASYMMETRIC_ALGS:
            payload = await _decode_asymmetric(token)
        elif alg == "HS256":
            payload = _decode_symmetric(token)
        else:
            logger.warning("Unsupported JWT alg: %r", alg)
            raise credentials_error
    except jwt.ExpiredSignatureError:
        raise expired_error
    except jwt.InvalidTokenError as exc:
        logger.warning("JWT validation failed (alg=%r): %s", alg, exc)
        raise credentials_error

    supabase_sub: str | None = payload.get("sub")
    email: str = payload.get("email") or ""

    if not supabase_sub:
        logger.warning("JWT missing 'sub' claim")
        raise credentials_error

    role = payload.get("role")
    aud = payload.get("aud")
    aud_list: list[str] = (
        [aud] if isinstance(aud, str) else list(aud) if isinstance(aud, (list, tuple)) else []
    )
    is_end_user = role == "authenticated" or "authenticated" in aud_list
    if not is_end_user:
        logger.warning(
            "Rejected non-user JWT (role=%r, aud=%r) for sub=%s",
            role, aud, supabase_sub,
        )
        raise credentials_error

    metadata: dict = payload.get("user_metadata") or {}
    display_name: str = (
        metadata.get("full_name")
        or metadata.get("name")
        or (email.split("@")[0] if email else supabase_sub[:8])
    )

    user = await sync_user(
        supabase_sub=supabase_sub,
        email=email,
        name=display_name,
        db=db,
    )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account deactivated",
        )

    return user
