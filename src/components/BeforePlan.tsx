import { getStep, weeksFor } from "../lib/planner";
import type { Plan, PlanDiff } from "../types";

interface Props {
  before: Plan;
  after: Plan;
  weeklyHours: number;
  removed: PlanDiff["removed"];
}

/** The previous plan, with what happened to each of its steps. */
export function BeforePlan({ before, after, weeklyHours, removed }: Props) {
  return (
    <section aria-labelledby="before-heading" className="mb-5 rounded-xl border border-dashed border-line p-4">
      <h3 id="before-heading" className="font-bold text-muted">Before this change</h3>
      <ol className="mt-2 space-y-2">
        {before.map((id, i) => {
          if (!id) return <li key={i} className="text-muted">{i + 1}. No step</li>;
          const step = getStep(id);
          const removal = removed.find((r) => r.id === id);
          const position = after.indexOf(id) + 1;
          return (
            <li key={i}>
              <p className="text-muted">
                {i + 1}. <span className={removal ? "line-through" : undefined}>{step.title}</span>,{" "}
                {weeksFor(step, weeklyHours)} wk
              </p>
              <p className={removal ? "text-detour" : "text-sm text-muted"}>
                {removal ? `Removed: ${removal.reason}` : `Now step ${position}`}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
