# Figma

Code is the source of truth; Figma is a copy built from code. Direction is always **code → Figma**.

## File

[Portfolio-DS](https://www.figma.com/design/ePLcibJhSHXKaxdAgKdTXS/Portfolio-DS) (fileKey `ePLcibJhSHXKaxdAgKdTXS`), owner's **personal** Figma account (Starter plan).

| Page | Purpose | Who writes |
| --- | --- | --- |
| **Library** | Variables and components synced from code | Only the sync (MCP `use_figma`), never edited by hand. Fix things in code and sync again. |
| **Playground** | Experiments | People only. The sync never reads or writes it. |

## Connection

- Official Figma MCP server via the Claude Code plugin `figma@claude-plugins-official` (user scope). The owner signs in with the **personal** account.
- Before any Figma work, call `whoami` and confirm the personal account and plan. Stop if it's the work account.
- **Keep the claude.ai Figma connector off for this project.** It may be signed in with the work (company) account; using only the plugin's server keeps personal and company accounts from mixing (회사 계정과 섞이지 않게).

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

**November 2026 so far:** 19 calls: `whoami` 5 (exempt), `create_session` 5, `use_figma` 9. If `create_session` and `use_figma` count: **14 of 20 used, 6 left**. If they don't: 0 used. Plan with the first number until Figma says otherwise (a rate-limit error, or `whoami` after hitting it).

## Sync

```bash
node scripts/figma-sync/build-sync.mjs            # first sync
node scripts/figma-sync/build-sync.mjs --replace  # rebuild existing Library components
```

Generates `scripts/figma-sync/out/variables.js`, `components.js`, `shapes.js`, `text.js`, `extend.js` and `variables-extend.js` from `tokens/*.json`, component JSDoc and `Shape/shapes.ts`. Pass a file's content to `use_figma` (after `create_session`), variables first. The templates are in `scripts/figma-sync/figma/`.

| Change in code | Calls (after `whoami` + `create_session`) |
| --- | --- |
| Token values only (colors, sizes; Shape colors follow `color/shape/*`) | `variables.js` |
| Fonts or letter spacing | `variables.js` + `text.js` (updates text layers in place) |
| Component structure (props, variants, layers) | `variables.js` + `components.js --replace` (rebuilds; instances outside Library lose their main component) |
| New variants of existing components, or new components (keeps every existing component and instance) | `variables-extend.js` (one call: variables, then `extend.js`). Add the new variant or component to `extend.figma.js` first. |

- Variables are upserted by name (safe to re-run), then variables in Primitive and Semantic that are no longer in code are **deleted** (returned as `deleted`). Pruning is skipped if any alias fails.
- `extend.js` adds variants by cloning a sibling variant inside the existing set and creates components that don't exist yet; it skips anything already there, so it is safe to re-run. Prefer it over `--replace`.
- `use_figma` accepts at most 50,000 characters; the generator fails if `variables-extend.js` is longer (then run `variables.js` and `extend.js` as two calls).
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
