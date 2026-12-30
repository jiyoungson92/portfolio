# States

How interactive components look and behave in each state. Token names for states follow `docs/naming.md`; contrast and focus rules are in `docs/accessibility.md`.

## Decided states

| State | CSS (Tailwind variant) | Rule | Token `state` segment |
| --- | --- | --- | --- |
| Default | — | Resting look | `default` |
| Hover | `:hover:not(:disabled)` (`not-disabled:hover:`; it also matches links, `enabled:` does not) | Must be visibly different from default; never applies to disabled controls. The exact look per variant is a design decision (existing: Button primary → darker fill, secondary → subtle fill + darker border/text; Card `linked` → border in the link hover color, on the hover of the link around it). For a new variant, ask. | `hover` |
| Focus (keyboard) | `:focus-visible` (`focus-visible:`) | Adds the focus ring only; colors stay as they are. No separate `focus` color tokens. | — (ring uses `focus.ring.*`) |
| Disabled | `:disabled` (native attribute, `disabled:`) | Faded colors, `cursor: not-allowed`, skipped by Tab, no hover. | `disabled` |

- Color changes between states transition with the component's `*.transition.*` tokens, which reference `motion.interaction.*` (`docs/motion.md`).
- Which state tokens to create: `docs/naming.md` → Component tokens.
- **Stories must show every state**: hover and focus are forced with `parameters.pseudo` (storybook-addon-pseudo-states), disabled with the prop. See the Button `All States` story.

## Not decided (ask first)

> **Not decided yet. Don't invent it; ask.**

- Active / pressed
- Loading
- Selected / current, beyond the header: spec v3 gives the header a sand pill (`background.subtle`) for both the current page's link (`aria-current="page"`) and the selected reading option (`aria-checked`). Elsewhere not decided.
- Error / invalid (forms)
- Visited links
