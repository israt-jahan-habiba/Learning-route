import { catalog } from "../data/catalog";
import { scenarios } from "../data/scenarios";
import type { Change, Plan, PlanDiff, Situation, Step, StepId } from "../types";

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

/** Pinned steps never move. The other positions are filled best match first. */
export function buildPlan(situation: Situation, previous: Plan | null, choices: Choices): Plan {
  const { pinned, skipped } = choices;
  const plan: Plan = [null, null, null];

  previous?.forEach((id, i) => {
    if (id && pinned.includes(id)) plan[i] = id;
  });

  const picks = rank(situation, [...skipped, ...pinned]);
  plan.forEach((id, i) => {
    if (id === null) plan[i] = picks.shift() ?? null;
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

function matchingUpdate(step: Step, situation: Situation) {
  return scenarios.find((s) => situation.signals.includes(s.signal) && step.boosts[s.signal]);
}

function whyRemoved(old: Step, before: Situation, after: Situation, skipped: StepId[]): string {
  if (skipped.includes(old.id)) return "You skipped it.";
  if (old.minWeeklyHours > after.weeklyHours) {
    return `It needs ${old.minWeeklyHours}+ hours a week; you have ${after.weeklyHours}.`;
  }
  if (before.signals.some((s) => !after.signals.includes(s) && old.boosts[s])) {
    return "It was there for an update you removed.";
  }
  return "Other steps now match your situation better.";
}

function describe(
  id: StepId,
  position: number,
  oldPosition: number,
  before: Situation,
  after: Situation,
): Change {
  const step = getStep(id);
  const update = matchingUpdate(step, after);

  if (oldPosition < 0) {
    const reason = update
      ? `Added because ${update.because}.`
      : `Fits your ${after.weeklyHours} hours and current goal.`;
    return { kind: "new", reason };
  }
  if (oldPosition !== position) {
    const up = position < oldPosition;
    const cause = up && update ? ` because ${update.because}` : " as priorities changed";
    return { kind: "moved", reason: `Moved ${up ? "up" : "down"} from step ${oldPosition + 1}${cause}.` };
  }
  const was = weeksFor(step, before.weeklyHours);
  const now = weeksFor(step, after.weeklyHours);
  if (was !== now) {
    const reason = `${now > was ? "Longer" : "Shorter"} because you have ${after.weeklyHours} hours a week, not ${before.weeklyHours}.`;
    return { kind: "retimed", reason };
  }
  return { kind: "kept", reason: "Still fits your situation." };
}

export function diffPlans(
  before: Plan,
  after: Plan,
  situationBefore: Situation,
  situationAfter: Situation,
  skipped: StepId[],
): PlanDiff {
  const changes = after.map((id, i) =>
    id ? describe(id, i, before.indexOf(id), situationBefore, situationAfter) : null,
  );
  const removed = before
    .filter((id): id is StepId => id !== null && !after.includes(id))
    .map((id) => ({ id, reason: whyRemoved(getStep(id), situationBefore, situationAfter, skipped) }));

  return { changes, removed };
}
