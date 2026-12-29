# Page prototype spec, v3 (from the canvas prototype)

Source: the approved interactive prototype on the design canvas ("프로토타입: 홈과 케이스", desktop and mobile),
including the content rounds done after v1.
This file is a design reference for Step 8.3 onward. Code and Keystatic content stay the source of truth once
implemented: when this file and the code disagree on something already built in 8.1/8.2, the code wins and this
file should be corrected. Values marked [placeholder] are still to be written. No NDA content is included.

## What changed since v2 (casual user test, 10 Dec 2026)

Testers found the 3x3 reading controller unfamiliar. v3 simplifies it and changes the header.

- Reading controller: one two-state switch, Highlights / Deep dive. No presets, no 3x3 map, no bottom sheet.
  The 8.1 controller code is replaced (record the reason in decisions.md).
- Work: always one timeline with all 9 items. Selected items are large cards inside the timeline; the rest
  are thin rows. No Selected / Recent / All split.
- Highlights content lives on the home cards (no link to the case page in Highlights); the case page is the
  Deep dive read.
- Header: one sticky, compact, translucent pill (links + reading switch). The name sits outside it and folds
  into the pill as "Jiyoung" on scroll.
- The work section has a full-width sand background (no dark mode, no scroll color change).
- The shape navigation set (pebble, hill, bean) was explored and not used; it stays in the shape language
  frame for reference.

## What changed since v1

- Hero copy decided (eyebrow, sentence, supporting line). The name is not repeated in the hero.
- Selected work decided: Sokos, Finnair onboard service, Tender (in that order).
- Work list has the 9 real titles (two typos fixed). Finnair case drafted.
- About became its own page (/about). Home keeps a short About block with a "More about me" button.
- About page: see section 8 (redesigned Dec 2026: colour band hero, one two-column grid).
- How I work now and Contact copy filled in. "Let's talk." uses the display font in ultramarine.
- Superseded by 8.1/8.2 (already built, keep the code): Heading sizes are hero/page/section/item/small;
  mobile side padding is 16px; one breakpoint at 768px; the controller's horizontal axis reads
  Selected / Recent / All everywhere (no "More work" label); content lives in Keystatic.

## 1. Site structure

**Home, top to bottom**
1. Name (top left, not sticky) + header pill (sticky)
2. Hero: eyebrow + one-sentence intro + supporting line, and the shape composition with "Ask about me"
3. Work, 2018 to now: one timeline, Selected as large cards inside it (sand background section)
4. Side projects (3 small cards)
5. How I work: one sentence + the 8 skills as quiet label tags + "More about me" → /about
6. Contact: green ribbon divider + "Let's talk."

**Case page** (/work/[slug]): back link, header media, meta, title, one-line outcome, short context,
Results, then the full story (Deep dive). In Highlights, a hint offers "Take the deep dive".
"Questions about this project? Ask about me", More work.

**About page** (/about): see 8.

**Header links**: Work (home #work), About (/about), Contact (home #contact).

## 2. Header

- **Name:** "Jiyoung Son", display font (Chelsea Market), ultramarine, top left on the content edge, not sticky.
  Links to home.
- **Pill (sticky, 16px from the top):** width fits its content, centered. Surface color at ~72% opacity with a
  16px backdrop blur, 1px hairline (ink at 10%), no shadow, 4px inner padding.
  Contents: Work · About · Contact | Highlights · Deep dive (a 1px divider between the two groups).
- **Current page:** sand pill behind the link (`aria-current="page"`). The selected reading option uses the same
  sand pill, sliding between the two options; unselected option text is muted.
- **On scroll (past ~40px):** the name shrinks toward the pill and fades out; "Jiyoung" (display font,
  ultramarine, 17px, no background) appears at the left end of the pill. Reverses at the top. Only the visible
  one is focusable; the pill version is labelled "Jiyoung Son, home". Reduced motion: fade only.
- **Hover on "Jiyoung" (pill):** a lemon highlighter fills the lower ~40% of the text from the left (0.35s);
  also on keyboard focus; removed on mouse out, so it never looks selected.
- Item height 40px (pill ~48px).
- **Mobile (below the 768px breakpoint):** two pills float at the bottom center, fixed, above the browser
  toolbar (bottom 16px + safe-area inset): a round Menu button and, apart from it, Highlights · Deep dive.
  Menu (an icon button) widens its pill into a row: × Home Work About Contact, while the reading pill narrows
  and fades away (owner, 8.3b, after the iOS 26 tab bar). Escape, a tap outside, moving focus out or choosing a
  link closes the row and the reading pill comes back. Instant under reduced motion (see decisions.md →
  Mobile navigation). The name stays at the top and scrolls away (no folding
  into the pill on mobile). Pages get extra bottom padding so the pill never covers the last content.
  Decided after comparing three options (menu + switch, switch only at the bottom, links + one toggle): the
  explicit two-label switch won because the user test found the old controller hard to understand.

## 3. Hero

**Text (left, about 7/12)**
- Eyebrow (body font, muted): "Product designer who builds"
- Sentence (display font, Heading `hero`, fluid 40 → 80px):
  "I bring curiosity, data and purpose to the complicated parts of digital products."
- Supporting line (body, lead size, max ~34em):
  "Currently at KONE in Helsinki, with 9+ years in design across in-house and consulting roles. Lately I work where
  design meets code: design systems, accessibility and AI-assisted workflows."
- The name is in the header only; it is not repeated here.

**Composition (right, about 5/12)**
- One square frame (aspect-ratio 1/1, max 560px). Every shape is sized and placed in % of the frame width,
  so the whole composition scales as one unit. Hierarchy (strong, medium, weak) and distance balance; large
  forms cluster, small ones sit far apart on the opposite diagonal. No connecting lines.

| Role | Shape | Color | left | top | width | rotate |
|---|---|---|---|---|---|---|
| Strong | lake | shape ultramarine | 26% | 26% | 78% | 0 |
| Medium | moon | shape viridian | 9% | 52% | 28% | 24° |
| Focal | sun | shape vermilion | 27% | 20% | 27% | 12°, touches the lake edge |
| Weak | pebble | shape lemon | 80% | 6% | 12% | -12° |
| Weakest | fragment | ink | 8% | 88% | 3.8% | 20° |

- "Ask about me": text button on the lake (about 66% / 65%), surface-color text, chat-bubble icon,
  underline, hover lemon; size scales with the frame (container units). Opens the Ask dialog.
- Sun: rotates slowly by default (one turn per 40s); a real `button` that toggles pause/play
  ("Pause the sun animation" / "Play the sun animation"); starts stopped under reduced motion (WCAG 2.2.2).
- Other shapes: hover wiggle, mouse only, decorative.

## 4. Reading controller

- One switch in the header pill: **Deep dive** (default, first) / **Highlights** (owner, after 8.5: order and default swapped), `role="radiogroup"` with two radio buttons.
  State persists across pages.
- Highlights (owner, 8.3b: a one-pager to skim; it looks detailed and holds a bit more on the page): Selected cards
  are full width, and one card fits a laptop screen (about 1440 × 900) without scrolling (owner, 8.4b). Desktop: one
  visual (e.g. a screen recording; the cover or its pattern when there is none) fills the left half at 16:10, the
  text sits on the right; mobile: the visual on top, the text below. Text order: title, meta, outcome, context, the
  4 numbers, the award. Three text sizes: the title size (title and numbers), the body size (outcome in ink, context
  muted) and the small size (meta, number labels, award); `xl` stays on the case page header. Other cases are not
  shown. No links to case pages. Videos play muted and looped while on
  screen, with a Pause/Play video button (WCAG 2.2.2); under reduced motion they start paused.
- Deep dive (owner, 8.3b: case by case; every case has a page): Selected cards are horizontal (cover left; outcome,
  role and key decision right) and other cases are low containers; each card or row is one link with an arrow.
  Protected cases link to a public summary page; their story opens with a password per case (Step 9).
- Content model per case (built in 8.3a, PR #16): a summary group (outcome, context, up to 4 metrics, award,
  one-line key decision) + one Markdoc body in the old site's structure (owner, 8.4b: Background, Problem, User
  research, Concept development, Solution with features 01–03, Impact, Learning; each with a small label).
  Sokos metrics (owner, after 8.4b: from the Grand One 2025 submission): +20% revenue, +16% rooms sold, +40%
  conversion rate, 4.5/5 ease of booking (customer rating); the body's Impact no longer repeats rooms sold.
  Protected cases show only a public-safe line in Highlights ("The full story is shared on request").

## 5. Work section

- Title "Work, 2018 to now"; under it one intro line per reading mode (owner, 8.3b; editable in Keystatic, Work). Full-width sand background (#ECE5D7 / surface sunken),
  no border above or below.
- One timeline, newest first, grouped by year ("Now" for current work). Year labels 26px, right-aligned next to
  the rail, on the line of the first dot of the year (desktop).
- **Selected** (featured order: Sokos, Finnair onboard, Tender): large horizontal cards inside the timeline,
  full width in Highlights, media left (one-motif pattern) and body right in Deep dive (see §4); surface color, no border, no shadow; a lemon pebble (no outline)
  on the rail. No "Selected" tag.
- **Other cases**: not shown in Highlights (owner, 8.3b: the Selected cases alone). Deep dive: a low container (card surface, radius) that is a link as a whole:
  title, the disciplines under it (no period: the timeline shows the year) and an arrow icon (protected cases link
  to their public summary page).
- **Mobile:** no rail and no year column (owner, 8.3b): the year is a small heading above its rows. Selected cards
  stack: image on top (16:10), text below; the 4 metrics become a 2 × 2 grid.
- **Scroll (desktop):** each year label is sticky inside its year: it follows the reader until the next year
  pushes it out (owner, 8.3b).
- **Other items:** thin rows (title left, period · category right; stacked on mobile), thin `border.subtle`
  dividers, a small muted dot on the rail.
- One continuous rail through the whole list (no gaps between year groups); year labels sit in a narrow column
  beside the rail, not as headings on their own rows. Selected metrics: one row of 4 on desktop.

**All 9 items** (title · period · category)
| Title | Period | Category | Status |
|---|---|---|---|
| Unifying the Tender Experience Across a Customer Portal | Dec 2025 to now | UX/UI design, AI workflow | protected |
| Smooth Online Booking Experience | 2023 to 2025 | Research, concept, UX/UI | public (in Keystatic) |
| Elevating Loyalty Membership Journey | 2023 to 2025 | Research, concept, UX/UI | protected |
| Boosting Loyalty & Retention | 2023 to 2025 | Concept, research, UX/UI | protected |
| Self-Service Portal for Business Users | 2021 to 2023 | Research, concept, UX/UI | protected |
| Optimising Logistics with Advanced Tracking Technology | 2021 | UX/UI design | protected |
| In-Flight Entertainment Renewal | 2020 | Research, UX/UI | protected |
| Fleet Monitoring Tool for Internal Users | 2019 | Research, UX/UI | protected |
| Enhancing Onboard Service Platform | 2018 to 2019 | Research, concept, UX/UI | public, copy in Appendix A |

Confirmed by the owner (Dec 2026): only Sokos and Finnair onboard are public. The other 7 are protected: the
public repo keeps list metadata only (title, period, category, order). Titles checked by the owner (Dec 2026);
the current-employer case uses a generic title without the product name.

## 6. How I work now (now on the About page, section 8)

- Text: "At KONE I work across several product teams on design consistency, accessibility and design system
  governance. I also help designers take small UI fixes from Figma to merged code with AI, and I built this
  site the same way."
- Markers (pebble bullets): "Design systems that people and AI can read" · "Accessibility from the start, not
  at the end" · "From Figma to merged code"

## 7. Side projects

3 small cards after the Work section (titles from the old site, one-line descriptions [placeholder]):
Laundry machine KPI trees (Strategy, 2025) · Ordering tomorrow's meal for homecare users (UX/UI, 2025) ·
Music learning at home and on the go (Strategy, 2025). Media: tone-on-tone pebble check, lemon ribbon
stripes, moon on viridian.

After Step 8.5 (owner): 6 projects, newest year first (jiyoung.work portfolio, FinViz AI, Milo, then the three
above), up to 3 cards a row, in Deep dive only. Highlights shows just the projects marked "Show in Highlights"
(the 3 AI projects) as the same cards. Case page "More work": 3 cards to a row at most. About has no side projects list.

## 8. About page (/about), redesigned Dec 2026

**Top band (hero):** full-width colour band (viridian for now; the band colour is a single token), about
340 → 480px tall. "About" in the display font (Chelsea Market), very large (~110 → 280px), surface colour,
sitting on the band's bottom edge at the content's left line. A pebble-shaped portrait placeholder on the right.
No eyebrow, no other text in the band.

**One grid below the band:** every section uses the same two columns, heading left (4) and content right (8),
like the "heading left, text right" sections on case pages. Left headings are one size (~34px), sticky while the
section scrolls (desktop only). Hairline between sections; none between the band and the first section.

1. **Intro:** left = "Curious by nature, driven by design" + two small lists below it:
   **What I do** (the 8 skills as a plain list, no split) and **Contact** (Email · LinkedIn · CV).
   Right = the 4 intro paragraphs (Appendix B, with the "9+ years of design" sentence).
2. **How I work now** (moved here from the home page): the KONE paragraph + the three points.
3. **Experience:** one entry per role, each entry: company logo (28px) + role title (same Heading level as the
   timeline's other case rows, no new size);
   then "Company, City"; then dates ("Dec 2025 – Current"), both in the same meta style as the timeline rows'
   secondary text (13px, muted); hairline between entries. "View my CV" under the
   left heading. Logos are the owner's image files (public/images/logos/, alt = company name); until then a
   neutral placeholder with the initial.
4. **Outside of work:** 4 cards in a 2 × 2 grid.
- Mobile: each section stacks heading → content; cards in one column; band ~300px with the portrait top right.
- Skills section and the Card accent variant: dropped (the plain "What I do" list replaces them).

**Home page change:** "How I work now" is removed from the home page. The old home "About" block becomes
**"How I work"** (after Side projects, before Contact): one sentence ("For me, design is about making complex
things simple and human: user-centred, product-minded, and lately right where design meets code."), the 8 skills
as quiet label tags with shape icons (1px subtle border, no fill), and "More about me".

**Experience entries**
| Role | Company, City | Dates |
|---|---|---|
| Senior Digital Product Designer | KONE, Espoo | Dec 2025 – Current |
| Lead Designer | Foundation Clinic, Helsinki | Oct – Nov 2025 |
| Senior Designer, Experience Design | Nordkapp, Helsinki | Jun 2022 – Jul 2025 |
| Product Designer | Nordkapp, Helsinki | Aug 2021 – Jun 2022 |
| UX Designer | HERE Technologies, Tampere | Jan – Aug 2021 |
| Designer | Finnair, Vantaa | Sep 2018 – Dec 2020 |
| Design Trainee | KONE, Espoo | May – Aug 2018 |

Source: the owner's LinkedIn export and old site (Dec 2026). Nordkapp stays as two roles to show the promotion.

## 9. Contact

- Green ribbon divider (full width), then "Let's talk." in the display font (Chelsea Market), ultramarine,
  fluid ~44 → 88px.
- Line below: the owner's email (encoded in `src/lib/contact-email.ts`) + LinkedIn (linkedin.com/in/racheljiyoung).
- The email is public on the site by the owner's choice. To limit scraping, do not write it as plain text in the
  HTML or the repo: build the mailto link at runtime (or keep it in one config value) and record the choice.
- Site domain: jiyoung.work (GoDaddy), connected in Step 9.

## 10. Lines and borders

- Structure (section dividers, list and metric rules): `border.subtle`, 1px.
- Things you can operate (buttons, panels): `border.strong`, 1.5px ink. Exception: the header pill uses a 1px hairline.
- Contact divider: the green ribbon, full width.

## 11. Open questions for 8.3

- Experience count: "9+ years in design" (owner's decision, Dec 2026: graphic design is the foundation, so it counts).
  LinkedIn says "8+ years"; the owner may align it.

- Vermilion with text inside (if used later) fails 4.5:1 at 15px; use 19px bold or a darker vermilion.

- Skill tags: quiet labels, not filters (decided in 8.3c).
- 404 page: inside the site layout with the header pill (decided in 8.3c).
- Keystatic schema for How I work (home), How I work now, Contact, Experience (with logo image), What I do,
  Outside of work (decided in 8.3).
- Heading `page` range 40 → 72px and the other temporary layout values: tune with real content.

---

## Appendix A: Finnair case copy (public; based on the old public site)

Superseded in 8.4b (owner): the Finnair and Sokos bodies now use the old site's structure and text as written there
(typos fixed only; `content/cases/*/body.mdoc`). The copy below is kept for reference; the Highlights outcome and
context still come from it. Exception (owner, after 8.4b): the Finnair Learning section uses "What I learned" below.

- Title: Enhancing Onboard Service Platform · Client: Finnair · Period: 2018 to 2019
- Role: UX designer, in-house · Category: Research, concept, UX/UI design · Website: finnair.com/fi-en
- Results: +20% | onboard shopping sales (estimated) · Red Dot Award: Brands & Communication Design 2019
- Highlights outcome: SkyControl lets cabin crew handle onboard orders and payments from their phones, so they can
  spend more time with passengers.
- Highlights context: On an A350 long-haul flight, about 280 Economy passengers are served by 4 to 6 of the 7 to 9
  cabin crew. Juggling payments, terminals and other tasks left crew only a few minutes per passenger.
- Challenge: Passengers need full attention during the flight, especially in Economy. But ready-made vendor
  products limited the information and services Finnair could offer.
- One platform, three touchpoints: The platform connects crew smartphones (SkyControl, formerly the Crew App),
  seatback screens (IFE) and the passengers' own devices through the Wi-Fi portal (Nordic Sky). My focus was
  SkyControl: helping cabin crew work and communicate during the flight, from order confirmations to delivery,
  refunds and cancellations.
- Key decisions:
  1. New and past orders in one view | When a passenger orders, the crew is notified right away and can
     prepare delivery to the seat in time.
  2. Partial refunds with minimal effort | Orders can mix complimentary and paid products, and cancellations
     or partial refunds happen mid-order. Crew can handle them in a few steps.
  3. Turning orders on and off | Flights are unpredictable, so ordering often has to pause. Clear status
     options account for each order's stage and what the crew is doing on site.
- Process: The process put customers first and involved a diverse team, including business stakeholders and
  crew representatives. We worked through aviation constraints like in-flight connectivity, payment security,
  safety regulations and crew training. User research surfaced pain points in onboard service, additional
  orders and payments, and service blueprints mapped the whole onboard journey, visible and hidden, from both
  passenger and crew perspectives. We made storyboards and prototypes for the team and stakeholders, which
  made the concept easy to understand and discuss.
- What I learned (direction B, refined from the old site's text; owner approved after 8.4b, used as the Finnair Learning section):
  Title: "Testing ideas within real constraints"
  Body: "This project taught me the importance of testing ideas through varied methods like user interviews,
  storyboards, and prototyping. Flexibility and clear communication were essential in overcoming technical
  constraints, such as in-flight connectivity and payment security, and finding innovative solutions. I also
  deepened my understanding of end-to-end development and played a key role in creating a scalable design
  system to support future growth."
  The growth from intern stays as one fact in the meta: Role "UX designer, in-house (from design intern)".

## Appendix B: About page copy

- Intro 1: Hi, I'm a designer based in Helsinki. In 9+ years of design, from graphic design to UX/UI and product design, I've worked across
  in-house teams and consultancies, shaping digital products that are not only functional but genuinely
  meaningful.
- Intro 2: For me, design is about making complex things simple and human. I love turning abstract ideas into
  intuitive experiences that bring clarity, joy and ease to people's everyday lives. I approach each challenge
  with a user-centred mindset and a product-thinking lens, balancing what users need with what the business
  values.
- Intro 3: People I've worked with often describe me as a "ray of sunlight." I care about clear communication
  and building trust and openness in a team, because creativity flows best when people feel safe, encouraged
  and inspired.
- Intro 4: Lately my curiosity has led me to code: I built this site myself, on a design system that both
  people and AI can read. I'm always curious, always learning, and always looking to design with purpose.
- Outside of work:
  - I started playing tennis to connect with my dad, who has played for over 40 years. Now it's one of my
    favourite weekly rituals.
  - I run about 100 km every month (except during Finnish winters, I'm only human).
  - I recently finished my first home renovation. Making a space feel like "me" is incredibly satisfying.
  - I'm (re)learning Finnish, along with AI in design and UX measurement, because staying curious is part of
    who I am.
