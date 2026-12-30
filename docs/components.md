# Components

Component API reference and how to document components in Storybook.
Related: naming `docs/naming.md`, tokens `docs/tokens.md`, states `docs/states.md`, accessibility `docs/accessibility.md`. To add or extend a component, use the `/add-component` skill.

Import with the alias: `import { Button } from "@/components/Button";`

## Button

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"primary" \| "secondary" \| "text" \| "text-inverse" \| "overlay"` | `"primary"` | Overlay (owner, `/add-component Button icon-only`): dark frosted over images and videos, ink at 72% with blur, light label, 88% ink on hover, no disabled look. Others: filled / outlined / underlined label without fill or visible border / the same text button on a dark accent surface (`color.background.accent`, e.g. the hero lake): surface label, lemon on hover, surface focus ring, no disabled look |
| `size` | `"sm" \| "md"` | `"md"` | Touch target: md by default, sm for dense layouts (minimum heights: `docs/accessibility.md`) |
| `iconOnly` | `boolean` | `false` | A circle as wide as the size's min height (32 / 44px), holding one icon (`button.icon-size`, 16px). Needs an `aria-label`. Any variant; in use: overlay `sm` as the video pause/play button inside case videos (owner) |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | Never submits a form by accident. Ignored in link mode |
| `disabled` | `boolean` | `false` | Native attribute. Ignored in link mode (a link has no disabled state) |
| `href` | `string` | — | **Link mode** (owner, after 8.5): renders `<a href>` with the same variant and size look, e.g. the CV PDF. A plain `<a>`, not `next/link` |
| `target`, `rel` | `string` | — | Link mode only, e.g. `target="_blank" rel="noopener"` for a new tab |
| …rest | native `<button>` props | | `onClick`, `aria-*`, `className` (layout only), `ref` |

States: default, hover, focus-visible, disabled (`docs/states.md`); link mode has default, hover and focus-visible. Hover uses `not-disabled:hover:` (`:hover:not(:disabled)`), which also matches links (Tailwind's `enabled:` matches form controls only).

**Link mode in use:** "Download CV ↗" (`src/app/(site)/cv-link.tsx`), only under About → Experience: secondary, `sm`, new tab; the ↗ is decorative and screen readers hear "(opens in a new tab)" (owner, after 8.5).

### Color token combinations (`button.{variant}.{property}.{state}`)

| Token | Created? | Why |
| --- | --- | --- |
| `primary.background.default / hover / disabled` | ✓ | |
| `primary.text.default` | ✓ | |
| `primary.text.disabled` | ✓ | References `color.text.disabled`; white would be unreadable on the gray disabled background |
| `primary.text.hover` | ✗ | The label stays the same color on hover |
| `primary.border.*` | ✗ | The primary border always matches its background (it only keeps both variants the same size), so the CSS reuses `primary.background.*` |
| `secondary.background.default / hover` | ✓ | |
| `secondary.background.disabled` | ✗ | Disabled keeps the default background; only text and border fade |
| `secondary.text.default / hover / disabled` | ✓ | |
| `secondary.border.default / hover / disabled` | ✓ | |
| `text.text.default / hover / disabled` | ✓ | Ink, ultramarine on hover (the spec's link rule), faded when disabled |
| `text.background.*` | ✗ | No fill (`bg-transparent`) |
| `text.border.*` | ✗ | Transparent border, only to keep the same size as the other variants |
| `text-inverse.text.default / hover` | ✓ | Surface label, lemon on hover (spec v3 §3), via `color.interactive.inverse.*`; checked against `color.background.accent` (7.83:1 / 4.96:1) |
| `text-inverse.focus-ring.color` | ✓ | Surface ring (owner, 8.3b) via `color.focus.ring-inverse`: the ultramarine ring would vanish on the lake (7.83:1). Not a `{property}.{state}` color; the only per-variant ring |
| `text-inverse.text.disabled` | ✗ | No disabled look (owner, 8.3b): the variant is only for actions that are never disabled. The `AllStates` grid leaves that cell empty |
| `text-inverse.background.*` / `border.*` | ✗ | No fill; transparent border, as `text` |
| `overlay.background.default / hover` | ✓ | `color.background.inverse-translucent` (ink 72%) / `color.background.inverse-translucent-hover` (ink 88%, new), with `overlay.backdrop-blur` (`blur.translucent`) behind it |
| `overlay.text.default` | ✓ | `color.text.on-interactive`; checked against solid ink (rule `on-inverse-translucent`) |
| `overlay.text.hover` | ✗ | The label stays light; only the background darkens |
| `overlay.*.disabled` | ✗ | No disabled look (not needed yet); the `AllStates` grid leaves that cell empty |
| `overlay.border.*` | ✗ | Transparent border, only to keep the same size as the other variants |

## Heading

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `level` | `1–6` | **required** | Renders `<h1>`–`<h6>` (document structure) |
| `size` | `"hero" \| "page" \| "section" \| "item" \| "small"` | from level | Visual size only. `hero` (display font, fluid 40 → 80px): the one hero sentence. `page` (fluid 40 → 72px): page titles. `section` (fluid 30 → 48px): page section headings. `item` (20px): card, list-item and dialog titles. `small` (18px): small block titles. Fluid sizes grow with the viewport (`docs/layout.md`). |
| …rest | native heading props | | `id`, `className`, `ref` |

Default size per level: 1 → `page`, 2 → `section`, 3 → `item`, 4–6 → `small`. Only the sizes pages use exist (Step 8.1 cleanup: `display-lg` merged into `hero`; `display-md`, `display-sm`, `title-lg` removed; `title-md` → `item`, `title-sm` → `small`).

## Text

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `size` | `"xl" \| "lg" \| "md" \| "sm"` | `"md"` | 24 / 18 / 16 / 14px. Line height 1.25 for `xl` (`text.line-height.xl` → `font.line-height.lead` → `snug`), 1.5 for the rest. `xl` is for one key sentence only: the case outcome and the home How I work sentence; longer intros (About) stay `lg` (owner, 8.4a review) |
| `tone` | `"primary" \| "secondary"` | `"primary"` | Color role |
| `as` | `"p" \| "span"` | `"p"` | |

## Card

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `media` | `ReactNode` | none | Optional image area, edge to edge: at the top (stacked), or on the left from `breakpoint.wide` (horizontal; owner, work polish: was `breakpoint.desktop`) |
| `variant` | `"stacked" \| "horizontal"` | `"stacked"` | stacked: media on top, subtle border. horizontal (Selected cases): media left at 40% (`card.horizontal.media-width`) filling the card's height, body right; below `breakpoint.wide` stacked with the media at 16:9, the covers' ratio (`card.horizontal.media.aspect`); a 1px hairline border (`card.horizontal.border-color` = `border.hairline`, owner: the transparent border showed the white card around the media) and no shadow |
| `as` | `"div" \| "article" \| "section" \| "li"` | `"div"` | Pick the element that fits the meaning |
| `linked` | `boolean` | `false` | The card sits inside a link that is the whole card (the link wraps it, is named by its text and draws the focus ring). On the link's hover the border darkens to a neutral (`card.linked.border-color.hover` → `color.border.hover`, warm.400; owner: ultramarine was too much), fading with `motion.interaction` (owner ran `/add-component Card hover`) |
| `children` | `ReactNode` | | Goes in the padded body |

A static container; for a whole card as a link, wrap it in the link and set `linked`. A link mode on `Card` itself is still a deferred decision (`docs/decisions.md`).

Color tokens: `linked` adds one state, `card.linked.border-color.hover` (`color.border.hover`, a neutral warm gray; on both variants; no default or disabled token: the resting border is the variant's own, and a card link has no disabled state). `horizontal` reuses `card.background` and `card.media.background`, and has its own `card.horizontal.border-color` (`border.hairline`; spec v3 §5 said no border, replaced by the owner in the work polish).

## Tag

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"quiet" \| "soft"` | `"quiet"` | quiet: pill, thin subtle border, no fill. soft: warm neutral chip, paper fill, warm outline, dark warm text, lemon icon, 8px corners (owner ran `/add-component Tag inverse`, then chose this warm neutral look over the dark one) |
| `shape` | `ShapeName` | none | Decorative shape before the label (`size.icon.sm`, `aria-hidden`; `color.shape.1` on quiet, `color.shape.3` on soft). Use the small round shapes: pebble, leaf, sun, moon, drop |
| `as` | `"span" \| "li"` | `"span"` | `li` inside a `<ul>` |
| `children` | `ReactNode` | | The label |
| …rest | native props | | `aria-*`, `className` (layout only), `ref` |

A label with pill corners. Variant quiet (spec v3 home "How I work": 1px subtle border, no fill): the skills on the home page (`about.whatIDo`). Variant soft is a warm neutral chip (paper fill, warm outline, dark warm text, lemon icon, 8px corners): the facts under the home Work title. Not interactive: no hover, focus or disabled state, never a filter or link.

### Color token combinations (`tag.*`)

| Token | Created? | Why |
| --- | --- | --- |
| `border-color` | ✓ | `border.subtle` (structure, not something you operate: spec §10) |
| `text-color` | ✓ | `text.primary` |
| `background` | ✗ | Quiet has no fill (`bg-transparent`) |
| `soft.background` | ✓ | `background.label` (paper) |
| `soft.text` | ✓ | `text.label` (warm.800); contrast rule `text-label` |
| `soft.border` | ✓ | `border.label` (warm.400), decorative: the tag is not operable |
| `*.hover` / `*.disabled` | ✗ | Not interactive, so no states |
| icon color | ✗ | The icon is a `Shape`; its color comes from `shape.color.1` (quiet) or `shape.color.3` (soft), set in the component |

## Shape

Decorative cut-paper shape. Rules and roles: `docs/shapes.md`.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `name` | `"leaf" \| "lake" \| "pebble" \| "sun" \| "moon" \| "drop" \| "ribbon" \| "fragment-1"`…`"fragment-4"` | **required** | |
| `color` | `"color.shape.1"`…`"color.shape.4"` | `"color.shape.1"` | Only shape color tokens |
| `size` | `number` (px) | `24` | Square the shape fits into; aspect ratio kept |
| `playful` | `boolean` | `false` | Hover wiggle; click spins `sun` / cycles `pebble` colors (mouse and touch only). Movement off under reduced motion |

Always `aria-hidden`, never focusable.

## Pattern

Decorative seeded pattern that fills its container. Rules: `docs/shapes.md`.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `motif` | `"ribbon" \| "pebble" \| "ribbon-line"` | **required** | One motif per pattern. `ribbon-line` (owner, 8.4a): one continuous wavy stripe for a thin band of fixed height; a wider container shows more of the wave, never a stretched one |
| `foreground` | shape color or `"color.background.page"` | `"color.shape.1"` | Motif color |
| `background` | shape color, `"color.background.page"` or `"none"` | `"color.background.page"` | Paper by default. `"none"` (owner, after 8.5): no background, only the motif is drawn, so the surface behind it shows through (the hero underline over the lake) |
| `seed` | `number` | `1` | Same seed → same pattern |
| `playful` | `boolean` | `false` | Each pebble wiggles on hover; off under reduced motion |

Always `aria-hidden`, never focusable.

## SiteHeader

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `name` | `string` | **required** | Full name: the large name at the top left, links home |
| `shortName` | `string` | **required** | Shown in the pill once the large name has folded ("Jiyoung") |
| `homeHref` | `string` | `"/"` | |
| `links` | `{ href, label }[]` | `[]` | In the pill from `breakpoint.desktop`; below it in the row the "Menu" button opens, after "Home" |
| `currentPath` | `string` | the router's pathname | A link whose path equals it gets the sand pill and `aria-current="page"`. Links with `#` are never current. |
| `scrolled` | `boolean` | follows scroll | Forces the folded look (stories). Otherwise the name folds after 40px of scroll. |
| `children` | `ReactNode` | | The reading switch (`ReadingController`), after the links behind a divider |
| …rest | native `<header>` props | | `className` (layout only: the app passes the content container) |

Spec v3 (`design/prototype-spec.md` §2):
- **Large name**: display font, ultramarine (`site-header.name.*`), top left on the content edge, not sticky.
- **Pill**: `site-header.background` (surface at 72%) + `backdrop-blur` (16px), 1px hairline (`border.hairline`, ink at 10%), no shadow, 4px inner padding. Items 40px from the breakpoint up, 44px below it (touch targets). Fixed at the top center (16px) from `breakpoint.desktop`; fixed at the bottom center below it, offset by `env(safe-area-inset-bottom)` (`bottom-site-header-safe`, `SiteHeader.css`; needs `viewport-fit=cover`). Pages add room at the bottom with `pb-page-safe-bottom`.
- **Fold** (from the breakpoint only): past 40px of scroll the large name shrinks (`fold.scale`) and fades; "Jiyoung" fades in at the left of the pill (`aria-label="Jiyoung Son, home"`). When the large name has no room beside the centered pill (narrow desktop widths, about 768 to 940px), it starts folded. The hidden one is `inert` and `aria-hidden`. Reduced motion: fade only.
- **Highlighter**: hover and keyboard focus on either name fill the lower 40% with lemon (`name.highlight`) from the left in 0.35s; under reduced motion it fades in. Removed on mouse out.
- **Menu** (below the breakpoint; owner, 8.3b, after the iOS 26 tab bar): two pills float at the bottom center, `pills.gap` apart: a round Menu button and the reading switch. A disclosure, not a dialog: the button (`aria-expanded`, `aria-controls`) widens its own pill into a row of links (Home, then the same links as the desktop pill, sand pill on the current one) while the reading pill narrows and fades away (`inert` while hidden). The width moves through `max-width` (0 to `menu.links.max-width`) with `menu.duration` / `menu.easing` (the movement spring); instant under reduced motion. The button is an icon: three lines (`MenuIcon`, "Menu"); open, × (`CloseIcon`, "Close menu") in the same place. Focus moves to Home; Escape closes the row and focus returns to the button; a tap outside, Tab out of the nav or choosing a link also close it. No scrim. Both mobile pills are the same height (54px: 44px items, 4px padding, hairline); the Menu button is a 44px circle.
- **Same-page links**: a header link to the page already shown (the names, Home) scrolls to the top; Next.js `Link` alone keeps the scroll position when the path does not change.

### Color token combinations (`site-header.*`)

| Token | Created? | Why |
| --- | --- | --- |
| `background`, `border-color` | ✓ | One look (the pill no longer changes on scroll) |
| `item.text.default / hover` | ✓ | Ink → ultramarine |
| `item.background.current` | ✓ | Sand pill (`background.subtle`) behind the current page |
| `item.background.hover` | ✗ | Hover changes only the text color |
| `divider.color` | ✓ | `border.subtle` between links and switch |
| `name.color`, `name.highlight` | ✓ | Ultramarine on lemon: 4.96:1 (`checks/contrast-pairs.json` → highlight-name) |

## ReadingController

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `hints` | `Partial<Record<ReadingMode, string>>` | none | One line per option, shown in a `Tooltip` below it and read as its description (owner). The site passes them from `content/reading.yaml` |
| `className` | `string` | | Layout only |

A two-option switch, **Deep dive** (default, first) / **Highlights** (spec v3 §4; after 8.5 the owner swapped the order and the default), labelled **TL;DR** on screen (owner, after 8.5) with the accessible name "TL;DR, short version" (the visible label first, WCAG 2.5.3; "TL;DR" alone can be read out letter by letter). The mode keeps the name `highlights` in code, docs and the content fields ("Show in Highlights"), placed in the header pill by `SiteHeader` (no frame of its own). Mode comes from `ReadingProvider` (`useReading()` → `mode`, `setMode`), in the site layout so it persists across navigation. Model: `src/components/ReadingController/reading.ts` (`READING_MODES`, `READING_MODE_LABEL`, `READING_MODE_NAME`).

- `role="radiogroup"` ("Reading mode") with two `role="radio"` buttons, roving tabindex; arrow keys move and select (and wrap). Both options are the same width; the sand pill (`option.background.selected`) slides between them with `slide-transition` (`motion.movement.*`, none under reduced motion). Unselected text is muted (`text.secondary`), hover ultramarine.
- Replaced the 8.1 controller (presets, 3 × 3 map, bottom sheet) in Step 8.3a: `docs/decisions.md`.

### Color token combinations (`reading-controller.option.*`)

| Token | Created? | Why |
| --- | --- | --- |
| `text.selected / default / hover` | ✓ | Ink / muted / ultramarine |
| `background.selected` | ✓ | Sand pill, the same as the header's current page |
| `background.default / hover` | ✗ | Options sit on the pill's own surface; hover changes only the text |

## Tooltip

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `content` | `string` | | One line of plain text; also the control's accessible description (`aria-describedby`) |
| `icon` | `ReactNode` | none | Small decorative icon after the text (`tooltip.icon-size`, `aria-hidden`), e.g. `ArrowDownIcon` on the hero words |
| `children` | `ReactElement` | | The one focusable control it describes; it gets `aria-describedby` (an existing one is kept) |
| `placement` | `"bottom" \| "top"` | `"bottom"` | Side the bubble opens on, centered on the control |
| `className` | `string` | | Layout only, on the wrapper (`inline-flex`, `relative`) |

A short hint beside a control (owner ran `/add-component Tooltip new`): a dark frosted bubble, ink at 72% with blur and light text, 8px corners, like the Work timeline's Read case label. It fades in (`motion.tooltip.*`, opacity only) after the pointer rests on the control for a short pause (250ms) and at once on keyboard focus (`:focus-visible`); it stays while the pointer moves onto it (the gap is padding of the bubble's layer, WCAG 1.4.13); Escape hides an open one until the pointer or focus leaves. Not drawn below `breakpoint.desktop` (touch screens; the owner's choice), where the text stays the description. Not interactive itself: no links or controls inside. Used on the reading switch's Deep dive / TL;DR. The hero words that open Ask had it for a while; over one the pointer now becomes an "Ask about …" label like the Work timeline's "Read case" (`src/app/(site)/pointer-cursor.tsx`, a down arrow in Deep dive only), with the same words as the accessible name (owner, work polish: the bubble covered the underline).

### Color token combinations (`tooltip.*`)

| Token | Created? | Why |
| --- | --- | --- |
| `background` | ✓ | `background.inverse-translucent` (ink at 72%), shared with the Read case label |
| `text` | ✓ | `text.on-interactive` (paper); contrast rule `on-inverse-translucent` |
| `border` | ✗ | The dark bubble stands out on every light surface without one |
| `*.hover` / `*.disabled` | ✗ | Not interactive, so no states; on a disabled control it never shows |

## Dialog

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `open` | `boolean` | **required** | |
| `onClose` | `() => void` | **required** | Called by ×, scrim click, Escape, or any native close |
| `title` | `string` | **required** | Heading and accessible name |
| `description` | `string` | | Accessible description |
| `closeLabel` | `string` | `"Close"` | |
| `children` | `ReactNode` | | Mark the element to focus on open with `data-autofocus` |
| `origin` | `HTMLElement \| null \| () => HTMLElement \| null` | | Element it grows out of on open and shrinks back into on close; a function is read at both moments (the AskBar is a bar on open, a pill on close). Focus returns to it when the opener is gone |
| `fixedHeight` | `boolean` | `false` | Keeps `dialog.height` (640px, capped by the viewport) and lets the content scroll inside; the Ask dialog uses it so only its conversation scrolls |
| `titleAccent` | `ReactNode` | | Decoration right under the title (4px gap, `dialog.title-accent`), hidden from assistive technology, 8px tall and up to 3.6em of the title size long; the Ask dialog passes a short vermilion ribbon line as long as "Ask me" (owner) |
| `shape` | `"rounded" \| "scalloped"` | `"rounded"` | `scalloped`: round arches along the top edge, and the bottom edge too on the desktop modal (owner, Ask redesign); on hold for the MVP, the Ask dialog stays rounded (`docs/decisions.md`) |

Native `<dialog>` with `showModal()`. Centered modal, up to 640px wide (`layout.dialog.max-width`, owner), with `dialog.scrim` on wide screens, bottom sheet below the breakpoint. Focus returns to the opener on close. While open, the page behind doesn't scroll below the breakpoint (touch), and scrolling inside never passes through to the page (`overscroll-behavior: contain`). A 1px hairline border like the header pill and a heading-font title (owner, Ask redesign); the Ask dialog has no description. With `origin` it grows out of that element: the box starts on it, clipped to its size and corners, and moves to its place while the clip opens (`dialog.morph.open` / `close` → `motion.morph`: the same in-out curve both ways, no overshoot); the corner radius starts at the origin's, capped at half its height so a pill doesn't turn the box round; the scrim fades and the content fades in after the box. Never scaled, so the content is never squeezed. Without `origin`, and under reduced motion, no animation. `shape="scalloped"` (owner, Ask redesign): instead of rounded corners, a row of overlapping round arches along the top edge, and the bottom edge too on the desktop modal; the bottom sheet's bottom sits on the screen edge. `dialog.scallop.count.compact` / `wide` arches across (3 and 3; owner: 5 on desktop if 3 look too big), each a circle of `dialog.scallop.bulge` × their spacing, so they meet in points; the outer arches curve down into straight sides, like a row of tall capsules overlapping (owner's reference), and the circles are spaced so that fits the width. A mask (`mask-dialog-scalloped` in `Dialog.css`) on the inner surface draws them; the `<dialog>` itself is see-through (`dialog-scalloped`) and is the container whose width the arches divide. The surface keeps the arch depth as padding so nothing is cut, and has no hairline (a border can't follow a mask).

## AskChat

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `answer` | `(question: string) => string` | **required** | Canned answers for now (real chat: Step 8.6) |
| `suggestions` | `string[]` | `[]` | Chips (soft white pills on the sand tray, `ask-chat.chip`); clicking one asks it |
| `initialMessages` | `{ role, text }[]` | `[]` | Stories |
| `initialDraft` | `string` | `""` | Starts the question field with this text (not sent), caret at the end |
| `inputLabel` | `string` | `"Your question"` | Visually hidden label |

Questions sit on the right in a sand bubble, answers on the left (labels only for screen readers). The thread fades out at its top and bottom edges (`mask-ask-chat-thread` in `AskChat.css`, as tall as `ask-chat.thread.padding-y`), so it runs softly under the title and the suggestions. Suggestions sit just above the composer and stay there. The suggestions and the composer share a sand tray (`ask-chat.tray`: `background.subtle`, container radius, 16px padding; owner, Ask redesign), so the bottom of the dialog reads as one place to ask. The composer is the same pill as AskBar's bar (translucent, hairline, moon, "Ask me anything", round send), so the dialog and the bar read as one. Enter sends, Shift+Enter adds a line, Enter while an IME is composing never sends. The thread is a polite live region (`role="log"`). The question field carries `data-autofocus` and grows with its text (`field-sizing: content`).

## AskBar

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `answer` | `(question: string) => string` | **required** | Canned answers for now (real chat: Step 8.6) |
| `onAsk` | `(question, bar: HTMLElement) => void` | | Hands each question on instead of answering under the bar; the home page opens the Ask dialog out of `bar` |
| `suggestions` | `string[]` | `[]` | Chips under the open bar until the first question; clicking one asks it |
| `label` | `string` | `"Ask about"` | First words of the pill the bar grows out of |
| `topics` | `string[]` | `["me"]` | Words flipping in turn after the label, on highlighters 1–3 with their typefaces (then repeating); the home page passes Jiyoung, Projects, anything |
| `placeholder` | `string` | `"Ask me anything"` | |
| `inputLabel` | `string` | `"Your question"` | Visually hidden label |
| `defaultExpanded` | `boolean` | `false` | Stories |
| `initialMessages` | `{ role, text }[]` | `[]` | Stories |
| `ref` | `Ref<AskBarHandle>` | | `expand(question?)`: opens it from outside with a question in the field (not sent), e.g. the hero words |
| `className` | `string` | | Layout only; the open bar fills this element's width |

Ask about me in the page flow (owner, Ask redesign): a pill with the moon, "Ask about" and words flipping in turn, each on a square-cornered highlighter block like the header name's, that stretches sideways into a bar, like a search button turning into a search field (`ask-bar.expand` → `motion.morph`: the same clean in-out curve as the dialog, no overshoot; instant under reduced motion). The pill and the bar are the same height (the label is as tall as the 44px send button), so opening only widens it. Each word also has its own typeface: Jiyoung in the display font, Projects in the heading font, anything in the body font, semibold (`marker-N.font-family / font-weight`). The flip (`ask-bar.flip` → `motion.flip`) loops; it pauses while the pill is hovered or focused, off screen or in a hidden tab (WCAG 2.2.2); under reduced motion only the last word shows. The flipping words are `aria-hidden`; visually hidden text gives the button the name "Ask about Jiyoung, Projects or anything". The bar has the header pill's translucent surface, blur and 1px hairline, the `moon` Shape (`color.shape.1`) before the field and a round send button; the focus ring goes around the whole bar (`focus-within`). Without `onAsk`, each question and its answer appear in one card under the bar; with it (the home page) the first question opens the Ask dialog, which grows out of the bar (`Dialog` `origin`), while the bar stays open as it was (owner: nothing changes behind the dialog); closing shrinks the dialog back into the bar and focus returns to where it was. Suggestions show until the first question. Enter sends (never while an IME composes); Escape folds it back and focuses the button; leaving an empty bar folds it back. While it folds back, the send arrow turns half round on the same timing (`ask-bar.expand`), pointing back the way the bar goes (owner). Opening and folding are eased throughout (owner: natural, not sudden): the suggestions slide open and shut under the bar (height and the gap above, so the page below moves with them), the field text fades, and the pill's words fade back in after a fold. The root carries `data-expanded` while open; the home hero holds its shape frame at its resting height meanwhile, so the lake and pebble stay put (owner). Used in the home hero through `AskInline` (`src/app/(site)/ask.tsx`), which also makes the hero words open the bar with their question.

### Color token combinations (`ask-bar.*`)

| Token | Created? | Why |
| --- | --- | --- |
| `background`, `border-color` | ✓ | The header pill's `background.translucent` and `border.hairline` |
| `input.text` / `input.placeholder` | ✓ | `text.primary` / `text.secondary` (6.18:1 on surface) |
| `chip.background`, `chip.text.default / hover` | ✓ | Sand pill, ink, ultramarine on hover (as AskChat's chips) |
| `answer.background / border-color / text / label` | ✓ | Surface card with a subtle border, ink text, muted label |
| `focus-ring.color` | ✓ | `focus.ring` |
| `trigger.text.default / hover` | ✓ | Ink, ultramarine on hover |
| `marker-1.background / text` | ✓ | `highlight` (lemon) + ink |
| `marker-2.background / text` | ✓ | `background.accent` (ultramarine) + `interactive.inverse` (surface) |
| `marker-3.background / text` | ✓ | `background.band` (viridian) + `text.on-band`, 4.98:1 (rule tightened to text, 4.5:1) |
| vermilion marker | ✗ | 4.14:1 with ink and 3.91:1 with surface: under 4.5:1 for text |
| `send.background.default / hover / disabled`, `send.text.default / disabled` | ✓ | As the primary Button: `interactive.*`, `text.on-interactive`, `text.disabled` |
| `background.hover` / `border-color.hover` | ✗ | The bar itself is not a control; its parts carry the hover looks |

## Shared icons

`src/components/icons.tsx`: `CloseIcon`, `MenuIcon`, `SendIcon`, `ArrowRightIcon`, `ArrowDownIcon`, `ChatIcon`, `PauseIcon`, `PlayIcon`. Inline SVG, `currentColor`, `size.icon.md`, always `aria-hidden`; the control that holds one carries the label. Not a component in Storybook.

## Storybook

Storybook is where components and tokens are checked (run it with `npm run storybook`; versions and scripts in `docs/architecture.md`).

- **Stories:** `src/components/{Name}/{Name}.stories.tsx`, next to the component. Show every variant, size and state (how to force states: `docs/states.md`).
- **Docs:** autodocs for every component. The description comes from the JSDoc **directly above** the exported component, and props descriptions come from JSDoc on the props type. Add `@import import { Name } from "@/components/Name";` to that JSDoc so the manifest shows the real import path.
- **Tokens page:** `Foundations/Tokens` (`src/stories/Tokens.mdx`) reads `tokens/*.json` and draws everything with the built CSS variables.
- **Global CSS:** `.storybook/preview.tsx` imports `src/app/globals.css` (tokens + token-only Tailwind) and adds the body classes from `src/app/body.ts`, so stories use the same tokens and styles as the site.
- **Accessibility:** addon-a11y checks every story (rules and how to check: `docs/accessibility.md`).
- **MCP for agents:** while Storybook runs, `http://localhost:6006/mcp` serves `@storybook/addon-mcp`. It's registered for Claude Code in `.mcp.json` (project scope, server name `storybook`). Tools: `docs-list`, `docs-show`, `docs-show-story`, `stories-find-by-component`, `stories-preview`, `stories-changed`, `get-storybook-story-instructions`.
- **Manifest:** `http://localhost:6006/manifests/components.json` (and `storybook-static/manifests/components.json` after a build) lists each component's description, import path, props and story snippets.
