# DayWell

DayWell is a chronic pain recovery app that tracks **what you were able to do**, not just how much it hurt.
Instead of asking for pain scores again and again, it helps people notice small daily wins
(for example, brushing their teeth on their own again), work toward graded personal goals,
and share a clear, function-focused summary with their care team.

This repository holds a **functional prototype (MVP)** built for an independent study.
It is a demo: all data is stored only in the browser (localStorage), and it ships with
14 days of clearly labeled simulated history.

## Features (in progress)

| Area | What it does | Status |
| --- | --- | --- |
| Home | Growth garden, current goal step, four daily activities (On my own / With help / Not today), rest day, save and edit today | Done |
| Check-in | Pain slider 0–10, sleep, fatigue, mood, optional note. Skipped questions stay blank | Done |
| Goals | One goal with three stages, days recorded, manual "I'm ready" confirmation, pause and resume | Done |
| Progress | Summary stats, independence trend line, activity calendar, day-by-day table | Done |
| Care visit summary | One-page printable summary: functional changes, goal, pain and well-being, reflections. Deterministic, flags insufficient data | Done |
| Healing Space | Guided breathing (calm or box, 1–5 min, phases announced for VoiceOver) and 5-4-3-2-1 grounding. Never tracked | Done |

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
