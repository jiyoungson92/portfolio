"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/Button";
import { useReading, type ReadingMode } from "@/components/ReadingController";
import { Text } from "@/components/Text";

/** Shows its children only in the given reading mode (design/prototype-spec.md §4). */
export function ModeGate({ mode, children }: { mode: ReadingMode; children: ReactNode }) {
  const reading = useReading();
  return reading.mode === mode ? children : null;
}

/** Home Side projects: always in Deep dive; in Highlights only when some project is marked "Show in Highlights". */
export function SideProjectsGate({ highlighted, children }: { highlighted: boolean; children: ReactNode }) {
  const { mode } = useReading();
  return mode === "deep" || highlighted ? children : null;
}

/** Case page in Highlights: a hint at the end of the summary with a button that switches to Deep dive. */
export function DeepDiveHint() {
  const { mode, setMode } = useReading();
  if (mode === "deep") return null;
  return (
    <div className="flex flex-wrap items-center gap-space-stack-md">
      <Text tone="secondary">[placeholder] The full story of this project is in the deep dive.</Text>
      <Button variant="secondary" onClick={() => setMode("deep")}>
        Take the deep dive
      </Button>
    </div>
  );
}
