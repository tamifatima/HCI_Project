# User flows (as implemented)

Each academic use case is covered by an automated end-to-end test (see TEST_RESULTS.md).

## UC01 — Asking by voice when to irrigate

```mermaid
flowchart LR
  H[Home] --> V[Ask by Voice]
  V --> M{Speech recognition<br/>supported?}
  M -- yes --> L[Tap mic · Listening] --> R[Recognized text]
  M -- no --> T[Type question]
  L -- permission denied / error --> T
  R --> P[Processing: intent match]
  T --> P
  P --> A[Answer text + Sample badge if market]
  A --> S[Replay / Stop audio]
  A --> O[Open related screen]
  A --> B[Back to Home]
```

Irrigation answers always state that timing depends on crop stage, soil moisture, weather and local conditions.

## UC02 — Photographing a leaf

```mermaid
flowchart TD
  H[Home: Scan your crop] --> C[Select crop]
  C --> K{Take photo or Gallery}
  K -- camera --> CAM[In-app camera]
  CAM -- denied --> G[Gallery upload offered]
  K -- gallery --> G
  CAM --> PV[Preview]
  G --> VAL{Valid type & size?}
  VAL -- no --> ERR[Clear error, choose again]
  VAL -- yes --> PV
  PV -->|Retake / Remove / Cancel| K
  PV --> SUB[Submit]
  SUB --> NET{Online?}
  NET -- no --> Q[Saved to IndexedDB queue<br/>notification] --> HIST[History: Pending]
  Q -- connection returns --> RETRY[Automatic retry]
  NET -- yes --> SVC{Diagnosis service configured?}
  SVC -- no --> NS[Honest result: no automatic diagnosis<br/>+ self-check of common problems]
  SVC -- yes --> RES[Result]
  NS --> TR[Treatment guidance]
  RES --> TR --> PR[Prevention guidance]
  C -.-> DEMO[Demonstration cases] --> DR[Demo result, labelled] --> TR
```

## UC03 — Checking market prices

Home → Market Prices → (sample-data banner) → choose crop chip and/or market → sorted records with range, unit (per 40 kg), source and dataset date → “No matching results” state with Clear filters.

## UC04 — Receiving a weather warning

```mermaid
flowchart LR
  H[Home weather card] --> W[Weather]
  N[Notifications] --> W
  W --> F{Online?}
  F -- yes --> API[Open-Meteo fetch] --> E[Evaluate thresholds] --> PC[Precaution cards + audio]
  E --> NT[Notification stored]
  F -- no, cached --> ST[Cached forecast + stale warning]
  F -- no, nothing cached --> UN[Unavailable state]
  API -- fails --> ER[Error + retry or cached]
```

## UC05 — Following a crop calendar

Home → Crop Calendar → select crop (wheat / rice / cotton / sugarcane) → vertical timeline of six activities → Details (season, description, tips, audio, sources) → Mark as done → progress bar updates and persists in LocalStorage.

## Cross-cutting paths

- **Language**: first-launch choice → header toggle with Undo → Settings.
- **Deletion**: History delete → confirmation dialog (Cancel / Esc) → delete → Undo toast restores the record.
- **Clear history**: Settings → confirmation → cleared.
