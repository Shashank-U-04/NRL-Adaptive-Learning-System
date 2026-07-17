"use client";

import { ReactNode, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, Target, Lightbulb, Flag, CheckCircle2, XCircle, Trophy, Sparkles,
} from "lucide-react";
import {
  LabBase, CATEGORY_LABEL, DIFFICULTY_PILL, KIND_LABEL, checkFlag,
} from "./types";
import { markSolved } from "./progress";

interface LabScaffoldProps {
  lab: LabBase;
  solvedInitially: boolean;
  onBack: () => void;
  onSolved: (id: string) => void;
  /** The archetype-specific interactive area (artifacts, terminal, web app). */
  children: ReactNode;
}

/** Shared chrome for every lab archetype: header, brief, objective, the
 *  interactive area (as children), hints, and flag submission / solved state.
 *  The archetype components supply only their interactive middle section. */
export default function LabScaffold({ lab, solvedInitially, onBack, onSolved, children }: LabScaffoldProps) {
  const [revealed, setRevealed] = useState(0);
  const [flag, setFlag] = useState("");
  const [status, setStatus] = useState<"idle" | "wrong">("idle");
  const [solved, setSolved] = useState(solvedInitially);
  const [attempts, setAttempts] = useState(0);

  const submit = () => {
    if (!flag.trim()) return;
    if (checkFlag(lab, flag)) {
      setSolved(true);
      setStatus("idle");
      markSolved(lab.id);
      onSolved(lab.id);
    } else {
      setStatus("wrong");
      setAttempts((a) => a + 1);
    }
  };

  return (
    <div style={{ maxWidth: 840, margin: "0 auto" }}>
      <button
        onClick={onBack}
        className="focusable"
        style={{
          background: "transparent", border: "none", color: "var(--text-2)", cursor: "pointer",
          display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600,
          textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 16,
        }}
      >
        <ChevronLeft size={15} /> All labs
      </button>

      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
        <span className="chip active" style={{ cursor: "default" }}>{CATEGORY_LABEL[lab.category]}</span>
        <span className="pill pill-violet">{KIND_LABEL[lab.kind]}</span>
        <span className={`pill ${DIFFICULTY_PILL[lab.difficulty]}`}>{lab.difficulty}</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: "var(--accent)" }}>
          <Flag size={13} /> {lab.points} pts
        </span>
        {solved && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: "var(--green)" }}>
            <CheckCircle2 size={14} /> Captured
          </span>
        )}
      </div>
      <h1 className="page-h1" style={{ marginBottom: 18 }}>{lab.title}</h1>

      {/* Brief */}
      <p style={{ fontSize: 15, color: "var(--text-2)", lineHeight: 1.65, marginBottom: 20 }}>{lab.brief}</p>

      {/* Objective */}
      <div className="glass" style={{ padding: "16px 18px", display: "flex", gap: 12, marginBottom: 24 }}>
        <Target size={18} color="var(--accent)" style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--accent)", marginBottom: 4 }}>
            Objective
          </div>
          <div style={{ fontSize: 14, color: "var(--text)", lineHeight: 1.55 }}>{lab.objective}</div>
        </div>
      </div>

      {/* Interactive area (archetype-specific) */}
      <div style={{ marginBottom: 24 }}>{children}</div>

      {/* Hints */}
      <div className="glass" style={{ padding: "16px 18px", marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: revealed > 0 ? 12 : 0 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: "var(--text)" }}>
            <Lightbulb size={16} color="var(--amber)" /> Hints ({revealed}/{lab.hints.length})
          </span>
          {revealed < lab.hints.length && (
            <button
              className="btn btn-ghost"
              style={{ height: 30, fontSize: 12 }}
              onClick={() => setRevealed((r) => r + 1)}
            >
              {revealed === 0 ? "Reveal a hint" : "Need another?"}
            </button>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {lab.hints.slice(0, revealed).map((h, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ fontSize: 13.5, color: "var(--text-2)", lineHeight: 1.55, fontStyle: "italic" }}
            >
              💡 {h}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Flag submission / solved */}
      <AnimatePresence mode="wait">
        {!solved ? (
          <motion.div key="submit" className="glass" style={{ padding: 20 }}>
            <label className="field-label" style={{ marginBottom: 8, display: "block" }}>
              Submit the flag
            </label>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <input
                className={`input mono ${status === "wrong" ? "error" : ""}`}
                style={{ flex: 1, minWidth: 220 }}
                placeholder={lab.flagFormat}
                value={flag}
                onChange={(e) => { setFlag(e.target.value); if (status === "wrong") setStatus("idle"); }}
                onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
                spellCheck={false}
              />
              <button className="btn btn-primary" style={{ height: 44 }} onClick={submit} disabled={!flag.trim()}>
                <Flag size={15} /> Capture flag
              </button>
            </div>
            {status === "wrong" && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--red)", marginTop: 10 }}
              >
                <XCircle size={14} /> Not quite{attempts >= 2 ? " — try revealing another hint." : ". Keep working the target."}
              </motion.p>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="solved"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass"
            style={{ padding: 24, border: "1px solid rgba(16,185,129,0.35)" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <Trophy size={22} color="var(--green)" />
              <span style={{ fontSize: 18, fontWeight: 700, color: "var(--text)" }}>Flag captured!</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <span className="mono pill pill-easy" style={{ height: "auto", padding: "4px 10px" }}>{lab.flag}</span>
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-3)", marginBottom: 6 }}>
              What happened
            </div>
            <p style={{ fontSize: 14, color: "var(--text-2)", lineHeight: 1.6, margin: "0 0 16px" }}>{lab.explanation}</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
              {lab.skills.map((s) => (
                <span key={s} className="pill pill-violet">
                  <Sparkles size={11} /> {s}
                </span>
              ))}
            </div>
            <button className="btn btn-primary" onClick={onBack}>Back to labs</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
