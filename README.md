# FasalDoc — Farmer Advisory App with Voice and Pictorial Interaction

**FasalDoc (فصل ڈاک) — “Your digital crop doctor.”**

FasalDoc is a mobile-first Progressive Web App (PWA) that gives Pakistani farmers simple, picture-based and voice-supported farming advice for **wheat, rice, cotton and sugarcane**, in **English and Urdu** (full right-to-left layout).

## Academic project information

| | |
|---|---|
| Project | Project 34 — Farmer Advisory App with Voice and Pictorial Interaction |
| Application | FasalDoc |
| Student | Tahreem Fatima |
| Registration no. | BSEF23M535 |
| Institution | Punjab University College of Information Technology (PUCIT) |
| Course | Human-Computer Interaction |
| Instructor | Mam Muddassira |
| Type | Individual |

## Problem statement

Many smallholder farmers have limited literacy, budget Android phones, unreliable internet in the field and little direct access to agriculture experts. Existing advice sources (pesticide dealers, neighbours, social media) can be inconsistent. FasalDoc explores how an interface built around **large icons, pictures, spoken audio, Urdu text and offline storage** can make basic crop guidance easier to reach — while being honest about what an app can and cannot diagnose.

An exploratory survey (15 responses, mixed audience) informed priorities: explanations behind diagnoses (78.6%), combined voice + text (78.6%), step-by-step treatment guidance (71.4% top importance), fast diagnosis (64.3%), offline capture (50%) and local-language support (50%). See [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md) for how each finding shaped the UI.

## Features

- **English and Urdu** throughout every screen, chosen on first launch and switchable from the Home header (with Undo) or Settings. Urdu uses RTL layout, Urdu typography (Noto Sans Arabic), translated navigation, errors and agricultural guidance. Punjabi is shown as “planned, not yet available”.
- **Scan your crop**: crop selection → in-app camera (with permission-denied fallback) or gallery upload → validation and compression → preview (retake, remove, cancel) → submit.
  - **Offline**: the photo and crop are queued in IndexedDB and retried automatically when the connection returns.
  - **No fabricated diagnosis**: without a configured diagnosis service, the app says so and offers a self-check against common problems of that crop, plus expert advice.
  - **Demonstration mode**: four clearly labelled example cases (wheat yellow rust, rice bacterial leaf blight, cotton leaf curl, sugarcane red rot) show the full result → treatment → prevention flow.
- **Treatment and prevention guidance**: step-by-step, icon-supported, with audio, source citations and “pending expert review” labelling. No pesticide names or doses.
- **Ask by Voice**: Web Speech API recognition (English / Urdu where the browser supports it), intent-based answers (irrigation, weather, market, crop problems, sowing calendar) in English, Urdu script and Roman Urdu, text input fallback, replay/stop audio.
- **Weather**: live Open-Meteo forecast for six districts or the device location, humidity, wind, rain chance, 5-day outlook, documented forecast-based precautions (clearly not official warnings), offline cache with “last updated” and stale warning.
- **Market prices**: crop/market filters and sorting over a **clearly labelled sample dataset** (no live source is integrated).
- **Crop calendar**: six stages per crop, details, audio, mark-as-done progress saved locally.
- **History**, **Notifications**, **Offline center**, **Guide** and **Settings** (language, auto-read audio, text size, default location, storage info, clear history with confirmation, About / Privacy / Help).
- **PWA**: installable, service-worker app shell — opens offline after the first visit.

## Technology stack

React 19 · TypeScript · Tailwind CSS 4 · Lucide icons (via `react-icons/lu`) · IndexedDB · LocalStorage · Service Worker + Web App Manifest · Web Speech API · Open-Meteo API · esbuild · Playwright + Node test runner.

> **Deviations from the original brief (documented honestly):** the build environment had no package-registry access, so **Vite** and **React Router** could not be installed. The project uses an **esbuild + Tailwind compiler** build script instead of Vite, and a small **hash router** (`src/utils/router.tsx`) instead of React Router. Lucide icons are used through `react-icons/lu`, which bundles the same Lucide icon set. Hash routing also lets the app run from any static host without server rewrites.

## Installation

Requires Node.js 20 or newer.

```bash
npm install
```

## Development commands

```bash
npm run dev          # build + watch, serves http://localhost:5173
npm run test:unit    # logic tests (Node test runner + tsx)
npm run test:e2e     # builds, then runs Playwright end-to-end tests
npm test             # both
npm run typecheck    # TypeScript (needs @types/react from npm install)
```

E2E tests use the Playwright Chromium browser; if you have not installed it, run `npx playwright install chromium`, or point to an existing Chrome with `CHROME_PATH=/path/to/chrome`.

## Production build

```bash
npm run build        # outputs to dist/
npm run preview      # serves dist/ on http://localhost:4173
```

## Deployment

`dist/` is a fully static site. Upload it to any static host:

- **Netlify / Cloudflare Pages**: build command `npm run build`, publish directory `dist`.
- **Vercel**: framework “Other”, build `npm run build`, output `dist`.
- **GitHub Pages**: push `dist/` to a `gh-pages` branch (all paths are relative, so sub-paths work).

Serve over **HTTPS** — camera, microphone, geolocation and service workers require a secure context (localhost is allowed for testing).

## API configuration

- **Weather**: Open-Meteo needs no API key. Requests are made from the browser to `api.open-meteo.com` with only the chosen city's coordinates.
- **Diagnosis service (optional, not included)**: to connect a real image-analysis model, deploy your own server-side endpoint (which keeps any API keys secret) and build with:

  ```bash
  FASALDOC_DIAGNOSIS_ENDPOINT=https://your-server.example/diagnose npm run build
  ```

  The app POSTs `multipart/form-data` with `image` (JPEG) and `cropId`, and expects JSON `{ "conditionId": "wheat-yellow-rust", "explanation": { "en": "…", "ur": "…" } }`. Never put API keys in this repository or in frontend code.

## Offline functionality

- The service worker precaches the app shell, styles, icons and illustrations; the app opens offline after one online visit.
- Photos, pending requests, results, saved advice, notifications and the last forecast per location are stored in **IndexedDB**; preferences and calendar progress in **LocalStorage**.
- Offline submissions are queued and retried automatically on reconnect (duplicate-safe), with a notification.
- The Offline center shows connection status, pending requests, saved advice, cached weather, content availability and last sync time.

## Data sources

Agricultural content cites Pakistan-relevant sources (Agriculture Department Sindh, Pakistan Economic Survey, PMD, Dawn agriculture reporting, IRRI, USDA ARS, peer-reviewed papers); unverified general agronomy notes are labelled as such. Market prices are **sample data**. Full list and thresholds: [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md).

## Known limitations

- **No real disease diagnosis**: no image-analysis model is integrated; user photos receive an honest self-check, and demo cases are illustrations.
- **Market prices are sample data**, not live prices.
- **Urdu speech** depends on the browser/device: Urdu recognition (`ur-PK`) and an Urdu text-to-speech voice are unavailable on many devices; the app detects this and falls back to text.
- **Content not expert-reviewed**; it is labelled educational.
- Punjabi is not implemented.
- The Noto Sans Arabic web font loads from Google Fonts on first online visit; offline-first devices without it fall back to the system Urdu font.
- Full TypeScript type-checking of React components requires `npm install` (`@types/react`); in the build environment only non-UI modules could be type-checked.
- Tested in desktop Chrome with mobile viewports and emulated offline mode — not yet on physical budget Android phones.

More: [docs/FEATURE_STATUS.md](docs/FEATURE_STATUS.md).

## Screenshots

Generated automatically at 390 × 844 in both languages:

```bash
npm run build && node scripts/screenshots.mjs    # → docs/screenshots/screens/{en,ur}-*.png
SCREENSHOTS=1 npm run test:e2e                     # → docs/screenshots/NN-*.png (flow steps)
```

| English home | Urdu home | Demo result | Weather |
|---|---|---|---|
| ![](docs/screenshots/screens/en-home.png) | ![](docs/screenshots/screens/ur-home.png) | ![](docs/screenshots/screens/en-demo-result.png) | ![](docs/screenshots/screens/en-weather.png) |

## Future enhancements

- Integrate a validated image-classification model behind a secure server endpoint, with expert-reviewed outputs.
- Live AMIS Punjab market prices (with permission / official feed).
- Verified Punjabi and Sindhi text and voice.
- Expert review of all agricultural content and district-specific calendars.
- Usability testing with farmers on budget Android devices.
- Expert consultation, SMS or phone fallback.

## Documentation

[IMPLEMENTATION](docs/IMPLEMENTATION.md) · [ARCHITECTURE](docs/ARCHITECTURE.md) · [USER_FLOWS](docs/USER_FLOWS.md) · [STATE_TRANSITIONS](docs/STATE_TRANSITIONS.md) · [ACCESSIBILITY](docs/ACCESSIBILITY.md) · [TEST_RESULTS](docs/TEST_RESULTS.md) · [FEATURE_STATUS](docs/FEATURE_STATUS.md) · [DATA_SOURCES](docs/DATA_SOURCES.md)
