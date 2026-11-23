# Accessibility

Target: WCAG 2.2 AA. These are the rules; every other doc links here.

## Color contrast

| Use | Minimum |
| --- | --- |
| Normal text | **4.5:1** |
| Large text (≥ 24px, or ≥ 18.66px bold) | **3:1** |
| UI boundaries (control borders) and focus rings | **3:1** against adjacent colors |
| Disabled controls | Exempt (keep them readable anyway) |
| Decorative borders and dividers | No requirement, but never the only cue for a control's boundary |

### Token meaning rules

These semantic tokens promise a contrast level. Any new value must keep it. "Backgrounds" means `color.background.page`, `surface` and `subtle`.

| Token | Rule |
| --- | --- |
| `color.text.primary`, `color.text.secondary` | ≥ 4.5:1 on all backgrounds |
| `color.interactive.*` used as text (not `disabled`) | ≥ 4.5:1 on all backgrounds |
| `color.accent.default` | ≥ 4.5:1 on all backgrounds (accent.default는 page, surface, subtle 위에서 4.5:1 이상), so it works as normal-size text |
| `color.text.on-interactive` | ≥ 4.5:1 on `interactive.default` and `interactive.hover` |
| `color.border.strong` | For UI boundaries. ≥ 3:1 on all backgrounds (border.strong은 UI 경계용, 배경 대비 3:1 이상) |
| `color.border.subtle` | Decorative only |
| `color.focus.ring` | ≥ 3:1 on every background it can appear on |
| `color.text.disabled` | Disabled labels. Exempt, but readable |

### Current results (light mode, temporary values)

Calculated with the WCAG relative-luminance formula from the token hex values (last update: Step 4). Dark mode is not checked: dark values are a copy of light. Recalculate whenever a color token changes. A script for this is a Step 7 candidate (`docs/decisions.md`).

| Kind | Foreground | Background | Ratio | Needed | Result | Used for |
| --- | --- | --- | --- | --- | --- | --- |
| text | `text.primary` (#171717) | `page` / `surface` / `subtle` | 17.93 / 16.73 / 15.31 | 4.5:1 | ✓ pass | Body text, headings |
| text | `text.secondary` (#5c5c5c) | `page` / `surface` / `subtle` | 6.69 / 6.24 / 5.71 | 4.5:1 | ✓ pass | Text tone=secondary |
| text | `interactive.default` (#2f5bb3) | `page` / `surface` / `subtle` | 6.43 / 6.00 / 5.49 | 4.5:1 | ✓ pass | Secondary button label |
| text | `interactive.hover` (#24478c) | `page` / `surface` / `subtle` | 8.92 / 8.32 / 7.62 | 4.5:1 | ✓ pass | Secondary button hover label |
| text | `accent.default` (#2f5bb3, now `blue.600`) | `page` / `surface` / `subtle` | 6.43 / 6.00 / 5.49 | 4.5:1 | ✓ pass (was 4.74 / 4.42 / 4.05 with `blue.500`) | Accent as text |
| text | `text.on-interactive` (#ffffff) | `interactive.default` / `interactive.hover` | 6.43 / 8.92 | 4.5:1 | ✓ pass | Primary button label |
| non-text | `focus.ring` (#3b6fd6) | `page` / `surface` / `subtle` | 4.74 / 4.42 / 4.05 | 3:1 | ✓ pass | Focus ring |
| non-text | `border.strong` (#808080) | `page` / `surface` / `subtle` | 3.95 / 3.69 / 3.37 | 3:1 | ✓ pass (was 2.52 with gray.400) | UI boundaries |
| non-text | `interactive.default` (#2f5bb3) | `page` / `surface` / `subtle` | 6.43 / 6.00 / 5.49 | 3:1 | ✓ pass | Secondary button border |
| non-text | `interactive.hover` (#24478c) | `subtle` | 7.62 | 3:1 | ✓ pass | Secondary button border, hover |
| decorative | `border.subtle` (#e0e0e0) | `surface` | 1.23 | — | decorative (no requirement) | Card border |
| disabled | `text.disabled` (#5c5c5c) | `interactive.disabled` | 3.96 | — | exempt | Primary disabled label |
| disabled | `interactive.disabled` (#c7c7c7) | `page` | 1.69 | — | exempt | Secondary disabled label and border |

## Focus

- Every interactive element shows a visible focus ring on `:focus-visible`: `outline` in `color.focus.ring`, `focus.ring.width` (2px) thick, `focus.ring.offset` (2px) away from the element.
- Never remove an outline without an equally visible replacement.
- Focus does not change the element's colors; only the ring is added (`docs/states.md`).

## Touch targets

| Size | Minimum height | Basis |
| --- | --- | --- |
| `md` (default) | **44px** | WCAG 2.5.5 Target Size (Enhanced) and Apple HIG: 44 × 44px. Use md for primary actions and on touch screens. |
| `sm` | **32px** | Dense layouts only. Above the 24 × 24px of WCAG 2.5.8 (AA). Keep space between sm targets. |

Tokens: `size.control.min-height.{sm,md}` (px, not rem).

## Reduced motion

- **`prefers-reduced-motion: reduce`일 때 꼭 필요하지 않은 모션은 끈다.** (When the user prefers reduced motion, turn off motion that isn't essential.)
- **What to turn off:** 모션 감소 설정에서 끄는 건 움직임 (위치, 크기, 회전 변화). 색이나 투명도 전환은 유지. (Under reduced motion, turn off movement: changes in position, size or rotation. Keep color and opacity transitions, such as the Button hover color change.)
- Concrete motion values are not decided yet (`docs/motion.md`).

## Keyboard and semantics

- Use native elements first: `<button>` for actions, `<a>` / `next/link` for navigation. Don't put click handlers on `div`s.
- Everything interactive is reachable with Tab in visual order. Disabled controls use the native `disabled` attribute and are skipped by Tab.
- Headings follow the document outline (one `h1` per page, no skipped levels). Visual size is separate (`Heading` `size`).
- Every meaningful image needs alt text; decorative images use `alt=""` or `aria-hidden`.

## Checking

- **Stories:** Storybook addon-a11y runs axe on every story (Accessibility panel). New or changed stories must show 0 violations, including hover and focus stories. It does not check docs pages (e.g. Foundations/Tokens).
- **Keyboard:** Tab through the changed component in Storybook or the app and confirm the focus ring and order.
- Record results in the PR summary. Old results are in `docs/gaps-archive.md`.
