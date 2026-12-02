"use client";

import { Button } from "@/components/Button";
import { BREADTH_LABEL, DEPTH_LABEL, useReading } from "@/components/ReadingController";
import { Text } from "@/components/Text";
import { slot } from "./layout-classes";

/** Skeleton marker: shows the current reading state where content will react to it. */
export function ReadingSlot({ what }: { what: string }) {
  const { reading } = useReading();
  return (
    <div className={slot}>
      <Text tone="secondary">
        {what} · {BREADTH_LABEL[reading.breadth]}, {DEPTH_LABEL[reading.depth].toLowerCase()}
      </Text>
    </div>
  );
}

/** Case page: when depth is below Deep, a hint at the end of the body with a button that opens the controller. */
export function DepthHint() {
  const { reading, setOpen } = useReading();
  if (reading.depth === "deep") return null;
  return (
    <div className="flex flex-wrap items-center gap-space-stack-md">
      <Text tone="secondary">[placeholder] There is more to this case at a deeper reading level.</Text>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Change reading depth
      </Button>
    </div>
  );
}

/** "More work": the count follows the controller's horizontal axis (3 / 6 / 9). */
export function MoreWorkSlots() {
  const { reading } = useReading();
  const count = { selected: 3, recent: 6, all: 9 }[reading.breadth];
  return (
    <ul className="grid grid-cols-fill-layout-card-min-width-sm gap-layout-card-gap list-none m-[0] p-[0]">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className={slot}>
          <Text tone="secondary">[placeholder] Project {i + 1}</Text>
        </li>
      ))}
    </ul>
  );
}
