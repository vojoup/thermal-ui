# thermal-ui

The Thermal palette for web UIs, published to npm as `@vojoup/thermal-ui`. It is a Port of [Thermal](https://github.com/vojoup/thermal).

## Agent skills

### Issue tracker

Issues and specs live in GitHub Issues on `vojoup/thermal-ui`, used via `gh`. Upstream palette work goes in `vojoup/thermal`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`. Thermal's `GLOSSARY.md` and ADRs define the shared terms (Palette, Flavour, Port, …).

### Releasing

Pushing a `v*` tag publishes to npm. To cut a release, use the shared `release` skill; `docs/agents/release.md` is its config.
