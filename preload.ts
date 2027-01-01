/** Minimal subset of `FontFaceSet` needed to eagerly load the bundled Nerd Font. */
export type FontLoader = {
	readonly load: (font: string, text?: string) => Promise<unknown>;
};

/** CSS font family name declared in `terminal-tweaks.css`. */
export const TERMINAL_SYMBOLS_FONT = "Symbols Nerd Font Mono";

/** Powerline right-arrow glyph present in `SymbolsNerdFontMono-Regular.woff2` (which has no ASCII glyphs). */
export const TERMINAL_SYMBOLS_PROBE = "\ue0b0";

/**
 * Starts loading the bundled Nerd Font symbols early so iOS and desktop terminals
 * render `nvim` / `yazi` icons immediately without waiting for the first PUA glyph.
 * Never throws if the font fails to load or the environment lacks `FontFaceSet`.
 */
export function preloadTerminalSymbolsFont(fonts: FontLoader | undefined): void {
	if (fonts === undefined) return;
	void Promise.resolve()
		.then(() => fonts.load(`1em "${TERMINAL_SYMBOLS_FONT}"`, TERMINAL_SYMBOLS_PROBE))
		.catch(() => {});
}
