// Virtual sandbox lab types.
//
// Every lab is fully self-contained and simulated — nothing touches real
// systems. There are three archetypes, distinguished by `kind`:
//   - "analysis": inspect read-only artifacts (logs, code, captures) to find
//     a vulnerability, then submit a CTF-style flag.
//   - "terminal": drive a fake shell whose commands return pre-scripted output;
//     reaching the goal state surfaces the flag.
//   - "web":      attack a mock vulnerable web app whose JS "server" responds
//     deterministically; the exploit reveals the flag.

export type LabCategory =
  | "web"
  | "network"
  | "cryptography"
  | "forensics"
  | "code-review";

export type LabDifficulty = "easy" | "medium" | "hard";

export type LabKind = "analysis" | "terminal" | "web";

/** Fields shared by every lab archetype. */
export interface LabBase {
  id: string;
  kind: LabKind;
  title: string;
  category: LabCategory;
  difficulty: LabDifficulty;
  points: number;
  brief: string; // the scenario / setup
  objective: string; // what to find and submit
  hints: string[];
  flag: string; // canonical answer, e.g. "CYBEROPS{192.168.14.77}"
  flagFormat: string; // shown near the input, e.g. "CYBEROPS{...}"
  explanation: string; // revealed after solving
  skills: string[];
}

export interface PcapRow {
  no: number;
  time: string;
  src: string;
  dst: string;
  proto: string;
  info: string;
}

export interface LabArtifact {
  kind: "log" | "code" | "pcap" | "http";
  label: string; // filename / capture name, e.g. "auth.log"
  language?: string; // for code artifacts
  content?: string; // raw text for log/code/http
  rows?: PcapRow[]; // for pcap artifacts
}

/** Inspect-the-evidence lab. */
export interface AnalysisLab extends LabBase {
  kind: "analysis";
  artifacts: LabArtifact[];
}

/** One scripted command in a simulated terminal.
 *  `pattern` is a regex source string matched (case-insensitively) against the
 *  trimmed command line. The first matching entry wins. */
export interface TerminalCommand {
  pattern: string;
  output: string; // supports \n; may embed the flag once the goal is reached
}

/** Simulated-shell lab. The learner types curated commands; one path's output
 *  reveals the flag, which they then submit. No real network calls ever. */
export interface TerminalLab extends LabBase {
  kind: "terminal";
  shellUser: string; // prompt user@host, e.g. "analyst@kali"
  cwd: string; // prompt working dir, e.g. "~"
  intro: string; // banner printed when the shell loads
  commands: TerminalCommand[];
  suggested: string[]; // starter commands surfaced as clickable chips
  fallback?: string; // shown for an unmatched command
}

/** A field in the mock web app's login form. */
export interface WebField {
  name: string;
  label: string;
  type: "text" | "password";
  placeholder?: string;
}

/** Mock-vulnerable-web-app lab. The component renders `scenario` inside a
 *  browser-chrome frame; a deterministic JS mock evaluates the submitted input.
 *  Scenarios:
 *   - "sqli-login":  an injection payload bypasses a naive login query.
 *   - "xss-search":  a reflected search page echoes input unsanitised, so a
 *     script-like payload "executes" (simulated) and reveals the flag. */
export interface WebLab extends LabBase {
  kind: "web";
  scenario: "sqli-login" | "xss-search";
  appName: string; // shown in the fake browser (e.g. "TrustBank")
  url: string; // fake address bar value, e.g. "http://trustbank.local/login"
  fields: WebField[];
  successMessage: string; // banner shown once the exploit lands
}

export type Lab = AnalysisLab | TerminalLab | WebLab;

/** Case-insensitive, whitespace-trimmed flag comparison. Also accepts the
 *  inner token when the student omits the CYBEROPS{...} wrapper. */
export function checkFlag(lab: Pick<LabBase, "flag">, submitted: string): boolean {
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, "");
  const target = norm(lab.flag);
  const given = norm(submitted);
  if (!given) return false;
  if (given === target) return true;
  const inner = target.replace(/^cyberops\{/, "").replace(/\}$/, "");
  return given === inner || given === `cyberops{${inner}}`;
}

export const CATEGORY_LABEL: Record<LabCategory, string> = {
  web: "Web",
  network: "Network",
  cryptography: "Cryptography",
  forensics: "Forensics",
  "code-review": "Code Review",
};

export const DIFFICULTY_PILL: Record<LabDifficulty, string> = {
  easy: "pill-easy",
  medium: "pill-medium",
  hard: "pill-hard",
};

export const KIND_LABEL: Record<LabKind, string> = {
  analysis: "Analysis",
  terminal: "Terminal",
  web: "Live Target",
};
