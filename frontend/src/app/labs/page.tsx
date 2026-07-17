"use client";

export const dynamic = "force-dynamic";

import { useEffect, useMemo, useState } from "react";
import { FlaskConical, Flag, CheckCircle2, ShieldCheck } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { LABS, getLabById } from "@/features/labs/labData";
import LabCard from "@/features/labs/LabCard";
import AnalysisLab from "@/features/labs/AnalysisLab";
import TerminalLab from "@/features/labs/TerminalLab";
import WebLab from "@/features/labs/WebLab";
import EthicsGate from "@/features/labs/EthicsGate";
import { getSolved, hasAcceptedEthics } from "@/features/labs/progress";

export default function LabsPage() {
  const [mounted, setMounted] = useState(false);
  const [ethicsOk, setEthicsOk] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [solved, setSolved] = useState<string[]>([]);

  useEffect(() => {
    setEthicsOk(hasAcceptedEthics());
    setSolved(getSolved());
    setMounted(true);
  }, []);

  const totalPoints = useMemo(() => LABS.reduce((s, l) => s + l.points, 0), []);
  const capturedPoints = useMemo(
    () => LABS.filter((l) => solved.includes(l.id)).reduce((s, l) => s + l.points, 0),
    [solved]
  );

  const selectedLab = selectedId ? getLabById(selectedId) : null;

  if (!mounted) {
    return (
      <AppLayout>
        <div style={{ padding: 32 }} />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div style={{ padding: "28px 32px", maxWidth: 1120, margin: "0 auto" }} className="scroll-y">
        {!ethicsOk ? (
          <EthicsGate onAccept={() => setEthicsOk(true)} />
        ) : selectedLab ? (
          (() => {
            const solvedInitially = solved.includes(selectedLab.id);
            const onBack = () => setSelectedId(null);
            const onSolved = (id: string) =>
              setSolved((prev) => (prev.includes(id) ? prev : [...prev, id]));
            switch (selectedLab.kind) {
              case "terminal":
                return <TerminalLab lab={selectedLab} solvedInitially={solvedInitially} onBack={onBack} onSolved={onSolved} />;
              case "web":
                return <WebLab lab={selectedLab} solvedInitially={solvedInitially} onBack={onBack} onSolved={onSolved} />;
              default:
                return <AnalysisLab lab={selectedLab} solvedInitially={solvedInitially} onBack={onBack} onSolved={onSolved} />;
            }
          })()
        ) : (
          <>
            {/* Header */}
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 24 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 38, height: 38, borderRadius: 12, display: "grid", placeItems: "center", background: "var(--accent-soft)", border: "1px solid var(--accent-line)" }}>
                    <FlaskConical size={20} color="var(--accent)" />
                  </div>
                  <div>
                    <h1 className="page-h1">Sandbox Labs</h1>
                    <p className="page-sub">Analyse the evidence, find the flaw, capture the flag — all fully simulated.</p>
                  </div>
                </div>
              </div>

              {/* Stat tiles */}
              <div style={{ display: "flex", gap: 12 }}>
                <div className="glass" style={{ padding: "12px 18px", textAlign: "center", minWidth: 96 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 22, fontWeight: 700, color: "var(--green)" }}>
                    <CheckCircle2 size={17} /> {solved.length}
                  </div>
                  <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 2 }}>of {LABS.length} solved</div>
                </div>
                <div className="glass" style={{ padding: "12px 18px", textAlign: "center", minWidth: 96 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 22, fontWeight: 700, color: "var(--accent)" }}>
                    <Flag size={16} /> {capturedPoints}
                  </div>
                  <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 2 }}>of {totalPoints} pts</div>
                </div>
              </div>
            </div>

            {/* Ethics reminder strip */}
            <div className="glass" style={{ padding: "10px 16px", display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
              <ShieldCheck size={16} color="var(--green)" />
              <span style={{ fontSize: 13, color: "var(--text-2)" }}>
                Everything here is a safe simulation — practise these skills only on systems you own or are authorised to test.
              </span>
            </div>

            {/* Catalog */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 18 }}>
              {LABS.map((lab) => (
                <LabCard
                  key={lab.id}
                  lab={lab}
                  solved={solved.includes(lab.id)}
                  onOpen={(id) => setSelectedId(id)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
