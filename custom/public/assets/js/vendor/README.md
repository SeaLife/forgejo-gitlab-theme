# Vendored browser libraries

| File | Package | License |
|---|---|---|
| `asciidoctor-4.4.0.mjs` | `@asciidoctor/core` 4.4.0, `build/browser/index.js` | MIT (see `LICENSE-asciidoctor.txt`) |
| `hljs-11.12.0/` | `@highlightjs/cdn-assets` 11.12.0, `es/highlight.min.js` (common languages) + `es/languages/{groovy,gradle,dockerfile,properties,nginx,powershell}.min.js` | BSD-3-Clause (see `LICENSE-highlightjs.txt`) |
| `purify-3.5.1.mjs` | `dompurify` 3.5.1, `dist/purify.es.mjs` | MPL-2.0 OR Apache-2.0 (see `LICENSE-dompurify.txt`) |

Used by `../lab-adoc.js` for client-side AsciiDoc rendering. Update: `npm pack @asciidoctor/core dompurify`,
copy the files above and bump the file names (they are imported with the version in the name).
