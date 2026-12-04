# Releasing

thermal-ui's config for the shared `release` skill.

- **Version:** `version` in `package.json`, the only place it lives.
- **Build and checks:** `pnpm test`, which type-checks, builds the CSS and runs the tests. `dist/` is gitignored, so the build leaves no diff.
- **Extra pre-flight check:** `palette.json`'s `version` is a real Thermal tag: `git ls-remote --exit-code --tags https://github.com/vojoup/thermal.git v<version>`. A palette that never shipped in Thermal never ships here.
- **Bump table:** below 1.0.0 the package is beta: removing or renaming a Role is minor, and everything else is a patch. From 1.0.0: removing or renaming a Role is major, adding a Role or Flavour is minor, and a re-sync from Thermal or a Role mapping change is a patch. 1.0.0 is the maintainer's call that the package is ready to use. The `CHANGELOG.md` header states the same rules.
- **What to diff:** the shipped CSS between the last tag and HEAD: the Roles and the raw `thermal-*` colours added, changed or removed, in each Flavour.
- **Changelog first line:** `Synced Thermal vX.Y.Z.`, naming `palette.json`'s `version`.
- **What the tag push triggers:** the Publish workflow, which publishes to npm. Nothing is published from a laptop.
- **Done check:** `npm view @vojoup/thermal-ui version` prints the new version. npm can hold a new version in "Validating" for a few minutes after the Publish run goes green, so poll every 30s for up to about 15 minutes before calling it failed.
