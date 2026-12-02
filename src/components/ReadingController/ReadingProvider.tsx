"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_READING, type ReadingState } from "./reading";

type ReadingContextValue = {
  reading: ReadingState;
  setReading: (next: ReadingState) => void;
  /** Whether the controller panel is expanded. */
  open: boolean;
  setOpen: (open: boolean) => void;
};

const ReadingContext = createContext<ReadingContextValue | null>(null);

export type ReadingProviderProps = {
  children: ReactNode;
  /** Starting state. Default: the 5 min preset (Selected, Standard). */
  initialReading?: ReadingState;
  /** Start with the panel expanded. Default: false. */
  initialOpen?: boolean;
};

/**
 * Holds the reading state (how much work, how deep) for the whole site. Put it in the root layout:
 * layouts stay mounted across navigation, so the state follows the reader into every case.
 */
export function ReadingProvider({ children, initialReading = DEFAULT_READING, initialOpen = false }: ReadingProviderProps) {
  const [reading, setReading] = useState(initialReading);
  const [open, setOpen] = useState(initialOpen);
  const value = useMemo(() => ({ reading, setReading, open, setOpen }), [reading, open]);
  return <ReadingContext.Provider value={value}>{children}</ReadingContext.Provider>;
}

/** Reading state and controller visibility. Must be used inside ReadingProvider. */
export function useReading(): ReadingContextValue {
  const value = useContext(ReadingContext);
  if (!value) throw new Error("useReading must be used inside <ReadingProvider>");
  return value;
}
