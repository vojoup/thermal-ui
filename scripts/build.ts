// Build the package CSS from the vendored palette.json.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { ColourName, Palette } from "./palette.ts";

const root = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const PALETTE_FILE = root("palette.json");
const OUT_FILE = root("dist/thermal.css");
const DEFAULT_FLAVOUR = "smoky";

/** Role ← Thermal colour. */
const ROLES = {
  canvas: "bg",
} as const satisfies Record<string, ColourName>;

// Seam: the vendored file is checked against the tag when it is synced.
const palette = JSON.parse(readFileSync(PALETTE_FILE, "utf8")) as Palette;
const colours = palette.flavours[DEFAULT_FLAVOUR];

/** Thermal names use snake_case; CSS and Tailwind names use kebab-case. */
const cssName = (name: string) => name.replaceAll("_", "-");
const rawVar = (name: string) => `--thermal-${cssName(name)}`;

const themeColours = [
  ...Object.entries(ROLES).map(([role, name]) => `  --color-${role}: var(${rawVar(name)});`),
  ...Object.keys(colours).map((name) => `  --color-thermal-${cssName(name)}: var(${rawVar(name)});`),
];
const rootVars = Object.entries(colours).map(([name, hex]) => `  ${rawVar(name)}: ${hex};`);

const css = `/* @vojoup/thermal-ui: the Thermal palette ${palette.version} for Tailwind v4. Generated; do not edit. */

@theme inline {
${themeColours.join("\n")}
}

:root {
${rootVars.join("\n")}
}
`;

mkdirSync(dirname(OUT_FILE), { recursive: true });
writeFileSync(OUT_FILE, css);
