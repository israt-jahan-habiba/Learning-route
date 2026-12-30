import { useEffect, useReducer } from "react";
import { student } from "../data/student";
import { buildPlan, diffPlans, skipStep } from "../lib/planner";
import { mentionsTopic, signalsFromNote } from "../lib/signals";
import type { Plan, Signal, Situation, StepId } from "../types";

const LOADING_MS = 700;

export interface Draft {
  signals: Signal[];
  note: string;
  weeklyHours: number;
}

interface Snapshot {
  draft: Draft;
  plan: Plan;
  skipped: StepId[];
}

interface State {
  draft: Draft;
  current: Snapshot;
  previous: Snapshot | null;
  pending: Snapshot | null;
  pinned: StepId[];
  message: string | null;
}

type Action =
  | { type: "edit"; draft: Partial<Draft> }
  | { type: "submit" }
  | { type: "commit" }
  | { type: "pin"; id: StepId }
  | { type: "skip"; id: StepId }
  | { type: "restore"; id: StepId }
  | { type: "undo" }
  | { type: "reset" };

export function situationOf({ signals, note, weeklyHours }: Draft): Situation {
  return { signals: [...new Set([...signals, ...signalsFromNote(note)])], weeklyHours };
}

function createInitialState(): State {
  const draft: Draft = { signals: [], note: "", weeklyHours: student.weeklyHours };
  const plan = buildPlan(situationOf(draft), null, { pinned: [], skipped: [] });
  return {
    draft,
    current: { draft, plan, skipped: [] },
    previous: null,
    pending: null,
    pinned: [],
    message: null,
  };
}

const sameSituation = (a: Situation, b: Situation) =>
  a.weeklyHours === b.weeklyHours &&
  a.signals.length === b.signals.length &&
  a.signals.every((s) => b.signals.includes(s));

const onlyPlanned = (pinned: StepId[], plan: Plan) => pinned.filter((id) => plan.includes(id));

function submit(state: State): State {
  const { draft, current, pinned } = state;
  const situation = situationOf(draft);
  const plan = buildPlan(situation, current.plan, { pinned, skipped: current.skipped });
  const ignored = draft.note.trim() !== "" && signalsFromNote(draft.note).length === 0;
  const negated = ignored && mentionsTopic(draft.note);
  const nothingNew =
    sameSituation(situation, situationOf(current.draft)) &&
    plan.every((id) => current.plan.includes(id));

  const noteMessage = negated
    ? "Your note says something doesn't apply, so it added nothing. Selected buttons still count."
    : "We couldn't match your note to a change. Mention robotics, exams or an internship, or use a button.";

  if (nothingNew) {
    return {
      ...state,
      message: ignored ? noteMessage : "Nothing has changed yet. Pick an update, write a note or change your hours.",
    };
  }
  return {
    ...state,
    pending: { draft, plan, skipped: current.skipped },
    message: ignored ? noteMessage : null,
  };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "edit":
      return { ...state, draft: { ...state.draft, ...action.draft }, message: null };
    case "submit":
      return submit(state);
    case "commit":
      if (!state.pending) return state;
      return {
        ...state,
        previous: state.current,
        current: state.pending,
        pending: null,
        pinned: onlyPlanned(state.pinned, state.pending.plan),
      };
    case "pin": {
      const pinned = state.pinned.includes(action.id)
        ? state.pinned.filter((id) => id !== action.id)
        : [...state.pinned, action.id];
      return { ...state, pinned };
    }
    case "skip": {
      const { current } = state;
      const skipped = [...current.skipped, action.id];
      const plan = skipStep(current.plan, action.id, situationOf(current.draft), skipped);
      return { ...state, previous: current, current: { ...current, plan, skipped }, message: null };
    }
    case "restore": {
      const { current } = state;
      const skipped = current.skipped.filter((id) => id !== action.id);
      // Treating every planned step as pinned means only empty slots get filled.
      const plan = buildPlan(situationOf(current.draft), current.plan, {
        pinned: current.plan.filter((id): id is StepId => id !== null),
        skipped,
      });
      return { ...state, previous: current, current: { ...current, plan, skipped }, message: null };
    }
    case "undo":
      if (!state.previous) return state;
      return {
        ...state,
        draft: state.previous.draft,
        current: state.previous,
        previous: null,
        pinned: onlyPlanned(state.pinned, state.previous.plan),
        message: null,
      };
    case "reset":
      return createInitialState();
  }
}

export function usePlan() {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);
  const { current, previous, pending } = state;

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => dispatch({ type: "commit" }), LOADING_MS);
    return () => clearTimeout(timer);
  }, [pending]);

  const situation = situationOf(current.draft);
  const diff = previous
    ? diffPlans(previous.plan, current.plan, situationOf(previous.draft), situation, current.skipped)
    : null;

  return {
    ...state,
    situation,
    previousSituation: previous ? situationOf(previous.draft) : null,
    diff,
    isLoading: pending !== null,
    dispatch,
  };
}

export type PlanController = ReturnType<typeof usePlan>;
