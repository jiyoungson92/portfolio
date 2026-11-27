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
| Tailwind CSS | 4.3.5 (`tailwindcss`, `@tailwindcss/postcss`, `postcss` 8.5.33) | Token-only: default theme off, theme generated from tokens, Preflight on (Step 8.1). Setup and rules: `docs/tokens.md` → Tailwind. |


## Node version (항상 `.nvmrc` 버전으로)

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

## 개발 서버 (Dev servers)

`npm run dev` (3000), `npm run storybook` (6006) and any other long-running server.

1. 세션을 마치기 전에 이 세션에서 켠 개발 서버를 끄고, 리뷰 요약에 정리한 포트를 적는다. (Before ending a session, stop the dev servers this session started and list the ports in the review summary.)
2. 켤 때만 읽는 설정(`postcss.config.mjs`, `.storybook/`, `next.config`, 폰트, 토큰·테마 생성 설정, 패키지 설치)이 바뀌면 서버를 다시 켜거나, 다시 켜야 한다고 리뷰 요약에 적는다. (When config read only at startup changes, restart the server or say in the review summary that it needs a restart.)
3. 이 세션에서 켜지 않은 프로세스는 끄지 않는다. PID와 명령을 알려주고 사용자에게 맡긴다. (Never stop a process this session didn't start: report its PID and command and leave it to the owner.)
4. 화면에 스타일이 하나도 안 보이면, 코드보다 먼저 서버가 설정 변경 전에 켜졌는지 확인한다. (If no styles show at all, first check whether the server was started before a config change, before looking at the code.)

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
src/app/               Next.js routes, layout.tsx, globals.css (tokens + Tailwind), body.ts (body classes),
                       app-shell.tsx (header, reading controller, Ask), layout-classes.ts (page layout classes)
src/components/{Name}/ Component (Tailwind classes), stories, index.ts; icons.tsx = shared inline icons
src/stories/           Storybook-only docs pages (Foundations/Tokens)
src/styles/tokens.css  GENERATED from tokens/ — never edit
src/styles/tailwind-theme.css  GENERATED Tailwind theme from tokens/ — never edit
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
| `npm run tokens` | `tokens/*.json` → `src/styles/tokens.css` + `src/styles/tailwind-theme.css`, fails on wrong reference direction or a token without a Tailwind mapping | |
| `npm run storybook` | Storybook dev, http://localhost:6006 (+ `/mcp`, `/manifests/components.json`) | `npm run tokens` |
| `npm run build-storybook` | Static Storybook in `storybook-static/` | `npm run tokens` |
| `npm run check` | Builds Storybook, tests the checks, then runs contract, hard-coded values and contrast (`docs/checks.md`) | `npm run build-storybook` |
| `npm run check:ci` | Same without the Storybook build (CI builds it in an earlier step) | |
| `npm run test:checks` | Tests that each check fails when it should (`node --test`) | |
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

`npm run lint`, `npm run typecheck`, `npm run build`, `npm run check`, and the a11y panel for changed stories (`docs/accessibility.md`). CI runs the same on every PR (`docs/checks.md`).
