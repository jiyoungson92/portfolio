import { cx } from "@/components/cx";

// The Work timeline rail as a hand-drawn line (owner, work polish: a ruled line looked stark), in the hand of the hero
// arrow to Work: the same stroke width and round ends; its color is set where it is used. One line for the whole
// list, a slow wobble with no two stretches alike, drawn once at build time from a fixed seed (so server and browser
// draw the same line). The SVG stretches to the list's height; the stroke keeps its width (non-scaling-stroke).

const LENGTH = 1000;
const STEP = 40;
const CENTER = 16;
const WOBBLE = 2.6;

/** A small fixed pseudo-random sequence (mulberry32), so the line is the same on every render. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function railPath() {
  const random = seeded(8);
  const points: [number, number][] = [];
  for (let y = 0; y <= LENGTH; y += STEP) {
    // Each stretch a little longer or shorter, each turn a little further out or in, like a hand.
    const jitter = y === 0 || y === LENGTH ? 0 : (random() - 0.5) * STEP * 0.4;
    points.push([CENTER + (random() - 0.5) * 2 * WOBBLE, y + jitter]);
  }
  // Smooth curves through the midpoints, each point a control point.
  let d = `M${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    d += ` Q${x.toFixed(2)} ${y.toFixed(2)} ${((x + nx) / 2).toFixed(2)} ${((y + ny) / 2).toFixed(2)}`;
  }
  const last = points[points.length - 1];
  return `${d} L${last[0].toFixed(2)} ${last[1].toFixed(2)}`;
}

const PATH = railPath();

/** The hand-drawn rail line, filling its box (the rail column's width, the list's height). Decorative. */
export function HandRail({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${CENTER * 2} ${LENGTH}`}
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      className={cx("block", className)}
    >
      <path d={PATH} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
