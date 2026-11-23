# Naming rules

## Token paths

- Dot-separated, lowercase, kebab-case inside a segment: `color.text.on-interactive`.
- CSS variable = path in kebab-case with `--`: `color.text.on-interactive` → `--color-text-on-interactive`.
- Names describe the **role**, never the value (`text.secondary`, not `text.gray`).

| Tier | Pattern | Example |
| --- | --- | --- |
| Primitive | `{category}.{scale}` | `color.gray.900`, `space.4`, `radius.md`, `size.44` |
| Semantic | `{category}.{role}.{variant}` | `color.background.surface`, `space.control.padding-x.md`, `radius.container` |
| Component | `{component}.{…}` (see below) | `button.primary.background.hover`, `card.padding` |

## Semantic meaning rules

Some semantic names carry a promise that new values must keep:

| Token | Rule |
| --- | --- |
| `color.border.strong` | For UI boundaries (e.g. control outlines). At least **3:1** against the backgrounds it sits on (`background.page`, `surface`, `subtle`). |
| `color.border.subtle` | Decorative dividers only. No contrast requirement, so never use it as the only cue for a control's boundary. |
| `color.text.primary` / `text.secondary` / `interactive.*` (as text) | At least **4.5:1** against `background.page`, `surface` and `subtle`. |
| `color.accent.default` | accent.default는 page, surface, subtle 위에서 4.5:1 이상 (at least **4.5:1** on `background.page`, `surface` and `subtle`), so it can be used as normal-size text. |
| `color.text.disabled` | Labels of disabled controls. Exempt from contrast rules, but keep it readable. |
| `color.focus.ring` | At least **3:1** against every background it can appear on. |

## Reference direction

Reference direction is fixed and checked by `npm run tokens`:
**component → semantic → primitive**. A semantic token may only reference a primitive, and a component token may only reference a semantic token.

## Component tokens

### Colors with variants and states: `{component}.{variant}.{property}.{state}`

| Segment | Allowed values |
| --- | --- |
| `variant` | The component's variants, e.g. `primary`, `secondary` |
| `property` | `background`, `text`, `border` |
| `state` | `default`, `hover`, `disabled` (more later if needed, e.g. `active`) |

Example: `button.secondary.border.hover` → `--button-secondary-border-hover`.

- Every variant uses the **same structure**.
- Only create combinations a component actually uses. Combinations that are left out are listed with a reason in `docs/components.md`.

### Everything else: `{component}.{property}` or `{component}.{property}.{size}`

Examples: `button.radius`, `button.min-height.md`, `card.padding`, `heading.size.title-lg`, `text.color.secondary`.

## Components

- Folder: `src/components/{Name}/` with `{Name}.tsx`, `{Name}.module.css` and `index.ts`.
- Component and file names use PascalCase. Props types are `{Name}Props`, plus named unions such as `ButtonVariant`.
- CSS Module class names match prop values (`.primary`, `.sm`, `.title-lg`).
