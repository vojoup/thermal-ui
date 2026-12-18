import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

// Compile the fixture page with real Tailwind v4, importing the CSS the
// package ships, the way a consumer would.
const compiled = execFileSync("node_modules/.bin/tailwindcss", ["--input", "test/fixture/input.css"], {
  cwd: fileURLToPath(new URL("..", import.meta.url)),
  encoding: "utf8",
  stdio: ["ignore", "pipe", "pipe"],
});

/**
 * The declarations of the rule whose whole selector is `selector`, or undefined
 * if there is none. `:root` does not match `:root, :host`, and `.void` does not
 * match `.void .x` or `.hover\:void`.
 */
function rule(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return compiled.match(new RegExp(`(?:^|[{};])\\s*${escaped}\\s*\\{([^}]*)\\}`))?.[1];
}

// What each Role should resolve through, from the README's Role table. Kept as a
// separate copy on purpose, so the test does not agree with the build by construction.
// `utility` is the one the fixture page uses to show the Role.
const EXPECTED_ROLES = {
  canvas: { raw: "bg", utility: "bg" },
  surface: { raw: "bg-alt", utility: "bg" },
  "surface-sunken": { raw: "bg-dark", utility: "bg" },
  "surface-hover": { raw: "bg-hl", utility: "bg" },
  selection: { raw: "bg-sel", utility: "bg" },
  fg: { raw: "fg", utility: "text" },
  "fg-strong": { raw: "fg-hi", utility: "text" },
  "fg-muted": { raw: "muted", utility: "text" },
  "fg-subtle": { raw: "dim", utility: "text" },
  line: { raw: "border", utility: "border" },
  "line-strong": { raw: "gutter", utility: "border" },
  accent: { raw: "amber", utility: "text" },
  link: { raw: "cold", utility: "text" },
  danger: { raw: "ember", utility: "text" },
  warning: { raw: "flare", utility: "text" },
  info: { raw: "cold", utility: "text" },
  success: { raw: "frost", utility: "text" },
  suggestion: { raw: "violet", utility: "text" },
} as const satisfies Record<string, { raw: string; utility: "bg" | "text" | "border" }>;

const PROPERTY = { bg: "background-color", text: "color", border: "border-color" } as const;

for (const [role, { raw, utility }] of Object.entries(EXPECTED_ROLES)) {
  test(`the ${role} Role is a Tailwind colour that resolves through --thermal-${raw}`, () => {
    assert.match(rule(`.${utility}-${role}`) ?? "", new RegExp(`${PROPERTY[utility]}:\\s*var\\(--thermal-${raw}\\)`));
  });
}

test("Tailwind's default colours are turned off", () => {
  for (const utility of [".bg-red-500", ".text-white", ".border-black", ".text-slate-200"]) {
    assert.equal(rule(utility), undefined, `${utility} should not exist`);
  }
});

test("raw palette colours are thermal- prefixed Tailwind colours", () => {
  assert.match(rule(".bg-thermal-amber") ?? "", /background-color:\s*var\(--thermal-amber\)/);
});

test("the raw palette leaves out sage and the Heat _hi variants", () => {
  for (const name of ["sage", "sage-hi", "cold-hi", "frost-hi", "magenta-hi", "ember-hi"]) {
    assert.equal(rule(`.bg-thermal-${name}`), undefined, `bg-thermal-${name} should not exist`);
  }
  // Any variable, so a _hi variant added to Thermal later fails here too.
  const variables = new Set(compiled.match(/--thermal-[a-z0-9-]+/g));
  const unexpected = [...variables].filter((v) => /^--thermal-sage|-hi$/.test(v) && v !== "--thermal-fg-hi");
  assert.deepEqual(unexpected, []);
});

test("fg-hi stays in the raw palette: it is a Legend, not a _hi variant", () => {
  assert.match(compiled, /--thermal-fg-hi:\s*#E7E7EE/i);
});

test("the smoky raw palette is set as --thermal-* variables on :root", () => {
  const root = rule(":root") ?? "";
  assert.match(root, /--thermal-bg:\s*#101014/i);
  assert.match(root, /--thermal-amber:\s*#F6A83F/i);
  assert.match(root, /--thermal-bg-alt:\s*#16161B/i);
});

// Smoke per Flavour, from Thermal's palette.json v1.0.0.
const SMOKE = {
  void: { bg: "#08080A", "bg-dark": "#000000", "bg-alt": "#0E0E12", "bg-hl": "#16161B", "bg-sel": "#24242B" },
  ash: { bg: "#16161B", "bg-dark": "#101014", "bg-alt": "#1D1D23", "bg-hl": "#24242B", "bg-sel": "#33333D" },
} as const;

for (const [flavour, smoke] of Object.entries(SMOKE)) {
  test(`the .${flavour} class redefines the raw palette variables with ${flavour}'s Smoke`, () => {
    const declarations = rule(`.${flavour}`) ?? "";
    for (const [name, hex] of Object.entries(smoke)) {
      assert.match(declarations, new RegExp(`--thermal-${name}:\\s*${hex};`, "i"));
    }
    assert.match(declarations, /--thermal-amber:\s*#F6A83F/i, "Heat and Legends are redefined too");
  });
}
