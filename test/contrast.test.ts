// Contrast check: every Role pair a UI can draw meets its WCAG floor, in every
// Flavour, read from the CSS the package ships. See docs/adr/0001-contrast-pairs.md
// for why it is a curated list of pairs rather than every Role on every Surface.

import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const css = readFileSync(fileURLToPath(new URL("../dist/thermal.css", import.meta.url)), "utf8");

const TEXT_FLOOR = 4.5;
const PLACEHOLDER_FLOOR = 3;

const RESTING_SURFACES = ["canvas", "surface", "surface-sunken"] as const;
const HOVER_AND_SELECTED_SURFACES = ["surface-hover", "selection"] as const;

const pairsOf = (floor: number, roles: readonly string[], surfaces: readonly string[]) =>
  roles.flatMap((role) => surfaces.map((surface) => ({ floor, role, surface })));

/** The pairs of a Role on a Surface Role that a UI can draw, each with its floor. */
const PAIRS = [
  // Text Roles, Heat included, on the Surface Roles that are not a hover or selected state.
  ...pairsOf(TEXT_FLOOR, ["fg", "fg-strong", "fg-muted", "accent", "link", "danger", "warning", "info", "success", "suggestion"], RESTING_SURFACES),
  // Selected and hovered items use only fg and fg-strong.
  ...pairsOf(TEXT_FLOOR, ["fg", "fg-strong"], HOVER_AND_SELECTED_SURFACES),
  // fg-subtle as a placeholder. Disabled text has no floor.
  ...pairsOf(PLACEHOLDER_FLOOR, ["fg-subtle"], RESTING_SURFACES),
];

/** Role → the --thermal-* variable it resolves through, from the @theme block. */
const theme = css.match(/@theme inline \{([^}]*)\}/)?.[1] ?? "";
const roleVars = new Map([...theme.matchAll(/--color-([a-z-]+):\s*var\((--thermal-[a-z0-9-]+)\)/g)].map(([, role, v]) => [role, v]));

/** Each Flavour's block: the default Flavour on :root, the others as a class. */
const flavours = [...css.matchAll(/^(:root|\.[a-z-]+) \{([^}]*)\}/gm)].map(([, selector, body]) => ({
  name: selector === ":root" ? "smoky" : selector.slice(1),
  colours: new Map([...body.matchAll(/(--thermal-[a-z0-9-]+):\s*(#[0-9a-f]{6});/gi)].map(([, v, hex]) => [v, hex])),
}));

/** WCAG 2 relative luminance of a #rrggbb colour. */
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test("the shipped CSS has every Flavour", () => {
  assert.deepEqual(flavours.map((f) => f.name).sort(), ["ash", "smoky", "void"]);
});

for (const { name, colours } of flavours) {
  test(`${name}: every Role pair meets its contrast floor`, (t) => {
    const hex = (role: string) => {
      const variable = roleVars.get(role);
      const colour = variable && colours.get(variable);
      assert.ok(colour, `${name}: the ${role} Role does not resolve to a colour`);
      return colour;
    };

    const results = PAIRS.map((p) => ({ ...p, ratio: ratio(hex(p.role), hex(p.surface)) }));
    // Worst means closest to its own floor, so a 3:1 placeholder and 4.5:1 text compare fairly.
    const worst = results.reduce((a, b) => (b.ratio - b.floor < a.ratio - a.floor ? b : a));
    t.diagnostic(`${name}: worst is ${worst.role} on ${worst.surface} at ${worst.ratio.toFixed(2)}:1 (floor ${worst.floor}:1)`);

    const failures = results
      .filter((r) => r.ratio < r.floor)
      .map((r) => `${name}: ${r.role} on ${r.surface} is ${r.ratio.toFixed(2)}:1, needs ${r.floor}:1`);
    assert.deepEqual(failures, []);
  });
}
