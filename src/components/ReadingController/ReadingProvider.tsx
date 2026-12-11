"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_READING_MODE, type ReadingMode } from "./reading";

type ReadingContextValue = {
  mode: ReadingMode;
  setMode: (next: ReadingMode) => void;
};

const ReadingContext = createContext<ReadingContextValue | null>(null);

export type ReadingProviderProps = {
  children: ReactNode;
  /** Starting mode. Default: "highlights". */
  initialMode?: ReadingMode;
};

/**
 * Holds the reading mode (Highlights or Deep dive) for the whole site. Put it in the site layout:
 * layouts stay mounted across navigation, so the mode follows the reader into every case.
 */
export function ReadingProvider({ children, initialMode = DEFAULT_READING_MODE }: ReadingProviderProps) {
  const [mode, setMode] = useState(initialMode);
  const value = useMemo(() => ({ mode, setMode }), [mode]);
  return <ReadingContext.Provider value={value}>{children}</ReadingContext.Provider>;
}

/** The reading mode. Must be used inside ReadingProvider. */
export function useReading(): ReadingContextValue {
  const value = useContext(ReadingContext);
  if (!value) throw new Error("useReading must be used inside <ReadingProvider>");
  return value;
}
