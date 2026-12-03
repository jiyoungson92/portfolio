import Link from "next/link";
import { notFound } from "next/navigation";
import { Heading } from "@/components/Heading";
import { Pattern } from "@/components/Pattern";
import { Text } from "@/components/Text";
import { AskTrigger } from "../../ask";
import { container, dividedSection, sections, slot } from "../../layout-classes";
import { DepthHint, MoreWorkSlots, ReadingSlot } from "../../reading-bits";

// Case page (design/prototype-spec.md §1). Skeleton only, one placeholder case. Real cases and how
// their content is stored are decided later (docs/decisions.md → repository visibility); no NDA content here.
const CASES = ["example"];

// Cache Components needs at least one param (node_modules/next/dist/docs → generate-static-params).
export function generateStaticParams() {
  return CASES.map((slug) => ({ slug }));
}

export default async function CasePage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  if (!CASES.includes(slug)) notFound();

  return (
    <main className={container}>
      <div className={sections}>
        <article aria-labelledby="case-title" className="flex flex-col gap-layout-card-gap pt-layout-section-gap">
          <Link
            href="/#work"
            className="self-start text-color-interactive-default hover:text-color-interactive-hover underline outline-color-focus-ring focus-visible:outline-solid focus-visible:outline-(length:--focus-ring-width) focus-visible:outline-offset-(--focus-ring-offset)"
          >
            Back to work
          </Link>
          <div className="aspect-video overflow-hidden rounded-radius-container">
            <Pattern motif="ribbon" />
          </div>
          <Text tone="secondary">[placeholder] Meta: role · year · team</Text>
          <Heading id="case-title" level={1} size="page">
            [placeholder] Case title
          </Heading>
          <Text size="lg">[placeholder] One-line outcome.</Text>
          <Text>[placeholder] Short context.</Text>

          <section aria-labelledby="results-title" className={dividedSection}>
            <div className="flex flex-col gap-layout-card-gap">
              <Heading id="results-title" level={2} size="section">
                Results
              </Heading>
              <div className={slot} />
            </div>
          </section>

          <ReadingSlot what="Deeper layers by reading depth" />
          <DepthHint />

          <div className="flex flex-wrap items-center gap-space-stack-md">
            <Text>Questions about this project?</Text>
            <AskTrigger />
          </div>
        </article>

        <section aria-labelledby="more-title" className={dividedSection}>
          <div className="flex flex-col gap-layout-card-gap">
            <Heading id="more-title" level={2} size="section">
              More work
            </Heading>
            <MoreWorkSlots />
          </div>
        </section>
      </div>
    </main>
  );
}
