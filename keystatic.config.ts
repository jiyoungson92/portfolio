// Content model (Keystatic, local mode). Rules and field meanings: docs/content.md.
// Edit at http://localhost:3000/keystatic during `npm run dev`; the editor is blocked in production
// (src/lib/keystatic-enabled.ts). Files live in content/ and public/images/ in this repository.
//
// NDA content never goes here. A `protected` case is a listing stub only: the fields allowed for it are
// the ones outside `visibility` (title, role, disciplines, timeline year, current, featured). The content
// check (scripts/checks/content.mjs) fails if a protected case has anything else.
import { collection, config, fields, singleton } from "@keystatic/core";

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
        title: fields.slug({ name: { label: "Title", ...required } }),
        role: fields.text({ label: "Role", ...required }),
        disciplines: fields.array(fields.text({ label: "Discipline", ...required }), {
          label: "Disciplines",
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
              period: fields.text({ label: "Period", description: "Display text, e.g. 2021–2022.", ...required }),
              client: fields.text({ label: "Client", ...required }),
              website: fields.url({ label: "Website" }),
              cover: imageWithAlt("Cover", "cases", "Card and case header media. A pattern stands in until there is an image."),
              metrics: fields.array(
                fields.object({
                  value: fields.text({ label: "Value", ...required }),
                  label: fields.text({ label: "Label", ...required }),
                  description: fields.text({ label: "Description", multiline: true }),
                }),
                { label: "Results (metrics)", itemLabel: (props) => `${props.fields.value.value} ${props.fields.label.value}` },
              ),
              awards: fields.array(
                fields.object({
                  name: fields.text({ label: "Award", ...required }),
                  year: fields.integer({ label: "Year" }),
                }),
                { label: "Awards", itemLabel: (props) => props.fields.name.value },
              ),
              brief: fields.object(
                {
                  outcome: fields.text({ label: "One-line outcome", ...required }),
                  context: fields.text({ label: "Short context", multiline: true, ...required }),
                  contextImage: imageWithAlt("Context image", "cases"),
                },
                { label: "Brief (1 min)", description: "Always shown." },
              ),
              standard: fields.object(
                {
                  challenge: fields.text({ label: "Challenge", multiline: true, ...required }),
                  challengeImage: imageWithAlt("Challenge image", "cases"),
                  decisions: fields.array(
                    fields.object({
                      title: fields.text({ label: "Decision", ...required }),
                      body: fields.text({ label: "Description", multiline: true, ...required }),
                      image: imageWithAlt("Decision image", "cases"),
                    }),
                    {
                      label: "Key decisions",
                      description: "1 to 5. The first one is shown on cards at Deep reading.",
                      itemLabel: (props) => props.fields.title.value,
                      validation: { length: { min: 1, max: 5 } },
                    },
                  ),
                },
                { label: "Standard (5 min)", description: "Shown from Standard depth." },
              ),
            }),
          },
        ),
        // Deep (15 min): Markdoc, saved as process.mdoc / learnings.mdoc next to index.yaml.
        // Content fields can't sit inside `visibility`, so they are top-level; they must stay empty for a protected case.
        process: fields.markdoc({ label: "Deep: process", description: "Shown at Deep depth. Leave empty for a protected case." }),
        learnings: fields.markdoc({ label: "Deep: what I learned", description: "Shown at Deep depth. Leave empty for a protected case." }),
      },
    }),
    sideProjects: collection({
      label: "Side projects",
      slugField: "title",
      path: "content/side-projects/*",
      format: { data: "yaml" },
      schema: {
        title: fields.slug({ name: { label: "Title", ...required } }),
        order: fields.integer({ label: "Order", description: "1 = first card.", validation: { isRequired: true, min: 1 } }),
        year: fields.integer({ label: "Year", validation: { isRequired: true } }),
        description: fields.text({ label: "Description", multiline: true, ...required }),
        link: fields.url({ label: "Link" }),
        media: fields.select({
          label: "Card shape",
          description: "Shape treatment when there is no image (design/prototype-spec.md §6).",
          options: [
            { label: "Pebble check", value: "pebble-check" },
            { label: "Ribbon stripes", value: "ribbon" },
            { label: "Moon", value: "moon" },
          ],
          defaultValue: "pebble-check",
        }),
        image: imageWithAlt("Image", "side-projects"),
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
      },
    }),
    about: singleton({
      label: "About",
      path: "content/about",
      format: { data: "yaml" },
      schema: {
        intro: fields.text({ label: "Introduction", multiline: true, ...required }),
        experience: fields.array(
          fields.object({
            company: fields.text({ label: "Company", ...required }),
            role: fields.text({ label: "Role", ...required }),
            period: fields.text({ label: "Period", ...required }),
            description: fields.text({ label: "Description", multiline: true }),
          }),
          { label: "Experience", itemLabel: (props) => `${props.fields.company.value} · ${props.fields.role.value}` },
        ),
        skills: fields.array(fields.text({ label: "Skill", ...required }), { label: "Skills", itemLabel: (props) => props.value }),
        outsideWork: fields.text({ label: "Outside work", multiline: true }),
        portrait: imageWithAlt("Portrait", "about"),
      },
    }),
  },
});
