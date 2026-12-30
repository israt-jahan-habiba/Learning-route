# Learning route

A one-page app where a student reports a life update and sees their next 3 steps change, with a reason for each change. Built with React, TypeScript, Tailwind CSS and Vite. All data is mocked.

## Run it

Needs Node 20.19+ (or 22.12+).

```bash
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173).

Other commands: `npm test`, `npm run lint`, `npm run build`.

## What it does

- Three sample updates, an optional typed note and a weekly-hours choice.
- A "before this change" list showing which steps were removed or moved, plus a one-line reason on each change.
- Pin a step to keep it in place, skip one, restore it, undo the last change or start over.
- Loading state, messages for empty or unrecognised input, and a single-column mobile layout.

## How the plan is chosen

`src/lib/planner.ts` uses fixed rules, not AI:

1. Drop steps that need more weekly hours than the student has, and skipped steps.
2. Rank the rest by a base score plus boosts for the active updates.
3. Pinned steps stay put. Other positions are filled best match first.

## Code layout

| Path | Contents |
| --- | --- |
| `src/data` | Mock student, scenarios and step catalog |
| `src/lib` | Planner and note matching (pure functions, tested) |
| `src/hooks/usePlan.ts` | All page state in one reducer |
| `src/components` | Profile, update form, route and step cards |

## Known limits

- The note uses keyword and simple negation rules, so unusual phrasing such as "robotics isn't really my thing anymore, sadly" can still be misread.
- Nothing is saved; refreshing the page starts over.
- Undo goes back one change only.
