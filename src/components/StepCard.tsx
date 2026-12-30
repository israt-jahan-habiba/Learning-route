import { getStep, weeksFor } from "../lib/planner";
import type { Change, StepId } from "../types";

const weeksLabel = (weeks: number) => `${weeks} ${weeks === 1 ? "week" : "weeks"}`;

const changeLabels = { new: "New step", moved: "Moved", retimed: "New timing", kept: "Unchanged" } as const;

interface Props {
  id: StepId;
  weeklyHours: number;
  change: Change | null | undefined;
  isPinned: boolean;
  disabled: boolean;
  onPin: () => void;
  onSkip: () => void;
}

export function StepCard({ id, weeklyHours, change, isPinned, disabled, onPin, onSkip }: Props) {
  const step = getStep(id);
  const changed = change != null && change.kind !== "kept";
  const tooBig = step.minWeeklyHours > weeklyHours;

  return (
    <article
      className={`rounded-xl border-2 bg-white p-4 ${changed ? "border-detour" : "border-line"}`}
    >
      {change && (
        <p className={`text-sm font-semibold ${changed ? "text-detour" : "text-muted"}`}>
          {changeLabels[change.kind]}
        </p>
      )}
      <h3 className="text-lg font-bold">{step.title}</h3>
      <p className="text-muted">{step.detail}</p>
      <p className="mt-1 font-semibold">
        About {weeksLabel(weeksFor(step, weeklyHours))} at {weeklyHours} hours a week
      </p>
      {changed && <p className="mt-2 rounded-lg bg-detour-soft p-2 text-detour">{change.reason}</p>}
      {isPinned && tooBig && (
        <p className="mt-2 text-detour">
          Kept because you pinned it. It usually needs {step.minWeeklyHours}+ hours a week.
        </p>
      )}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          aria-pressed={isPinned}
          aria-label={`Pin ${step.title}`}
          disabled={disabled}
          onClick={onPin}
          className="min-h-11 rounded-lg border border-route px-4 font-semibold text-route aria-pressed:bg-route aria-pressed:text-white"
        >
          {isPinned ? "Pinned" : "Pin"}
        </button>
        <button
          type="button"
          aria-label={`Skip ${step.title}`}
          disabled={disabled || isPinned}
          title={isPinned ? "Unpin this step to skip it" : undefined}
          onClick={onSkip}
          className="min-h-11 rounded-lg border border-line px-4"
        >
          Skip
        </button>
      </div>
    </article>
  );
}
