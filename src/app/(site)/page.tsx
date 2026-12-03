import { Card } from "@/components/Card";
import { Heading } from "@/components/Heading";
import { Pattern } from "@/components/Pattern";
import { Shape } from "@/components/Shape";
import { Text } from "@/components/Text";
import { getAbout, getCaseSummaries, getHero, getSideProjects, paragraphs, type SideProject } from "@/lib/content";
import { AskTrigger } from "./ask";
import { ContentImageView } from "./content-image";
import { cardGridSmall, container, dividedSection, plainList, sections, slot, textLink } from "./layout-classes";
import { WorkList } from "./work-bits";

// Home (design/prototype-spec.md §1). Content comes from content/ (docs/content.md); the layout and
// visual composition are refined in Step 8.3. "How I work now" and Contact are not in the content model yet.

/** Side project media: the image, or its shape treatment (spec §6). */
function SideMedia({ project, index }: { project: SideProject; index: number }) {
  if (project.image.src) return <ContentImageView image={project.image} />;
  if (project.media === "moon") {
    return (
      <div className="aspect-video flex items-center justify-center bg-color-background-subtle">
        <Shape name="moon" size={64} color="color.shape.3" />
      </div>
    );
  }
  return (
    <div className="aspect-video">
      <Pattern motif={project.media === "ribbon" ? "ribbon" : "pebble"} seed={index + 1} />
    </div>
  );
}

export default async function Home() {
  const [hero, cases, sideProjects, about] = await Promise.all([getHero(), getCaseSummaries(), getSideProjects(), getAbout()]);

  return (
    <main className={container}>
      <div className={sections}>
        <section aria-labelledby="hero-title" className="grid grid-cols-layout-grid-columns gap-layout-card-gap pt-layout-section-gap">
          <div className="col-span-(--layout-grid-columns) breakpoint-desktop:col-span-(--layout-hero-span-text) flex flex-col gap-space-stack-md">
            <Text tone="secondary">{hero.eyebrow}</Text>
            <Heading id="hero-title" level={1} size="hero">
              {hero.headline}
            </Heading>
          </div>
          <div className="col-span-(--layout-grid-columns) breakpoint-desktop:col-span-(--layout-hero-span-media) flex flex-col items-start gap-space-stack-md">
            <div className={slot}>
              <Text tone="secondary">Shape composition</Text>
            </div>
            <AskTrigger />
          </div>
        </section>

        <section id="work" aria-labelledby="work-title" className={dividedSection}>
          <div className="flex flex-col gap-layout-card-gap">
            <Heading id="work-title" level={2} size="section">
              Work
            </Heading>
            <WorkList cases={cases} />
          </div>
        </section>

        <section id="how-i-work" aria-labelledby="how-title" className={dividedSection}>
          <div className="flex flex-col gap-layout-card-gap">
            <Heading id="how-title" level={2} size="section">
              How I work now
            </Heading>
            <div className={slot} />
          </div>
        </section>

        <section id="side-projects" aria-labelledby="side-title" className={dividedSection}>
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
                    {p.year}
                  </Text>
                  {paragraphs(p.description).map((t) => (
                    <Text key={t}>{t}</Text>
                  ))}
                </Card>
              ))}
            </ul>
          </div>
        </section>

        <section id="about" aria-labelledby="about-title" className={dividedSection}>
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

        <section id="contact" aria-labelledby="contact-title" className="flex flex-col gap-layout-card-gap">
          <div className={slot}>
            <Text tone="secondary">Ribbon divider</Text>
          </div>
          <Heading id="contact-title" level={2} size="section">
            Let&apos;s talk.
          </Heading>
          <div className={slot} />
        </section>
      </div>
    </main>
  );
}
