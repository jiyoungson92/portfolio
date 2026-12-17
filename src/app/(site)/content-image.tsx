import Image from "next/image";
import { Text } from "@/components/Text";
import type { ContentImage } from "@/lib/content";
import { MEDIA_SIZES, type MediaSizes } from "@/styles/media-sizes";
import { slot } from "./layout-classes";

/**
 * An image from content/ with its alt text, through next/image (its size is read from the file at build time,
 * src/lib/content.ts). `sizes` names where it sits (src/styles/media-sizes.ts). Without a file yet, a slot shows
 * where the image goes (its alt starts with [placeholder] and says what belongs there; docs/content.md → Images).
 */
export function ContentImageView({ image, className, sizes = "wide" }: { image: ContentImage; className?: string; sizes?: MediaSizes }) {
  if (!image.src || !image.width || !image.height) {
    return (
      <div className={className ? `${slot} ${className}` : slot} role="img" aria-label={image.alt}>
        <Text tone="secondary" size="sm">
          {image.alt}
        </Text>
      </div>
    );
  }
  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={MEDIA_SIZES[sizes]}
      className={className ? `block w-full h-auto ${className}` : "block w-full h-auto"}
    />
  );
}
