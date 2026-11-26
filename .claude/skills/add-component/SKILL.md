---
name: add-component
description: Add a new UI component, or add a variant, size or state to an existing component (e.g. "add a ghost variant to Button", "create a Badge component"). Covers tokens, component code, Storybook stories, a11y and manifest checks, docs, gaps.md and the review summary.
argument-hint: "[ComponentName] [new | variant NAME | size NAME | state NAME]"
disable-model-invocation: true
---

# Add a component or extend one

Request: $ARGUMENTS

Follow every step in order. Rules are in the linked docs; don't restate or change them here. If something is not decided (layout, content, motion, a new state type), **stop and ask** instead of inventing it.

## 0. Decide the path

- **New component** — nothing in Storybook covers this need.
- **Extend** — an existing component covers it; add a variant, size or state instead of a new component.

If the request is unclear about which, ask.

## 1. Read the rules

Read all of these (this list is the single reading list for component work):
- `docs/components.md`, `docs/naming.md`, `docs/tokens.md`, `docs/states.md`, `docs/accessibility.md`, `docs/motion.md`
- `AGENTS.md` before writing Next.js-specific code
- `docs/decisions.md` (ask first if a deferred decision is due) and `gaps.md` (open questions)

The look of a new variant or state (colors, hover behaviour) is a design decision: if the request doesn't specify it, ask.

## 2. Check existing components (Storybook MCP)

Start Storybook if it isn't running (`npm run storybook`), then use the `storybook` MCP tools:
- `docs-list` → what exists. `docs-show <id>` → description, props, stories of the closest component.
- `stories-find-by-component` → existing stories to extend.
If the MCP server is unavailable, read `http://localhost:6006/manifests/components.json` and the component files instead, and note it in the summary.

## 3. Tokens

- Put component tokens in `tokens/component/{name}.json`. Naming, reference direction and which combinations to create: `docs/naming.md` and `docs/tokens.md`. Add a semantic token only if no existing role fits.
- Record created and left-out color combinations in the table in `docs/components.md`.
- New or changed semantic colors: they must keep their rule in `checks/contrast-pairs.json`; a new color role that is used as text or a boundary gets a rule there. `npm run check` verifies it.
- Run `npm run tokens`; the reference check must pass.

## 4. Component code

- **New:** `src/components/{Name}/` with `{Name}.tsx`, `index.ts` (export the component and its types). No CSS file.
- Props type `{Name}Props` (exported) with a JSDoc line per prop; named unions for variants/sizes.
- JSDoc **directly above** `export function {Name}`: what it is, **Use when**, **Don't use when**, and `@import import { {Name} } from "@/components/{Name}";`.
- Native elements first, `type="button"` default for buttons, `className` passthrough via `cx`.
- Styles: token-only Tailwind classes, written out in full in maps keyed by prop value (`docs/tokens.md` → Tailwind; no arbitrary values), plus `docs/states.md` (states, transitions) and `docs/accessibility.md` (focus ring, touch targets).
- **Extend:** add the union member, its entry in the class map (key = prop value) and tokens; don't change existing variants' look unless asked.

## 5. Stories

`src/components/{Name}/{Name}.stories.tsx` (`title: "Components/{Name}"`, `component` set). Cover every variant × size × state (how to force states: `docs/states.md`): one story per variant, `Disabled`, `Hover`, `FocusVisible`, and an all-states grid like Button's `AllStates`. **Extend:** add the new variant to every existing grid and control.

## 6. Verify

- Accessibility checks from `docs/accessibility.md` → "Checking" (a11y panel, keyboard).
- Manifest (`/manifests/components.json` or MCP `docs-show`): correct `import` path, all props with descriptions, new stories listed.
- `npm run lint`, `npm run typecheck`, `npm run build`, and `npm run check` (builds Storybook; contract, hard-coded values, contrast). A contract failure for the new component is expected until Figma is synced: report it, don't hide it.

## 7. Docs and gaps

- `docs/components.md`: API table, color-combination table.
- `docs/states.md` / `docs/accessibility.md` only if a rule or result changed.
- `gaps.md`: everything guessed, invented or not done (what / why / question).

## 8. Finish

Commit on the work branch (`docs/branching.md`). Don't push or open a PR unless asked. End with the review summary format from `CLAUDE.md`.
