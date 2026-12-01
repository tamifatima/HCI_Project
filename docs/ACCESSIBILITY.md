# Accessibility and HCI notes

Target: WCAG 2.2 AA principles and Nielsen's heuristics. Items marked **(tested)** are checked by automated tests; the rest are implemented but were reviewed manually only. No formal audit or user testing has been performed.

## WCAG-related implementation

| Requirement | Implementation |
|---|---|
| Touch targets ≥ 44×44 px | All buttons/links use `min-h-11`/`h-11` or larger. **(tested on Home)** |
| Contrast | Secondary text darkened from #647067 to #55615A on cream; white on #1B5E20; amber notices use dark #6D4C00 text. |
| Labels for icons | Icon-only buttons have `aria-label` + `title`; decorative icons are `aria-hidden`. |
| Images | Every `<img>` has `alt` (decorative ones `alt=""`). **(tested on Home)** |
| Keyboard | Skip link first in tab order; all actions are native buttons/links/inputs; crop cards are real radio inputs (arrow keys). **(tested)** |
| Visible focus | 3 px amber `:focus-visible` outline. **(tested)** |
| Semantics | Landmarks (`main`, `nav`, `header`), headings per screen, `role=radiogroup/radio/switch`, `aria-pressed`, `alertdialog`. |
| Status messages | Loading, offline banner, toasts and voice status use `role=status`/`aria-live`; errors use `role=alert`. |
| Focus management | Route change moves focus to `<main>`; dialogs focus Cancel, trap Tab and restore focus; voice answer receives focus. |
| Not colour alone | Status badges, notices and precautions combine icon + text; unread notifications show an “Unread” label. |
| Reduced motion | `prefers-reduced-motion` disables animations. |
| Text resize | Settings → Normal / Large / Extra large (rem-based). **(tested persistence)** |
| Reflow | No horizontal overflow at 360 px in English and Urdu on 16 routes. **(tested)** |
| Language of page | `<html lang>` and `dir` follow the selected language; language names carry their own `lang`. **(tested)** |

## Urdu / RTL

`dir="rtl"` on `<html>`; layouts use logical properties (`ms-/me-/ps-/start-/end-`); directional icons flip (`rtl:-scale-x-100`); Urdu line-height 1.85 for legibility; numerals kept as Western digits (common in Pakistani apps) and isolated for correct bidi ordering.

## Nielsen's heuristics — where they appear

1. **Visibility of system status** — offline banner, sync status and last sync time, status badges, loading states, “last updated” on weather.
2. **Match with the real world** — crop illustrations, maund (40 kg) units, Urdu crop names, local cities.
3. **User control and freedom** — Cancel/Retake/Remove on capture, Undo for deletion and language change, consistent Back.
4. **Consistency** — one PageHeader, one Button system, same card styles, bottom nav on all main screens.
5. **Error prevention** — disabled Continue until a crop is chosen, file validation, confirmation dialogs, duplicate-safe submission.
6. **Recognition rather than recall** — suggested voice questions, icons with labels, crop pictures.
7. **Flexibility** — voice or typing, camera or gallery, header language toggle.
8. **Minimalist design** — no dashboards or statistics on Home; one primary action.
9. **Help users recover from errors** — plain-language errors with a recovery button (Try again, Upload from Gallery, type instead).
10. **Help and documentation** — Help and Privacy pages in Settings, photo tips on the capture screen.

## Persona-driven choices

- *Muhammad Ashraf* (basic literacy, unreliable internet): big icon tiles, audio buttons, offline queue.
- *Farhan Iqbal* (tech-comfortable): sources, sharing, filters and sorting, details pages.
- *Nasreen Bibi* (shared phone, minimal reading): no account, voice, Urdu, privacy note about shared devices, easy deletion.

These personas are provisional design assumptions, not verified participants.
