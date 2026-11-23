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

## Sync

```bash
node scripts/figma-sync/build-sync.mjs            # first sync
node scripts/figma-sync/build-sync.mjs --replace  # rebuild existing Library components
```

Generates `scripts/figma-sync/out/variables.js` and `components.js` from `tokens/*.json` and component JSDoc. Pass each file's content to `use_figma` (after `create_session`), variables first. The templates are in `scripts/figma-sync/figma/`.

- Variables are upserted by name (safe to re-run). Components refuse to overwrite existing ones unless `--replace`.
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

What can't be expressed in Figma is listed, with reasons, in `checks/known-differences.json`. `npm run check` compares code and Figma and ignores only those entries (`docs/checks.md`).

## Export plugin

`figma-plugin/` exports the file's variables and components as JSON for `manifests/figma-manifest.json` (Step 7 contract). Loading and running it: `docs/architecture.md`.
