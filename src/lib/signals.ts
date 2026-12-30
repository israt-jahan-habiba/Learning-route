import { scenarios } from "../data/scenarios";
import type { Signal } from "../types";

// "not", "don't", "never" and similar reach up to three words ahead; "no" only one.
const NEGATED_BEFORE =
  /(\b(not|never|no longer|hate|dislike|stopped|dont|doesnt|isnt|arent|(do|does|is|are)n't)(\s+[\w-]+){0,3}|\bno(\s+more)?)\s*$/;
const NEGATED_AFTER = /^\s*((are|is|got|have been|has been)\s+)?(over|finished|cancell?ed|done)\b/;

function affirms(clause: string, keywords: RegExp): boolean {
  return [...clause.matchAll(new RegExp(keywords.source, "g"))].some(
    (match) =>
      !NEGATED_BEFORE.test(clause.slice(0, match.index)) &&
      !NEGATED_AFTER.test(clause.slice(match.index + match[0].length)),
  );
}

/** True if the note names a topic we know, whether or not it is negated. */
export function mentionsTopic(note: string): boolean {
  return scenarios.some((s) => s.keywords.test(note));
}

/** Keyword and negation rules stand in for real language understanding. */
export function signalsFromNote(note: string): Signal[] {
  // Phone keyboards often type a curly apostrophe.
  const clauses = note.toLowerCase().replaceAll("\u2019", "'").split(/[.,;!?]|\bbut\b|\bbecause\b/);
  return scenarios.filter((s) => clauses.some((c) => affirms(c, s.keywords))).map((s) => s.signal);
}
