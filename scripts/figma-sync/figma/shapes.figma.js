// Runs inside Figma via the MCP `use_figma` tool (top-level await/return, Plugin API).
// Generated data is injected by scripts/figma-sync/build-sync.mjs. Do not run with Node.
// Builds the "Shape" component set on the Library page from src/components/Shape/shapes.ts:
// one variant per name, flat vector, fill bound to Semantic color/shape/1. Then audits bindings.

const DATA = /*__DATA__*/;

const page = figma.root.children.find((p) => p.name === "Library");
if (!page) return { error: "Page 'Library' not found. Nothing was changed." };
await figma.setCurrentPageAsync(page);

const existing = page.findAllWithCriteria({ types: ["COMPONENT_SET", "COMPONENT"] }).filter((n) => n.name === "Shape");
if (existing.length && !DATA.replace) return { error: "Shape already exists on Library; run again with replace=true.", existing: existing.map((n) => n.id) };
for (const n of existing) n.remove();

const collections = await figma.variables.getLocalVariableCollectionsAsync();
const semCol = collections.find((c) => c.name === "Semantic");
if (!semCol) return { error: "Semantic collection not found. Run the variables sync first." };
let fillVar = null;
for (const id of semCol.variableIds) {
  const v = await figma.variables.getVariableByIdAsync(id);
  if (v && v.name === DATA.defaultColor) fillVar = v;
}
if (!fillVar) return { error: `Variable ${DATA.defaultColor} not found. Run the variables sync first.` };
const boundFill = figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", fillVar);

// Place below everything already on the page.
let left = 0;
let bottom = 0;
for (const n of page.children) {
  left = Math.min(left, n.x);
  bottom = Math.max(bottom, n.y + n.height);
}

const comps = [];
for (const [name, shape] of Object.entries(DATA.shapes)) {
  const [, , vw, vh] = shape.viewBox.split(" ").map(Number);
  const k = DATA.baseSize / Math.max(vw, vh);
  const w = Math.round(vw * k);
  const h = Math.round(vh * k);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${shape.viewBox}">${shape.d.map((d) => `<path d="${d}" fill="#000000"/>`).join("")}</svg>`;
  const frame = figma.createNodeFromSvg(svg);
  page.appendChild(frame);
  const comp = figma.createComponentFromNode(frame);
  comp.name = `name=${name}`;
  comp.fills = [];
  comp.clipsContent = false;
  for (const child of comp.findAll((n) => "fills" in n)) {
    if (child.type === "VECTOR" || child.type === "BOOLEAN_OPERATION") {
      child.fills = [boundFill];
      child.strokes = [];
      child.name = "shape";
      child.constraints = { horizontal: "SCALE", vertical: "SCALE" };
    } else if (child !== comp) {
      child.fills = [];
    }
  }
  comps.push(comp);
}

const set = figma.combineAsVariants(comps, page);
set.name = "Shape";
set.description = DATA.description;
const cell = DATA.baseSize + 32;
set.children.forEach((c, i) => {
  c.x = 24 + (i % 6) * cell + (DATA.baseSize - c.width) / 2;
  c.y = 24 + Math.floor(i / 6) * cell + (DATA.baseSize - c.height) / 2;
});
set.resizeWithoutConstraints(24 * 2 + 6 * cell - 32, 24 * 2 + Math.ceil(comps.length / 6) * cell - 32);
set.x = left;
set.y = bottom + 120;

// Audit: every visible solid fill must be bound to a variable.
const unbound = [];
for (const n of set.findAll(() => true)) {
  if (!("fills" in n) || !Array.isArray(n.fills)) continue;
  n.fills.forEach((p, i) => {
    if (p.type === "SOLID" && p.visible !== false && !(p.boundVariables && p.boundVariables.color)) unbound.push(`${n.parent && n.parent.name}/${n.name}: fill[${i}]`);
  });
}
await set.screenshot();

return {
  createdNodeIds: [set.id],
  set: { id: set.id, name: set.name, variants: set.children.map((c) => c.name) },
  properties: Object.keys(set.componentPropertyDefinitions),
  unbound,
};
