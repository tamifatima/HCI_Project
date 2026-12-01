# Feature status

Legend: ✅ Implemented · 🟡 Partially implemented · 🧪 Demonstration only · ❌ Not implemented

| # | Feature | Status | Main files | Notes |
|---|---|---|---|---|
| 01 | Splash screen | ✅ | `pages/SplashPage.tsx` | Routes to language (first run) or Home |
| 02 | Language selection | ✅ | `pages/LanguagePage.tsx`, `components/LanguageCards.tsx` | English + Urdu; Punjabi shown as planned |
| — | Full Urdu localisation + RTL | ✅ | `locales/ur.ts`, `context/AppContext.tsx` | Key parity enforced by unit test |
| — | Punjabi | ❌ | — | Planned; no verified translation/voice |
| 03 | Home dashboard | ✅ | `pages/HomePage.tsx` | Header language toggle with Undo, notification badge, weather preview, scan card, 4 tools, seasonal tip, offline banner |
| 04 | Crop selection | ✅ | `pages/CropSelectPage.tsx`, `components/CropCard.tsx` | Selection kept in sessionStorage |
| 05 | Camera / gallery | ✅ | `pages/CapturePage.tsx`, `utils/image.ts` | getUserMedia camera, native-capture fallback, denial handling, validation, compression |
| 06 | Analysis + offline queue | ✅ | `services/assessments.ts`, `services/db.ts` | IndexedDB queue, auto-retry on reconnect, duplicate-safe |
| 07 | Diagnosis of user photos | 🟡 | `services/assessments.ts` | Integration point ready (`FASALDOC_DIAGNOSIS_ENDPOINT`); no model is connected, so user photos get an honest self-check |
| 07 | Diagnosis result screen | 🧪 | `pages/ResultPage.tsx`, `pages/DemoCasesPage.tsx` | Full result layout shown with 4 labelled demo cases |
| 08 | Treatment guidance | ✅ | `pages/TreatmentPage.tsx`, `data/conditions.ts` | No doses; save for offline; audio |
| 09 | Prevention guidance | ✅ | `pages/PreventionPage.tsx`, `data/guide.ts` | 6 cards + crop-specific |
| 10 | Voice assistant | ✅ | `pages/VoicePage.tsx`, `services/intents.ts`, `services/speech.ts` | Intent-based; English/Urdu/Roman Urdu |
| — | Urdu speech recognition / TTS | 🟡 | `services/speech.ts` | Works only where the browser offers `ur-PK` recognition / an Urdu voice; otherwise explained text fallback |
| 11 | Weather | ✅ | `pages/WeatherPage.tsx`, `services/weather.ts`, `hooks/useWeather.ts` | Live Open-Meteo, device location, cache, stale warning, precautions |
| 12 | Market prices | 🧪 | `pages/MarketPage.tsx`, `data/market.ts` | Filters/sort work; data is sample only |
| — | Live market prices | ❌ | — | No trustworthy open API integrated |
| 13 | Crop calendar | ✅ | `pages/CalendarPage.tsx`, `data/calendar.ts` | General (not district-specific) guidance |
| 14 | Scan history | ✅ | `pages/HistoryPage.tsx` | Open, retry, share, delete with confirm + Undo |
| 15 | Offline center | ✅ | `pages/OfflineCenterPage.tsx` | Status, pending, saved advice, cached weather, sync time |
| — | Service worker / installable PWA | ✅ | `src/sw/sw.js`, `public/manifest` | Opens offline after first visit (tested) |
| 16 | Guide | ✅ | `pages/GuidePage.tsx` | Per-crop symptoms, diseases, prevention, irrigation, expert help, sources |
| 17 | Notifications | ✅ | `pages/NotificationsPage.tsx` | Forecast precautions + sync notices; mark read |
| 18 | Settings | ✅ | `pages/SettingsPage.tsx` | Language, audio, text size, location, storage, clear history, About/Privacy/Help |
| — | Result sharing | ✅ | `utils/share.ts` | Web Share API, clipboard fallback |
| — | Expert consultation, SMS fallback | ❌ | — | Future work |
| — | Expert review of content | ❌ | — | Labelled “pending expert review” |

## Dependencies and environment notes

- Vite and React Router from the original brief were replaced by an esbuild build script and a small hash router, because packages could not be installed in the build environment (see README).
- Web fonts (Inter, Noto Sans Arabic) load from Google Fonts and are cached by the service worker.
