# CONTENT_REQUEST.md — Curriculum & Lab Materials

This is the checklist of learning material CyberOps needs to fill out the
curriculum. You said you'd provide sources — this is what to gather. You can
give me **any** of: your own writing, links to authoritative sources I may adapt
(OWASP, PortSwigger Web Security Academy, NIST, etc.), or existing question
banks. Fill topics in any order; each one "lights up" in the app as its content
lands.

## How content flows (so you know what shape to give me)

Canonical content will live in `backend/app/data/curriculum/<topic>/` as JSON and
be loaded into the database by `seed.py`. For each topic I need three things:

1. **Lessons** — the concepts (what the vuln is, why it happens, how it's exploited/defended).
2. **Quiz questions** — MCQs at 3 difficulty tiers (easy / medium / hard).
3. **Lab(s)** — a hands-on sandbox challenge: the vuln, the exact solution, and the flag.

The existing **web-security** topic is the template: `backend/app/data/cybersecurity/web-security/level{1,2,3}.json` (12 MCQs each) plus an authored module. Match that shape and the rest is mechanical.

---

## The curriculum (8 tracks)

Legend: 🟢 has real content · 🟡 partial · 🔴 placeholder only

| # | Track | State | What I need from you |
|---|-------|-------|----------------------|
| 1 | **Foundations & Ethics** | 🔴 | Intro to security mindset, legality, rules of engagement, the ethics gate copy. 6–10 MCQs. No lab (or a simple "identify the in-scope target" exercise). |
| 2 | **Web Security** | 🟡 | Already has 36 MCQs + 1 module. Need: lesson text for SQLi/XSS/auth/CSRF/access-control, and 2–3 lab specs (see lab format below). |
| 3 | **Network Security** | 🔴 | Lessons: recon, port scanning, TLS, segmentation, MITM concepts. 12+ MCQs/tier. 1–2 terminal-style labs (simulated `nmap`/`curl`). |
| 4 | **Cryptography** | 🔴 | Lessons: hashing, symmetric/asymmetric, TLS handshake, common attacks. 12+ MCQs/tier. 1 analysis lab (e.g. crack a weak hash / spot bad crypto). |
| 5 | **Authentication & IAM** | 🔴 | Lessons: sessions, tokens/JWT, MFA, OAuth pitfalls. 12+ MCQs/tier. 1 lab (e.g. session/token bypass on a mock login). |
| 6 | **Secure Coding** | 🔴 | Lessons: input validation, secrets handling, dependency risk. 12+ MCQs/tier. 1 analysis lab (spot the vuln in a code snippet). |
| 7 | **Offensive Methodology** | 🔴 | Lessons: recon → exploit → post-exploitation, mapped to a multi-step lab chain. 8–12 MCQs. |
| 8 | **Defense / Blue Team** | 🔴 | Lessons: logging, detection, incident response basics. 8–12 MCQs. 1 log-analysis lab. |

Start with whichever track you care most about — I'd suggest **finishing Web Security first** since it already has the most material and proves the full lesson → lab → quiz loop end to end.

---

## Formats to provide content in

### Quiz question (per MCQ)
```json
{
  "id": "web-sqli-med-01",
  "topic": "web-security",
  "difficulty": "medium",
  "type": "multiple_choice",
  "question": "Which input most reliably confirms a boolean-based blind SQLi?",
  "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
  "correct_answer": "B",
  "explanation": "Why B is correct and the others aren't."
}
```

### Lab spec (per hands-on challenge)
Give me these fields in prose or a table — I'll turn them into the sandbox:
- **Title** and one-line objective (e.g. "Bypass the login with SQL injection").
- **Archetype**: web-target (fake vulnerable app), terminal (simulated shell), or analysis (given a log/pcap/code).
- **The vulnerability** and **the exact intended solution** (the payload/command/answer).
- **Success criterion / flag** (e.g. `CYBEROPS{sqli_login_bypass}`).
- **2–3 hints**, escalating.
- Any **realistic output** the simulated target/terminal should show for key inputs.

### Lesson (per concept)
Plain markdown/prose is fine: a title, 3–6 short sections, and any diagrams or
code snippets you want included. I'll structure it into the lesson renderer.

---

## Also helpful (optional)
- **Brand assets**: a real logo/wordmark if you have one (otherwise the "C" mark stands in).
- **Tone**: who's the audience — total beginners, students, or working pros? It changes lesson depth and language.
- **Any existing content** you've written or collected — I can adapt it into these formats.

Hand me content for one track and I'll wire it end-to-end (lessons + labs + quiz) so you can see the full loop before we scale to the rest.
