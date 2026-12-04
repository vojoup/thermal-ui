# Contrast is checked on a curated list of Role pairs

The contrast check holds a list of the pairs of a Role on a Surface Role that a UI can actually draw, each with its floor, and checks them in every Flavour. It does not check every Role against every Surface. That follows GitHub Primer's contrast check ([ADR-010](https://github.com/primer/primitives/blob/main/contributor-docs/adrs/adr-010-color-contrast.md)), and it lets the list say what thermal-ui promises an app. The floors come from WCAG [1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html):

- **Text, 4.5:1:** `fg`, `fg-strong`, `fg-muted` and the Heat Roles used as text, on `canvas`, `surface` and `surface-sunken`. On `surface-hover` and `selection`, only `fg` and `fg-strong`.
- **Placeholder, 3:1:** `fg-subtle` on `canvas`, `surface` and `surface-sunken`. WCAG asks 4.5:1 of placeholders; 3:1 is thermal-ui's own floor, kept to Thermal's low-contrast look. Disabled text has no floor, as WCAG exempts inactive components.
- **Lines, no floor:** `line` and `line-strong` are decorative, so a control must be recognisable by its fill, label or placeholder, not by its border alone.

## Considered options

- **Every Role on every Surface, with 3:1 for `fg-subtle` and `line-strong`.** This was the first plan. Today's palette failed 25 pairs, many of which no UI draws, such as disabled text on a selected row.
- **`line-strong` as a 3:1 control outline.** No Legend darker than `muted` reaches 3:1 on every Surface, and Tailwind's own dark-mode borders sit around 1.3–2.7:1. Remapping it to `muted` would make every outline as loud as secondary text.
- **Making `fg-muted` and Heat text pass on `selection`.** `bg_sel` would have to be about as dark as `bg_hl`, so selected and hovered items would look the same.

## Consequences

Selected and hovered items use `fg` or `fg-strong` for text; `fg-muted` and Heat text on them is not guaranteed to be readable. Adding a pair to the list is a promise to apps, so removing one is a breaking change.
