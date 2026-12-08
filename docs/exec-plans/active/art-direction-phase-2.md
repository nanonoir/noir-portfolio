# ExecPlan — Art direction and motion (Phase 2)

Status: **Active** — started 2026-12-08.
Follows `docs/exec-plans/completed/raw-visual-migration.md` (Phase 1, merged as PR #33).

## 1. Objective

Give the portfolio an editorial hierarchy and a coherent motion language on top of the RAW migration, without
changing its system, palette or content.

## 2. Decisions (owner, 2026-12-08)

| # | Decision |
| --- | --- |
| D1 | Headlines keep sentence case. The italic is the typographic signature. |
| D2 | The hero typewriter is replaced by a staggered letter entrance. |
| D3 | Lenis is approved as the only new dependency. No GSAP or any other dependency without authorisation. |
| D4 | **No scroll reveal.** Content never depends on the user's scroll position to appear. |
| D5 | No third background tone and no numbered columns. |
| D6 | Kept as is: Neue Montreal + IBM Plex Mono, MiscellaneousUI RAW (registry files unedited), the current palette with `#FACC15` as accent, the existing surface alternation, personal photographs as the lead element. |
| D7 | `prefers-reduced-motion` always wins. Lenis must not interfere with anchor navigation, the keyboard or native behaviour. |
| D8 | Local incremental commits; target 400 changed lines per PR, limit 600. No push or merge without authorisation. Changes limited to this repository. |

## 3. Increments

| # | Increment | Branch |
| --- | --- | --- |
| 0 | Cursor ink trail (done before this plan) | `feat/art-direction-phase-2` |
| 1 | Type scale, hero composition, two-tone headlines, emphasis in paragraphs | `feat/p2-hero-editorial` |
| 2 | Shared durations, curves and transitions | `feat/p2-hero-editorial` |
| 3 | Sequenced hero entrance with staggered letters | `feat/p2-hero-editorial` |
| 4 | Hierarchy and editorial rhythm of the other sections, no entrance animations | `feat/p2-sections-rhythm` |
| 5 | Selective perspective on project captures, RAW shadows adapted | `feat/p2-projects-lenis` |
| 6 | Lenis integration | `feat/p2-projects-lenis` |
| 7 | Full validation: desktop, mobile, both themes, accessibility, performance, e2e | on the last branch |

Branches are chained in that order, each one on top of the previous.

## 4. Validation approach

The owner reviews each increment visually on `localhost:3000`. The implementer runs `typecheck` and `lint` per
commit and leaves the suites for increment 7, as the owner asked: there is no point testing a design that may
still change.

## Progress & Notes

- 2026-12-08 — Increment 0: `src/components/ui/ink-trail/ink-trail.tsx`, original canvas implementation
  (commit `ae73322`). Not visually validated by the implementer.

## Validation

Pending (increment 7).

## Final Outcome

Pending.
