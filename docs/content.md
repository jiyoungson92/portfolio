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
| Cases | `content/cases/<slug>/index.yaml` + `process.mdoc`, `learnings.mdoc` |
| Side projects | `content/side-projects/<slug>.yaml` |
| Hero | `content/hero.yaml` |
| About | `content/about.yaml` |
| Images | `public/images/cases/<slug>/`, `public/images/side-projects/<slug>/`, `public/images/about/` (in this repository) |

### Editing

1. `npm run dev`, then open http://localhost:3000/keystatic. Saving writes the files above; the site shows the change on the next page load.
2. Commit the changed files on a branch like any other change (`docs/branching.md`).

The editor **only runs in development**. A production build answers 404 for `/keystatic` and `/api/keystatic` (one flag in `src/lib/keystatic-enabled.ts`, used by `src/proxy.ts`, the API route and the editor layout). Tested by `npm run test:admin-route` in CI (`docs/checks.md`).

You can also edit the YAML / Markdoc files by hand; the content check and the build validate them.

## Case schema

Fields in **bold** are the listing stub: the only fields a protected case may have.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| **title** (+ slug) | text → slug | ✓ | URL `/work/<slug>` |
| **role** | text | ✓ | |
| **disciplines** | list of text | ✓ (1+) | |
| **timelineYear** | number | ✓ | timeline group |
| **current** | checkbox | | shown under "Now" instead of the year |
| **featured** → order | checkbox → number | | Selected work, in this order (1 = first; pride, not recency) |
| **visibility** | `public` / `protected` | ✓ | protected = NDA case: listing stub only, everything below must be absent |
| period | text | ✓ | display text |
| client | text | ✓ | |
| website | URL | | |
| cover | image + alt | alt ✓ | card and case header; a pattern stands in without an image |
| metrics | list of value, label, description | | "Results", always shown |
| awards | list of name, year | | |
| Brief: outcome | text, one line | ✓ | |
| Brief: context | multiline text + image/alt | ✓ | |
| Standard: challenge | multiline text + image/alt | ✓ | |
| Standard: key decisions | 1–5 × title, description (multiline), image/alt | ✓ | the first one shows on cards at Deep |
| Deep: process | Markdoc (headings, lists, links, images) | | |
| Deep: what I learned | Markdoc | | |

**Reading depth** (1:1 with the reading controller, `design/prototype-spec.md` §4): Brief = outcome, context, results. Standard = Brief + challenge + key decisions. Deep = Standard + process + what I learned. Lists: Selected cards add role (Standard) and the first key decision (Deep); the timeline adds the outcome (Standard), role and first key decision (Deep).

**Lists**: Selected = featured cases by featured order. Recent = the newest 6, All = every case; both sorted current first, then timeline year (newest first), then featured order, then title (`src/lib/work.ts`).

Multiline text: a blank line starts a new paragraph.

Side projects: title, order, year, description, link, card shape (`pebble-check` / `ribbon` / `moon`, spec §6), image/alt. About: introduction, experience (company, role, period, description), skills, outside work, portrait image/alt. Hero: eyebrow, headline. "How I work now" and Contact are not in the content model yet (`gaps.md`).

## Rules

### Protected (NDA) cases

- NDA content **never** goes in this repository (public, history included). A protected case here is only a listing stub (fields in bold above); its content lives in a private repository, connected in Step 9 (`docs/nda-content.md`).
- **The title of a protected case may only be a title that is already on a public site or is fine to be public.** No client names, product code names or anything the NDA covers in the title, role or disciplines. The content check can't judge this, so it is a **human check**: the owner confirms it in every review summary and PR that adds or changes a protected case (`CLAUDE.md` → Review summary format).
- The content check (`docs/checks.md` → Content) fails if a protected case has any other field, a non-empty `process.mdoc` / `learnings.mdoc`, any other file in its folder, or any file in `public/images/cases/<slug>/`.

### Images

- Images live in this repository (`public/images/…`). Every image has **alt text** (required in the editor; the content check fails without it). Alt text describes what the image shows; purely decorative images don't go in content.
- Until an image exists, leave the image empty and write the alt as `[placeholder] <what goes here>`. The page shows that text in a slot, and the content check lists it as a warning, so every missing image is easy to find.

### Placeholders

- Text not written yet is `[placeholder] …`. The content check warns (never fails) for each one with file and line. Replace them all before launch.
