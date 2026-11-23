# tokens/

Design tokens in DTCG JSON: the single source of truth for colors, typography, spacing, radius and motion.

```
primitive/   raw values (temporary for now)
semantic/    roles that reference primitives; color has light and dark files
```

Edit only these JSON files, then run `npm run tokens` to regenerate `src/styles/tokens.css`. See `docs/tokens.md`.
