# Releasing

A release is a version bump, a changelog entry and a `v*` tag. **Pushing the tag publishes to npm**: `.github/workflows/publish.yml` checks the tag matches `package.json`'s `version`, runs `pnpm test`, then runs `npm publish`. Nothing is published from a laptop.

## Pre-flight

Every check passes before the bump:

- The working tree is clean, on an up-to-date `main`.
- `pnpm test` is green.
- `palette.json`'s `version` is a real Thermal tag: `git ls-remote --exit-code --tags https://github.com/vojoup/thermal.git v<version>`. A palette that never shipped in Thermal never ships here.

## Bump

`package.json`'s `version` is the only place the version lives. Propose the bump with its reason and wait for the maintainer to confirm it:

- **major**: a Role is removed or renamed.
- **minor**: a Role or Flavour is added.
- **patch**: a re-sync from Thermal, or a Role mapping change.

## Changelog

Draft the `CHANGELOG.md` entry from what changed in the shipped CSS since the last tag (Roles and colours added, changed, removed), not from commit messages. Use Keep a Changelog sections. Start the entry with the line `Synced Thermal vX.Y.Z.`, naming `palette.json`'s version. Show the draft to the maintainer to edit.

## Ship

1. Commit the bump and the changelog on a `release-v<version>` branch and open a PR. The maintainer merges it.
2. Pull `main` and tag the merge commit: `git tag -a v<version> -m "thermal-ui <version>: <one-line summary>"`.
3. Ask before `git push origin v<version>`. That push is the publish.
4. Watch the Publish run. Done when `npm view @vojoup/thermal-ui version` prints the new version.
