"use client";

import { TerminalLab as Lab } from "./types";
import SimulatedTerminal from "./SimulatedTerminal";
import LabScaffold from "./LabScaffold";

interface TerminalLabProps {
  lab: Lab;
  solvedInitially: boolean;
  onBack: () => void;
  onSolved: (id: string) => void;
}

/** Terminal archetype: a scripted, offline shell. All shared chrome lives in
 *  LabScaffold; this only supplies the simulated terminal. */
export default function TerminalLab({ lab, solvedInitially, onBack, onSolved }: TerminalLabProps) {
  return (
    <LabScaffold lab={lab} solvedInitially={solvedInitially} onBack={onBack} onSolved={onSolved}>
      <SimulatedTerminal
        shellUser={lab.shellUser}
        cwd={lab.cwd}
        intro={lab.intro}
        commands={lab.commands}
        suggested={lab.suggested}
        fallback={lab.fallback}
      />
    </LabScaffold>
  );
}
