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
| Work section intro (one line per reading mode) | `content/work.yaml` |
| How I work (home: one sentence above the skill tags) | `content/home-how-i-work.yaml` |
| How I work now (About page) | `content/how-i-work.yaml` |
| Contact | `content/contact.yaml` (heading, LinkedIn; the email is not here, see below) |
| About | `content/about.yaml` |
| Images | `public/images/cases/<slug>/`, `public/images/side-projects/<slug>/`, `public/images/about/`, company logos in `public/images/logos/` (in this repository) |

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
| client | text | ✓ | |
| website | URL | | |
| cover | image + alt | alt ✓ | card and case header; a pattern stands in without an image |
| visuals | up to 2 × (video file, image, alt) | alt ✓ | Deep dive home card only, before the metrics. Video (`public/videos/cases/`) plays muted and looped with the image as its poster; image alone is a still; neither = a placeholder showing the alt text. The content check fails a missing video or image file |
| Summary: outcome | text, one line | ✓ | |
| Summary: context | multiline text | ✓ | |
| Summary: metrics | up to 4 × value, label, description | | "Results"; the description shows on the case page only |
| Summary: award | text, one line | | |
| Summary: key decision | text, one line | ✓ | the Deep dive card |
| body | Markdoc (`body.mdoc`: headings, lists, links, images) | | the full story: sections as `##` (The challenge, Key decisions with `###` per decision, Process, What I learned) |

**Reading mode** (the header switch, `design/prototype-spec.md` §4):
- **Highlights** (default; the one-pager to skim, owner 8.3b): Selected cards on the home page are full width and show the most: outcome, context, the `visuals` large (the cover pattern when there are none), up to 4 numbers and the award, with no link. Other cases are not shown. A protected Selected case shows "The full story is shared on request." The case page shows the summary and a "Take the deep dive" hint.
- **Deep dive** (case by case): every case links to its page as a whole card or row with an arrow. Selected cards are horizontal and short (cover left; outcome, role, key decision right). The case page adds the body. A protected case links to its public summary page (title, period, disciplines, "Ask for the full story"); unlocking its story with a password per case is Step 9 (`docs/decisions.md` → NDA cases).

**Lists**: the home Work section is one timeline with every case (`groupByYear`): current first, then timeline year (newest first), then featured order, then title (`src/lib/work.ts`). Selected (featured) cases are large cards inside it, the others thin rows. "More work" on a case page: 3 other cases, featured first.

Multiline text: a blank line starts a new paragraph.

Side projects: title, order, year, category, description, link, card shape (`pebble-check` tone-on-tone / `ribbon` lemon stripes / `moon` on viridian, spec §7), image/alt. About (`design/prototype-spec.md` §8): intro title, introduction (4 paragraphs), What I do (skills: label + shape icon; a plain list on About, quiet tags on the home page), CV link (CV and "View my CV" stay hidden until it is set), experience (role, company, city, dates, optional logo: alt = the company name, a placeholder initial until then), outside of work (text + image/alt, 4 cards), portrait image/alt. How I work (home): one sentence. Hero: eyebrow, headline, supporting line. How I work now (About page): text, markers (pebble bullets). Contact: heading, LinkedIn URL.

**Contact email:** not in Keystatic and never plain text in the repository or the HTML. It is stored encoded in `src/lib/contact-email.ts` and the `mailto:` link is built in the browser (`docs/decisions.md` → Contact email built at runtime). To change it, re-encode as that file's comment says.

## Rules

### Protected (NDA) cases

- NDA content **never** goes in this repository (public, history included). A protected case here is only a listing stub (fields in bold above); its content lives in a private repository, connected in Step 9 (`docs/nda-content.md`).
- **The title of a protected case may only be a title that is already on a public site or is fine to be public.** No client names, product code names or anything the NDA covers in the title, role or disciplines. The content check can't judge this, so it is a **human check**: the owner confirms it in every review summary and PR that adds or changes a protected case (`CLAUDE.md` → Review summary format).
- The content check (`docs/checks.md` → Content) fails if a protected case has any other field, a non-empty `body.mdoc`, any other file in its folder, or any file in `public/images/cases/<slug>/`.

### Images

- Images live in this repository (`public/images/…`). Every image has **alt text** (required in the editor; the content check fails without it). Alt text describes what the image shows; purely decorative images don't go in content.
- Until an image exists, leave the image empty and write the alt as `[placeholder] <what goes here>`. The page shows that text in a slot, and the content check lists it as a warning, so every missing image is easy to find.

### Placeholders

- Text not written yet is `[placeholder] …`. The content check warns (never fails) for each one with file and line. Replace them all before launch.
