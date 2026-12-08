# ExecPlan — Migration to MiscellaneousUI RAW (Phase 1: technical migration)

Status: **APPROVED — Phase 1 implementation authorised 2026-12-07. Merge to `main` requires final owner approval.**
Created: 2026-12-07 · Revised: 2026-12-07 (final owner decisions).
Audit baseline: portfolio `main` @ `7525026`, MiscellaneousUI `chore/skeleton-native-install` @ `1b3c788`.

This repository had no ExecPlan convention (no tracked `docs/`, `AGENTS.md` is git-ignored). This plan adopts the
MiscellaneousUI convention (`docs/exec-plans/active/` → `docs/exec-plans/completed/`).

---

## 1. Objective and scope

Replace the portfolio's hand-written visual layer with the RAW collection of MiscellaneousUI, keeping every existing
feature working, and leave a consistent, maintainable base for a later art-direction pass.

**In scope (Phase 1)**

- Upgrade Next.js, React and React DOM to the latest stable releases (independent commit, before RAW).
- Install RAW through its canonical channel, pinned to a versioned release, as the main component system.
- Replace current UI primitives and section markup with RAW components and shared layout primitives.
- Design tokens: approved light and dark palettes, accent `#FACC15`, Neue Montreal (primary), IBM Plex Mono (secondary); shape `irregular`, interaction `expressive`.
- Global light/dark theming owned by the portfolio (system preference, persisted explicit choice, no flash), including portals, bespoke widgets and both document shells.
- Remove the services section; add the structural "Miembro activo de la comunidad tecnológica" section.
- Delete styles, components and dependencies that become obsolete.
- Regression validation, including focused accessibility and theming checks.

**Out of scope (Phase 2 — art direction and motion)**

Final editorial composition, layout/hierarchy refinement, photo composition, new custom animations, section and
theme transitions, responsive art refinement, and the **static fine-grain backdrop** of the projects section.

**Hard constraints**

- No business-logic changes (section 7, "Protected paths").
- No edits to the MiscellaneousUI repository or its showcase; no new distribution mechanism.
- No proprietary font files in Git (the portfolio repository is **public**).
- No extra visual libraries, no speculative abstractions, no custom animations (RAW's native interaction is used at full intensity).
- Registry-managed files are never edited; no official dark support is added to MiscellaneousUI.

---

## 2. Current state and evidence

### 2.1 Portfolio

| Area | Finding | Evidence |
| --- | --- | --- |
| Stack | Next 16.2.9, React 19.2.4, Tailwind v4, pnpm, zod 4, react-hook-form | `package.json:26-51` |
| shadcn | Not configured: no `components.json`, no `cn`/CVA/Base UI | repo root; `package.json` |
| Documents | No root `app/layout.tsx`: two `<html>` shells. `PortfolioDocument` (theme + language providers, JSON-LD) for `(es)` and `[locale]`; `meetings/layout.tsx` (theme provider only, `lang="en"`) for booking action pages | `src/components/portfolio-document.tsx:14-24`; `src/app/meetings/layout.tsx:5-11` |
| Page | Server-composed page of client sections: Nav → Hero → Projects → About → Services → Stack → Contact → Footer | `src/components/portfolio-page.tsx:12-20` |
| Tokens | Hand-rolled `:root` / `.dark` OKLCH tokens mapped through `@theme inline` | `src/app/globals.css:5-80` |
| Dark mode | Global, user-toggled: `.dark` on `<html>`, `localStorage["nn-theme"]`, clip-path overlay | `src/components/providers/theme-provider.tsx:24-32,119-136`; `globals.css:3` |
| Fonts | Geist, Geist Mono, Newsreader via `next/font/google` | `src/app/fonts.ts:1-20`; `globals.css:76-78` |
| Primitives | 17 files in `src/components/ui/` (~1,450 LOC), class maps + global CSS (`.button-*`, `.drawer-*`, `.service-card`) | `src/components/ui/*`; `globals.css` |
| Bespoke widgets | Modal stack (portal, scroll lock, focus trap), mobile drawer, availability calendar (`role="grid"` + arrow keys), slot toggles, project carousel, warp-grid canvas, tech orbit | `ui/modal.tsx`; `portfolio-navigation.tsx`; `features/meeting/components/availability-calendar.tsx`; `projects-section.tsx`; `ui/interactive-warp-grid/*` |
| Icons | `@nanonoir/freehand-icons` + `public/handwritten-icons/*` via `HandwrittenIcon`; `react-icons` only for technology logos | `ui/handwritten-icon.tsx`; `features/portfolio/sections/portfolio-technology-icon.tsx` |
| Services | Section + nav item + hero CTA + i18n + data; **only** entry point to the service-request modal | `services-section.tsx`; `portfolio-navigation.tsx:14,98-114,290-306,478-494`; `hero.tsx:279-286`; `lib/i18n.ts:16,41,75,389,707`; `data/content.ts:401` |
| Flows | Contact lead → `POST /api/leads`; meeting booking → `GET /api/availability` + `POST /api/meeting`; booking action pages → `POST /api/meetings/[id]/*` | `use-contact-form.ts:42-48`; `meeting-modal-hooks.ts:195-216`; `booking-actions/action-form.tsx:75-78` |
| i18n | `es` at `/` (`(es)` group) and `en` at `/en` (`[locale]`); copy in `src/lib/i18n.ts` and `src/data/content.ts`; language switch preserves the URL hash | `src/app/(es)`, `src/app/[locale]`; `language-provider.tsx` |
| Tests | Vitest in `node` env (no component tests). Playwright is the only UI gate: 6 specs, Chromium only; `test:ci` does not run e2e; no CI workflows | `package.json:10-21`; `playwright.config.ts`; no `.github/` |

### 2.2 Deployment (verified 2026-12-07)

| Item | Finding | Evidence |
| --- | --- | --- |
| Integration | Vercel Git integration is active: `vercel[bot]` creates a **Production** deployment for commits on `main` and **Preview** deployments for branch/PR commits | GitHub Deployments API for `nanonoir/noir-portfolio` (latest Production ref `7525026`, 2026-08-25) |
| Repo config | No `vercel.json`, no `.vercel/` link locally, no GitHub Actions | repo root |
| Visibility | Repository is **public** | `gh repo view` → `visibility: PUBLIC` |
| Project | Team `nanonoir` (Hobby plan), project `nahuelnoir` → `www.noirnahuel.com`; linked to `nanonoir/noir-portfolio`, production branch `main` | `vercel project inspect nahuelnoir --scope nanonoir`; team API `billing.plan: hobby` |
| Build | Framework preset Next.js, default build and install commands, root directory `.`, **Node.js 24.x** | same |
| Environment variables | 13 application variables, each defined for Production and for Preview; none for Development; no Blob store existed | project env API (names and targets only) |

The font strategy (section 6.1) relies on a private Blob store connected to Production and Preview.

### 2.3 MiscellaneousUI RAW

| Area | Finding | Evidence |
| --- | --- | --- |
| Distribution | Native shadcn CLI **4.21.1** against the private GitHub repo; source is copied into the consumer | `README.md:289-297`; `ARCHITECTURE.md:26` |
| Scope | Applied with `data-style="raw"` (+ `data-shape`, `data-interaction`) on a wrapper | `registry/raw/styles/tokens.css:2,112,122` |
| Tokens | `--mui-raw-paper`, `--mui-raw-ink`, `--mui-raw-accent`, `--mui-raw-font-body`, `--mui-raw-font-display`; shadcn aliases derive from them | `tokens.css:3-42` |
| Colour scheme | **Light only.** `color-scheme: light`; no dark token block | `tokens.css:108`; `docs/design-docs/raw-visual-style.md:71,83` |
| Overrides | Supported: unlayered consumer selectors such as `:root [data-style="raw"]`, scope-local variables, `className`, props | `raw-visual-style.md:193-195` |
| Portals | `portalScope { style, shape, interaction?, colorScheme?, styleVariables? }`; nothing is inherited automatically in `body` | `registry/raw/styles/portal-scope.tsx:5-16` |
| Components | 25 UI categories incl. button, link-button, card, badge, input, textarea, select, dialog, sheet, accordion, heading, sonner, navbar, backdrop | `registry/raw/catalog.ts:5-6,21,26-43` |
| Not offered | Calendar/date picker, form field + label + error wrapper, carousel, video/lightbox, footer block, stepper | `registry/raw/catalog.ts`; `registry/default/ui/*` |
| Headings | `Heading` supports only `h1`/`h2` and a `string` child | `registry/raw/ui/heading.tsx:5-7` |
| Internal icons | `lucide-react` hard-coded in accordion, checkbox, command, dialog, dropdown-menu, select, sheet, sonner, navbar, back-to-top | `registry/raw/catalog.ts:37-38`; `ui/dialog.tsx:4`; `ui/navbar.tsx:8` |
| Fonts shipped | `raw-base` adds `@fontsource/archivo` and `@fontsource/barlow-condensed` + CSS imports | `registry/raw/catalog.ts:26` |
| Release tags | Only `phase7-test-v0` on the remote (checked 2026-12-07). The owner is preparing `v0.1.0` in a separate session | `git ls-remote --tags` |
| Certified consumers | Next 16 App Router `src/` cell certified on 16.3.8 / React 19.2.8 | `docs/product-specs/installation.md:146-148` |

### 2.4 Neue Montreal — re-inspection (2026-12-07, after the owner replaced the download)

Location: `public/fonts/neue-montreal/otf/` (untracked, not ignored, inside the publicly served folder).

| Item | Finding |
| --- | --- |
| Files | 12 `.otf` files (OpenType/CFF, `OTTO`) plus a stray `.DS_Store`. No `.woff2`/`.woff`/`.ttf` |
| Version | `Version 2.700` in every name table. The foundry page lists **3.00** (April 2026) as current, so this package is not the 3.0 release |
| Weights | Hairline 100, Light 300, Text Book 350, Regular 400, Semibold 600, Extrabold 800, each with italic. **No Medium 500, no Bold 700** |
| Embedding bits | `fsType = 0` (no technical restriction; the licence governs) |
| Licence file | **None in the folder.** The previous EULA PDF is gone and nothing replaces it. Name-table licence field only says "Contact Pangram Pangram Foundry … for details" |

Licence terms, taken from the foundry's current public documents (not from a file in this repository):

- FAQ, "Free Fonts and personal use" (EULA last update September 2025): fonts are free to try "for personal use as long
  as it is not used in a commercial project"; "You can use them in your portfolio (PDF, print or web!)". Personal use
  explicitly lists "Personal portfolios". Source: `https://pangrampangram.com/pages/faq`.
- EULA §3.7, still in force: no distributing copies, and no "uploading … the Fonts on the internet or making it
  available publicly in any other way, which include uploading the Font to a public internet file transfer or storing
  channel". Source: `https://pangrampangram.com/pages/eula`.
- EULA §2.2: rights are limited to the weights in the downloaded package.

Conclusions:

1. Embedding the free-to-try weights on a **personal, non-commercial portfolio website is permitted**. Removing the
   services section supports that reading. Whether a portfolio with a hiring/contact flow stays "non-commercial" is the
   owner's call; a written confirmation from the foundry removes the doubt (section 12, R1).
2. Committing the files to the public repository, or leaving the raw `.otf` files in `public/`, is **not** permitted.
3. Only the six weights above are licensed; Medium is not available without purchasing it.
4. Web format conversion (OTF → WOFF2) is not covered by the visible terms; the plan uses the OTF files as delivered.

---

## 3. Architectural decisions

| # | Decision | Rationale / trade-off |
| --- | --- | --- |
| A1 | Consume RAW with the official `shadcn@4.21.1 add nanonoir/miscellaneous-ui/<item>#<release-tag>` flow (planned tag `v0.1.0`; use the release actually certified). Source is vendored under `src/components/ui/raw/`, `src/components/layout/`, `src/lib/miscellaneous-ui/`. | Canonical mechanism; builds on Vercel need no private access, showcase or local paths. Updates are manual re-adds. |
| A2 | Create `components.json` by hand (aliases `@/components`, `@/components/ui`, `@/lib`; `tailwind.css: src/app/globals.css`). Do **not** run `shadcn init`. | The install guide warns against re-initialising over existing customisations. |
| A3 | Vendored RAW files are **registry-managed: never edited**. All customisation lives in consumer-owned files (`src/app/theme.css`, portfolio composites, `className`/props). If something cannot be solved that way, stop, document it and present alternatives to the owner. | Keeps `shadcn add --diff` clean. |
| A4 | One RAW scope on `<body>` of **both** document shells (`PortfolioDocument`, `meetings/layout.tsx`): `data-style="raw" data-shape="irregular" data-interaction="expressive"`. | `body` portals (dialogs, sheets, selects, toasts) inherit style, shape, interaction and theme without `portalScope`. `expressive` is the most intense preset RAW defines (`registry/shared/interactions/effects.ts:3`). |
| A5 | **Global light and dark themes.** The theme is the `dark` class on `<html>` (existing mechanism). `theme.css` defines the approved palette for `:root [data-style="raw"]` (light) and `:root.dark [data-style="raw"]` (dark), including `color-scheme`. Components use semantic tokens only; no per-component theme conditions. | RAW is certified light-only; dark support is owned by the portfolio through documented override points (`raw-visual-style.md:193-195`). Validated in Foundation before extending the migration. |
| A6 | `ThemeProvider` and the theme selector are **kept** and adapted: new visitors follow `prefers-color-scheme`; the selector toggles light/dark; an explicit choice is persisted in `localStorage["nn-theme"]`; while no explicit choice exists, system changes are followed live. A blocking inline script in `<head>` sets the class before first paint; `<html suppressHydrationWarning>`. Phase 1 switches instantly: the clip-path transition overlay is removed and a new transition is left to Phase 2. | No flash of the wrong theme and no hydration mismatch. |
| A7 | Keep `Modal` as a **thin adapter over RAW Dialog** with its current props; focus, keyboard and overlay management are delegated to Base UI. Same approach for `FormField` and `SectionHeading`. | Feature components keep their contracts, so logic files are untouched. |
| A8 | Keep bespoke widgets RAW does not offer (availability calendar, slot grid, project carousel, hero warp-grid canvas, tech orbit, hero photo); restyle with semantic tokens and RAW `Button` controls so they follow the active theme. | No RAW equivalent; rewriting risks accessibility and logic regressions. |
| A9 | `HandwrittenIcon` and `react-icons` remain the only icon sources in portfolio code. Where RAW accepts children/`render`/`icons`, pass portfolio icons. Lucide icons are accepted only where RAW exposes no slot. | Honours "keep current iconography" without editing registry files. |
| A10 | Fonts through `next/font` only: `localFont` for Neue Montreal (original OTF files, no conversion), `IBM_Plex_Mono` from `next/font/google`. Geist and Newsreader are removed. | Self-hosted, hashed; no change to RAW files. |
| A11 | Phase 1 uses RAW's native interaction at full intensity. No custom animations, section transitions or theme-transition animation are added. Motion that lives in replaced primitives disappears with them; motion inside retained bespoke widgets stays. Reduced motion always wins. | Phase 2 owns new motion. |
| A12 | Framework upgrade (Next, React, React DOM + aligned packages) is an independent **commit** on the migration branch, before RAW is installed, validated on its own. | Isolates upgrade regressions in history without a separate PR. |
| A13 | One branch `feat/raw-visual-migration`, sequential increments with independent commits, three owner checkpoints, one final PR. No merge to `main` without final approval. | Simple flow for a single implementer. |
| A14 | The projects section follows the active theme. It keeps a distinct hierarchy through a dedicated pair of surface tokens (`--surface-contrast*`) defined per theme, not through a fixed dark scope. | Approved; final art direction and grain backdrop are Phase 2. |

---

## 4. Component migration matrix

Classification: **D** direct reuse · **C** configuration · **K** composition · **A** justified adaptation ·
**N** no equivalent · **X** removal. Complexity/risk: L / M / H.

### 4.1 Primitives (`src/components/ui/`)

| Current | RAW equivalent | Files involved | Adaptation | Class | Cx | Risk | Strategy |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `Button` (8 variants, ~26 sites) | `raw-button` | `ui/button.tsx`, all feature files | Map `primary→default`, `danger→destructive`, `outlined→outline`, `ghost/nav/language→ghost`, `inverse→secondary`, `icon→size="icon"`; `label`/`icon` props become children | C | M | e2e selectors on `.button-*`, `data-action-*` | Replace call sites feature by feature; delete `.button-*` CSS last |
| `ActionLink` (9 sites) | `raw-button` with `render={<a/>}` + `nativeButton={false}`; `raw-link-button` for text links | `ui/button.tsx`, hero, nav, meeting | Anchor semantics kept through `render` | C | L | Space-key behaviour on anchors (handled by `LinkButton`) | Same pass as Button |
| `IconButton` (0 sites) | — | `ui/icon-button.tsx` | — | X | L | none | Delete |
| `Modal` (5 trees) | `raw-dialog` | `ui/modal.tsx` + 5 consumers | Keep props (`isOpen`, `onClose`, `title`, `size`, `footer`, `headerActions`, `hideTitle`, `initialFocus`, `restoreFocus`, `closeLabel`); map to Base UI `open/onOpenChange/initialFocus/finalFocus` | A | H | Nested dialogs (meeting → date-time), focus return, scroll lock, Escape order | Rewrite internals only; e2e + manual keyboard script |
| `PdfModal` (3 sites) | `raw-dialog` + `raw-button` links | `ui/pdf-modal.tsx` | Header links become RAW buttons rendered as anchors | K | L | iframe sizing | Follows `Modal` |
| `ServiceInfoModal` | — | `ui/informational-modal.tsx` | — | X | L | none | Delete with services |
| `Accordion` (only in ServiceInfoModal) | — | `ui/accordion.tsx` | — | X | L | none | Delete with services |
| `Input`, `Textarea` | `raw-input`, `raw-textarea` | `ui/form-field.tsx`, contact, meeting, service fields | Keep `aria-invalid` wiring and the 16px mobile rule | D | L | iOS zoom rule | Swap exports |
| `Select` (1 site) | `raw-select` | `ui/form-field.tsx`, `meeting-modal-form.tsx:76-82` | Native `<select>` + `register` → controlled Select through RHF `Controller` | A | M | e2e uses a labelled native select; form value wiring | Controlled RAW Select; update the e2e interaction |
| `Label`, `FormError` | none | `ui/form-controls.tsx` | Restyle with RAW tokens, keep `role="alert"` | N | L | none | Keep as `FormField` composite |
| `Radio` (service forms only) | `raw-radio-group` | `ui/form-controls.tsx` | — | X | L | none | Removed with the service forms |
| `Chip` (~15 sites) | `raw-badge` | `ui/chip.tsx`, about, projects, stack | `mono` → `font-mono` class | C | L | none | Swap |
| `CardSurface` (6+ sites) | `raw-card` | `ui/card-surface.tsx`, about, stack | — | D | L | none | Swap |
| `SectionShell` (5 sites) | `shared-section` + `shared-container` | `ui/section-shell.tsx`, sections | Keep `id` and `scroll-mt-[var(--scroll-header-offset)]` | C | L | anchor offsets | Swap |
| `SectionHeading` (4 sites) | `raw-heading` (`h2`) | `ui/section-heading.tsx` | Label and description stay local markup | K | L | heading order | Keep composite |
| `Toast` (1 site) | `raw-sonner` | `ui/toast.tsx`, `contact-section.tsx`, document | State-driven toast → `toast()` call; keep an accessible status | A | M | e2e asserts `role="status"` text | Verify role exposed by Sonner; else keep a visually hidden live region |
| `HandwrittenIcon` | kept by decision | `ui/handwritten-icon.tsx` | SVG components use `currentColor`; image fallbacks keep theme inversion | — | L | icon contrast in dark theme | Keep |
| `InteractiveWarpGrid` | none | `ui/interactive-warp-grid/*` | Read colours from RAW tokens | N | L | redraw on theme change | Keep until Phase 2 |

### 4.2 Patterns and sections

| Current | RAW equivalent | Files involved | Adaptation | Class | Cx | Risk | Strategy |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sticky header | `raw-navbar` (`position="sticky"`) | `portfolio-navigation.tsx` | Section spy and `scrollToHash` stay; `NavbarLink active` | K | M | spy/intent events | Rewrite markup, keep hooks |
| Mobile drawer (hand-rolled) | `raw-navbar` mobile content (`raw-sheet`) | `portfolio-navigation.tsx:350-500` | Focus trap/scroll lock move to Base UI | K | M | e2e `[data-drawer-item]`, stagger CSS removed | Rewrite; update spec |
| Language toggle | `raw-button` | navigation, `language-provider.tsx` | Keeps `#projects` hash on switch | C | L | SEO spec | Swap |
| Theme toggle | `raw-button` (icon) | `theme-provider.tsx`, navigation, `meetings/layout.tsx` | Provider adapted (system preference, persistence, no flash); instant switch | C | M | flash/hydration | Keep and adapt (A6) |
| Theme transition overlay | — | `theme-provider.tsx`, `globals.css` | — | X | L | none | Removed; new transition is Phase 2 |
| Hero | `raw-heading` (`h1`), `raw-button` | `hero.tsx` | Typewriter needs non-string children → plain `h1` with the RAW heading class | K | M | SEO spec asserts hero `aria-label`s | Keep structure, restyle |
| Hero photo | none | `hero.tsx:314-327`, `globals.css:605-611` | Keep monochrome treatment; per-theme opacity through tokens | N | L | none | Keep `<img>` + mask |
| Projects list | `raw-accordion` | `projects-section.tsx` | Controlled value, auto-open on view, nav intent, `data-project-id`; triggers must keep `h3` | A | H | SEO `<h3>` count, auto-open logic | Keep state; contrast surface per theme (A14) |
| Project media carousel | none (`raw-button` controls) | `projects-section.tsx:40-230` | — | N | L | none | Keep, restyle |
| About | `raw-card`, `raw-badge` | `about-section.tsx` | Orbit stays bespoke | K | L | none | Restyle |
| Tech orbit | none | `about-section.tsx`, `globals.css:498-532` | — | N | L | none | Keep |
| Stack | `raw-card`, `raw-badge`, `shared-grid` | `stack-section.tsx` | — | K | L | none | Restyle |
| Contact form + link cards | `raw-input`, `raw-textarea`, `raw-button`, `raw-card` | `contact-section.tsx` | `#contact form` and labels unchanged | K | M | leads e2e | Restyle only |
| Footer | shared layout only | `footer-section.tsx` | — | K | L | none | Restyle |
| Availability calendar | none (`raw-button` for nav) | `availability-calendar.tsx` | Keep `role="grid"`, arrow keys, `aria-pressed` | N | M | keyboard a11y | Restyle classes only |
| Time slots | `raw-button` toggles | `meeting-slots.tsx` | Keep `aria-pressed`, `fieldset/legend` | K | L | e2e slot buttons | Restyle |
| Meeting success / error | `raw-card`, `raw-button` | `meeting-success.tsx`, `meeting-error.tsx` | — | K | L | e2e headings | Restyle |
| Booking action pages | `raw-card`, `raw-button`, `raw-textarea` | `booking-actions/*` | `h1` and labels unchanged | K | L | `meeting-actions` e2e | Restyle |
| Services section | — | `services-section.tsx`, nav, hero, i18n, content | — | X | M | backend leftovers | Remove UI; backend intact; tech debt recorded |
| Service request modal + 5 forms | — | `features/service-request/components/service-request-modal.tsx`, `service-form-{landing,ecommerce,custom,automation,audit}.tsx` | — | X | M | shared files still used by meeting | Remove exclusive UI only |
| Community section (new) | `raw-heading`, `raw-card`, `shared-grid`, `next/image` | new `community-section.tsx`, i18n, content | `id="community"`; structure, i18n and base composition; real photos only | K | L | missing photos | Replace services in place |

### 4.3 Reuse coverage

Method: every visual unit that remains after the approved removals is one row; *covered* = its surface is built from
RAW/shared items (D, C, K, A); *partial* = RAW supplies only its controls; *none* = fully bespoke. Removed units and
the icon system are excluded.

| Measure | Covered | Partial | None | Coverage |
| --- | --- | --- | --- | --- |
| Reusable primitives (13 retained) | 12 | 0 | 1 | **92%** |
| All visual units (32 retained, theme toggle included) | 26 | 2 | 4 | **81%** (88% counting partials) |

Without RAW counterpart: availability calendar, project carousel, warp-grid canvas, tech orbit, form label/error
wrapper, hero photo.

---

## 5. RAW integration strategy

### 5.1 Preparation

1. The owner publishes the first versioned release of MiscellaneousUI (planned `v0.1.0`, separate session). Every
   `add` uses the release actually certified, so the item and its transitive dependencies resolve to the same ref
   (`installation.md:121`). Until it exists, only tasks that do not install RAW proceed; no alternative mechanism.
2. `gh auth status` confirms read access to `nanonoir/miscellaneous-ui` on the machine that runs the install.
3. Add `components.json` by hand (A2).

### 5.2 Items to install (only what the matrix uses)

```text
raw-button raw-link-button raw-card raw-badge raw-input raw-textarea raw-select
raw-dialog raw-accordion raw-heading raw-sonner raw-navbar
shared-container shared-section shared-stack shared-grid shared-cluster
```

Prerequisites arrive automatically (`raw-base`, `raw-shape`, `raw-portal-scope`, `raw-overlay-decoration`,
`raw-sheet`, `shared-shape`, `shared-interactions`, `shared-viewport-behavior`, `default-scope`). Not installed in
Phase 1: `raw-catalog`, `shared-motion`, `raw-backdrop`, silhouette, highlight, tabs, tooltip, command, drawer, skeleton.

```text
pnpm dlx shadcn@4.21.1 add nanonoir/miscellaneous-ui/<item>#<tag> --dry-run
pnpm dlx shadcn@4.21.1 add nanonoir/miscellaneous-ui/<item>#<tag>
```

One item per command; no `--overwrite`, `--yes` or `--all`. After each add: confirm the expected files exist and run
`pnpm typecheck` (the CLI can exit 0 on an incomplete install, `installation.md:92`).

### 5.3 Ownership and updates

| Path | Owner | Rule |
| --- | --- | --- |
| `src/components/ui/raw/**`, `src/components/layout/**`, `src/lib/miscellaneous-ui/**` | registry | Created by the CLI; never edited |
| Registry CSS blocks injected in `src/app/globals.css` | registry | Never edited; may be refreshed by later adds |
| `src/app/theme.css` (imported after the registry CSS) | portfolio | All token, font, palette and theme overrides, unlayered |
| `src/components/ui/{modal,pdf-modal,form-field,section-heading}.tsx`, feature files | portfolio | Compose RAW; free to edit |

Update procedure: `add <item>#<new-tag> --diff` → review → add → `pnpm typecheck && pnpm build` → e2e gate. The
installed release, the item list and this procedure are recorded in `README.md` ("Design system"). Accepted side
effect: repeated adds append duplicate `@property --mui-interaction-*` blocks, which may be deleted
(`installation.md:89`).

### 5.4 Compatibility notes

- After the upgrade (A12) the portfolio runs **newer** Next/React than the versions RAW was certified on
  (16.3.8 / 19.2.8). Compatibility is verified at Checkpoint 1 (build, render, e2e).
- React Compiler is not required by RAW source.
- `raw-base` ships Archivo and Barlow Condensed (`@fontsource/*`). They stay installed but unused once the RAW font
  parameters are overridden; removing them would mean editing registry-managed CSS.
- Portfolio token names collide with shadcn aliases (`--background`, `--card`, `--primary`, `--border`). Inside the RAW
  scope the `theme.css` overrides win. Portfolio-only tokens (`--surface`, `--body-foreground`, `--success*`,
  `--warning*`, `--danger*`, `--scroll-header-offset`) move to `theme.css`.

---

## 6. Typography and theming

### 6.1 Neue Montreal

- **Files:** the original OTF files, no format conversion. Loaded subset: Regular 400, Italic 400, Semibold 600.
- **Medium (500) is not in the package.** Resolution: the portfolio never requests weight 500 from Neue Montreal.
  `font-medium` usages are mapped during the primitives milestone — interactive labels and emphasis (buttons, form
  labels, calendar days, slot buttons, nav items) → **600**; running text → **400**. RAW's own 600-weight rules
  already match an available weight.
- **Location:** `src/assets/fonts/neue-montreal/` — git-ignored, outside `public/`. The local `public/fonts/` folder is
  moved there (it is untracked; nothing changes in Git).
- **Loading:** `src/app/fonts.ts` → `localFont({ src: [{ path, weight, style }, …], variable: "--font-neue-montreal",
  display: "swap" })`. `next/font` emits hashed copies under `/_next/static/media`, which is the web embedding the
  personal-portfolio terms allow.
- **Provisioning (private Vercel Blob, verified 2026-12-07):**
  - Team `nanonoir` is on the **Hobby** plan: Blob is free within 1 GB storage, 10,000 simple and 2,000 advanced
    operations per month, and Hobby is never billed for overage. Three files (~0.6 MB) and one download per build are
    far below those limits. No paid service is contracted.
  - A **private** store is connected to the project for Production and Preview (and Development), which injects
    `BLOB_READ_WRITE_TOKEN` as a server-side environment variable. It is never referenced from client code and has no
    `NEXT_PUBLIC_` prefix.
  - `scripts/fetch-fonts.mjs` runs first in the `build` and `dev` scripts (`pnpm fonts:fetch && next …`, explicit
    rather than relying on pre-script hooks): for each entry in the committed `fonts.lock.json`
    (file name + SHA-256) it uses the local file when its checksum matches; otherwise it downloads the file from the
    private store with `@vercel/blob` `get(…, { access: "private" })`, verifies the checksum and writes it. A missing
    token, a missing blob or a checksum mismatch stops the build with an explicit message. No fallback font.
  - `@vercel/blob` is the only new package required (dev dependency, build script only).
  - Storing the files in a private, access-controlled store is consistent with the foundry terms, which forbid
    *public* upload or distribution (EULA §3.7).
- **Licence evidence:** `docs/references/neue-montreal-license-evidence.md` records the terms relied on, their URLs
  and the retrieval date. No font binaries or licence PDFs are committed.
- **Transfer size:** check the compressed size of the three OTF files on the first preview deployment.

### 6.2 IBM Plex Mono

`IBM_Plex_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-ibm-plex-mono" })` from
`next/font/google`. Replaces Geist Mono. Geist, Newsreader and the `.editorial` utility are removed.

### 6.3 Theme tokens (`src/app/theme.css`, unlayered)

Approved palette (identity tokens, not to be altered):

| Token | Light | Dark |
| --- | --- | --- |
| Background / paper (`--mui-raw-paper`, `--background`) | `#F5F4EF` | `#202020` |
| Foreground / ink (`--mui-raw-ink`, `--foreground`) | `#111111` | `#F5F4EF` |
| Card (`--card`) | `#FFFFFF` | `#292929` |
| Muted (`--muted`) | `#E8E7E2` | `#303030` |
| Muted foreground (`--muted-foreground`) | `#626262` | `#B0B0B0` |
| Border (`--border`) | `#D4D3CE` | `#484848` |
| Accent (`--mui-raw-accent`, `--primary`, `--accent`) | `#FACC15` | `#FACC15` |
| Accent foreground (`--primary-foreground`, `--accent-foreground`) | `#111111` | `#111111` |

Secondary tokens completed by the portfolio (starting values; may be adjusted in Foundation for AA, without touching
the identity tokens above):

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--popover` / `--popover-foreground` | `#FFFFFF` / ink | `#292929` / ink | Dialogs, selects, sheets, toasts |
| `--secondary` / `--secondary-foreground` | `#E8E7E2` / ink | `#303030` / ink | Secondary buttons, hover fills |
| `--input` | `#8A8985` | `#7A7A7A` | Control outlines (≥ 3:1 against the surface) |
| `--ring` | `#111111` | `#F5F4EF` | Focus rings (ink of the active theme) |
| `--destructive` / `--destructive-foreground` | `#B3261E` / `#FFFFFF` | `#F2857B` / `#111111` | Errors, destructive actions |
| `--success*`, `--warning*`, `--danger*` | re-derived per theme | re-derived per theme | Status messages (existing semantics) |
| `--overlay-scrim` | `rgb(17 17 17 / 45%)` | `rgb(0 0 0 / 60%)` | Dialog/sheet backdrop |
| `--surface-contrast` / `--surface-contrast-foreground` | `#111111` / `#F5F4EF` | `#141414` / `#F5F4EF` | Projects section hierarchy (A14) |
| `color-scheme` | `light` | `dark` | Native controls, scrollbars |

Rules:

- Selectors: `:root [data-style="raw"] { … }` and `:root.dark [data-style="raw"] { … }`. Both are consumer-owned and
  unlayered, so they win over the registry's `@layer base` defaults, including `color-scheme: light`.
- Fonts: `--mui-raw-font-body` and `--mui-raw-font-display` → `var(--font-neue-montreal)`; `--font-mono` →
  `var(--font-ibm-plex-mono)`.
- The accent on light paper is about 1.3:1, so on light surfaces it is a **fill** with `#111111` foreground, never
  text or the only border. On dark surfaces it is about 11:1 and may also be used for text and borders.
- RAW literals reviewed in Foundation and overridden from `theme.css` with consumer selectors when needed:
  destructive button text `#fffaf1` (`registry/raw/styles/interactions.css:104`), overlay backdrop
  `rgb(36 31 26 / 35%)` (`overlays.css:3`), highlight/skeleton fallbacks (not installed).
- `@theme inline` keeps `--font-sans`, `--font-mono` and the semantic colours so Tailwind utilities
  (`text-foreground`, `bg-card`, `border-border`) keep working in both themes. Existing `dark:` utilities are replaced
  by semantic tokens wherever possible; the few that remain (image inversion for icon fallbacks) stay as `dark:`.

### 6.4 Theme behaviour

| Aspect | Implementation |
| --- | --- |
| Initial theme | Inline `<head>` script: stored explicit choice (`nn-theme` = `light`/`dark`) if present, otherwise `matchMedia("(prefers-color-scheme: dark)")`; sets/removes `dark` on `<html>` before first paint |
| Hydration | `<html suppressHydrationWarning>`; the provider reads the theme with `useSyncExternalStore` and renders theme-dependent labels only from the client snapshot |
| Toggle | Light ↔ dark only; writes the explicit choice |
| System changes | Followed live while no explicit choice is stored (`matchMedia` change listener) |
| Transition | Instant in Phase 1; overlay and `toggleThemeAt` animation removed |
| Shells | Same script, provider and scope in `PortfolioDocument` and `meetings/layout.tsx` |
| Portals | Scope and `dark` class live on `<html>`/`<body>`, so Base UI portals inherit the theme |
| Bespoke widgets | Warp-grid canvas reads its colours from computed tokens and redraws on theme change; calendar, slots, carousel, orbit use semantic tokens |
| Photographs | Hero photo keeps its monochrome treatment with per-theme opacity only; community and project media keep natural colours in both themes |

### 6.5 Projects section

Follows the global theme (A14). Phase 1 gives it a differentiated surface with `--surface-contrast*` and checks
contrast in both themes. No fixed dark scope.

### 6.6 Hooks left for Phase 2

- **Projects backdrop:** the section container has no background image, filter, transform or clipping, so a static
  fine-grain texture can be added behind the content without new dependencies (CSS/inline SVG noise or a small static
  asset). `raw-backdrop` can be evaluated then; it is not installed in Phase 1.
- **Theme transition:** the provider exposes one place where a transition can be added.
- Stable section ids and `data-*` hooks; `shared-motion` not installed but compatible; community photos rendered
  through `next/image` in a plain grid.

---

## 7. Files to create, modify and delete

**Create**

- `components.json`, `src/app/theme.css`, `scripts/fetch-fonts.mjs`, `fonts.lock.json`
- `src/components/providers/theme-script.tsx` (no-flash inline script)
- `src/components/ui/raw/**`, `src/components/layout/**`, `src/lib/miscellaneous-ui/**` (CLI output, registry-managed)
- `src/features/portfolio/sections/community-section.tsx`
- `tests/e2e/accessibility.spec.ts`, `tests/e2e/theme.spec.ts`
- `docs/references/neue-montreal-license-evidence.md`, `docs/exec-plans/tech-debt-tracker.md`
- `public/community/*` (owner-supplied photos only)

**Modify**

- `package.json`, `pnpm-lock.yaml`, `.gitignore`, `README.md`
- `src/app/globals.css`, `src/app/fonts.ts`, `src/components/portfolio-document.tsx`, `src/app/meetings/layout.tsx`,
  `src/components/portfolio-page.tsx`, `src/components/providers/theme-provider.tsx`
- `src/components/ui/{modal,pdf-modal,form-field,form-controls,section-heading,handwritten-icon,index}.ts(x)`,
  `src/components/ui/interactive-warp-grid/*` (colours from tokens only)
- `src/features/portfolio/navigation/portfolio-navigation.tsx`
- `src/features/portfolio/sections/{hero,projects-section,about-section,stack-section,contact-section,footer-section}.tsx`
- `src/features/meeting/components/**` (markup and classes only)
- `src/lib/i18n.ts`, `src/data/content.ts` (copy and static content only)
- `tests/e2e/{frontend-foundation,public-leads,meeting-request,meeting-backend-real}.spec.ts` (see section 10)

**Delete**

- `src/components/ui/{button,icon-button,chip,card-surface,section-shell,toast,accordion,informational-modal}.tsx`
- `src/features/portfolio/sections/services-section.tsx`
- `src/features/service-request/components/{service-request-modal,service-form-landing,service-form-ecommerce,service-form-custom,service-form-automation,service-form-audit}.tsx`
- Services copy and data used only by that UI (`i18n.ts` services block, `content.ts` `services` array) — only after
  confirming no retained module imports them
- Obsolete CSS in `globals.css`: old `:root`/`.dark` token blocks, `.button-*`, `.drawer-*`, `.theme-transition-*`,
  `.service-card`, `.service-outcome`, `.editorial`, `.glass` if unused
- `public/fonts/` (working tree only; moved, never committed)

**Protected paths (business logic — existing files must not change)**

- `src/app/api/**`, `src/proxy.ts`, Firebase files, SEO files (`src/lib/seo.ts`, `sitemap.ts`, `robots.ts`,
  `opengraph-image.tsx`, `components/seo/json-ld.tsx`)
- Every **existing** file under `src/lib/**`, except copy edits in `src/lib/i18n.ts`
- `src/features/**/lib/**`, `src/features/**/hooks/**`, `use-contact-form.ts`, `contact-schema.ts`, and the logic in
  `service-form-fields.tsx`
- The services backend stays intact: `/api/leads` service lead types, schemas, email templates, meeting
  `origin: "service"` path. Pieces left without a UI consumer are recorded in `docs/exec-plans/tech-debt-tracker.md`.

`src/lib/miscellaneous-ui/**` is a **new, registry-managed directory** created by the CLI. Adding it is allowed and
expected; it contains UI support code only and does not touch any existing `src/lib` module.

---

## 8. Milestones and delivery flow

Single branch `feat/raw-visual-migration`; sequential increments; one commit per increment (more only where an
increment has a natural split); each commit leaves the build green. Pushes produce Vercel previews.

| # | Increment | Content | Exit check |
| --- | --- | --- | --- |
| 1 | Preconditions and configuration | ExecPlan committed; Vercel project verified; private Blob store created and connected; fonts moved out of `public/`, uploaded, `fonts.lock.json`, `fetch-fonts.mjs`; licence evidence; `.gitignore` | Script passes locally with and without local files; no font binary tracked |
| 2 | Framework upgrade | Latest stable `next`, `react`, `react-dom`; aligned `eslint-config-next`, `@types/react`, `@types/react-dom`; upgrade notes reviewed | `lint`, `typecheck`, `typecheck:prod`, `test:unit`, `build`, full smoke e2e |
| 3 | Foundation | `components.json`; RAW base + layout + one probe component per overlay family (button, dialog, select, sonner); fonts wired; `theme.css` with both palettes; ThemeProvider behaviour + no-flash script; scope on both shells; `shape="irregular"`, `interaction="expressive"` | Build + current e2e; `theme.spec.ts`; RAW verified on the upgraded frameworks; dark theme proven on probe components without registry edits. **CHECKPOINT 1 — stop for owner review** |
| 4 | Primitives | Button/ActionLink, Badge, Card, Input, Textarea, Select, FormField, Section, Heading; `font-medium` mapping | `typecheck`, `lint`; `public-leads` (contact) + `meeting-request` e2e |
| 5 | Overlays | `Modal` adapter on `raw-dialog`, `PdfModal`, Sonner | `meeting-request`, `meeting-actions`, `public-leads` e2e; manual dialog script (10.4) in both themes |
| 6 | Navigation | `raw-navbar` + mobile sheet; language and theme selectors | `seo-foundation`, `theme` e2e; manual 390px pass |
| 7 | Sections | Hero, about, stack, contact, footer; projects accordion with contrast surface; meeting UI and action pages; bespoke widgets themed | Smoke e2e; contrast in both themes. **CHECKPOINT 2 — stop for owner review** |
| 8 | Services out, community in | Remove services section and its exclusive UI; community section (`id="community"`), i18n, nav; tech-debt record | `seo-foundation` e2e; both locales render |
| 9 | Cleanup | Delete old primitives, obsolete CSS, unused fonts; rewrite `frontend-foundation`; `accessibility.spec.ts`; README "Design system" | No references to deleted modules/classes; `typecheck:prod` |
| 10 | Final validation | Full suite, production build verify, preview check, independent review, diff review | Section 11 fully checked. **CHECKPOINT 3 — stop for owner review before PR/merge** |

If the RAW release is not yet published, increments 1 and 2 and the RAW-independent parts of 3 (fonts, ThemeProvider
behaviour, no-flash script) proceed; the RAW install waits.

---

## 9. Task dependencies

```text
1 ─► 2 ─► 3 ─[CP1]─► 4 ─► 5 ─► 6 ─► 7 ─[CP2]─► 8 ─► 9 ─► 10 ─[CP3]─► PR
          ▲
          └── RAW release (v0.1.0) required for the install part of 3
```

- Strictly sequential, single implementer. Explorations and independent reviews are delegated only where they add
  value (review at increments 5 and 10).
- 4 precedes everything visual: later increments compose Button/Card/Heading.
- 8 depends on 6 (nav items) and 7 (hero CTA). 9 depends on final selectors from 7/8.
- A Vercel preview needs increment 1 complete (Blob store connected to Preview).

---

## 10. Testing strategy (proportional to risk)

### 10.1 Tests that must be preserved

They protect behaviour that stays. They must keep passing; a failure is a regression to fix in product code, and
their functional assertions are not weakened.

| Test | Allowed change |
| --- | --- |
| `tests/e2e/meeting-request.spec.ts` | Only the interaction with the "Call reason" field (native select → RAW Select) |
| `tests/e2e/meeting-actions.spec.ts` | None |
| `tests/e2e/seo-foundation.spec.ts` | None |
| `tests/e2e/public-leads.spec.ts` — contact message cases | Only the toast locator if Sonner exposes a different role |
| `tests/e2e/meeting-backend-real.spec.ts` — contact and meeting parts | None |
| `tests/unit/**`, `tests/service/**`, `tests/api/**`, `tests/integration/**` | None (backend untouched), including service-lead API and email-template tests |

### 10.2 Tests covering approved removals or replaced implementation

| Test | Action | Reason |
| --- | --- | --- |
| `frontend-foundation.spec.ts` — "desktop Services nav…" (`344-365`) | Delete | Services section removal approved |
| `public-leads.spec.ts` — service request cases (`19-38`, service half of `44-64`) | Delete | Service-request UI removed |
| `meeting-backend-real.spec.ts` — service portion (`73-81`) | Delete | Same |
| `tests/unit/forms/service-form-fields.test.ts` | Keep | Module retained (meeting forms use it) |
| `frontend-foundation.spec.ts` — `.editorial` font, `.button-*` transforms, `.section-heading-rhythm`, `[data-drawer-item]`, token contrast, theme toggle via body colour | Rewrite against new invariants (10.3) | They assert implementation details that are intentionally replaced |

### 10.3 New or rewritten assertions

- `frontend-foundation`: no horizontal overflow at 1440×900, 390×844 and 200% root font size; computed `font-family`
  includes Neue Montreal on body and IBM Plex Mono on mono text; `--mui-raw-accent` resolves to `#facc15`; scope
  attributes `irregular`/`expressive` present; under `prefers-reduced-motion: reduce` RAW decorative animation is off;
  mobile menu opens, traps focus and closes with Escape.
- `theme.spec.ts` (focused, not a duplicate suite):
  1. system dark → first paint is dark, no light frame (class present before hydration);
  2. system light → light;
  3. toggle persists across reload and overrides the system;
  4. without an explicit choice, an emulated system change switches the theme;
  5. no hydration warnings in the console in either theme;
  6. an open dialog, the "Call reason" select popup and a toast take the active theme's surface colours;
  7. a booking action page follows the theme.
- `accessibility.spec.ts` with `@axe-core/playwright`: the five approved scans — home `es`, home `en`, meeting dialog
  open, mobile menu open, one booking action page — run in **both themes** (10 scans). Fails on `serious`/`critical`
  violations, which include colour contrast of text and controls.
- Community section: heading present in both locales and reachable from navigation.

### 10.4 Manual validation

Desktop and 390px, both themes, keyboard only where applicable:

1. Contact → meeting dialog → date/time dialog (nested): Tab cycles inside the top dialog only.
2. Escape closes the innermost dialog first; a second Escape closes the outer one.
3. Focus returns to the element that opened each dialog.
4. Page scroll is locked while a dialog is open and restored after; long dialog content scrolls inside on mobile.
5. PDF viewer dialog and mobile navigation sheet: open, close, focus restored.
6. Focus rings visible on every control type in both themes; hover/pressed/disabled states legible.
7. Icons, hero photo, community and project media legible in both themes; canvas and orbit follow the theme.
8. With reduced motion enabled, expressive interactions do not animate.

### 10.5 When validations run

- Per increment on the branch: `pnpm typecheck`, `pnpm lint`, and the focused specs in section 8.
- Increment 10 only: `pnpm test:ci`, `pnpm test:e2e`, `pnpm test:e2e:foundation`, `pnpm typecheck:prod`, `pnpm build`.
- Not added: visual-regression baselines, jsdom component tests, a per-theme copy of the functional suite.

---

## 11. Acceptance criteria

1. `rg "components/ui/(button|chip|card-surface|section-shell|toast|accordion|informational-modal|icon-button)"` and
   `rg "button-(primary|outlined|ghost)|drawer-item|service-card|theme-transition"` return nothing in `src/`.
2. Every row classified D/C/K/A in section 4 renders through `@/components/ui/raw/*` or `@/components/layout/*`.
3. `shadcn add <item>#<tag> --diff` reports no changes for registry-managed files.
4. Scope attributes are `data-style="raw" data-shape="irregular" data-interaction="expressive"` on both shells.
5. Body text computes to Neue Montreal and mono text to IBM Plex Mono; no request to Geist or Newsreader; no element
   requests weight 500 from Neue Montreal.
6. `git ls-files` contains no font binaries; `public/fonts` does not exist; `src/assets/fonts/` is ignored.
7. A clean clone with `BLOB_READ_WRITE_TOKEN` builds; without it (and without local files) the build fails with the
   documented message; the token never appears in client bundles.
8. Light and dark themes match the approved palette; new visitors get the system theme; the explicit choice
   persists; system changes are followed when there is no explicit choice; no flash and no hydration warnings.
9. Dialogs, selects, sheets, toasts, bespoke widgets, icons and booking action pages follow the active theme.
10. The projects section follows the active theme with a differentiated, AA-compliant surface.
11. No services section, nav item, hero CTA or exclusive UI remains; the community section (`id="community"`) exists
    in `es` and `en` with the approved title and recognition; no placeholder content is published as final.
12. Contact form, meeting booking, booking action pages, PDF viewers, WhatsApp links, language and theme selectors
    behave as before (preserved e2e + manual script 10.4).
13. `git diff main -- src/app/api src/proxy.ts` is empty, and
    `git diff main --stat -- src/lib ':!src/lib/miscellaneous-ui'` shows only `src/lib/i18n.ts`.
14. No horizontal overflow at 390, 768 and 1440 px and at 200% zoom; every interactive element is keyboard reachable
    with a visible focus indicator; reduced motion is respected at full interaction intensity.
15. `accessibility.spec.ts` reports no `serious` or `critical` violations in either theme.
16. `pnpm lint`, `pnpm typecheck`, `pnpm typecheck:prod`, `pnpm test:ci`, `pnpm test:e2e`, `pnpm test:e2e:foundation`
    and `pnpm build` pass; the Vercel preview builds and renders with Neue Montreal.

---

## 12. Risks, blockers and mitigations

| # | Risk / blocker | Severity | Mitigation |
| --- | --- | --- | --- |
| R1 | ~~RAW release `v0.1.0` not yet published~~ | Closed 2026-12-07 | Release published and certified; all adds use `#v0.1.0` |
| R2 | RAW is designed and certified light-only; dark is portfolio-owned | High | Proven at Checkpoint 1 on one component per overlay family before extending; literals overridden from `theme.css`; if an incompatibility needs a registry edit, stop and present alternatives |
| R3 | RAW literals not driven by tokens (destructive text, overlay scrim, decoration strokes) | Medium | Review in Foundation; consumer selectors in `theme.css` |
| R4 | Flash of wrong theme or hydration mismatch | Medium | Inline head script, `suppressHydrationWarning`, `useSyncExternalStore`; `theme.spec.ts` |
| R5 | Expressive interaction at full intensity vs. accessibility and e2e stability | Medium | Reduced-motion check (automated + manual); e2e uses role-based locators |
| R6 | Font licence relies on the foundry's public personal-use terms; no licence file ships with the download; package is v2.700 | Medium | Dated evidence document; files private and never committed |
| R7 | No Medium (500) weight | Low | Explicit mapping to 400/600 (6.1) |
| R8 | Blob limits or token misuse | Low | Hobby plan cannot be billed; one read per build; token server-side only |
| R9 | Dialog engine changes (custom stack → Base UI) | High | `Modal` adapter keeps the API; preserved e2e; manual script |
| R10 | `Heading` accepts only `h1`/`h2` and string children | Medium | Use for section titles; hero typewriter and `h3` titles use plain elements with the RAW heading class |
| R11 | Upgraded Next/React are newer than RAW's certified versions | Medium | Upgrade validated on its own commit; RAW verified at Checkpoint 1 |
| R12 | Local Node is 26 while the Vercel project builds on Node 24.x | Low | Preview build is the authority; no Node-version change (out of scope) |
| R13 | Registry CSS injected into a dense `globals.css`; token name collisions | Medium | `--dry-run` first; portfolio tokens in `theme.css` |
| R14 | CLI may exit 0 on an incomplete install | Medium | One item per command; file-existence + typecheck after each |
| R15 | Services backend left without UI consumers | Low | Untouched; recorded as tech debt |
| R16 | Community photos not supplied | Low | Structure ready; section renders text-only until real photos exist; nothing invented |
| R17 | Single branch → large final PR | Medium | Commit per increment, three checkpoints, independent review at 5 and 10 |
| R18 | Windows + long-running installs have frozen agent sessions before (`miscellaneous-ui/AGENTS.md:51-58`) | Low | One step per command with explicit timeouts |

---

## 13. Rollback strategy

- **Before merge:** nothing reaches `main`. An increment is undone with `git revert <commit>` on the branch (history
  is never rewritten). The framework upgrade is its own commit and can be reverted alone.
- **After merge:** merge with a merge commit (not squash) so increment commits stay addressable; roll back everything
  with `git revert -m 1 <merge>`, or one increment by reverting its commit.
- **Production:** promote the previous Vercel deployment (instant rollback), then revert in Git.
- **Fonts:** a failed font fetch fails the build, so a broken deployment is never promoted. The Blob store and its
  environment variable can stay; they are inert without the script.
- **Data:** no schema, Firestore, API or environment-contract changes; the only new variable is
  `BLOB_READ_WRITE_TOKEN`.

---

## 14. Decisions

All decisions are closed. Phase 1 implementation is authorised (2026-12-07); merging to `main` requires final approval.

| Topic | Resolution |
| --- | --- |
| Visual system | RAW as main system; shape `irregular`; interaction `expressive` (most intense preset); current iconography kept; Lucide only where RAW has no slot; registry files never edited |
| Global theme | Light and dark kept; system preference for new visitors; explicit choice persisted; instant switch in Phase 1; approved palette (6.3) |
| Dark support | Portfolio-owned through `theme.css` and supported override points; validated in Foundation; no official dark in MiscellaneousUI |
| Projects | Follows the active theme with a differentiated surface; grain backdrop and art direction in Phase 2, no new dependencies |
| Typography | Neue Montreal (original OTF, no conversion) + IBM Plex Mono; Geist and Newsreader removed; Medium resolved with 400/600 |
| Font hosting | Private Vercel Blob (Hobby, no cost) + checksum-verified fetch at build; evidence of terms kept in the repo as text |
| Vercel | Team `nanonoir`, project `nahuelnoir` (`noirnahuel.com`); storage and env configuration authorised; no paid services, domains or security changes |
| Distribution | shadcn CLI from GitHub pinned to the certified release (planned `v0.1.0`); hand-written `components.json`; no `init` |
| Frameworks | Latest stable Next/React/React DOM in an independent commit on the migration branch, before RAW |
| Components | RAW Select for call reason; `Modal`, `FormField`, `SectionHeading` adapters; bespoke widgets, hero canvas, orbit and hero photo kept |
| Services | Section and exclusive UI removed; backend, endpoints, contracts and templates intact; leftovers recorded as tech debt |
| Community | Replaces services in place; `id="community"`; nav "Comunidad"/"Community"; titles and recognition as approved; real photos only |
| Testing | Existing e2e reused; `@axe-core/playwright` with five scans × two themes; focused `theme.spec.ts`; manual dialog/keyboard/reduced-motion checks |
| Delivery | Single branch `feat/raw-visual-migration`, ten sequential increments, three checkpoints, one PR |

---

## Progress & Notes

- 2026-12-07 — Audit completed and plan drafted.
- 2026-12-07 — Round 2 decisions incorporated; fonts re-inspected; Vercel Git integration verified.
- 2026-12-07 — Final decisions incorporated and Phase 1 authorised. Verified: Vercel project `nahuelnoir` (team
  `nanonoir`, Hobby plan) is linked to `nanonoir/noir-portfolio`, production branch `main`, Next.js preset with default
  build/install commands, Node.js 24.x; environment variables are scoped to Production and Preview; no Blob store
  existed. RAW's most intense interaction preset is `expressive`. `nanonoir/miscellaneous-ui` has no `v0.1.0` tag yet.
- 2026-12-07 — **Increment 1 (preconditions and configuration) done.** Branch `feat/raw-visual-migration` created from
  `main` @ `7525026`. Font files moved to the git-ignored `src/assets/fonts/neue-montreal/`; `public/fonts/` removed.
  Private Blob store `noir-portfolio-fonts` (region `iad1`) created and connected to the project for Production,
  Preview and Development; the three files in use uploaded under `neue-montreal/`. Added `@vercel/blob` (dev),
  `scripts/fetch-fonts.mjs`, `scripts/upload-fonts.mjs`, `fonts.lock.json`, the `fonts:fetch` script and the licence
  evidence document.
  - Deviation: the fetch runs inside the `build` and `dev` scripts instead of `prebuild`/`predev` hooks, so it does
    not depend on the package manager's pre-script setting.
  - Found, not changed (outside scope): `pnpm-workspace.yaml` leaves `@firebase/util` and `protobufjs` undecided in
    `allowBuilds`, so local pnpm 12 ends `pnpm install` with `ERR_PNPM_IGNORED_BUILDS` (packages are still installed).
    This predates the migration. To watch on the first preview build.
  - The Vercel CLI created `.vercel/` and `.env.local` locally; both are git-ignored.
- 2026-12-07 — **Increment 2 (framework upgrade) done.** `next` 16.2.9 → 16.5.1, `react`/`react-dom` 19.2.4 → 19.3.1,
  `eslint-config-next` 16.2.9 → 16.5.1, `@types/react` ^19.3.3, `@types/react-dom` ^19.3.0 (npm `latest`, no
  prereleases). Upgrade notes reviewed: the only 16.5 removal is `experimental.lockDistDir`, which `next.config.ts`
  does not use; no source change was needed.
  - Found, not changed (outside scope): `pnpm test:unit` fails in this local environment (Node 26.13.1, pnpm 12.21)
    because `tests/setup.ts` imports modules guarded by `server-only`, which throws outside the `react-server`
    condition. The same failure reproduces on untouched `main` @ `7525026` in a clean worktree, so it predates the
    upgrade. Recorded for the tech-debt tracker; needs the owner's usual test environment or a separate fix.
  - `next@16.5.1` and its companion packages are newer than pnpm's minimum release age, so pnpm added them to
    `minimumReleaseAgeExclude` in `pnpm-workspace.yaml` when they were requested explicitly. The exclusion is
    committed so frozen installs resolve; it lists exact versions only and can be dropped once they age past the
    policy window. Owner to confirm this is acceptable (alternative: pin the previous patch release).
  - `.env.test` was created locally from `.env.test.example` (git-ignored) as the test setup requires.
- 2026-12-07 — `nanonoir/miscellaneous-ui` now has tag `v0.1.0` (`db80e8e`). No GitHub Release object exists for it
  yet; the shadcn CLI pins by git ref, so the tag is sufficient for installation.
- 2026-12-07 — **Distribution blocker resolved (R1 closed).** Owner confirmed release `v0.1.0` (`db80e8e`) as published
  and certified (GitHub Release `nanonoir/miscellaneous-ui/releases/tag/v0.1.0`; `raw-button` and `raw-catalog`
  verified in a clean consumer on Next.js 16.3.8 / React 19; 430 internal edges pinned to `v0.1.0`). Every `add` uses
  `#v0.1.0`.
- 2026-12-07 — **Increment 3 (Foundation) done; waiting at Checkpoint 1.**
  - Installed from `#v0.1.0`, one item per command, after dry runs: `raw-button`, `raw-dialog`, `raw-select`,
    `raw-sonner`, `shared-container`, `shared-section`, `shared-stack`, `shared-grid`, `shared-cluster`. Remaining
    items (`raw-link-button`, `raw-card`, `raw-badge`, `raw-input`, `raw-textarea`, `raw-accordion`, `raw-heading`,
    `raw-navbar`) are installed in the increments that use them.
  - `components.json` written by hand (no `shadcn init`). Packages added by the CLI: `@base-ui/react`, `cn`,
    `class-variance-authority`, `lucide-react`, `sonner`, `@fontsource/archivo`, `@fontsource/barlow-condensed`.
  - Fonts: Neue Montreal (400, 400 italic, 600) through `next/font/local`, IBM Plex Mono (400, 500) through
    `next/font/google`; Geist, Geist Mono and Newsreader removed. The `editorial` utility now resolves to Neue
    Montreal italic and is removed with its usages in the sections increment.
  - `src/app/theme.css` holds both palettes and every override; the colour tokens left `globals.css`. Scope
    attributes on `<body>` of both shells. `ThemeProvider` follows the system until an explicit choice is stored,
    switches instantly, and the clip-path overlay is gone. The no-flash script is the first child of `<body>` (not
    `<head>`: the shells are components outside `app/`, where `<head>` trips `@next/next/no-head-element`); it still
    runs before any content paints.
  - **Dark theme viability: confirmed without editing registry files.** Unlayered `:root [data-style="raw"]` rules
    override RAW's layered defaults, including `color-scheme`. Two RAW literals needed consumer overrides: destructive
    button text (`#fffaf1`) and the overlay backdrop (`rgb(36 31 26 / 35%)`). Sonner's fixed `theme="light"` is
    harmless because the toast paints from tokens.
  - **Decision for the owner at Checkpoint 1 — RAW outlines.** RAW draws outlines and hard shadows with `--border`
    (ink in its defaults). The approved border `#D4D3CE` / `#484848` is about 1.4:1 on paper, too faint for a control
    boundary. Implemented: portfolio dividers and hairlines use the approved border; RAW parts keep an ink outline
    (one rule in `theme.css`, `[class*="mui-raw-"] { --border: var(--nn-ink) }`). Alternative: delete that rule so RAW
    outlines also use the approved border (softer, weaker boundaries, loses RAW's drawn look).
  - `@property --mui-interaction-*`: nine installs left four identical sets (12 declarations). Reviewed as harmless;
    the three duplicate sets were deleted, as `installation.md:89` allows. Later adds append them again; dedupe once
    more at cleanup.
  - Blocker found and fixed: the shadcn CLI aborts when `pnpm install` exits non-zero, which the two undecided
    `allowBuilds` placeholders caused. `@firebase/util` and `protobufjs` are now `false`, which is what was
    effectively happening (their install scripts were already skipped).
  - Temporary probe route `/raw-probe` (not linked, `noindex`) shows the Foundation components; `theme.spec.ts` uses
    it for overlays until the real ones are migrated. Removed in cleanup.
  - Intermediate state, expected until increments 4–7: the old portfolio primitives now read the new tokens, so
    `bg-primary` elements are accent yellow. Seen and left for the sections increment: the hero photo shows a light
    vignette in the dark theme.
- 2026-12-07 — **Checkpoint 1 approved by the owner.** Decisions closed with the approval:
  - RAW keeps its ink outlines and hard shadows; portfolio dividers keep the approved soft border. In the dark theme
    RAW's hard shadows stay light. The `theme.css` outline rule is therefore final.
  - Palettes, fonts, theming behaviour and `theme.css` as the single override point are confirmed as implemented.
  - The release-age exception for Next.js 16.5.1 is approved: exact versions only, documented, and removed once the
    packages pass the policy window. Dependency security policies are not disabled globally.
  - Hero: keep the monochrome photo and fix its vignette per theme (light halo in dark); keep the canvas; **remove
    the hero CTA that points to services without replacing it**; other CTAs stay.
  - Community: the recognition uses a yellow highlight, preferring RAW Highlight if it fits (`raw-highlight` is
    added to the install list for increment 8 if used); hackathon positions are not mentioned; photos come only
    from real material in the repository, including the local `public/retrato-devlights.png` after inspection.
  - Unit tests: investigate the `server-only` failure, validate first on an environment equivalent to production,
    fix the harness if needed without touching business logic or disabling tests, and document cause, fix and
    versions. Must be green before the final PR; does not block the visual increments.
  - Cross-browser: Chromium stays the automated engine; manual smoke tests in Firefox and WebKit with the
    environments available; limitations recorded.
  - Cleanup scope is the migration only (replaced primitives, obsolete styles/tokens, unused dependencies, services
    UI, duplicate `@property` blocks, `/raw-probe`), plus a check that registry-managed files match the release.
  - CodeGraph and dependencies outside the migration are not updated.
  - Checkpoint 2 after increment 7; Checkpoint 3 after increments 8–10. No merge to `main` without explicit approval.
- 2026-12-07 — **Unit-test harness fixed (`server-only`).**
  - Root cause: `tests/setup.ts` and most suites import server modules that start with `import "server-only"`. That
    package throws from its default entry and is a no-op only under the `react-server` export condition, which
    Next.js sets and Vitest does not. Nothing in the harness ever neutralised the guard (checked back to `fc5d2b9`,
    where the tests were added, with the same `vitest@4.1.10` / `vite@8.1.5`).
  - Not an environment issue: the failure is identical on Node 24.23.0 (production-equivalent) and Node 26.13.1,
    with the untouched `main` lockfile.
  - Fix, harness only: `vitest.config.ts` aliases `server-only` to the package's own `empty.js`. No business logic
    changed, no test disabled or removed. A blanket `react-server` resolve condition was not used because it would
    also change how React itself resolves in tests.
  - Remaining pre-PR item: `test:integration` needs the Firestore emulator and is run in the final validation.
- 2026-12-07 — **Increment 4 (Primitives) done.**
  - Remaining RAW items installed from `#v0.1.0`: `raw-link-button`, `raw-card`, `raw-badge`, `raw-input`,
    `raw-textarea`, `raw-heading`, `raw-accordion`, `raw-navbar` (brings `raw-sheet` and the viewport helpers).
    Duplicate `@property` blocks removed again.
  - Meeting feature (modal form, date-time modal, slots, success, error, calendar controls, booking action pages)
    and the contact form now use RAW `Button`, `Input`, `Textarea`, `Card` directly. Anchors use
    `render={<a/>}` + `nativeButton={false}`. `SectionHeading` renders RAW `Heading` for string titles.
    `Label`/`FormError` stay as the portfolio composite (no RAW equivalent). `IconButton` deleted (no consumers).
  - Call-reason field: native `<select>` → RAW `Select` through RHF `Controller`, same name, values and validation.
    Blur validation runs when the popup closes, because focus moves into the popup while it is open.
  - The meeting form now owns its text fields instead of importing them from the service forms, which are removed
    in increment 8. The name guard is still imported from there; the phone guard is a local copy until that file is
    relocated or removed in increment 8.
  - Consumer overrides added to `theme.css`: RAW headings and card titles use weight 600 (Neue Montreal has no 800,
    the browser would synthesise it); `.mui-raw-positioner` is raised above the legacy modal — **temporary, remove
    in increment 5** when the modal becomes a RAW dialog.
  - The old primitives still exist for the services UI and the sections not migrated yet; they go in cleanup.
  - Open for increment 5: Escape with the call-reason popup open can close the whole legacy modal.
- 2026-12-07 — **Increment 5 (Overlays) done.**
  - `Modal` is a thin adapter over RAW Dialog with unchanged props: `isOpen`/`onClose` → `open`/`onOpenChange`;
    `title` → `DialogTitle` (`sr-only` when `hideTitle`); `initialFocus`/`restoreFocus` → Base UI
    `initialFocus`/`finalFocus`; `size` → `data-size`; own close button with the handwritten icon and `closeLabel`
    (`showCloseButton={false}`). The hand-rolled focus trap, key handlers and scroll lock are gone.
  - The date/time dialog is rendered as a React child of the meeting dialog so Base UI treats it as nested.
  - `PdfModal` uses the adapter; its header links are RAW buttons rendered as anchors.
  - Toast → Sonner: one RAW `Toaster` per portfolio document (`portfolio-toaster.tsx`, handwritten icons through
    the `icons` prop). Sonner's live region has no `role="status"`, so the contact section keeps a visually hidden
    status node with the same text; the existing assertion is unchanged. `ui/toast.tsx` deleted.
  - Consumer overrides in `theme.css`: dialog widths for `md`/`lg`/`xl` and a height cap with inner scrolling (RAW
    fixes the dialog at 32rem and scrolls the whole body). The temporary select `z-index` override was removed.
  - Escape with the call-reason popup open now closes only the popup (increment 4 open point closed).
- 2026-12-07 — **Increment 6 (Navigation) done.**
  - `portfolio-navigation.tsx` is built on RAW `Navbar` (`position="sticky"`, `mobileBreakpoint="lg"`): brand,
    section links with `active`, actions (theme, language, résumé) and the mobile sheet with its own close button
    carrying the handwritten icon (`showCloseButton={false}`). Focus trap, Escape and scroll lock of the mobile menu
    are Base UI's; the hand-rolled drawer and its CSS are gone.
  - Finding: the first batch install had not injected the `raw-navbar` and shared viewport registry CSS into
    `globals.css`. Re-running `shadcn add …/raw-navbar#v0.1.0` injected it; no registry CSS is copied into
    `theme.css`. The duplicated `@property --mui-interaction-*` blocks from the re-add were deduplicated again.
  - Only consumer override: brand and current link use weight 600 (Neue Montreal has no 700).
  - The header is 66px tall; `--scroll-header-offset` is 72px at every width.
  - The Services item stays until increment 8.
- 2026-12-07 — **Increment 7 (Sections) done. Stopped at Checkpoint 2.**
  - Hero (plain `h1` with the RAW heading class, RAW buttons as anchors, shared container), about, stack, contact
    link cards, footer, projects (RAW Accordion, Badge, Button), calendar month controls, slots, meeting
    success/error and booking result cards are on RAW components and shared layouts. `SectionShell`, `Chip` and
    `CardSurface` have no consumers left outside the services UI.
  - Hero photo: the blurred copy behind the image was the light halo; its opacity is a token (0 in dark) and the
    dark mask uses a tighter blur. The illustration is light by nature, so a soft pale edge remains in dark — owner
    to judge at Checkpoint 2. The warp grid already read its colour from tokens and redraws on theme change.
  - Projects band: `.portfolio-contrast` paints `--surface-contrast` and remaps the semantic colours locally; RAW
    outlines on it use the contrast foreground (document ink would vanish on it in light).
  - Registry limit: the RAW accordion trigger always renders a Lucide chevron. It is hidden by a consumer rule and
    the existing "+" mark kept; the registry header already wraps each trigger in an `h3`.
  - Other consumer overrides in `theme.css`: link-card body padding, mono badges at weight 500 (IBM Plex Mono has
    no 600), status fills for booking result cards, stack chip hover.
  - Navigation follow-up: below `lg` the résumé button is only in the mobile menu; in the bar it truncated the brand.
  - The Hero services CTA is restyled and stays until increment 8.
  - Open for the owner: booking result card nested in the page card shows a strong inner hard shadow in dark.
- 2026-12-07 — **Checkpoint 2 feedback (owner).**
  - Header: the previous structure is restored on RAW Navbar parts — increment 6 had collapsed it into one sticky
    bar. From `lg` up the top header sits in the page flow without a divider, and a second `Navbar`
    (`position="fixed"`, `layout="floating"`, `visibility` after 350px) carries the home link, section links and
    actions with RAW's ink outline and hard shadow (owner's choice). Below `lg` the top header stays the sticky bar
    that owns the mobile menu and the floating one is not rendered. While hidden, RAW marks the floating bar
    `inert` and `aria-hidden`. `--scroll-header-offset` is 88px from `lg` up.
  - Section links draw their underline in again (180ms, off under reduced motion) instead of RAW's static
    `text-decoration`; consumer override in `theme.css`. This supersedes A11 for this one interaction.
  - Projects fixed backdrop with film grain: confirmed for Phase 2, not done here.
  - Top header centred on the page container (80rem). **Checkpoint 2 approved by the owner.**
- 2026-12-07 — **Increment 8 (Services out, community in) done.**
  - Removed: services section, its nav item and Hero CTA (not replaced), the service-request modal and the five
    service forms, `ui/informational-modal.tsx`, `ui/accordion.tsx`, services-only copy and data, `.service-*` CSS.
    No `#services` link remains.
  - Kept untouched: services backend, lead and meeting contracts, email templates, and the `service-request`
    modules the meeting feature still imports (not relocated). Everything left without a UI consumer is listed in
    `docs/exec-plans/tech-debt-tracker.md`.
  - Community section (`id="community"`) mounted in the services slot; nav "Comunidad"/"Community"; approved title
    and recognition line; plain three-photo grid (RAW Card, shared Grid, `next/image`, natural colours).
  - Photos: only the three owner photos without legible placement are used, as copies in `public/community/`
    (speaker at a tech event, presentation with audience, trophy). The four that show the placement stay untracked.
    Alt texts are neutral; the speaker photo is not described as a hackathon because that is not established.
  - Highlight: `raw-highlight` is not installed; the recognition line uses a token-based consumer class
    (`.community-highlight`, accent background, dark ink in both themes).
  - Scroll spy: threshold `0` added and updates ignored while the mobile menu is open, so a tall stacked section
    becomes current on phones and the open menu keeps the section that was current.
  - Tests removed because their subject was the services UI: the desktop Services nav item layout test, the
    service-request lead test, and the service halves of two combined lead tests (contact halves kept).
- 2026-12-07 — **Increment 9 (Cleanup) done.**
  - Deleted: `ui/{button,chip,card-surface,section-shell,form-field}.tsx`, the `/raw-probe` route, and consumer
    CSS/tokens without consumers (`.button-*`, `.action-*`, `editorial`, `glass`, `.theme-transition-*`, glass and
    pill-shadow tokens). One `@property --mui-interaction-*` block remains. No dependency turned out unused.
  - `service-form-fields.tsx`: only its imports moved to the RAW controls (and one legend weight) so the old
    primitives could go; its logic is unchanged.
  - Tests: the `.button-*` tests of `frontend-foundation` now exercise the mounted RAW buttons with the same
    intents (press feedback, reduced motion keeps focus, icon/label row, icon visible on hover, status contrast);
    the portal theme test uses the meeting dialog, call-reason popup and contact toast instead of the probe.
  - `tests/e2e/accessibility.spec.ts` with `@axe-core/playwright@4.14.1` (exact; satisfies the release-age policy,
    no exclusion added): five scans × two themes, serious/critical, no rule disabled. One violation found and
    fixed: labelled theme/language toggles in the mobile menu had an `aria-label` that disagreed with their visible
    text; they now take their name from the text (icon-only toggles keep the label).
  - RAW Highlight installed from `#v0.1.0` and used for the community recognition line; a token override keeps it
    solid accent with dark ink in both themes (the registry default mixes the accent with paper and inherits the
    text colour). `.community-highlight` removed.
  - README has a "Design system" section. Registry-managed paths have no diff against the CLI output.
- 2026-12-07 — **Increment 10 (Final validation) done. Stopped at Checkpoint 3.**
  - Independent review of `e15fc30`: accept with findings. Fixed: at 390px with a 200% root font the About card
    overflowed by 40px (the avatar row now wraps); the enlarged-text test also asserts the document's scroll width;
    an English home scan was added to `accessibility.spec.ts`.
  - Two rewritten button tests were timing-sensitive under parallel load (hero actions fade and slide in after
    the headline). They now wait until the control is opaque and still before pressing or hovering; assertions
    unchanged.
  - Not validated, environment limits: `pnpm test:integration` (the Firestore emulator needs Java, not installed
    on this machine); `meeting-backend-real.spec.ts` (needs the real backend); `shadcn add --diff` against the
    release (Git shows registry paths only ever added by the CLI); the font-fetch failure path was last exercised
    in increment 1.
  - Carried to increment 9 (resolved above): two `frontend-foundation` tests look for the old `button.button-feedback`, whose last
    mounted instances were the service buttons; they fail until the planned rewrite of the `.button-*` tests.
- 2026-12-07 — **Checkpoint 3 corrections (owner review). Phase 1 closed by the owner; Phase 2 opened.**
  - `0f92ea6` Hero grid runs under the header: the top header lies over the hero (absolute from `lg`, fixed below).
    Below `lg` it is bare over the hero and becomes an outlined capsule once the page scrolls (`data-scrolled`).
  - `5c96df2` Header refinement: brand / centred section links / actions on a three-column grid, 2.5rem from the
    top; section links in IBM Plex Mono uppercase; floating bar 1.5rem from the top; below `lg` the bar is brand and
    menu only (theme, language and résumé live in the menu). Bar shadows carry a paper-coloured edge so they read
    over the projects band — closes the open point about the floating-bar shadow.
  - `7e4324b` Header motion: eased entrance/exit for the floating bar and the mobile capsule instead of RAW's
    stepped 160ms. **Deviation from A11** (no custom motion in Phase 1), requested by the owner. Reduced motion
    keeps a plain fade.
  - `ac484ce` Hero portrait: `raw-silhouette#v0.1.0` installed (**deviation from 5.2**, which left Silhouette out
    of Phase 1; owner's request). The speaking portrait is masked to RAW's portrait shape over its hard ink shadow.
    The illustration (`animationHero.avif`), its masks and its theme tokens are removed — closes the open point
    about the pale fringe in the dark theme. Headline tracking −0.04em; the mono metric uses weight 500.
  - Open points not addressed, carried to Phase 2: hard inner shadow on the booking result card in dark; empty
    space under the landscape community photo; the portrait's alt text in the community section (event type not
    confirmed by the owner).
  - Phase 2 work starts on branch `feat/art-direction-phase-2`, chained on this one (first commit: cursor ink
    trail). New debt recorded in `tech-debt-tracker.md`.

## Validation

- Increment 1, `scripts/fetch-fonts.mjs` (2026-12-07): local files matching the lock → verified, exit 0; files absent
  and no token → explicit error, exit 1; files absent with token → 3 downloaded, byte-identical to the originals;
  corrupted local file → replaced from the store. `git ls-files` lists no `.otf`/`.ttf`/`.woff`/`.woff2`.
- Increment 2, framework upgrade (2026-12-07): `pnpm lint` pass; `pnpm typecheck` pass; `pnpm typecheck:prod` pass;
  `pnpm build` pass (all 23 routes generated); `pnpm test:e2e:foundation` 14/14 pass against the production build.
  `pnpm test:unit` not validated: 24 suites fail at import, identically on `main` before the upgrade (see Progress).
- Increment 3, Foundation (2026-12-07), on Next.js 16.5.1 / React 19.3.1 (RAW was certified on 16.3.8):
  `pnpm typecheck` pass; `pnpm lint` pass, no warnings; `pnpm build` pass.
  `playwright.verify.config.ts` (production build): `frontend-foundation.spec.ts` 14/14 and `theme.spec.ts` 10/10.
  Two foundation tests were adapted to the replaced implementation without weakening them: the typeface test now
  asserts Neue Montreal on the body and that the 400 regular and italic faces load; the status-contrast test now
  switches the theme on `<html>`, where the dark tokens actually live.
  Browser checks on the production build: light and dark paper/ink exact; three Neue Montreal faces and IBM Plex Mono
  loaded; `irregular` outlines drawn and `expressive` values active; dialog, select popup and toast render in body
  portals with the active theme; Escape closes the dialog and focus returns to its trigger; no console errors or
  warnings; under `prefers-reduced-motion: reduce` a hovered RAW button has no running animation or transform (two
  running without it).
  Vercel Preview for commit `f7b487a` built and is Ready: pnpm 10.28 installed cleanly, `fetch-fonts` reported
  "3 font file(s) verified (3 downloaded)" from the private store, Next.js 16.5.1 build passed.
  Not validated: `pnpm test:unit` (pre-existing failure, see Progress).
- Unit-test harness (2026-12-07), pnpm 12.21, `vitest@4.1.10`: `tests/unit` 24 files / 59 tests pass on Node 26.13.1
  and on Node 24.23.0; `tests/service` 4 files / 27 tests pass; `tests/api` 7 files / 36 tests pass (Node 26.13.1).
  `test:integration` (Firestore emulator) not run yet.
- Increment 4, Primitives (2026-12-07): `pnpm typecheck` pass; `pnpm lint` pass; `pnpm build` pass; production-build
  e2e `frontend-foundation`, `theme`, `public-leads`, `meeting-request`, `meeting-actions`: 33/33. Tests adapted
  without changing assertions: the call-reason interaction (click trigger, pick option by role) and the contact
  submit's icon/label locators. `meeting-backend-real.spec.ts` got the same interaction change and was not run (needs
  the real backend). Browser check: contact form and meeting modal with the select popup in both themes.
- Increment 5, Overlays (2026-12-07): `pnpm typecheck`, `pnpm lint`, `pnpm build` pass; `tests/unit` 59/59;
  production-build e2e `frontend-foundation`, `theme`, `public-leads`, `meeting-request`, `meeting-actions`,
  `seo-foundation`: 38/38, no test file changed. Manual dialog script on the production build, light and dark,
  1440×900 and 390×844 (36/36 checks): focus stays inside the dialog and the background is hidden from assistive
  technology; Escape closes only the top dialog and focus returns to its trigger, then to the opener; Escape closes
  only the select popup, arrow keys and Enter select; body scroll locked and restored with no leftover styles; mobile
  content scrolls with the footer reachable and no horizontal overflow; PDF modal links are anchors, Escape closes,
  focus returns; contact success and error toasts in the active theme with the status text announced; no console
  errors or warnings.
- Increment 6, Navigation (2026-12-07): `pnpm typecheck`, `pnpm lint`, `pnpm build` pass; production-build e2e
  `frontend-foundation`, `theme`, `seo-foundation`, `public-leads`, `meeting-request`, `meeting-actions`: 39/39 with
  the registry navbar CSS in place; `frontend-foundation` and `theme` re-run 25/25 after centring the mobile-sheet
  actions. Navigation and drawer selectors were adapted to the new markup without changing assertions, and a
  mobile-menu test was added (focus stays inside the sheet, Escape closes it, focus returns to the trigger). Manual
  navigation pass on the production build before the CSS correction, both themes, desktop and mobile: 70/70 checks.
  Screenshots reviewed after the correction: desktop header and mobile sheet in light and dark.
- Increment 7, Sections (2026-12-07): `pnpm typecheck`, `pnpm lint`, `pnpm build` pass; production-build e2e
  `frontend-foundation`, `theme`, `seo-foundation`, `public-leads`, `meeting-request`, `meeting-actions`: 39/39
  (re-run after the mobile header fix). One test adapted: the hero CTA locators (`#top a`,
  `.mui-raw-button-content`), same label-left-of-icon assertion. Registry-managed paths have no diff. Browser pass
  on the production build, light and dark, 1440×900 and 390×844: no horizontal overflow, no console errors or
  warnings; on the projects band heading ≈17:1, muted text ≈10.5:1, outline badges ≈14:1; accordion keyboard, one
  `h3` per project, carousel, calendar arrow keys, slot `aria-pressed`, booking pages in both themes; reduced
  motion leaves no running animation on hero buttons. Not run in this increment: `tests/unit` (no logic touched),
  `test:integration`, Firefox/WebKit (increment 10).
  Header rework after Checkpoint 2 feedback: `typecheck`, `lint`, `build` pass; the same six e2e files 39/39, no
  test changed; browser check at 1440×900 in both themes (top header static, floating bar visible past 350px with
  outline and hard shadow) and at 390×844 (single sticky bar, no horizontal overflow).
  Increment 8 (2026-12-07): `typecheck`, `lint`, `build` pass; `tests/unit` 59/59, `tests/service` 27/27,
  `tests/api` 36/36; production-build e2e on the six files 35/37 — the two failures are the `button-feedback`
  tests carried to increment 9; `seo-foundation`, `public-leads`, `theme` re-run 17/17 after the alt-text and file
  rename. Registry paths and `src/app/api` have no diff. Browser pass ES/EN, both themes, 1440×900 and 390×844:
  community section, nav active state in the three menus, no overflow, no console errors.
  `meeting-backend-real.spec.ts` edited, not run (needs the real backend).
  Increment 9 (2026-12-07): `typecheck`, `typecheck:prod`, `lint`, `build` pass; vitest `tests/unit`,
  `tests/service`, `tests/api` 122/122; production-build e2e `frontend-foundation`, `theme`, `seo-foundation`,
  `public-leads`, `meeting-request`, `meeting-actions`, `accessibility`: 47/47; axe scans 10/10 (home, mobile menu
  open, meeting dialog with select popup, résumé dialog, booking confirm page; light and dark).
  Increment 10 (2026-12-07): `typecheck`, `typecheck:prod`, `lint`, `build` pass; vitest unit/service/api
  122/122; `test:focus-check` pass; production-build e2e on the seven specs 49 tests, 98/98 with
  `--repeat-each=2`; axe 12 scans (six × two themes) pass. Manual smoke on the production build in Firefox 151
  and WebKit 26.5, both themes, 32/32: initial theme and typeface, floating header, navigation to the community
  section, projects accordion, meeting dialog with select and focus return, theme toggle and persistence, mobile
  menu with Escape, no console errors, no overflow. Reviewer's manual overlay pass (nested dialogs, Escape order,
  focus return, mobile scroll lock, mobile menu) in both themes: pass.
  Vercel Preview for commit `f6a336d` is Ready (`nahuelnoir-eptfehl71-nanonoir.vercel.app`, build 35s).
- Checkpoint 3 corrections (2026-12-07), at `ac484ce`: `typecheck`, `lint`, `build` pass; production-build e2e on
  the seven specs 49/49, no test changed. `0f92ea6` was also run on its own (49/49) with screenshots in both themes
  at 1440×900 and 390×844. The header refinement, header motion and hero portrait were left for the
  owner's visual review on the Vercel preview; the implementer did not render them. Not run: vitest suites (no logic touched),
  `test:integration` (Firestore emulator needs Java), Firefox/WebKit.

## Final Outcome

Phase 1 delivered. PR #33 (`feat/raw-visual-migration` → `main`) merged on 2026-12-08 as `10461fd`, 22 commits,
with the owner's explicit approval.

- The portfolio runs on MiscellaneousUI RAW `v0.1.0` with the approved tokens, typefaces and global light/dark
  theme. Registry-managed files are unedited.
- Deviations from the plan, both requested by the owner at Checkpoint 3: custom header motion (A11) and
  `raw-silhouette` installed in Phase 1 (5.2).
- Never validated for this migration: `pnpm test:integration` (Firestore emulator needs Java) and
  `meeting-backend-real.spec.ts` (needs the real backend). The last three Checkpoint 3 corrections were accepted on
  the owner's visual review, not rendered by the implementer.
- Open debt: `docs/exec-plans/tech-debt-tracker.md`.
- Phase 2 (art direction and motion) continues on local branches, starting with `feat/art-direction-phase-2`. It
  inherits three visual points: the hard inner shadow on the booking result card in dark, the empty space under
  the landscape community photo, and the community portrait's alt text.
