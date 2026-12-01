# Architecture

FasalDoc is a client-only React PWA. There is no backend; an optional server-side diagnosis endpoint can be plugged in at build time.

```mermaid
flowchart TB
  subgraph Browser["Browser / installed PWA"]
    UI["Pages + components<br/>(React, Tailwind)"]
    CTX["AppContext<br/>prefs · i18n · online · toasts"]
    RT["Hash router<br/>utils/router.tsx"]
    subgraph Services
      AS["assessments.ts<br/>queue · retry · demo"]
      WX["weather.ts<br/>Open-Meteo · cache · precautions"]
      IN["intents.ts<br/>voice Q&A"]
      SP["speech.ts<br/>recognition · TTS"]
      DB["db.ts<br/>IndexedDB wrapper"]
    end
    DATA["Local data<br/>crops · conditions · calendar · guide · sample market"]
    LOC["Locales en.ts / ur.ts"]
    LS[("LocalStorage<br/>prefs · calendar progress")]
    IDB[("IndexedDB<br/>assessments · advice · notifications · kv")]
    SW["Service worker<br/>app-shell cache"]
  end
  OM["api.open-meteo.com"]
  DX["Optional diagnosis endpoint<br/>(server-side, holds keys)"]
  WS["Web Speech API"]

  UI --> CTX --> LOC
  UI --> RT
  UI --> Services
  AS --> DB
  WX --> DB
  DB --> IDB
  CTX --> LS
  IN --> DATA
  UI --> DATA
  WX -->|fetch| OM
  AS -.->|only if configured| DX
  SP --> WS
  SW -. caches .-> UI
```

## Source layout (actual files)

| Folder | Contents |
|---|---|
| `src/pages` | 18 screens: Splash, Language, Home, CropSelect, Capture, DemoCases, Result, Treatment, Prevention, Voice, Weather, Market, Calendar (+ activity detail), History, Guide (+ crop), Notifications, OfflineCenter, Settings (+ Info) |
| `src/components` | AudioButton, BottomNav, Brand, CropCard, FeatureCard, LanguageCards, OfflineBanner, PageHeader, SectionList, SourceList, StatusBadge, Toast, WeatherIcon |
| `src/components/ui` | Button / IconButton, ConfirmDialog, Feedback (Spinner, Loading, Notice, EmptyState) |
| `src/layouts` | AppLayout (skip link, centred column, offline banner, bottom nav, toasts) |
| `src/context` | AppContext (preferences, translation, connectivity, toasts) |
| `src/hooks` | useWeather, useDbQuery, useSpeech, useObjectUrl |
| `src/services` | db, assessments, weather, intents, speech, preferences |
| `src/data` | crops, conditions, calendar, guide, market, cities, sources |
| `src/locales` | en.ts, ur.ts, index.ts (translate, pick) |
| `src/types` | Crop, Assessment, Weather, MarketPrice, CalendarActivity, UserPreferences, … |
| `src/utils` | router, image (validation/compression), share |
| `src/sw/sw.js` | service worker template (build id + precache list injected) |
| `scripts` | build, dev, serve, screenshots, asset generators |
| `public` | images (SVG illustrations), icons, manifest |
| `tests` | unit (`*.test.ts`), e2e (`*.test.mjs`) |

## Key decisions

- **Hash routing** — static hosting and offline shell without rewrites; Back falls back to Home when there is no in-app history.
- **Bilingual content objects** — every agricultural string is `{ en, ur }`, so content and UI switch together; a unit test enforces identical keys in both locale files.
- **IndexedDB for blobs** — photos are stored as compressed JPEG Blobs (≤1280 px) plus 240 px thumbnails.
- **Idempotent submissions** — the record id is created when the photo is chosen, so repeated taps cannot create duplicates.
- **Honesty by construction** — `assessments.ts` can only produce a condition from a configured service or a demo case; otherwise the status is `pending/no_service`.
- **App-generated precautions** are derived from documented thresholds and always labelled as non-official.
