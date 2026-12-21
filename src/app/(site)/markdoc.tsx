import { Fragment, type ReactNode } from "react";
import type { RenderableTreeNode } from "@markdoc/markdoc";
import { Heading, type HeadingLevel } from "@/components/Heading";
import { Text } from "@/components/Text";
import type { ContentImage } from "@/lib/work";
import { ContentImageView } from "./content-image";
import { plainList, split, splitContentSpan, splitHeadingStatic, textLink } from "./layout-classes";
import { FigureBlock, FigurePairBlock, HighlightVisualBlock, VideoBlock, isWide } from "./markdoc-media";

type PlainTag = { $$mdtype: "Tag"; name: string; attributes: Record<string, unknown>; children: RenderableTreeNode[] };
const isTag = (node: unknown): node is PlainTag => typeof node === "object" && node !== null && (node as PlainTag).$$mdtype === "Tag";

/**
 * Renders a Markdoc tree (src/lib/content.ts) with the site's components. A Markdoc heading of depth n
 * becomes level `baseLevel + n - 1`: a case body writes its sections as `##` and renders with baseLevel 1,
 * so they are h2 under the case title (h1) and the page outline has no skipped levels.
 */
export function MarkdocContent({ tree, baseLevel }: { tree: RenderableTreeNode; baseLevel: HeadingLevel }) {
  return <div className="flex flex-col gap-space-stack-md">{render(tree, baseLevel)}</div>;
}

function render(node: RenderableTreeNode | RenderableTreeNode[], base: HeadingLevel, key?: number): ReactNode {
  if (Array.isArray(node)) return node.map((child, i) => render(child, base, i));
  if (node === null || node === undefined || typeof node === "boolean") return null;
  if (typeof node === "string" || typeof node === "number") return node;
  if (!isTag(node)) return null;
  const children = node.children.map((child, i) => render(child, base, i));
  const heading = /^h([1-6])$/.exec(node.name);
  if (heading) {
    const level = Math.min(6, base + Number(heading[1]) - 1) as HeadingLevel;
    return (
      <Heading key={key} level={level} size={level <= 2 ? "section" : level === 3 ? "item" : "small"}>
        {children}
      </Heading>
    );
  }
  switch (node.name) {
    case "article":
      return children;
    case "p":
      return <Text key={key}>{children}</Text>;
    case "ul":
    case "ol": {
      const List = node.name;
      return (
        <List key={key} className={`${plainList} flex flex-col gap-space-stack-md`}>
          {children}
        </List>
      );
    }
    case "li":
      return (
        <li key={key}>
          <Text as="span">{children}</Text>
        </li>
      );
    case "a":
      return (
        <a key={key} href={String(node.attributes.href ?? "")} className={textLink}>
          {children}
        </a>
      );
    case "strong":
    case "em":
    case "code": {
      const Inline = node.name;
      return <Inline key={key}>{children}</Inline>;
    }
    case "img":
      return <ContentImageView key={key} image={node.attributes.media as ContentImage} sizes="content" />;
    case "figure":
      return <FigureBlock key={key} attributes={node.attributes} />;
    case "figure-pair":
      return <FigurePairBlock key={key} attributes={node.attributes} />;
    case "video":
      return <VideoBlock key={key} attributes={node.attributes} />;
    case "highlight-visual":
      return <HighlightVisualBlock key={key} attributes={node.attributes} />;
    case "hr":
      return <hr key={key} className="w-full border-t-solid border-t-(length:--border-width-default) border-t-color-border-subtle" />;
    default:
      return <span key={key}>{children}</span>;
  }
}

const MEDIA_TAGS = new Set(["figure", "figure-pair", "video", "highlight-visual"]);
const isWideBlock = (node: RenderableTreeNode) => isTag(node) && MEDIA_TAGS.has(node.name) && isWide(node.attributes);
const plainText = (node: RenderableTreeNode): string =>
  typeof node === "string" ? node : isTag(node) ? node.children.map(plainText).join("") : "";
const anchor = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

type Section = { heading: PlainTag | null; items: RenderableTreeNode[] };

/** Top-level nodes grouped at each `##` (h2). Anything before the first `##` is a section without a heading. */
function sectionsOf(tree: RenderableTreeNode): Section[] {
  const top = isTag(tree) && tree.name === "article" ? tree.children : [tree];
  const out: Section[] = [];
  for (const node of top) {
    if (isTag(node) && node.name === "h2") out.push({ heading: node, items: [] });
    else if (out.length === 0) out.push({ heading: null, items: [node] });
    else out[out.length - 1].items.push(node);
  }
  return out;
}

/** Runs of text-column content, split by wide blocks (which take the full content width on their own). */
function runsOf(items: RenderableTreeNode[]): { wide: boolean; items: RenderableTreeNode[] }[] {
  const runs: { wide: boolean; items: RenderableTreeNode[] }[] = [];
  for (const node of items) {
    const wide = isWideBlock(node);
    const last = runs.at(-1);
    if (!wide && last && !last.wide) last.items.push(node);
    else runs.push({ wide, items: [node] });
  }
  return runs;
}

type Block = { media: boolean; items: RenderableTreeNode[] };

/** Consecutive text (paragraphs, lists, `###`) forms one block; each media tag is a block of its own. */
function blocksOf(items: RenderableTreeNode[]): Block[] {
  const blocks: Block[] = [];
  for (const node of items) {
    const media = isTag(node) && MEDIA_TAGS.has(node.name);
    const last = blocks.at(-1);
    if (!media && last && !last.media) last.items.push(node);
    else blocks.push({ media, items: [node] });
  }
  return blocks;
}

/** Items split at each `###` (a key decision): the part before the first one, then one group per `###`. */
function subsectionsOf(items: RenderableTreeNode[]): RenderableTreeNode[][] {
  const groups: RenderableTreeNode[][] = [];
  for (const node of items) {
    if ((isTag(node) && node.name === "h3") || groups.length === 0) groups.push([node]);
    else groups[groups.length - 1].push(node);
  }
  return groups;
}

/**
 * The right column of a section. Rest comes from space, not lines (owner, 8.4a): text keeps to a readable line
 * length (layout.measure.text, about 640px) while media uses the whole column; 24px between a text block and media
 * (space.stack.lg), 48px between key decisions (space.stack.xl), 12px between paragraphs (space.stack.md).
 */
function SectionContent({ items }: { items: RenderableTreeNode[] }) {
  return (
    <div className={`${splitContentSpan} flex flex-col gap-space-stack-xl`}>
      {subsectionsOf(items).map((group, g) => (
        <div key={g} className="flex flex-col gap-space-stack-lg">
          {blocksOf(group).map((block, b) =>
            block.media ? (
              render(block.items, 1, b)
            ) : (
              <div key={b} className="flex flex-col gap-space-stack-md max-w-layout-measure-text">
                {render(block.items, 1)}
              </div>
            ),
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * A case body as the case page shows it (spec §8 grid, like About): one section per `##`, its heading on the left
 * and its content on the right. On case pages the heading does not stick (owner, 8.4a: the moving titles felt
 * busy) and sections are divided by space, not hairlines. A wide media block takes the full content width; the
 * content after it continues in the right column. Headings: `##` → h2, `###` → h3 (the case title is the h1).
 */
/**
 * The case body as 4/8 grid rows, one per `##` section. `insert` adds a section of the page's own (e.g. Results)
 * right after the `##` section whose title matches `insert.after` (case-insensitive), or at the end if none does.
 */
export function MarkdocSections({ tree, insert }: { tree: RenderableTreeNode; insert?: { after: string; node: ReactNode } }) {
  const out: ReactNode[] = [];
  let inserted = false;
  sectionsOf(tree).forEach((section, i) => {
    out.push(<SectionRow key={i} section={section} index={i} />);
    if (insert && !inserted && section.heading && anchor(plainText(section.heading)) === anchor(insert.after)) {
      out.push(<Fragment key="insert">{insert.node}</Fragment>);
      inserted = true;
    }
  });
  if (insert && !inserted) out.push(<Fragment key="insert">{insert.node}</Fragment>);
  return out;
}

function SectionRow({ section, index: i }: { section: Section; index: number }) {
  const title = section.heading ? plainText(section.heading) : "";
  const id = section.heading ? `section-${anchor(title) || i}` : undefined;
  const runs = runsOf(section.items);
  // The heading sits in the first text run; a section that starts with a wide block gets an empty one for it.
  if (section.heading && (runs.length === 0 || runs[0].wide)) runs.unshift({ wide: false, items: [] });
  return (
    <section aria-labelledby={id} className="flex flex-col gap-space-stack-xl">
      {runs.map((run, r) =>
        run.wide ? (
          <div key={r}>{render(run.items, 1)}</div>
        ) : (
          <div key={r} className={split}>
            {r === 0 && section.heading ? (
              <div className={splitHeadingStatic}>
                <Heading id={id} level={2} size="section">
                  {section.heading.children.map((child, k) => render(child, 1, k))}
                </Heading>
              </div>
            ) : (
              <div aria-hidden="true" className="hidden breakpoint-desktop:block breakpoint-desktop:col-span-(--layout-split-span-heading)" />
            )}
            <SectionContent items={run.items} />
          </div>
        ),
      )}
    </section>
  );
}
