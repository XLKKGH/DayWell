# DayWell

DayWell is a chronic pain recovery app that tracks **what you were able to do**, not just how much it hurt.
Instead of asking for pain scores again and again, it helps people notice small daily wins
(for example, brushing their teeth on their own again), work toward graded personal goals,
and share a clear, function-focused summary with their care team.

This repository holds a **functional prototype (MVP)** built for an independent study.
It is a demo: all data is stored only in the browser (localStorage), and it ships with
14 days of clearly labeled simulated history.

## Features (in progress)

| Step | Feature | Status |
| --- | --- | --- |
| 1 | Home: four daily activities (on my own / with help / not today), rest day, save and edit today | Done |
| 2 | Daily check-in: pain 0–10, sleep, fatigue, mood, optional reflection | Planned |
| 3 | Printable care summary for clinicians | Planned |
| 4 | Progress: calendar and functional independence trends | Planned |
| 5 | Growth garden (plants never die or lose progress) | Planned |
| 6 | Personal goal with three stages, manual confirm and pause | Planned |
| 7 | Healing Space: guided breathing | Planned |

## Accessibility

DayWell is designed to work well with screen readers such as VoiceOver:
real headings on every screen, native form controls, status messages announced after saving,
focus moved to the new screen's heading when switching tabs, large text and touch targets,
visible keyboard focus, and no information shown by color alone.

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Then open the address shown in the terminal (usually http://localhost:5173).

## Tech

React, TypeScript, Vite and Tailwind CSS. No backend, no login, no external AI services.
