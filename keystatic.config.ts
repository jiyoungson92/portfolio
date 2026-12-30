// Content model (Keystatic, local mode). Rules and field meanings: docs/content.md.
// Edit at http://localhost:3000/keystatic during `npm run dev`; the editor is blocked in production
// (src/lib/keystatic-enabled.ts). Files live in content/ and public/images/ in this repository.
//
// NDA content never goes here. A `protected` case is a listing stub only: the fields allowed for it are
// the ones outside `visibility` (title, period, disciplines, timeline year, current, featured). The content
// check (scripts/checks/content.mjs) fails if a protected case has anything else.
import { collection, config, fields, singleton } from "@keystatic/core";
import { block } from "@keystatic/core/content-components";

/** Image + required alt text. The image is optional so a placeholder can mark where one goes later. */
function imageWithAlt(label: string, directory: string, description?: string) {
  return fields.object(
    {
      image: fields.image({
        label: `${label}: image`,
        directory: `public/images/${directory}`,
        publicPath: `/images/${directory}/`,
      }),
      alt: fields.text({
        label: `${label}: alt text`,
        description: "Required. Describe what the image shows. Until the image exists, start with [placeholder] and say what goes here.",
        validation: { length: { min: 1 } },
      }),
    },
    { label, description },
  );
}

const required = { validation: { length: { min: 1 } } } as const;

/** Shapes a skill tag can show (the whole shapes, not the fragments or the lake). */
const SKILL_SHAPES = ["pebble", "leaf", "sun", "moon", "drop"] as const;

/** Where case images and videos go: Keystatic adds a folder per case, public/images/cases/<slug>/ (docs/content.md → Images). */
const CASE_IMAGES = { directory: "public/images/cases", publicPath: "/images/cases/" } as const;
const CASE_VIDEOS = { directory: "public/videos/cases", publicPath: "/videos/cases/" } as const;

/** Plain Markdown images in a case body (the media blocks below are preferred: they have captions). */
export const caseBodyImages = CASE_IMAGES;

const altText = (label: string) =>
  fields.text({
    label,
    description: "Required. Describe what the image shows. Until the file exists, start with [placeholder] and say what goes here.",
    ...required,
  });
const caption = () => fields.text({ label: "Caption", description: "Optional. Shown under the media." });
const highlight = () =>
  fields.checkbox({
    label: "Show in Highlights",
    description: "Also show this on the home card in Highlights mode (one per case). Without one, the card shows the cover.",
  });
const wide = () =>
  fields.checkbox({
    label: "Wide",
    description: "Full content width (12 columns) instead of the text column. The section's heading stops being sticky above it.",
  });

/**
 * Media blocks for the case body (Markdoc tags; rendered by src/app/(site)/markdoc.tsx). Formats and size limits:
 * docs/content.md → Images (the content check warns above them). The file may stay empty: the page then shows a
 * placeholder with the alt text, and 8.4b only adds files.
 */
export const caseBodyComponents = {
  label: block({
    label: "Section label",
    description:
      "A short label for the heading right above it (e.g. Background, 01). Under a ## heading it shows small on the left and the heading moves to the right; under a ### heading it shows small above it.",
    schema: {
      text: fields.text({ label: "Label", validation: { length: { min: 1 } } }),
    },
  }),
  figure: block({
    label: "Image",
    description: "One image with alt text and an optional caption.",
    schema: {
      image: fields.image({ label: "Image (JPG or WebP; PNG for screenshots with fine text)", ...CASE_IMAGES }),
      alt: altText("Alt text"),
      caption: caption(),
      wide: wide(),
      highlight: highlight(),
    },
  }),
  "figure-pair": block({
    label: "Two images side by side",
    description: "Side by side from breakpoint.desktop, stacked on mobile. Each image has its own alt text.",
    schema: {
      imageA: fields.image({ label: "First image", ...CASE_IMAGES }),
      altA: altText("First image: alt text"),
      imageB: fields.image({ label: "Second image", ...CASE_IMAGES }),
      altB: altText("Second image: alt text"),
      caption: caption(),
      wide: wide(),
    },
  }),
  video: block({
    label: "Video",
    description: "Muted and looped, plays only while on screen, with a pause button; starts paused under reduced motion.",
    schema: {
      video: fields.file({ label: "Video (MP4, H.264, no sound)", ...CASE_VIDEOS }),
      poster: fields.image({ label: "Poster image (the first frame or a key frame)", ...CASE_IMAGES }),
      alt: altText("Description (what happens in the video)"),
      caption: caption(),
      wide: wide(),
      highlight: highlight(),
    },
  }),
};

export default config({
  storage: { kind: "local" },
  ui: { brand: { name: "Portfolio content" } },
  collections: {
    cases: collection({
      label: "Cases",
      slugField: "title",
      path: "content/cases/*/",
      format: { data: "yaml" },
      columns: ["title"],
      schema: {
        // Listing stub: the only fields a protected case may have (design/prototype-spec.md §5).
        title: fields.slug({ name: { label: "Title", ...required } }),
        period: fields.text({ label: "Period", description: "Display text, e.g. 2023 to 2025.", ...required }),
        disciplines: fields.array(fields.text({ label: "Discipline", ...required }), {
          label: "Category",
          description: "Shown as the category, joined with commas, e.g. Research, concept, UX/UI.",
          itemLabel: (props) => props.value,
          validation: { length: { min: 1 } },
        }),
        timelineYear: fields.integer({ label: "Timeline year", validation: { isRequired: true, min: 2000, max: 2100 } }),
        current: fields.checkbox({ label: "Current", description: "Shown under \"Now\" in the timeline instead of its year." }),
        featured: fields.conditional(fields.checkbox({ label: "Featured (Selected work)" }), {
          true: fields.object({
            order: fields.integer({ label: "Featured order", description: "1 = first card.", validation: { isRequired: true, min: 1 } }),
          }),
          false: fields.empty(),
        }),
        visibility: fields.conditional(
          fields.select({
            label: "Visibility",
            description: "protected = NDA case: only the fields above are allowed in this repository; its content lives in the private repository.",
            options: [
              { label: "Public", value: "public" },
              { label: "Protected (NDA, listing only)", value: "protected" },
            ],
            defaultValue: "public",
          }),
          {
            protected: fields.empty(),
            public: fields.object({
              role: fields.text({ label: "Role", ...required }),
              client: fields.text({ label: "Client", ...required }),
              contribution: fields.array(fields.text({ label: "Contribution", ...required }), {
                label: "Contribution",
                description: "What you did yourself, e.g. product planning, UX/UI design, workshops. Shown in the case page header, joined with commas.",
                itemLabel: (props) => props.value,
                validation: { length: { min: 1 } },
              }),
              website: fields.url({
                label: "Website",
                description: "Only while the service is live. Shown as a small \"Visit site\" link under the case header.",
              }),
              cover: imageWithAlt("Cover", "cases", "Home card and case page media. A pattern stands in until there is an image."),
              summary: fields.object(
                {
                  outcome: fields.text({ label: "One-line outcome", ...required }),
                  context: fields.text({ label: "Short context", multiline: true, ...required }),
                  metrics: fields.array(
                    fields.object({
                      value: fields.text({ label: "Value", ...required }),
                      label: fields.text({ label: "Label", ...required }),
                      description: fields.text({ label: "Description", description: "Case page only.", multiline: true }),
                      estimated: fields.checkbox({
                        label: "Estimated",
                        description: "Marks the label with * and adds a \"* Estimated\" note under the numbers.",
                      }),
                    }),
                    {
                      label: "Results (metrics)",
                      description: "Up to 4.",
                      itemLabel: (props) => `${props.fields.value.value} ${props.fields.label.value}`,
                      validation: { length: { max: 4 } },
                    },
                  ),
                  award: fields.text({ label: "Award", description: "One line, e.g. Red Dot Award: Brands & Communication Design 2019." }),
                  solution: fields.text({
                    label: "Solution in one sentence",
                    description: "The solution as a whole, from the case page's Solution section. Highlights card, above the features.",
                    multiline: true,
                  }),
                  features: fields.array(fields.text({ label: "Feature", ...required }), {
                    label: "Features in one line each",
                    description: "Up to 3, in the order of the case page's features. Highlights card only.",
                    itemLabel: (props) => props.value,
                    validation: { length: { max: 3 } },
                  }),
                },
                {
                  label: "Summary",
                  description:
                    "Deep dive card: the outcome (write the key numbers into it). Highlights card: client, role, context, features, numbers and award. The top of the case page uses outcome, context, numbers and award.",
                },
              ),
            }),
          },
        ),
        // The full story (Deep dive), saved as body.mdoc next to index.yaml. Content fields can't sit inside
        // `visibility`, so it is top-level; it must stay empty for a protected case.
        body: fields.markdoc({
          label: "Body (the full story)",
          description: "Sections as ## titles, each followed by a Section label (Background, Problem, User research, Concept development, Solution with ### features 01–03, Impact, Learning): each is a row of the case page (label left, title and text right). Media: the Image, Two images and Video blocks. Leave empty for a protected case.",
          options: { image: CASE_IMAGES },
          components: caseBodyComponents,
        }),
      },
    }),
    sideProjects: collection({
      label: "Side projects",
      slugField: "title",
      path: "content/side-projects/*",
      format: { data: "yaml" },
      schema: {
        title: fields.slug({ name: { label: "Title", ...required } }),
        order: fields.integer({ label: "Order", description: "Order within a year: cards show the newest year first, then 1, 2, 3…", validation: { isRequired: true, min: 1 } }),
        year: fields.integer({ label: "Year", validation: { isRequired: true } }),
        category: fields.text({ label: "Category", description: "Shown next to the year, e.g. Strategy or UX/UI.", ...required }),
        description: fields.text({ label: "Description", multiline: true, ...required }),
        link: fields.url({ label: "Link" }),
        media: fields.select({
          label: "Card shape",
          description: "Shape treatment when there is no image (design/prototype-spec.md §7).",
          options: [
            { label: "Pebble check, tone-on-tone", value: "pebble-check" },
            { label: "Ribbon stripes, lemon", value: "ribbon" },
            { label: "Moon on viridian", value: "moon" },
          ],
          defaultValue: "pebble-check",
        }),
        image: imageWithAlt("Image", "side-projects"),
        status: fields.text({
          label: "Status",
          description: "Optional. A short status shown as a tag, e.g. Live or Concept, Maven course 2025.",
        }),
        highlight: fields.checkbox({
          label: "Show in Highlights",
          description: "Also list this project on the home page in Highlights (name, one line, status). Deep dive shows every project as a card.",
        }),
      },
    }),
  },
  singletons: {
    hero: singleton({
      label: "Hero",
      path: "content/hero",
      format: { data: "yaml" },
      schema: {
        eyebrow: fields.text({ label: "Eyebrow", ...required }),
        headline: fields.text({ label: "Headline (one-sentence introduction)", multiline: true, ...required }),
        supportingLine: fields.text({ label: "Supporting line", description: "One or two sentences under the headline.", multiline: true, ...required }),
        highlightsHeadline: fields.text({
          label: "Headline in Highlights",
          description: "The short version: who you are, what you bring. Words it shares with the headline stay in place when the reader switches modes.",
          multiline: true,
          ...required,
        }),
        highlightsLine: fields.text({ label: "Line under it in Highlights", description: "Where you are now.", ...required }),
      },
    }),
    work: singleton({
      label: "Work (home section titles)",
      path: "content/work",
      format: { data: "yaml" },
      schema: {
        titleDeepDive: fields.text({ label: "Title in Deep dive", description: "The section title in Deep dive. {selected} becomes the number of selected cases, {total} the number of all cases.", ...required }),
        titleHighlights: fields.text({ label: "Title in Highlights (TL;DR)", description: "The section title in TL;DR. {selected} becomes the number of selected cases, {total} the number of all cases.", ...required }),
      },
    }),
    howIWork: singleton({
      label: "How I work now (About page)",
      path: "content/how-i-work",
      format: { data: "yaml" },
      schema: {
        body: fields.text({ label: "Text", multiline: true, ...required }),
        markers: fields.array(fields.text({ label: "Marker", ...required }), {
          label: "Markers",
          description: "Short lines shown as a list with pebble bullets.",
          itemLabel: (props) => props.value,
        }),
      },
    }),
    reading: singleton({
      label: "Reading switch hints",
      path: "content/reading",
      format: { data: "yaml" },
      schema: {
        hintDeepDive: fields.text({ label: "Hint for Deep dive", description: "One short line in the tooltip on the header's Deep dive option.", ...required }),
        hintHighlights: fields.text({ label: "Hint for TL;DR", description: "One short line in the tooltip on the header's TL;DR option.", ...required }),
      },
    }),
    contact: singleton({
      label: "Contact",
      path: "content/contact",
      format: { data: "yaml" },
      schema: {
        heading: fields.text({ label: "Heading", ...required }),
        linkedin: fields.url({ label: "LinkedIn profile", validation: { isRequired: true } }),
        // The email address is not edited here: it must not be plain text in the repository or the HTML.
        // It lives encoded in src/lib/contact-email.ts and the mailto link is built in the browser (docs/decisions.md).
      },
    }),
    homeHowIWork: singleton({
      label: "How I work (home)",
      path: "content/home-how-i-work",
      format: { data: "yaml" },
      schema: {
        sentence: fields.text({ label: "Sentence", description: "One sentence above the skill tags. The tags are the About page's \"What I do\" list.", multiline: true, ...required }),
      },
    }),
    about: singleton({
      label: "About",
      path: "content/about",
      format: { data: "yaml" },
      schema: {
        title: fields.text({ label: "Intro title", description: "Left heading of the first section, e.g. Curious by nature, driven by design.", ...required }),
        intro: fields.text({ label: "Introduction", description: "Paragraphs separated by a blank line.", multiline: true, ...required }),
        whatIDo: fields.array(
          fields.object({
            label: fields.text({ label: "Skill", ...required }),
            shape: fields.select({
              label: "Shape icon",
              description: "Shown on the home page tags.",
              options: SKILL_SHAPES.map((value) => ({ label: value, value })),
              defaultValue: "pebble",
            }),
          }),
          { label: "What I do", description: "Skills: a plain list on About, quiet label tags on the home page.", itemLabel: (props) => props.fields.label.value },
        ),
        cv: fields.url({ label: "CV link", description: "Path to the PDF in public/cv/, e.g. /cv/cv-jiyoung-son.pdf. \"Download CV\" (under Experience) opens it in a new tab and stays hidden until it is set." }),
        experience: fields.array(
          fields.object({
            role: fields.text({ label: "Role", ...required }),
            company: fields.text({ label: "Company", ...required }),
            city: fields.text({ label: "City", ...required }),
            dates: fields.text({ label: "Dates", description: "Display text, e.g. Dec 2025 – Current.", ...required }),
            logo: fields.image({
              label: "Company logo",
              description: "Optional. Shown at 28px next to the company name, so it is decorative (empty alt). SVG, or PNG/WebP at 56px. Until it exists, a placeholder with the initial.",
              directory: "public/images/logos",
              publicPath: "/images/logos/",
            }),
          }),
          { label: "Experience", description: "Newest first.", itemLabel: (props) => `${props.fields.role.value} · ${props.fields.company.value}` },
        ),
        outsideWork: fields.array(
          fields.object({
            text: fields.text({ label: "Text", multiline: true, ...required }),
            image: imageWithAlt("Photo", "about"),
          }),
          { label: "Outside of work", description: "4 cards (2 × 2).", itemLabel: (props) => props.fields.text.value.slice(0, 40) },
        ),
        portrait: imageWithAlt("Portrait", "about", "Pebble-shaped on the top band."),
      },
    }),
  },
});
