// Contract check: code (source of truth) ↔ Figma.
// Code side: Storybook components manifest + tokens/*.json. Figma side: manifests/figma-manifest.json
// (exported with figma-plugin/). Known, accepted differences: checks/known-differences.json.
// The verdict is purely mechanical; every failing row carries a suggestion for fixing Figma.

import { figmaName, isFigmaVariable, rawValue, refPath } from "../lib/tokens.mjs";

export const STATUS = { MATCH: "match", MISMATCH: "mismatch", MISSING: "missing", EXTRA: "extra", KNOWN: "known" };
const FAILING = new Set([STATUS.MISMATCH, STATUS.MISSING, STATUS.EXTRA]);

const COLLECTIONS = { primitive: { name: "Primitive", mode: "value" }, semantic: { name: "Semantic", mode: "light" } };
const CODE_MODES = { Primitive: ["value"], Semantic: ["light", "dark"] };
const RESYNC = "or regenerate with `node scripts/figma-sync/build-sync.mjs` and apply it via use_figma, then re-export the manifest with the plugin";

// ---------- known differences ----------
function knownMatcher(known) {
  const list = (known?.differences ?? []).filter((d) => d.match);
  return (type, fields) =>
    list.find((d) => d.match.type === type && Object.entries(fields).every(([k, v]) => d.match[k] === "*" || d.match[k] === v));
}

// ---------- code components (Storybook manifest) ----------
function codeProp(prop) {
  const ts = prop.tsType ?? {};
  if (ts.name === "union" && Array.isArray(ts.elements) && ts.elements.every((e) => e.name === "literal")) {
    return { kind: "union", values: ts.elements.map((e) => String(e.value).replace(/^"(.*)"$/, "$1")) };
  }
  if (ts.name === "boolean") return { kind: "boolean" };
  if (ts.name === "string") return { kind: "string" };
  return { kind: "other", raw: ts.raw ?? ts.name };
}
export function codeComponentsFromManifest(sbManifest) {
  return Object.values(sbManifest.components ?? {}).map((c) => {
    const props = (c.reactDocgen && (c.reactDocgen.props ?? c.reactDocgen.data?.props)) || {};
    return { name: c.name, props: Object.fromEntries(Object.entries(props).map(([k, p]) => [k, codeProp(p)])) };
  });
}

const FIGMA_KIND = { VARIANT: "union", BOOLEAN: "boolean", TEXT: "string" };

// ---------- value helpers ----------
const hex2 = (c) => Math.round(c * 255).toString(16).padStart(2, "0");
// Alpha is appended only when the color is see-through, so opaque colors stay "#rrggbb" on both sides.
const toHex = ({ r, g, b, a }) => "#" + [r, g, b].map(hex2).join("") + (a !== undefined && a < 1 ? hex2(a) : "");
function codeRaw(token) {
  const v = rawValue(token);
  return typeof v === "object" ? toHex(v) : v;
}
function figmaRaw(val) {
  if (!val) return undefined;
  if ("color" in val) return val.color.toLowerCase() + (val.alpha !== undefined && val.alpha < 1 ? hex2(val.alpha) : "");
  if ("value" in val) return val.value;
  return undefined;
}
const sameValue = (a, b) =>
  typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < 0.001 : String(a).toLowerCase() === String(b).toLowerCase();
const show = (v) => (typeof v === "string" ? JSON.stringify(v) : String(v));

/**
 * @param {object} input
 * @param {Array<{name:string, props:object}>} input.codeComponents  from codeComponentsFromManifest()
 * @param {{primitive:Array, semantic:Array, component:Array, resolve:Function}} input.tokens  from loadTokens({mode:"light"})
 * @param {object} input.figma  manifests/figma-manifest.json
 * @param {object} input.known  checks/known-differences.json
 */
export function checkContract({ codeComponents, tokens, figma, known }) {
  const rows = [];
  const isKnown = knownMatcher(known);
  const add = (area, subject, status, detail = {}) => rows.push({ area, subject, status, ...detail });

  // ----- components and properties -----
  const figmaComps = new Map((figma.components ?? []).map((c) => [c.name, c]));
  const codeNames = new Set(codeComponents.map((c) => c.name));
  for (const comp of codeComponents) {
    const fc = figmaComps.get(comp.name);
    if (!fc) {
      const k = isKnown("component-code-only", { component: comp.name });
      if (k) {
        add("component", comp.name, STATUS.KNOWN, { known: k.id });
        continue;
      }
      add("component", comp.name, STATUS.MISSING, { code: "component", figma: "—", suggestion: `Create component "${comp.name}" on the Library page (${RESYNC}).` });
      continue;
    }
    add("component", comp.name, STATUS.MATCH, { code: "component", figma: fc.type });
    const fProps = new Map((fc.properties ?? []).map((p) => [p.name, p]));
    for (const [prop, cp] of Object.entries(comp.props)) {
      const subject = `${comp.name}.${prop}`;
      const fp = fProps.get(prop);
      if (!fp) {
        const k = isKnown("prop-code-only", { component: comp.name, prop });
        if (k) add("property", subject, STATUS.KNOWN, { known: k.id });
        else add("property", subject, STATUS.MISSING, { code: cp.kind === "union" ? cp.values.join(" | ") : cp.kind, figma: "—", suggestion: `Add property "${prop}" to Figma component "${comp.name}"${cp.kind === "union" ? ` as a VARIANT with values ${cp.values.join(", ")}` : ""}.` });
        continue;
      }
      if (FIGMA_KIND[fp.type] !== cp.kind) {
        const k = isKnown("prop-type", { component: comp.name, prop });
        if (!k && cp.kind === "other") {
          add("property", subject, STATUS.MISMATCH, { code: `unreadable type (${cp.raw})`, figma: fp.type, suggestion: `Fix the code, not Figma: the components manifest can't read "${prop}" on ${comp.name} as a union (type ${cp.raw}). Declare it as an explicit literal union so its values can be compared.` });
          continue;
        }
        if (k) add("property", subject, STATUS.KNOWN, { known: k.id });
        else add("property", subject, STATUS.MISMATCH, { code: cp.kind, figma: fp.type, suggestion: `Change Figma property "${prop}" on "${comp.name}" to ${cp.kind === "union" ? "VARIANT" : cp.kind.toUpperCase()} to match the code.` });
        continue;
      }
      if (cp.kind === "union") {
        const want = [...cp.values].sort();
        const have = [...(fp.variantOptions ?? [])].sort();
        const addV = want.filter((v) => !have.includes(v));
        const removeV = have.filter((v) => !want.includes(v));
        // Values that exist only in code (a new variant ahead of a Figma sync) are known when each one is listed as
        // variant-code-only. A value removed in code, or one not listed, still fails.
        const knownAdds = addV.map((value) => isKnown("variant-code-only", { component: comp.name, prop, value }));
        if (!addV.length && !removeV.length) add("property", subject, STATUS.MATCH, { code: want.join(" | "), figma: have.join(" | ") });
        else if (!removeV.length && knownAdds.every(Boolean)) add("property", subject, STATUS.KNOWN, { known: knownAdds.map((k) => k.id).join(", ") });
        else add("property", subject, STATUS.MISMATCH, { code: want.join(" | "), figma: have.join(" | "), suggestion: `Set the "${prop}" variant values on Figma "${comp.name}" to ${want.join(", ")}${addV.length ? ` (add ${addV.join(", ")})` : ""}${removeV.length ? ` (remove ${removeV.join(", ")})` : ""}.` });
      } else {
        add("property", subject, STATUS.MATCH, { code: cp.kind, figma: fp.type });
      }
    }
    for (const fp of fc.properties ?? []) {
      const prop = fp.name;
      if (prop in comp.props) continue;
      const k = isKnown("prop-figma-only", { component: comp.name, prop });
      if (k) add("property", `${comp.name}.${prop}`, STATUS.KNOWN, { known: k.id });
      else add("property", `${comp.name}.${prop}`, STATUS.EXTRA, { code: "—", figma: fp.type, suggestion: `Remove property "${prop}" from Figma "${comp.name}", or add it to the code first.` });
    }
    // Raw (unbound) visual values inside the Figma component
    const layers = fc.variants ? fc.variants.flatMap((v) => v.layers.map((l) => ({ ...l, variant: v.name }))) : fc.layers ?? [];
    const unbound = layers.filter((l) => l.unbound && l.unbound.length);
    if (unbound.length) {
      for (const l of unbound) add("binding", `${comp.name}/${l.variant ? l.variant + "/" : ""}${l.name}`, STATUS.MISMATCH, { code: "token variables", figma: `raw ${l.unbound.join(", ")}`, suggestion: `Bind ${l.unbound.join(", ")} on layer "${l.name}" to the matching Semantic variable.` });
    } else {
      add("binding", comp.name, STATUS.MATCH, { code: "token variables", figma: "all bound" });
    }
  }
  for (const fc of figma.components ?? []) {
    if (!codeNames.has(fc.name)) add("component", fc.name, STATUS.EXTRA, { code: "—", figma: fc.type, suggestion: `Remove or rename Figma component "${fc.name}"; there is no component with that name in code.` });
  }

  // ----- variable collections and modes -----
  const fCols = new Map((figma.variables?.collections ?? []).map((c) => [c.name, c]));
  for (const [colName, modes] of Object.entries(CODE_MODES)) {
    const col = fCols.get(colName);
    if (!col) {
      add("collection", colName, STATUS.MISSING, { code: modes.join(", "), figma: "—", suggestion: `Create variable collection "${colName}" (${RESYNC}).` });
      continue;
    }
    for (const mode of modes) {
      if (col.modes.includes(mode)) add("mode", `${colName}/${mode}`, STATUS.MATCH);
      else {
        const k = isKnown("mode", { collection: colName, mode });
        if (k) add("mode", `${colName}/${mode}`, STATUS.KNOWN, { known: k.id });
        else add("mode", `${colName}/${mode}`, STATUS.MISSING, { suggestion: `Add mode "${mode}" to Figma collection "${colName}".` });
      }
    }
    for (const mode of col.modes) if (!modes.includes(mode)) add("mode", `${colName}/${mode}`, STATUS.EXTRA, { suggestion: `Remove mode "${mode}" from Figma collection "${colName}".` });
  }

  // ----- variables -----
  const fVars = new Map();
  for (const col of figma.variables?.collections ?? []) for (const v of col.variables) fVars.set(`${col.name}::${v.name}`, { ...v, collection: col.name });
  const figmaResolve = (name, mode, seen = 0) => {
    for (const col of ["Semantic", "Primitive"]) {
      const v = fVars.get(`${col}::${name}`);
      if (!v) continue;
      const val = v.valuesByMode[mode] ?? Object.values(v.valuesByMode)[0];
      if (val && val.alias && seen < 10) return figmaResolve(val.alias, "value", seen + 1);
      return figmaRaw(val);
    }
    return undefined;
  };
  const expected = new Set();
  for (const [tier, { name: colName, mode }] of Object.entries(COLLECTIONS)) {
    for (const t of tokens[tier]) {
      if (!isFigmaVariable(t)) {
        // e.g. shadows: Figma has effect styles, not variables (docs/figma.md).
        const k = isKnown("token-type", { tokenType: t.type });
        add("variable", `${colName}/${figmaName(t.name)}`, k ? STATUS.KNOWN : STATUS.MISSING, k ? { known: k.id } : { code: t.type, figma: "—", suggestion: `Figma variables can't hold ${t.type}; add a known difference.` });
        continue;
      }
      const fname = figmaName(t.name);
      const key = `${colName}::${fname}`;
      expected.add(key);
      const fv = fVars.get(key);
      const subject = `${colName}/${fname}`;
      const ref = refPath(t.value);
      const codeShown = ref ? `{${ref}}` : show(codeRaw(t));
      if (!fv) {
        const k = isKnown("variable-code-only", { collection: colName, variable: fname });
        if (k) {
          add("variable", subject, STATUS.KNOWN, { known: k.id });
          continue;
        }
        add("variable", subject, STATUS.MISSING, { code: codeShown, figma: "—", suggestion: `Create ${colName} variable "${fname}" = ${ref ? `alias ${figmaName(ref)}` : codeShown} (${RESYNC}).` });
        continue;
      }
      const wantType = { color: "COLOR", dimension: "FLOAT", number: "FLOAT", fontWeight: "FLOAT", duration: "FLOAT", fontFamily: "STRING", cubicBezier: "STRING" }[t.type];
      if (fv.type !== wantType) {
        add("variable", subject, STATUS.MISMATCH, { code: wantType, figma: fv.type, suggestion: `Recreate "${fname}" in ${colName} as ${wantType}.` });
        continue;
      }
      const fval = fv.valuesByMode[mode];
      if (ref) {
        const wantAlias = figmaName(ref);
        const resolvedCode = codeRaw(tokens.resolve(t.name));
        const resolvedFigma = figmaResolve(fname, mode);
        const kv = isKnown("variable-value", { collection: colName, variable: fname });
        if (kv && (!fval || fval.alias !== wantAlias || !sameValue(resolvedCode, resolvedFigma))) {
          add("variable", subject, STATUS.KNOWN, { known: kv.id });
        } else if (!fval || fval.alias !== wantAlias) {
          add("variable", subject, STATUS.MISMATCH, { code: `{${ref}}`, figma: fval?.alias ? `alias ${fval.alias}` : show(figmaRaw(fval)), suggestion: `Set ${colName} "${fname}" (${mode}) to alias ${wantAlias}.` });
        } else if (!sameValue(resolvedCode, resolvedFigma)) {
          add("variable", subject, STATUS.MISMATCH, { code: `${show(resolvedCode)} via {${ref}}`, figma: `${show(resolvedFigma)} via ${wantAlias}`, suggestion: `Fix the primitive behind ${wantAlias} in Figma to ${show(resolvedCode)}.` });
        } else {
          add("variable", subject, STATUS.MATCH, { code: `{${ref}} = ${show(resolvedCode)}`, figma: `${wantAlias} = ${show(resolvedFigma)}` });
        }
      } else {
        const want = codeRaw(t);
        const have = figmaRaw(fval);
        const kv = isKnown("variable-value", { collection: colName, variable: fname });
        if (kv && (fval?.alias || !sameValue(want, have))) {
          add("variable", subject, STATUS.KNOWN, { known: kv.id });
        } else if (fval?.alias || !sameValue(want, have)) {
          add("variable", subject, STATUS.MISMATCH, { code: show(want), figma: fval?.alias ? `alias ${fval.alias}` : show(have), suggestion: `Set ${colName} "${fname}" (${mode}) to ${show(want)}.` });
        } else {
          add("variable", subject, STATUS.MATCH, { code: show(want), figma: show(have) });
        }
      }
    }
  }
  for (const key of fVars.keys()) {
    const [colName, name] = key.split("::");
    if (!expected.has(key)) add("variable", `${colName}/${name}`, STATUS.EXTRA, { code: "—", figma: "present", suggestion: `Delete ${colName} variable "${name}" in Figma, or add the token to tokens/ first.` });
  }
  const tier = isKnown("token-tier", { tier: "component" });
  if (tokens.component.length) {
    if (tier) add("variable", `component tokens (${tokens.component.length})`, STATUS.KNOWN, { known: tier.id });
    else add("variable", `component tokens (${tokens.component.length})`, STATUS.MISSING, { suggestion: "Component tokens have no Figma counterpart." });
  }

  const counts = Object.fromEntries(Object.values(STATUS).map((s) => [s, rows.filter((r) => r.status === s).length]));
  return { name: "contract", ok: !rows.some((r) => FAILING.has(r.status)), rows, counts, failing: rows.filter((r) => FAILING.has(r.status)) };
}
