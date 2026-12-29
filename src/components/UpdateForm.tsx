import type { FormEvent } from "react";
import { scenarios } from "../data/scenarios";
import { hourOptions } from "../data/student";
import type { PlanController } from "../hooks/usePlan";
import type { Signal } from "../types";

const NOTE_LIMIT = 160;

export function UpdateForm({ draft, message, isLoading, dispatch }: PlanController) {
  const toggle = (signal: Signal) => {
    const signals = draft.signals.includes(signal)
      ? draft.signals.filter((s) => s !== signal)
      : [...draft.signals, signal];
    dispatch({ type: "edit", draft: { signals } });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    dispatch({ type: "submit" });
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-line bg-white p-5">
      <h2 className="text-xl font-bold">What changed in your life?</h2>
      <fieldset disabled={isLoading} className="mt-3 space-y-4">
        <div className="flex flex-col gap-2" role="group" aria-label="Sample updates">
          {scenarios.map(({ signal, label }) => (
            <button
              key={signal}
              type="button"
              aria-pressed={draft.signals.includes(signal)}
              onClick={() => toggle(signal)}
              className="min-h-11 rounded-lg border border-line px-3 py-2 text-left aria-pressed:border-route aria-pressed:bg-route-soft aria-pressed:font-semibold"
            >
              {label}
            </button>
          ))}
        </div>

        <label className="block">
          <span className="text-sm text-muted">Or tell us in a few words (optional)</span>
          <textarea
            value={draft.note}
            maxLength={NOTE_LIMIT}
            rows={2}
            placeholder="Example: I joined a robot club"
            onChange={(e) => dispatch({ type: "edit", draft: { note: e.target.value } })}
            className="mt-1 w-full rounded-lg border border-line p-2 text-base"
          />
        </label>

        <fieldset>
          <legend className="text-sm text-muted">Hours you can study each week</legend>
          <div className="mt-1 grid grid-cols-4 gap-2">
            {hourOptions.map((hours) => (
              <label
                key={hours}
                className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-line font-semibold has-checked:border-route has-checked:bg-route has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-route"
              >
                <input
                  type="radio"
                  name="hours"
                  className="sr-only"
                  checked={draft.weeklyHours === hours}
                  onChange={() => dispatch({ type: "edit", draft: { weeklyHours: hours } })}
                />
                {hours}
              </label>
            ))}
          </div>
        </fieldset>

        <button type="submit" className="min-h-12 w-full rounded-lg bg-ink font-semibold text-white">
          {isLoading ? "Updating your plan…" : "Update my plan"}
        </button>
      </fieldset>
      <p role="status" className="mt-2 text-detour">{message}</p>
    </form>
  );
}
