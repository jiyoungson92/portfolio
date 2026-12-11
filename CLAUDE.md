@AGENTS.md

# Portfolio — AI-ready design system practice (Next.js 16 + tokens + Storybook)

## Core rules (always)

- Code is the source of truth. Figma is a copy built from code.
- Style only with token-only Tailwind classes (`bg-color-background-page`, `px-button-padding-x-md`). The default theme is off; no arbitrary values (`p-[13px]`, `bg-[#333]`) and no hard-coded values (reset-value exceptions and rules: `docs/tokens.md` → Tailwind).
- No new CSS Modules. CSS files only for `globals.css` and what Tailwind can't express (keyframes and the like).
- Components and pages use semantic and component tokens only. No primitive classes (`bg-color-warm-900`, `gap-space-4`); stories are the exception.
- Change tokens only in `tokens/*.json` and build with `npm run tokens`. Never edit the generated files `src/styles/tokens.css` and `src/styles/tailwind-theme.css`.
- Never commit NDA content (the repository is public: `docs/decisions.md`, `docs/public-repo.md`).
- **Language:** everything in the repository and on GitHub is in English: docs, README, code, comments, script output, commit messages, PR titles and descriptions. Chat replies follow the owner's language.
- Always run commands with the Node version in `.nvmrc`: `source ~/.nvm/nvm.sh && nvm use >/dev/null && <command>` (`docs/architecture.md`).
- The session that starts a dev server cleans it up. Restart it when a setting it reads at startup changes. Details: `docs/architecture.md`.
- Never work on main directly. Work and commit on a branch. **Push, PR and merge only after the owner confirms** (`docs/branching.md`).
- When running git commands in a row, stop as soon as one fails: chain them with `&&` (or `set -e`), never `;` or separate lines, and resolve a failed merge or rebase before going on. `npm run check` fails on leftover conflict markers (`docs/checks.md`).
- Before UI work, check existing components with the Storybook MCP first (`npm run storybook` → `storybook` MCP).
- Don't invent what hasn't been decided; ask. Record guesses, inventions and things you couldn't do in `gaps.md` as a table (what / why / question).
- When a deferred decision's review time comes, ask before starting the work (`docs/decisions.md`).

## What to read for each kind of task

| Task | Read |
| --- | --- |
| Add a component, or a variant, size or state | Don't build it directly; tell the owner to run `/add-component <Name> <new \| variant name>` (only the owner can run it). Procedure: `.claude/skills/add-component/SKILL.md` |
| Add or name tokens (color, spacing, type, …) | `docs/naming.md`, `docs/tokens.md` (for colors also the contrast rules in `docs/accessibility.md`) |
| Write styles (Tailwind classes, token → class name) | `docs/tokens.md` → Tailwind |
| Contrast, focus, touch targets, keyboard | `docs/accessibility.md` |
| States: hover, focus, disabled, … | `docs/states.md` |
| Page layout, grid, widths | `docs/layout.md` |
| Copy, content, metadata, content schema (Keystatic) | `docs/content.md` |
| Shapes and patterns (decorative Shape, Pattern) | `docs/shapes.md` |
| Animation, transitions | `docs/motion.md` |
| Folder structure, stack and versions, npm scripts, checks | `docs/architecture.md` |
| Next.js code (routes, pages, config) | `AGENTS.md` (bundled Next.js docs first), `docs/architecture.md` |
| Checks and CI (contract, hard-coded values, contrast, CSS variable references, content, conflict markers, secret scan) | `docs/checks.md`. Run `npm run check`; for a summary the owner runs `/sync-check` |
| Confirm nothing changed on screen (refactor, reset, style setup) | `docs/checks.md` → Before/after comparison (`npm run compare`) |
| Figma work (code → Figma sync, export plugin) | `docs/figma.md` (write only the Library, never Playground, MCP call budget) |
| Branches, commits, PRs | `docs/branching.md` |
| Public repository, secret scanning, GitHub settings | `docs/public-repo.md` |
| Deferred and resolved decisions | `docs/decisions.md` |
| Open questions / past questions | `gaps.md` / `docs/gaps-archive.md` |

## Review summary format (when a task is done)

Used in chat (owner's language) and in PR descriptions (English).

1. **Results**: what was installed or changed (with versions), check results (build, lint, type check, other checks)
2. **Changes from the plan**: what, and why
3. **Decisions needed**: only open items in `gaps.md`, as questions
4. **For the owner to check**: URLs to open in the browser and what to look for. When a protected (NDA) case is added or changed: confirm its title is already public or fine to be public (a human check, `docs/content.md` → Protected)
