import type { Metadata } from "next";
import { Card } from "@/components/Card";
import { Heading } from "@/components/Heading";
import { Shape } from "@/components/Shape";
import { Tag } from "@/components/Tag";
import { Text } from "@/components/Text";
import { getAbout, getContact, getHowIWork, getSideProjects, paragraphs, type ExperienceEntry } from "@/lib/content";
import { ContactEmail } from "../contact-email";
import { CvLink } from "../cv-link";
import { ContentImageView } from "../content-image";
import { container, dividedSection, plainList, sections, split, splitContent, splitHeading, textLink } from "../layout-classes";

// About page (design/prototype-spec.md §8, redesigned Dec 2026). Content: content/about.yaml and
// content/how-i-work.yaml (docs/content.md). A full-width colour band with the very large "About", then one
// two-column grid: heading left (sticky from breakpoint.desktop), content right; hairlines between sections.

export const metadata: Metadata = {
  title: "About · Jiyoung Son",
  description: "Jiyoung Son, a product designer based in Helsinki: background, experience and what I do.",
};

/** A section of the grid. The first one has no hairline above it (it follows the band). */
function SplitSection({ id, title, first = false, aside, children }: { id: string; title: string; first?: boolean; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className={`${container} ${first ? "" : dividedSection}`}>
      <div className={split}>
        <div className={splitHeading}>
          <Heading id={id} level={2} size="section">
            {title}
          </Heading>
          {aside}
        </div>
        <div className={splitContent}>{children}</div>
      </div>
    </section>
  );
}

/** Company logo at 28px, decorative next to the company name (alt=""); until the file exists, the initial in a neutral circle. */
function Logo({ entry }: { entry: ExperienceEntry }) {
  if (entry.logo) {
    // Plain <img>: content images have no stored dimensions yet (gaps.md).
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={entry.logo} alt="" className="block flex-none size-size-logo object-contain" />;
  }
  return (
    <span aria-hidden="true" className="flex flex-none items-center justify-center size-size-logo rounded-radius-control bg-color-background-subtle">
      <Text as="span" size="sm" tone="secondary">
        {entry.company.charAt(0)}
      </Text>
    </span>
  );
}

export default async function About() {
  const [about, howIWork, contact, sideProjects] = await Promise.all([getAbout(), getHowIWork(), getContact(), getSideProjects()]);
  // About lists only the side projects that have a status (the home cards list them all; gaps.md).
  const listed = sideProjects.filter((p) => p.status);

  return (
    <main>
      <div className={sections}>
        {/* Top band: one colour token, "About" on its bottom edge at the content line, the portrait on the right. */}
        <div className="bg-color-background-band">
          <div className={`${container} h-layout-band-height flex flex-col justify-between breakpoint-desktop:flex-row breakpoint-desktop:items-end`}>
            {/* Portrait placeholder: a pebble. The photo, masked to the pebble, comes later (gaps.md). */}
            <div className="order-first self-end w-layout-band-portrait-width pt-space-stack-lg breakpoint-desktop:order-last breakpoint-desktop:self-center breakpoint-desktop:pt-[0]">
              <Shape name="pebble" color="color.shape.3" className="block w-full h-auto" />
            </div>
            <h1 className="m-[0] font-font-family-display font-font-weight-display tracking-font-letter-spacing-display text-font-size-band-title leading-font-line-height-display text-color-text-on-band">
              About
            </h1>
          </div>
        </div>

        <SplitSection
          id="intro-title"
          title={about.title}
          first
          aside={
            <>
              <div className="flex flex-col gap-space-stack-xs">
                <Heading level={3} size="small">
                  What I do
                </Heading>
                <ul className={`${plainList} flex flex-col`}>
                  {about.whatIDo.map((s) => (
                    <li key={s.label}>
                      <Text>{s.label}</Text>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-space-stack-xs">
                <Heading level={3} size="small">
                  Contact
                </Heading>
                <ul className={`${plainList} flex flex-col`}>
                  <li>
                    <Text as="span">
                      <ContactEmail />
                    </Text>
                  </li>
                  <li>
                    <Text as="span">
                      <a href={contact.linkedin} className={textLink}>
                        LinkedIn
                      </a>
                    </Text>
                  </li>
                  {about.cv && (
                    <li>
                      <Text as="span">
                        <CvLink href={about.cv} />
                      </Text>
                    </li>
                  )}
                </ul>
              </div>
            </>
          }
        >
          {paragraphs(about.intro).map((t) => (
            <Text key={t} size="lg">
              {t}
            </Text>
          ))}
        </SplitSection>

        <SplitSection id="how-title" title="How I work now">
          {paragraphs(howIWork.body).map((t) => (
            <Text key={t} size="lg">
              {t}
            </Text>
          ))}
          <ul className={`${plainList} flex flex-col gap-space-stack-md`}>
            {howIWork.markers.map((m) => (
              <li key={m} className="flex items-start gap-space-stack-md">
                <span className="flex items-center h-lh text-text-size-lg leading-text-line-height-lg" aria-hidden="true">
                  <Shape name="pebble" color="color.shape.3" className="size-size-marker-lg" />
                </span>
                <Text size="lg">{m}</Text>
              </li>
            ))}
          </ul>
        </SplitSection>

        <SplitSection
          id="experience-title"
          title="Experience"
          aside={
            <Text as="span">
              <CvLink href={about.cv} className="self-start" />
            </Text>
          }
        >
          <ul className={`${plainList} flex flex-col`}>
            {about.experience.map((e, i) => (
              <li
                key={`${e.company}-${e.dates}`}
                className={`flex items-start gap-space-stack-md py-space-stack-md ${i > 0 ? "border-t-solid border-t-(length:--border-width-default) border-t-color-border-subtle" : ""}`}
              >
                <Logo entry={e} />
                <div className="flex flex-col">
                  {/* Same Heading size and meta style as the Work timeline's other case rows (spec §8). */}
                  <Heading level={3} size="item">
                    {e.role}
                  </Heading>
                  <Text tone="secondary" size="sm">
                    {e.company}, {e.city}
                  </Text>
                  <Text tone="secondary" size="sm">
                    {e.dates}
                  </Text>
                </div>
              </li>
            ))}
          </ul>
        </SplitSection>

        {listed.length > 0 && (
          <SplitSection id="side-title" title="Side projects">
            <ul className={`${plainList} flex flex-col`}>
              {listed.map((p, i) => (
                <li
                  key={p.slug}
                  className={`flex flex-col items-start gap-space-stack-xs py-space-stack-md ${i > 0 ? "border-t-solid border-t-(length:--border-width-default) border-t-color-border-subtle" : ""}`}
                >
                  <Heading level={3} size="item">
                    {p.title}
                  </Heading>
                  <Text>{p.description}</Text>
                  <Tag>{p.status}</Tag>
                </li>
              ))}
            </ul>
          </SplitSection>
        )}

        <SplitSection id="outside-title" title="Outside of work">
          <ul className={`${plainList} grid grid-cols-1 breakpoint-desktop:grid-cols-2 gap-layout-card-gap`}>
            {about.outsideWork.map((o) => (
              <Card as="li" key={o.text} media={<ContentImageView image={o.image} sizes="contentHalf" className="aspect-layout-aspect-media" />}>
                <Text>{o.text}</Text>
              </Card>
            ))}
          </ul>
        </SplitSection>
      </div>
    </main>
  );
}
