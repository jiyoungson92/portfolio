import type { ReactNode } from "react";
import type { RenderableTreeNode } from "@markdoc/markdoc";
import { Heading, type HeadingLevel } from "@/components/Heading";
import { Text } from "@/components/Text";
import { plainList, textLink } from "./layout-classes";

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
      // eslint-disable-next-line @next/next/no-img-element
      return <img key={key} src={String(node.attributes.src ?? "")} alt={String(node.attributes.alt ?? "")} className="block w-full h-auto" />;
    case "hr":
      return <hr key={key} className="w-full border-t-solid border-t-(length:--border-width-default) border-t-color-border-subtle" />;
    default:
      return <span key={key}>{children}</span>;
  }
}
