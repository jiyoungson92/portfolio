// Portfolio DS Export — local development plugin (see figma-plugin/README.md).
// Reads the current file's variables and components and shows them as JSON
// (schemaVersion 1) for manifests/figma-manifest.json. Read-only: it never changes the file.

figma.showUI(__html__, { width: 560, height: 600, themeColors: true });

const toHex = ({ r, g, b }) =>
  "#" + [r, g, b].map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("");

async function variableName(id, cache) {
  if (cache.has(id)) return cache.get(id);
  const v = await figma.variables.getVariableByIdAsync(id);
  const name = v ? v.name : null;
  cache.set(id, name);
  return name;
}

async function serializeValue(value, cache) {
  if (value && typeof value === "object" && value.type === "VARIABLE_ALIAS") {
    return { alias: await variableName(value.id, cache) };
  }
  if (value && typeof value === "object" && "r" in value) {
    return { color: toHex(value), alpha: "a" in value ? value.a : 1 };
  }
  return { value };
}

async function exportVariables() {
  const cache = new Map();
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const out = [];
  for (const col of collections) {
    const modes = col.modes.map((m) => m.name);
    const variables = [];
    for (const id of col.variableIds) {
      const v = await figma.variables.getVariableByIdAsync(id);
      if (!v) continue;
      cache.set(v.id, v.name);
      const valuesByMode = {};
      for (const m of col.modes) valuesByMode[m.name] = await serializeValue(v.valuesByMode[m.modeId], cache);
      variables.push({
        name: v.name,
        type: v.resolvedType,
        description: v.description || "",
        scopes: v.scopes,
        codeSyntax: v.codeSyntax,
        valuesByMode,
      });
    }
    out.push({ name: col.name, modes, variables });
  }
  return out;
}

// Which visual properties of a node are bound to variables, and which are raw values.
async function bindingReport(node, cache) {
  const bound = {};
  const unbound = [];
  const bv = node.boundVariables || {};
  for (const [field, binding] of Object.entries(bv)) {
    const list = Array.isArray(binding) ? binding : [binding];
    const names = [];
    for (const b of list) if (b && b.id) names.push(await variableName(b.id, cache));
    if (names.length && field !== "fills" && field !== "strokes") bound[field] = names.length === 1 ? names[0] : names;
  }
  for (const key of ["fills", "strokes"]) {
    if (!(key in node) || !Array.isArray(node[key])) continue;
    for (let i = 0; i < node[key].length; i++) {
      const p = node[key][i];
      if (p.type !== "SOLID") continue;
      if (p.boundVariables && p.boundVariables.color) bound[`${key}[${i}]`] = await variableName(p.boundVariables.color.id, cache);
      else unbound.push(`${key}[${i}]`);
    }
  }
  if ("layoutMode" in node && node.layoutMode !== "NONE") {
    for (const f of ["paddingLeft", "paddingRight", "paddingTop", "paddingBottom", "itemSpacing"]) {
      if (node[f] > 0 && !bv[f]) unbound.push(f);
    }
  }
  if ("topLeftRadius" in node && node.topLeftRadius > 0 && !bv.topLeftRadius) unbound.push("cornerRadius");
  // A strokeWeight binding is stored per side (strokeTopWeight, …).
  if ("strokes" in node && Array.isArray(node.strokes) && node.strokes.length && !bv.strokeWeight && !bv.strokeTopWeight) unbound.push("strokeWeight");
  return { bound, unbound };
}

async function describeTree(root, cache) {
  const layers = [];
  const visit = async (node, depth) => {
    const report = await bindingReport(node, cache);
    layers.push({ name: node.name, type: node.type, depth, ...report });
    if (node.type === "INSTANCE" || !("children" in node)) return; // don't descend into instances
    for (const child of node.children) await visit(child, depth + 1);
  };
  await visit(root, 0);
  return layers;
}

function propertyDefinitions(owner) {
  const defs = owner.componentPropertyDefinitions || {};
  return Object.entries(defs).map(([key, d]) => ({
    name: key.split("#")[0],
    type: d.type,
    defaultValue: d.defaultValue,
    ...(d.variantOptions ? { variantOptions: d.variantOptions } : {}),
  }));
}

async function exportComponents() {
  await figma.loadAllPagesAsync();
  const cache = new Map();
  const out = [];
  for (const page of figma.root.children) {
    const nodes = page.findAllWithCriteria({ types: ["COMPONENT_SET", "COMPONENT"] });
    for (const node of nodes) {
      if (node.type === "COMPONENT" && node.parent && node.parent.type === "COMPONENT_SET") continue; // variants are listed under their set
      const entry = {
        name: node.name,
        type: node.type,
        page: page.name,
        description: node.description || "",
        properties: propertyDefinitions(node),
      };
      if (node.type === "COMPONENT_SET") {
        entry.variants = [];
        for (const v of node.children) entry.variants.push({ name: v.name, layers: await describeTree(v, cache) });
      } else {
        entry.layers = await describeTree(node, cache);
      }
      out.push(entry);
    }
  }
  return out;
}

async function run() {
  figma.ui.postMessage({ type: "status", text: "Reading variables and components…" });
  try {
    const manifest = {
      schemaVersion: 1,
      source: "figma",
      fileName: figma.root.name,
      exportedAt: new Date().toISOString(),
      variables: { collections: await exportVariables() },
      components: await exportComponents(),
    };
    figma.ui.postMessage({ type: "result", json: JSON.stringify(manifest, null, 2) });
  } catch (e) {
    figma.ui.postMessage({ type: "error", text: String(e && e.message ? e.message : e) });
  }
}

figma.ui.onmessage = (msg) => {
  if (msg.type === "refresh") run();
  if (msg.type === "close") figma.closePlugin();
};

run();
