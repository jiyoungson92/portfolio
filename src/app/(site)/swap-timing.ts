/**
 * The reading-mode swap timing (`motion.swap.*`), read from the CSS variables at the moment of the swap. Shared by the
 * hero headline (hero-swap.tsx) and the Work timeline (work-bits.tsx), so both move with one rhythm.
 */
export function swapTiming() {
  const style = getComputedStyle(document.documentElement);
  const read = (name: string) => style.getPropertyValue(name).trim();
  const ms = (name: string) => {
    const value = read(name);
    return value.endsWith("ms") ? parseFloat(value) : parseFloat(value) * 1000;
  };
  return {
    duration: ms("--motion-swap-duration"),
    exitDuration: ms("--motion-swap-exit-duration"),
    stagger: ms("--motion-swap-stagger"),
    exitEasing: read("--motion-swap-exit-easing"),
    enterEasing: read("--motion-swap-enter-easing"),
    scale: read("--motion-swap-scale"),
  };
}
