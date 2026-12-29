import Link from "next/link";
import { Card } from "@/components/Card";
import { Heading } from "@/components/Heading";
import { Pattern } from "@/components/Pattern";
import { Shape } from "@/components/Shape";
import { Tag } from "@/components/Tag";
import { Text } from "@/components/Text";
import { getAbout, getCaseSummaries, getContact, getHero, getHomeHowIWork, getSideProjects, getWorkIntro, paragraphs, type SideProject } from "@/lib/content";
import { AskInline } from "./ask";
import { ContactEmail } from "./contact-email";
import { ContentImageView } from "./content-image";
import { HandDrawnArrowDown } from "./hero-arrow";
import { HeroComposition, HeroSun } from "./hero-composition";
import { HeroSwap } from "./hero-swap";
import { ModeGate, SideProjectsGate } from "./reading-bits";
import { cardGridLarge, container, dividedSection, focusRing, plainList, sections, textLink } from "./layout-classes";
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

/** Side project cards: shape or image, title, "category, year", description and status tag. */
function SideProjectCards({ projects }: { projects: SideProject[] }) {
  return (
    <ul className={`${cardGridLarge} ${plainList}`}>
      {projects.map((p, i) => (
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
  );
}

/** The headline word that gets the wavy underline (owner, after 8.5). If a headline doesn't have it, no underline. */
const UNDERLINED_WORD = "curiosity";

/** Headline words that open Ask about me with a question about them (owner, Ask redesign). Both headlines have all three. */
const ASK_WORDS = {
  curiosity: "[placeholder] Where does curiosity show up in your work?",
  data: "[placeholder] How do you use data in design decisions?",
  purpose: "[placeholder] What gives your work purpose?",
};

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
  const selectedCount = cases.filter((c) => c.featuredOrder !== null).length;

  return (
    // overflow-x-clip: the hero shapes may run off the right edge of the screen without a sideways scroll.
    <main className="overflow-x-clip">
      <div className={sections}>
        {/* Hero (owner, after 8.5). Deep dive: the headline across the full width, the supporting line, Ask about me
            and the arrow to Work under it on the left; from breakpoint.desktop the shapes sit in the same grid row on
            the right, behind the text. Highlights: a short headline and one line with a link to the selected cases;
            only the lake stays, smaller, and the shapes take no height, so the cases show on the first screen.
            Switching modes rebuilds the headline word by word (HeroSwap). The text column lets clicks through to the
            sun button except on its own content. No eyebrow on screen (owner); content/hero.yaml keeps the value.
            Below breakpoint.wide the sun sits above the headline, so the section starts closer to the header. */}
        <HeroSwap
          headlines={{ deep: hero.headline, highlights: hero.highlightsHeadline }}
          underlined={UNDERLINED_WORD}
          asks={ASK_WORDS}
          above={<HeroSun place="inline" />}
          className={`${container} grid grid-cols-layout-grid-columns gap-layout-card-gap pt-layout-section-gap max-breakpoint-wide:pt-space-stack-lg`}
          textClassName="relative z-10 col-span-(--layout-grid-columns) col-start-1 row-start-1 flex flex-col items-start gap-space-stack-md pointer-events-none [&>*]:pointer-events-auto"
          shapesClassName="relative col-span-(--layout-grid-columns) max-breakpoint-desktop:col-start-1 breakpoint-desktop:col-span-(--layout-hero-span-media) breakpoint-desktop:-col-end-1 row-start-1 flex justify-center group-data-[mode=highlights]:h-[0]"
          shapes={<HeroComposition />}
          extras={{
            deep: (
              <>
                {/* Below breakpoint.wide the lake can sit behind this text, where the muted tone falls under 4.5:1
                    (3.91:1 on lemon), so it takes the primary text color there. */}
                <Text size="lg" tone="secondary" className="max-w-layout-hero-measure max-breakpoint-wide:text-color-text-primary">
                  {hero.supportingLine}
                </Text>
                {/* The measure is in em: on the supporting line's font size, so the bar ends where the line does. Everything
                    inside the bar sets its own size. */}
                <AskInline className="w-full max-w-layout-hero-measure text-font-size-body-lg" />
                <a
                  href="#work"
                  aria-label="Go to Work"
                  className={`flex items-center justify-center min-w-size-control-min-height-md min-h-size-control-min-height-md rounded-radius-control text-shape-color-2 hover:text-color-interactive-hover transition-colors duration-(--motion-interaction-duration) ease-motion-interaction-easing ${focusRing}`}
                >
                  <HandDrawnArrowDown />
                </a>
              </>
            ),
            // Highlights (owner, after 8.5): where you are now, then the selected cases right below.
            highlights: (
              <Text size="lg">
                {hero.highlightsLine} ·{" "}
                <a href="#work" className={textLink}>
                  {selectedCount} selected cases ↓
                </a>
              </Text>
            ),
          }}
        />

        {/* relative: the band paints over the hero lake where it runs below the hero (Highlights). */}
        <section id="work" aria-labelledby="work-title" className="relative bg-color-background-subtle py-layout-section-gap">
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

        {/* Side projects (owner, after 8.5): cards, 3 to a row at most. Deep dive shows every project;
            Highlights, the brief one-pager, only the ones marked "Show in Highlights". */}
        <SideProjectsGate highlighted={highlighted.length > 0}>
          <section id="side-projects" aria-labelledby="side-title" className={container}>
            <div className="flex flex-col gap-layout-card-gap">
              <Heading id="side-title" level={2} size="section">
                Side projects
              </Heading>
              <ModeGate mode="deep">
                <SideProjectCards projects={sideProjects} />
              </ModeGate>
              <ModeGate mode="highlights">
                <SideProjectCards projects={highlighted} />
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
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
