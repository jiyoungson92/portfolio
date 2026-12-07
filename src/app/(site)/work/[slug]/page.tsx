import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Heading } from "@/components/Heading";
import { Pattern } from "@/components/Pattern";
import { Text } from "@/components/Text";
import { getCase, getCaseSummaries, getPublicCaseSlugs, paragraphs } from "@/lib/content";
import { AskTrigger } from "../../ask";
import { ContentImageView } from "../../content-image";
import { container, dividedSection, plainList, sections, slot, textLink } from "../../layout-classes";
import { MarkdocContent } from "../../markdoc";
import { DepthGate, DepthHint } from "../../reading-bits";
import { MoreWork } from "../../work-bits";

// Case page (design/prototype-spec.md §1, §4). Public cases from content/cases (docs/content.md).
// Protected (NDA) cases have no page here; their content lives in a private repository (Step 9).
// Depth: Brief = outcome, context, results. Standard adds challenge and key decisions. Deep adds process and learnings.

export async function generateStaticParams() {
  return (await getPublicCaseSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">) {
  const c = await getCase((await params).slug);
  return c ? { title: `${c.title} · Jiyoung Son`, description: c.brief.outcome } : {};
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
            <div className={`aspect-video ${slot}`} />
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
  if (!c) notFound();

  return (
    <div className={sections}>
      <article aria-labelledby="case-title" className="flex flex-col gap-layout-card-gap pt-layout-section-gap">
        {backLink}
        <div className="aspect-video overflow-hidden rounded-radius-container">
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
        <Text size="lg">{c.brief.outcome}</Text>
        <Paragraphs text={c.brief.context} />
        <ContentImageView image={c.brief.contextImage} />
        {c.website && (
          <a href={c.website} className={`self-start ${textLink}`}>
            Visit the website
          </a>
        )}

        {c.metrics.length > 0 && (
          <Part id="results-title" title="Results">
            <ul className={`${plainList} grid grid-cols-fill-layout-card-min-width-sm gap-layout-card-gap`}>
              {c.metrics.map((m) => (
                <li key={`${m.value}-${m.label}`} className="flex flex-col gap-space-stack-md">
                  <Heading level={3} size="section">
                    {m.value}
                  </Heading>
                  <Text>{m.label}</Text>
                  {m.description && <Text tone="secondary">{m.description}</Text>}
                </li>
              ))}
            </ul>
            {c.awards.length > 0 && (
              <ul className={`${plainList} flex flex-col gap-space-stack-md`}>
                {c.awards.map((a) => (
                  <li key={a.name}>
                    <Text>{a.year ? `${a.name}, ${a.year}` : a.name}</Text>
                  </li>
                ))}
              </ul>
            )}
          </Part>
        )}

        <DepthGate min="standard">
          <Part id="challenge-title" title="The challenge">
            <Paragraphs text={c.standard.challenge} />
            <ContentImageView image={c.standard.challengeImage} />
          </Part>
          <Part id="decisions-title" title="Key decisions">
            <ol className={`${plainList} flex flex-col gap-layout-card-gap`}>
              {c.standard.decisions.map((d) => (
                <li key={d.title} className="flex flex-col gap-space-stack-md">
                  <Heading level={3}>{d.title}</Heading>
                  <Paragraphs text={d.body} />
                  <ContentImageView image={d.image} />
                </li>
              ))}
            </ol>
          </Part>
        </DepthGate>

        <DepthGate min="deep">
          <Part id="process-title" title="Process">
            <MarkdocContent tree={c.deep.process} baseLevel={3} />
          </Part>
          <Part id="learnings-title" title="What I learned">
            <MarkdocContent tree={c.deep.learnings} baseLevel={3} />
          </Part>
        </DepthGate>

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
          <MoreWork cases={all} currentSlug={c.slug} />
        </div>
      </section>
    </div>
  );
}
