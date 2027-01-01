# Terminal Tweaks

Global rendering tweaks for Pi Roam's built-in `pi.terminals` plugin (desktop and mobile, Coding and Desk):

- **Bundled `Symbols Nerd Font Mono` fallback**: Serves `fonts/SymbolsNerdFontMono-Regular.woff2` locally from Pi Roam's own web bundle (passes `font-src 'self'` CSP with no external requests), appends `"Symbols Nerd Font Mono"` to the terminal font stack, and eagerly preloads it via `document.fonts.load(...)` so `nvim` and `yazi` icons render on iOS and desktop.
- **Tighter terminal line-height (`1.15`)**: Overrides `--semantic-typography-code-secondary-line-height` and re-evaluates `--semantic-typography-code-secondary` inside `[data-terminals-pane]` and `[data-terminal]` so `libghostty-vt` DOM rows and `cellsFor` probes measure a `1.15` cell height instead of Elanor's default `1.428571`, letting box-drawing lines in `nvim`, `yazi`, and `tmux` connect without vertical gaps.

## Font license

`fonts/SymbolsNerdFontMono-Regular.woff2` is converted from Nerd Fonts Symbols Only v3.5.1 (`SymbolsNerdFontMono-Regular.ttf`). See `fonts/LICENSE.txt` for the MIT license and upstream icon set licenses (including SIL OFL 1.1).
