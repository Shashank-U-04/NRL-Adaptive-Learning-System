"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Flag, ChevronRight } from "lucide-react";
import { Lab, CATEGORY_LABEL, DIFFICULTY_PILL, KIND_LABEL } from "./types";

interface LabCardProps {
  lab: Lab;
  solved: boolean;
  onOpen: (id: string) => void;
}

export default function LabCard({ lab, solved, onOpen }: LabCardProps) {
  return (
    <motion.button
      whileHover={{ y: -3 }}
      onClick={() => onOpen(lab.id)}
      className="glass glass-hover"
      style={{
        textAlign: "left",
        padding: 22,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        cursor: "pointer",
        position: "relative",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span className="chip active" style={{ cursor: "pointer" }}>{CATEGORY_LABEL[lab.category]}</span>
          <span className="pill pill-violet">{KIND_LABEL[lab.kind]}</span>
        </div>
        <span className={`pill ${DIFFICULTY_PILL[lab.difficulty]}`}>{lab.difficulty}</span>
      </div>

      <div>
        <h3 style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.01em", margin: "2px 0 6px", color: "var(--text)" }}>
          {lab.title}
        </h3>
        <p style={{ fontSize: 13, color: "var(--text-2)", lineHeight: 1.5, margin: 0 }}>
          {lab.brief}
        </p>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto", paddingTop: 6 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: "var(--accent)" }}>
          <Flag size={13} /> {lab.points} pts
        </span>
        {solved ? (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: "var(--green)" }}>
            <CheckCircle2 size={14} /> Captured
          </span>
        ) : (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: 12, color: "var(--text-3)" }}>
            Start <ChevronRight size={14} />
          </span>
        )}
      </div>
    </motion.button>
  );
}
