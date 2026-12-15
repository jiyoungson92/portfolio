import Link from "next/link";
import { Heading } from "@/components/Heading";
import { Shape } from "@/components/Shape";
import { Text } from "@/components/Text";
import { container, sections, textLink } from "./layout-classes";

// 404 inside the site layout (design/prototype-spec.md §11): a short line, a link home and one playful pebble
// (tap it: it changes color). Copy is mine (gaps.md).
export default function NotFound() {
  return (
    <main className={container}>
      <div className={`${sections} pt-layout-section-gap`}>
        <div className="flex flex-col items-start gap-layout-card-gap">
          <Shape name="pebble" color="color.shape.2" playful className="w-layout-not-found-shape-width h-auto" />
          <Heading level={1} size="page">
            This page wandered off
          </Heading>
          <Text size="lg">The link may be old, or the page has moved.</Text>
          <Link href="/" className={textLink}>
            Back to the home page
          </Link>
        </div>
      </div>
    </main>
  );
}
