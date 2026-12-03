import { Text } from "@/components/Text";
import type { ContentImage } from "@/lib/content";
import { slot } from "./layout-classes";

/**
 * An image from content/ with its alt text. Without a file yet, a slot shows where the image goes
 * (its alt starts with [placeholder] and says what belongs there; docs/content.md → Images).
 */
export function ContentImageView({ image, className }: { image: ContentImage; className?: string }) {
  if (!image.src) {
    return (
      <div className={className ? `${slot} ${className}` : slot} role="img" aria-label={image.alt}>
        <Text tone="secondary" size="sm">
          {image.alt}
        </Text>
      </div>
    );
  }
  // Plain <img>: content images have no stored dimensions yet (gaps.md). Switch to next/image when they do.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={image.src} alt={image.alt} className={className ? `block w-full h-auto ${className}` : "block w-full h-auto"} />;
}
