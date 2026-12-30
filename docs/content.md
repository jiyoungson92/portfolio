# Content

> **Copy is not decided yet. Don't invent it; ask.**
> Don't write copy, bios, project descriptions or case-study text. Ask the owner. Unwritten text is `[placeholder]`.

## Decided so far

| Item | Value | Where |
| --- | --- | --- |
| Site title | "Jiyoung Son" | `src/app/layout.tsx` metadata |
| Site description | "Product designer based in Helsinki" (**temporary**, to be polished) | `src/app/layout.tsx` metadata |
| Language | English (`lang="en"`) | `src/app/layout.tsx` |
| Case page title | "<Case title> · Jiyoung Son", description = the one-line outcome | `src/app/(site)/work/[slug]/page.tsx` |

## Where content lives (Step 8.2b)

Keystatic **0.6.10** (`@keystatic/core`, `@keystatic/next` 5.0.5), **local mode only**. The schema is `keystatic.config.ts`; pages read it with `src/lib/content.ts`.

| Content | File |
| --- | --- |
| Cases | `content/cases/<slug>/index.yaml` + `body.mdoc` (public only) |
| Side projects | `content/side-projects/<slug>.yaml` |
| Hero | `content/hero.yaml` |
| Work section title (one per reading mode; may use `{selected}` and `{total}`) | `content/work.yaml` |
| How I work (home: one sentence above the skill tags) | `content/home-how-i-work.yaml` |
| How I work now (About page) | `content/how-i-work.yaml` |
| Reading switch hints (the header Deep dive / TL;DR tooltips) | `content/reading.yaml` |
| Contact | `content/contact.yaml` (heading, LinkedIn; the email is not here, see below) |
| About | `content/about.yaml` |
| Images | `public/images/cases/<slug>/`, `public/images/side-projects/<slug>/`, `public/images/about/`, company logos in `public/images/logos/` (in this repository) |
| Videos | `public/videos/cases/<slug>/` (the body's video blocks) |

### Editing

1. `npm run dev`, then open http://localhost:3000/keystatic. Saving writes the files above; the site shows the change on the next page load.
2. Commit the changed files on a branch like any other change (`docs/branching.md`).

The editor **only runs in development**. A production build answers 404 for `/keystatic` and `/api/keystatic` (one flag in `src/lib/keystatic-enabled.ts`, used by `src/proxy.ts`, the API route and the editor layout). Tested by `npm run test:admin-route` in CI (`docs/checks.md`).

You can also edit the YAML / Markdoc files by hand; the content check and the build validate them.

## Case schema

Fields in **bold** are the listing stub: the only fields a protected case may have (spec v3 §5: title, period, category, order).

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| **title** (+ slug) | text → slug | ✓ | URL `/work/<slug>` |
| **period** | text | ✓ | display text, e.g. "2023 to 2025", "Dec 2025 to now" (quote a bare year in YAML: `"2021"`) |
| **disciplines** | list of text | ✓ (1+) | shown as the category, joined with commas |
| **timelineYear** | number | ✓ | timeline group and order |
| **current** | checkbox | | shown under "Now" instead of the year |
| **featured** → order | checkbox → number | | Selected work, in this order (1 = first; pride, not recency) |
| **visibility** | `public` / `protected` | ✓ | protected = NDA case: listing stub only, everything below must be absent |
| role | text | ✓ | |
| client | text | ✓ | case page header "Client" |
| contribution | list of text | ✓ (1+) | case page header "Contribution": what the owner did (e.g. product planning, UX/UI design, workshops), joined with commas. The category (disciplines) is not in the case header, only in the timeline and lists (owner, 8.4a) |
| website | URL | | only while the service is live: a small "Visit site ↗" link under the case header facts (owner, 8.4a) |
| cover | image + alt | alt ✓ | home card and the case page (full width under the back link); a pattern stands in without an image |
| Summary: outcome | text, one line | ✓ | the Deep dive card, with the key numbers written into the sentence (owner, work polish) |
| Summary: context | multiline text | ✓ | |
| Summary: metrics | up to 4 × value, label, description, estimated | | "The impact"; the description shows on the case page only. Estimated (checkbox): a * after the label and a "* Estimated" note under the numbers (owner, work polish) |
| Summary: award | text, one line | | |
| Summary: solution | one sentence | | the Highlights card, under the "Solution" label and above the features: the solution as a whole, from the case page's Solution section (owner, work polish) |
| Summary: features | up to 3 × one line | | the Highlights card: the case page's features 01–03, one line each (owner, work polish; replaced the key decision) |
| body | Markdoc (`body.mdoc`: headings, lists, links, media blocks) | | the full story in the old site's structure (owner, 8.4b; it replaced the 8.4a order): Background → Problem → User research (or Process) → Concept development (or Approach) → Solution with `###` features 01–03 → Impact → Learning. Each `##` is a descriptive title with a Section label right after it (`{% label text="Background" /%}`; a case keeps its own label words, e.g. Sokos "Why website renewal?"); each feature `###` gets a label too ("01"). The page appends the numbers and award to the section labelled Impact (a separate "The impact" section at the end if there is none). Each `##` is a row of the case page's 4/8 grid: the label small on the left, the title and content on the right (a `##` without a label keeps its heading on the left) |

**Case page** (`src/app/(site)/work/[slug]/page.tsx`, Step 8.4a, revised after the owner's review): back link, the cover, then in story order (owner, 8.4a review): the title and the short context (Text `lg`, the situation), the facts as labelled pairs (Client, Period, Role, Contribution; labels in semibold capitals, `font.letter-spacing.caps`) in a column right of the title and context from `breakpoint.desktop` (8/4 of the grid, one under another; 2 columns on mobile; owner, 8.4b) with a small "Visit site ↗" link while the service is live, then in Highlights the one-line outcome (Text `xl`, what changed) right above the 4 numbers that back it (the hero style: display font, fluid 40 → 80px, ultramarine, 2 × 2; each number and its label are one heading, the label above the number in the facts' label style (small semibold capitals, muted, `font.letter-spacing.caps`); owner, 8.4b), and the award. Text keeps to a readable line length (`layout.measure.text`, about 640px). Groups are 48px apart (`space.stack.xl`). Highlights stops there with the "Take the deep dive" hint. Deep dive adds the body in the same 4/8 grid as About (`MarkdocSections` in `src/app/(site)/markdoc.tsx`): a section nav card on the left and every section's title (Heading `section`) and content on the right (owner, 8.4b). The nav (`src/app/(site)/section-nav.tsx`, `aria-label="Case sections"`, no visible title) has the header pill's surface (translucent, blurred, hairline border) and type (body font, 16px). It lists all section labels at once and sticks while the page scrolls; the section being read gets the pill's sand background, semibold weight and the lemon pebble (the others regular), its features open under it beside a rail line, and each label jumps to its place. The nav fades in quickly (`motion.interaction`, 150ms) once the first section fills the bottom third of the screen and is inert until then. A ribbon line in ultramarine (Pattern `ribbon-line`, `color.shape.1`, 32px) sets the body apart from the header (owner, 8.4b: a hairline felt stark; the green one stays at the story's end). Below `breakpoint.desktop` there is no nav: each label shows small above its title. The numbers and award move out of the top into the body's Impact section, under its own text; the outcome line stays in Highlights only (owner, 8.4b). The left column doesn't stick and sections are divided by space instead of hairlines: text and media share the right column's width so text ends where the images end (owner, 8.4b), features (`###`, label above) are 48px apart. Then one ribbon line (Pattern `ribbon-line`, viridian) across the content width, 32px tall (`layout.case-end.ribbon-height`), with generous space, ends the story, and Ask and More work follow with space only (no hairlines; the ribbon band stays the home page's Contact mark; owner, 8.4a).

**Media blocks in the body** (Keystatic: the body's insert menu; fields in `keystatic.config.ts` → `caseBodyComponents`):

| Block (Markdoc tag) | Fields | Shows |
| --- | --- | --- |
| Section label (`{% label %}`) | text | right after a `##` or `###`: a `##` label shows small on the left and moves the heading to the right; a `###` label shows small above it |
| Image (`{% figure %}`) | image, **alt** ✓, caption, wide, Show in Highlights | one image at its own aspect ratio, caption under it |
| Two images side by side (`{% figure-pair %}`) | first image + **alt** ✓, second image + **alt** ✓, caption, wide | side by side from `breakpoint.desktop`, stacked on mobile |
| Video (`{% video %}`) | video (MP4), poster image, **description** ✓ (the alt), caption, wide, Show in Highlights | muted, looped, plays only while on screen, Pause/Play button (WCAG 2.2.2) inside the video at the bottom left, a small dark frosted icon button (Button overlay, `sm`, icon-only; owner, work polish), starts paused under reduced motion; the poster shows until it plays |

**Show in Highlights** (owner, 8.4a): the home card's Highlights media is picked from the body, not kept in a separate field. Tick "Show in Highlights" on one Image or Video block (owner, 8.4b: the card has one visual); the card shows it at 16:10, cropped to fill (a video plays muted with a pause button, an image is a still, an empty file shows the placeholder). Without one, the card shows the cover. The content check fails more than one and warns on a ticked Two-images block (not shown on the card).

**Media slot rule** (owner, 8.4a): every body image or video is optional; only the cover is expected. At most one per `##` section and one per `###` item (a feature under Solution, usually 3). A feature may get an image, a video or a GIF, case by case; a GIF is converted to a video block (see Preparing media). Learning has an optional slot for a photo from the award. The content check warns (never fails) when a section or item has more than one.

- **Wide**: the block takes the full content width (12 columns) instead of the text column (8). The section's sticky heading stops above it; the text after it continues in the right column.
- Leave the file empty until it exists: the page shows a 16:10 placeholder with its kind ("Image" or "Video") and the alt text, and the content check lists the `[placeholder]` alt as a warning. Step 8.4b then only adds files in the editor.
- Written by hand it looks like `{% figure image="/images/cases/sokos/booking-flow.webp" alt="…" caption="…" /%}`. A plain Markdown image (`![alt](src)`) still works but has no caption; use the Image block.

**Reading mode** (the header switch, `design/prototype-spec.md` §4):
- **Highlights** (default; the one-pager to skim, owner 8.3b): Selected cards on the home page are full width, and one card fits a laptop screen (about 1440 × 900) without scrolling (owner, 8.4b). From `breakpoint.wide` (owner, work polish; was `breakpoint.desktop`) the one visual (the body's "Show in Highlights" block, else the cover) fills the left half at 16:10 and the text sits on the right; on mobile the visual is on top. Text order (owner, work polish): title, meta (period · disciplines), the client and role side by side, the context (body text in ink), a small "Solution" label (the case page's section label) over one sentence on the solution and the features in one line each, up to 4 numbers in a 2 × 2 grid with the label above the number, then the award (a small sun before it), with no link. The visual's corners use `radius.inset` (8px), smaller than the card's 16px (owner, work polish). From `breakpoint.wide` the client, role and award sit under the visual on the left, the award level with the end of the text column; the title, context, solution and numbers on the right (owner, work polish). The text column comes first in the HTML, so assistive technology meets the title first. Three text sizes only: the title size (title and numbers, Heading `item`), the body size (Text `md` in ink: client, role, context, features) and the small size (Text `sm`, muted: meta, award). The labels (Client, Role, Solution, number labels) are small capitals like the case page's facts (owner, work polish). Text `xl` stays on the case page header. Other cases are not shown. A protected Selected case shows "The full story is shared on request." The case page shows the summary and a "Take the deep dive" hint.
- **Deep dive** (case by case): every case links to its page as a whole card or row with an arrow. Selected cards are horizontal and short (cover left; title, meta and the outcome with its key numbers right; owner, work polish: no role). The case page adds the body. A protected case links to its public summary page: period, disciplines and title, the one line "The full story is shared on request.", an "Ask for the full story" link to Contact, and a placeholder slot where the password goes. No body, no images. Unlocking its story with a password per case is Step 9 (`docs/decisions.md` → NDA cases).

**Lists**: the home Work section is one timeline with every case (`groupByYear`): current first, then timeline year (newest first), then featured order, then title (`src/lib/work.ts`). Selected (featured) cases are large cards inside it, the others thin rows. "More work" on a case page: 3 other cases, featured first.

Multiline text: a blank line starts a new paragraph.

Side projects: title, order, year, category, description, link, card shape (`pebble-check` tone-on-tone / `ribbon` lemon stripes / `moon` on viridian, spec §7), image/alt, status (optional, shown as a `Tag`), Show in Highlights (owner, after 8.5: the home page shows every project as a card in Deep dive, newest year first then order, 3 to a row at most (`layout.card.min-width.lg`); Highlights shows only the marked ones, as the same cards; About has no side projects). About (`design/prototype-spec.md` §8): intro title, introduction (4 paragraphs), What I do (skills: label + shape icon; a plain list on About, quiet tags on the home page), CV link (a path to the PDF in `public/cv/`; "Download CV ↗" under Experience only opens it in a new tab and stays hidden until it is set; owner, after 8.5), experience (role, company, city, dates, optional logo: decorative next to the company name, `alt=""`; SVG, or PNG/WebP at 56px, 2× the 28px slot; a placeholder initial until then), outside of work (text + image/alt, 4 cards), portrait image/alt. How I work (home): one sentence. Hero: eyebrow, headline, supporting line (Deep dive), and the Highlights headline and the line under it (owner, after 8.5: in Highlights the hero is short so the cases show on the first screen; the line stands alone, with no link to the cases, which start right below; owner). How I work now (About page): text, markers (pebble bullets). Contact: heading, LinkedIn URL.

**Contact email:** not in Keystatic and never plain text in the repository or the HTML. It is stored encoded in `src/lib/contact-email.ts` and the `mailto:` link is built in the browser (`docs/decisions.md` → Contact email built at runtime). To change it, re-encode as that file's comment says.

## Rules

### Protected (NDA) cases

- NDA content **never** goes in this repository (public, history included). A protected case here is only a listing stub (fields in bold above); its content lives in a private repository, connected in Step 9 (`docs/nda-content.md`).
- **The title of a protected case may only be a title that is already on a public site or is fine to be public.** No client names, product code names or anything the NDA covers in the title, role or disciplines. The content check can't judge this, so it is a **human check**: the owner confirms it in every review summary and PR that adds or changes a protected case (`CLAUDE.md` → Review summary format).
- The content check (`docs/checks.md` → Content) fails if a protected case has any other field, a non-empty `body.mdoc`, any other file in its folder, or any file in `public/images/cases/<slug>/`.

### Images

- Images live in this repository (`public/images/…`). Every image has **alt text** (required in the editor; the content check fails without it). Alt text describes what the image shows; purely decorative images don't go in content.
- Until an image exists, leave the image empty and write the alt as `[placeholder] <what goes here>`. The page shows that text in a slot, and the content check lists it as a warning, so every missing image is easy to find.
- Images render with `next/image`. The build reads each file's pixel size (`image-size`, in `src/lib/content.ts`), so the editor needs no width or height. `sizes` comes from the layout tokens: `npm run tokens` writes `src/styles/media-sizes.ts` (generated; wide, content, and a half of each), and each place an image can sit uses one of them.
- The editor saves a case's files in a folder per case: `public/images/cases/<slug>/` and `public/videos/cases/<slug>/` (Keystatic adds the slug to the field's public path).

**Formats and size limits** (Step 8.4a, TEMPORARY, `gaps.md`; the content check warns above them, it never fails):

| Kind | Format | Size |
| --- | --- | --- |
| Image | WebP or JPG; PNG only for screenshots with fine text | longest edge ≤ 2400px, **≤ 500 KB** |
| Video | **MP4, H.264**, no sound track, `faststart` (plays before it has fully loaded) | ≤ 1920px wide (1600px if it would be over 5 MB), ≤ 30 s, **≤ 5 MB** |
| Video poster | WebP or JPG, a frame taken from the video | as an image |
| GIF (from the owner) | converted to an MP4 video block in 8.4b, never published as `.gif` | as a video (the owner's GIF up to 5 MB) |

The check measures file size only (not pixels, length or codec); the preparation script below makes the rest true.

### Preparing media (Step 8.4b)

1. The owner puts the original files outside the repository (`~/Documents/portfolio-assets/`, 8.4b; never inside the working copy) with a list of "file → slot" (the slots are the `[placeholder]` alts the content check lists).
2. Before converting, look at every screen for data that must not be public: customer names, prices, internal URLs, people's faces. Public cases only (Sokos, Finnair onboard); protected originals never enter the repository, not even temporarily.
3. Images from the old Framer site: `node scripts/media/fetch-framer.mjs <export.csv> <originals>` reads only the public cases' rows (by Framer slug) and saves each image cell's file to `<originals>/<case>/framer/`; it lists what it couldn't download.
4. Convert with `node scripts/media/prepare.mjs <originals>` (its JOBS list is the "file → slot" list): images with `sharp` (devDependency; resize to the limit, WebP q80, lower until ≤ 500 KB, **no EXIF or location data**); videos with `ffmpeg` (`brew install ffmpeg`; H.264, CRF 28 and up, no audio, `+faststart`, 1920px wide, 1600px if over 5 MB); every poster is a frame taken from its video (owner, 8.4a). A GIF (up to 5 MB from the owner) becomes an MP4 video block the same way: a GIF can't be paused (WCAG 2.2.2) and is several times larger than the same clip as MP4; the content check warns on any `.gif` in `public/`. Output: `public/images|videos/cases/<slug>/<slot>.<ext>`, short lowercase names (e.g. `decision-1-booking-flow.webp`).
5. In the editor, point each slot to its file and replace the `[placeholder]` alt with real alt text. Run `npm run check` (no media warnings) and look at both reading modes at 375 and 1320.

### Placeholders

- Text not written yet is `[placeholder] …`. The content check warns (never fails) for each one with file and line. Replace them all before launch.
