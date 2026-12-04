// The package as npm publishes it: which files go in, and whether a consumer's
// `@import "@vojoup/thermal-ui"` resolves to the CSS from the packed tarball.

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("..", import.meta.url));

test("the package publishes only the CSS, README, licence and changelog", () => {
  const [pack] = JSON.parse(
    execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { cwd: root, encoding: "utf8" }),
  ) as [{ files: { path: string }[] }];

  assert.deepEqual(pack.files.map((f) => f.path).sort(), [
    "CHANGELOG.md",
    "LICENSE",
    "README.md",
    "dist/thermal.css",
    "package.json",
  ]);
});

test('a consumer\'s `@import "@vojoup/thermal-ui"` compiles from the packed tarball', (t) => {
  // A throwaway consumer project with the tarball installed and Tailwind linked in.
  const consumer = mkdtempSync(join(tmpdir(), "thermal-ui-consumer-"));
  t.after(() => rmSync(consumer, { recursive: true, force: true }));

  const tarball = execFileSync("npm", ["pack", "--ignore-scripts", "--pack-destination", consumer], {
    cwd: root,
    encoding: "utf8",
  }).trim();
  const installed = join(consumer, "node_modules/@vojoup/thermal-ui");
  mkdirSync(installed, { recursive: true });
  execFileSync("tar", ["-xzf", join(consumer, tarball), "-C", installed, "--strip-components=1"]);
  symlinkSync(realpathSync(join(root, "node_modules/tailwindcss")), join(consumer, "node_modules/tailwindcss"));

  writeFileSync(join(consumer, "index.html"), '<body class="bg-canvas"></body>');
  writeFileSync(
    join(consumer, "input.css"),
    '@import "tailwindcss" source(none);\n@import "@vojoup/thermal-ui";\n@source "./index.html";\n',
  );

  const compiled = execFileSync(join(root, "node_modules/.bin/tailwindcss"), ["--input", "input.css"], {
    cwd: consumer,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });

  assert.match(compiled, /\.bg-canvas\s*\{\s*background-color:\s*var\(--thermal-bg\)/);
});
