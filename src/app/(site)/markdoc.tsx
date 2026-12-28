import { Fragment, type ReactNode } from "react";
import type { RenderableTreeNode } from "@markdoc/markdoc";
import { Heading, type HeadingLevel } from "@/components/Heading";
import { Text } from "@/components/Text";
import type { ContentImage } from "@/lib/work";
import { ContentImageView } from "./content-image";
import {
  plainList,
  split,
  splitContentSpan,
  splitHeadingStatic,
  textLink,
} from "./layout-classes";
import {
  FigureBlock,
  FigurePairBlock,
  VideoBlock,
  isWide,
} from "./markdoc-media";
import { SectionNav } from "./section-nav";

type PlainTag = {
  $$mdtype: "Tag";
  name: string;
  attributes: Record<string, unknown>;
  children: RenderableTreeNode[];
};
const isTag = (node: unknown): node is PlainTag =>
  typeof node === "object" &&
  node !== null &&
  (node as PlainTag).$$mdtype === "Tag";

/**
 * Renders a Markdoc tree (src/lib/content.ts) with the site's components. A Markdoc heading of depth n
 * becomes level `baseLevel + n - 1`: a case body writes its sections as `##` and renders with baseLevel 1,
 * so they are h2 under the case title (h1) and the page outline has no skipped levels.
 */
export function MarkdocContent({
  tree,
  baseLevel,
}: {
  tree: RenderableTreeNode;
  baseLevel: HeadingLevel;
}) {
  return (
    <div className="flex flex-col gap-space-stack-md">
      {render(tree, baseLevel)}
    </div>
  );
}

function render(
  node: RenderableTreeNode | RenderableTreeNode[],
  base: HeadingLevel,
  key?: number,
): ReactNode {
  if (Array.isArray(node))
    return node.map((child, i) => render(child, base, i));
  if (node === null || node === undefined || typeof node === "boolean")
    return null;
  if (typeof node === "string" || typeof node === "number") return node;
  if (!isTag(node)) return null;
  const children = node.children.map((child, i) => render(child, base, i));
  const heading = /^h([1-6])$/.exec(node.name);
  if (heading) {
    const level = Math.min(6, base + Number(heading[1]) - 1) as HeadingLevel;
    return (
      <Heading
        key={key}
        id={node.name === "h3" ? subId(node) : undefined}
        level={level}
        size={level <= 2 ? "section" : level === 3 ? "item" : "small"}
        className={
          node.name === "h3" ? "scroll-mt-layout-split-sticky-top" : undefined
        }
      >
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
        <List
          key={key}
          className={`${plainList} flex flex-col gap-space-stack-md`}
        >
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
        <a
          key={key}
          href={String(node.attributes.href ?? "")}
          className={textLink}
        >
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
      return (
        <ContentImageView
          key={key}
          image={node.attributes.media as ContentImage}
          sizes="content"
        />
      );
    case "figure":
      return <FigureBlock key={key} attributes={node.attributes} />;
    case "figure-pair":
      return <FigurePairBlock key={key} attributes={node.attributes} />;
    case "video":
      return <VideoBlock key={key} attributes={node.attributes} />;
    case "label":
      return (
        <SectionLabel key={key} text={String(node.attributes.text ?? "")} />
      );
    case "hr":
      return (
        <hr
          key={key}
          className="w-full border-t-solid border-t-(length:--border-width-default) border-t-color-border-subtle"
        />
      );
    default:
      return <span key={key}>{children}</span>;
  }
}

/** A heading's small label (`{% label %}` right after it, owner 8.4b: the old site's eyebrow such as BACKGROUND or 01). */
function SectionLabel({ text }: { text: string }) {
  return (
    <Text tone="secondary" size="sm">
      {text}
    </Text>
  );
}

const isLabel = (node: RenderableTreeNode | undefined): node is PlainTag =>
  isTag(node) && node.name === "label";
const labelText = (node: PlainTag) => String(node.attributes.text ?? "");

/** A `###` with its label: the label goes above the heading (it is written right after it). */
function labelsFirst(group: RenderableTreeNode[]): RenderableTreeNode[] {
  if (isTag(group[0]) && group[0].name === "h3" && isLabel(group[1]))
    return [group[1], group[0], ...group.slice(2)];
  return group;
}

const MEDIA_TAGS = new Set(["figure", "figure-pair", "video"]);
const isWideBlock = (node: RenderableTreeNode) =>
  isTag(node) && MEDIA_TAGS.has(node.name) && isWide(node.attributes);
const plainText = (node: RenderableTreeNode): string =>
  typeof node === "string"
    ? node
    : isTag(node)
      ? node.children.map(plainText).join("")
      : "";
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
    if (isTag(node) && node.name === "h2")
      out.push({ heading: node, items: [] });
    else if (out.length === 0) out.push({ heading: null, items: [node] });
    else out[out.length - 1].items.push(node);
  }
  return out;
}

/** Runs of text-column content, split by wide blocks (which take the full content width on their own). */
function runsOf(
  items: RenderableTreeNode[],
): { wide: boolean; items: RenderableTreeNode[] }[] {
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
    if ((isTag(node) && node.name === "h3") || groups.length === 0)
      groups.push([node]);
    else groups[groups.length - 1].push(node);
  }
  return groups;
}

/**
 * The right column of a section. Rest comes from space, not lines (owner, 8.4a): text and media share the column's
 * width, so text ends where the images end (owner, 8.4b); 24px between a text block and media (space.stack.lg), 48px
 * between features (space.stack.xl), 12px between paragraphs (space.stack.md).
 */
function SectionContent({
  items,
  top,
  extra,
}: {
  items: RenderableTreeNode[];
  top?: ReactNode;
  extra?: ReactNode;
}) {
  return (
    <div className={`${splitContentSpan} flex flex-col gap-space-stack-xl`}>
      {subsectionsOf(items).map((group, g) => (
        <div key={g} className="flex flex-col gap-space-stack-lg">
          {/* The heading of a labelled section leads its first group, 24px above the text like any block. */}
          {g === 0 && top}
          {blocksOf(labelsFirst(group)).map((block, b) =>
            block.media ? (
              render(block.items, 1, b)
            ) : (
              <div key={b} className="flex flex-col gap-space-stack-md">
                {render(block.items, 1)}
              </div>
            ),
          )}
        </div>
      ))}
      {top && items.length === 0 && top}
      {extra}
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
 * The case body as 4/8 grid rows, one per `##` section. `append` adds the page's own content (e.g. the numbers and
 * award) at the end of the `##` section whose label or title matches `append.section` (case-insensitive); if none
 * does, `append.fallback` is added after the last section.
 */
export function MarkdocSections({
  tree,
  append,
}: {
  tree: RenderableTreeNode;
  append?: { section: string; node: ReactNode; fallback: ReactNode };
}) {
  const list = sectionsOf(tree);
  const matches = (s: Section) => {
    const names = [
      s.heading ? plainText(s.heading) : "",
      isLabel(s.items[0]) ? labelText(s.items[0]) : "",
    ];
    return (
      Boolean(append) &&
      names.some((n) => n && anchor(n) === anchor(append!.section))
    );
  };
  const target = list.findIndex(matches);
  // Every section labelled (the old site's structure, owner 8.4b): the labels become the left column's section nav.
  if (list.length > 0 && list.every((s) => s.heading && isLabel(s.items[0]))) {
    return (
      <>
        <LabelledSections list={list} target={target} extra={append?.node} />
        {append && target < 0 && append.fallback}
      </>
    );
  }
  const out: ReactNode[] = list.map((section, i) => (
    <SectionRow
      key={i}
      section={section}
      index={i}
      extra={i === target ? append?.node : undefined}
    />
  ));
  if (append && target < 0)
    out.push(<Fragment key="append">{append.fallback}</Fragment>);
  return out;
}

/** A `###` title's anchor, so the section nav can list and jump to it. */
function subId(node: RenderableTreeNode) {
  return `sub-${anchor(plainText(node))}`;
}

const sectionId = (section: Section, i: number) =>
  `section-${anchor(section.heading ? plainText(section.heading) : "") || i}`;

/**
 * A body whose every `##` has a label: one 4/8 grid, the section nav (the labels in the home timeline's look) sticky
 * on the left from breakpoint.desktop, and all sections stacked on the right, each led by its title. Below the
 * breakpoint there is no nav: each label shows small above its title. A wide block stays in the right column here.
 */
function LabelledSections({
  list,
  target,
  extra,
}: {
  list: Section[];
  target: number;
  extra?: ReactNode;
}) {
  const items = list.map((s, i) => ({
    id: sectionId(s, i),
    label: labelText(s.items[0] as PlainTag),
    subs: s.items
      .filter((n) => isTag(n) && n.name === "h3")
      .map((n) => ({ id: subId(n), label: plainText(n) })),
  }));
  return (
    <div className={split}>
      <div className="hidden breakpoint-desktop:block breakpoint-desktop:col-span-(--layout-split-span-heading)">
        <SectionNav items={items} />
      </div>
      <div
        className={`${splitContentSpan} flex flex-col gap-layout-section-gap`}
      >
        {list.map((section, i) => (
          <section
            key={i}
            id={items[i].id}
            aria-labelledby={`${items[i].id}-title`}
            className="scroll-mt-layout-split-sticky-top"
          >
            <SectionContent
              items={section.items.slice(1)}
              top={
                <div className="flex flex-col gap-space-stack-xs">
                  <div className="breakpoint-desktop:hidden">
                    <SectionLabel text={items[i].label} />
                  </div>
                  <Heading id={`${items[i].id}-title`} level={2} size="section">
                    {section.heading!.children.map((child, k) =>
                      render(child, 1, k),
                    )}
                  </Heading>
                </div>
              }
              extra={
                i === target && extra ? (
                  <div className="flex flex-col gap-space-stack-lg">
                    {extra}
                  </div>
                ) : undefined
              }
            />
          </section>
        ))}
      </div>
    </div>
  );
}

/**
 * One `##` section. Without a label its heading sits on the left. With a label (owner, 8.4b: the old site's
 * structure) the small label sits on the left and the heading leads the content on the right.
 */
function SectionRow({
  section,
  index: i,
  extra,
}: {
  section: Section;
  index: number;
  extra?: ReactNode;
}) {
  const title = section.heading ? plainText(section.heading) : "";
  const id = section.heading ? `section-${anchor(title) || i}` : undefined;
  const label =
    section.heading && isLabel(section.items[0]) ? section.items[0] : null;
  const items = label ? section.items.slice(1) : section.items;
  const heading = section.heading ? (
    <Heading id={id} level={2} size="section">
      {section.heading.children.map((child, k) => render(child, 1, k))}
    </Heading>
  ) : null;
  const runs = runsOf(items);
  // The heading sits in the first text run; a section that starts with a wide block gets an empty one for it.
  if (section.heading && (runs.length === 0 || runs[0].wide))
    runs.unshift({ wide: false, items: [] });
  // The page's extra content goes at the end of the last text-column run (a new run if the section ends wide).
  if (extra && (runs.length === 0 || runs[runs.length - 1].wide))
    runs.push({ wide: false, items: [] });
  const lastText = runs.length - 1;
  return (
    <section aria-labelledby={id} className="flex flex-col gap-space-stack-xl">
      {runs.map((run, r) =>
        run.wide ? (
          <div key={r}>{render(run.items, 1)}</div>
        ) : (
          <div key={r} className={split}>
            {r === 0 && section.heading ? (
              <div className={splitHeadingStatic}>
                {label ? <SectionLabel text={labelText(label)} /> : heading}
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="hidden breakpoint-desktop:block breakpoint-desktop:col-span-(--layout-split-span-heading)"
              />
            )}
            <SectionContent
              items={run.items}
              top={r === 0 && label ? heading : undefined}
              extra={
                r === lastText && extra ? (
                  <div className="flex flex-col gap-space-stack-lg">
                    {extra}
                  </div>
                ) : undefined
              }
            />
          </div>
        ),
      )}
    </section>
  );
}
