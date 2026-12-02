// Runs inside Figma via the MCP `use_figma` tool (top-level await/return, Plugin API).
// Generated data is injected by scripts/figma-sync/build-sync.mjs. Do not run with Node.
// Extends the Library in place (never --replace, so instances elsewhere keep their main component):
//   1. adds missing variants to existing component sets by cloning a sibling variant
//      (Heading sizes, Button variant=text × size × state);
//   2. reconciles Heading to the code's sizes: rename (instances stay linked), then remove the rest;
//   3. adds new components that don't exist yet (SiteHeader, ReadingController, Dialog, AskChat) and
//      reduces ReadingController to one state-only set (context=case removed, context=home renamed).
// Removing is only safe after guard.figma.js found no instances (variables-extend.js runs it first).
// Safe to re-run: existing variants and components are skipped.

const DATA = /*__DATA__*/;

const missing = [];
const created = [];
const mutated = [];
const skipped = [];
const renamed = [];
const removed = [];

// ---------- variables ----------
const collections = await figma.variables.getLocalVariableCollectionsAsync();
const semCol = collections.find((c) => c.name === "Semantic");
if (!semCol) return { error: "Semantic collection not found. Run the variables sync first." };
const vars = new Map();
for (const id of semCol.variableIds) {
  const v = await figma.variables.getVariableByIdAsync(id);
  if (v) vars.set(v.name, v);
}
const V = (name) => {
  const v = vars.get(name);
  if (!v) missing.push(name);
  return v;
};
const solid = { type: "SOLID", color: { r: 0, g: 0, b: 0 } };
const fillVar = (node, name) => {
  const v = V(name);
  if (v) node.fills = [figma.variables.setBoundVariableForPaint(solid, "color", v)];
};
const strokeVar = (node, name, weightName) => {
  const v = V(name);
  if (v) node.strokes = [figma.variables.setBoundVariableForPaint(solid, "color", v)];
  node.strokeAlign = "INSIDE";
  bind(node, "strokeWeight", weightName);
};
function bind(node, field, name) {
  const v = V(name);
  if (v) node.setBoundVariable(field, v);
}
const radiusVar = (node, name) => {
  for (const f of ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"]) bind(node, f, name);
};
const paddingVar = (node, x, y = x) => {
  bind(node, "paddingLeft", x);
  bind(node, "paddingRight", x);
  bind(node, "paddingTop", y);
  bind(node, "paddingBottom", y);
};
const shadow = () => [{ type: "DROP_SHADOW", visible: true, blendMode: "NORMAL", ...DATA.shadow }];

// ---------- fonts ----------
const available = await figma.listAvailableFontsAsync();
async function fontName(f) {
  const styles = available.filter((a) => a.fontName.family === f.family).map((a) => a.fontName.style);
  const style = f.styles.find((st) => styles.includes(st));
  if (!style) throw new Error(`Font ${f.family} (${f.styles.join(" / ")}) is not available in Figma. Available styles: ${styles.join(", ") || "none"}`);
  const fn = { family: f.family, style };
  await figma.loadFontAsync(fn);
  return fn;
}
const FONT = {};
for (const [k, f] of Object.entries(DATA.fonts)) FONT[k] = await fontName(f);

async function text(chars, fontKey, sizeVar, colorVar, name = "text") {
  const t = figma.createText();
  t.name = name;
  t.fontName = FONT[fontKey];
  t.characters = chars;
  t.letterSpacing = { unit: "PERCENT", value: DATA.fonts[fontKey].letterSpacingPercent };
  t.lineHeight = { unit: "PERCENT", value: DATA.lineHeight[fontKey] ?? DATA.lineHeight.body };
  bind(t, "fontSize", sizeVar);
  fillVar(t, colorVar);
  return t;
}
function row(name, gapVar, props = {}) {
  const f = figma.createAutoLayout("HORIZONTAL", { name, ...props });
  f.fills = [];
  if (gapVar) bind(f, "itemSpacing", gapVar);
  return f;
}
function col(name, gapVar, props = {}) {
  const f = figma.createAutoLayout("VERTICAL", { name, ...props });
  f.fills = [];
  if (gapVar) bind(f, "itemSpacing", gapVar);
  return f;
}
function add(parent, child, h, v) {
  parent.appendChild(child);
  if (h) child.layoutSizingHorizontal = h;
  if (v) child.layoutSizingVertical = v;
  return child;
}
function gridVariants(set, cols) {
  const kids = set.children;
  const cellW = Math.max(...kids.map((k) => k.width)) + 48;
  const cellH = Math.max(...kids.map((k) => k.height)) + 48;
  kids.forEach((k, i) => {
    k.x = 32 + (i % cols) * cellW;
    k.y = 32 + Math.floor(i / cols) * cellH;
  });
  set.resizeWithoutConstraints(32 * 2 + cols * cellW - 48, 32 * 2 + Math.ceil(kids.length / cols) * cellH - 48);
}

// ---------- page ----------
const page = figma.root.children.find((p) => p.name === "Library");
if (!page) return { error: "Page 'Library' not found. Nothing was changed." };
await figma.setCurrentPageAsync(page);
const sets = new Map(page.findAllWithCriteria({ types: ["COMPONENT_SET", "COMPONENT"] }).filter((n) => n.parent === page).map((n) => [n.name, n]));
let x0 = 0;
let y0 = 0;
for (const n of page.children) {
  x0 = Math.max(x0, n.x + n.width);
  y0 = Math.min(y0, n.y);
}
x0 += 200;
let y = y0;
const GAP = 120;
const place = (node) => {
  node.x = x0;
  node.y = y;
  y += node.height + GAP;
};

// ---------- 1a. Heading: add, rename, remove, then order like the code ----------
const heading = sets.get("Heading");
if (!heading) return { error: "Heading component set not found on Library." };
const hv = (size) => heading.children.find((k) => k.name === `size=${size}`);
for (const h of DATA.heading.add) {
  if (hv(h.size) || DATA.heading.rename[h.size]) {
    skipped.push(`Heading/size=${h.size}`);
    continue;
  }
  const from = hv(h.cloneFrom);
  if (!from) return { error: `Heading/size=${h.cloneFrom} not found to clone from.` };
  const c = from.clone();
  heading.appendChild(c);
  c.name = `size=${h.size}`;
  const t = c.findOne((n) => n.type === "TEXT");
  await figma.loadFontAsync(t.fontName);
  t.fontName = FONT[h.font];
  t.letterSpacing = { unit: "PERCENT", value: DATA.fonts[h.font].letterSpacingPercent };
  t.lineHeight = { unit: "PERCENT", value: DATA.lineHeight.display };
  bind(t, "fontSize", h.sizeVar);
  created.push(c.id);
}
for (const [from, to] of Object.entries(DATA.heading.rename)) {
  const k = hv(from);
  if (!k) continue;
  if (hv(to)) return { error: `Heading has both size=${from} and size=${to}; rename by hand is not allowed (docs/figma.md). Nothing renamed.` };
  k.name = `size=${to}`;
  renamed.push(`Heading/size=${from} → size=${to}`);
}
for (const size of DATA.heading.remove) {
  const k = hv(size);
  if (!k) continue;
  removed.push(`Heading/${k.name}`);
  k.remove();
}
for (const size of DATA.heading.sizes) {
  const k = hv(size);
  if (!k) return { error: `Heading/size=${size} missing after reconcile.` };
  heading.appendChild(k);
}
gridVariants(heading, 1);
heading.description = DATA.descriptions.Heading;
mutated.push(heading.id);

// ---------- 1b. Button: add variant=text for every size × state ----------
const button = sets.get("Button");
if (!button) return { error: "Button component set not found on Library." };
for (const size of DATA.button.sizes) {
  for (const state of DATA.button.states) {
    const name = `variant=text, size=${size}, state=${state}`;
    if (button.children.some((k) => k.name === name)) {
      skipped.push(`Button/${name}`);
      continue;
    }
    const from = button.children.find((k) => k.name === `variant=secondary, size=${size}, state=${state}`);
    if (!from) return { error: `Button/variant=secondary, size=${size}, state=${state} not found to clone from.` };
    const c = from.clone();
    button.appendChild(c);
    c.name = name;
    c.fills = []; // no fill
    c.strokes = []; // transparent border in code: same size, nothing to draw
    const colorState = state === "focus-visible" ? "default" : state;
    const label = c.findOne((n) => n.type === "TEXT" && n.name === "children");
    await figma.loadFontAsync(label.fontName);
    fillVar(label, DATA.button.text[colorState]);
    label.textDecoration = "UNDERLINE";
    created.push(c.id);
  }
}
gridVariants(button, DATA.button.states.length);
button.description = DATA.descriptions.Button;
mutated.push(button.id);
const buttonVariant = (variant, size, state) => button.children.find((k) => k.name === `variant=${variant}, size=${size}, state=${state}`);
const buttonKey = Object.keys(button.componentPropertyDefinitions).find((k) => k.startsWith("children"));

const shapeSet = sets.get("Shape");
const pebble = (px) => {
  const main = shapeSet && shapeSet.children.find((k) => k.name === "name=pebble");
  if (!main) return null;
  const i = main.createInstance();
  i.name = "pebble";
  i.resize(px, px);
  return i;
};

// ---------- 2a. SiteHeader ----------
const newRoots = [];
if (sets.has("SiteHeader")) skipped.push("SiteHeader");
else {
  const c = figma.createComponent();
  c.name = "SiteHeader";
  c.layoutMode = "HORIZONTAL";
  c.primaryAxisAlignItems = "SPACE_BETWEEN";
  c.counterAxisAlignItems = "CENTER";
  c.resize(DATA.siteHeader.exampleWidth, 44);
  c.primaryAxisSizingMode = "FIXED";
  c.counterAxisSizingMode = "AUTO";
  c.fills = [];
  paddingVar(c, "space/control/padding-x/md", "space/control/padding-y/md");
  bind(c, "minHeight", "size/control/min-height/md");
  bind(c, "itemSpacing", "space/container/padding");
  // The pill (surface, strong border, shadow) is a layer behind the content, shown by `scrolled`.
  const pill = figma.createRectangle();
  pill.name = "pill";
  c.appendChild(pill);
  pill.layoutPositioning = "ABSOLUTE";
  pill.x = 0;
  pill.y = 0;
  pill.resize(c.width, c.height);
  pill.constraints = { horizontal: "STRETCH", vertical: "STRETCH" };
  fillVar(pill, "color/background/surface");
  strokeVar(pill, "color/border/strong", "border-width/strong");
  radiusVar(pill, "radius/control");
  pill.effects = shadow();
  const nameText = await text("Jiyoung Son", "bodyStrong", "font/size/body/md", "color/interactive/default", "name");
  c.appendChild(nameText);
  const links = row("links", "space/container/padding");
  c.appendChild(links);
  for (const l of DATA.siteHeader.links) links.appendChild(await text(l, "bodyStrong", "font/size/body/md", "color/interactive/default", "link"));
  const scrolledKey = c.addComponentProperty("scrolled", "BOOLEAN", true);
  pill.componentPropertyReferences = { visible: scrolledKey };
  const nameKey = c.addComponentProperty("name", "TEXT", "Jiyoung Son");
  nameText.componentPropertyReferences = { characters: nameKey };
  c.description = DATA.descriptions.SiteHeader;
  place(c);
  created.push(c.id);
  newRoots.push(c);
}

// ---------- 2b. ReadingController: state only ----------
async function pillContent(c, summary) {
  c.layoutMode = "HORIZONTAL";
  c.counterAxisAlignItems = "CENTER";
  c.primaryAxisSizingMode = "AUTO";
  c.counterAxisSizingMode = "AUTO";
  paddingVar(c, "space/control/padding-x/md", "space/control/padding-y/md");
  bind(c, "itemSpacing", "space/stack/md");
  bind(c, "minHeight", "size/control/min-height/md");
  radiusVar(c, "radius/control");
  const p = pebble(16);
  if (p) c.appendChild(p);
  c.appendChild(await text(summary, "bodyStrong", "font/size/body/md", "color/text/primary", "summary"));
}
async function panelContent(c) {
  c.layoutMode = "VERTICAL";
  c.resize(480, 100);
  c.primaryAxisSizingMode = "AUTO";
  c.counterAxisSizingMode = "FIXED";
  bind(c, "width", "layout/panel/max-width");
  paddingVar(c, "space/container/padding");
  bind(c, "itemSpacing", "space/container/padding");
  radiusVar(c, "radius/container");
  const head = add(c, row("header", "space/stack/md"), "FILL");
  const titles = add(head, col("titles"), "FILL");
  titles.appendChild(await text(DATA.reading.title, "bodyStrong", "font/size/body/md", "color/text/primary", "title"));
  titles.appendChild(await text(DATA.reading.subtitle, "body", "font/size/body/sm", "color/text/secondary", "subtitle"));
  head.appendChild(await text("×", "body", "font/size/title/md", "color/text/primary", "close"));
  const grid = add(c, col("presets", "space/stack/md"), "FILL");
  for (let r = 0; r < 2; r++) {
    const line = add(grid, row("row", "space/stack/md"), "FILL");
    for (const p of DATA.reading.presets.slice(r * 2, r * 2 + 2)) {
      const selected = p.id === DATA.reading.selectedPreset;
      const b = add(line, col(`preset ${p.label}`, "space/stack/md"), "FILL");
      paddingVar(b, "space/stack/md");
      bind(b, "minHeight", "size/control/min-height/md");
      radiusVar(b, "radius/container");
      fillVar(b, selected ? "color/interactive/default" : "color/background/surface");
      strokeVar(b, selected ? "color/interactive/default" : "color/border/strong", "border-width/strong");
      b.appendChild(await text(p.label, "bodyStrong", "font/size/body/md", selected ? "color/text/on-interactive" : "color/text/primary", "label"));
      b.appendChild(await text(p.description, "body", "font/size/body/sm", selected ? "color/text/on-interactive" : "color/text/secondary", "description"));
    }
  }
  const map = add(c, col("map", "space/control/padding-y/md"), "FILL");
  const labelW = 72;
  const cellsRows = [];
  for (const [ri, depth] of DATA.reading.depths.entries()) {
    const line = add(map, row(`row ${depth}`, "space/control/padding-y/md"), "FILL");
    line.counterAxisAlignItems = "CENTER";
    const lab = await text(depth, "body", "font/size/body/sm", "color/text/secondary", "label");
    line.appendChild(lab);
    lab.textAutoResize = "HEIGHT";
    lab.resize(labelW, lab.height);
    const cells = add(line, row("cells"), "FILL");
    fillVar(cells, "color/background/subtle");
    radiusVar(cells, "radius/container");
    cellsRows.push(cells);
    for (const [ci] of DATA.reading.breadths.entries()) {
      const cell = add(cells, row("cell", null, { primaryAxisAlignItems: "CENTER", counterAxisAlignItems: "CENTER" }), "FILL");
      bind(cell, "minHeight", "size/control/min-height/md");
      if (ri === DATA.reading.selectedCell[1] && ci === DATA.reading.selectedCell[0]) {
        const p = pebble(28);
        if (p) cell.appendChild(p);
      } else {
        const dot = figma.createEllipse();
        dot.name = "dot";
        dot.resize(8, 8);
        fillVar(dot, "color/border/strong");
        cell.appendChild(dot);
        bind(dot, "width", "size/marker");
        bind(dot, "height", "size/marker");
      }
    }
  }
  const axis = add(map, row("axis", "space/control/padding-y/md"), "FILL");
  const spacer = figma.createFrame();
  spacer.name = "spacer";
  spacer.fills = [];
  spacer.resize(labelW, 1);
  axis.appendChild(spacer);
  const axisLabels = add(axis, row("labels"), "FILL");
  for (const b of DATA.reading.breadths) {
    const t = add(axisLabels, await text(b, "body", "font/size/body/sm", "color/text/secondary", "label"), "FILL");
    t.textAlignHorizontal = "CENTER";
  }
}
const changedRoots = [];
const rcExisting = sets.get("ReadingController");
if (rcExisting) {
  for (const k of [...rcExisting.children]) {
    if (!DATA.reading.removeVariants.includes(k.name)) continue;
    removed.push(`ReadingController/${k.name}`);
    k.remove();
  }
  for (const k of [...rcExisting.children]) {
    const m = new RegExp(`^context=${DATA.reading.renameContext}, (state=\\w+)$`).exec(k.name);
    if (!m) continue;
    renamed.push(`ReadingController/${k.name} → ${m[1]}`);
    k.name = m[1];
  }
  rcExisting.description = DATA.descriptions.ReadingController;
  gridVariants(rcExisting, 2);
  mutated.push(rcExisting.id);
  changedRoots.push(rcExisting);
} else {
  const comps = [];
  for (const state of ["collapsed", "expanded"]) {
    const c = figma.createComponent();
    c.name = `state=${state}`;
    fillVar(c, "color/background/surface");
    strokeVar(c, "color/border/strong", "border-width/strong");
    c.effects = shadow();
    if (state === "collapsed") await pillContent(c, DATA.reading.summary);
    else await panelContent(c);
    comps.push(c);
  }
  const set = figma.combineAsVariants(comps, page);
  set.name = "ReadingController";
  set.description = DATA.descriptions.ReadingController;
  gridVariants(set, 2);
  place(set);
  created.push(set.id);
  newRoots.push(set);
}

// ---------- 2c. Dialog ----------
if (sets.has("Dialog")) skipped.push("Dialog");
else {
  const c = figma.createComponent();
  c.name = "Dialog";
  c.layoutMode = "VERTICAL";
  c.resize(480, 100);
  c.primaryAxisSizingMode = "AUTO";
  c.counterAxisSizingMode = "FIXED";
  bind(c, "width", "layout/panel/max-width");
  paddingVar(c, "space/container/padding");
  bind(c, "itemSpacing", "space/stack/md");
  fillVar(c, "color/background/surface");
  strokeVar(c, "color/border/strong", "border-width/strong");
  radiusVar(c, "radius/container");
  const head = add(c, row("header", "space/stack/md"), "FILL");
  const titles = add(head, col("titles"), "FILL");
  const title = await text("Dialog title", "headingTitle", "font/size/title/md", "color/text/primary", "title");
  titles.appendChild(title);
  const desc = await text("One line that explains the dialog.", "body", "font/size/body/sm", "color/text/secondary", "description");
  titles.appendChild(desc);
  head.appendChild(await text("×", "body", "font/size/title/md", "color/text/primary", "close"));
  const content = add(c, col("content"), "FILL");
  paddingVar(content, "space/container/padding");
  fillVar(content, "color/background/subtle");
  radiusVar(content, "radius/container");
  content.appendChild(await text("Content", "body", "font/size/body/md", "color/text/secondary", "placeholder"));
  title.componentPropertyReferences = { characters: c.addComponentProperty("title", "TEXT", "Dialog title") };
  desc.componentPropertyReferences = { characters: c.addComponentProperty("description", "TEXT", "One line that explains the dialog.") };
  c.description = DATA.descriptions.Dialog;
  place(c);
  created.push(c.id);
  newRoots.push(c);
}

// ---------- 2d. AskChat ----------
if (sets.has("AskChat")) skipped.push("AskChat");
else {
  const c = figma.createComponent();
  c.name = "AskChat";
  c.layoutMode = "VERTICAL";
  c.resize(432, 100);
  c.primaryAxisSizingMode = "AUTO";
  c.counterAxisSizingMode = "FIXED";
  c.fills = [];
  bind(c, "itemSpacing", "space/container/padding");
  const chips = add(c, row("suggestions", "space/control/padding-y/md", { layoutWrap: "WRAP" }), "FILL");
  bind(chips, "counterAxisSpacing", "space/control/padding-y/md");
  for (const s of DATA.ask.suggestions) {
    const i = buttonVariant("secondary", "md", "default").createInstance();
    i.name = "suggestion";
    chips.appendChild(i);
    if (buttonKey) i.setProperties({ [buttonKey]: s });
  }
  const thread = add(c, col("thread", "space/stack/md"), "FILL");
  for (const [role, label, body] of DATA.ask.messages) {
    const m = add(thread, col(role, "space/stack/md"), "FILL");
    paddingVar(m, "space/stack/md");
    radiusVar(m, "radius/container");
    if (role === "question") fillVar(m, "color/background/subtle");
    m.appendChild(await text(label, "body", "font/size/body/sm", "color/text/secondary", "label"));
    const t = add(m, await text(body, "body", "font/size/body/md", "color/text/primary", "text"), "FILL");
    t.textAutoResize = "HEIGHT";
  }
  const composer = add(c, row("composer", "space/control/padding-y/md", { counterAxisAlignItems: "CENTER" }), "FILL");
  paddingVar(composer, "space/stack/md");
  bind(composer, "minHeight", "size/control/min-height/md");
  fillVar(composer, "color/background/page");
  strokeVar(composer, "color/border/strong", "border-width/strong");
  radiusVar(composer, "radius/container");
  add(composer, await text("Ask a question", "body", "font/size/body/md", "color/text/secondary", "placeholder"), "FILL");
  const send = buttonVariant("primary", "md", "default").createInstance();
  send.name = "send";
  composer.appendChild(send);
  if (buttonKey) send.setProperties({ [buttonKey]: "→" });
  c.description = DATA.descriptions.AskChat;
  place(c);
  created.push(c.id);
  newRoots.push(c);
}

// ---------- audit: visual values not bound to a variable (same rules as the export plugin) ----------
const unbound = [];
const auditRoots = [heading, button, ...changedRoots, ...newRoots];
for (const root of auditRoots) {
  for (const n of [root, ...root.findAll(() => true)]) {
    let insideInstance = false;
    for (let a = n.parent; a && a !== root; a = a.parent) if (a.type === "INSTANCE") insideInstance = true;
    if (insideInstance || n.type === "COMPONENT_SET" || n.type === "INSTANCE") continue;
    const bv = n.boundVariables || {};
    if ("fills" in n && Array.isArray(n.fills)) n.fills.forEach((p, i) => { if (p.type === "SOLID" && p.visible !== false && !(p.boundVariables && p.boundVariables.color)) unbound.push(`${root.name}/${n.name}: fill[${i}]`); });
    if ("strokes" in n && Array.isArray(n.strokes)) {
      n.strokes.forEach((p, i) => { if (p.type === "SOLID" && !(p.boundVariables && p.boundVariables.color)) unbound.push(`${root.name}/${n.name}: stroke[${i}]`); });
      if (n.strokes.length && !bv.strokeWeight && !bv.strokeTopWeight) unbound.push(`${root.name}/${n.name}: strokeWeight`);
    }
    if ("layoutMode" in n && n.layoutMode !== "NONE") for (const f of ["paddingLeft", "paddingRight", "paddingTop", "paddingBottom", "itemSpacing"]) if (n[f] > 0 && !bv[f]) unbound.push(`${root.name}/${n.name}: ${f}`);
    if ("topLeftRadius" in n && n.topLeftRadius > 0 && !bv.topLeftRadius) unbound.push(`${root.name}/${n.name}: radius`);
    if (n.type === "TEXT" && !bv.fontSize) unbound.push(`${root.name}/${n.name}: fontSize`);
  }
}

for (const r of auditRoots) await r.screenshot();

return {
  page: { id: page.id, name: page.name },
  createdNodeIds: created,
  mutatedNodeIds: mutated,
  skipped,
  renamed,
  removed,
  components: auditRoots.map((r) => ({ id: r.id, name: r.name, type: r.type, variants: r.type === "COMPONENT_SET" ? r.children.length : 0 })),
  properties: Object.fromEntries(auditRoots.map((r) => [r.name, Object.keys(r.componentPropertyDefinitions)])),
  missingVariables: [...new Set(missing)],
  unbound: unbound.slice(0, 60),
  unboundCount: unbound.length,
};
