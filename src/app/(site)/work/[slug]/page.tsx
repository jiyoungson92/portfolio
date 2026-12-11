import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Heading } from "@/components/Heading";
import { Pattern } from "@/components/Pattern";
import { Text } from "@/components/Text";
import { getCase, getCaseSummaries, paragraphs } from "@/lib/content";
import type { CaseSummary } from "@/lib/work";
import { AskTrigger } from "../../ask";
import { ContentImageView } from "../../content-image";
import { container, dividedSection, plainList, sections, slot, textLink } from "../../layout-classes";
import { MarkdocContent } from "../../markdoc";
import { DeepDiveHint, ModeGate } from "../../reading-bits";
import { MoreWork } from "../../work-bits";

// Case page (design/prototype-spec.md §1, §4). Public cases from content/cases (docs/content.md).
// Protected (NDA) cases get a public summary page (owner, 8.3b): title, period and disciplines only, and a way to ask
// for the full story. Their content lives in a private repository; unlocking it per case with a password is Step 9.
// Always: back link, media, meta, title, outcome, context, results. Deep dive adds the full story (body);
// in Highlights a hint offers the deep dive instead.

const PROTECTED_LINE = "The full story is shared on request.";

export async function generateStaticParams() {
  return (await getCaseSummaries()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const c = await getCase(slug);
  if (c) return { title: `${c.title} · Jiyoung Son`, description: c.summary.outcome };
  const stub = (await getCaseSummaries()).find((x) => x.slug === slug);
  return stub ? { title: `${stub.title} · Jiyoung Son`, description: PROTECTED_LINE } : {};
}

function Paragraphs({ text }: { text: string }) {
  return paragraphs(text).map((t) => <Text key={t}>{t}</Text>);
}

/** A titled part of the case body. */
function Part({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className={dividedSection}>
      <div className="flex flex-col gap-layout-card-gap">
        <Heading id={id} level={2} size="section">
          {title}
        </Heading>
        {children}
      </div>
    </section>
  );
}

const backLink = (
  <Link href="/#work" className={`self-start ${textLink}`}>
    Back to work
  </Link>
);

// The case body reads `params`, so it sits in a Suspense boundary: navigations show the fallback at once
// (node_modules/next/dist/docs → instant navigation). Slugs from generateStaticParams are still fully prerendered.
export default function CasePage({ params }: PageProps<"/work/[slug]">) {
  return (
    <main className={container}>
      <Suspense
        fallback={
          <div className="flex flex-col gap-layout-card-gap pt-layout-section-gap">
            {backLink}
            <div className={`aspect-layout-aspect-media ${slot}`} />
          </div>
        }
      >
        <CaseBody params={params} />
      </Suspense>
    </main>
  );
}

async function CaseBody({ params }: { params: PageProps<"/work/[slug]">["params"] }) {
  const { slug } = await params;
  const [c, all] = await Promise.all([getCase(slug), getCaseSummaries()]);
  if (!c) {
    const stub = all.find((x) => x.slug === slug && x.isProtected);
    if (!stub) notFound();
    return <ProtectedCase c={stub} all={all} />;
  }

  return (
    <div className={sections}>
      <article aria-labelledby="case-title" className="flex flex-col gap-layout-card-gap pt-layout-section-gap">
        {backLink}
        <div className="aspect-layout-aspect-media overflow-hidden rounded-radius-container">
          {c.cover.src ? <ContentImageView image={c.cover} /> : <Pattern motif="ribbon" />}
        </div>
        {!c.cover.src && (
          <Text tone="secondary" size="sm">
            {c.cover.alt}
          </Text>
        )}
        <Text tone="secondary">{[c.role, c.client, c.period, c.disciplines.join(", ")].join(" · ")}</Text>
        <Heading id="case-title" level={1} size="page">
          {c.title}
        </Heading>
        <Text size="lg">{c.summary.outcome}</Text>
        <Paragraphs text={c.summary.context} />
        {c.website && (
          <a href={c.website} className={`self-start ${textLink}`}>
            Visit the website
          </a>
        )}

        {(c.summary.metrics.length > 0 || c.summary.award) && (
          <Part id="results-title" title="Results">
            {c.summary.metrics.length > 0 && (
              <ul className={`${plainList} grid grid-cols-2 breakpoint-desktop:grid-cols-4 gap-layout-card-gap`}>
                {c.summary.metrics.map((m) => (
                  <li key={`${m.value}-${m.label}`} className="flex flex-col gap-space-stack-md">
                    <Heading level={3} size="section">
                      {m.value}
                    </Heading>
                    <Text>{m.label}</Text>
                    {m.description && <Text tone="secondary">{m.description}</Text>}
                  </li>
                ))}
              </ul>
            )}
            {c.summary.award && <Text>{c.summary.award}</Text>}
          </Part>
        )}

        <ModeGate mode="deep">
          <div className={dividedSection}>
            <MarkdocContent tree={c.body} baseLevel={1} />
          </div>
        </ModeGate>

        <DeepDiveHint />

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
          <MoreWork cases={all} currentSlug={c.slug} />
        </div>
      </section>
    </div>
  );
}

/** A protected (NDA) case: the listing fields only, and a way to ask for the full story. */
function ProtectedCase({ c, all }: { c: CaseSummary; all: CaseSummary[] }) {
  return (
    <div className={sections}>
      <article aria-labelledby="case-title" className="flex flex-col gap-layout-card-gap pt-layout-section-gap">
        {backLink}
        <div className="aspect-layout-aspect-media overflow-hidden rounded-radius-container">
          <Pattern motif="ribbon" />
        </div>
        <Text tone="secondary">{[c.period, c.disciplines.join(", ")].join(" · ")}</Text>
        <Heading id="case-title" level={1} size="page">
          {c.title}
        </Heading>
        <Text size="lg">{PROTECTED_LINE}</Text>
        <Text tone="secondary">This project is under a non-disclosure agreement, so its story is not public.</Text>
        <Link href="/#contact" className={`self-start ${textLink}`}>
          Ask for the full story
        </Link>
      </article>

      <section aria-labelledby="more-title" className={dividedSection}>
        <div className="flex flex-col gap-layout-card-gap">
          <Heading id="more-title" level={2} size="section">
            More work
          </Heading>
          <MoreWork cases={all} currentSlug={c.slug} />
        </div>
      </section>
    </div>
  );
}
