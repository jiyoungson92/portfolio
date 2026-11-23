# figma-plugin/ — Portfolio DS Export

Local development plugin for the Figma desktop app. It reads the open file's **variables** (collections, modes, values, aliases) and **components** (properties, variants, descriptions, which layers are bound to variables and which use raw values) and shows them as JSON. It never changes the file.

Save the output as `manifests/figma-manifest.json` (input for the Step 7 contract). How to load and run it: `docs/architecture.md` → "Figma export plugin". Output format: `schemaVersion: 1` (see `code.js`).

Plain JavaScript, no build step: `manifest.json`, `code.js` (runs in Figma), `ui.html` (panel with Copy / Download).
