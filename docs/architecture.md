# Architecture

## Stack

| Part | Version | Notes |
| --- | --- | --- |
| Node.js | 26.13.1 (Active LTS) | Pinned in `.nvmrc` and `package.json` `engines`. Always run project commands on this version (see below). |
| Next.js | 16.4.6 | App Router, `src/` directory, Cache Components on (default). Read `AGENTS.md` before writing Next.js code. |
| React | 19.3.0 | |
| TypeScript | 5 | Import alias `@/*` → `src/*` |
| ESLint | 9 (`eslint-config-next` 16.4.6) | |
| Style Dictionary | 5.8.0 | Builds tokens. See `docs/tokens.md`. |
| Storybook | 10.6.8 (`@storybook/nextjs-vite`) | Addons: docs, a11y, mcp, pseudo-states. Vite 8.3.8. See `docs/components.md`. |
| Figma | Official Figma MCP via plugin `figma@claude-plugins-official` 2.2.211 | Personal account. See `docs/figma.md`. |
| Keystatic | `@keystatic/core` 0.6.10, `@keystatic/next` 5.0.5, `@markdoc/markdoc` 0.4.0 (the version Keystatic uses) | Content, local mode only; editor at `/keystatic` in development only. `yaml` 2.9.1 (dev) for the content check. See `docs/content.md`. |
| image-size | `image-size` 2.3.0 | Reads each content image's pixel size at build time (`src/lib/content.ts`) so `next/image` gets width and height; Keystatic doesn't store them (Step 8.4a). |
| Tailwind CSS | 4.3.5 (`tailwindcss`, `@tailwindcss/postcss`, `postcss` 8.5.33) | Token-only: default theme off, theme generated from tokens, Preflight on (Step 8.1). Setup and rules: `docs/tokens.md` → Tailwind. |


## Node version (always the `.nvmrc` version)

Every project command (`npm run …`, `node …`) runs on the version in `.nvmrc`. Another version can fail in ways that look like real errors (e.g. Node 26.5 rejects the folder path in `node --test scripts/checks/tests/`).

In a new terminal, before any command:

```bash
nvm use
```

From a non-interactive shell (scripts, agents), load nvm in the same command:

```bash
source ~/.nvm/nvm.sh && nvm use >/dev/null && npm run check
```

Check with `node --version` (must print the `.nvmrc` version). If it isn't installed yet: `nvm install`.

## Dev servers

`npm run dev` (3000), `npm run storybook` (6006) and any other long-running server.

1. Before ending a session, stop the dev servers this session started and list the ports in the review summary.
2. When config read only at startup changes (`postcss.config.mjs`, `.storybook/`, `next.config`, fonts, token and theme build config, package installs), restart the server or say in the review summary that it needs a restart.
3. Never stop a process this session didn't start: report its PID and command and leave it to the owner.
4. If no styles show at all, first check whether the server was started before a config change, before looking at the code.

## Folders

```
.claude/skills/        Claude Code skills (add-component)
.storybook/            Storybook config (main.ts, preview.tsx)
design/                Design references: prototype-spec.md (Step 8 pages), shapes-reference/
docs/                  Rules and decisions, one topic per file
figma-plugin/          Local Figma plugin: exports variables + components as JSON
checks/                Check data: known-differences.json, contrast-pairs.json
.github/workflows/     CI (ci.yml)
scripts/               build-tokens.mjs (token build + reference check)
scripts/checks/        Deterministic checks + their tests (docs/checks.md)
scripts/lib/           Shared token helpers (tokens.mjs, tailwind.mjs: token → Tailwind theme mapping)
scripts/figma-sync/    Code → Figma sync generator (docs/figma.md)
scripts/compare/       Before/after Storybook comparison (docs/checks.md)
src/app/               Root layout.tsx (document, fonts), globals.css (tokens + Tailwind), body.ts (body classes), fonts.ts
src/app/(site)/        Site pages and their layout: app-shell.tsx (header with the reading switch, Ask), layout-classes.ts,
                       work-bits.tsx / reading-bits.tsx (parts that follow the reading switch), markdoc.tsx, content-image.tsx
src/app/keystatic/     Content editor UI; src/app/api/keystatic/ its API (development only)
src/proxy.ts           Blocks the editor outside development
src/lib/               content.ts (reads content/ with Keystatic's reader), work.ts (list rules), keystatic-enabled.ts
keystatic.config.ts    Content schema
content/               Content files (docs/content.md); images in public/images/, videos in public/videos/
src/components/{Name}/ Component (Tailwind classes), stories, index.ts; icons.tsx = shared inline icons
src/stories/           Storybook-only docs pages (Foundations/Tokens)
src/styles/tokens.css  GENERATED from tokens/ — never edit
src/styles/tailwind-theme.css  GENERATED Tailwind theme from tokens/ — never edit
src/styles/media-sizes.ts  GENERATED next/image `sizes` from the layout tokens — never edit
postcss.config.mjs     Tailwind PostCSS plugin (Next.js and Storybook)
tokens/                Design tokens (DTCG JSON): primitive/, semantic/, component/
manifests/             figma-manifest.json (exported from Figma with figma-plugin/)
gaps.md                Open questions for the owner
.mcp.json              Project MCP servers (Storybook)
```

Generated and ignored: `.next/`, `storybook-static/`, `node_modules/`, `.compare/` (comparison captures).

## npm scripts

| Script | Does | Runs first |
| --- | --- | --- |
| `npm run dev` | Next.js dev server, http://localhost:3000 | `npm run tokens` (`predev`) |
| `npm run build` | Production build | `npm run tokens` (`prebuild`) |
| `npm run start` | Serve the production build | |
| `npm run lint` | ESLint | |
| `npm run typecheck` | Generates Next.js route types (`next typegen`), then `tsc --noEmit` | |
| `npm run tokens` | `tokens/*.json` → `src/styles/tokens.css` + `src/styles/tailwind-theme.css` + `src/styles/media-sizes.ts` (next/image `sizes` from the layout tokens), fails on wrong reference direction or a token without a Tailwind mapping | |
| `npm run storybook` | Storybook dev, http://localhost:6006 (+ `/mcp`, `/manifests/components.json`) | `npm run tokens` |
| `npm run build-storybook` | Static Storybook in `storybook-static/` | `npm run tokens` |
| `npm run check` | Builds Storybook, tests the checks, then runs contract, hard-coded values and contrast (`docs/checks.md`) | `npm run build-storybook` |
| `npm run check:ci` | Same without the Storybook build (CI builds it in an earlier step) | |
| `npm run test:checks` | Tests that each check fails when it should (`node --test`) | |
| `npm run test:admin-route` | Starts the production build and checks the editor answers 404 (`docs/checks.md`) | needs `npm run build` |
| `npm run compare:capture -- --out=<dir>` | Captures a built Storybook (screens, computed styles, play, axe) for a before/after comparison (`docs/checks.md`) | |
| `npm run compare -- <before> <after>` | Compares two captures, exit 1 on any difference | |

Type check: `npm run typecheck` (route types are generated first, so it also works on a fresh clone).

## Figma export plugin

Exports the Figma file's variables and components as JSON (`figma-plugin/`, read-only).

**Load it once** (Figma desktop app; development plugins don't run in the browser):
1. Open the Portfolio-DS file in the Figma desktop app.
2. Menu → **Plugins → Development → Import plugin from manifest…**
3. Pick `figma-plugin/manifest.json` from this repo.

**Run it:** Plugins → Development → **Portfolio DS Export**. It reads all pages, then shows the JSON.
- **Copy JSON** or **Download figma-manifest.json**, then save it as `manifests/figma-manifest.json` in the repo.
- **Refresh** reads the file again after changes.

## Checks before a PR

`npm run lint`, `npm run typecheck`, `npm run build`, `npm run test:admin-route`, `npm run check`, and the a11y panel for changed stories (`docs/accessibility.md`). CI runs the same on every PR (`docs/checks.md`).
