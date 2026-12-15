// Reads the content in content/ through Keystatic's reader (server only; docs/content.md).
// Cache Components is on, so every file read sits in a `use cache` scope and becomes part of the
// prerendered page. The returned data is plain (serialisable) so it can be cached and sent to client parts.
import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import Markdoc, { type Node as MarkdocNode, type RenderableTreeNode } from "@markdoc/markdoc";
import { createReader } from "@keystatic/core/reader";
import { cacheLife } from "next/cache";
import keystaticConfig from "../../keystatic.config";
import type { CaseSummary, CaseSummaryGroup } from "./work";

const reader = () => createReader(process.cwd(), keystaticConfig);

/**
 * Part of every cache key. In development it is the newest modification time in content/, so a save in
 * the editor shows on the next page load instead of the cached read. In production the content is fixed at build time.
 * (Synchronous fs reads are allowed during prerendering; node_modules/next/dist/docs → caching.)
 */
function contentVersion(): string {
  if (process.env.NODE_ENV !== "development") return "build";
  let newest = 0;
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      newest = Math.max(newest, statSync(full).mtimeMs);
    }
  };
  walk(path.join(process.cwd(), "content"));
  return String(newest);
}

export type ContentImage = { src: string | null; alt: string };

export type CaseDetail = CaseSummary & {
  role: string;
  summary: CaseSummaryGroup;
  client: string;
  website: string | null;
  cover: ContentImage;
  /** The full story (Deep dive): a Markdoc render tree (plain objects), rendered by src/app/(site)/markdoc.tsx. */
  body: RenderableTreeNode;
};

type CaseEntry = NonNullable<Awaited<ReturnType<ReturnType<typeof reader>["collections"]["cases"]["read"]>>>;

const image = (value: { image: string | null; alt: string }): ContentImage => ({ src: value.image, alt: value.alt });

type PublicCase = Extract<CaseEntry["visibility"], { discriminant: "public" }>["value"];

function summaryGroup(summary: PublicCase["summary"]): CaseSummaryGroup {
  return {
    outcome: summary.outcome,
    context: summary.context,
    metrics: summary.metrics.map((m) => ({ ...m })),
    award: summary.award || null,
    keyDecision: summary.keyDecision,
  };
}

function summarise(slug: string, entry: CaseEntry): CaseSummary {
  const pub = entry.visibility.discriminant === "public" ? entry.visibility.value : null;
  return {
    slug,
    title: entry.title,
    period: entry.period,
    disciplines: [...entry.disciplines],
    timelineYear: entry.timelineYear,
    current: entry.current,
    featuredOrder: entry.featured.discriminant ? entry.featured.value.order : null,
    isProtected: pub === null,
    role: pub?.role ?? null,
    summary: pub ? summaryGroup(pub.summary) : null,
    cover: pub ? image(pub.cover) : null,
    visuals: pub ? pub.visuals.map((v) => ({ video: v.video, image: v.image, alt: v.alt })) : [],
  };
}

/** Markdoc → a plain render tree. JSON round trip: Markdoc's Tag instances become plain objects for the cache. */
async function renderTree(field: () => Promise<{ node: MarkdocNode }>): Promise<RenderableTreeNode> {
  const { node } = await field();
  const errors = Markdoc.validate(node);
  if (errors.length) throw new Error(`Markdoc: ${errors.map((e) => e.error.message).join("; ")}`);
  return JSON.parse(JSON.stringify(Markdoc.transform(node)));
}

/** Every case (public and protected) for the lists. */
export async function getCaseSummaries(): Promise<CaseSummary[]> {
  return getCaseSummariesCached(contentVersion());
}

async function getCaseSummariesCached(version: string): Promise<CaseSummary[]> {
  "use cache";
  cacheLife("max");
  void version; // only part of the cache key (contentVersion)
  const all = await reader().collections.cases.all();
  return all.map(({ slug, entry }) => summarise(slug, entry));
}

/** One public case with its summary and full story, or null (unknown or protected). */
export async function getCase(slug: string): Promise<CaseDetail | null> {
  return getCaseCached(contentVersion(), slug);
}

async function getCaseCached(version: string, slug: string): Promise<CaseDetail | null> {
  "use cache";
  cacheLife("max");
  void version; // only part of the cache key (contentVersion)
  const entry = await reader().collections.cases.read(slug);
  if (!entry || entry.visibility.discriminant !== "public") return null;
  const pub = entry.visibility.value;
  return {
    ...summarise(slug, entry),
    role: pub.role,
    summary: summaryGroup(pub.summary),
    client: pub.client,
    website: pub.website,
    cover: image(pub.cover),
    body: await renderTree(entry.body),
  };
}

export type SideProject = {
  slug: string;
  title: string;
  year: number;
  category: string;
  description: string;
  link: string | null;
  media: "pebble-check" | "ribbon" | "moon";
  image: ContentImage;
};

export async function getSideProjects(): Promise<SideProject[]> {
  return getSideProjectsCached(contentVersion());
}

async function getSideProjectsCached(version: string): Promise<SideProject[]> {
  "use cache";
  cacheLife("max");
  void version; // only part of the cache key (contentVersion)
  const all = await reader().collections.sideProjects.all();
  return all
    .toSorted((a, b) => a.entry.order - b.entry.order)
    .map(({ slug, entry }) => ({
      slug,
      title: entry.title,
      year: entry.year,
      category: entry.category,
      description: entry.description,
      link: entry.link,
      media: entry.media,
      image: image(entry.image),
    }));
}

export type Hero = { eyebrow: string; headline: string; supportingLine: string };

export async function getHero(): Promise<Hero> {
  return getHeroCached(contentVersion());
}

async function getHeroCached(version: string): Promise<Hero> {
  "use cache";
  cacheLife("max");
  void version; // only part of the cache key (contentVersion)
  const hero = await reader().singletons.hero.readOrThrow();
  return { eyebrow: hero.eyebrow, headline: hero.headline, supportingLine: hero.supportingLine };
}

/** "How I work now" (About page). */
export type HowIWork = { body: string; markers: string[] };

export async function getHowIWork(): Promise<HowIWork> {
  return getHowIWorkCached(contentVersion());
}

async function getHowIWorkCached(version: string): Promise<HowIWork> {
  "use cache";
  cacheLife("max");
  void version; // only part of the cache key (contentVersion)
  const how = await reader().singletons.howIWork.readOrThrow();
  return { body: how.body, markers: [...how.markers] };
}

/** Home Work section intro, one line per reading mode. */
export type WorkIntro = { highlights: string; deepDive: string };

export async function getWorkIntro(): Promise<WorkIntro> {
  return getWorkIntroCached(contentVersion());
}

async function getWorkIntroCached(version: string): Promise<WorkIntro> {
  "use cache";
  cacheLife("max");
  void version; // only part of the cache key (contentVersion)
  const work = await reader().singletons.work.readOrThrow();
  return { highlights: work.introHighlights, deepDive: work.introDeepDive };
}

/** Contact copy. The email is not here: see src/lib/contact-email.ts. */
export type Contact = { heading: string; linkedin: string };

export async function getContact(): Promise<Contact> {
  return getContactCached(contentVersion());
}

async function getContactCached(version: string): Promise<Contact> {
  "use cache";
  cacheLife("max");
  void version; // only part of the cache key (contentVersion)
  const contact = await reader().singletons.contact.readOrThrow();
  return { heading: contact.heading, linkedin: contact.linkedin };
}

export type Skill = { label: string; shape: "pebble" | "leaf" | "sun" | "moon" | "drop" };

export type ExperienceEntry = { role: string; company: string; city: string; dates: string; logo: string | null };

export type About = {
  title: string;
  intro: string;
  whatIDo: Skill[];
  cv: string | null;
  experience: ExperienceEntry[];
  outsideWork: { text: string; image: ContentImage }[];
  portrait: ContentImage;
};

export async function getAbout(): Promise<About> {
  return getAboutCached(contentVersion());
}

async function getAboutCached(version: string): Promise<About> {
  "use cache";
  cacheLife("max");
  void version; // only part of the cache key (contentVersion)
  const about = await reader().singletons.about.readOrThrow();
  return {
    title: about.title,
    intro: about.intro,
    whatIDo: about.whatIDo.map((s) => ({ ...s })),
    cv: about.cv,
    experience: about.experience.map((e) => ({ ...e })),
    outsideWork: about.outsideWork.map((o) => ({ text: o.text, image: image(o.image) })),
    portrait: image(about.portrait),
  };
}

/** Home "How I work": one sentence; the tags are About's What I do. */
export type HomeHowIWork = { sentence: string };

export async function getHomeHowIWork(): Promise<HomeHowIWork> {
  return getHomeHowIWorkCached(contentVersion());
}

async function getHomeHowIWorkCached(version: string): Promise<HomeHowIWork> {
  "use cache";
  cacheLife("max");
  void version; // only part of the cache key (contentVersion)
  const home = await reader().singletons.homeHowIWork.readOrThrow();
  return { sentence: home.sentence };
}

/** Multiline text → paragraphs (blank line = new paragraph). */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
