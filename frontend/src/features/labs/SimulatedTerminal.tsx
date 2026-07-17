"use client";

import { useEffect, useRef, useState } from "react";
import { TerminalIcon } from "lucide-react";
import { TerminalCommand } from "./types";

interface Line {
  kind: "cmd" | "out";
  text: string;
}

interface SimulatedTerminalProps {
  shellUser: string;
  cwd: string;
  intro: string;
  commands: TerminalCommand[];
  suggested: string[];
  fallback?: string;
}

const DEFAULT_FALLBACK = "command not found. Type 'help' for available commands.";

/** A fully offline, scripted shell. Typed commands are matched (in order,
 *  case-insensitively) against `commands` regex patterns; the first match's
 *  output is printed. No command ever performs a real network or system call.
 *  `help` lists the suggested commands and `clear` resets the screen. */
export default function SimulatedTerminal({
  shellUser, cwd, intro, commands, suggested, fallback,
}: SimulatedTerminalProps) {
  const [lines, setLines] = useState<Line[]>([{ kind: "out", text: intro }]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const prompt = `${shellUser}:${cwd}$`;

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [lines]);

  const run = (raw: string) => {
    const cmd = raw.trim();
    const next: Line[] = [{ kind: "cmd", text: `${prompt} ${raw}` }];

    if (cmd.length === 0) {
      setLines((l) => [...l, ...next]);
      return;
    }
    if (cmd === "clear") {
      setLines([]);
      return;
    }
    if (cmd === "help") {
      next.push({
        kind: "out",
        text: "Available commands in this lab:\n  " + suggested.join("\n  ") + "\n  clear    (wipe the screen)",
      });
      setLines((l) => [...l, ...next]);
      return;
    }

    const hit = commands.find((c) => {
      try {
        return new RegExp(c.pattern, "i").test(cmd);
      } catch {
        return false;
      }
    });
    next.push({ kind: "out", text: hit ? hit.output : (fallback ?? DEFAULT_FALLBACK) });
    setLines((l) => [...l, ...next]);
  };

  const onSubmit = () => {
    const raw = input;
    run(raw);
    if (raw.trim()) setHistory((h) => [...h, raw.trim()]);
    setHistIdx(-1);
    setInput("");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onSubmit();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const idx = histIdx < 0 ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(idx);
      setInput(history[idx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx < 0) return;
      const idx = histIdx + 1;
      if (idx >= history.length) {
        setHistIdx(-1);
        setInput("");
      } else {
        setHistIdx(idx);
        setInput(history[idx]);
      }
    }
  };

  return (
    <div
      style={{
        borderRadius: 14,
        overflow: "hidden",
        border: "1px solid rgba(15,23,42,0.10)",
        background: "#0a0c1a",
        boxShadow: "0 14px 44px -18px rgba(70,60,150,0.4)",
      }}
    >
      {/* Title bar */}
      <div
        style={{
          display: "flex", alignItems: "center", gap: 10, padding: "9px 14px",
          background: "rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <span style={{ display: "flex", gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 999, background: "#f43f5e" }} />
          <span style={{ width: 10, height: 10, borderRadius: 999, background: "#f59e0b" }} />
          <span style={{ width: 10, height: 10, borderRadius: 999, background: "#10b981" }} />
        </span>
        <TerminalIcon size={13} color="rgba(255,255,255,0.55)" />
        <span className="mono" style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", letterSpacing: "0.02em" }}>
          {shellUser} — simulated shell
        </span>
      </div>

      {/* Screen */}
      <div
        ref={bodyRef}
        onClick={() => inputRef.current?.focus()}
        className="mono scroll-y"
        style={{
          padding: "12px 14px", height: 320, overflowY: "auto", cursor: "text",
          fontSize: 12.5, lineHeight: 1.6,
        }}
      >
        {lines.map((l, i) => (
          <div
            key={i}
            style={{
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              color: l.kind === "cmd" ? "#c7d2fe" : "rgba(226,232,240,0.92)",
            }}
          >
            {l.text}
          </div>
        ))}
        {/* Live input line */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: "#5eead4", whiteSpace: "nowrap" }}>{prompt}</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            aria-label="Terminal command input"
            style={{
              flex: 1, background: "transparent", border: "none", outline: "none",
              color: "#e2e8f0", fontFamily: "inherit", fontSize: "inherit", padding: 0,
            }}
          />
        </div>
      </div>

      {/* Suggested command chips */}
      <div
        style={{
          display: "flex", flexWrap: "wrap", gap: 6, padding: "10px 12px",
          borderTop: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)",
        }}
      >
        {suggested.map((s) => (
          <button
            key={s}
            className="mono"
            onClick={() => { setInput(s); inputRef.current?.focus(); }}
            style={{
              fontSize: 11.5, color: "rgba(226,232,240,0.85)", cursor: "pointer",
              background: "rgba(129,140,248,0.12)", border: "1px solid rgba(129,140,248,0.25)",
              borderRadius: 7, padding: "3px 9px",
            }}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
