"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Check } from "lucide-react";
import { acceptEthics } from "./progress";

const RULES = [
  "Every lab here is a self-contained simulation. Nothing you do reaches a real system or network.",
  "The skills you practise are for defending systems and for testing only what you own or are explicitly authorised to test.",
  "Never point these techniques at systems, accounts, or networks without written permission — doing so is illegal.",
  "Curiosity is encouraged inside the sandbox. Outside it, always get consent first.",
];

export default function EthicsGate({ onAccept }: { onAccept: () => void }) {
  const handleAccept = () => {
    acceptEthics();
    onAccept();
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "24px 0" }}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass"
        style={{ padding: 36, textAlign: "center" }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            margin: "0 auto 20px",
            display: "grid",
            placeItems: "center",
            background: "var(--accent-soft)",
            border: "1px solid var(--accent-line)",
          }}
        >
          <ShieldCheck size={30} color="var(--accent)" />
        </div>
        <h1 className="page-h1" style={{ marginBottom: 8 }}>Rules of Engagement</h1>
        <p className="page-sub" style={{ marginBottom: 24 }}>
          Before you start hacking, one quick agreement.
        </p>

        <div style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: 14, marginBottom: 28 }}>
          {RULES.map((r, i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
              <span
                style={{
                  flexShrink: 0,
                  width: 22,
                  height: 22,
                  borderRadius: 999,
                  background: "rgba(16,185,129,0.12)",
                  border: "1px solid rgba(16,185,129,0.3)",
                  display: "grid",
                  placeItems: "center",
                  marginTop: 1,
                }}
              >
                <Check size={12} color="var(--green)" />
              </span>
              <span style={{ fontSize: 14, color: "var(--text-2)", lineHeight: 1.55 }}>{r}</span>
            </div>
          ))}
        </div>

        <button className="btn btn-primary btn-lg" style={{ width: "100%" }} onClick={handleAccept}>
          I understand — enter the sandbox
        </button>
      </motion.div>
    </div>
  );
}
