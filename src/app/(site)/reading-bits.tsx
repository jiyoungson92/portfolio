"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/Button";
import { DEPTHS, useReading, type ReadingDepth } from "@/components/ReadingController";
import { Text } from "@/components/Text";

/** Shows its children only when the reading depth is at least `min` (design/prototype-spec.md §4). */
export function DepthGate({ min, children }: { min: ReadingDepth; children: ReactNode }) {
  const { reading } = useReading();
  return DEPTHS.indexOf(reading.depth) >= DEPTHS.indexOf(min) ? children : null;
}

/** Case page: when depth is below Deep, a hint at the end of the body with a button that opens the controller. */
export function DepthHint() {
  const { reading, setOpen } = useReading();
  if (reading.depth === "deep") return null;
  return (
    <div className="flex flex-wrap items-center gap-space-stack-md">
      <Text tone="secondary">[placeholder] There is more to this case at a deeper reading level.</Text>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Change reading depth
      </Button>
    </div>
  );
}
