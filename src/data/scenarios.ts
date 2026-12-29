import type { Signal } from "../types";

interface Scenario {
  signal: Signal;
  label: string;
  /** Words in a typed note that count as this scenario. */
  keywords: RegExp;
  /** Completes the sentence "Added because ...". */
  because: string;
  /** Interest to show on the profile while active. */
  interest?: string;
}

export const scenarios: Scenario[] = [
  {
    signal: "robotics",
    label: "I discovered I love robotics",
    keywords: /\b(robot\w*|arduino|hardware|electronics)\b/i,
    because: "you're now into robotics",
    interest: "Robotics",
  },
  {
    signal: "exams",
    label: "Exams are coming up",
    keywords: /\b(exams?|midterms?|finals?)\b/i,
    because: "your exams are coming up",
  },
  {
    signal: "internship",
    label: "An internship deadline moved closer",
    keywords: /\b(internships?|interviews?|deadlines?)\b/i,
    because: "your internship deadline is closer",
  },
];
