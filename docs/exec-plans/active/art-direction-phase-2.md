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
| D4 | **No scroll-locked or scroll-scrubbed animation.** Clarified by the owner on 2026-12-08: the rejection was of pinned sections and animations tied to the scroll position, not of entrances. Blocks below the fold play a timed entrance once, when they first come into view; content stays visible without JavaScript, in print and under reduced motion. |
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
| 8 | Entrances for every section (`Reveal`, `StaggeredText`), after the D4 clarification. Not validated yet: increment 7 ran before it. | `feat/p2-section-entrances` |

Branches are chained in that order, each one on top of the previous.

## 4. Validation approach

The owner reviews each increment visually on `localhost:3000`. The implementer runs `typecheck` and `lint` per
commit and leaves the suites for increment 7, as the owner asked: there is no point testing a design that may
still change.

## Progress & Notes

- 2026-12-08 — Increment 0: `src/components/ui/ink-trail/ink-trail.tsx`, original canvas implementation
  (commit `ae73322`). Not visually validated by the implementer.
- 2026-12-08 — Increments 1–3 on `feat/p2-hero-editorial`: `86e3ed7` (type scale, hero composition, two-tone
  headlines, `Emphasis`), `ccc626d` (motion tokens), `6461b10` (staggered hero entrance, CSS only).
- 2026-12-08 — Increment 4 on `feat/p2-sections-rhythm`: `b117c0e`. The scroll-triggered contact illustration
  reveal and the scroll-triggered opening of the first project were removed (D4); the first project is open
  from the start.
- 2026-12-08 — Increments 5–6 on `feat/p2-projects-lenis`: `387400c` (capture perspective), `a53d5e3` (Lenis).
  The stock `lenis.css` is not imported: its `iframe { pointer-events: none }` rule would break the PDF preview.
- 2026-12-08 — Increment 7 found one defect, fixed in `72d14fc`: anchors landed 288px below the top instead of
  96px, because Lenis already subtracts the target's `scroll-margin-top` and the page `scroll-padding-top` and
  the header offset was passed a third time.

## Validation

Increment 7, on the production build (`playwright.verify.config.ts`, `.next-verify`), 2026-12-08:

- `typecheck`, `lint`: pass.
- E2E (accessibility, frontend-foundation, meeting-actions, meeting-request, public-leads, seo-foundation,
  theme): 49 passed, after the anchor fix. No spec was changed.
- Vitest unit, service and API: pass (122 tests). The 16 Firestore integration tests fail without the emulator;
  `test:integration` was not run and the backend is untouched.
- Anchors at 1440×900: every section lands 96px below the top and the hash updates; same result under
  `prefers-reduced-motion`, where Lenis is not created and the hero animations resolve to `none`.
- Keyboard: PageDown, End and Home scroll natively and reach the page ends.
- Scroll lock: with the resume dialog open the page does not move on wheel; scrolling resumes after closing.
  The PDF iframe keeps `pointer-events: auto`.
- Layout: no horizontal overflow at 1440×900 or 390×844. Hero, projects and community checked by screenshot in
  light and dark.
- Performance (local, desktop, not throttled): LCP element is the hero `h1`, CLS 0. The portrait is served
  resized through `next/image` (`w=640`).

Not checked: mobile anchor navigation through the menu sheet beyond the existing E2E coverage, real touch
devices, throttled or field performance, and the ink trail under real pointer movement.

## Final Outcome

Pending.
