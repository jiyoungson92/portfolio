import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Heading } from "@/components/Heading";
import { Pattern } from "@/components/Pattern";
import { Text } from "@/components/Text";
import {
  getCase,
  getCaseSummaries,
  paragraphs,
  type CaseDetail,
} from "@/lib/content";
import type { CaseSummary } from "@/lib/work";
import { AskTrigger } from "../../ask";
import { ContentImageView } from "../../content-image";
import {
  container,
  plainList,
  sections,
  slot,
  split,
  splitContentSpan,
  splitHeadingStatic,
  textLink,
} from "../../layout-classes";
import { MarkdocSections } from "../../markdoc";
import { DeepDiveHint, ModeGate } from "../../reading-bits";
import { MoreWork } from "../../work-bits";

// Case page (design/prototype-spec.md §1, §4, §8 grid). Public cases from content/cases (docs/content.md).
// Top: back link, cover, title, context, facts. Highlights then shows the outcome, the 4 numbers and the award, and
// ends with the "Take the deep dive" hint. Deep dive instead adds the full story as the About page's 4/8 grid (each
// labelled body gets the section nav on the left and its sections on the right; MarkdocSections), with the numbers at the
// end of the body's Impact section; the body names the award itself, once (owner, 8.4b; a separate "The impact" section
// at the end if a body has none).
// Protected (NDA) cases get a public summary page: the listing fields and one line, nothing else from the case.
// Their story stays in a private repository; opening it with a password per case is Step 9.

const PROTECTED_LINE = "The full story is shared on request.";

export async function generateStaticParams() {
  return (await getCaseSummaries()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const c = await getCase(slug);
  if (c)
    return {
      title: `${c.title} · Jiyoung Son`,
      description: c.summary.outcome,
    };
  const stub = (await getCaseSummaries()).find((x) => x.slug === slug);
  return stub
    ? { title: `${stub.title} · Jiyoung Son`, description: PROTECTED_LINE }
    : {};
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

async function CaseBody({
  params,
}: {
  params: PageProps<"/work/[slug]">["params"];
}) {
  const { slug } = await params;
  const [c, all] = await Promise.all([getCase(slug), getCaseSummaries()]);
  if (!c) {
    const stub = all.find((x) => x.slug === slug && x.isProtected);
    if (!stub) notFound();
    return <ProtectedCase c={stub} all={all} />;
  }

  return (
    <div className={sections}>
      <article
        aria-labelledby="case-title"
        className="flex flex-col gap-space-stack-xl pt-layout-section-gap"
      >
        {backLink}

        {/* The cover first (owner, 8.4a), at its own aspect ratio; a 16:9 pattern until there is one. */}
        <div className="overflow-hidden rounded-radius-container">
          {c.cover.src ? (
            <ContentImageView image={c.cover} sizes="wide" />
          ) : (
            <div className="aspect-layout-aspect-media">
              <Pattern motif="ribbon" />
            </div>
          )}
        </div>

        {/* Story order (owner, 8.4a review): title and context (the situation), facts, then the outcome with its numbers.
            From breakpoint.desktop the facts stand in a column right of the title and context (owner, 8.4b): 8/4 of the
            12-column grid, the About split mirrored; stacked below it. */}
        <div className="grid grid-cols-layout-grid-columns gap-x-layout-card-gap gap-y-space-stack-xl">
          <div className="col-span-(--layout-grid-columns) breakpoint-desktop:col-span-(--layout-split-span-content) flex flex-col gap-space-stack-lg">
            <Heading id="case-title" level={1} size="page">
              {c.title}
            </Heading>
            <div className="flex flex-col gap-space-stack-md max-w-layout-measure-text">
              {paragraphs(c.summary.context).map((t) => (
                <Text key={t} size="lg">
                  {t}
                </Text>
              ))}
            </div>
          </div>
          <div className="col-span-(--layout-grid-columns) breakpoint-desktop:col-span-(--layout-split-span-heading)">
            <Facts c={c} />
          </div>
        </div>
        {/* Highlights: the outcome and numbers close the top. Deep dive moves the numbers into the body's Impact. */}
        <ModeGate mode="highlights">
          <Impact c={c} />
        </ModeGate>
        <DeepDiveHint />
      </article>

      <ModeGate mode="deep">
        {/* A ribbon line in ultramarine sets the body apart from the case header (owner, 8.4b: a plain hairline felt
            stark; not the green of the story's end). */}
        <div className="flex flex-col gap-layout-section-gap">
          <div aria-hidden="true" className="h-layout-case-end-ribbon-height">
            <Pattern motif="ribbon-line" foreground="color.shape.1" seed={3} />
          </div>
          <MarkdocSections
            tree={c.body}
            append={{
              section: "Impact",
              node: hasImpact(c) ? <ImpactContent c={c} inBody /> : null,
              fallback: <ImpactSection c={c} />,
            }}
          />
        </div>
      </ModeGate>

      {/* The story ends with one ribbon line across the content width, 32px tall, with generous space (owner, 8.4a:
          no hairlines; the full-width ribbon band stays the home page's Contact mark). */}
      <div aria-hidden="true" className="py-layout-section-gap">
        <div className="h-layout-case-end-ribbon-height">
          <Pattern motif="ribbon-line" foreground="color.shape.4" seed={7} />
        </div>
      </div>

      <section aria-label="Ask about this project">
        <div className="flex flex-wrap items-center gap-space-stack-md">
          <Text>Questions about this project?</Text>
          <AskTrigger />
        </div>
      </section>

      <MoreWorkSection all={all} currentSlug={c.slug} />
    </div>
  );
}

/**
 * The case header facts as labelled pairs (owner, 8.4a: Client, Period, Role, Contribution; the category stays in the
 * timeline and lists): one under another in the column beside the title from breakpoint.desktop, 2 columns below it
 * (owner, 8.4b). Labels in capitals (owner, 8.4b). A small "Visit site" link follows while the service is live.
 */
function Facts({ c }: { c: CaseDetail }) {
  const facts = [
    ["Client", c.client],
    ["Period", c.period],
    ["Role", c.role],
    ["Contribution", c.contribution.join(", ")],
  ];
  return (
    <div className="flex flex-col gap-space-stack-lg">
      <dl className="m-[0] grid grid-cols-2 breakpoint-desktop:grid-cols-1 gap-x-layout-card-gap gap-y-space-stack-lg">
        {facts.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-space-stack-xs">
            <dt>
              <span className={CAPS_LABEL}>{label}</span>
            </dt>
            <dd className="m-[0]">
              <Text as="span">{value}</Text>
            </dd>
          </div>
        ))}
      </dl>
      {c.website && (
        <a
          href={c.website}
          className={`self-start text-text-size-sm leading-text-line-height-sm ${textLink}`}
        >
          Visit site <span aria-hidden="true">↗</span>
        </a>
      )}
    </div>
  );
}

const hasImpact = (c: CaseDetail) =>
  Boolean(c.summary.outcome || c.summary.metrics.length > 0 || c.summary.award);

/**
 * Highlights: the outcome, numbers and award at the end of the top block. The "The impact" heading is for screen
 * readers only (it keeps the outline whole).
 */
function Impact({ c }: { c: CaseDetail }) {
  if (!hasImpact(c)) return null;
  return (
    <section
      aria-labelledby="impact-title"
      className="flex flex-col gap-space-stack-lg"
    >
      <h2 id="impact-title" className="sr-only">
        The impact
      </h2>
      <ImpactContent c={c} />
    </section>
  );
}

/** Deep dive, for a body without an Impact section: the same content as a visible "The impact" row at the end. */
function ImpactSection({ c }: { c: CaseDetail }) {
  if (!hasImpact(c)) return null;
  return (
    <section aria-labelledby="section-the-impact" className={split}>
      <div className={splitHeadingStatic}>
        <Heading id="section-the-impact" level={2} size="section">
          The impact
        </Heading>
      </div>
      <div className={`${splitContentSpan} flex flex-col gap-space-stack-lg`}>
        <ImpactContent c={c} />
      </div>
    </section>
  );
}

// Small capital labels for the facts and the numbers (owner, 8.4b): Text sm's font, size and muted color, in capitals,
// semibold (font.weight.body-strong, like the header pill) and opened up with font.letter-spacing.caps. Text has no
// weight option, so the classes are set here.
const CAPS_LABEL =
  "font-text-font-family font-font-weight-body-strong text-text-size-sm leading-text-line-height-sm text-color-text-secondary uppercase tracking-font-letter-spacing-caps";

// The numbers in the hero style (owner, 8.4b: bigger than the section title above them): display font, fluid 40 -> 80px,
// ultramarine, like the home "Let's talk." Heading has no color option, so its hero classes are written here. At 80px
// four numbers don't fit in a row of the right column, so they sit 2 x 2 on every screen.
const METRIC_VALUE =
  "font-heading-font-family-hero font-heading-font-weight-hero tracking-heading-letter-spacing-hero text-heading-size-hero leading-heading-line-height-display text-color-accent-default";

/**
 * The outcome, numbers and award. In Deep dive (`inBody`) the body's Impact text already says the outcome, and the body
 * names the award once in its own words (owner, 8.4b), so only the numbers are added.
 */
function ImpactContent({
  c,
  inBody = false,
}: {
  c: CaseDetail;
  inBody?: boolean;
}) {
  const { outcome, metrics, award } = c.summary;
  return (
    <>
      {!inBody && outcome && (
        <Text size="xl" className="max-w-layout-measure-text">
          {outcome}
        </Text>
      )}
      {metrics.length > 0 && (
        <ul
          className={`${plainList} grid grid-cols-2 gap-x-layout-card-gap gap-y-space-stack-xl`}
        >
          {metrics.map((m) => (
            <li
              key={`${m.value}-${m.label}`}
              className="flex flex-col gap-space-stack-xs"
            >
              {/* Label above the number (owner, 8.4b), in the facts' label style (small capitals, muted); one heading. */}
              <h3 className="m-[0] flex flex-col gap-space-stack-xs">
                <span className={CAPS_LABEL}>{m.label}</span>{" "}
                <span className={METRIC_VALUE}>{m.value}</span>
              </h3>
              {m.description && (
                <Text tone="secondary" size="sm">
                  {m.description}
                </Text>
              )}
            </li>
          ))}
        </ul>
      )}
      {!inBody && award && <Text>{award}</Text>}
    </>
  );
}

function MoreWorkSection({
  all,
  currentSlug,
}: {
  all: CaseSummary[];
  currentSlug: string;
}) {
  return (
    <section aria-labelledby="more-title">
      <div className="flex flex-col gap-layout-card-gap">
        <Heading id="more-title" level={2} size="section">
          More work
        </Heading>
        <MoreWork cases={all} currentSlug={currentSlug} />
      </div>
    </section>
  );
}

/**
 * A protected (NDA) case: the listing fields (title, period, disciplines) and one line, nothing else (no body, no
 * images). The slot marks where the per-case password goes in Step 9 (docs/decisions.md → NDA cases).
 */
function ProtectedCase({ c, all }: { c: CaseSummary; all: CaseSummary[] }) {
  return (
    <div className={sections}>
      <article
        aria-labelledby="case-title"
        className="flex flex-col gap-layout-card-gap pt-layout-section-gap"
      >
        {backLink}
        <Text tone="secondary">
          {[c.period, c.disciplines.join(", ")].join(" · ")}
        </Text>
        <Heading id="case-title" level={1} size="page">
          {c.title}
        </Heading>
        <Text size="lg">{PROTECTED_LINE}</Text>
        <Link href="/#contact" className={`self-start ${textLink}`}>
          Ask for the full story
        </Link>
        <div className={slot}>
          <Text tone="secondary" size="sm">
            [placeholder] Password access to the full story (Step 9)
          </Text>
        </div>
      </article>

      <MoreWorkSection all={all} currentSlug={c.slug} />
    </div>
  );
}
