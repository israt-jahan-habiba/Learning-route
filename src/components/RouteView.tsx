import { useEffect, useRef } from "react";
import type { PlanController } from "../hooks/usePlan";
import { getStep } from "../lib/planner";
import type { ChangeKind, PlanDiff } from "../types";
import { BeforePlan } from "./BeforePlan";
import { StepCard } from "./StepCard";

function summarise({ changes, removed }: PlanDiff): string {
  const count = (kind: ChangeKind) => changes.filter((c) => c?.kind === kind).length;
  const parts = [
    [count("new"), "new"],
    [removed.length, "removed"],
    [count("moved"), "moved"],
    [count("retimed"), "with new timing"],
  ]
    .filter(([n]) => n !== 0)
    .map(([n, label]) => `${n} ${label}`);
  return parts.length ? `Route updated: ${parts.join(", ")}.` : "Your plan stayed the same.";
}

export function RouteView(controller: PlanController) {
  const { current, previous, previousSituation, situation, diff, pinned, isLoading, dispatch } =
    controller;
  const sectionRef = useRef<HTMLElement>(null);

  // On small screens the plan sits below the form, so show it while it updates.
  useEffect(() => {
    if (isLoading && window.matchMedia("(max-width: 1023px)").matches) {
      sectionRef.current?.scrollIntoView({ block: "start" });
    }
  }, [isLoading]);

  return (
    <section ref={sectionRef} aria-labelledby="route-heading" aria-busy={isLoading}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="route-heading" className="text-2xl font-bold">Your next 3 steps</h2>
        <div className="flex gap-4">
          {previous && (
            <button type="button" disabled={isLoading} onClick={() => dispatch({ type: "undo" })}
              className="min-h-11 font-semibold text-route underline">
              Undo last change
            </button>
          )}
          <button type="button" onClick={() => dispatch({ type: "reset" })}
            className="min-h-11 text-muted underline">
            Start over
          </button>
        </div>
      </div>

      <p role="status" className="mb-4 mt-1 text-muted">
        {isLoading
          ? "Working out your new route…"
          : diff
            ? summarise(diff)
            : "Pin a step to keep it through updates, or skip one you don't want."}
      </p>

      {!isLoading && diff && previous && previousSituation && (
        <BeforePlan
          before={previous.plan}
          after={current.plan}
          weeklyHours={previousSituation.weeklyHours}
          removed={diff.removed}
        />
      )}

      <ol>
        {current.plan.map((id, i) => {
          const change = diff?.changes[i];
          return (
            <li key={i} className="relative pb-5 pl-11 last:pb-0">
              <span aria-hidden className="absolute bottom-0 left-[15px] top-0 w-0.5 bg-route/30 [li:last-child>&]:hidden" />
              <span aria-hidden
                className={`absolute left-0 top-3 flex size-8 items-center justify-center rounded-full font-bold text-white ${change && change.kind !== "kept" ? "bg-detour" : "bg-route"}`}>
                {i + 1}
              </span>

              {isLoading ? (
                <div className="h-44 rounded-xl bg-line/60 motion-safe:animate-pulse" />
              ) : (
                <>
                  {id ? (
                    <StepCard
                      id={id}
                      weeklyHours={situation.weeklyHours}
                      change={change}
                      isPinned={pinned.includes(id)}
                      disabled={isLoading}
                      onPin={() => dispatch({ type: "pin", id })}
                      onSkip={() => dispatch({ type: "skip", id })}
                    />
                  ) : (
                    <p className="rounded-xl border-2 border-dashed border-line p-4 text-muted">
                      No suggestion fits here. Restore a skipped step or add weekly hours.
                    </p>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ol>

      {current.skipped.length > 0 && (
        <div className="mt-6">
          <h3 className="font-bold">Skipped steps</h3>
          <ul className="mt-1">
            {current.skipped.map((id) => (
              <li key={id} className="flex items-center justify-between gap-3 border-b border-line py-1">
                <span>{getStep(id).title}</span>
                <button type="button" disabled={isLoading} aria-label={`Restore ${getStep(id).title}`}
                  onClick={() => dispatch({ type: "restore", id })}
                  className="min-h-11 font-semibold text-route underline">
                  Restore
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
