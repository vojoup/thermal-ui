// Vendor Thermal's palette.json from a release tag and commit it.
//
//   pnpm sync-palette v1.0.0

import { execFileSync, spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Palette } from "./palette.ts";

const REPO_ROOT = fileURLToPath(new URL("..", import.meta.url));
const PALETTE_FILE = "palette.json";

const tag = process.argv[2];
if (!/^v\d+\.\d+\.\d+$/.test(tag ?? "")) {
  fail("Usage: pnpm sync-palette <tag>, for example pnpm sync-palette v1.0.0");
}

const url = `https://raw.githubusercontent.com/vojoup/thermal/${tag}/palette.json`;
const response = await fetch(url);
if (!response.ok) {
  fail(`Could not fetch palette.json at Thermal ${tag} (${response.status} ${response.statusText}): ${url}`);
}

const text = await response.text();
let version: unknown;
try {
  // Seam: data from outside. Only the version is trusted, and only once it matches the tag.
  ({ version } = JSON.parse(text) as Partial<Palette>);
} catch {
  fail(`palette.json at Thermal ${tag} is not valid JSON: ${url}`);
}
if (`v${version}` !== tag) {
  fail(`palette.json at Thermal ${tag} says it is version ${version}. Not syncing a mislabelled palette.`);
}

writeFileSync(REPO_ROOT + PALETTE_FILE, text);
execFileSync("git", ["add", "--", PALETTE_FILE], { cwd: REPO_ROOT, stdio: "inherit" });
if (spawnSync("git", ["diff", "--cached", "--quiet", "--", PALETTE_FILE], { cwd: REPO_ROOT }).status === 0) {
  console.log(`palette.json already matches Thermal ${tag}. Nothing to commit.`);
  process.exit(0);
}
execFileSync("git", ["commit", "--message", `Sync palette from Thermal ${tag}`, "--", PALETTE_FILE], {
  cwd: REPO_ROOT,
  stdio: "inherit",
});

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}
