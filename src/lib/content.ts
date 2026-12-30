// Reads the content in content/ through Keystatic's reader (server only; docs/content.md).
// Cache Components is on, so every file read sits in a `use cache` scope and becomes part of the
// prerendered page. The returned data is plain (serialisable) so it can be cached and sent to client parts.
import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import Markdoc, { type Node as MarkdocNode, type RenderableTreeNode } from "@markdoc/markdoc";
import { fields } from "@keystatic/core";
import { createReader } from "@keystatic/core/reader";
import { imageSizeFromFile } from "image-size/fromFile";
import { cacheLife } from "next/cache";
import keystaticConfig, { caseBodyComponents, caseBodyImages } from "../../keystatic.config";
import type { CaseSummary, CaseSummaryGroup, CaseVisual, ContentImage } from "./work";

export type { ContentImage } from "./work";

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

export type CaseDetail = CaseSummary & {
  role: string;
  summary: CaseSummaryGroup;
  client: string;
  /** What the owner did on the project (case page header). */
  contribution: string[];
  website: string | null;
  cover: ContentImage;
  /** The full story (Deep dive): a Markdoc render tree (plain objects), rendered by src/app/(site)/markdoc.tsx. */
  body: RenderableTreeNode;
};

type CaseEntry = NonNullable<Awaited<ReturnType<ReturnType<typeof reader>["collections"]["cases"]["read"]>>>;

/** Pixel size of a file in public/ (read at build time for next/image), or null when there is no file. */
async function sizeOf(src: string | null): Promise<{ width: number; height: number } | null> {
  if (!src) return null;
  const file = path.join(process.cwd(), "public", src);
  if (!existsSync(file)) return null; // the content check reports a missing file
  const { width, height } = await imageSizeFromFile(file);
  return width && height ? { width, height } : null;
}

/** An image path + alt → a ContentImage with the file's own size. */
async function contentImage(src: string | null, alt: string): Promise<ContentImage> {
  const size = await sizeOf(src);
  return { src: src || null, alt, width: size?.width ?? null, height: size?.height ?? null };
}

const image = (value: { image: string | null; alt: string }) => contentImage(value.image, value.alt);

type PublicCase = Extract<CaseEntry["visibility"], { discriminant: "public" }>["value"];

function summaryGroup(summary: PublicCase["summary"]): CaseSummaryGroup {
  return {
    outcome: summary.outcome,
    context: summary.context,
    metrics: summary.metrics.map((m) => ({ ...m })),
    award: summary.award || null,
    solution: summary.solution || null,
    features: [...summary.features],
  };
}

async function summarise(slug: string, entry: CaseEntry): Promise<CaseSummary> {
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
    client: pub?.client ?? null,
    summary: pub ? summaryGroup(pub.summary) : null,
    cover: pub ? await image(pub.cover) : null,
    visuals: pub ? highlightsOf(await renderTree(entry.body)) : [],
  };
}

/**
 * The case body's Markdoc config: the media blocks defined in keystatic.config.ts become tags. Each needs a render
 * name, or the transform drops it silently.
 */
const caseBodyConfig = fields.markdoc.createMarkdocConfig({
  options: { image: caseBodyImages },
  components: caseBodyComponents,
  render: { tags: { label: "label", figure: "figure", "figure-pair": "figure-pair", video: "video" } },
});

type PlainTag = { $$mdtype: "Tag"; name: string; attributes: Record<string, unknown>; children: RenderableTreeNode[] };
const isTag = (node: unknown): node is PlainTag => typeof node === "object" && node !== null && (node as PlainTag).$$mdtype === "Tag";
const text = (value: unknown) => (typeof value === "string" ? value : "");
const filePath = (value: unknown) => (typeof value === "string" && value ? value : null);

/**
 * Media tags get their images resolved: every image attribute becomes a ContentImage (with the file's size),
 * so the renderer (src/app/(site)/markdoc.tsx) can use next/image. Tag names and fields: keystatic.config.ts.
 */
async function resolveMedia(node: RenderableTreeNode): Promise<void> {
  if (Array.isArray(node)) {
    await Promise.all(node.map(resolveMedia));
    return;
  }
  if (!isTag(node)) return;
  const a = node.attributes;
  if (node.name === "figure") a.media = await contentImage(filePath(a.image), text(a.alt));
  if (node.name === "figure-pair") a.media = await Promise.all([contentImage(filePath(a.imageA), text(a.altA)), contentImage(filePath(a.imageB), text(a.altB))]);
  if (node.name === "video") a.media = { video: filePath(a.video), image: await contentImage(filePath(a.poster), text(a.alt)) } satisfies CaseVisual;
  // Plain Markdown images (![alt](src)) keep working; they get a size too.
  if (node.name === "img") a.media = await contentImage(filePath(a.src), text(a.alt));
  await Promise.all(node.children.map(resolveMedia));
}

/**
 * The home card's Highlights media: the body's image and video blocks marked "Show in Highlights", in body order,
 * at most one (owner, 8.4a: picked from the case page's own content; 8.4b: the card shows one visual, and the content
 * check fails more than one).
 */
function highlightsOf(tree: RenderableTreeNode): CaseVisual[] {
  const out: CaseVisual[] = [];
  const walk = (node: RenderableTreeNode) => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!isTag(node)) return;
    if (node.attributes.highlight === true) {
      if (node.name === "figure") out.push({ video: null, image: node.attributes.media as ContentImage });
      if (node.name === "video") out.push(node.attributes.media as CaseVisual);
    }
    node.children.forEach(walk);
  };
  walk(tree);
  return out.slice(0, 1);
}

/** Markdoc → a plain render tree. JSON round trip: Markdoc's Tag instances become plain objects for the cache. */
async function renderTree(field: { node: MarkdocNode } | (() => Promise<{ node: MarkdocNode }>)): Promise<RenderableTreeNode> {
  const { node } = typeof field === "function" ? await field() : field;
  const errors = Markdoc.validate(node, caseBodyConfig);
  if (errors.length) throw new Error(`Markdoc: ${errors.map((e) => e.error.message).join("; ")}`);
  const tree: RenderableTreeNode = JSON.parse(JSON.stringify(Markdoc.transform(node, caseBodyConfig)));
  await resolveMedia(tree);
  return tree;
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
  return Promise.all(all.map(({ slug, entry }) => summarise(slug, entry)));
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
  const summary = await summarise(slug, entry);
  return {
    ...summary,
    role: pub.role,
    summary: summaryGroup(pub.summary),
    client: pub.client,
    contribution: [...pub.contribution],
    website: pub.website,
    cover: await image(pub.cover),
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
  /** Short status shown as a Tag, e.g. "Live". */
  status: string | null;
  /** Listed on the home page in Highlights too (owner, after 8.5). */
  highlight: boolean;
};

export async function getSideProjects(): Promise<SideProject[]> {
  return getSideProjectsCached(contentVersion());
}

async function getSideProjectsCached(version: string): Promise<SideProject[]> {
  "use cache";
  cacheLife("max");
  void version; // only part of the cache key (contentVersion)
  const all = await reader().collections.sideProjects.all();
  return Promise.all(
    all
    // Latest first (owner, after 8.5): newest year first, then the editor's order within a year.
    .toSorted((a, b) => b.entry.year - a.entry.year || a.entry.order - b.entry.order)
    .map(async ({ slug, entry }) => ({
      slug,
      title: entry.title,
      year: entry.year,
      category: entry.category,
      description: entry.description,
      link: entry.link,
      media: entry.media,
      image: await image(entry.image),
      status: entry.status || null,
      highlight: entry.highlight,
    })),
  );
}

export type Hero = { eyebrow: string; headline: string; supportingLine: string; highlightsHeadline: string; highlightsLine: string };

export async function getHero(): Promise<Hero> {
  return getHeroCached(contentVersion());
}

async function getHeroCached(version: string): Promise<Hero> {
  "use cache";
  cacheLife("max");
  void version; // only part of the cache key (contentVersion)
  const hero = await reader().singletons.hero.readOrThrow();
  return {
    eyebrow: hero.eyebrow,
    headline: hero.headline,
    supportingLine: hero.supportingLine,
    highlightsHeadline: hero.highlightsHeadline,
    highlightsLine: hero.highlightsLine,
  };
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

/** Home Work section title, one per reading mode. Titles may hold {selected} and {total}. */
export type WorkIntro = { titleHighlights: string; titleDeepDive: string };

export async function getWorkIntro(): Promise<WorkIntro> {
  return getWorkIntroCached(contentVersion());
}

async function getWorkIntroCached(version: string): Promise<WorkIntro> {
  "use cache";
  cacheLife("max");
  void version; // only part of the cache key (contentVersion)
  const work = await reader().singletons.work.readOrThrow();
  return { titleHighlights: work.titleHighlights, titleDeepDive: work.titleDeepDive };
}

/** Reading switch hints: one line per mode, shown in a tooltip on the header switch. */
export type ReadingHints = { deep: string; highlights: string };

export async function getReadingHints(): Promise<ReadingHints> {
  return getReadingHintsCached(contentVersion());
}

async function getReadingHintsCached(version: string): Promise<ReadingHints> {
  "use cache";
  cacheLife("max");
  void version; // only part of the cache key (contentVersion)
  const reading = await reader().singletons.reading.readOrThrow();
  return { deep: reading.hintDeepDive, highlights: reading.hintHighlights };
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
    outsideWork: await Promise.all(about.outsideWork.map(async (o) => ({ text: o.text, image: await image(o.image) }))),
    portrait: await image(about.portrait),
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
