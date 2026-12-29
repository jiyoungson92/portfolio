# Figma

Code is the source of truth; Figma is a copy built from code. Direction is always **code → Figma**.

## File

[Portfolio-DS](https://www.figma.com/design/ePLcibJhSHXKaxdAgKdTXS/Portfolio-DS) (fileKey `ePLcibJhSHXKaxdAgKdTXS`), owner's **personal** Figma account (Starter plan).

| Page | Purpose | Who writes |
| --- | --- | --- |
| **Library** | Variables and components synced from code | Only the sync (MCP `use_figma`), never edited by hand. Fix things in code and sync again. |
| **Playground** | Experiments | People only. The sync never writes it; the guard only reads it to find instances of variants about to be removed. |

**Never edit the Library by hand. Experiment in Playground, and ask for the change in code; the sync then brings it to the Library.**

## Connection

- Official Figma MCP server via the Claude Code plugin `figma@claude-plugins-official` (user scope). The owner signs in with the **personal** account.
- Before any Figma work, call `whoami` and confirm the personal account and plan. Stop if it's the work account.
- **Keep the claude.ai Figma connector off for this project.** It may be signed in with the work (company) account; using only the plugin's server keeps personal and company accounts from mixing.

## Call budget (Starter plan)

- About **20 MCP read calls per month**; whether write calls count is unknown, so count every call.
- Batch work: one `use_figma` call for all variables, one for all components (each returns its own audit and screenshots).
- Count calls per session and report them in the review summary. Stop and ask when a task would go past ~10 calls.
- Record every MCP call in the call log below, in the same commit as the work.

### What counts (official)

[Rate limits & access](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/), read 2026-11-27: Starter plan and View/Collab seats get **up to 20 tool calls per month**. "Rate limits apply to tools that read data from Figma. Some tools are exempt, including tools that write to Figma files", named examples: `whoami`, `create_new_file`, `generate_figma_design`, `add_code_connect_map`. `use_figma` and `create_session` are **not named**. When the month resets is not stated.

| Tool | Counts toward the limit? |
| --- | --- |
| `whoami` | No (named exempt) |
| `create_session` | Unknown (not named) |
| `use_figma` | Unknown (a write tool, so probably exempt, but not named; a read-only script reads data) |
| `get_*`, `search_design_system`, `get_libraries` | Yes (read tools) |

### Call log

Times are Helsinki time. Sources: Claude Code session logs (`~/.claude/projects/…`) for past calls.

| Date | Time | Tool | What | Counts? |
| --- | --- | --- | --- | --- |
| 2026-11-23 | 23:35 | `whoami` | Account check | No |
| 2026-11-23 | 23:35 | `create_session` | First sync | Unknown |
| 2026-11-23 | 23:37 | `use_figma` | Variables (first sync) | Unknown |
| 2026-11-23 | 23:39 | `use_figma` | Button, Heading, Text, Card | Unknown |
| 2026-11-23 | 23:40 | `use_figma` | Read-only check of stroke-weight bindings | Unknown (read script) |
| 2026-11-26 | 00:12 | `whoami` | Account check | No |
| 2026-11-26 | 00:12 | `create_session` | Shapes and playful motion | Unknown |
| 2026-11-26 | 00:13 | `use_figma` | Variables (shape colors, motion) | Unknown |
| 2026-11-26 | 00:14 | `use_figma` | Shape component set | Unknown |
| 2026-11-26 | 00:42 | `whoami` | Account check | No |
| 2026-11-26 | 00:42 | `create_session` | Final style | Unknown |
| 2026-11-26 | 00:44 | `use_figma` | Variables (final style) | Unknown |
| 2026-11-26 | ~00:45 | `use_figma` | Fonts and letter spacing (`text.js`); exact time not in the log | Unknown |
| 2026-11-26 | 01:04 | `whoami` | Account check | No |
| 2026-11-26 | 01:04 | `create_session` | Pill radius and motion values | Unknown |
| 2026-11-26 | 01:04 | `use_figma` | Three variable values | Unknown |
| 2026-11-27 | | `whoami` | Account check (Step 8.1) | No |
| 2026-11-27 | | `create_session` | Step 8.1 sync | Unknown |
| 2026-11-27 | | `use_figma` | `variables-extend.js`: variables + Heading/Button in place + 4 new components | Unknown |
| 2026-12-02 | ~22:05 | `whoami` | Account check (Step 8.1 cleanup) | No |
| 2026-12-02 | ~22:05 | `create_session` | Heading sizes and ReadingController cleanup | Unknown |
| 2026-12-02 | ~22:07 | `use_figma` | `guard-variables.js`: guard (0 of 9 instances use removed variants) + variables (1 created, 159 updated, 0 deleted) | Unknown |
| 2026-12-02 | ~22:09 | `use_figma` | `guard-extend.js`: guard + Heading renamed/removed in place (5 sizes), ReadingController one state-only set | Unknown |
| 2026-12-29 | ~13:50 | `whoami` | Account check (home page capture) | No |
| 2026-12-29 | ~13:50 | `create_new_file` | New file "Portfolio Home – Playground" (owner's request, not Portfolio-DS) | No |
| 2026-12-29 | ~13:51 | `create_session` | Home page capture | Unknown |
| 2026-12-29 | ~13:52 | `generate_figma_design` ×3 | Home page at 1440px from the local dev server (1 start + 2 status polls) | No |

**November 2026:** 19 calls: `whoami` 5 (exempt), `create_session` 5, `use_figma` 9. If `create_session` and `use_figma` count: 14 of 20.

**December 2026 so far:** 10 calls: `whoami` 2, `create_new_file` 1 and `generate_figma_design` 3 (all exempt), `create_session` 2, `use_figma` 2. When the monthly limit resets is not stated, so it is unknown whether November's count carries over. Worst case (no reset, both kinds count): **18 of 20 used, 2 left**. If it reset on December 1: 4 of 20. Plan with the worst case until Figma says otherwise (a rate-limit error, or `whoami` after hitting it).

## Home page capture (outside the sync)

[Portfolio Home – Playground](https://www.figma.com/design/2i5F3OpZyJEIdmMjzAsPxX) is a separate file in the owner's personal team, for the owner to experiment in. It holds a `generate_figma_design` capture of the home page (raw frames, not Library components or variables), so the Library-only rule above does not apply to it, and the sync never reads or writes it. The capture script was injected only in the browser, not added to the code.

## Sync

```bash
node scripts/figma-sync/build-sync.mjs            # first sync
node scripts/figma-sync/build-sync.mjs --replace  # rebuild existing Library components
```

Generates `scripts/figma-sync/out/variables.js`, `components.js`, `shapes.js`, `text.js`, `extend.js`, `guard.js` and either `variables-extend.js` or `guard-variables.js` + `guard-extend.js` from `tokens/*.json`, component JSDoc and `Shape/shapes.ts`. Pass a file's content to `use_figma` (after `create_session`), variables first. The templates are in `scripts/figma-sync/figma/`.

| Change in code | Calls (after `whoami` + `create_session`) |
| --- | --- |
| Token values only (colors, sizes; Shape colors follow `color/shape/*`) | `variables.js` |
| Fonts or letter spacing | `variables.js` + `text.js` (updates text layers in place) |
| Component structure (props, variants, layers) | `variables.js` + `components.js --replace` (rebuilds; instances outside Library lose their main component) |
| New, renamed or removed variants of existing components, or new components (keeps every existing component and instance) | `variables-extend.js` (one call: guard, variables, `extend.js`), or `guard-variables.js` then `guard-extend.js` when that is over the limit (the generator says which). Add the change to `extend.figma.js` and its data in `build-sync.mjs` first. |

- Variables are upserted by name (safe to re-run), then variables in Primitive and Semantic that are no longer in code are **deleted** (returned as `deleted`). Pruning is skipped if any alias fails.
- `extend.js` adds variants by cloning a sibling variant inside the existing set, renames variants (instances stay linked), removes variants the code no longer has, and creates components that don't exist yet; it skips anything already there, so it is safe to re-run. Prefer it over `--replace`.
- **Guard before removing:** `guard.js` (read-only) runs first in every generated call. It lists every instance in the file, Playground included, whose main component is a variant about to be removed. If there is one, the call returns `stopped` with the list and **changes nothing**; the owner decides first (swap those instances, or keep the variant).
- `use_figma` accepts at most 50,000 characters. When `variables-extend.js` would be longer, the generator writes `guard-variables.js` and `guard-extend.js` instead (2 calls, each starts with the guard). Same alias in light and dark is sent once.
- Components refuse to overwrite existing ones unless `--replace`. Prefer `text.js` for font changes: it keeps the components (and their instances) and stops before changing anything if a font is missing.
- Fonts: the primitive `font.family.<key>` names the Figma family (`bricolage-grotesque` → "Bricolage Grotesque"), the weight picks the style (400 Regular, 600 Semi Bold, 700 Bold), and letter spacing is converted from em to percent.
- The components call returns `unbound` (visual values not bound to a variable). It must be empty except for the known gaps below.

## Code ↔ Figma mapping

| Code | Figma |
| --- | --- |
| Token path `color.text.primary` | Variable `color/text/primary` (rule: `docs/naming.md`) |
| Primitive tokens | Collection **Primitive**, mode `value`, hidden from pickers (no scopes) |
| Semantic tokens | Collection **Semantic**, aliases to Primitive, scoped by role. Mode `light` only on the Starter plan (the sync tries `dark` and reports if it fails) |
| Component tokens (`tokens/component/`) | Not variables. Layers bind to the semantic variable the component token points to. |
| CSS variable `--color-text-primary` | Variable code syntax (WEB) `var(--color-text-primary)` |
| Component name, prop names and values | Same names: `variant=primary`, `size=md`, `tone=secondary`, … |
| `children` (text content) | TEXT property `children` |
| CSS states (`:hover`, `:focus-visible`, `:disabled`) | Button variant property `state` |
| JSDoc above the component | Component description |
| `font.family.*` (next/font variable + fallbacks) | Same family on text layers; variables not bound (`checks/known-differences.json`) |
| Letter spacing in em (`heading.letter-spacing.*`) | Text letter spacing in percent (−0.03em → −3%) |

- **Not variables:** shadow tokens (`shadow.*`) are effect styles in Figma, not variables; the sync skips them and the contract reports them as a known difference. Fluid font sizes sync their largest size (Figma can't `clamp()`). Breakpoints, column counts and the card-grid rule are layout code.

What can't be expressed in Figma is listed, with reasons, in `checks/known-differences.json`. `npm run check` compares code and Figma and ignores only those entries (`docs/checks.md`).

## Export plugin

`figma-plugin/` exports the file's variables and components as JSON for `manifests/figma-manifest.json` (Step 7 contract). Loading and running it: `docs/architecture.md`.
