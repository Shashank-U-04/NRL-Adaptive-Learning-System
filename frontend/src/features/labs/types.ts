// Virtual sandbox lab types.
// Analysis labs present read-only artifacts (logs, code, captures) that the
// student inspects to find a vulnerability, then submits a CTF-style flag.
// Everything is self-contained and simulated — nothing touches real systems.

export type LabCategory =
  | "web"
  | "network"
  | "cryptography"
  | "forensics"
  | "code-review";

export type LabDifficulty = "easy" | "medium" | "hard";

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

export interface AnalysisLab {
  id: string;
  title: string;
  category: LabCategory;
  difficulty: LabDifficulty;
  points: number;
  brief: string; // the scenario / setup
  objective: string; // what to find and submit
  artifacts: LabArtifact[];
  hints: string[];
  flag: string; // canonical answer, e.g. "CYBEROPS{192.168.14.77}"
  flagFormat: string; // shown near the input, e.g. "CYBEROPS{...}"
  explanation: string; // revealed after solving
  skills: string[];
}

/** Case-insensitive, whitespace-trimmed flag comparison. Also accepts the
 *  inner token when the student omits the CYBEROPS{...} wrapper. */
export function checkFlag(lab: AnalysisLab, submitted: string): boolean {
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
