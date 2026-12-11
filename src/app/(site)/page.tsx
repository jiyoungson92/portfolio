import { Card } from "@/components/Card";
import { Heading } from "@/components/Heading";
import { Pattern } from "@/components/Pattern";
import { Shape } from "@/components/Shape";
import { Text } from "@/components/Text";
import { getAbout, getCaseSummaries, getContact, getHero, getHowIWork, getSideProjects, paragraphs, type SideProject } from "@/lib/content";
import { selectedCases } from "@/lib/work";
import { AskTrigger } from "./ask";
import { ContactEmail } from "./contact-email";
import { ContentImageView } from "./content-image";
import { HeroComposition } from "./hero-composition";
import { cardGridSmall, container, dividedSection, plainList, sections, textLink } from "./layout-classes";
import { WorkList } from "./work-bits";

// Home (design/prototype-spec.md §1). Content comes from content/ (docs/content.md).
// Sections sit in the page container, except the full-width bands (Work's sand background, Contact's ribbon).

/** Side project media: the image, or its shape treatment (spec §7). */
function SideMedia({ project, index }: { project: SideProject; index: number }) {
  if (project.image.src) return <ContentImageView image={project.image} />;
  if (project.media === "moon") {
    return (
      <div className="aspect-layout-aspect-media flex items-center justify-center bg-shape-color-4">
        <Shape name="moon" size={64} color="color.shape.3" />
      </div>
    );
  }
  return (
    <div className="aspect-layout-aspect-media">
      {project.media === "ribbon" ? (
        <Pattern motif="ribbon" foreground="color.shape.3" seed={index + 1} />
      ) : (
        // Spec: tone-on-tone; Pattern has no tone-on-tone colors yet (gaps.md).
        <Pattern motif="pebble" foreground="color.shape.1" seed={index + 1} />
      )}
    </div>
  );
}

export default async function Home() {
  const [hero, cases, howIWork, sideProjects, about, contact] = await Promise.all([
    getHero(),
    getCaseSummaries(),
    getHowIWork(),
    getSideProjects(),
    getAbout(),
    getContact(),
  ]);
  const selectedCount = selectedCases(cases).length;

  return (
    <main>
      <div className={sections}>
        <section aria-labelledby="hero-title" className={`${container} grid grid-cols-layout-grid-columns gap-layout-card-gap items-center pt-layout-section-gap`}>
          <div className="col-span-(--layout-grid-columns) breakpoint-desktop:col-span-(--layout-hero-span-text) flex flex-col gap-space-stack-md">
            <Text tone="secondary">{hero.eyebrow}</Text>
            <Heading id="hero-title" level={1} size="hero">
              {hero.headline}
            </Heading>
            <Text size="lg" className="max-w-layout-measure-lead">
              {hero.supportingLine}
            </Text>
          </div>
          <div className="col-span-(--layout-grid-columns) breakpoint-desktop:col-span-(--layout-hero-span-media) flex flex-col items-center gap-space-stack-md">
            <HeroComposition />
            {/* Moves onto the lake with the Button variant for dark surfaces (owner's /add-component, docs/decisions.md). */}
            <AskTrigger />
          </div>
        </section>

        <section id="work" aria-labelledby="work-title" className="bg-color-background-subtle py-layout-section-gap">
          <div className={`${container} flex flex-col gap-layout-card-gap`}>
            <div className="flex flex-col gap-space-stack-xs">
              <Heading id="work-title" level={2} size="section">
                Work, 2018 to now
              </Heading>
              <Text tone="secondary">
                {selectedCount} selected, {cases.length} in total
              </Text>
            </div>
            <WorkList cases={cases} />
          </div>
        </section>

        <section id="how-i-work" aria-labelledby="how-title" className={`${container} grid grid-cols-layout-grid-columns gap-layout-card-gap`}>
          <Heading id="how-title" level={2} size="section" className="col-span-(--layout-grid-columns)">
            How I work now
          </Heading>
          <div className="col-span-(--layout-grid-columns) breakpoint-desktop:col-span-(--layout-hero-span-text) flex flex-col gap-space-stack-md">
            {paragraphs(howIWork.body).map((t) => (
              <Text key={t} size="lg">
                {t}
              </Text>
            ))}
          </div>
          <ul className={`${plainList} col-span-(--layout-grid-columns) breakpoint-desktop:col-span-(--layout-hero-span-media) flex flex-col gap-space-stack-md`}>
            {howIWork.markers.map((m) => (
              <li key={m} className="flex items-start gap-space-stack-md">
                <span className="flex items-center h-lh text-text-size-lg leading-text-line-height" aria-hidden="true">
                  <Shape name="pebble" color="color.shape.3" className="size-size-marker-lg" />
                </span>
                <Text size="lg">{m}</Text>
              </li>
            ))}
          </ul>
        </section>

        <section id="side-projects" aria-labelledby="side-title" className={container}>
          <div className="flex flex-col gap-layout-card-gap">
            <Heading id="side-title" level={2} size="section">
              Side projects
            </Heading>
            <ul className={`${cardGridSmall} ${plainList}`}>
              {sideProjects.map((p, i) => (
                <Card as="li" key={p.slug} media={<SideMedia project={p} index={i} />}>
                  <Heading level={3} size="small">
                    {p.link ? (
                      <a href={p.link} className={textLink}>
                        {p.title}
                      </a>
                    ) : (
                      p.title
                    )}
                  </Heading>
                  <Text tone="secondary" size="sm">
                    {p.category}, {p.year}
                  </Text>
                  {paragraphs(p.description).map((t) => (
                    <Text key={t}>{t}</Text>
                  ))}
                </Card>
              ))}
            </ul>
          </div>
        </section>

        <section id="about" aria-labelledby="about-title" className={`${container} ${dividedSection}`}>
          <div className="flex flex-col gap-layout-card-gap">
            <Heading id="about-title" level={2} size="section">
              About
            </Heading>
            {paragraphs(about.intro).map((t) => (
              <Text key={t} size="lg">
                {t}
              </Text>
            ))}
            <Heading level={3}>Experience</Heading>
            <ul className={`${plainList} flex flex-col gap-space-stack-md`}>
              {about.experience.map((e) => (
                <li key={`${e.company}-${e.period}`} className="flex flex-col">
                  <Text>
                    {e.role}, {e.company}
                  </Text>
                  <Text tone="secondary" size="sm">
                    {e.period}
                  </Text>
                  {e.description && <Text tone="secondary">{e.description}</Text>}
                </li>
              ))}
            </ul>
            <Heading level={3}>Skills</Heading>
            <Text>{about.skills.join(" · ")}</Text>
            {about.outsideWork && (
              <>
                <Heading level={3}>Outside work</Heading>
                {paragraphs(about.outsideWork).map((t) => (
                  <Text key={t}>{t}</Text>
                ))}
              </>
            )}
          </div>
        </section>

        <section id="contact" aria-labelledby="contact-title" className="flex flex-col gap-layout-section-gap">
          {/* Green ribbon divider, full width (spec §9). */}
          <div className="h-layout-divider-ribbon-height" aria-hidden="true">
            <Pattern motif="ribbon" foreground="color.shape.4" seed={7} />
          </div>
          <div className={`${container} flex flex-col gap-layout-card-gap`}>
            {/* Display font in ultramarine (spec §9). Heading has no color option, so the heading styles are set here (gaps.md). */}
            <h2
              id="contact-title"
              className="m-[0] font-heading-font-family-hero font-heading-font-weight-hero tracking-heading-letter-spacing-hero text-heading-size-hero leading-heading-line-height-display text-color-accent-default"
            >
              {contact.heading}
            </h2>
            <div className="flex flex-wrap gap-layout-card-gap">
              <Text size="lg" as="span">
                <ContactEmail />
              </Text>
              <Text size="lg" as="span">
                <a href={contact.linkedin} className={textLink}>
                  LinkedIn
                </a>
              </Text>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
