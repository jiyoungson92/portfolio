// Deterministic pattern geometry. Same motif + seed → same output on every render (server and client).
// Proportions follow design/shapes-reference/patterns (ribbon-stripes.svg, pebble-check.svg).

import { SHAPES } from "../Shape/shapes";

export const PATTERN_VIEWBOX = { width: 560, height: 300 } as const;

/** Small seeded PRNG (mulberry32): returns numbers in [0, 1). */
export function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const between = (rand: () => number, min: number, max: number) => min + rand() * (max - min);
const r1 = (n: number) => Math.round(n * 10) / 10;

/** One wavy band per row, slightly different thickness and wave each time (ribbon stripes). */
export function ribbonStripes(seed: number, rows = 7): string[] {
  const rand = random(seed);
  const { width, height } = PATTERN_VIEWBOX;
  const rowHeight = height / rows;
  const step = 20;
  const bands: string[] = [];
  for (let row = 0; row < rows; row++) {
    const center = (row + 0.5) * rowHeight;
    const thickness = rowHeight * between(rand, 0.32, 0.5);
    const amplitude = between(rand, 3, 9);
    const wavelength = between(rand, 160, 280);
    const phase = between(rand, 0, Math.PI * 2);
    const swell = between(rand, 0.08, 0.2);
    const top: string[] = [];
    const bottom: string[] = [];
    for (let x = -step; x <= width + step; x += step) {
      const wave = amplitude * Math.sin((2 * Math.PI * x) / wavelength + phase);
      const t = thickness * (1 + swell * Math.sin((2 * Math.PI * x) / (wavelength * 0.7) + phase * 1.7));
      top.push(`${r1(x)} ${r1(center + wave - t / 2)}`);
      bottom.unshift(`${r1(x)} ${r1(center + wave + t / 2)}`);
    }
    bands.push(`M${top.join(" L")} L${bottom.join(" L")} Z`);
  }
  return bands;
}

/**
 * One continuous wavy band (ribbon line), drawn on a long strip: the strip is far wider than any content width, so
 * a container of the strip's height shows more of the same wave as it gets wider, never a stretched one. Thickness
 * and wave follow one stripe of `ribbonStripes`, scaled to the strip height.
 */
export const RIBBON_LINE_VIEWBOX = { width: 2400, height: 32 } as const;

export function ribbonLine(seed: number): string {
  const rand = random(seed);
  const { width, height } = RIBBON_LINE_VIEWBOX;
  const step = 10;
  const center = height / 2;
  const thickness = height * between(rand, 0.32, 0.42);
  const swell = between(rand, 0.08, 0.2);
  const amplitude = between(rand, 3, center - (thickness * (1 + swell)) / 2 - 0.5);
  const wavelength = between(rand, 120, 210);
  const phase = between(rand, 0, Math.PI * 2);
  const top: string[] = [];
  const bottom: string[] = [];
  for (let x = -step; x <= width + step; x += step) {
    const wave = amplitude * Math.sin((2 * Math.PI * x) / wavelength + phase);
    const t = thickness * (1 + swell * Math.sin((2 * Math.PI * x) / (wavelength * 0.7) + phase * 1.7));
    top.push(`${r1(x)} ${r1(center + wave - t / 2)}`);
    bottom.unshift(`${r1(x)} ${r1(center + wave + t / 2)}`);
  }
  return `M${top.join(" L")} L${bottom.join(" L")} Z`;
}

export type PebblePiece = { x: number; y: number; scale: number; rotate: number };

/** A pebble in every other cell, with small offsets in size, angle and position (pebble check). */
export function pebbleCheck(seed: number, columns = 10, rows = 5): PebblePiece[] {
  const rand = random(seed);
  const { width, height } = PATTERN_VIEWBOX;
  const cellW = width / columns;
  const cellH = height / rows;
  const pebbleSize = Number(SHAPES.pebble.viewBox.split(" ")[2]);
  const pieces: PebblePiece[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      if ((row + col) % 2 !== 0) continue;
      const scale = (Math.min(cellW, cellH) / pebbleSize) * between(rand, 0.85, 1.15);
      pieces.push({
        x: r1(col * cellW + cellW / 2 + between(rand, -0.08, 0.08) * cellW),
        y: r1(row * cellH + cellH / 2 + between(rand, -0.08, 0.08) * cellH),
        scale: Math.round(scale * 1000) / 1000,
        rotate: Math.round(between(rand, -35, 35)),
      });
    }
  }
  return pieces;
}
