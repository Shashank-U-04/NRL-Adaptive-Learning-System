import { AnalysisLab } from "./types";

// Starter analysis labs. Each is fully self-contained and safe — the student
// inspects the artifact to find the answer, then submits the flag. Add more
// by appending to this array; the hub renders whatever is here.

export const LABS: AnalysisLab[] = [
  {
    id: "auth-log-bruteforce",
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
];

export function getLabById(id: string): AnalysisLab | undefined {
  return LABS.find((l) => l.id === id);
}
