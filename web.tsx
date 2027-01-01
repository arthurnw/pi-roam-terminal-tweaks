// Global rendering tweaks for `pi.terminals` (see `terminal-tweaks.css`).
// Pi Roam links each plugin's stylesheet in the document head and serves its bundled font from `'self'`.

import { defineFacet } from "@earendil-works/pi-roam/v1";
import { preloadTerminalSymbolsFont } from "./preload.ts";
import "./terminal-tweaks.css";

export default defineFacet(() => {
	preloadTerminalSymbolsFont(typeof document === "undefined" ? undefined : document.fonts);
});
