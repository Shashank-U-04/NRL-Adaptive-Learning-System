"""Asymmetric (ES256 / JWKS) auth path tests.

Supabase's new signing keys issue ES256 tokens verified against the project's
public JWKS. These tests mint an ES256 token with a locally-generated EC key
and monkeypatch the module JWKS client to return the matching public key.
"""

import pytest
import jwt as pyjwt
from cryptography.hazmat.primitives.asymmetric import ec

import app.core.dependencies as deps


class _FakeSigningKey:
    def __init__(self, key):
        self.key = key


class _FakeJWKSClient:
    def __init__(self, public_key):
        self._public_key = public_key

    def get_signing_key_from_jwt(self, token: str):  # noqa: ARG002 - signature match
        return _FakeSigningKey(self._public_key)


def _make_es256_token(private_key, sub: str, email: str) -> str:
    return pyjwt.encode(
        {"sub": sub, "email": email, "aud": "authenticated"},
        private_key,
        algorithm="ES256",
    )


@pytest.mark.asyncio
async def test_es256_token_verified_via_jwks(client, monkeypatch):
    """A valid ES256 token is accepted when verified against the JWKS public key."""
    private_key = ec.generate_private_key(ec.SECP256R1())
    monkeypatch.setattr(deps, "_jwks_client", _FakeJWKSClient(private_key.public_key()))

    token = _make_es256_token(
        private_key,
        sub="00000000-0000-0000-0000-0000000000aa",
        email="es256@example.com",
    )
    r = await client.get(
        "/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"}
    )
    assert r.status_code == 200, r.text
    assert r.json()["user"]["email"] == "es256@example.com"


@pytest.mark.asyncio
async def test_es256_token_rejected_when_jwks_unconfigured(client, monkeypatch):
    """An ES256 token is rejected (401) when no JWKS client is configured."""
    private_key = ec.generate_private_key(ec.SECP256R1())
    monkeypatch.setattr(deps, "_jwks_client", None)

    token = _make_es256_token(
        private_key,
        sub="00000000-0000-0000-0000-0000000000bb",
        email="nojwks@example.com",
    )
    r = await client.get(
        "/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"}
    )
    assert r.status_code == 401


@pytest.mark.asyncio
async def test_es256_wrong_key_rejected(client, monkeypatch):
    """A token signed by a different key fails JWKS verification (401)."""
    signing_key = ec.generate_private_key(ec.SECP256R1())
    other_public = ec.generate_private_key(ec.SECP256R1()).public_key()
    monkeypatch.setattr(deps, "_jwks_client", _FakeJWKSClient(other_public))

    token = _make_es256_token(
        signing_key,
        sub="00000000-0000-0000-0000-0000000000cc",
        email="wrongkey@example.com",
    )
    r = await client.get(
        "/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"}
    )
    assert r.status_code == 401
