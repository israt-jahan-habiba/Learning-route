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

  it("leaves surviving steps in their position", () => {
    const plan = buildPlan({ signals: ["robotics"], weeklyHours: 12 }, startPlan, none);
    expect(plan).toEqual(["react", "arduino", "robot-sim"]);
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
    const [first] = diffPlans(startPlan, startPlan, start, after, []);
    expect(first?.kind).toBe("retimed");
    expect(weeksFor(getStep("react"), 8)).toBe(4);
  });

  it("explains a replacement caused by fewer hours", () => {
    const after: Situation = { signals: [], weeklyHours: 4 };
    const plan = buildPlan(after, startPlan, none);
    const [first] = diffPlans(startPlan, plan, start, after, []);
    expect(first?.reason).toContain("needs 8+ hours");
  });

  it("explains a step that leaves because an update was removed", () => {
    const before: Situation = { signals: ["exams"], weeklyHours: 12 };
    const examPlan = buildPlan(before, startPlan, none);
    const plan = buildPlan(start, examPlan, none);
    const changes = diffPlans(examPlan, plan, before, start, []);
    expect(changes.some((c) => c.reason.includes("update you removed"))).toBe(true);
  });
});

describe("signalsFromNote", () => {
  it("reads keywords and ignores unrelated text", () => {
    expect(signalsFromNote("Midterms and a ROBOTICS club")).toEqual(["robotics", "exams"]);
    expect(signalsFromNote("I moved house")).toEqual([]);
    expect(signalsFromNote("   ")).toEqual([]);
  });
});
