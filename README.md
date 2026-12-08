# Noir Portfolio

My personal portfolio built with Next.js, TypeScript, and Tailwind CSS.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- pnpm

## Design system

Visual components come from MiscellaneousUI **RAW v0.1.0**, a private registry. Add an item pinned to that release (do not float to `latest`):

```powershell
$env:CI='1'; pnpm dlx shadcn@4.21.1 add "nanonoir/miscellaneous-ui/<item>#v0.1.0"
```

These paths are registry-managed. Re-adding an item may overwrite them, so do not edit them by hand:

- `src/components/ui/raw/**`
- `src/components/layout/**`
- `src/lib/miscellaneous-ui/**`
- the registry `@layer` blocks and `@fontsource` imports in `src/app/globals.css`

Portfolio overrides live only in `src/app/theme.css` (unlayered). Scope a rule with `:root [data-style="raw"]` and change tokens there. Both shells set `data-style="raw"`, `data-shape="irregular"` and `data-interaction="expressive"`.

The light and dark palettes are the custom properties in `theme.css`. A new visitor follows the system theme. An explicit choice is stored under `nn-theme` and wins over later system changes; with no stored choice, the page follows the system. `ThemeScript` applies the class before paint so the first frame is not the wrong theme.

Neue Montreal is proprietary and is not committed. `fonts.lock.json` lists the files and checksums. `pnpm fonts:fetch` (also run by `pnpm dev` and `pnpm build`) uses a matching local copy or downloads it from the private Vercel Blob store. A missing file and a missing `BLOB_READ_WRITE_TOKEN` fail the build. IBM Plex Mono is the monospace face. No font binary belongs in Git.

`pnpm-workspace.yaml` lists exact `minimumReleaseAgeExclude` entries for Next.js 16.5.1 and the packages that install with it. pnpm's release-age window otherwise refuses versions that are too new. Remove those entries once the listed versions are older than the window. Do not replace them with a blanket exclusion or turn the policy off.

## Development

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000` to view the site locally.

## Scripts

```bash
pnpm dev
pnpm build
pnpm start
pnpm lint
```

## Firestore emulator integration tests

Install Java 21 or newer, then run:

```powershell
pnpm test:integration
```

The runner creates an ignored `.env.test` from `.env.test.example` when needed.
It is pinned to the local `demo-noir-portfolio` emulator and refuses Firebase
service-account credentials, production project IDs, Resend keys, and Google
refresh tokens. No real Firebase key is required.

## Notes

This is a private personal project. Local planning artifacts, OpenSpec files, and agent configuration are intentionally excluded from version control.
