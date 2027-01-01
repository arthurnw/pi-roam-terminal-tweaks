# Changelog

## [0.1.0]

- Bundle `SymbolsNerdFontMono-Regular.woff2` locally as a CSP-safe `@font-face` fallback for `pi.terminals` with eager `document.fonts.load` preloading.
- Tighten `pi.terminals` line-height to `1.15` so box-drawing characters connect cleanly without vertical gaps.
