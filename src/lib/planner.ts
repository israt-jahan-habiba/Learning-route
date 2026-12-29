import { catalog } from "../data/catalog";
import { scenarios } from "../data/scenarios";
import type { Change, Plan, Situation, Step, StepId } from "../types";

interface Choices {
  pinned: StepId[];
  skipped: StepId[];
}

export function getStep(id: StepId): Step {
  const step = catalog.find((s) => s.id === id);
  if (!step) throw new Error(`Unknown step: ${id}`);
  return step;
}

export function weeksFor(step: Step, weeklyHours: number): number {
  return Math.ceil(step.totalHours / weeklyHours);
}

function score(step: Step, { signals }: Situation): number {
  return signals.reduce((sum, s) => sum + (step.boosts[s] ?? 0), step.baseScore);
}

function rank(situation: Situation, excluded: StepId[]): StepId[] {
  return catalog
    .filter((s) => s.minWeeklyHours <= situation.weeklyHours && !excluded.includes(s.id))
    .sort((a, b) => score(b, situation) - score(a, situation))
    .map((s) => s.id);
}

/**
 * Pinned steps never move. Other steps that are still among the best picks
 * keep their position, so the student only sees changes that mean something.
 */
export function buildPlan(situation: Situation, previous: Plan | null, choices: Choices): Plan {
  const { pinned, skipped } = choices;
  const plan: Plan = [null, null, null];

  previous?.forEach((id, i) => {
    if (id && pinned.includes(id)) plan[i] = id;
  });

  const openSlots = plan.filter((id) => id === null).length;
  const picks = rank(situation, [...skipped, ...pinned]).slice(0, openSlots);

  previous?.forEach((id, i) => {
    if (id && picks.includes(id)) plan[i] = id;
  });

  const remaining = picks.filter((id) => !plan.includes(id));
  plan.forEach((id, i) => {
    if (id === null) plan[i] = remaining.shift() ?? null;
  });

  return plan;
}

/** Replaces one step and leaves the other two where they are. */
export function skipStep(plan: Plan, id: StepId, situation: Situation, skipped: StepId[]): Plan {
  const next = rank(situation, [...skipped, ...plan.filter((p): p is StepId => p !== null)])[0] ?? null;
  const result: Plan = [...plan];
  const index = result.indexOf(id);
  if (index >= 0) result[index] = next;
  return result;
}

function whyAdded(step: Step, situation: Situation): string | null {
  const match = scenarios.find((s) => situation.signals.includes(s.signal) && step.boosts[s.signal]);
  return match ? `Added because ${match.because}.` : null;
}

function whyReplaced(
  oldId: StepId | null,
  newId: StepId | null,
  before: Situation,
  after: Situation,
  skipped: StepId[],
): string {
  if (newId === null) return "Nothing else fits. Restore a skipped step or add weekly hours.";
  const added = getStep(newId);
  if (oldId === null) return "Added because there is now a suitable step for this slot.";

  const old = getStep(oldId);
  if (skipped.includes(oldId)) return `You skipped "${old.title}".`;
  if (old.minWeeklyHours > after.weeklyHours) {
    return `"${old.title}" needs ${old.minWeeklyHours}+ hours a week; you have ${after.weeklyHours}.`;
  }
  if (before.signals.some((signal) => !after.signals.includes(signal) && old.boosts[signal])) {
    return `"${old.title}" was there for an update you removed.`;
  }
  return whyAdded(added, after) ?? `Fits your ${after.weeklyHours} hours and current goal better.`;
}

export function diffPlans(
  before: Plan,
  after: Plan,
  situationBefore: Situation,
  situationAfter: Situation,
  skipped: StepId[],
): Change[] {
  return after.map((id, i): Change => {
    const previousId = before[i] ?? null;

    if (id !== previousId) {
      return { kind: "replaced", id, previousId, reason: whyReplaced(previousId, id, situationBefore, situationAfter, skipped) };
    }
    if (id) {
      const step = getStep(id);
      const was = weeksFor(step, situationBefore.weeklyHours);
      const now = weeksFor(step, situationAfter.weeklyHours);
      if (was !== now) {
        const reason = `${now > was ? "Longer" : "Shorter"} because you have ${situationAfter.weeklyHours} hours a week, not ${situationBefore.weeklyHours}.`;
        return { kind: "retimed", id, previousId, reason };
      }
    }
    return { kind: "kept", id, previousId, reason: "Still fits your situation." };
  });
}
