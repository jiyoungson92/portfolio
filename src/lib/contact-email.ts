// The contact email (design/prototype-spec.md §9). It is public on the site by the owner's choice, but it is
// never written as plain text in the repository or the prerendered HTML, to keep simple scrapers away
// (docs/decisions.md → Contact email built at runtime). The address is stored reversed and base64-encoded;
// the browser decodes it after hydration (src/app/(site)/contact-email.tsx).
// To change it: base64 of the reversed address, e.g. in Node:
//   Buffer.from([..."name@example.com"].reverse().join("")).toString("base64")
const ENCODED = "bW9jLmxpYW1nQDI5bm9zZ251b3lpag==";

/** The decoded address. Browser only (uses atob); never call it during prerendering. */
export function contactEmail(): string {
  return [...atob(ENCODED)].reverse().join("");
}
