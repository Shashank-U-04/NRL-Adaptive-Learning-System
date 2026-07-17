"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Code2, TriangleAlert, RotateCcw } from "lucide-react";
import { WebField } from "./types";
import { isXssPayload } from "./detectors";

interface MockXssAppProps {
  appName: string;
  url: string;
  fields: WebField[];
  successMessage: string;
  flag: string;
}

/** A self-contained, deterministic mock of a reflected-XSS search page. The
 *  "server" echoes the query straight back into the results HTML with no
 *  encoding. We simulate the vulnerability: the raw input is only ever rendered
 *  as TEXT here (so our own app is never actually injected), and a script-like
 *  payload flips a "script executed" state that reveals the flag. Nothing here
 *  runs the user's markup or makes a real request. */
export default function MockXssApp({ appName, url, fields, successMessage, flag }: MockXssAppProps) {
  const searchName = fields[0]?.name ?? "q";
  const [term, setTerm] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [executed, setExecuted] = useState(false);

  const run = () => {
    setSubmitted(term);
    setExecuted(isXssPayload(term));
  };

  const reset = () => {
    setTerm("");
    setSubmitted(null);
    setExecuted(false);
  };

  // The vulnerable server's response: query pasted into the results markup with
  // no output encoding. Shown as text in the source panel to teach the flaw.
  const reflectedSource =
    submitted !== null
      ? `<div class="results">\n  <p>You searched for: ${submitted}</p>\n  <p>0 products matched.</p>\n</div>`
      : "";

  return (
    <div
      style={{
        borderRadius: 14,
        overflow: "hidden",
        border: "1px solid rgba(15,23,42,0.12)",
        boxShadow: "0 14px 44px -18px rgba(70,60,150,0.35)",
        background: "#fff",
      }}
    >
      {/* Browser chrome */}
      <div
        style={{
          display: "flex", alignItems: "center", gap: 10, padding: "9px 14px",
          background: "#eef0f6", borderBottom: "1px solid rgba(15,23,42,0.08)",
        }}
      >
        <span style={{ display: "flex", gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 999, background: "#f43f5e" }} />
          <span style={{ width: 10, height: 10, borderRadius: 999, background: "#f59e0b" }} />
          <span style={{ width: 10, height: 10, borderRadius: 999, background: "#10b981" }} />
        </span>
        <div
          className="mono"
          style={{
            flex: 1, background: "#fff", border: "1px solid rgba(15,23,42,0.1)", borderRadius: 8,
            padding: "4px 10px", fontSize: 11.5, color: "#64748b",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}
        >
          {submitted !== null
            ? `${url}?${searchName}=${encodeURIComponent(submitted).slice(0, 48)}`
            : url}
        </div>
      </div>

      {/* Page body */}
      <div style={{ padding: "24px", minHeight: 300, background: "linear-gradient(180deg,#f7f8fc,#eef1fb)" }}>
        <div style={{ maxWidth: 460, margin: "0 auto" }}>
          {/* Store header */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: "#4f46e5", display: "grid", placeItems: "center", color: "#fff", fontWeight: 700 }}>
              {appName.slice(0, 1)}
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b" }}>{appName}</div>
          </div>

          {/* Search bar */}
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, background: "#fff", border: "1px solid rgba(15,23,42,0.14)", borderRadius: 9, padding: "0 11px" }}>
              <Search size={15} color="#94a3b8" />
              <input
                value={term}
                placeholder={fields[0]?.placeholder ?? "Search products…"}
                spellCheck={false}
                autoComplete="off"
                onChange={(e) => setTerm(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") run(); }}
                className="mono"
                style={{
                  flex: 1, height: 40, border: "none", outline: "none", background: "transparent",
                  fontSize: 13, color: "#1e293b",
                }}
              />
            </div>
            <button
              onClick={run}
              style={{
                height: 40, padding: "0 16px", borderRadius: 9, border: "none", cursor: "pointer",
                background: "#4f46e5", color: "#fff", fontSize: 13.5, fontWeight: 600,
              }}
            >
              Search
            </button>
          </div>

          {/* Results / reflected area */}
          {submitted !== null && (
            <div style={{ background: "#fff", border: "1px solid rgba(15,23,42,0.1)", borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 13, color: "#475569", marginBottom: 4 }}>
                You searched for:{" "}
                {/* Rendered as TEXT — the real vuln is simulated below, never injected here. */}
                <span className="mono" style={{ color: "#1e293b" }}>{submitted || "(empty)"}</span>
              </div>
              <div style={{ fontSize: 13, color: "#94a3b8" }}>0 products matched.</div>
            </div>
          )}

          {/* Simulated script execution — the "alert()" the payload would fire */}
          <AnimatePresence>
            {executed && (
              <motion.div
                key="alert"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                style={{ marginTop: 14, borderRadius: 12, overflow: "hidden", border: "1px solid #fca5a5" }}
              >
                {/* Fake OS-style alert dialog */}
                <div style={{ background: "#fee2e2", padding: "9px 14px", display: "flex", alignItems: "center", gap: 8, borderBottom: "1px solid #fca5a5" }}>
                  <TriangleAlert size={15} color="#dc2626" />
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: "#991b1b" }}>
                    {url.replace(/^https?:\/\//, "").replace(/\/.*$/, "")} says
                  </span>
                </div>
                <div style={{ background: "#fff", padding: "16px 14px" }}>
                  <p style={{ margin: "0 0 8px", fontSize: 13.5, color: "#1e293b", fontWeight: 600 }}>
                    Your script executed in the page. {successMessage}
                  </p>
                  <p style={{ margin: "0 0 12px", fontSize: 12.5, color: "#64748b", lineHeight: 1.55 }}>
                    A real payload could steal this user&apos;s session cookie, keylog the page, or
                    make requests as them. Here it just proves execution and hands you the flag:
                  </p>
                  <code
                    className="mono"
                    style={{ display: "inline-block", background: "#eef2ff", color: "#4338ca", padding: "6px 12px", borderRadius: 8, fontSize: 13, fontWeight: 600 }}
                  >
                    {flag}
                  </code>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Server response source — teaches WHY it works (unescaped reflection) */}
          {submitted !== null && (
            <div style={{ marginTop: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#94a3b8", marginBottom: 6 }}>
                <Code2 size={12} /> HTML the server returned (input reflected unescaped)
              </div>
              <div
                className="mono"
                style={{
                  background: "#0e1020", color: "#a5b4fc", padding: "10px 12px", borderRadius: 8,
                  fontSize: 11.5, lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-word",
                }}
              >
                {reflectedSource}
              </div>
            </div>
          )}

          {submitted !== null && (
            <button className="btn btn-ghost" style={{ marginTop: 14, height: 34, fontSize: 12 }} onClick={reset}>
              <RotateCcw size={13} /> Reset target
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
