/**
 * TEMPORARY component check page (/dev).
 * Lists every component with all variants, sizes and states.
 * To be replaced by Storybook in Step 4 and then deleted (see docs/decisions.md).
 */
import type { Metadata } from "next";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/Button";
import { Card } from "@/components/Card";
import { Heading, type HeadingLevel, type HeadingSize } from "@/components/Heading";
import { Text, type TextSize, type TextTone } from "@/components/Text";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Components (dev)",
  robots: { index: false, follow: false },
};

const VARIANTS: ButtonVariant[] = ["primary", "secondary"];
const BUTTON_SIZES: ButtonSize[] = ["md", "sm"];
const LEVELS: HeadingLevel[] = [1, 2, 3, 4, 5, 6];
const HEADING_SIZES: HeadingSize[] = ["display-lg", "display-md", "display-sm", "title-lg", "title-md", "title-sm"];
const TEXT_SIZES: TextSize[] = ["lg", "md", "sm"];
const TONES: TextTone[] = ["primary", "secondary"];

function MediaPlaceholder() {
  // Empty 16:9 box; the card's media background shows through.
  return <svg viewBox="0 0 16 9" aria-hidden="true" />;
}

export default function DevPage() {
  return (
    <main className={styles.page}>
      <header className={styles.section}>
        <Heading level={1} size="display-md">
          Components
        </Heading>
        <Text tone="secondary">
          Temporary check page. Hover the buttons and press Tab to see the focus ring. Replaced by Storybook in Step 4.
        </Text>
      </header>

      <section className={styles.section} aria-labelledby="button">
        <Heading level={2} size="title-lg" id="button">
          Button
        </Heading>
        {VARIANTS.map((variant) =>
          BUTTON_SIZES.map((size) => (
            <div key={`${variant}-${size}`} className={styles.row}>
              <Text as="span" size="sm" tone="secondary" className={styles.label}>
                {variant} / {size}
              </Text>
              <Button variant={variant} size={size}>
                Default
              </Button>
              <Button variant={variant} size={size} disabled>
                Disabled
              </Button>
            </div>
          )),
        )}
      </section>

      <section className={styles.section} aria-labelledby="heading">
        <Heading level={2} size="title-lg" id="heading">
          Heading
        </Heading>
        <Text size="sm" tone="secondary">
          Default size per level
        </Text>
        {LEVELS.map((level) => (
          <Heading key={level} level={level}>
            Level {level} heading
          </Heading>
        ))}
        <Text size="sm" tone="secondary">
          Every size, rendered as h3 (level and size are independent)
        </Text>
        {HEADING_SIZES.map((size) => (
          <Heading key={size} level={3} size={size}>
            h3 at size {size}
          </Heading>
        ))}
      </section>

      <section className={styles.section} aria-labelledby="text">
        <Heading level={2} size="title-lg" id="text">
          Text
        </Heading>
        {TONES.map((tone) =>
          TEXT_SIZES.map((size) => (
            <Text key={`${tone}-${size}`} size={size} tone={tone}>
              Text size {size}, tone {tone}. The quick brown fox jumps over the lazy dog.
            </Text>
          )),
        )}
        <Text>
          A paragraph with an inline{" "}
          <Text as="span" tone="secondary">
            secondary span
          </Text>{" "}
          inside it.
        </Text>
      </section>

      <section className={styles.section} aria-labelledby="card">
        <Heading level={2} size="title-lg" id="card">
          Card
        </Heading>
        <ul className={styles.grid}>
          <Card as="li">
            <Heading level={3} size="title-md">
              Card without media
            </Heading>
            <Text tone="secondary">Static container with surface, border, radius and padding.</Text>
          </Card>
          <Card as="li" media={<MediaPlaceholder />}>
            <Heading level={3} size="title-md">
              Card with media
            </Heading>
            <Text tone="secondary">The media area sits edge to edge at the top.</Text>
            <div className={styles.row}>
              <Button size="sm">Action</Button>
              <Button size="sm" variant="secondary">
                Secondary
              </Button>
            </div>
          </Card>
        </ul>
      </section>
    </main>
  );
}
