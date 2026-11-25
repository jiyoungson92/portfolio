// Runs inside Figma via the MCP `use_figma` tool (top-level await/return, Plugin API).
// Generated data is injected by scripts/figma-sync/build-sync.mjs. Do not run with Node.
// Updates fonts and letter spacing of the existing Button, Heading and Text components
// on the "Library" page in place. Nothing is rebuilt, so instances elsewhere stay linked.

const DATA = /*__DATA__*/;

const page = figma.root.children.find((p) => p.name === "Library");
if (!page) return { error: "Page 'Library' not found. Nothing was changed." };
await figma.setCurrentPageAsync(page);

// Load every font first; stop before changing anything if one is missing.
const available = await figma.listAvailableFontsAsync();
const loaded = new Map();
async function fontName(f) {
  const styles = available.filter((a) => a.fontName.family === f.family).map((a) => a.fontName.style);
  const style = f.styles.find((st) => styles.includes(st));
  if (!style) return { error: `Font ${f.family} (${f.styles.join(" / ")}) is not available in Figma.`, availableStyles: styles };
  const fn = { family: f.family, style };
  await figma.loadFontAsync(fn);
  loaded.set(f.family + "/" + style, fn);
  return fn;
}
const want = { Button: () => DATA.fonts.button, Text: () => DATA.fonts.text, Heading: (variant) => DATA.fonts.heading[/size=([a-z-]+)/.exec(variant)[1]] };
const plan = [];
for (const name of Object.keys(want)) {
  const set = page.findOne((n) => n.type === "COMPONENT_SET" && n.name === name);
  if (!set) return { error: `Component set ${name} not found on Library. Nothing was changed.` };
  for (const variant of set.children) {
    const t = variant.findOne((n) => n.type === "TEXT" && n.name === "children");
    if (!t) return { error: `No text layer "children" in ${name} / ${variant.name}. Nothing was changed.` };
    const f = want[name](variant.name);
    const fn = await fontName(f);
    if (fn.error) return { ...fn, nothingChanged: true };
    plan.push({ set: name, variant: variant.name, t, fn, f });
  }
}

// Editing a text node also needs its current font loaded.
for (const { t } of plan) {
  for (const seg of t.getStyledTextSegments(["fontName"])) await figma.loadFontAsync(seg.fontName);
}

const changed = [];
const lostBindings = [];
for (const { set, variant, t, fn, f } of plan) {
  t.fontName = fn;
  t.letterSpacing = { unit: "PERCENT", value: f.letterSpacingPercent };
  if (!(t.boundVariables && t.boundVariables.fontSize)) lostBindings.push(`${set}/${variant}: fontSize`);
  if (!(t.fills && t.fills[0] && t.fills[0].boundVariables && t.fills[0].boundVariables.color)) lostBindings.push(`${set}/${variant}: fill`);
  changed.push(`${t.id} ${set}/${variant}: ${fn.family} ${fn.style}, ${f.letterSpacingPercent}%`);
}

const shots = [];
for (const name of ["Heading", "Text", "Button"]) shots.push(await page.findOne((n) => n.type === "COMPONENT_SET" && n.name === name).screenshot());
const card = page.findOne((n) => n.type === "COMPONENT" && n.name === "Card");
if (card) shots.push(await card.screenshot());

return { page: { id: page.id, name: page.name }, fonts: [...loaded.keys()], changed, lostBindings, screenshots: shots };
