# Neue Montreal — licence evidence

Record of the terms this project relies on to use PP Neue Montreal (Pangram Pangram Foundry) on a personal portfolio.
It contains no font files and no copy of the licence documents.

- **Retrieved:** 2026-12-07
- **Typeface:** PP Neue Montreal, free-to-try package, `Version 2.700` (name table)
- **Use:** personal, non-commercial portfolio website (`noirnahuel.com`)

## Terms relied on

| Source | URL | Statement |
| --- | --- | --- |
| Foundry FAQ, "Free Fonts and personal use" (EULA last updated September 2025) | `https://pangrampangram.com/pages/faq` | Free-to-try fonts may be used "for personal use as long as it is not used in a commercial project"; "You can use them in your portfolio (PDF, print or web!)". Personal use lists "Personal portfolios". |
| EULA §2.2 | `https://pangrampangram.com/pages/eula` | Rights are limited to the weights included in the downloaded package. |
| EULA §3.7 | `https://pangrampangram.com/pages/eula` | No distribution of copies and no public upload of the font files, including public file-transfer or storage channels. |

## How the project complies

- Only weights from the downloaded package are used: Regular 400, Italic 400 and Semibold 600. The package has no
  Medium 500; no weight is synthesised from another file or converted to another format.
- The files are never committed. `/src/assets/fonts/` and `/public/fonts/` are git-ignored, and nothing is served from
  `public/` as a downloadable asset.
- Build-time provisioning reads the files from a **private** Vercel Blob store through a server-side token. See
  `scripts/fetch-fonts.mjs` and `fonts.lock.json`.
- The site serves the fonts only as embedded web fonts through `next/font/local`.

## Files in use

| File | SHA-256 |
| --- | --- |
| `PPNeueMontreal-Regular.otf` | `69bcecee993d4564980d8e082d4f15a461fd1f7e8ebbc36e8533d9e95f0131f8` |
| `PPNeueMontreal-Italic.otf` | `8289aa76d9da2c998035b41029b78042961624764dcf98658b76c35eb51b4f26` |
| `PPNeueMontreal-Semibold.otf` | `437ad49efdf9812ec50df7440fab56f66f1c8311ce9f276c1473919b63a1050d` |

## Open point

Whether a portfolio with a contact and meeting-request flow counts as "non-commercial" is the owner's reading of the
terms above. A written confirmation from the foundry, or a purchased licence, would remove the doubt. Re-check the two
URLs when the font package is updated or the site's purpose changes.

## Updating the files

1. Replace the files in `src/assets/fonts/neue-montreal/`.
2. Update the checksums in `fonts.lock.json` and in this document.
3. Run `node --env-file=.env.local scripts/upload-fonts.mjs` to publish them to the private store.
4. Run `pnpm fonts:fetch` to confirm verification passes.
