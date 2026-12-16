# ExecPlan — Interactive portfolio character

Status: **Completed** — 2026-12-16. Branch `feat/p2-character`, chained on `feat/ink-cursor`.

## 1. Objective

Replace the tech orbit in the About section with `InteractiveCharacter`: the owner's vector portrait
(`public/noir-character.svg`, the only graphic source) animated with subtle eye tracking, head movement,
blinking, breathing, a body lean and an eyebrow reaction on click, integrated with the portfolio theme.

## 2. Decisions (owner, 2026-12-12)

| # | Decision |
| --- | --- |
| C1 | Own spring engine, no new dependency (the project has no animation library; phase-2 D3 forbids adding one). |
| C2 | The character replaces the orbit on desktop **and** the mobile card (photo + badges). The seven technologies stay in the Toolbox; `profile.jpg` leaves the page. |
| C3 | The ink cursor draws no hover ring around the character; keyboard focus gets the usual ink ring. Achieved without editing the ink trail: pointer clicks land on the SVG, keyboard focus lands on a button overlay that ignores pointer events. |
| C4 | The geometry is never redrawn. Rest pose must match the source file path for path. |
| C5 | PRs of at most 2,000 changed lines. Local commits only; no push, PR or merge without authorisation. *(Updated 2026-12-16: owner-approved `size-exception` for PR 2 as well, in addition to staying under the 2,000-line ceiling.)* |

## 3. Audit findings that shape the rig

- The neck belongs to the torso group. A rigid head transform exposes the neck's top edge. Fix: rebuild the
  neck path each frame, blending each point between the torso and the head transform with a smoothstep weight
  from y=699 (torso) to y=608 (head). Verified in a browser prototype in both themes; rest pose is identical.
- Rotating the torso lifts the arms off the desk. Lean uses `skewX` and breathing `scaleY`, both anchored on
  the desk line (y=1248), so the hands stay planted.
- The source's CSS `transform-origin` rules compound with computed pivots. They are dropped; the engine writes
  full matrices to the `transform` attribute.
- Hair, glasses and face outline are one path (`head-ink`): depth parallax is limited to ~2 units on nose,
  mouth and mole. Glasses move with the head only.
- Source `id`s would duplicate with two instances: replaced by `data-part`.
- Theme: the portfolio uses `.dark` on `<html>`; the source's `prefers-color-scheme` rule is replaced by
  `.dark`-scoped variables.

## 4. Increments

| # | Increment | Checkpoint |
| --- | --- | --- |
| 1 | This plan and the source SVG | — |
| 2 | Static `InteractiveCharacter`: geometry, theme, responsive, fidelity test | 2 |
| 3 | Replace the orbit and the mobile card; remove orbit CSS and data | 2 (owner review) |
| 4 | Engine: springs, eye tracking, head + neck joint | 3 |
| 5 | Blink, breathing, lean | 3 |
| 6 | Eyebrow reaction, keyboard, reduced motion | 3 (owner review) |
| 7 | Final validation: desktop, mobile, both themes, reduced motion, lint, typecheck, tests, build | 4 |

## 5. Initial tuning (SVG units)

Pupils ±12 x / ±8 y, same offset on both eyes. Head ±2.5° and ±10 translation, pivot near the neck.
Lean ±0.7°. Breathing 0.4 % over ~4.5 s. Blink ~160 ms every 2.5–6 s. Eyebrows +14 up, hold ~450 ms.

## Progress & Notes

- 2026-12-12 — Checkpoint 1 approved (`5dcd440`: ExecPlan + `public/noir-character.svg`).
- 2026-12-12 — Checkpoint 2 completed & approved (`5d7779f`, `a781459` restoring `globals.css` line structure,
  `1bff5a0` replacing orbit & mobile card, `547ff7f` removing unused `portfolio-technology-icon.tsx`).
- 2026-12-12 / 2026-12-16 — Checkpoint 3 completed & approved (`3218bb7`, `e39a6ca`, `1c74dd6`, `d1d8b6f`
  keeping native focus outline fallback on button).
- 2026-12-16 — Checkpoint 4 completed (`a309775`: `tests/e2e/interactive-character.spec.ts` covering
  desktop/mobile aspect ratio, manual light/dark `.dark` parity, pointer/keyboard eyebrow reaction, desk
  no-op, reduced motion, and `<noscript>` no-JS fallback; merged Phase 2 review fixes from `feat/ink-cursor`).

## Validation

Final production validation on `feat/p2-character`, 2026-12-16:

- `eslint`, `test:focus-check`, `tsc --noEmit`: pass (0 errors).
- Vitest (`tests/unit`, `tests/service`, `tests/api`): 38 files, 155/155 passed (including 3 fidelity tests in
  `character-art.test.ts` and 15 spring/rig tests in `character-engine.test.ts`).
- Production build (`next build`) + Playwright (`playwright.verify.config.ts`): 9 specs, 60/60 passed
  (`accessibility`, `frontend-foundation`, `interactive-character`, `meeting-actions`, `meeting-request`,
  `phase2-interactions`, `public-leads`, `seo-foundation`, `theme`), plus focused post-fix re-check on
  `accessibility`, `interactive-character`, `meeting-request`, and `phase2-interactions`.
- Core Web Vitals on production build (local, desktop/mobile): Desktop `CLS 0`, `LCP 196ms`; Mobile `CLS 0`,
  `LCP 176ms` (`H1`), including lazy-loading `InteractiveCharacter` on scroll to `#about`.
- Independent `reviewer` verdict: `APPROVED` (no blockers on PR 2; Phase 2 review findings fixed in `bfb7894`
  and merged).
- **Not verified:** Firefox/Safari, real touch device, real screen reader, and `pnpm test:integration` /
  `meeting-backend-real.spec.ts` (no Java/Firestore emulator on machine).

## Final Outcome

### Implemented

`InteractiveCharacter` replaced both the desktop tech orbit and the mobile About card, rendering
`public/noir-character.svg` with its own spring engine (`character-engine.ts`) for eye tracking, head + neck
joint blending, blinking, breathing, body lean, eyebrow reaction on click/keyboard, `.dark` theme parity,
`prefers-reduced-motion` support, and `<noscript>` fallback.

### Deviations from Design

- **C5:** Owner-approved `size-exception` (2026-12-16) for PR 2 in addition to staying under the 2,000-line
  ceiling.
- **History note:** `5d7779f` was followed by `a781459` (restoring `globals.css` line structure) without
  rewriting Git history.

### Validation

All automated checks (`eslint`, `test:focus-check`, `tsc --noEmit`, 155 Vitest tests, `next build`, and 60
Playwright tests across 9 specs) passed on 2026-12-16, and the independent `reviewer` returned `APPROVED`.

### Follow-up

- `public/profile.jpg` remains on disk with no remaining page consumer after `InteractiveCharacter` replaced the
  mobile About card (recorded in `docs/exec-plans/tech-debt-tracker.md`).
