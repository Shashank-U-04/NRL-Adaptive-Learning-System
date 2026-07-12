// Local, offline lab progress. Captured flags and the ethics acknowledgement
// are stored in localStorage so the labs work without any backend call.
// (Server-side progress can be layered on later via the existing /learning/lab route.)

const SOLVED_KEY = "cyberops:labs:solved";
const ETHICS_KEY = "cyberops:labs:ethics-ack";

export function getSolved(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SOLVED_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function isSolved(id: string): boolean {
  return getSolved().includes(id);
}

export function markSolved(id: string): void {
  if (typeof window === "undefined") return;
  const set = new Set(getSolved());
  set.add(id);
  localStorage.setItem(SOLVED_KEY, JSON.stringify([...set]));
}

export function hasAcceptedEthics(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(ETHICS_KEY) === "1";
}

export function acceptEthics(): void {
  if (typeof window !== "undefined") localStorage.setItem(ETHICS_KEY, "1");
}
