export type Signal = "robotics" | "exams" | "internship";

export type StepId = string;

export interface Step {
  id: StepId;
  title: string;
  detail: string;
  totalHours: number;
  /** The step is not suggested below this weekly budget. */
  minWeeklyHours: number;
  /** Ranking with no life update applied. Higher comes first. */
  baseScore: number;
  /** Extra ranking points while a signal is active. */
  boosts: Partial<Record<Signal, number>>;
}

export interface Student {
  name: string;
  summary: string;
  goal: string;
  skills: string[];
  interests: string[];
  projects: string[];
  weeklyHours: number;
}

export interface Situation {
  signals: Signal[];
  weeklyHours: number;
}

/** Three fixed positions. `null` means nothing suitable is left. */
export type Plan = [StepId | null, StepId | null, StepId | null];

export type ChangeKind = "kept" | "replaced" | "retimed";

export interface Change {
  kind: ChangeKind;
  /** The step now in this position. */
  id: StepId | null;
  previousId: StepId | null;
  reason: string;
}
