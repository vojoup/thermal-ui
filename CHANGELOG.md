# Changelog

All notable changes to `@vojoup/thermal-ui` are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Below 1.0.0 the
package is beta: removing or renaming a Role is minor, and everything else is
patch. From 1.0.0, removing or renaming a Role is major, adding a Role or Flavour
is minor, and a re-sync from Thermal or a Role mapping change is patch.

## [0.1.1] - 2026-12-18

Synced Thermal v1.0.1.

### Added

- The `suggestion` Role, standing for `violet`: a value the app proposes and
  the user hasn't confirmed yet. As text it meets 4.5:1 on `canvas`, `surface`
  and `surface-sunken`, in every Flavour.

## [0.1.0] - 2026-12-04

Synced Thermal v1.0.1.

### Added

- Thermal's colours as Tailwind v4 colours, in one CSS file. Tailwind's own
  colours are turned off.
- Roles (`canvas`, `surface`, `fg`, `accent`, `danger`, …) that name what a
  colour does, and the raw palette under `thermal-*`.
- The Flavours `smoky` (the default, on `:root`), `void` and `ash`, as classes.
- Contrast floors: text Roles meet 4.5:1 and `fg-subtle` placeholders meet 3:1
  on `canvas`, `surface` and `surface-sunken`, in every Flavour.
