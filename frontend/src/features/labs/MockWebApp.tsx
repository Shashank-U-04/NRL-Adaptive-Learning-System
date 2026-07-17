"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, ShieldAlert, Server, RotateCcw } from "lucide-react";
import { WebField } from "./types";
import { isSqliBypass } from "./detectors";

interface MockWebAppProps {
  appName: string;
  url: string;
  fields: WebField[];
  successMessage: string;
  flag: string;
}

/** A self-contained, deterministic mock of a vulnerable login page. The "server"
 *  is the local `attempt()` function — it builds the naive SQL string from the
 *  raw inputs and "succeeds" whenever an injection rewrites the query's logic.
 *  Nothing here makes a real request; it only simulates the vulnerable app. */
export default function MockWebApp({ appName, url, fields, successMessage, flag }: MockWebAppProps) {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(fields.map((f) => [f.name, ""]))
  );
  const [query, setQuery] = useState<string | null>(null);
  const [result, setResult] = useState<"idle" | "denied" | "granted">("idle");

  const userVal = values[fields[0]?.name] ?? "";
  const passVal = values[fields[1]?.name] ?? "";

  const attempt = () => {
    // The vulnerable app concatenates raw input straight into the query.
    const builtQuery =
      `SELECT * FROM users WHERE username='${userVal}' AND password='${passVal}'`;
    setQuery(builtQuery);
    const bypassed = isSqliBypass(userVal) || isSqliBypass(passVal);
    setResult(bypassed ? "granted" : "denied");
  };

  const reset = () => {
    setValues(Object.fromEntries(fields.map((f) => [f.name, ""])));
    setQuery(null);
    setResult("idle");
  };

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
            padding: "4px 10px", fontSize: 11.5, color: "#64748b", display: "flex", alignItems: "center", gap: 6,
          }}
        >
          <Lock size={11} color="#94a3b8" /> {result === "granted" ? url.replace(/\/login$/, "/dashboard") : url}
        </div>
      </div>

      {/* Page body */}
      <div style={{ padding: "28px 24px", minHeight: 300, background: "linear-gradient(180deg,#f7f8fc,#eef1fb)" }}>
        <AnimatePresence mode="wait">
          {result === "granted" ? (
            <motion.div
              key="dash"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ maxWidth: 440, margin: "0 auto" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                <div style={{ width: 34, height: 34, borderRadius: 9, background: "#4f46e5", display: "grid", placeItems: "center", color: "#fff", fontWeight: 700 }}>
                  {appName.slice(0, 1)}
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b" }}>{appName} — Admin</div>
                  <div style={{ fontSize: 12, color: "#16a34a", fontWeight: 600 }}>{successMessage}</div>
                </div>
              </div>
              <div style={{ background: "#fff", border: "1px solid rgba(15,23,42,0.1)", borderRadius: 12, padding: 18 }}>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#94a3b8", marginBottom: 8 }}>
                  Internal note (admin only)
                </div>
                <p style={{ fontSize: 13.5, color: "#475569", lineHeight: 1.6, margin: "0 0 10px" }}>
                  You bypassed authentication without valid credentials. The secret below is your flag:
                </p>
                <code
                  className="mono"
                  style={{ display: "inline-block", background: "#eef2ff", color: "#4338ca", padding: "6px 12px", borderRadius: 8, fontSize: 13, fontWeight: 600 }}
                >
                  {flag}
                </code>
              </div>
              <button className="btn btn-ghost" style={{ marginTop: 14, height: 34, fontSize: 12 }} onClick={reset}>
                <RotateCcw size={13} /> Log out / reset target
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="login"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ maxWidth: 340, margin: "0 auto" }}
            >
              <div style={{ textAlign: "center", marginBottom: 18 }}>
                <div style={{ width: 40, height: 40, borderRadius: 11, background: "#4f46e5", display: "grid", placeItems: "center", color: "#fff", fontWeight: 700, margin: "0 auto 10px" }}>
                  {appName.slice(0, 1)}
                </div>
                <div style={{ fontSize: 17, fontWeight: 700, color: "#1e293b" }}>{appName}</div>
                <div style={{ fontSize: 12.5, color: "#94a3b8" }}>Sign in to your account</div>
              </div>

              <div style={{ background: "#fff", border: "1px solid rgba(15,23,42,0.1)", borderRadius: 12, padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
                {fields.map((f) => (
                  <div key={f.name}>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#475569", marginBottom: 5 }}>
                      {f.label}
                    </label>
                    <input
                      type={f.type}
                      value={values[f.name] ?? ""}
                      placeholder={f.placeholder}
                      spellCheck={false}
                      autoComplete="off"
                      onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                      onKeyDown={(e) => { if (e.key === "Enter") attempt(); }}
                      className="mono"
                      style={{
                        width: "100%", boxSizing: "border-box", padding: "9px 11px", fontSize: 13,
                        border: "1px solid rgba(15,23,42,0.14)", borderRadius: 8, background: "#f8fafc", color: "#1e293b",
                      }}
                    />
                  </div>
                ))}
                <button
                  onClick={attempt}
                  style={{
                    marginTop: 4, height: 40, borderRadius: 9, border: "none", cursor: "pointer",
                    background: "#4f46e5", color: "#fff", fontSize: 13.5, fontWeight: 600,
                  }}
                >
                  Sign in
                </button>

                {result === "denied" && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "#dc2626", fontWeight: 600 }}
                  >
                    <ShieldAlert size={14} /> Invalid username or password.
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Server-side query log — teaches WHY the injection works */}
        {query && (
          <div style={{ maxWidth: 440, margin: "18px auto 0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#94a3b8", marginBottom: 6 }}>
              <Server size={12} /> Query the server ran
            </div>
            <div
              className="mono"
              style={{
                background: "#0e1020", color: "#a5b4fc", padding: "10px 12px", borderRadius: 8,
                fontSize: 11.5, lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-word",
              }}
            >
              {query}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
