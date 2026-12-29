import { scenarios } from "../data/scenarios";
import { student } from "../data/student";
import type { Situation } from "../types";

function Tags({ label, items, added = [] }: { label: string; items: string[]; added?: string[] }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd>
        <ul className="mt-1 flex flex-wrap gap-1.5">
          {items.map((item) => (
            <li key={item} className="rounded bg-paper px-2 py-0.5">{item}</li>
          ))}
          {added.map((item) => (
            <li key={item} className="rounded bg-detour-soft px-2 py-0.5 font-semibold text-detour">
              {item} (new)
            </li>
          ))}
        </ul>
      </dd>
    </div>
  );
}

export function ProfileCard({ situation }: { situation: Situation }) {
  const newInterests = scenarios.flatMap((s) =>
    s.interest && situation.signals.includes(s.signal) ? [s.interest] : [],
  );

  return (
    <section aria-labelledby="profile-heading" className="rounded-xl border border-line bg-white p-5">
      <h2 id="profile-heading" className="text-xl font-bold">{student.name}</h2>
      <p className="text-muted">{student.summary}</p>
      <p className="mt-3 border-l-4 border-route pl-3 font-semibold">{student.goal}</p>
      <dl className="mt-4 space-y-3">
        <Tags label="Skills" items={student.skills} />
        <Tags label="Interests" items={student.interests} added={newInterests} />
        <Tags label="Past projects" items={student.projects} />
        <div>
          <dt className="text-sm text-muted">Study time</dt>
          <dd className="font-semibold">{situation.weeklyHours} hours a week</dd>
        </div>
      </dl>
    </section>
  );
}
