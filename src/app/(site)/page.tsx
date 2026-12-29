import Link from "next/link";
import { Card } from "@/components/Card";
import { Heading } from "@/components/Heading";
import { Pattern } from "@/components/Pattern";
import { Shape } from "@/components/Shape";
import { Tag } from "@/components/Tag";
import { Text } from "@/components/Text";
import { getAbout, getCaseSummaries, getContact, getHero, getHomeHowIWork, getSideProjects, getWorkIntro, paragraphs, type SideProject } from "@/lib/content";
import { AskTrigger } from "./ask";
import { ContactEmail } from "./contact-email";
import { ContentImageView } from "./content-image";
import { CvLink } from "./cv-link";
import { HeroComposition } from "./hero-composition";
import { ModeGate, SideProjectsGate } from "./reading-bits";
import { cardGridLarge, container, dividedSection, plainList, sections, textLink } from "./layout-classes";
import { WorkIntroText, WorkList } from "./work-bits";

// Home (design/prototype-spec.md §1). Content comes from content/ (docs/content.md).
// Sections sit in the page container, except the full-width bands (Work's sand background, Contact's ribbon).

/** Side project media: the image, or its shape treatment (spec §7). */
function SideMedia({ project, index }: { project: SideProject; index: number }) {
  if (project.image.src) return <ContentImageView image={project.image} sizes="wideHalf" />;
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
  const [hero, cases, workIntro, sideProjects, homeHowIWork, about, contact] = await Promise.all([
    getHero(),
    getCaseSummaries(),
    getWorkIntro(),
    getSideProjects(),
    getHomeHowIWork(),
    getAbout(),
    getContact(),
  ]);
  const highlighted = sideProjects.filter((p) => p.highlight);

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
            <HeroComposition>
              <AskTrigger inverse />
            </HeroComposition>
          </div>
        </section>

        <section id="work" aria-labelledby="work-title" className="bg-color-background-subtle py-layout-section-gap">
          <div className={`${container} flex flex-col gap-layout-card-gap`}>
            <div className="flex flex-col gap-space-stack-xs">
              <Heading id="work-title" level={2} size="section">
                Work, 2018 to now
              </Heading>
              <WorkIntroText intro={workIntro} />
            </div>
            <WorkList cases={cases} />
          </div>
        </section>

        {/* Side projects (owner, after 8.5): Deep dive shows every project as a card, 3 to a row at most;
            Highlights, the brief one-pager, lists only the ones marked "Show in Highlights" (name, one line, status). */}
        <SideProjectsGate highlighted={highlighted.length > 0}>
          <section id="side-projects" aria-labelledby="side-title" className={container}>
            <div className="flex flex-col gap-layout-card-gap">
              <Heading id="side-title" level={2} size="section">
                Side projects
              </Heading>
              <ModeGate mode="deep">
                <ul className={`${cardGridLarge} ${plainList}`}>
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
                      {p.status && <Tag className="self-start">{p.status}</Tag>}
                    </Card>
                  ))}
                </ul>
              </ModeGate>
              <ModeGate mode="highlights">
                <ul className={`${cardGridLarge} ${plainList}`}>
                  {highlighted.map((p) => (
                    <li key={p.slug} className="flex flex-col items-start gap-space-stack-xs">
                      <Heading level={3} size="item">
                        {p.link ? (
                          <a href={p.link} className={textLink}>
                            {p.title}
                          </a>
                        ) : (
                          p.title
                        )}
                      </Heading>
                      <Text>{p.description}</Text>
                      {p.status && <Tag>{p.status}</Tag>}
                    </li>
                  ))}
                </ul>
              </ModeGate>
            </div>
          </section>
        </SideProjectsGate>

        <section id="how-i-work" aria-labelledby="how-title" className={`${container} ${dividedSection}`}>
          <div className="flex flex-col gap-layout-card-gap">
            <Heading id="how-title" level={2} size="section">
              How I work
            </Heading>
            {/* Text xl: the "one key sentence" role (owner, 8.4a), like the case outcome. */}
            <Text size="xl" className="max-w-layout-measure-lead">
              {homeHowIWork.sentence}
            </Text>
            {/* The 8 skills (About → What I do) as quiet labels with their shape icons (spec §8). */}
            <ul aria-label="What I do" className={`${plainList} flex flex-wrap gap-space-inline-sm`}>
              {about.whatIDo.map((s) => (
                <Tag key={s.label} as="li" shape={s.shape}>
                  {s.label}
                </Tag>
              ))}
            </ul>
            <Link href="/about" className={`self-start ${textLink}`}>
              More about me
            </Link>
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
              {about.cv && (
                <Text size="lg" as="span">
                  <CvLink href={about.cv} />
                </Text>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
