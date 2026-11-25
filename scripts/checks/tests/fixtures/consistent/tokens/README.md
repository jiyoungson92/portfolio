# tokens/

Design tokens in DTCG JSON — the only place design values are defined.

```
primitive/   raw values (temporary for now)
semantic/    roles that reference primitives (color has light and dark files)
component/   per-component tokens that reference semantic tokens
```

Edit only these files, then run `npm run tokens`. Rules: `docs/tokens.md`. Names: `docs/naming.md`.
