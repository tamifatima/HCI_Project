# Implementation summary

## Approach

FasalDoc was built as a single-page React + TypeScript PWA in five phases: design system and shell → scan workflow → voice / weather / market / calendar → offline, language and settings → testing, then documentation. The guiding rule throughout was **never present demonstration or sample content as real**.

## Bilingual design (English / Urdu)

- **Default English**; first launch asks the user to choose English or Urdu (both names shown in their own script so either reader recognises them).
- **Switching**: Home header button shows the *other* language's name (“اردو” / “English”) and switches in one tap with an Undo toast; Settings has a radio group; the choice persists in LocalStorage.
- **Everything translated**: navigation, headings, buttons, placeholders, errors, toasts, notifications, weather precautions, voice answers and all agricultural guidance (`{ en, ur }` objects in `src/data`).
- **No unnecessary mixing**: one language per screen. Exceptions are deliberate: the language picker, source citations (kept in their original English titles, LTR) and the “Rs” price prefix.
- **RTL**: `<html dir="rtl">`, logical CSS properties, mirrored arrows/chevrons, Urdu font stack and taller line-height.
- **Voice**: recognition uses `ur-PK` in Urdu mode; TTS picks an Urdu voice only if one is installed and never reads Urdu with an English voice — the user is told instead.

## How survey findings shaped the UI

| Finding | Design response |
|---|---|
| 78.6% want explanations behind diagnoses | “Why this may match”, “Signs to look for” and “Limitations” sections; sources on every advice screen |
| 78.6% prefer voice + text | Every advice block has text **and** a Listen button; voice assistant has a typed fallback |
| 78.6% somewhat reliable internet | Offline queue, cached weather, offline banner, Offline center |
| 71.4% rate step-by-step treatment highest | Numbered treatment steps with icons |
| 64.3% rate fast diagnosis highest | Scan is the primary Home action; 2 taps to the camera |
| 50% rate offline capture highest | Photos saved to IndexedDB offline and auto-retried |
| 50% rate local language highest | Full Urdu localisation |

## Honest assessment workflow

1. User photo + no service → status `pending / no_service`; result screen explains that no automatic diagnosis exists and shows a self-check list of that crop's common problems with reference illustrations, plus expert-contact advice.
2. User photo + offline → `pending / offline`; retried automatically on reconnect.
3. Demo cases → status `demo`, labelled on every screen, in History, and in shared text.
4. A real model can be connected later through a server-side endpoint (README → API configuration); no confidence percentages are generated.

## Build pipeline

`scripts/build.mjs`: esbuild bundles `src/main.tsx` (ES2020, minified); Tailwind 4's compiler builds CSS from class candidates found in the source; `public/` is copied; `index.html` and `sw.js` receive a content-hash build id and precache list.

Output (measured): `app.js` 494 KB (≈132 KB gzip — React DOM plus all bilingual content), `app.css` 35.5 KB (≈7 KB gzip).

## Decisions and defaults

- Default location Multan (persona Muhammad Ashraf); audio auto-read off by default (avoids surprising sound on shared phones), Listen buttons always available.
- Images compressed to ≤1280 px JPEG (quality 0.82) to save storage on budget phones; max input 15 MB; JPG/PNG/WebP only (HEIC is not decodable in most browsers).
- Seasonal tip on Home changes by month.
