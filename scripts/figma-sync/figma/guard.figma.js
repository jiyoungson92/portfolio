// Runs inside Figma via the MCP `use_figma` tool (top-level await/return, Plugin API). Read-only.
// Generated data is injected by scripts/figma-sync/build-sync.mjs. Do not run with Node.
// Before extend.js deletes variants, finds every instance in the file (Playground included) whose main
// component is one of them. variables-extend.js stops with no changes when `uses` is not empty, so the
// owner decides first (docs/figma.md → Sync). Reads pages with loadAsync; never switches the current page.

const DATA = /*__DATA__*/;

const library = figma.root.children.find((p) => p.name === "Library");
if (!library) return { error: "Page 'Library' not found. Nothing was changed.", uses: [] };
await library.loadAsync();
const targets = new Map();
for (const r of DATA.removals) {
  const set = library.children.find((n) => n.type === "COMPONENT_SET" && n.name === r.set);
  if (!set) continue;
  for (const k of set.children) if (r.names.includes(k.name)) targets.set(k.id, `${r.set}/${k.name}`);
}
const uses = [];
let scanned = 0;
if (targets.size) {
  for (const page of figma.root.children) {
    await page.loadAsync();
    for (const inst of page.findAllWithCriteria({ types: ["INSTANCE"] })) {
      scanned++;
      const main = await inst.getMainComponentAsync();
      if (main && targets.has(main.id)) uses.push({ page: page.name, id: inst.id, name: inst.name, parent: inst.parent ? inst.parent.name : null, variant: targets.get(main.id) });
    }
  }
}
return { toRemove: [...targets.values()], instancesScanned: scanned, uses };
