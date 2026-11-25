// Runs inside Figma via the MCP `use_figma` tool (top-level await/return, Plugin API).
// Generated data is injected by scripts/figma-sync/build-sync.mjs. Do not run with Node.
// Builds Button, Heading, Text and Card on the "Library" page only, binding visual
// properties to the Semantic variables, then audits for unbound values.

const DATA = /*__DATA__*/;

const missing = [];
const fallbacks = [];
const created = [];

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
async function resolveNumber(v) {
  let cur = v;
  for (let i = 0; i < 5 && cur; i++) {
    const val = Object.values(cur.valuesByMode)[0];
    if (val && typeof val === "object" && val.type === "VARIABLE_ALIAS") cur = await figma.variables.getVariableByIdAsync(val.id);
    else return val;
  }
  return null;
}

// ---------- binding helpers ----------
const solid = { type: "SOLID", color: { r: 0, g: 0, b: 0 } };
function fillVar(node, name) {
  const v = V(name);
  if (v) node.fills = [figma.variables.setBoundVariableForPaint(solid, "color", v)];
}
function strokeVar(node, name) {
  const v = V(name);
  if (v) node.strokes = [figma.variables.setBoundVariableForPaint(solid, "color", v)];
}
function bind(node, field, name) {
  const v = V(name);
  if (v) node.setBoundVariable(field, v);
}
function radiusVar(node, name) {
  for (const f of ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"]) bind(node, f, name);
}
function paddingVar(node, xName, yName) {
  bind(node, "paddingLeft", xName);
  bind(node, "paddingRight", xName);
  bind(node, "paddingTop", yName);
  bind(node, "paddingBottom", yName);
}

// ---------- fonts (from tokens: DATA.fonts, built by build-sync.mjs) ----------
const available = await figma.listAvailableFontsAsync();
async function fontName(f) {
  const styles = available.filter((a) => a.fontName.family === f.family).map((a) => a.fontName.style);
  const style = f.styles.find((st) => styles.includes(st));
  if (!style) throw new Error(`Font ${f.family} (${f.styles.join(" / ")}) is not available in Figma. Available styles: ${styles.join(", ") || "none"}`);
  const fn = { family: f.family, style };
  await figma.loadFontAsync(fn);
  return fn;
}
const FONT = { button: await fontName(DATA.fonts.button), text: await fontName(DATA.fonts.text), heading: {} };
for (const [size, f] of Object.entries(DATA.fonts.heading)) FONT.heading[size] = await fontName(f);
const letterSpacing = (f) => ({ unit: "PERCENT", value: f.letterSpacingPercent });

async function makeText(chars, font, sizeVar, colorVar, lineHeightPercent, spacing) {
  const t = figma.createText();
  t.name = "children";
  t.fontName = font;
  t.characters = chars;
  t.letterSpacing = letterSpacing(spacing);
  const sv = V(sizeVar);
  if (sv) {
    try {
      t.setBoundVariable("fontSize", sv);
    } catch (e) {
      t.fontSize = await resolveNumber(sv);
      fallbacks.push("fontSize not bindable, set directly from " + sizeVar);
    }
  }
  t.lineHeight = { unit: "PERCENT", value: lineHeightPercent };
  fillVar(t, colorVar);
  return t;
}

// ---------- page ----------
const page = figma.root.children.find((p) => p.name === "Library");
if (!page) return { error: "Page 'Library' not found. Nothing was changed." };
await figma.setCurrentPageAsync(page);
const existing = page.findAllWithCriteria({ types: ["COMPONENT_SET", "COMPONENT"] }).filter((n) => DATA.names.includes(n.name));
if (existing.length && !DATA.replace) {
  return { error: "Components already exist on Library; run again with replace=true to rebuild.", existing: existing.map((n) => ({ id: n.id, name: n.name })) };
}
if (DATA.replace) for (const n of existing) n.remove();
let x0 = 0;
for (const n of page.children) x0 = Math.max(x0, n.x + n.width);
x0 = page.children.length ? x0 + 200 : 0;
let y = 0;
const GAP = 120;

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
function linkText(set, defaultText) {
  const key = set.addComponentProperty("children", "TEXT", defaultText);
  for (const variant of set.children) {
    const t = variant.findOne((n) => n.type === "TEXT" && n.name === "children");
    if (t) t.componentPropertyReferences = { characters: key };
  }
  return key;
}

// ---------- Button ----------
const B = DATA.button;
const buttonComps = [];
for (const variant of B.variants) {
  for (const size of B.sizes) {
    for (const state of B.states) {
      const colorState = state === "focus-visible" ? "default" : state;
      const c = figma.createComponent();
      c.name = `variant=${variant}, size=${size}, state=${state}`;
      c.layoutMode = "HORIZONTAL";
      c.primaryAxisAlignItems = "CENTER";
      c.counterAxisAlignItems = "CENTER";
      c.primaryAxisSizingMode = "AUTO";
      c.counterAxisSizingMode = "AUTO";
      c.clipsContent = false;
      paddingVar(c, `space/control/padding-x/${size}`, `space/control/padding-y/${size}`);
      bind(c, "minHeight", `size/control/min-height/${size}`);
      radiusVar(c, "radius/control");
      const colors = B.colors[variant][colorState];
      fillVar(c, colors.background);
      strokeVar(c, colors.border);
      c.strokeAlign = "INSIDE";
      bind(c, "strokeWeight", "border-width/default");
      const label = await makeText("Button", FONT.button, `font/size/body/${size}`, colors.text, B.lineHeightPercent, DATA.fonts.button);
      c.appendChild(label);
      if (state === "focus-visible") {
        const w = await resolveNumber(V("focus/ring/width"));
        const off = await resolveNumber(V("focus/ring/offset"));
        const d = (w || 0) + (off || 0);
        const ring = figma.createRectangle();
        ring.name = "focus-ring";
        c.appendChild(ring);
        ring.layoutPositioning = "ABSOLUTE";
        ring.resize(c.width + 2 * d, c.height + 2 * d);
        ring.x = -d;
        ring.y = -d;
        ring.constraints = { horizontal: "STRETCH", vertical: "STRETCH" };
        ring.fills = [];
        strokeVar(ring, "color/focus/ring");
        ring.strokeAlign = "INSIDE";
        bind(ring, "strokeWeight", "focus/ring/width");
        radiusVar(ring, "radius/control");
        fallbacks.push("focus-ring position/size computed from focus/ring/width + offset (outline offset has no Figma equivalent)");
      }
      buttonComps.push(c);
    }
  }
}
const buttonSet = figma.combineAsVariants(buttonComps, page);
buttonSet.name = "Button";
buttonSet.description = DATA.descriptions.Button;
linkText(buttonSet, "Button");
gridVariants(buttonSet, B.states.length);
buttonSet.x = x0;
buttonSet.y = y;
y += buttonSet.height + GAP;
created.push(buttonSet.id);

// ---------- Heading ----------
const H = DATA.heading;
const headingComps = [];
for (const size of H.sizes) {
  const c = figma.createComponent();
  c.name = `size=${size}`;
  c.fills = [];
  c.layoutMode = "HORIZONTAL";
  c.primaryAxisSizingMode = "AUTO";
  c.counterAxisSizingMode = "AUTO";
  const [group, step] = size.split("-");
  c.appendChild(await makeText("Heading", FONT.heading[size], `font/size/${group}/${step}`, "color/text/primary", H.lineHeightPercent[group], DATA.fonts.heading[size]));
  headingComps.push(c);
}
const headingSet = figma.combineAsVariants(headingComps, page);
headingSet.name = "Heading";
headingSet.description = DATA.descriptions.Heading;
const headingKey = linkText(headingSet, "Heading");
gridVariants(headingSet, 1);
headingSet.x = x0;
headingSet.y = y;
y += headingSet.height + GAP;
created.push(headingSet.id);

// ---------- Text ----------
const T = DATA.text;
const textComps = [];
for (const size of T.sizes) {
  for (const tone of T.tones) {
    const c = figma.createComponent();
    c.name = `size=${size}, tone=${tone}`;
    c.fills = [];
    c.layoutMode = "HORIZONTAL";
    c.primaryAxisSizingMode = "AUTO";
    c.counterAxisSizingMode = "AUTO";
    c.appendChild(await makeText("The quick brown fox jumps over the lazy dog.", FONT.text, `font/size/body/${size}`, `color/text/${tone}`, T.lineHeightPercent, DATA.fonts.text));
    textComps.push(c);
  }
}
const textSet = figma.combineAsVariants(textComps, page);
textSet.name = "Text";
textSet.description = DATA.descriptions.Text;
const textKey = linkText(textSet, "Text");
gridVariants(textSet, T.tones.length);
textSet.x = x0;
textSet.y = y;
y += textSet.height + GAP;
created.push(textSet.id);

// ---------- Card ----------
const card = figma.createComponent();
card.name = "Card";
card.layoutMode = "VERTICAL";
card.resize(DATA.card.exampleWidth, 100);
card.counterAxisSizingMode = "FIXED";
card.primaryAxisSizingMode = "AUTO";
card.clipsContent = true;
fillVar(card, "color/background/surface");
strokeVar(card, "color/border/subtle");
card.strokeAlign = "INSIDE";
bind(card, "strokeWeight", "border-width/default");
radiusVar(card, "radius/container");
const media = figma.createFrame();
media.name = "media";
card.appendChild(media);
media.resize(DATA.card.exampleWidth, Math.round((DATA.card.exampleWidth * 9) / 16));
media.layoutSizingHorizontal = "FILL";
fillVar(media, "color/background/subtle");
const body = figma.createAutoLayout("VERTICAL", { name: "body" });
card.appendChild(body);
body.layoutSizingHorizontal = "FILL";
body.fills = [];
paddingVar(body, "space/container/padding", "space/container/padding");
bind(body, "itemSpacing", "space/stack/md");
const titleVariant = headingSet.children.find((k) => k.name === "size=title-md");
const title = titleVariant.createInstance();
title.name = "title (example)";
body.appendChild(title);
title.setProperties({ [headingKey]: "Card title" });
const descVariant = textSet.children.find((k) => k.name === "size=md, tone=secondary");
const desc = descVariant.createInstance();
desc.name = "description (example)";
body.appendChild(desc);
desc.setProperties({ [textKey]: "Card content goes here." });
const mediaKey = card.addComponentProperty("media", "BOOLEAN", false);
media.componentPropertyReferences = { visible: mediaKey };
card.description = DATA.descriptions.Card;
card.x = x0;
card.y = y;
created.push(card.id);

// ---------- audit: anything visual that is not bound to a variable ----------
const unbound = [];
const roots = [buttonSet, headingSet, textSet, card];
for (const root of roots) {
  const nodes = [root, ...root.findAll(() => true)];
  for (const n of nodes) {
    let insideInstance = false;
    for (let a = n; a && a !== root; a = a.parent) if (a.type === "INSTANCE") insideInstance = true;
    if (insideInstance) continue;
    if (n.type === "COMPONENT_SET") continue;
    const bv = n.boundVariables || {};
    if ("fills" in n && Array.isArray(n.fills)) {
      n.fills.forEach((p, i) => { if (p.type === "SOLID" && p.visible !== false && !(p.boundVariables && p.boundVariables.color)) unbound.push(`${root.name}/${n.name}: fill[${i}]`); });
    }
    if ("strokes" in n && Array.isArray(n.strokes)) {
      n.strokes.forEach((p, i) => { if (p.type === "SOLID" && !(p.boundVariables && p.boundVariables.color)) unbound.push(`${root.name}/${n.name}: stroke[${i}]`); });
      // Figma stores a strokeWeight binding per side (strokeTopWeight, …).
      if (n.strokes.length && !bv.strokeWeight && !bv.strokeTopWeight) unbound.push(`${root.name}/${n.name}: strokeWeight`);
    }
    if ("layoutMode" in n && n.layoutMode !== "NONE") {
      for (const f of ["paddingLeft", "paddingRight", "paddingTop", "paddingBottom", "itemSpacing"]) if (n[f] > 0 && !bv[f]) unbound.push(`${root.name}/${n.name}: ${f}`);
    }
    if ("topLeftRadius" in n && n.topLeftRadius > 0 && !bv.topLeftRadius) unbound.push(`${root.name}/${n.name}: radius`);
    if (n.type === "TEXT" && !(bv.fontSize)) unbound.push(`${root.name}/${n.name}: fontSize`);
  }
}

const shots = [];
for (const r of roots) shots.push(await r.screenshot());

return {
  page: { id: page.id, name: page.name },
  createdNodeIds: created,
  components: roots.map((r) => ({ id: r.id, name: r.name, type: r.type, variants: r.type === "COMPONENT_SET" ? r.children.length : 0 })),
  properties: {
    Button: Object.keys(buttonSet.componentPropertyDefinitions),
    Heading: Object.keys(headingSet.componentPropertyDefinitions),
    Text: Object.keys(textSet.componentPropertyDefinitions),
    Card: Object.keys(card.componentPropertyDefinitions),
  },
  fonts: FONT,
  missingVariables: [...new Set(missing)],
  fallbacks: [...new Set(fallbacks)],
  unbound: unbound.slice(0, 60),
  unboundCount: unbound.length,
};
