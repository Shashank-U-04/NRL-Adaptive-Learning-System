"""
NRL Adaptive Learning System — Module Service

Provides static learning module content for database seeding.
All content is deterministic and offline-safe — no AI generation or network access.

Content lives in ``_TOPIC_SPECS`` (one entry per curated topic). Topics without
a spec fall back to a generic skeleton so every topic still renders. The output
shape is the canonical API module contract consumed by the frontend and the
``/learning/lab`` validation endpoint:

    id, topic_id, title, description, difficulty, estimated_minutes,
    lessons[], labs[], quizPool[], content[]
"""

from typing import Any


# ── Per-topic curriculum specs ───────────────────────────────
# Each spec is plain data; `_module_from_spec` maps it to the canonical shape.
# `lab.match` is a case-insensitive substring/regex the learner's answer must
# contain (validated server-side, never executed).
_TOPIC_SPECS: dict[str, dict[str, Any]] = {
    "web-security": {
        "difficulty": "beginner",
        "estimated_minutes": 18,
        "description": "Injection, cross-site scripting, request forgery, and broken access control — and the defenses that stop each one.",
        "lessons": [
            {
                "title": "Injection and the Trust Boundary",
                "content": (
                    "A web app becomes vulnerable the moment it treats untrusted input as trusted "
                    "instructions. When a login query is built by pasting the username and password "
                    "straight into a SQL string, an input like ' OR '1'='1 rewrites the query's logic "
                    "and bypasses authentication. The fix is parameterized queries (prepared statements): "
                    "the driver binds input as data, never as SQL. Pair that with least-privilege database "
                    "accounts so a successful injection can do as little as possible."
                ),
                "checkpoints": [
                    {
                        "question": "A login query concatenates the username directly into SQL. What is the most important fix?",
                        "options": [
                            "Use parameterized queries so input is bound as data",
                            "Hide database errors from users",
                            "Rename the users table",
                            "Require a longer password",
                        ],
                        "answer": "Use parameterized queries so input is bound as data",
                        "explanation": "Prepared statements keep attacker-controlled input from changing the query structure.",
                    }
                ],
            },
            {
                "title": "Cross-Site Scripting (XSS)",
                "content": (
                    "XSS happens when an app reflects or stores untrusted input and later renders it as "
                    "HTML without encoding, so the browser executes it as script. Reflected XSS echoes a "
                    "request parameter back; stored XSS persists (e.g. a comment) and fires for every viewer; "
                    "DOM XSS occurs entirely in client-side JavaScript writing to a dangerous sink. The primary "
                    "defense is context-aware output encoding (HTML-encode so < becomes &lt;), backed by a "
                    "Content Security Policy that blocks inline and untrusted scripts as defense in depth."
                ),
                "checkpoints": [
                    {
                        "question": "Which browser control reduces the impact of injected scripts by restricting allowed script sources?",
                        "options": [
                            "Content Security Policy",
                            "Password salting",
                            "Database indexing",
                            "HTTP 404 pages",
                        ],
                        "answer": "Content Security Policy",
                        "explanation": "CSP restricts where scripts may load from and whether inline scripts run.",
                    }
                ],
            },
            {
                "title": "CSRF and Broken Access Control",
                "content": (
                    "CSRF abuses a session the user already has: because browsers auto-attach cookies, a "
                    "malicious page can make the victim's browser send a real authenticated request. Defend "
                    "state-changing actions with per-session anti-CSRF tokens and SameSite cookies. Broken "
                    "access control is the flip side of authentication: proving who you are is not the same as "
                    "checking what you may reach. Changing /account?id=1001 to 1002 and seeing someone else's "
                    "data is an Insecure Direct Object Reference. Enforce authorization on the server for every "
                    "object and function, deny by default, and verify per-object ownership on each request."
                ),
                "checkpoints": [
                    {
                        "question": "Changing a URL's ?id=1001 to ?id=1002 returns another user's record. What flaw is this?",
                        "options": [
                            "Broken access control (IDOR)",
                            "Cross-site scripting",
                            "Weak password hashing",
                            "A TLS misconfiguration",
                        ],
                        "answer": "Broken access control (IDOR)",
                        "explanation": "The server trusts a client-supplied id without checking the object belongs to the user.",
                    }
                ],
            },
        ],
        "lab": {
            "title": "Name the SQL injection mitigation",
            "description": "Recall the defense that binds user input as data instead of SQL code.",
            "instructions": [
                "A login handler concatenates raw input into its SQL query.",
                "Type the name of the mitigation that binds input as data, not code (hint: it is what prepared statements provide).",
            ],
            "match": "parameter",
            "expectedOutcome": "parameterized queries",
            "success_message": "Correct — parameterized queries (prepared statements) bind input as data so it can never change the SQL logic.",
        },
        "quiz": [
            {
                "question": "Which mitigation provides code/data separation for SQL?",
                "options": ["Parameterized queries", "Client-side validation only", "Longer table names", "Hiding SQL errors"],
                "answer": "Parameterized queries",
                "explanation": "Binding values separately keeps input from altering query structure.",
            },
            {
                "question": "Stored XSS is dangerous mainly because the payload is:",
                "options": ["Saved by the app and shown to many later viewers", "Only visible to the attacker", "Blocked by all browsers", "Limited to admins"],
                "answer": "Saved by the app and shown to many later viewers",
                "explanation": "Persisted untrusted content executes for everyone who views it.",
            },
            {
                "question": "Which pair best defends a state-changing POST against CSRF?",
                "options": ["Anti-CSRF token plus SameSite cookie", "A faster page load", "A longer URL", "Returning JSON"],
                "answer": "Anti-CSRF token plus SameSite cookie",
                "explanation": "A secret token the attacker cannot read, plus SameSite, makes forged requests fail.",
            },
            {
                "question": "The safest default for access-control decisions is:",
                "options": ["Deny by default; allow only what is explicitly permitted", "Allow anything with a valid session cookie", "Enforce checks only in the UI", "Rely on unguessable IDs"],
                "answer": "Deny by default; allow only what is explicitly permitted",
                "explanation": "Default-deny fails closed, so a missed check exposes nothing.",
            },
        ],
        "summary": (
            "Treat all input as untrusted: parameterize SQL, encode output for its context (plus CSP), "
            "protect state changes with CSRF tokens and SameSite, and enforce server-side, default-deny "
            "authorization on every object and function."
        ),
    },
    "network-security": {
        "difficulty": "intermediate",
        "estimated_minutes": 20,
        "description": "How attackers move across networks — scanning, interception, spoofing — and the TLS, segmentation, firewall, and monitoring controls that answer them.",
        "lessons": [
            {
                "title": "Encryption in Transit (TLS)",
                "content": (
                    "A network is a set of trust boundaries. On the wire, the control is TLS: it gives "
                    "confidentiality and integrity for traffic and, via certificates, authenticates the "
                    "server's identity. Serving a login over plain HTTP leaks credentials to anyone on the "
                    "path. Enforce HTTPS everywhere and add HSTS so browsers refuse to downgrade to HTTP. "
                    "Prefer modern TLS (1.2/1.3) and forward-secret key exchange so past sessions stay safe "
                    "even if a long-term key later leaks."
                ),
                "checkpoints": [
                    {
                        "question": "A service is reachable over plain HTTP internally. Which change most directly protects credentials in transit?",
                        "options": [
                            "Serve it over TLS (HTTPS) and enforce HSTS",
                            "Give it a longer hostname",
                            "Add more RAM to the server",
                            "Rename the database table",
                        ],
                        "answer": "Serve it over TLS (HTTPS) and enforce HSTS",
                        "explanation": "TLS encrypts and authenticates the channel; HSTS blocks silent downgrade to HTTP.",
                    }
                ],
            },
            {
                "title": "Perimeter and Segmentation",
                "content": (
                    "At the edge, a default-deny firewall blocks everything except explicitly allowed traffic, "
                    "and a DMZ isolates public-facing services from the internal network. Inside, segmentation "
                    "is what limits the blast radius: if one host is compromised, controlled boundaries stop the "
                    "attacker from freely reaching everything. A flat network is the opposite — one foothold "
                    "reaches all. Egress filtering further limits data exfiltration and malware command-and-control."
                ),
                "checkpoints": [
                    {
                        "question": "Which approach most directly limits lateral movement after a host is compromised?",
                        "options": [
                            "Network segmentation",
                            "A flat network",
                            "Disabling logging",
                            "Opening all ports",
                        ],
                        "answer": "Network segmentation",
                        "explanation": "Segmentation forces an attacker to cross controlled boundaries, containing the breach.",
                    }
                ],
            },
            {
                "title": "Detection and MITM",
                "content": (
                    "Monitoring turns activity into signal. An IDS alerts on suspicious traffic; an IPS sits "
                    "inline and can block it; a SIEM correlates logs across systems to reveal multi-step attacks. "
                    "One internal host sweeping many sequential ports is a classic scan worth alerting on. "
                    "On the LAN, ARP spoofing lets an attacker sit in the middle, and DNS spoofing redirects "
                    "victims to attacker servers — but validated TLS keeps intercepted web traffic unreadable "
                    "and tamper-evident even when a man-in-the-middle position is achieved."
                ),
                "checkpoints": [
                    {
                        "question": "An attacker achieves a man-in-the-middle position on the LAN. What still protects a victim's web login?",
                        "options": [
                            "Validated TLS keeps the traffic encrypted and tamper-evident",
                            "A shorter password",
                            "Clearing the browser cache",
                            "Turning off cookies",
                        ],
                        "answer": "Validated TLS keeps the traffic encrypted and tamper-evident",
                        "explanation": "Interception alone does not break properly validated TLS; the captured traffic stays encrypted.",
                    }
                ],
            },
        ],
        "lab": {
            "title": "Name the control that limits lateral movement",
            "description": "Recall the internal-network control that contains a breach to one zone.",
            "instructions": [
                "An attacker has compromised a single internal host.",
                "Type the network control that stops them from freely reaching every other system (hint: it splits the network into zones).",
            ],
            "match": "segment",
            "expectedOutcome": "network segmentation",
            "success_message": "Correct — network segmentation contains a breach to one zone instead of the whole network.",
        },
        "quiz": [
            {
                "question": "Which control most directly protects credentials sent to a login page on the network?",
                "options": ["TLS (HTTPS) for the connection", "A longer password", "A faster CPU", "Renaming the server"],
                "answer": "TLS (HTTPS) for the connection",
                "explanation": "TLS encrypts and authenticates the channel so credentials are not sent in the clear.",
            },
            {
                "question": "One internal host connecting to hundreds of sequential ports is most likely:",
                "options": ["A port scan / lateral movement", "A routine backup", "A single DNS lookup", "A TLS handshake"],
                "answer": "A port scan / lateral movement",
                "explanation": "Sweeping many ports from one source is a classic reconnaissance signature.",
            },
            {
                "question": "What is the key difference between an IDS and an IPS?",
                "options": ["An IPS can block traffic; an IDS only alerts", "An IDS is always hardware", "An IPS only runs weekly", "There is no difference"],
                "answer": "An IPS can block traffic; an IDS only alerts",
                "explanation": "An IPS is inline and preventive; an IDS is passive and alert-only.",
            },
            {
                "question": "Which best contains a breach inside the network?",
                "options": ["Segmentation into controlled zones", "A single flat network", "Disabling the firewall", "Sharing one admin password"],
                "answer": "Segmentation into controlled zones",
                "explanation": "Boundaries between zones stop free lateral movement after a compromise.",
            },
        ],
        "summary": (
            "Encrypt in transit with modern TLS and HSTS; use default-deny firewalls and segmentation to "
            "limit entry and blast radius; and detect with correlated network and host monitoring. Validated "
            "TLS defeats eavesdropping even when an attacker reaches a man-in-the-middle position."
        ),
    },
    "cryptography": {
        "difficulty": "intermediate",
        "estimated_minutes": 20,
        "description": "Hashing, symmetric and asymmetric encryption, safe password storage, and key management — what each primitive guarantees and how it is misused.",
        "lessons": [
            {
                "title": "Hashing and Integrity",
                "content": (
                    "A cryptographic hash maps any input to a fixed-size digest and is one-way: you cannot "
                    "feasibly reverse it. Hashes verify integrity — if data changes, its digest changes — but "
                    "they are not encryption and carry no secret by themselves. Two properties matter: "
                    "collision resistance (hard to find two inputs with the same digest) and preimage resistance. "
                    "MD5 and SHA-1 are broken for security use because practical collisions exist; prefer SHA-256 "
                    "or better. To authenticate a message with a shared secret, use HMAC rather than a home-made "
                    "hash(secret || message), which is vulnerable to length-extension."
                ),
                "checkpoints": [
                    {
                        "question": "Why is MD5 unsuitable for security-sensitive integrity or signatures today?",
                        "options": [
                            "Practical collision attacks make it broken",
                            "It produces digests that are too long",
                            "It cannot process binary data",
                            "It requires a private key",
                        ],
                        "answer": "Practical collision attacks make it broken",
                        "explanation": "Cheap MD5 collisions undermine any guarantee that relies on collision resistance.",
                    }
                ],
            },
            {
                "title": "Symmetric and Asymmetric Encryption",
                "content": (
                    "Symmetric ciphers like AES use one shared secret key to encrypt and decrypt — fast, but you "
                    "must distribute the key safely. Use authenticated modes (AES-GCM) and never reuse a nonce "
                    "under the same key; avoid ECB, which leaks patterns. Asymmetric crypto (RSA, elliptic curve) "
                    "uses a public/private key pair: encrypt to someone with their public key, and they decrypt "
                    "with their private key; sign with a private key, verify with the public key. Diffie-Hellman "
                    "lets two parties agree on a shared secret over an insecure channel. Real systems (like TLS) "
                    "combine both: asymmetric to exchange a key, symmetric to move the data."
                ),
                "checkpoints": [
                    {
                        "question": "To send someone an encrypted message with asymmetric crypto, you encrypt with their:",
                        "options": [
                            "Public key",
                            "Private key",
                            "Password",
                            "Session cookie",
                        ],
                        "answer": "Public key",
                        "explanation": "Only the matching private key, held by the recipient, can decrypt it.",
                    }
                ],
            },
            {
                "title": "Storing Passwords and Managing Keys",
                "content": (
                    "Never store passwords in plaintext or with a fast hash. Use a slow, memory-hard password "
                    "hashing algorithm (Argon2id or bcrypt) with a unique per-user salt, so identical passwords "
                    "hash differently and one lookup table cannot crack many accounts. A pepper — a secret kept "
                    "outside the database — adds defense in depth. For keys: generate them from a cryptographically "
                    "secure RNG, never hard-code secrets in source, rotate keys periodically and immediately if "
                    "one leaks, and use separate keys for separate purposes. Hardware Security Modules keep keys "
                    "from ever leaving the device."
                ),
                "checkpoints": [
                    {
                        "question": "What most improves password storage against offline cracking?",
                        "options": [
                            "A unique salt plus a slow hash like Argon2 or bcrypt",
                            "Encoding the password with base64",
                            "A single fast SHA-256 with no salt",
                            "Storing the password in a cookie",
                        ],
                        "answer": "A unique salt plus a slow hash like Argon2 or bcrypt",
                        "explanation": "Salting defeats precomputed tables; a slow KDF makes brute force expensive.",
                    }
                ],
            },
        ],
        "lab": {
            "title": "Name the safe way to store passwords",
            "description": "Recall what turns a stolen password database from a disaster into merely a nuisance.",
            "instructions": [
                "An app stores passwords as unsalted MD5, so common ones are cracked instantly.",
                "Type what you should add so identical passwords don't share a hash and offline cracking is slow (hint: think 'salt').",
            ],
            "match": "salt",
            "expectedOutcome": "a unique salt with a slow hash (Argon2/bcrypt)",
            "success_message": "Correct — a unique per-user salt plus a slow, memory-hard hash (Argon2id/bcrypt) is the standard for password storage.",
        },
        "quiz": [
            {
                "question": "Which primitive is one-way (cannot be reversed)?",
                "options": ["SHA-256 hashing", "AES encryption", "RSA encryption", "Diffie-Hellman"],
                "answer": "SHA-256 hashing",
                "explanation": "Hashes are one-way; the others are reversible or key-agreement schemes.",
            },
            {
                "question": "Which is an appropriate password-hashing algorithm?",
                "options": ["Argon2 or bcrypt", "MD5", "SHA-1", "Base64"],
                "answer": "Argon2 or bcrypt",
                "explanation": "Password storage needs a slow, salted KDF, not a fast hash or an encoding.",
            },
            {
                "question": "You verify a person's digital signature using their:",
                "options": ["Public key", "Private key", "Password", "Salt"],
                "answer": "Public key",
                "explanation": "Signatures are made with the private key and verified with the public key.",
            },
            {
                "question": "Reusing a nonce with AES-GCM under the same key is dangerous because it:",
                "options": ["Can leak plaintext and allow forgery", "Makes the ciphertext shorter", "Rotates the key safely", "Does nothing"],
                "answer": "Can leak plaintext and allow forgery",
                "explanation": "GCM security collapses under nonce reuse — both confidentiality and authentication fail.",
            },
        ],
        "summary": (
            "Hashes verify integrity (use SHA-256+, HMAC for keyed auth); symmetric AES-GCM moves data fast "
            "with a shared key while asymmetric crypto handles key exchange and signatures. Store passwords "
            "with a unique salt and a slow hash (Argon2id/bcrypt), and manage keys with a CSPRNG, rotation, "
            "separation, and no hard-coded secrets."
        ),
    },
    "auth-and-iam": {
        "difficulty": "intermediate",
        "estimated_minutes": 18,
        "description": "Proving identity (authentication, MFA), keeping sessions and tokens safe, and deciding what a user may do (authorization, RBAC, least privilege).",
        "lessons": [
            {
                "title": "Authentication and MFA",
                "content": (
                    "Authentication proves who you are; authorization decides what you may do — keep them "
                    "distinct. Passwords alone are weak, so add multi-factor authentication combining different "
                    "categories: something you know (password), have (a hardware key or authenticator code), or "
                    "are (biometric). App-based or hardware factors beat SMS, which is vulnerable to SIM-swapping. "
                    "Return a generic 'invalid credentials' message to avoid revealing which accounts exist, and "
                    "rate-limit logins to slow brute-force and password spraying. Passkeys (WebAuthn) go further: "
                    "origin-bound public-key credentials that are phishing-resistant because a fake site can't use them."
                ),
                "checkpoints": [
                    {
                        "question": "Which combination is true multi-factor authentication?",
                        "options": [
                            "A password plus a one-time code from a device",
                            "Two different passwords",
                            "A username plus an email address",
                            "A password typed twice",
                        ],
                        "answer": "A password plus a one-time code from a device",
                        "explanation": "MFA needs factors from different categories, not two of the same kind.",
                    }
                ],
            },
            {
                "title": "Sessions and Tokens",
                "content": (
                    "After login the app tracks you with a session identifier (usually a cookie) or a token. "
                    "Protect session cookies with HttpOnly (hidden from JavaScript), Secure (HTTPS only), and "
                    "SameSite (limits cross-site sending, blunting CSRF), and regenerate the session id on login "
                    "to prevent fixation. JSON Web Tokens carry signed claims — but a signed JWT is not encrypted, "
                    "so its payload is readable by anyone holding it, and a server that accepts alg: none will trust "
                    "unsigned, forged tokens. Keep access tokens short-lived, verify the signature with a pinned "
                    "algorithm and key, validate aud/iss/exp, and prefer httpOnly cookies over localStorage."
                ),
                "checkpoints": [
                    {
                        "question": "A server accepts a JWT whose header says 'alg': 'none'. Why is that dangerous?",
                        "options": [
                            "Unsigned tokens are accepted, so anyone can forge the claims",
                            "The tokens become too large to send",
                            "It disables HTTPS",
                            "Nothing — it is perfectly safe",
                        ],
                        "answer": "Unsigned tokens are accepted, so anyone can forge the claims",
                        "explanation": "'alg: none' means no signature to verify, so attacker-crafted tokens are trusted.",
                    }
                ],
            },
            {
                "title": "Authorization: RBAC and Least Privilege",
                "content": (
                    "Authorization must be enforced on the server for every sensitive request — hiding a button in "
                    "the UI is not a control. Role-Based Access Control assigns permissions through roles, and least "
                    "privilege grants only what each user or service needs. Check access at two levels: function "
                    "level ('may this role perform this action?') and object level ('does this user own this "
                    "specific record?'). Missing the object check is an Insecure Direct Object Reference (IDOR), "
                    "where changing an id in a request exposes someone else's data. Default to deny, so a forgotten "
                    "rule fails closed rather than leaking access."
                ),
                "checkpoints": [
                    {
                        "question": "Changing ?id=1001 to ?id=1002 in an API returns another user's record. This is:",
                        "options": [
                            "Missing object-level authorization (IDOR)",
                            "A weak password policy",
                            "A TLS misconfiguration",
                            "A slow database query",
                        ],
                        "answer": "Missing object-level authorization (IDOR)",
                        "explanation": "The server returns the object without checking the caller is allowed to access it.",
                    }
                ],
            },
        ],
        "lab": {
            "title": "Name the missing JWT check",
            "description": "Recall what a server must do with a JWT before trusting its claims.",
            "instructions": [
                "An API accepts JWTs whose header says alg: none and never checks them.",
                "Type what the server must do before trusting a token (hint: it involves the signature — 'verify').",
            ],
            "match": "verif",
            "expectedOutcome": "verify the signature with a pinned algorithm and key",
            "success_message": "Correct — the server must verify the signature against an expected algorithm and key (and reject 'none'), plus validate aud/iss/exp.",
        },
        "quiz": [
            {
                "question": "Which is true multi-factor authentication?",
                "options": ["A password plus a device one-time code", "Two passwords", "A username plus an email", "A longer password"],
                "answer": "A password plus a device one-time code",
                "explanation": "MFA combines factors from different categories.",
            },
            {
                "question": "Which cookie attribute keeps JavaScript from reading a session cookie?",
                "options": ["HttpOnly", "Path", "Max-Age", "Domain"],
                "answer": "HttpOnly",
                "explanation": "HttpOnly hides the cookie from client-side scripts, reducing XSS theft.",
            },
            {
                "question": "A JWT with 'alg': 'none' is dangerous because it:",
                "options": ["Has no signature, so claims can be forged", "Is encrypted twice", "Cannot be sent over HTTPS", "Expires instantly"],
                "answer": "Has no signature, so claims can be forged",
                "explanation": "Without a verified signature, a server trusts attacker-controlled claims.",
            },
            {
                "question": "An IDOR vulnerability is fundamentally:",
                "options": ["Missing object-level authorization", "A weak cipher", "A firewall rule", "A DNS error"],
                "answer": "Missing object-level authorization",
                "explanation": "The server fails to check the user may access the specific requested object.",
            },
        ],
        "summary": (
            "Prove identity with MFA (prefer app/hardware factors or passkeys) and generic errors plus rate "
            "limiting; protect sessions with HttpOnly/Secure/SameSite cookies and id regeneration; treat JWTs "
            "as readable, verify their signature with a pinned alg/key and validate claims; and enforce "
            "server-side, deny-by-default authorization at both the function and object level."
        ),
    },
}


def _generic_module(topic_id: str, topic_name: str) -> dict:
    """Fallback skeleton for topics that do not yet have a curated spec."""
    friendly = topic_id.replace("-", " ").title()
    return {
        "id": topic_id,
        "topic_id": topic_id,
        "title": f"Introduction to {topic_name}",
        "description": f"Core concepts and practical defenses for {topic_name}.",
        "difficulty": "beginner",
        "estimated_minutes": 10,
        "lessons": [
            {
                "id": f"{topic_id}-lesson-1",
                "title": f"Foundations of {friendly}",
                "content": (
                    f"Welcome to the {friendly} module. "
                    "This topic covers core security concepts and practical defenses you can apply today."
                ),
                "checkpoints": [],
                "visuals": [],
            }
        ],
        "labs": [
            {
                "id": f"{topic_id}-lab-1",
                "title": "Spot the Issue",
                "description": "Submit the keyword 'sanitize' to acknowledge that user input must always be sanitized.",
                "instructions": [
                    "Read through the scenario below.",
                    "Type the keyword 'sanitize' in the answer box to complete the lab.",
                ],
                "expectedOutcome": "sanitize",
            }
        ],
        "quizPool": [
            {
                "id": f"{topic_id}-mcq-1",
                "type": "mcq",
                "question": f"Which is the most important first step when securing {friendly}?",
                "options": [
                    "Apply least privilege and validate all inputs",
                    "Disable logging to improve performance",
                    "Trust internal network traffic by default",
                    "Embed credentials in client-side code",
                ],
                "answer": "Apply least privilege and validate all inputs",
                "explanation": "Least privilege and input validation are foundational across all security domains.",
                "difficulty": 0.3,
            }
        ],
        "content": [
            {
                "type": "text",
                "content": (
                    f"Welcome to the {friendly} module. "
                    "This topic covers core security concepts and practical defenses you can apply today."
                ),
            },
            {
                "type": "mcq_inline",
                "id": "mcq_1",
                "question": f"Which is the most important first step when securing {friendly}?",
                "options": [
                    "Apply least privilege and validate all inputs",
                    "Disable logging to improve performance",
                    "Trust internal network traffic by default",
                    "Embed credentials in client-side code",
                ],
                "correctIndex": 0,
                "explanation": "Least privilege and input validation are foundational across all security domains.",
            },
            {
                "type": "lab",
                "title": "Spot the issue",
                "description": "Submit the keyword 'sanitize' to acknowledge that user input must always be sanitized.",
                "validation": {"rule_type": "contains", "pattern": "sanitize"},
                "successMessage": "Correct — never trust user input without validation.",
            },
            {
                "type": "summary",
                "content": (
                    f"You learned the basics of {friendly}: validate inputs, apply least privilege, "
                    "and monitor for anomalies. Practice quizzes will reinforce these patterns."
                ),
            },
        ],
    }


def _module_from_spec(topic_id: str, topic_name: str, spec: dict) -> dict:
    """Map a curated topic spec to the canonical API module shape."""
    lessons = []
    for i, lesson in enumerate(spec["lessons"], start=1):
        checkpoints = []
        for j, cp in enumerate(lesson.get("checkpoints", []), start=1):
            checkpoints.append(
                {
                    "id": f"{topic_id}-l{i}-c{j}",
                    "type": "mcq",
                    "question": cp["question"],
                    "options": cp["options"],
                    "answer": cp["answer"],
                    "explanation": cp.get("explanation", ""),
                    "difficulty": 0.3,
                }
            )
        lessons.append(
            {
                "id": f"{topic_id}-lesson-{i}",
                "title": lesson["title"],
                "content": lesson["content"],
                "checkpoints": checkpoints,
                "visuals": [],
            }
        )

    lab = spec["lab"]
    labs = [
        {
            "id": f"{topic_id}-lab-1",
            "title": lab["title"],
            "description": lab["description"],
            "instructions": lab["instructions"],
            "expectedOutcome": lab["expectedOutcome"],
            "validationRules": [
                {
                    "pattern": lab["match"],
                    "flags": "i",
                    "response": lab["success_message"],
                    "isWin": True,
                }
            ],
            "hints": lab.get("hints", []),
        }
    ]

    quiz_pool = []
    for i, q in enumerate(spec["quiz"], start=1):
        quiz_pool.append(
            {
                "id": f"{topic_id}-mcq-{i}",
                "type": "mcq",
                "question": q["question"],
                "options": q["options"],
                "answer": q["answer"],
                "explanation": q.get("explanation", ""),
                "difficulty": 0.4,
            }
        )

    first_lesson = spec["lessons"][0]
    first_quiz = spec["quiz"][0]
    content = [
        {"type": "text", "content": first_lesson["content"]},
        {
            "type": "mcq_inline",
            "id": "mcq_1",
            "question": first_quiz["question"],
            "options": first_quiz["options"],
            "correctIndex": first_quiz["options"].index(first_quiz["answer"]),
            "explanation": first_quiz.get("explanation", ""),
        },
        {
            "type": "lab",
            "title": lab["title"],
            "description": lab["description"],
            "validation": {"rule_type": "contains", "pattern": lab["match"]},
            "successMessage": lab["success_message"],
        },
        {"type": "summary", "content": spec["summary"]},
    ]

    return {
        "id": topic_id,
        "topic_id": topic_id,
        "title": f"{topic_name}: Core Concepts and Defenses",
        "description": spec["description"],
        "difficulty": spec["difficulty"],
        "estimated_minutes": spec["estimated_minutes"],
        "lessons": lessons,
        "labs": labs,
        "quizPool": quiz_pool,
        "content": content,
    }


def build_static_module(topic_id: str, topic_name: str) -> dict:
    """
    Build a static learning module dict for a topic.

    Curated topics use their ``_TOPIC_SPECS`` entry; others fall back to a
    generic skeleton. Called by seed.py to populate the learning_modules table
    without AI generation or network access.

    Args:
        topic_id:   URL-safe slug (e.g. "web-security").
        topic_name: Human-readable title (e.g. "Web Security").

    Returns:
        A module content dict in the canonical API shape expected by the frontend.
    """
    spec = _TOPIC_SPECS.get(topic_id)
    if spec is None:
        return _generic_module(topic_id, topic_name)
    return _module_from_spec(topic_id, topic_name, spec)
