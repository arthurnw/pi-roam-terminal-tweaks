import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { preloadTerminalSymbolsFont, TERMINAL_SYMBOLS_FONT, TERMINAL_SYMBOLS_PROBE } from "../preload.ts";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const PACKAGES = process.env.PI_ROAM_PACKAGES ?? join(ROOT, "node_modules/@earendil-works");

const readGlob = (folder: string, pattern: string): string =>
	globSync(pattern, { cwd: folder })
		.map((file) => readFileSync(join(folder, file), "utf8"))
		.join("\n");

const withoutComments = (text: string): string => text.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "");
const matchNames = (text: string, regex: RegExp): Set<string> =>
	new Set([...text.matchAll(regex)].map(([, found]) => found ?? ""));

const css = withoutComments(readFileSync(join(ROOT, "terminal-tweaks.css"), "utf8"));

describe("anw.terminal-tweaks stylesheet and bundled font", () => {
	it("bundles a valid local WOFF2 Symbols Nerd Font Mono and license file", () => {
		const woff2 = readFileSync(join(ROOT, "fonts/SymbolsNerdFontMono-Regular.woff2"));
		assert.equal(woff2.subarray(0, 4).toString("ascii"), "wOF2");
		assert.ok(woff2.byteLength > 100_000, "bundled font should be non-empty");

		const license = readFileSync(join(ROOT, "fonts/LICENSE.txt"), "utf8");
		assert.match(license, /Nerd Fonts/i);
		assert.match(license, /OFL/i);
	});

	it("declares a CSP-safe local @font-face with font-display: swap and no external URLs", () => {
		assert.match(css, /@font-face\s*\{[\s\S]*?font-family:\s*"Symbols Nerd Font Mono"/);
		assert.match(css, /url\("\.\/fonts\/SymbolsNerdFontMono-Regular\.woff2"\)\s*format\("woff2"\)/);
		assert.match(css, /font-display:\s*swap/);
		assert.doesNotMatch(css, /https?:\/\//i);
	});

	it("tightens terminal line-height to 1.15 and appends Symbols Nerd Font Mono", () => {
		assert.match(css, /--semantic-typography-code-secondary-line-height:\s*1\.15\s*;/);
		assert.match(
			css,
			/--semantic-typography-code-secondary-font-family:\s*var\(--semantic-font-family-code\),\s*"Symbols Nerd Font Mono"\s*;/,
		);
		assert.match(css, /--semantic-typography-code-secondary:/);
	});

	it("only references tokens and data-* attributes that exist in Pi Roam", () => {
		const theirsStyles = [
			readGlob(PACKAGES, "pi-roam/{src,plugins}/**/*.css"),
			readGlob(PACKAGES, "{design-tokens,elanor-react}/dist/**/*.css"),
		].join("\n");
		const theirsCode = readGlob(PACKAGES, "pi-roam/{src,plugins}/**/*.{ts,tsx,css}");

		const knownTokens = matchNames(theirsStyles, /(--[a-z][a-z0-9-]*)\s*:/g);
		const usedTokens = matchNames(css, /(--[a-z][a-z0-9-]*)/g);
		assert.ok(usedTokens.size > 0);
		assert.deepEqual(
			[...usedTokens].filter((name) => !knownTokens.has(name)),
			[],
		);

		const knownData = matchNames(theirsCode, /\b(data-[a-z][a-z0-9-]*)/g);
		const usedData = matchNames(css, /\[(data-[a-z][a-z0-9-]*)/g);
		assert.ok(usedData.size > 0);
		assert.deepEqual(
			[...usedData].filter((name) => !knownData.has(name)),
			[],
		);
	});
});

describe("preloadTerminalSymbolsFont", () => {
	it("loads Symbols Nerd Font Mono with a PUA probe glyph", async () => {
		const calls: Array<{ font: string; text: string | undefined }> = [];
		preloadTerminalSymbolsFont({
			load: async (font, text) => {
				calls.push({ font, text });
			},
		});
		await new Promise((resolve) => setImmediate(resolve));
		assert.deepEqual(calls, [{ font: `1em "${TERMINAL_SYMBOLS_FONT}"`, text: TERMINAL_SYMBOLS_PROBE }]);
	});

	it("handles missing FontFaceSet and rejected loads silently", async () => {
		preloadTerminalSymbolsFont(undefined);
		preloadTerminalSymbolsFont({
			load: async () => {
				throw new Error("network blocked");
			},
		});
		await new Promise((resolve) => setImmediate(resolve));
	});
});
