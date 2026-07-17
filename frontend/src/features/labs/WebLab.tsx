"use client";

import { WebLab as Lab } from "./types";
import MockWebApp from "./MockWebApp";
import MockXssApp from "./MockXssApp";
import LabScaffold from "./LabScaffold";

interface WebLabProps {
  lab: Lab;
  solvedInitially: boolean;
  onBack: () => void;
  onSolved: (id: string) => void;
}

/** Web archetype: a mock vulnerable web app the student exploits directly. All
 *  shared chrome lives in LabScaffold; this picks the mock target by scenario. */
export default function WebLab({ lab, solvedInitially, onBack, onSolved }: WebLabProps) {
  const Target = lab.scenario === "xss-search" ? MockXssApp : MockWebApp;
  return (
    <LabScaffold lab={lab} solvedInitially={solvedInitially} onBack={onBack} onSolved={onSolved}>
      <Target
        appName={lab.appName}
        url={lab.url}
        fields={lab.fields}
        successMessage={lab.successMessage}
        flag={lab.flag}
      />
    </LabScaffold>
  );
}
