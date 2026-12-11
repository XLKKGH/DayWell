# DayWell

DayWell is a chronic pain recovery app that tracks **what you were able to do**, not just how much it hurt.
Instead of asking for pain scores again and again, it helps people notice small daily wins
(for example, brushing their teeth on their own again), work toward graded personal goals,
and share a clear, function-focused summary with their care team.

This repository holds a **functional prototype (MVP)** built for an independent study.
It is a demo: all data is stored only in the browser (localStorage), and it ships with
14 days of clearly labeled simulated history.

## Features (in progress)

| Area | What it does |
| --- | --- |
| Home garden | The garden is the home screen. Each daily activity is its own plant; tap it to record On my own (it blooms), With help (it grows a little) or Not today (it waits, never wilts), with an optional reason. Plants grow over time and never shrink |
| Pip | A hedgehog companion who reacts in one spoken sentence to everything you record |
| Rain day | Marking a rest day makes it rain: every plant gets a drop of water |
| Plant a new seed | Add your own activity |
| Collection | Garden treasures (watering can, friendship bench, butterflies, bee house, bird bath, lantern, pond) and rare plant varieties unlock from what you record and appear in the garden. Pip announces each surprise. Never lost |
| Garden book | Field guide of your plants, treasures, varieties and past bouquets |
| Weekly harvest | Gather the week's blooms into a bouquet (Sunday, or any time in the demo) and open the care summary from there. Nothing resets |
| Check-in | Pain slider 0–10, sleep, fatigue, mood, note with voice input, optional sensations, location, triggers and a question for the care team. Skipped questions stay blank |
| Goal map | Three levels: Home yard → Path outside → The park. Pip suggests the next level after 5 days on your own in a week; you confirm. Each level opens a new area in the garden |
| Progress | Summary stats, independence trend, activity calendar, day-by-day table |
| Care visit summary | One-page printable summary with functional changes, goal, pain and well-being, flare days, reflections and questions. Deterministic, flags insufficient data |
| Healing Space | Guided breathing and grounding. Always open, never tracked |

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
