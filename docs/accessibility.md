# Accessibility

Target: WCAG 2.2 AA. These are the rules; every other doc links here (contrast numbers: `checks/contrast-pairs.json`).

## Color contrast

Thresholds (text 4.5:1, large text 3:1, non-text 3:1), the token meaning rules (e.g. `border.strong`, `accent.default`) and exempt pairs (disabled, decorative) live in one file: [`checks/contrast-pairs.json`](../checks/contrast-pairs.json). Any new value for a semantic color must keep its rule.

`npm run check` calculates every pair from the resolved tokens and fails below the threshold (light mode for now). How to read and change it: `docs/checks.md`.

- **글자에 쓰는 색은 대비 검사를 통과한 것만.** (Only colors that pass a text rule in `checks/contrast-pairs.json` may be used for text.) If a new value fails, don't lower the threshold: give the color a different role, or ask.
- **`color.shape.*`는 장식이라 글자 대비 기준을 적용하지 않는다.** (Shape colors are decorative and exempt from text contrast.) They are calculated and reported as `exempt`, never fail, and must never be used for text or UI boundaries. Vermilion (3.55:1 on page) and lemon (1.44:1) would fail as text; ultramarine reaches text contrast only through its own roles (`accent.default`, `interactive.hover`, `focus.ring`).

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

## Decorative interactions

- **장식 쉐입의 클릭·호버 인터랙션은 정보나 기능이 없는 즐거움일 때만 마우스·터치 전용으로 둔다. 기능이 붙으면 반드시 button으로 바꾼다.** (Clicks and hovers on decorative shapes may be mouse/touch-only only when they are pure delight with no information or function. As soon as they do something, they must become a `<button>`.)
- Mouse/touch-only shapes stay `aria-hidden`, are not focusable and are not in the Tab order. Example: `Shape` with `playful` (`docs/shapes.md`).

## Keyboard and semantics

- Use native elements first: `<button>` for actions, `<a>` / `next/link` for navigation. Don't put click handlers on `div`s.
- Everything interactive is reachable with Tab in visual order. Disabled controls use the native `disabled` attribute and are skipped by Tab.
- Headings follow the document outline (one `h1` per page, no skipped levels). Visual size is separate (`Heading` `size`).
- Every meaningful image needs alt text; decorative images use `alt=""` or `aria-hidden`.

## Checking

- **Stories:** Storybook addon-a11y runs axe on every story (Accessibility panel). New or changed stories must show 0 violations, including hover and focus stories. It does not check docs pages (e.g. Foundations/Tokens).
- **Keyboard:** Tab through the changed component in Storybook or the app and confirm the focus ring and order.
- **Token contrast:** `npm run check` (`docs/checks.md`).
- Record results in the PR summary. Old results are in `docs/gaps-archive.md`.
