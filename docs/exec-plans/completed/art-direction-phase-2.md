# ExecPlan — Art direction and motion (Phase 2)

Status: **Completed** — 2026-12-16.
Follows `docs/exec-plans/completed/raw-visual-migration.md` (Phase 1, merged as PR #33).

## 1. Objective

Give the portfolio an editorial hierarchy and a coherent motion language on top of the RAW migration, without
changing its system, palette or content.

## 2. Decisions (owner, 2026-12-08)

| # | Decision |
| --- | --- |
| D1 | Headlines keep sentence case. The italic is the typographic signature. *(Updated `a90b9af`: italics were dropped from section/hero headlines in favor of RAW highlighter marks on the hero, community, and contact titles.)* |
| D2 | The hero typewriter is replaced by a staggered letter entrance. |
| D3 | Lenis is approved as the only new dependency. No GSAP or any other dependency without authorisation. |
| D4 | **No scroll-locked or scroll-scrubbed animation.** Clarified by the owner on 2026-12-08: the rejection was of pinned sections and animations tied to the scroll position, not of entrances. Blocks below the fold play a timed entrance once, when they first come into view; content stays visible without JavaScript, in print and under reduced motion. |
| D5 | No third background tone and no numbered columns. |
| D6 | Kept as is: Neue Montreal + IBM Plex Mono, MiscellaneousUI RAW (registry files unedited), the current palette with `#FACC15` as accent, the existing surface alternation, personal photographs as the lead element. |
| D7 | `prefers-reduced-motion` always wins. Lenis must not interfere with anchor navigation, the keyboard or native behaviour. |
| D8 | Local incremental commits; target 400 changed lines per PR, limit 600. No push or merge without authorisation. Changes limited to this repository. *(Updated 2026-12-16: owner-approved `size-exception` for shipping Phase 2 as a single coherent PR `feat/ink-cursor` → `main` after the chained branches grew beyond 600 lines.)* |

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
| 8 | `Reveal` / `StaggeredText` entrances, scroll-direction header + clean URLs, simplified call modal (removed call-reason select), highlighter titles without italics, hero typography tuning, Community hackathon photo carousel, and Projects torn-magazine showcase | `feat/p2-section-entrances` |
| 9 | Phosphor Bold `Icon` component + `lucide-shim.tsx` alias for RAW registry icons | `feat/p2-icons` |
| 10 | Torn `PaperScrap` collage for Toolbox, Education note, Contact links, and Booking band; hero-only grid background | `feat/p2-toolbox` & `feat/p2-paper-sections` |
| 11 | Canvas ink-drying physics (`ink-engine.ts`), hover & keyboard focus ink rings (`data-ink-focus`), ink layered beneath content (`html` paper background, transparent `body`) | `feat/ink-cursor` |
| 12 | Projects showcase `tablist`/`tabpanel` with `hidden` SSR panels + arrow-key navigation, `Reveal` instant focus reveal (`data-reveal="instant"`), ink ring cleanup on element unmount (`isConnected` + `MutationObserver`), dead `.contact-illustration-reveal` CSS removal, and updated + new E2E tests (`phase2-interactions.spec.ts`) | `feat/ink-cursor` (`105fef8`, `bfb7894`) |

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
- 2026-12-16 — Increment 8 (`feat/p2-section-entrances`, incl. `a90b9af`): `Reveal` and `StaggeredText`
  entrances, scroll-direction header with clean URLs, simplified call modal (removed call-reason select),
  highlighter titles without italics (updating D1), hero typography tuning, Community hackathon photo carousel,
  and Projects torn-magazine showcase.
- 2026-12-16 — Increment 9 (`feat/p2-icons`): Phosphor Bold `Icon` component and `lucide-shim.tsx` alias for
  RAW registry icons.
- 2026-12-16 — Increment 10 (`feat/p2-toolbox` & `feat/p2-paper-sections`): torn `PaperScrap` collage for
  Toolbox, Education note, Contact links, and Booking band; hero-only grid background.
- 2026-12-16 — Increment 11 (`feat/ink-cursor`): canvas ink-drying physics (`ink-engine.ts`), hover and
  keyboard focus ink rings (`data-ink-focus`), ink layered beneath content (`html` paper background, transparent
  `body`).
- 2026-12-16 — Increment 12 (`105fef8`, `bfb7894` on `feat/ink-cursor`): Projects showcase `tablist`/`tabpanel`
  with `hidden` SSR panels and arrow-key navigation, `Reveal` instant focus reveal (`data-reveal="instant"`),
  ink ring cleanup on element unmount (`isConnected` + `MutationObserver`), dead `.contact-illustration-reveal`
  CSS removal, and updated + new E2E tests (`phase2-interactions.spec.ts`).

## Validation

Final production validation on `feat/ink-cursor`, 2026-12-16:

- `eslint` and `test:focus-check`: pass (0 errors).
- `tsc --noEmit`: pass (0 errors).
- Vitest (`tests/unit`, `tests/service`, `tests/api`): 36 files, 137/137 passed on `feat/ink-cursor` (and 38 files, 155/155 with character tests).
- Production build (`next build`) + Playwright (`playwright.verify.config.ts`): 8 specs, 54/54 passed (`accessibility`, `frontend-foundation`, `meeting-actions`, `meeting-request`, `phase2-interactions`, `public-leads`, `seo-foundation`, `theme`).
- Independent `reviewer` verdict: `APPROVED` (1 important finding — stuck ink ring on element unmount — and 2 minor findings fixed in `bfb7894`).
- **Not run:** `pnpm test:integration` and `meeting-backend-real.spec.ts` (no Java/Firestore emulator on machine).

## Final Outcome

### Implemented

Phase 2 editorial art direction, motion language, and tactile paper/ink interactions were completed across
`feat/art-direction-phase-2` through `feat/ink-cursor`, establishing:

- Editorial typography, hero staggered entrance, `Reveal` / `StaggeredText` section entrances, and RAW
  highlighter marks on hero, community, and contact titles.
- Lenis smooth scrolling with anchor-offset alignment, scroll-direction header with clean URLs, and
  `prefers-reduced-motion` support.
- Torn-magazine Projects showcase (`tablist`/`tabpanel` with `hidden` SSR panels and arrow-key navigation),
  Community hackathon photo carousel, and torn `PaperScrap` collages for Toolbox, Education, Contact, and
  Booking sections.
- Phosphor Bold `Icon` system with `lucide-shim.tsx` for RAW registry icons, plus canvas ink-drying physics
  (`ink-engine.ts`) and hover/focus ink rings (`data-ink-focus`) layered beneath page content.

### Deviations from Design

- **D1:** Italics were dropped from section and hero headlines in favor of RAW highlighter marks on the hero,
  community, and contact titles (`a90b9af`).
- **D8:** Phase 2 is shipped as a single coherent PR (`feat/ink-cursor` → `main`) under an owner-approved
  `size-exception` (2026-12-16) after the chained branches grew beyond 600 lines.

### Follow-up

- Unconsumed Phase 2 assets and i18n/UI fields (`assets.icons`, `assets.iconFallback`, `meeting.fields.reason`,
  `meeting.reasons.*`, and `reason` UI schema/default) are recorded in `docs/exec-plans/tech-debt-tracker.md`.
