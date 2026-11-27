# Tablet — Daily Spanish

Tablet is a small daily language-learning web app. It shows exactly one Spanish word or short phrase for each local calendar day, lets the learner reveal its meaning, and tracks practice streaks locally in the browser.

## Setup

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

## Scripts

- `npm run dev` — start the development server
- `npm test` — run the Vitest unit tests once
- `npm run test:watch` — run tests in watch mode
- `npm run build` — type-check and create a production build
- `npm run preview` — serve the production build locally

## Product behavior

- The app uses the device’s local calendar date as a stable `YYYY-MM-DD` date key.
- The same date always selects the same phrase. Reloading the page does not change it.
- Selection advances through the phrase corpus in order using modulo arithmetic from a fixed epoch. Consecutive days do not repeat until every corpus item has appeared, then the rotation starts again.
- Learners can hide or reveal the meaning and example translation, then mark the card as learned.
- Completion is stored in `localStorage` under `tablet.progress.v1`; no account or backend is required.
- A streak counts consecutive completed days ending today. While today is still incomplete, a streak ending yesterday remains visible so the learner can still protect it.
- Invalid JSON, wrong shapes, impossible dates, duplicates, and unavailable storage are handled without crashing the app.

## Editing the phrase corpus

The seed content lives in `src/data/phrases.ts`. Each entry includes:

- `id` — stable unique identifier
- `language` and `translationLanguage` — currently `es` to `en`
- `phrase` and `translation`
- `pronunciation` — a simple reading hint
- `partOfSpeech`
- `example` and `exampleTranslation`
- `difficulty`
- optional `tags`

Add entries to the array to lengthen the rotation. Keep IDs unique and use real calendar vocabulary rather than generated placeholders. The UI copy is currently written for Spanish-to-English practice, but the data schema can carry additional language pairs later.

## Verification

The automated tests cover deterministic selection, local date rollover, modulo rotation, repeat behavior, malformed progress persistence, completion marking, recent archives, and consecutive or broken streaks.
