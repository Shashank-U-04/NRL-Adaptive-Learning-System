"use client";

import { AnalysisLab as Lab } from "./types";
import ArtifactViewer from "./ArtifactViewer";
import LabScaffold from "./LabScaffold";

interface AnalysisLabProps {
  lab: Lab;
  solvedInitially: boolean;
  onBack: () => void;
  onSolved: (id: string) => void;
}

/** Analysis archetype: read-only artifacts the student inspects to find the
 *  flaw. All shared chrome lives in LabScaffold; this only supplies artifacts. */
export default function AnalysisLab({ lab, solvedInitially, onBack, onSolved }: AnalysisLabProps) {
  return (
    <LabScaffold lab={lab} solvedInitially={solvedInitially} onBack={onBack} onSolved={onSolved}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {lab.artifacts.map((a, i) => (
          <ArtifactViewer key={i} artifact={a} />
        ))}
      </div>
    </LabScaffold>
  );
}
