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
  surface: "bg_alt",
  "surface-sunken": "bg_dark",
  "surface-hover": "bg_hl",
  selection: "bg_sel",
  fg: "fg",
  "fg-strong": "fg_hi",
  "fg-muted": "muted",
  "fg-subtle": "dim",
  line: "border",
  "line-strong": "gutter",
  accent: "amber",
  link: "cold",
  danger: "ember",
  warning: "flare",
  info: "cold",
  success: "frost",
  suggestion: "violet",
} as const satisfies Record<string, ColourName>;

/**
 * Thermal colours the package leaves out: `sage` and the Heat `_hi` variants.
 * `fg_hi` stays: it is a Legend, not a `_hi` variant.
 */
const LEFT_OUT = [
  "sage",
  "sage_hi",
  "cold_hi",
  "frost_hi",
  "magenta_hi",
  "ember_hi",
] as const satisfies readonly ColourName[];

// Seam: the vendored file is checked against the tag when it is synced.
const palette = JSON.parse(readFileSync(PALETTE_FILE, "utf8")) as Palette;
const leftOut = new Set<string>(LEFT_OUT);
const shippedColours = (colours: Record<string, string>) => Object.entries(colours).filter(([name]) => !leftOut.has(name));

/** Thermal names use snake_case; CSS and Tailwind names use kebab-case. */
const cssName = (name: string) => name.replaceAll("_", "-");
const rawVar = (name: string) => `--thermal-${cssName(name)}`;

const themeColours = [
  ...Object.entries(ROLES).map(([role, name]) => `  --color-${role}: var(${rawVar(name)});`),
  ...shippedColours(palette.flavours[DEFAULT_FLAVOUR]).map(([name]) => `  --color-thermal-${cssName(name)}: var(${rawVar(name)});`),
];

/** The default Flavour sits on `:root`; a class named after any other Flavour switches to it. */
const flavourBlocks = Object.entries(palette.flavours).map(([flavour, colours]) => {
  const selector = flavour === DEFAULT_FLAVOUR ? ":root" : `.${flavour}`;
  const vars = shippedColours(colours).map(([name, hex]) => `  ${rawVar(name)}: ${hex};`);
  return `${selector} {\n${vars.join("\n")}\n}`;
});

const css = `/* @vojoup/thermal-ui: the Thermal palette ${palette.version} for Tailwind v4. Generated; do not edit. */

@theme inline {
  --color-*: initial;
${themeColours.join("\n")}
}

${flavourBlocks.join("\n\n")}
`;

mkdirSync(dirname(OUT_FILE), { recursive: true });
writeFileSync(OUT_FILE, css);
