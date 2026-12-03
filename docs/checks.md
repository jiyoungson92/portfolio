# Checks

Scripts decide pass or fail; nobody (and no AI) judges the result by eye. Four checks, each with tests that prove it fails when it should.

## Run

```bash
npm run check          # build Storybook → test the checks → run all four checks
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
| 일치 (match) | Same | no |
| 불일치 (mismatch) | Both exist, different | **yes** |
| 누락 (missing) | In code, not in Figma | **yes** |
| 초과 (extra) | In Figma, not in code | **yes** |
| 알려진 차이 (known) | Listed in `checks/known-differences.json` | no |

Every failing row prints a **suggested Figma fix**. Nothing is changed automatically. After fixing Figma, re-export the manifest with the plugin (`docs/architecture.md`) and run the check again.

Token types Figma variables can't hold (shadow) are reported per token as missing unless `known-differences.json` has a `{"type": "token-type", "tokenType": "shadow"}` entry. Colors with transparency are compared with their alpha (`#rrggbbaa`).

**Known differences** (`checks/known-differences.json`): what Figma can't express (e.g. CSS states as a `state` variant, Heading `level`, dark mode on the free plan). Each entry has a `reason`. Entries with `match` are skipped by the contract; entries with `"compared": false` are visual differences the contract doesn't compare. Add an entry only when the owner accepts the difference.

## 2. Hard-coded values (`scripts/checks/hardcoded.mjs`)

Scans `src/**/*.{css,ts,tsx}` (not the generated `src/styles/tokens.css` and `src/styles/tailwind-theme.css`).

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

`tailwind-theme.test.mjs` builds the real `globals.css` and checks that Tailwind's default classes (`bg-red-500`, `p-4`, `rounded`, `font-sans`, …) produce no CSS, that token classes produce `var(--token)`, and that the generated theme is up to date.

## CI

`.github/workflows/ci.yml` runs on every pull request and on pushes to `main`: Node from `.nvmrc` → `npm ci` → lint → type check (`npm run typecheck`) → build → Storybook build → `npm run check:ci`.

A second job, **Secret scan**, runs gitleaks 8.30.1 (Docker image `ghcr.io/gitleaks/gitleaks`) over **every commit** (`fetch-depth: 0`), not only the PR's changes: a key that was committed and later deleted still fails it, because it stays in the history. Values are redacted in the log. Tested in Step 8.2a with a fake GitHub token on a throwaway branch: exit 1 with the file, still exit 1 after deleting the file, exit 0 on the clean branch. Run it locally with `gitleaks git --redact .` (`brew install gitleaks`). If a finding is a false positive, add a `.gitleaks.toml` allowlist entry with the reason, only with the owner's OK. If it is real: rotate the key first, then decide on a history rewrite (`docs/public-repo.md`).

**Merging is not blocked by CI.** On this private repository with a free GitHub account, branch protection and rulesets are not available: the GitHub API answers 403 "Upgrade to GitHub Pro or make this repository public to enable this feature." Until that changes, check the CI result on the PR before merging. After the repository goes public, turn on the settings in `docs/public-repo.md` → GitHub settings. Changing repository settings needs the owner's OK.
