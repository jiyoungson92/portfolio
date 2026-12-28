# Checks

Scripts decide pass or fail; nobody (and no AI) judges the result by eye. Six checks, each with tests that prove it fails when it should, plus an end-to-end test that the content editor is blocked in production.

## Run

```bash
npm run check          # build Storybook → test the checks → run all six checks
npm run check:ci       # same, without the Storybook build (CI builds it first)
node scripts/checks/index.mjs --only=contract   # one check (needs storybook-static/)
```

Exit code 0 = all pass, 1 = at least one check failed. Output is Markdown tables. For a summary with suggested Figma fixes, the owner can run `/sync-check`.

## 1. Contract — code ↔ Figma (`scripts/checks/contract.mjs`)

Code is the source of truth. Compares:

| Code | Figma (`manifests/figma-manifest.json`) |
| --- | --- |
| Components in the Storybook manifest (`storybook-static/manifests/components.json`) | Component and component-set names |
| Props and union values (react-docgen) | Properties and variant options |
| `tokens/primitive` and `tokens/semantic` (light), names with `.` → `/` (`docs/naming.md`) | Variables in `Primitive` / `Semantic`: type, value, alias target, resolved value |
| — | Layers with values not bound to a variable (from the plugin export) |

| Status | Meaning | Fails? |
| --- | --- | --- |
| match | Same | no |
| mismatch | Both exist, different | **yes** |
| missing | In code, not in Figma | **yes** |
| extra | In Figma, not in code | **yes** |
| known | Listed in `checks/known-differences.json` | no |

Every failing row prints a **suggested Figma fix**. Nothing is changed automatically. After fixing Figma, re-export the manifest with the plugin (`docs/architecture.md`) and run the check again.

Token types Figma variables can't hold (shadow) are reported per token as missing unless `known-differences.json` has a `{"type": "token-type", "tokenType": "shadow"}` entry. Colors with transparency are compared with their alpha (`#rrggbbaa`).

**Known differences** (`checks/known-differences.json`): what Figma can't express (e.g. CSS states as a `state` variant, Heading `level`, dark mode on the free plan). Each entry has a `reason`. Entries with `match` are skipped by the contract; entries with `"compared": false` are visual differences the contract doesn't compare. Add an entry only when the owner accepts the difference. Match types: `component-code-only`, `prop-code-only`, `prop-figma-only`, `prop-type`, `mode`, `token-type`, `token-tier`, and for code that changed ahead of a Figma sync (Step 8.3a) `variable-code-only` (a variable Figma doesn't have yet), `variable-value` (a variable whose value or alias differs; it never hides a missing variable) and, since Step 8.3b, `variant-code-only` (one new value of a variant property, e.g. Button `variant` `text-inverse`; a value removed in code still fails). Remove those kinds when Figma is synced.

## 2. Hard-coded values (`scripts/checks/hardcoded.mjs`)

Scans `src/**/*.{css,ts,tsx}` (not the generated `src/styles/tokens.css`, `src/styles/tailwind-theme.css` and `src/styles/media-sizes.ts`).

**Tailwind classes** (every string in TS/TSX, and `@apply` in CSS; rules in `docs/tokens.md` → Tailwind):
- arbitrary values and properties: `p-[13px]`, `bg-[#333]`, `hover:text-[22px]`, `[mask-type:alpha]`. Only the reset values may be written as `[…]` (`m-[0]`).
- variable shorthands: `duration-(--…)` and the like only for token variables without a theme class (durations, border/outline widths and offsets). `bg-(--color-text-primary)` fails with the class to use instead; an unknown variable fails.
- bare numbers that become a unit: `border-2`, `duration-150`, `rotate-45`, `opacity-50`, `outline-offset-2`; `border`, `outline`, `ring` alone (1px).

**Token tiers** in components and pages (`src/components/**`, `src/app/**`, not `*.stories.tsx`): no primitive token classes or variables (`bg-color-warm-900`, `gap-space-4`, `duration-(--motion-duration-short)`, `var(--color-warm-900)`); semantic and component tokens only. A class's token is the longest token name it ends with, so a component token such as `badge.radius.lg` is never mistaken for the primitive `radius.lg`. Stories and Storybook docs pages (`src/stories/`) may use primitives.

**Raw values** anywhere:
- colors: hex, `rgb()`, `rgba()`, `hsl()`, `hsla()`
- sizes with units: `px`, `rem`, `em`, `%`, `vh`, `vw`, `ms`, `s`
- numbers in inline `style={{ … }}` objects (except 0)

Allowed: token classes, token variables (`var(--…)`), unitless numbers (multipliers, ratios, `grid-cols-3`) and the reset values listed in `docs/tokens.md` → "Allowed reset values" (read from that file at run time). Which token variables have a theme class comes from the token mapping (`scripts/lib/tailwind.mjs`). Comments are ignored. Output: `file:line value` and the reason.

## 3. Token contrast (`scripts/checks/contrast.mjs`)

Pairs, thresholds and token meaning rules: `checks/contrast-pairs.json`. Each pair is calculated with the WCAG relative-luminance formula from resolved token values (semantic → primitive). Below the threshold = fail. Exempt pairs (disabled, decorative) are reported, never fail. Modes checked: `light` (dark values are still a copy of light).

To add a rule: add `{ id, fg, bg, kind, rule }` (bg can be `"$backgrounds"`). New semantic color roles used as text or boundaries need a rule.

## 4. CSS variable references (`scripts/checks/css-vars.mjs`)

Every `var(--x)` in the generated CSS (`src/styles/tokens.css`, `src/styles/tailwind-theme.css`) must point at a custom property defined there. A broken reference doesn't error in the browser: the property silently falls back to its initial value. A fallback (`var(--a, …)`) doesn't excuse it, and nested `var()` are checked too. The only variables defined elsewhere are the `next/font` variables (`--font-inter`, …), read from `variable: "…"` in `src/app/fonts.ts` (they are set on `<html>` at runtime). The table lists each undefined variable with file and line.

## 5. Content (`scripts/checks/content.mjs`)

Reads `content/`, `public/images/` and `public/videos/` as files (rules: `docs/content.md` → Rules).

| Finding | Result |
| --- | --- |
| `[placeholder]` left in any content file | **warning**, listed with file:line; never fails. The summary shows `✓ pass (N warnings)` |
| Protected (NDA) case with a field outside the listing stub, or anything under `visibility` | **fail** |
| Protected case with a non-empty `body.mdoc`, or any other file in its folder | **fail** |
| Any file in `public/images/cases/<protected slug>/` | **fail** |
| Image without alt text (YAML `{ image, alt }` pairs, Markdoc `![](…)`, and the body's media tags: `{% figure %}` alt, `{% figure-pair %}` altA and altB, `{% video %}` alt) | **fail** |
| Image or video path whose file is missing from `public/` (YAML and the media tags' image, imageA, imageB, video, poster) | **fail** |
| Image in `public/images/` over 500 KB, video in `public/videos/` over 5 MB or not `.mp4`, video without a poster (`docs/content.md` → Images) | **warning**, listed apart from the placeholders; never fails |
| More than 1 body block marked "Show in Highlights" in one case (the card has one visual, owner 8.4b) | **fail** |
| Media slot rule broken: more than one image or video in a section or a `###` item (`docs/content.md` → Media slot rule); a Two-images block marked "Show in Highlights"; a `.gif` in `public/` (convert it to MP4) | **warning** (media), never fails |

Not checkable by a script: whether a protected case's **title** may be public. That is a human check in every review summary (`docs/content.md` → Protected).

## 6. Conflict markers (`scripts/checks/conflict-markers.mjs`)

No file git tracks may contain leftover merge conflict markers. A merge or rebase that is committed before every conflict is resolved leaves them behind, and in Markdown they don't break anything, so nothing else would notice (it happened once in `docs/decisions.md`, caught before pushing). Scans every tracked text file (`git ls-files`, binary files skipped). Fails on a line that starts with seven `<`, `>` or `|` followed by a space or the line end, and on a line of exactly seven `=` between an opening and a closing marker (on its own that line is a Markdown heading underline, so it passes). The table lists each marker with file and line.

## Editor blocked in production (`scripts/checks/admin-route.mjs`)

`npm run test:admin-route` (after `npm run build`) starts `next start` with `NODE_ENV=production` on a free port and expects **404** for `/keystatic`, `/keystatic/collection/cases`, `/keystatic/singleton/hero`, `GET /api/keystatic/tree`, `POST /api/keystatic/update`, and **200** for `/` and `/work/sokos`. Exit 1 otherwise. CI runs it right after the build. Proven to fail (Step 8.2b): with the flag forced on, the editor answered 200 and the API 400, and the test exited 1.

## Before/after comparison (`scripts/compare/`)

For changes that must not change how anything looks (refactors, Tailwind setup, a reset), or to see exactly what does change. It is a tool you run, not part of `npm run check`.

`capture.mjs` opens every story and docs page of a built Storybook in headless Google Chrome (software rendering, so screenshots are deterministic) and records per entry: a screenshot, the computed styles of every rendered element, the play-function result (from Storybook's own events: a failing play function fails the capture), axe violations, and hover / click / reduced-motion probes for the playful shapes. `compare.mjs` compares two captures and exits 1 on any difference.

```bash
# 1. Before: build and capture the current state (e.g. on main or before your change)
npm run tokens && npx storybook build -o .compare/sb-before   # own folder: storybook-static is rebuilt later
npm run compare:capture -- --storybook=.compare/sb-before --out=.compare/before

# 2. After: make the change, build and capture again
npm run build-storybook
npm run compare:capture -- --out=.compare/after

# 3. Compare (exit 0 = same screens, styles, play results, axe results and probes)
npm run compare -- .compare/before .compare/after
```

- `--device=touch` captures with Chrome's touch emulation (`hover: none`, `pointer: coarse`), as on phones. Default `desktop`. The real media query results are stored in `results.json` → `meta.media`, and the capture stops if the emulation didn't apply.
- `--only=<id part>` captures only matching entries, e.g. `--only=button`.
- `--ignore=transition-property` lists a computed-style difference without failing (only for differences the owner accepted).
- Output: `.compare/<name>/results.json` and one PNG per entry (`.compare/` is git-ignored). For a changed screenshot, open both PNGs side by side.
- Needs Google Chrome installed (`CHROME_PATH` to point elsewhere). Captures are compared on the same machine; another Chrome version can render text differently.

Story viewport globals (e.g. `mobile1`) are not applied by the capture; it renders every entry at `--width` (default 1000px). Capture mobile-only stories separately, e.g. `npm run compare:capture -- --out=.compare/mobile --width=375 --only=mobile`. Mobile play tests check that the mobile layout is on and stop early when it isn't, so they don't fail (or pass falsely) at desktop width.

## Tests for the checks

`npm run test:checks` (`scripts/checks/tests/`, Node's built-in test runner). The contract tests use a frozen, consistent snapshot (`scripts/checks/tests/fixtures/consistent/`), so they test the checker and stay green while code is ahead of Figma; live drift is reported by the check itself. They feed broken inputs and expect failures, e.g. a renamed Button in the Figma manifest, a changed variable value, `#333` in CSS, `padding: 8px`, `p-[13px]` / `bg-[#333]` / `duration-150` in classes (also in a broken copy of `Button.tsx`), primitive classes such as `gap-space-4` / `bg-color-warm-900` in a component or page, a token pair below 4.5:1, a `var()` pointing at an undefined variable (also when it has a fallback, and with the generated CSS broken on purpose), and the CLI exiting 1 on a broken manifest.

`content.test.mjs` uses deliberately wrong fixtures (`fixtures/content-broken/`: a protected case with `role`, `client` and metrics, with a `body.mdoc`, with an image; an image without alt in YAML and in Markdoc; a missing image file) and a correct one (`fixtures/content-ok/`: a protected stub, placeholders only warn). In-memory tests cover the size limits, more than 1 "Show in Highlights" block, and the media slot rule (`mediaSlots`). `work.test.mjs` checks the list rules in `src/lib/work.ts` (featured order, timeline order and year groups, "More work" = 3 and never the current case) with a made-up list, since one real case can't prove ordering. `keystatic-enabled.test.mjs` checks the editor flag (on only for `development`).

`conflict-markers.test.mjs` checks that the repository is clean, that a committed conflict fails with every marker, file and line (also diff3 base markers, CRLF and a lone closing marker), and that look-alikes pass (setext underlines, longer runs, markers mid-line).

`tailwind-theme.test.mjs` builds the real `globals.css` and checks that Tailwind's default classes (`bg-red-500`, `p-4`, `rounded`, `font-sans`, …) produce no CSS, that token classes produce `var(--token)`, and that the generated theme is up to date.

## CI

`.github/workflows/ci.yml` runs on every pull request and on pushes to `main`: Node from `.nvmrc` → `npm ci` → lint → type check (`npm run typecheck`) → build → editor blocked in production (`npm run test:admin-route`) → Storybook build → `npm run check:ci`.

A second job, **Secret scan**, runs gitleaks 8.30.1 (Docker image `ghcr.io/gitleaks/gitleaks`) over **every commit** (`fetch-depth: 0`), not only the PR's changes: a key that was committed and later deleted still fails it, because it stays in the history. Values are redacted in the log. Tested in Step 8.2a with a fake GitHub token on a throwaway branch: exit 1 with the file, still exit 1 after deleting the file, exit 0 on the clean branch. Run it locally with `gitleaks git --redact .` (`brew install gitleaks`). If a finding is a false positive, add a `.gitleaks.toml` allowlist entry with the reason, only with the owner's OK. If it is real: rotate the key first, then decide on a history rewrite (`docs/public-repo.md`).

**Merging is blocked until CI passes.** Since the repository went public (Step 8.2a), the `Protect main` ruleset requires both jobs (`Lint, types, build, Storybook, checks`, `Secret scan (gitleaks, full history)`) to pass on an up-to-date branch, and `main` only accepts changes through a PR. Settings: `docs/public-repo.md` → GitHub settings. Changing repository settings needs the owner's OK.
