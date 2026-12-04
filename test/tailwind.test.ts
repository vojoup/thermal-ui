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

/** The declarations of the rule for `selector`, or undefined if there is none. */
function rule(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return compiled.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`))?.[1];
}

test("the canvas Role is a Tailwind colour", () => {
  assert.match(rule(".bg-canvas") ?? "", /background-color:\s*var\(--thermal-bg\)/);
});

test("raw palette colours are thermal- prefixed Tailwind colours", () => {
  assert.match(rule(".bg-thermal-amber") ?? "", /background-color:\s*var\(--thermal-amber\)/);
});

test("the smoky raw palette is set as --thermal-* variables", () => {
  const root = rule(":root") ?? "";
  assert.match(root, /--thermal-bg:\s*#101014/i);
  assert.match(root, /--thermal-amber:\s*#F6A83F/i);
  assert.match(root, /--thermal-bg-alt:\s*#16161B/i);
});
