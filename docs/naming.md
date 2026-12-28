# Naming rules

## Token paths

- Dot-separated, lowercase, kebab-case inside a segment: `color.text.on-interactive`.
- CSS variable = path in kebab-case with `--`: `color.text.on-interactive` → `--color-text-on-interactive`.
- **Figma variable = path with `/` instead of `.`**: `color.text.primary` → `color/text/primary` (Figma shows `/` as groups). Segments are not renamed, so `space.control.padding-x.md` → `space/control/padding-x/md`. Collections: `Primitive`, `Semantic` (`docs/figma.md`).
- Names describe the **role**, never the value (`text.secondary`, not `text.gray`).

| Tier | Pattern | Example |
| --- | --- | --- |
| Primitive | `{category}.{scale}` | `color.warm.900`, `space.4`, `radius.md`, `size.44` |
| Semantic | `{category}.{role}.{variant}` | `color.background.surface`, `space.control.padding-x.md`, `radius.container` |
| Component | `{component}.{…}` (see below) | `button.primary.background.hover`, `card.padding` |

**Primitive names follow one known scale per kind** (owner, 8.4a). Pick the next name from that kind's scale; never a mood or role word (`cozy` was renamed for this reason). If a value falls between two names of a word scale, ask before adding a name.

| Kind | Scale | Examples |
| --- | --- | --- |
| Color | hue + lightness steps 50–900 (Tailwind-style); see-through colors by opacity % | `color.warm.900`, `color.overlay.40` |
| Space | Tailwind spacing steps (step × 4px) | `space.4` (16px), `space.18` (72px) |
| Font size | hundreds, small to large (in-between steps like 350, 650) | `font.size.300` (16px), `font.size.600` (24px) |
| Line height | Tailwind leading words, tight to loose: tight, snug, normal, relaxed | `font.line-height.normal` |
| Letter spacing | words, tightest to widest: tighter, tight, snug, normal, wide | `font.letter-spacing.tight` |
| Font weight | CSS weight names | `font.weight.semibold` |
| Radius | t-shirt sizes, plus `pill` | `radius.md` |
| Motion duration | words, short to long | `motion.duration.medium` |
| Sizes and plain measures (size, border width, blur, measure, percent, angle, ratio, column, breakpoint) | the value itself | `size.44`, `measure.40`, `ratio.16-10` |

## Tailwind classes

- **Class = Tailwind utility + the full token name** (dots → dashes): `color.text.primary` → `text-color-text-primary`, `button.padding-x.md` → `px-button-padding-x-md`. The mapping is in `docs/tokens.md` → Tailwind.
- **No aliases or short names** (no `text-primary` for `text-color-text-primary`). Why: one naming system. Token path, CSS variable, Figma variable and Tailwind class all carry the same name, so any class can be traced to its token (and back) without a lookup table, and a short alias could never clash with a token's CSS variable (a theme key `--color-text-primary` would overwrite the token variable of the same name). The names are long on purpose.

## Meaning rules

Some semantic names carry a contrast promise (e.g. `border.strong`, `accent.default`). They are listed once, in `checks/contrast-pairs.json` (checked by `npm run check`). Check them before giving a semantic color a new value.

## Reference direction

Reference direction is fixed and checked by `npm run tokens`:
**component → semantic → primitive**. A semantic token may only reference a primitive, and a component token may only reference a semantic token.

## Component tokens

### Colors with variants and states: `{component}.{variant}.{property}.{state}`

| Segment | Allowed values |
| --- | --- |
| `variant` | The component's variants, e.g. `primary`, `secondary` |
| `property` | `background`, `text`, `border` |
| `state` | `default`, `hover`, `disabled` (other states are not decided yet, see `docs/states.md`) |

Example: `button.secondary.border.hover` → `--button-secondary-border-hover`.

- Every variant uses the **same structure**.
- Only create combinations a component actually uses. Combinations that are left out are listed with a reason in `docs/components.md`.

### Everything else: `{component}.{property}` or `{component}.{property}.{size}`

Examples: `button.radius`, `button.min-height.md`, `card.padding`, `heading.size.section`, `text.color.secondary`.

## Components

- Folder: `src/components/{Name}/` with `{Name}.tsx` and `index.ts`. No CSS file; styles are Tailwind classes (`docs/tokens.md` → Tailwind).
- Component and file names use PascalCase. Props types are `{Name}Props`, plus named unions such as `ButtonVariant`.
- Class maps are keyed by prop values (`VARIANT.primary`, `SIZE.sm`, `SIZE.item`) and hold complete Tailwind class names.
- Tailwind classes are the utility + the full token name (`bg-button-primary-background-default`), so a class always names its token.
- Figma components and their properties use the **same names and values** as the code (`Button`, `variant=primary`, `size=md`); text content is the TEXT property `children`.
