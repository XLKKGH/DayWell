# DayWell

The first web prototype for PainPal's daily recovery journal. It has four primary pages: Home, Goals, Progress, and Healing.

## Run locally

From this directory, run `python -m http.server 8000` and open <http://localhost:8000>. The app uses native HTML, CSS, and JavaScript modules. There is no build step.

The journal is stored in this browser profile for this site. Use sample entries for the prototype. The optional 14-day demo history is labeled in Progress and omitted from the care summary.

## Extend the prototype

- `index.html` contains the shared landmarks and four primary navigation links.
- `app.js` contains page views and interaction logic. Daily Check-in and Care Visit Summary live under Home and Progress.
- `data.js` defines the activity list, goal stages, date-keyed records, sample history, and versioned storage interface. New fields can be added to each day's record without changing the top-level navigation.
- `styles.css` defines the shared typography, colors, focus treatment, and responsive layout.

## Keyboard and screen reader checks

- Tab from the top to **Skip to main content**. Activate it and continue through the current page.
- Use the four navigation links. A page change focuses its heading and marks the current link.
- Use arrow keys within a radio group and Space on the rest-day checkbox. Saving announces the result in a live status region.
- On Progress, open **Read daily activity results** for the labeled table, including dates, demo source, and explicit activity or rest status.
- Open Healing directly and start or stop the session. The timed cues are text and use a live region.
