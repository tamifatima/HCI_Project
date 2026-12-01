# State transitions (as implemented)

## Photo assessment (`CapturePage.tsx`, `services/assessments.ts`, `ResultPage.tsx`)

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> CropSelected: choose crop
  CropSelected --> Capturing: Take Photo (camera granted)
  CropSelected --> CropSelected: camera denied → message + gallery
  Capturing --> Preview: capture
  Capturing --> CropSelected: Cancel
  CropSelected --> Preview: valid gallery image
  Preview --> CropSelected: Remove / Retake
  Preview --> Cancelled: Cancel → Home
  Preview --> Submitting: Continue
  Submitting --> PendingOffline: offline
  Submitting --> PendingNoService: online, no service configured
  Submitting --> Processing: online, service configured
  Processing --> Completed
  Processing --> Failed
  PendingOffline --> Submitting: back online (auto) / Retry
  Failed --> Submitting: Retry
  PendingNoService --> Submitting: Retry
```

Stored statuses: `pending` (with reason `offline` | `no_service`), `processing`, `completed`, `failed`, `demo`. Each is shown with an icon **and** a word (`StatusBadge`).

## Voice (`VoicePage.tsx`)

```mermaid
stateDiagram-v2
  [*] --> Idle
  [*] --> Unsupported: no SpeechRecognition
  Idle --> Listening: tap mic
  Listening --> Recognized: final transcript
  Listening --> Cancelled: Cancel
  Listening --> PermissionDenied: not-allowed
  Listening --> Error: no-speech / network / language
  Listening --> Idle: ended without speech
  Recognized --> Processing
  Unsupported --> Processing: typed question
  PermissionDenied --> Processing: typed question
  Error --> Listening: Try again
  Idle --> Processing: typed / suggested question
  Processing --> AnswerDisplayed
  AnswerDisplayed --> Speaking: Replay (or auto if enabled)
  Speaking --> AnswerDisplayed: end / Stop
  AnswerDisplayed --> Idle: Ask another question
```

## Weather (`hooks/useWeather.ts`)

```mermaid
stateDiagram-v2
  [*] --> Loading
  Loading --> Loaded: fetch ok (cached to IndexedDB)
  Loading --> CachedOffline: offline or fetch failed, cache exists
  Loading --> Unavailable: offline, no cache
  Loading --> Error: fetch failed, no cache
  CachedOffline --> Loading: Retry / location change
  Error --> Loading: Try again
  Unavailable --> Loading: Try again
  Loaded --> Loading: Refresh
```

## Market prices (`MarketPage.tsx`)

`Loading → Results available | No matching results | Error`. **Sample-data mode** is permanent (banner on every visit). **Cached offline**: data is bundled with the app, so when offline an extra notice states that stored prices are shown.
