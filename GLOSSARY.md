# thermal-ui

The Port of Thermal's Palette to web UIs. It adds Roles on top of the Palette. Palette, Flavour, Heat, Legend, Smoke, Target and Port are defined in [Thermal's glossary](https://github.com/vojoup/thermal/blob/main/GLOSSARY.md).

## Language

**Role**:
A name for what a colour does in a UI, such as `canvas` or `danger`. Each Role stands for one Thermal colour, and it follows the Flavour.
_Avoid_: Semantic colour, token, alias

Some Role names, such as `surface` and `accent`, use words Thermal's glossary avoids for its own terms. That is deliberate: they name what a colour does in a UI, not part of the Palette.

The Roles are:

- Smoke: `canvas`, `surface`, `surface-sunken`, `surface-hover`, `selection`
- Legends: `fg`, `fg-strong`, `fg-muted`, `fg-subtle`, `line`, `line-strong`
- Heat: `accent`, `link`, `danger`, `warning`, `info`, `success`

**Raw palette**:
Thermal's colours under their own names, for when no Role fits.
_Avoid_: Base colours, primitives
