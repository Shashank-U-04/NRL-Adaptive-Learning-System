import { Lab } from "./types";

// Starter labs across three archetypes (analysis / terminal / web), all fully
// self-contained and safe. The hub renders whatever is in LABS; add more by
// appending. Each lab's `kind` selects which interactive component renders.

export const LABS: Lab[] = [
  {
    id: "auth-log-bruteforce",
    kind: "analysis",
    title: "Brute Force in the Auth Log",
    category: "forensics",
    difficulty: "easy",
    points: 100,
    brief:
      "A Linux server's SSH auth log was pulled after suspicious activity. One IP hammered the server with failed logins, then got in.",
    objective:
      "Find the attacker's IP address — the one that failed many times and then succeeded. Submit it as the flag.",
    artifacts: [
      {
        kind: "log",
        label: "/var/log/auth.log",
        content: `Jul 12 02:14:01 web-01 sshd[2011]: Accepted publickey for deploy from 10.0.4.9 port 55210 ssh2
Jul 12 03:02:11 web-01 sshd[3120]: Failed password for admin from 203.0.113.44 port 41022 ssh2
Jul 12 03:02:13 web-01 sshd[3121]: Failed password for admin from 203.0.113.44 port 41024 ssh2
Jul 12 03:02:15 web-01 sshd[3122]: Failed password for admin from 203.0.113.44 port 41026 ssh2
Jul 12 03:02:17 web-01 sshd[3123]: Failed password for root from 203.0.113.44 port 41028 ssh2
Jul 12 03:02:19 web-01 sshd[3124]: Failed password for root from 203.0.113.44 port 41030 ssh2
Jul 12 03:02:20 web-01 sshd[3125]: Failed password for invalid user oracle from 198.51.100.7 port 33001 ssh2
Jul 12 03:02:22 web-01 sshd[3126]: Failed password for admin from 203.0.113.44 port 41032 ssh2
Jul 12 03:02:24 web-01 sshd[3127]: Failed password for admin from 203.0.113.44 port 41034 ssh2
Jul 12 03:02:26 web-01 sshd[3128]: Failed password for admin from 203.0.113.44 port 41036 ssh2
Jul 12 03:02:29 web-01 sshd[3129]: Accepted password for admin from 203.0.113.44 port 41040 ssh2
Jul 12 03:02:30 web-01 sshd[3129]: pam_unix(sshd:session): session opened for user admin`,
      },
    ],
    hints: [
      "Count the failures per source IP. One address appears far more than the others.",
      "The attacker's last log line will say 'Accepted password', not 'Failed password'.",
      "The IP is 203.0.113.44 — wrap it in the flag format.",
    ],
    flag: "CYBEROPS{203.0.113.44}",
    flagFormat: "CYBEROPS{ip.add.re.ss}",
    explanation:
      "203.0.113.44 failed against 'admin' and 'root' repeatedly (a classic brute-force pattern) and finally logged in as 'admin'. 198.51.100.7 only appeared once, so it was noise. In a real incident you'd block the IP, rotate the admin credentials, and enforce key-based auth + rate limiting (fail2ban).",
    skills: ["Log analysis", "Brute-force detection", "Incident response"],
  },
  {
    id: "login-php-sqli",
    kind: "analysis",
    title: "The Query That Trusts Too Much",
    category: "code-review",
    difficulty: "medium",
    points: 150,
    brief:
      "During a code review you find this PHP login handler. It builds a SQL query directly from user input.",
    objective:
      "Identify the vulnerability class. Submit its common name as the flag (e.g. the OWASP name for injecting SQL).",
    artifacts: [
      {
        kind: "code",
        label: "login.php",
        language: "php",
        content: `<?php
$user = $_POST['username'];
$pass = $_POST['password'];

// Build the query from raw request input
$sql = "SELECT id, role FROM users
        WHERE username = '$user'
        AND password = '$pass'";

$result = mysqli_query($conn, $sql);

if (mysqli_num_rows($result) > 0) {
    $row = mysqli_fetch_assoc($result);
    $_SESSION['user_id'] = $row['id'];
    $_SESSION['role']    = $row['role'];
    header("Location: /dashboard");
}
?>`,
      },
    ],
    hints: [
      "The input is concatenated straight into the query with no escaping or parameters.",
      "An attacker could send  ' OR '1'='1  as the username to bypass the check.",
      "The flag is the vulnerability name, lowercase with an underscore: sql_injection.",
    ],
    flag: "CYBEROPS{sql_injection}",
    flagFormat: "CYBEROPS{vulnerability_name}",
    explanation:
      "Both $user and $pass are concatenated into the SQL string with no sanitisation, so input like ' OR '1'='1 rewrites the query's logic — classic SQL injection. The fix is parameterised queries (prepared statements): mysqli_prepare with bound parameters, never string concatenation.",
    skills: ["Secure code review", "SQL injection", "Input validation"],
  },
  {
    id: "http-plaintext-creds",
    kind: "analysis",
    title: "Credentials in the Clear",
    category: "network",
    difficulty: "easy",
    points: 120,
    brief:
      "A packet capture from a coffee-shop network caught a login. The site served its login form over plain HTTP instead of HTTPS.",
    objective:
      "Recover the password the victim submitted, visible in the captured POST body. Submit it as the flag.",
    artifacts: [
      {
        kind: "pcap",
        label: "capture.pcap",
        rows: [
          { no: 1, time: "0.000", src: "192.168.1.24", dst: "93.184.216.34", proto: "TCP", info: "51544 → 80 [SYN]" },
          { no: 2, time: "0.021", src: "93.184.216.34", dst: "192.168.1.24", proto: "TCP", info: "80 → 51544 [SYN, ACK]" },
          { no: 3, time: "0.104", src: "192.168.1.24", dst: "93.184.216.34", proto: "HTTP", info: "GET /login HTTP/1.1" },
          { no: 4, time: "0.140", src: "93.184.216.34", dst: "192.168.1.24", proto: "HTTP", info: "HTTP/1.1 200 OK (text/html)" },
          { no: 5, time: "3.902", src: "192.168.1.24", dst: "93.184.216.34", proto: "HTTP", info: "POST /login HTTP/1.1  (application/x-www-form-urlencoded)" },
        ],
      },
      {
        kind: "http",
        label: "packet #5 — POST body (follow TCP stream)",
        content: `POST /login HTTP/1.1
Host: shop.example
Content-Type: application/x-www-form-urlencoded
Content-Length: 41

username=jordan.p&password=Sunshine2019!`,
      },
    ],
    hints: [
      "The password is sent in the clear because the form used HTTP, not HTTPS.",
      "Look at the form-encoded body of packet #5 — the value after 'password='.",
      "The flag is the exact password string: Sunshine2019!",
    ],
    flag: "CYBEROPS{Sunshine2019!}",
    flagFormat: "CYBEROPS{the_password}",
    explanation:
      "Because the login was served over HTTP, the POST body — including password=Sunshine2019! — travelled unencrypted and anyone on the network could read it. The fix is HTTPS everywhere (HSTS), so credentials are never sent in plaintext.",
    skills: ["Packet analysis", "Plaintext protocols", "TLS / HTTPS"],
  },
  {
    id: "port-scan-firewall-log",
    kind: "analysis",
    title: "Spot the Port Scan",
    category: "network",
    difficulty: "easy",
    points: 110,
    brief:
      "A perimeter firewall log was exported after the IDS flagged unusual activity. One source address is sweeping across many ports on a single server in seconds — a classic reconnaissance scan.",
    objective:
      "Identify the scanning source IP — the one address that hit many different ports in a short burst. Submit it as the flag.",
    artifacts: [
      {
        kind: "log",
        label: "fw-connections.log",
        content: `10:02:11 ALLOW 10.0.8.20 -> 10.0.8.5:443  (established, web)
10:02:12 ALLOW 10.0.8.34 -> 10.0.8.5:443  (established, web)
10:02:13 DROP  198.51.100.66 -> 10.0.8.5:20
10:02:13 DROP  198.51.100.66 -> 10.0.8.5:21
10:02:13 DROP  198.51.100.66 -> 10.0.8.5:22
10:02:13 DROP  198.51.100.66 -> 10.0.8.5:23
10:02:13 DROP  198.51.100.66 -> 10.0.8.5:25
10:02:14 DROP  198.51.100.66 -> 10.0.8.5:53
10:02:14 ALLOW 198.51.100.66 -> 10.0.8.5:80
10:02:14 DROP  198.51.100.66 -> 10.0.8.5:110
10:02:14 DROP  198.51.100.66 -> 10.0.8.5:143
10:02:14 ALLOW 198.51.100.66 -> 10.0.8.5:443
10:02:15 DROP  198.51.100.66 -> 10.0.8.5:445
10:02:15 DROP  198.51.100.66 -> 10.0.8.5:3306
10:02:15 DROP  198.51.100.66 -> 10.0.8.5:3389
10:02:16 ALLOW 10.0.8.20 -> 10.0.8.5:443  (established, web)`,
      },
    ],
    hints: [
      "Group the lines by source IP. Normal clients touch one service; a scanner touches many ports fast.",
      "One address hits ports 20, 21, 22, 23, 25, 53, 80, 110, 143, 443, 445, 3306, 3389 in about five seconds.",
      "The scanner is 198.51.100.66 — wrap it in the flag format.",
    ],
    flag: "CYBEROPS{198.51.100.66}",
    flagFormat: "CYBEROPS{ip.add.re.ss}",
    explanation:
      "198.51.100.66 connected to thirteen different ports on 10.0.8.5 within ~5 seconds — a textbook port sweep, most of it dropped by the firewall's default-deny rules. The other IPs made single, established web connections (normal). In response you'd rate-limit or block the source, confirm nothing on 80/443 was successfully abused, and make sure only intended ports are reachable. This is why IDS alerting on many-ports-from-one-host and a default-deny firewall matter.",
    skills: ["Log analysis", "Port-scan detection", "IDS/IPS", "Firewall policy"],
  },
  {
    id: "weak-md5-hashes",
    kind: "analysis",
    title: "Crack the Weak Hash",
    category: "cryptography",
    difficulty: "medium",
    points: 150,
    brief:
      "A breach dumped an app's users table. Passwords were stored as unsalted MD5 — a fast, broken choice that makes common passwords trivially reversible with a public lookup table.",
    objective:
      "Recover the admin account's password by matching its MD5 hash against the provided lookup table. Submit the plaintext as the flag.",
    artifacts: [
      {
        kind: "code",
        label: "users_dump.sql",
        language: "sql",
        content: `-- Recovered from the breached 'users' table (passwords are unsalted MD5)
INSERT INTO users (username, md5_password) VALUES
  ('bob',   '5f4dcc3b5aa765d61d8327deb882cf99'),
  ('carol', 'e10adc3949ba59abbe56e057f20f883e'),
  ('admin', '0d107d09f5bbe40cade3de5c71e9e9b7'),
  ('dave',  'd8578edf8458ce06fbc5bb76a58c5ca4');`,
      },
      {
        kind: "log",
        label: "known-md5.txt (public lookup of common passwords)",
        content: `5f4dcc3b5aa765d61d8327deb882cf99  password
e10adc3949ba59abbe56e057f20f883e  123456
d8578edf8458ce06fbc5bb76a58c5ca4  qwerty
0d107d09f5bbe40cade3de5c71e9e9b7  letmein
25f9e794323b453885f5181f1b624d0b  123456789`,
      },
    ],
    hints: [
      "The passwords are unsalted MD5, so identical passwords share the same hash — and common ones are already in public tables.",
      "Copy the admin row's hash and search for it in known-md5.txt.",
      "admin's hash 0d107d09f5bbe40cade3de5c71e9e9b7 maps to 'letmein'. Wrap it in the flag format.",
    ],
    flag: "CYBEROPS{letmein}",
    flagFormat: "CYBEROPS{the_password}",
    explanation:
      "Because the passwords were unsalted MD5, every common password has a fixed, well-known digest — admin's 0d10…e9b7 is simply MD5('letmein'), found instantly in a public lookup. No salt means identical passwords collide and one table cracks many accounts; MD5's speed means billions of guesses per second. The fix is a slow, salted, memory-hard password hash (Argon2id or bcrypt) with a unique per-user salt, never a fast general-purpose hash.",
    skills: ["Password cracking", "Weak hashing (MD5)", "Salting", "Password storage"],
  },
  {
    id: "jwt-alg-none",
    kind: "analysis",
    title: "The Token That Signs Itself",
    category: "code-review",
    difficulty: "medium",
    points: 150,
    brief:
      "An API authenticates requests with JSON Web Tokens. During review you capture one and pass it through a JWT inspector. The header and an insecure server make this token trivially forgeable.",
    objective:
      "Read the decoded token, explain why it can be forged, and submit the flag hidden in its payload.",
    artifacts: [
      {
        kind: "code",
        label: "captured.jwt",
        language: "text",
        content:
          "eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiIxMzM3IiwidXNlciI6Imd1ZXN0Iiwicm9sZSI6ImFkbWluIiwicmVjb3ZlcnkiOiJDWUJFUk9QU3thbGdfbm9uZV9tZWFuc19ub19zaWduYXR1cmV9In0.",
      },
      {
        kind: "code",
        label: "decoded (as a JWT inspector shows it)",
        language: "json",
        content: `HEADER:
{
  "alg": "none",
  "typ": "JWT"
}

PAYLOAD:
{
  "sub": "1337",
  "user": "guest",
  "role": "admin",
  "recovery": "CYBEROPS{alg_none_means_no_signature}"
}

SIGNATURE:
(empty — alg is "none", so the server verifies nothing)`,
      },
    ],
    hints: [
      "Look at the header's 'alg' field. What does 'none' mean for the signature?",
      "A JWT payload is only base64url-encoded, not encrypted — anyone with the token can read (and here, rewrite) the claims.",
      "The flag is the 'recovery' value in the decoded payload: CYBEROPS{alg_none_means_no_signature}.",
    ],
    flag: "CYBEROPS{alg_none_means_no_signature}",
    flagFormat: "CYBEROPS{...}",
    explanation:
      "The header says alg: none, so there is no signature to verify — a server that accepts it will trust any claims an attacker writes, including role: admin. Worse, the payload is only base64url-encoded (not encrypted), so its contents are fully readable. Fixes: reject 'none' and pin the expected algorithm/key server-side (never trust the token's declared alg, which also blocks RS256→HS256 confusion), verify the signature, validate aud/iss/exp, and never put secrets in a JWT payload.",
    skills: ["JWT security", "alg:none / algorithm confusion", "Token forgery", "Secure code review"],
  },

  // ── Terminal archetype ──────────────────────────────────────────────
  {
    id: "recon-open-port",
    kind: "terminal",
    title: "Recon: Find the Hidden Service",
    category: "network",
    difficulty: "medium",
    points: 160,
    brief:
      "You have shell access to a jump box on an authorised engagement. A target host (10.10.10.5) is running a service on a non-standard port, and its banner leaks a secret. Enumerate the host and grab it.",
    objective:
      "Scan the target, identify the service on the high port, read its HTTP response, and submit the flag hidden in the banner.",
    shellUser: "analyst@kali",
    cwd: "~",
    intro:
      "CyberOps simulated shell — offline, safe, scripted. Type 'help' for the commands available in this lab.\nTarget in scope: 10.10.10.5",
    commands: [
      {
        pattern: "^whoami$",
        output: "analyst",
      },
      {
        pattern: "^(ls|ls -la)$",
        output: "engagement-notes.txt  scope.txt  wordlists/",
      },
      {
        pattern: "^cat\\s+scope\\.txt$",
        output: "AUTHORISED SCOPE\n  10.10.10.5   (single host, black-box)\nRules: recon + banner grab only. No exploitation.",
      },
      {
        pattern: "^nmap(\\s+-[a-zA-Z]+)*\\s+10\\.10\\.10\\.5$",
        output:
          "Starting Nmap 7.94 ( https://nmap.org )\nNmap scan report for 10.10.10.5\nHost is up (0.011s latency).\nNot shown: 997 closed tcp ports\nPORT     STATE SERVICE\n22/tcp   open  ssh\n80/tcp   open  http\n8080/tcp open  http-alt\n\nNmap done: 1 IP address (1 host up) scanned in 1.42s\nTip: re-run with -sV to fingerprint service versions.",
      },
      {
        pattern: "^nmap\\s+-sV.*10\\.10\\.10\\.5$",
        output:
          "Starting Nmap 7.94 ( https://nmap.org )\nNmap scan report for 10.10.10.5\nPORT     STATE SERVICE  VERSION\n22/tcp   open  ssh      OpenSSH 8.9p1\n80/tcp   open  http     nginx 1.24.0\n8080/tcp open  http-alt Werkzeug/2.3 Python/3.11 (internal admin API)\n\nThe service on 8080 responds to plain HTTP. Try: curl http://10.10.10.5:8080/",
      },
      {
        pattern: "^curl\\s+(-[a-zA-Z]+\\s+)*(http://)?10\\.10\\.10\\.5:8080/?$",
        output:
          "HTTP/1.1 200 OK\nServer: Werkzeug/2.3 Python/3.11\nContent-Type: text/html\n\n<html>\n  <head><title>Internal Admin API</title></head>\n  <body>\n    <h1>maintenance</h1>\n    <!-- build token: CYBEROPS{h1dd3n_h1gh_p0rt} -->\n  </body>\n</html>",
      },
      {
        pattern: "^curl\\s+(-[a-zA-Z]+\\s+)*(http://)?10\\.10\\.10\\.5(:80)?/?$",
        output:
          "HTTP/1.1 200 OK\nServer: nginx/1.24.0\nContent-Type: text/html\n\n<html><body><h1>Welcome</h1><p>Nothing to see here.</p></body></html>",
      },
      {
        pattern: "^ssh\\b",
        output: "Permission denied (publickey). Scope is recon only — no login required.",
      },
    ],
    suggested: [
      "cat scope.txt",
      "nmap 10.10.10.5",
      "nmap -sV 10.10.10.5",
      "curl http://10.10.10.5:8080/",
    ],
    fallback: "command not found (this is a scripted lab). Type 'help' to see what's available.",
    hints: [
      "Start broad: run nmap against 10.10.10.5 to see which ports are open.",
      "The interesting one is 8080. Fingerprint versions with 'nmap -sV', then talk to it over HTTP.",
      "curl the service on port 8080 and read the raw HTML — the flag is tucked in an HTML comment.",
    ],
    flag: "CYBEROPS{h1dd3n_h1gh_p0rt}",
    flagFormat: "CYBEROPS{...}",
    explanation:
      "Basic enumeration wins: nmap revealed a service on non-standard port 8080, '-sV' fingerprinted it as an internal admin API over plain HTTP, and curling it exposed a build token leaked in an HTML comment. Lessons: don't run internal services on plaintext HTTP, never leave secrets in source/comments served to clients, and firewall non-public ports.",
    skills: ["Recon & enumeration", "nmap", "Banner grabbing", "HTTP inspection"],
  },

  // ── Web archetype (live mock target) ────────────────────────────────
  {
    id: "sqli-login-bypass",
    kind: "web",
    title: "Bypass the Login (SQLi)",
    category: "web",
    difficulty: "easy",
    points: 140,
    brief:
      "TrustBank's login page builds its SQL query by pasting your input straight into the statement. This is a safe replica — attack it directly in the browser frame below and log in as admin without knowing the password.",
    objective:
      "Craft an input that makes the authentication query always true, log in, and submit the flag shown on the admin page.",
    scenario: "sqli-login",
    appName: "TrustBank",
    url: "http://trustbank.local/login",
    fields: [
      { name: "username", label: "Username", type: "text", placeholder: "e.g. admin" },
      { name: "password", label: "Password", type: "password", placeholder: "••••••••" },
    ],
    successMessage: "Authenticated as admin",
    hints: [
      "The server runs: SELECT * FROM users WHERE username='<you>' AND password='<you>'. Watch the query log update as you type.",
      "Close the username quote and add a condition that's always true, e.g. a tautology with OR.",
      "Try username:  ' OR '1'='1   and any password. The query becomes always-true and returns the first user.",
    ],
    flag: "CYBEROPS{no_prepared_statements}",
    flagFormat: "CYBEROPS{...}",
    explanation:
      "Entering ' OR '1'='1 closed the username string and appended an always-true OR, so the WHERE clause matched every row and the app logged you in as the first user (admin) — no password needed. The query log made the concatenation visible. The fix is parameterised/prepared statements that bind input as data, never as SQL, plus least-privilege DB accounts.",
    skills: ["SQL injection", "Authentication bypass", "Web exploitation"],
  },
  {
    id: "xss-reflected-search",
    kind: "web",
    title: "Reflected XSS in Search",
    category: "web",
    difficulty: "easy",
    points: 140,
    brief:
      "ShopNest's product search echoes your query straight back onto the results page without encoding it. This is a safe replica — craft a search term that runs your own JavaScript in the page.",
    objective:
      "Submit a payload that gets executed as script (not shown as text). When it fires, the page reveals the flag.",
    scenario: "xss-search",
    appName: "ShopNest",
    url: "http://shopnest.local/search",
    fields: [
      { name: "q", label: "Search", type: "text", placeholder: "Search products…" },
    ],
    successMessage: "Reflected XSS confirmed.",
    hints: [
      "Search for a plain word first and read the 'HTML the server returned' panel — your input lands inside a <p> tag with no escaping.",
      "If you can inject raw HTML, you can inject a <script> tag or an element with an event handler.",
      "Try:  <script>alert(1)</script>  or  <img src=x onerror=alert(1)>  — either one breaks out of the text and executes.",
    ],
    flag: "CYBEROPS{r3fl3ct3d_xss_no_encoding}",
    flagFormat: "CYBEROPS{...}",
    explanation:
      "The search term was pasted into the results HTML without output encoding, so a <script> tag (or an onerror handler on a broken <img>) stopped being text and started being executable markup that ran in the victim's browser. Real impact: session-cookie theft, keylogging, or acting as the user. The fix is context-aware output encoding (HTML-encode reflected values so < becomes &lt;), plus a Content-Security-Policy that blocks inline script as defence in depth.",
    skills: ["Cross-site scripting (XSS)", "Output encoding", "Web exploitation"],
  },

  // ── Terminal archetype (IDOR / broken access control) ───────────────
  {
    id: "idor-account-api",
    kind: "terminal",
    title: "IDOR: Read Another User's Account",
    category: "web",
    difficulty: "medium",
    points: 160,
    brief:
      "On an authorised test you have a normal user account (id 1001) and a valid session token for QuickPay's API. The account endpoint takes an id in the URL but never checks that the id belongs to you. Walk the ids and pull data you shouldn't see.",
    objective:
      "Query the account API for your own record, then for a neighbouring id, and submit the flag exposed in the record that isn't yours.",
    shellUser: "analyst@kali",
    cwd: "~",
    intro:
      "CyberOps simulated shell — offline, safe, scripted. Type 'help' for the commands available in this lab.\nIn scope: https://api.quickpay.local  (your user id: 1001, token already exported as $TOKEN)",
    commands: [
      {
        pattern: "^whoami$",
        output: "analyst  (test account: user id 1001)",
      },
      {
        pattern: "^(ls|ls -la)$",
        output: "engagement-notes.txt  scope.txt",
      },
      {
        pattern: "^cat\\s+scope\\.txt$",
        output:
          "AUTHORISED SCOPE\n  https://api.quickpay.local/*   (authenticated API testing approved)\nYou are user id 1001. Test for broken object-level authorisation (IDOR).",
      },
      {
        pattern: "^echo\\s+\\$TOKEN$",
        output: "eyJhbGciOiJIUzI1NiJ9.session-for-user-1001.stub-token",
      },
      {
        pattern: "^curl\\s+.*api\\.quickpay\\.local/accounts/1001/?(\\s.*)?$",
        output:
          "HTTP/1.1 200 OK\nContent-Type: application/json\n\n{\n  \"id\": 1001,\n  \"name\": \"You (test user)\",\n  \"email\": \"analyst@quickpay.local\",\n  \"balance\": \"$412.09\",\n  \"note\": \"This is your own record — now try a neighbouring id.\"\n}",
      },
      {
        pattern: "^curl\\s+.*api\\.quickpay\\.local/accounts/1002/?(\\s.*)?$",
        output:
          "HTTP/1.1 200 OK\nContent-Type: application/json\n\n{\n  \"id\": 1002,\n  \"name\": \"Priya Nair\",\n  \"email\": \"priya.nair@quickpay.local\",\n  \"balance\": \"$8,730.55\",\n  \"recovery_flag\": \"CYBEROPS{1d0r_no_0wnership_ch3ck}\"\n}",
      },
      {
        pattern: "^curl\\s+.*api\\.quickpay\\.local/accounts/100[3-9]/?(\\s.*)?$",
        output:
          "HTTP/1.1 200 OK\nContent-Type: application/json\n\n{\n  \"id\": \"…\",\n  \"name\": \"another customer\",\n  \"balance\": \"redacted for this lab\",\n  \"hint\": \"The record you want is id 1002.\"\n}",
      },
      {
        pattern: "^curl\\b",
        output:
          "curl: try the account endpoint, e.g.  curl -H \"Authorization: Bearer $TOKEN\" https://api.quickpay.local/accounts/1001",
      },
    ],
    suggested: [
      "cat scope.txt",
      'curl -H "Authorization: Bearer $TOKEN" https://api.quickpay.local/accounts/1001',
      'curl -H "Authorization: Bearer $TOKEN" https://api.quickpay.local/accounts/1002',
    ],
    fallback: "command not found (this is a scripted lab). Type 'help' to see what's available.",
    hints: [
      "First pull your own record: curl the /accounts/1001 endpoint with your Authorization header.",
      "The id in the URL is the only thing deciding whose data you get — and the server never checks it's yours. Increment it.",
      "curl /accounts/1002 with the same token; the flag is in that record's recovery_flag field.",
    ],
    flag: "CYBEROPS{1d0r_no_0wnership_ch3ck}",
    flagFormat: "CYBEROPS{...}",
    explanation:
      "The API authenticated you (a valid token) but never authorised the specific object — it returned whatever account id was in the URL without checking you own it. That's an Insecure Direct Object Reference / broken object-level authorisation: changing 1001 to 1002 leaked another customer's data. The fix is a server-side ownership check on every request (does the authenticated user own or have a role permitting this object?), never trusting the client-supplied id, and denying by default.",
    skills: ["Broken access control", "IDOR / BOLA", "API security", "Authorisation testing"],
  },
];

export function getLabById(id: string): Lab | undefined {
  return LABS.find((l) => l.id === id);
}
