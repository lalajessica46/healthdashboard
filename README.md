# Health OS

A responsive, local-first **fictional-data prototype** for personal health, wellness and skincare. No build tools or dependencies needed.

## Run

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 (or serve the directory using any static web server). Click **Load demo** to populate invented entries. Click **Data & settings** to export, import or reset your demo. Install support depends on your browser.

## Features

- Information-first health overview, optional wellness entry, seven-day activity and sleep charts, care reminders
- Cycle & acne: event-only tracking, separate natural-cycle and standard pill-pack anchors, exploratory recurrence window based on at least two completed intervals; no ovulation prediction or probability
- Manual lab log, lab-supplied units/ranges/flags; no automated diagnosis
- Skin diary and AM/PM product inventory
- Fitness, sleep and recovery, meals and supplement inventory
- Curated guideline links and separately labeled trend research topics
- LocalStorage persistence, export/import, responsive interface and offline app shell

## Privacy and limitations

This repository is intentionally safe for public source code. **Do not enter real medical records, identifying information, photos or credentials into this prototype.** Browser localStorage and exported JSON are not encrypted; a public website does not provide access control. No telemetry, external scripts, live API connection, credentials or real data are included. A browser extension or other script on the same origin may have access to local data. The app is not a medical device and does not prescribe treatment, assess interactions or infer fertility or ovulation.

The evidence library is a manually curated starter list, not a comprehensive or live research feed. Trend topics are not efficacy claims.

## Next development milestones

1. Private authenticated deployment, threat model, encrypted storage, retention/deletion and backup design. Keep real data out of Git and logs.
2. Validated medical file import and clinician-confirmed medication reconciliation.
3. Consent-based wearable integration: Apple Health export/HealthKit, Oura OAuth with a protected backend. Map stepCount, sleepAnalysis, restingHeartRate, heartRateVariabilitySDNN, workout and appleExerciseTime to a normalized daily model; preserve original units, time zone, provenance and deduplication.
4. Source-reviewed evidence pipeline with links, publication date, evidence quality, limitations and user approval; keep popularity independent of clinical evidence.
5. Automated accessibility, cross-browser, privacy and security testing before actual health data use.

## Development

`node --check app.js` and `node --check sw.js` validate JavaScript syntax. Run `node tests/smoke.cjs` to test screen rendering, demo generation, persistence, checklist, form generation, backup validation and math using a mocked DOM. This does not replace real browser testing. Run `node tests/cycle.cjs` for recurrence-estimator edge cases. No production health-data storage or cloud syncing is implemented.
