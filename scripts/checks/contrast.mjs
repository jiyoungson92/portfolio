// Token contrast check: WCAG 2.x contrast ratio for the pairs in checks/contrast-pairs.json,
// using resolved token values (semantic → primitive). Fails when a non-exempt pair is below its threshold.

const luminance = (hex) => {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export function contrastRatio(hexA, hexB) {
  const [hi, lo] = [luminance(hexA), luminance(hexB)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * @param {{pairs: object, resolveColor: (tokenName: string) => string}} input
 *   pairs: checks/contrast-pairs.json; resolveColor: token name → "#rrggbb" for the checked mode
 */
export function checkContrast({ pairs, resolveColor }) {
  const rows = [];
  for (const rule of pairs.rules) {
    const bgs = rule.bg === "$backgrounds" ? pairs.backgrounds : rule.bg;
    const min = pairs.thresholds[rule.kind]?.min;
    if (min === undefined) throw new Error(`Unknown kind "${rule.kind}" in rule ${rule.id}`);
    for (const bg of bgs) {
      const fgHex = resolveColor(rule.fg);
      const bgHex = resolveColor(bg);
      const ratio = Math.round(contrastRatio(fgHex, bgHex) * 100) / 100;
      const pass = ratio >= min;
      rows.push({
        id: rule.id,
        fg: rule.fg,
        bg,
        fgHex,
        bgHex,
        ratio,
        min,
        kind: rule.kind,
        status: rule.exempt ? "exempt" : pass ? "pass" : "fail",
        note: rule.exempt ?? rule.rule,
      });
    }
  }
  return { name: "contrast", ok: !rows.some((r) => r.status === "fail"), rows, modes: pairs.modes };
}
