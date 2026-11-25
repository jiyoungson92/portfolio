/**
 * Helpers for the Foundations/Tokens docs page (Storybook only).
 * Names and values are read from tokens/*.json; every preview uses var(--…),
 * so the page always shows what the site uses. No values are copied here.
 */
import type { CSSProperties } from "react";

// Tailwind classes from tokens. The two column templates are multiples of a spacing token, which have no
// class until layout tokens exist (docs/decisions.md → 레이아웃 토큰), so they stay inline with token variables.
const styles = {
  grid: "grid gap-space-4 my-space-4",
  item: "flex flex-col gap-space-2",
  swatch: "h-space-16 border-solid border-(length:--border-width-default) border-color-border-subtle rounded-radius-control",
  radiusBox: "h-space-20 bg-color-background-subtle border-solid border-(length:--border-width-default) border-color-border-strong",
  list: "flex flex-col gap-space-4 my-space-4",
  row: "grid items-center gap-space-4",
  meta: "flex flex-col gap-space-1 min-w-[0]",
  name: "text-font-size-body-sm font-font-weight-body-strong text-color-text-primary wrap-anywhere",
  detail: "text-font-size-100 text-color-text-secondary wrap-anywhere",
  sample: "text-color-text-primary font-font-family-body",
  bar: "h-space-4 bg-color-accent-default rounded-radius-sm",
};
const gridColumns: CSSProperties = { gridTemplateColumns: "repeat(auto-fill, minmax(calc(var(--space-24) * 2), 1fr))" };
const rowColumns: CSSProperties = { gridTemplateColumns: "calc(var(--space-24) * 2.5) 1fr" };

type TokenNode = { $value?: unknown; [key: string]: unknown };
export type FlatToken = { path: string; cssVar: string; value: string };

/** Flattens a DTCG JSON tree into tokens, optionally limited to a path prefix. */
export function flatten(tree: TokenNode, prefix = "", trail: string[] = []): FlatToken[] {
  const out: FlatToken[] = [];
  for (const [key, child] of Object.entries(tree)) {
    if (key.startsWith("$") || child === null || typeof child !== "object") continue;
    const path = [...trail, key];
    const node = child as TokenNode;
    if ("$value" in node) {
      const joined = path.join(".");
      if (joined.startsWith(prefix)) {
        const raw = node.$value;
        out.push({
          path: joined,
          cssVar: `--${path.join("-")}`,
          value: Array.isArray(raw) ? raw.join(", ") : String(raw),
        });
      }
    } else {
      out.push(...flatten(node, prefix, path));
    }
  }
  return out;
}

function Meta({ token }: { token: FlatToken }) {
  return (
    <div className={styles.meta}>
      <code className={styles.name}>{token.path}</code>
      <code className={styles.detail}>{token.cssVar}</code>
      <code className={styles.detail}>{token.value}</code>
    </div>
  );
}

export function ColorGrid({ tokens }: { tokens: FlatToken[] }) {
  return (
    <div className={styles.grid} style={gridColumns}>
      {tokens.map((t) => (
        <div key={t.path} className={styles.item}>
          <div className={styles.swatch} style={{ backgroundColor: `var(${t.cssVar})` }} />
          <Meta token={t} />
        </div>
      ))}
    </div>
  );
}

export function FontSizeList({ tokens }: { tokens: FlatToken[] }) {
  return (
    <div className={styles.list}>
      {tokens.map((t) => (
        <div key={t.path} className={styles.row} style={rowColumns}>
          <Meta token={t} />
          <span className={styles.sample} style={{ fontSize: `var(${t.cssVar})` }}>
            The quick brown fox
          </span>
        </div>
      ))}
    </div>
  );
}

export function TypeValueList({ tokens, property }: { tokens: FlatToken[]; property: "fontWeight" | "lineHeight" | "fontFamily" }) {
  return (
    <div className={styles.list}>
      {tokens.map((t) => {
        const style: CSSProperties = { [property]: `var(${t.cssVar})` };
        return (
          <div key={t.path} className={styles.row} style={rowColumns}>
            <Meta token={t} />
            <span className={styles.sample} style={style}>
              {property === "lineHeight"
                ? "Line height sample. The quick brown fox jumps over the lazy dog, again and again, until the text wraps onto a second line."
                : "The quick brown fox jumps over the lazy dog"}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function SpacingList({ tokens }: { tokens: FlatToken[] }) {
  return (
    <div className={styles.list}>
      {tokens.map((t) => (
        <div key={t.path} className={styles.row} style={rowColumns}>
          <Meta token={t} />
          <div className={styles.bar} style={{ width: `var(${t.cssVar})` }} />
        </div>
      ))}
    </div>
  );
}

export function RadiusGrid({ tokens }: { tokens: FlatToken[] }) {
  return (
    <div className={styles.grid} style={gridColumns}>
      {tokens.map((t) => (
        <div key={t.path} className={styles.item}>
          <div className={styles.radiusBox} style={{ borderRadius: `var(${t.cssVar})` }} />
          <Meta token={t} />
        </div>
      ))}
    </div>
  );
}
