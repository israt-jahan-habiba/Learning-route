import { describe, expect, it } from "vitest";
import { student } from "../data/student";
import type { Plan, Situation } from "../types";
import { buildPlan, diffPlans, getStep, skipStep, weeksFor } from "./planner";
import { signalsFromNote } from "./signals";

const start: Situation = { signals: [], weeklyHours: student.weeklyHours };
const none = { pinned: [], skipped: [] };
const startPlan = buildPlan(start, null, none);

describe("buildPlan", () => {
  it("suggests three starting steps", () => {
    expect(startPlan).toEqual(["react", "portfolio", "dsa"]);
  });

  it("never suggests a step that needs more hours than the student has", () => {
    const plan = buildPlan({ signals: ["robotics"], weeklyHours: 4 }, startPlan, none);
    plan.forEach((id) => id && expect(getStep(id).minWeeklyHours).toBeLessThanOrEqual(4));
  });

  it("keeps a pinned step in place, even when it no longer fits", () => {
    const plan = buildPlan({ signals: ["exams"], weeklyHours: 4 }, startPlan, { pinned: ["dsa"], skipped: [] });
    expect(plan[2]).toBe("dsa");
  });

  it("puts the new interest first", () => {
    const plan = buildPlan({ signals: ["robotics"], weeklyHours: 12 }, startPlan, none);
    expect(plan).toEqual(["arduino", "react", "robot-sim"]);
  });
});

describe("skipStep", () => {
  it("changes only the skipped position", () => {
    const plan = skipStep(startPlan, "portfolio", start, ["portfolio"]);
    expect(plan).toEqual(["react", "open-source", "dsa"]);
  });

  it("leaves an empty slot when nothing else fits", () => {
    const low: Situation = { signals: [], weeklyHours: 4 };
    const plan: Plan = ["portfolio", "python", "resume"];
    const result = skipStep(plan, "python", low, ["python", "robot-sim", "exam-plan"]);
    expect(result).toEqual(["portfolio", null, "resume"]);
  });
});

describe("diffPlans", () => {
  it("explains a change in duration", () => {
    const after: Situation = { signals: [], weeklyHours: 8 };
    const { changes } = diffPlans(startPlan, startPlan, start, after, []);
    expect(changes[0]?.kind).toBe("retimed");
    expect(weeksFor(getStep("react"), 8)).toBe(4);
  });

  it("reports new, moved and removed steps separately", () => {
    const after: Situation = { signals: ["robotics"], weeklyHours: 12 };
    const plan = buildPlan(after, startPlan, none);
    const { changes, removed } = diffPlans(startPlan, plan, start, after, []);
    expect(changes.map((c) => c?.kind)).toEqual(["new", "moved", "new"]);
    expect(removed.map((r) => r.id)).toEqual(["portfolio", "dsa"]);
  });

  it("explains a removal caused by fewer hours", () => {
    const after: Situation = { signals: [], weeklyHours: 4 };
    const plan = buildPlan(after, startPlan, none);
    const { removed } = diffPlans(startPlan, plan, start, after, []);
    expect(removed[0]?.reason).toContain("needs 8+ hours");
  });

  it("explains a step that leaves because an update was removed", () => {
    const before: Situation = { signals: ["exams"], weeklyHours: 12 };
    const examPlan = buildPlan(before, startPlan, none);
    const plan = buildPlan(start, examPlan, none);
    const { removed } = diffPlans(examPlan, plan, before, start, []);
    expect(removed[0]?.reason).toContain("update you removed");
  });
});

describe("signalsFromNote", () => {
  it("reads keywords and ignores unrelated text", () => {
    expect(signalsFromNote("Midterms and a ROBOTICS club")).toEqual(["robotics", "exams"]);
    expect(signalsFromNote("I moved house")).toEqual([]);
    expect(signalsFromNote("   ")).toEqual([]);
  });

  it.each([
    "I don't like robotics",
    "I don\u2019t like robotics",
    "I dont want to do robotics",
    "Not interested in robots",
    "I no longer like robotics",
    "No exams this month",
    "My exams are over",
  ])("ignores a negated topic: %s", (note) => {
    expect(signalsFromNote(note)).toEqual([]);
  });

  it("only negates the part of the note it belongs to", () => {
    expect(signalsFromNote("I don't like exams but I love robotics")).toEqual(["robotics"]);
    expect(signalsFromNote("I can't wait for robot club")).toEqual(["robotics"]);
  });
});
