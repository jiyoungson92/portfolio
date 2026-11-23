/**
 * Helpers for the Foundations/Tokens docs page (Storybook only).
 * Names and values are read from tokens/*.json; every preview uses var(--…),
 * so the page always shows what the site uses. No values are copied here.
 */
import type { CSSProperties } from "react";
import styles from "./TokenDocs.module.css";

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
    <div className={styles.grid}>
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
        <div key={t.path} className={styles.row}>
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
          <div key={t.path} className={styles.row}>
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
        <div key={t.path} className={styles.row}>
          <Meta token={t} />
          <div className={styles.bar} style={{ width: `var(${t.cssVar})` }} />
        </div>
      ))}
    </div>
  );
}

export function RadiusGrid({ tokens }: { tokens: FlatToken[] }) {
  return (
    <div className={styles.grid}>
      {tokens.map((t) => (
        <div key={t.path} className={styles.item}>
          <div className={styles.radiusBox} style={{ borderRadius: `var(${t.cssVar})` }} />
          <Meta token={t} />
        </div>
      ))}
    </div>
  );
}
