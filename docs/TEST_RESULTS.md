# Test results

Actual output of `npm test` run on 30 November 2026 in the build environment (Linux, Node 22, Google Chrome via Playwright, headless). Nothing below is edited except formatting.

## Summary

| Suite | Tests | Passed | Failed |
|---|---|---|---|
| Unit (`tests/unit`, Node test runner + tsx) | 14 | 14 | 0 |
| End-to-end (`tests/e2e`, Playwright, 23 tests in 11 groups) | 23 | 23 | 0 |
| Production build (`npm run build`) | — | succeeded | — |
| TypeScript strict check of services, data, locales, utils | — | 0 errors | — |

## Unit tests

```
ok 1 - Urdu has exactly the same keys as English
ok 2 - no Urdu string is empty or left in English for core screens
ok 3 - placeholders are preserved in both languages
ok 4 - translate fills variables
ok 5 - intent detection: suggested English questions
ok 6 - intent detection: Urdu script and Roman Urdu
ok 7 - irrigation answers acknowledge local conditions; market answers are marked sample
ok 8 - weather answer without data points to weather screen
ok 9 - precaution thresholds
ok 10 - Open-Meteo parsing
ok 11 - market filtering and sorting
ok 12 - image validation
ok 13 - router matching
ok 14 - content: every crop has six calendar stages with sources; no doses in advice
```

## End-to-end tests (groups)

```
ok 1 - onboarding and language
ok 2 - navigation
ok 3 - UC02 photo assessment
ok 4 - UC01 voice assistant
ok 5 - UC04 weather
ok 6 - UC03 market prices
ok 7 - UC05 crop calendar
ok 8 - history deletion
ok 9 - settings
ok 10 - accessibility basics
ok 11 - responsive layout and offline shell
```

### What the end-to-end tests cover

| Requirement | Test |
|---|---|
| Navigation between screens | `navigation › bottom tabs and back buttons work` |
| Language switching | `onboarding and language` (3 tests: first launch, Urdu RTL, header toggle + Undo + persistence + no English leakage) |
| Crop selection, valid upload | `UC02 › crop selection → gallery upload → preview → honest no-service result → history` |
| Invalid upload | `UC02 › invalid file type shows a clear error` |
| Camera permission denial | `UC02 › camera permission denied offers gallery upload` |
| Offline photo storage + pending retry | `UC02 › offline: photo is queued in IndexedDB, then retried when back online` |
| Demo, treatment, prevention, saved advice | `UC02 › demonstration case → …` |
| Unsupported speech recognition | `UC01 › unsupported speech recognition falls back to typed questions` |
| Microphone permission denial | `UC01 › speech recognition result is answered; permission denial is explained` |
| Urdu voice Q&A | `UC01 › Urdu typed question gets an Urdu answer` |
| Weather API success, precautions, notifications, cached display | `UC04 › forecast loads, precaution evaluated and recorded as notification` |
| Weather API failure / unavailable | `UC04 › API failure without cache …` |
| Market filtering | `UC03 › filter by crop and market, empty state, sample labelling` |
| Crop-calendar completion | `UC05 › select crop, open activity, mark complete, persists after reload` |
| History deletion confirmation | `history deletion › cancel keeps record; confirm deletes; undo restores` |
| Settings persistence | `settings › preferences persist across reloads`, `clear history requires confirmation` |
| Keyboard navigation | `accessibility basics › keyboard: skip link first, visible focus, Enter activates` |
| Touch targets, alt text | `accessibility basics › touch targets on Home …` |
| Mobile responsiveness | `responsive layout › no horizontal overflow at 360px in English and Urdu; centred column on desktop` |
| Offline app shell | `responsive layout › app opens offline after first online visit (service worker)` |

## Test conditions and limits

- Open-Meteo responses are **mocked** in E2E tests (the test browser had no internet access). Live API behaviour was not exercised in tests; parsing is covered by a unit test against the documented response shape.
- Speech recognition is simulated with a fake `SpeechRecognition` object; real microphone input and real Urdu recognition were **not** tested. Text-to-speech audio output was not verified.
- Camera capture via `getUserMedia` was tested only for the denied path; the success path was not automated.
- Tests ran in desktop Chrome with phone-sized viewports; no physical Android device or screen reader testing was done.
- No usability testing with farmers has been carried out.

## Issues found and fixed during testing

1. Market screen overflowed by 125 px at 360 px width (a `<fieldset>`'s default `min-width`); fixed with `min-w-0`.
2. Newer Chrome exposes an unprefixed `SpeechRecognition`; the app already preferred it, the test fake was updated to override both names.
3. Two English-only strings (screen-reader “opens in a new tab” text and the market dataset label) were found in Urdu mode and translated.
