# Page prototype spec (from the canvas prototype)

Source: the approved interactive prototype on the design canvas ("Prototype: home and case", desktop and mobile).
This file is a design reference for Step 8. Code stays the source of truth once implemented.
Values marked [placeholder] are content to be written later. No NDA content is included.

## 1. Site structure

**Home, top to bottom**
1. Header (sticky, see 2)
2. Hero: one-sentence intro + shape composition with "Ask about me"
3. Work (controlled by the reading controller): Selected = 3 large cards, Recent/All = timeline by year
4. How I work now
5. Side projects (3 small cards)
6. About
7. Contact: green ribbon divider + "Let's talk."

**Case page**
- Back link, header media (pattern), meta, title (heading font), one-line outcome, short context
- Results (always), then deeper layers by reading depth (see 4)
- "Questions about this project? Ask about me" text button at the end of the body
- "More work" list at the bottom, count set by the controller's horizontal axis

## 2. Header

- At the top of the page: no background.
- After scrolling past ~40px: sticks to the top as a floating pill, 12px from the top.
  Surface background, 1.5px ink border, soft shadow. Same material as the collapsed controller pill.
- Link hover: ultramarine.
- Mobile: nav links hidden for now (name only). Menu pattern still to decide.

## 3. Hero

**Text (left, about 7/12)**
- Eyebrow: "Jiyoung Son, product designer in Helsinki" (body font, muted)
- Headline: one-sentence self-introduction in the display font (Chelsea Market), fluid size
  roughly 40px (mobile) to 80px (desktop). [placeholder sentence]
- Note: the name is no longer the display headline.

**Composition (right, about 5/12)**
- One square frame (aspect-ratio 1/1, max 560px). Every shape is sized and placed in % of the
  frame width, so the whole composition scales as one unit on smaller screens.
- Hierarchy (strong, medium, weak) and distance balance. Large forms cluster; small ones sit far
  apart on the opposite diagonal. No connecting lines.

| Role | Shape | Color | left | top | width | rotate |
|---|---|---|---|---|---|---|
| Strong | lake | shape ultramarine | 26% | 26% | 78% | 0 |
| Medium | moon (crescent) | shape viridian | 9% | 52% | 28% | 24° |
| Focal | sun (burst) | shape vermilion | 27% | 20% | 27% | 12°, touches the lake edge |
| Weak | pebble | shape lemon | 80% | 6% | 12% | -12° |
| Weakest | fragment | ink | 8% | 88% | 3.8% | 20° |

- "Ask about me": text button centered on the lake (about 66% / 65%), surface color text with a
  chat-bubble icon and underline, hover lemon. Font size scales with the frame (container units).
- Sun: rotates slowly by default (one turn per 40s). Click toggles pause/play.
  Because it now has a function (stopping motion), it is a real `button` with a label
  ("Pause the sun animation" / "Play the sun animation"). Under reduced motion it starts stopped.
  This also covers WCAG 2.2.2 (pause moving content).
- Other shapes: hover wiggle (mouse only, decorative).

## 4. Reading controller (one, shared across pages)

- Floating at the **bottom center**. Same component on home and case pages; its state persists
  across navigation. No separate depth switch or tabs on the case page.
- Always collapsible. Collapsed: a pill with a small pebble and the current state
  ("5 min read", or "Custom: Recent, deep" when not a preset).
- Expanded panel:
  - Title "How much time do you have?" + one line "It follows you into every case."
  - **Presets first** (2x2 large buttons, each with a one-line description):
    - 1 min: Selected, Brief ("3 highlights, brief")
    - 5 min: Selected, Standard ("3 highlights, with decisions")
    - 15 min: Recent, Deep ("6 recent, full stories")
    - Everything: All, Deep ("All 9, full stories")
  - **3x3 matrix below, full panel width**: works as a map of where you are (pebble puck moves on
    preset change) and can be tapped or dragged directly for any of the 9 states.
    Axes: horizontal Selected / Recent / All (on the case page the right label reads "More work"),
    vertical Brief / Standard / Deep.
  - No separate readout text and no "Fine-tune" mode.
- On the case page: vertical axis = case depth; horizontal axis = number of items in "More work".
  If depth is below Deep, show a hint at the end of the body with a button that opens the controller.
- Mobile: collapsed = full-width pill at the bottom; expanded = bottom sheet.
  Targets at least 44px; every state reachable by tapping only.

## 5. Work section

- **Selected**: 3 large cards in a row (1 column on mobile). Order is by pride/confidence, not
  recency. Needs a "featured order" field in the content model. Prototype order: Sokos, SkyControl, Tender.
  Card media: one-motif patterns (ribbon stripes or pebble check), see shapes docs.
  Depth adds lines: Standard adds role, Deep adds one key decision.
- **Recent / All**: a timeline grouped by year, newest first ("Now", 2025, 2023, ...).
  Large year label on the left, a faint vertical rail, a small colored pebble node per project.
  Depth adds outcome (Standard) and role + key decision (Deep).
- Case links keep the heading font (the link style must not override font family, size or weight).

## 6. Side projects

- Own section after "How I work now". 3 small cards, one level smaller than the selected cards.
- Media: one shape treatment each (tone-on-tone pebble check, lemon ribbon stripes,
  moon on viridian).

## 7. Ask about me

- Never expanded inline. Entry points: the hero text button and the end of each case body.
- Opens a **modal** on desktop (scrim behind, centered) and a **bottom sheet** on mobile.
- Contents: title, "Answers come only from this portfolio and my CV.", suggested question chips,
  conversation thread, composer (Enter to send, Shift+Enter new line, IME-safe), send button.
- Close: X button, scrim click, Escape. Focus moves to the input on open and should return to the
  trigger on close.
- Prototype answers are canned; the real chat is Step 8.6.

## 8. Lines and borders

- Section dividers, metric rules and list rules: **subtle** (1px, warm tone close to the paper).
  Use semantic `border.subtle`.
- Borders of interactive things (buttons, controller panel, header pill, presets): **strong**
  (1.5px ink). Use semantic `border.strong`.
- Rule of thumb: faint line = structure, strong line = something you can operate.
- Contact divider: the green ribbon, full width, stays as is.

## 9. Tokens and rules this needs

- Layout tokens: content max width (~1240px), page side padding (40px desktop / 18px mobile),
  hero split (7/5), section spacing (~72px), card gaps.
- Fluid type for the hero sentence (display font) and section headings.
- A semantic role for subtle decorative shapes if tone-on-tone shapes are used on pages
  (e.g. `color.shape.subtle`); pages must not use primitives directly.
- Shapes rule update in docs/shapes.md: "2 to 3 main shapes plus small fragments" for hero-scale
  compositions, and "compose by hierarchy and distance, no connecting lines".
- Motion: sun rotation duration, hover wiggle, controller transitions; all respect reduced motion.

## 10. Open questions

- Hero sentence wording and selected work order (content decisions).
- Header style: bordered pill chosen in the prototype; a negative (ink) version was also tried.
- Mobile navigation pattern.
- Whether the expanded controller should auto-collapse when tapping outside it.
