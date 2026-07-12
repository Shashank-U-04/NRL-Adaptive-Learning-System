"use client";

import { LabArtifact } from "./types";
import { FileText, FileCode, Radio, Globe } from "lucide-react";

const KIND_ICON = {
  log: FileText,
  code: FileCode,
  pcap: Radio,
  http: Globe,
} as const;

/** Renders a read-only lab artifact. Logs/code/http use a dark terminal-style
 *  panel with line numbers; pcap uses a packet table. */
export default function ArtifactViewer({ artifact }: { artifact: LabArtifact }) {
  const Icon = KIND_ICON[artifact.kind];

  return (
    <div
      style={{
        borderRadius: 14,
        overflow: "hidden",
        border: "1px solid rgba(15,23,42,0.10)",
        background: "#0e1020",
        boxShadow: "0 12px 40px -18px rgba(70,60,150,0.35)",
      }}
    >
      {/* Title bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "9px 14px",
          background: "rgba(255,255,255,0.04)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <span style={{ display: "flex", gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 999, background: "#f43f5e" }} />
          <span style={{ width: 10, height: 10, borderRadius: 999, background: "#f59e0b" }} />
          <span style={{ width: 10, height: 10, borderRadius: 999, background: "#10b981" }} />
        </span>
        <Icon size={13} color="rgba(255,255,255,0.55)" />
        <span
          className="mono"
          style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", letterSpacing: "0.02em" }}
        >
          {artifact.label}
        </span>
      </div>

      {/* Body */}
      {artifact.kind === "pcap" && artifact.rows ? (
        <div style={{ overflowX: "auto" }}>
          <table className="mono" style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ color: "rgba(255,255,255,0.45)", textAlign: "left" }}>
                {["No.", "Time", "Source", "Destination", "Proto", "Info"].map((h) => (
                  <th key={h} style={{ padding: "8px 12px", borderBottom: "1px solid rgba(255,255,255,0.10)", fontWeight: 600, whiteSpace: "nowrap" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {artifact.rows.map((r) => (
                <tr key={r.no} style={{ color: "rgba(226,232,240,0.9)" }}>
                  <td style={{ padding: "6px 12px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>{r.no}</td>
                  <td style={{ padding: "6px 12px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>{r.time}</td>
                  <td style={{ padding: "6px 12px", borderBottom: "1px solid rgba(255,255,255,0.05)", color: "#a5b4fc" }}>{r.src}</td>
                  <td style={{ padding: "6px 12px", borderBottom: "1px solid rgba(255,255,255,0.05)", color: "#a5b4fc" }}>{r.dst}</td>
                  <td style={{ padding: "6px 12px", borderBottom: "1px solid rgba(255,255,255,0.05)", color: "#5eead4" }}>{r.proto}</td>
                  <td style={{ padding: "6px 12px", borderBottom: "1px solid rgba(255,255,255,0.05)", whiteSpace: "nowrap" }}>{r.info}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ overflowX: "auto", maxHeight: 380, overflowY: "auto" }}>
          <table className="mono" style={{ borderCollapse: "collapse", fontSize: 12.5, width: "100%" }}>
            <tbody>
              {(artifact.content ?? "").split("\n").map((line, i) => (
                <tr key={i}>
                  <td
                    style={{
                      userSelect: "none",
                      textAlign: "right",
                      padding: "1px 12px 1px 14px",
                      color: "rgba(255,255,255,0.28)",
                      borderRight: "1px solid rgba(255,255,255,0.07)",
                      verticalAlign: "top",
                      width: 1,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {i + 1}
                  </td>
                  <td
                    style={{
                      padding: "1px 16px",
                      color: "rgba(226,232,240,0.92)",
                      whiteSpace: "pre",
                    }}
                  >
                    {line || " "}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
