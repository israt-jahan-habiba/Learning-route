import type { Student } from "../types";

export const student: Student = {
  name: "Tania Rahman",
  summary: "Second-year computer science student",
  goal: "Land a software internship by next summer",
  skills: ["Python basics", "HTML and CSS", "Git"],
  interests: ["Web apps", "Design"],
  projects: ["Club event page", "Command-line quiz game"],
  weeklyHours: 12,
};

export const hourOptions = [4, 8, 12, 20] as const;
