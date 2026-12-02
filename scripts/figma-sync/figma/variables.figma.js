// Runs inside Figma via the MCP `use_figma` tool (top-level await/return, Plugin API).
// Generated data is injected by scripts/figma-sync/build-sync.mjs. Do not run with Node.
// Upserts two collections from the code tokens: Primitive (1 mode) and Semantic (light, + dark if the plan allows),
// then deletes variables in those collections that are no longer in code.

const DATA = /*__DATA__*/;

const report = { collections: {}, created: 0, updated: 0, deleted: [], aliasErrors: [], darkMode: "not attempted", inventory: null };

async function upsertCollection(name, modeNames) {
  const all = await figma.variables.getLocalVariableCollectionsAsync();
  let col = all.find((c) => c.name === name);
  if (!col) col = figma.variables.createVariableCollection(name);
  col.renameMode(col.modes[0].modeId, modeNames[0]);
  const modeIds = { [modeNames[0]]: col.modes[0].modeId };
  for (const extra of modeNames.slice(1)) {
    const existing = col.modes.find((m) => m.name === extra);
    if (existing) { modeIds[extra] = existing.modeId; continue; }
    try {
      modeIds[extra] = col.addMode(extra);
      report.darkMode = "created";
    } catch (e) {
      report.darkMode = "failed: " + String(e && e.message ? e.message : e);
    }
  }
  return { col, modeIds };
}

async function existingByName(col) {
  const map = new Map();
  for (const id of col.variableIds) {
    const v = await figma.variables.getVariableByIdAsync(id);
    if (v) map.set(v.name, v);
  }
  return map;
}

function toFigmaValue(token, byName) {
  if (token.alias) {
    const target = byName.get(token.alias);
    if (!target) { report.aliasErrors.push(token.name + " -> " + token.alias); return null; }
    return figma.variables.createVariableAlias(target);
  }
  return token.value;
}

async function applyCollection(def, lookup) {
  const { col, modeIds } = await upsertCollection(def.name, def.modes);
  const existing = await existingByName(col);
  for (const t of def.tokens) {
    let v = existing.get(t.name);
    if (v && v.resolvedType !== t.type) { v.remove(); v = null; }
    if (!v) { v = figma.variables.createVariable(t.name, col, t.type); report.created++; } else { report.updated++; }
    v.scopes = t.scopes ?? []; // no scopes = hidden from pickers (primitives)
    // CSS variable = token path with dashes (docs/naming.md), e.g. color/text/primary → var(--color-text-primary).
    v.setVariableCodeSyntax("WEB", `var(--${t.name.split("/").join("-")})`);
    if (t.description) v.description = t.description;
    for (const [mode, modeId] of Object.entries(modeIds)) {
      const src = t.values[mode] ?? t.values[def.modes[0]];
      const value = toFigmaValue(src, lookup);
      if (value !== null) v.setValueForMode(modeId, value);
    }
    lookup.set(t.name, v);
  }
  report.collections[def.name] = { id: col.id, variables: col.variableIds.length, modes: col.modes.map((m) => m.name) };
}

// Variables in these collections that no longer exist in code are deleted (after the
// semantic aliases have moved to the new primitives), so Figma never keeps stale tokens.
async function prune(def) {
  const col = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.name === def.name);
  const keep = new Set(def.tokens.map((t) => t.name));
  for (const [name, v] of await existingByName(col)) {
    if (!keep.has(name)) { v.remove(); report.deleted.push(def.name + "/" + name); }
  }
  report.collections[def.name].variables = col.variableIds.length;
}

const lookup = new Map(); // primitive names, used to resolve semantic aliases
await applyCollection(DATA.primitive, lookup);
await applyCollection(DATA.semantic, lookup);
if (report.aliasErrors.length === 0) {
  await prune(DATA.semantic);
  await prune(DATA.primitive);
} else {
  report.deleted = "skipped: alias errors";
}

// Light inventory of pages (names and top-level child names only) for the next step.
report.inventory = figma.root.children.map((p) => ({ id: p.id, name: p.name, children: p.children.length }));
return report;
