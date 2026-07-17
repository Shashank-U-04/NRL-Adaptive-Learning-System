// Framework-free payload detectors for the mock web-target labs. Kept separate
// from the React components so the exploit logic can be unit-tested in isolation
// and reused across scenarios. These only *detect* known-vulnerable input; they
// never evaluate, render, or execute it.

/** A naive `... WHERE username='$u' AND password='$p'` query is bypassable by a
 *  tautology (`' OR '1'='1`, `' OR 1=1`) or a comment that drops the password
 *  check (`admin'--`, `admin'#`). */
export const SQLI_BYPASS_PATTERNS: RegExp[] = [
  /'\s*or\s*'?1'?\s*=\s*'?1'?/i,
  /'\s*or\s*1\s*=\s*1/i,
  /'\s*or\s*'[^']*'\s*=\s*'[^']*'/i,
  /'\s*(--|#)/,
];

export const isSqliBypass = (v: string): boolean =>
  SQLI_BYPASS_PATTERNS.some((re) => re.test(v));

/** A page that reflects input into HTML without encoding is exploitable by a
 *  script tag, an event-handler attribute (onerror/onload/…), a javascript:
 *  URI, or an svg/img vector. */
export const XSS_PATTERNS: RegExp[] = [
  /<\s*script\b/i,
  /<\s*img\b[^>]*\bon\w+\s*=/i,
  /<\s*svg\b[^>]*\bon\w+\s*=/i,
  /\bon(error|load|mouseover|focus)\s*=/i,
  /javascript:\s*/i,
];

export const isXssPayload = (v: string): boolean =>
  XSS_PATTERNS.some((re) => re.test(v));
