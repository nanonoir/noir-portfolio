# ExecPlan — Interactive portfolio character

Status: **Active** — started 2026-12-12. Branch `feat/p2-character`, chained on `feat/ink-cursor`.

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
| C5 | PRs of at most 2,000 changed lines. Local commits only; no push, PR or merge without authorisation. |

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

- 2026-12-12 — Checkpoint 1 approved by the owner.

## Validation

Pending.

## Final Outcome

Pending.
