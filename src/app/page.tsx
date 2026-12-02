import { Heading } from "@/components/Heading";
import { Text } from "@/components/Text";
import { AskTrigger } from "./ask";
import { cardGridLarge, cardGridSmall, container, dividedSection, sections, slot } from "./layout-classes";
import { ReadingSlot } from "./reading-bits";

// Home (design/prototype-spec.md §1). Skeleton only: every content area is an empty, labelled slot.
export default function Home() {
  return (
    <main className={container}>
      <div className={sections}>
        <section aria-labelledby="hero-title" className="grid grid-cols-layout-grid-columns gap-layout-card-gap pt-layout-section-gap">
          <div className="col-span-(--layout-grid-columns) breakpoint-desktop:col-span-(--layout-hero-span-text) flex flex-col gap-space-stack-md">
            <Text tone="secondary">Jiyoung Son, product designer in Helsinki</Text>
            <Heading id="hero-title" level={1} size="hero">
              [placeholder] One-sentence introduction.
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
            <ReadingSlot what="Selected cards or timeline" />
            <div className={cardGridLarge}>
              {[1, 2, 3].map((n) => (
                <div key={n} className={slot}>
                  <Text tone="secondary">[placeholder] Card {n}</Text>
                </div>
              ))}
            </div>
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
            <div className={cardGridSmall}>
              {[1, 2, 3].map((n) => (
                <div key={n} className={slot}>
                  <Text tone="secondary">[placeholder] Side project {n}</Text>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="about" aria-labelledby="about-title" className={dividedSection}>
          <div className="flex flex-col gap-layout-card-gap">
            <Heading id="about-title" level={2} size="section">
              About
            </Heading>
            <div className={slot} />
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
