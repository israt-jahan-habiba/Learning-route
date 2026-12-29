import { scenarios } from "../data/scenarios";
import type { Signal } from "../types";

/** Keyword matching stands in for real language understanding. */
export function signalsFromNote(note: string): Signal[] {
  return scenarios.filter((s) => s.keywords.test(note)).map((s) => s.signal);
}
