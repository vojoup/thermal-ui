# thermal-ui

The [Thermal](https://github.com/vojoup/thermal) colour palette for web UIs, as Tailwind v4 colours: `@vojoup/thermal-ui`.

## Setup

```sh
pnpm add -D @vojoup/thermal-ui
```

Import it after Tailwind in your CSS:

```css
@import "tailwindcss";
@import "@vojoup/thermal-ui";
```

Tailwind's own colours (`red-500`, `white`, …) are turned off, so only Thermal's colours are available.

## Roles

A Role names what a colour does, such as `canvas` or `danger`. Each Role is a Tailwind colour, so it works with every colour utility: `bg-surface`, `text-fg-muted`, `border-line`, `ring-accent`.

| Role | Thermal colour | Use it for |
|---|---|---|
| `canvas` | `bg` | The page background |
| `surface` | `bg_alt` | Cards, panels and other raised areas |
| `surface-sunken` | `bg_dark` | Wells and other areas set into the page |
| `surface-hover` | `bg_hl` | Hovered items |
| `selection` | `bg_sel` | Selected items |
| `fg` | `fg` | Body text |
| `fg-strong` | `fg_hi` | Headings and emphasis |
| `fg-muted` | `muted` | Secondary text |
| `fg-subtle` | `dim` | Placeholders and disabled text only |
| `line` | `border` | Borders and dividers |
| `line-strong` | `gutter` | Borders that need to stand out |
| `accent` | `amber` | The main action |
| `link` | `cold` | Links |
| `danger` | `ember` | Errors and destructive actions |
| `warning` | `flare` | Warnings |
| `info` | `cold` | Information |
| `success` | `frost` | Success |
| `suggestion` | `violet` | Values the app proposes and the user hasn't confirmed yet |

**Use Roles first.** Fall back to the raw palette only when no Role fits.

`fg-subtle` is too faint for text people need to read. Use it for placeholders and disabled text only.

In every Flavour, `fg`, `fg-strong`, `fg-muted` and the Heat Roles meet WCAG's 4.5:1 as text on `canvas`, `surface` and `surface-sunken`, and placeholders in `fg-subtle` meet 3:1 there. Two rules keep it that way in your UI:

- **Selected and hovered items use `fg` or `fg-strong`.** `fg-muted` and the Heat Roles are not readable enough on `selection` and `surface-hover`.
- **Don't rely on a border to show where a control is.** `line` and `line-strong` are decorative and have no contrast floor. Give a control a fill, a label or a placeholder.

## Raw palette

Thermal's colours are also available under their own names, prefixed with `thermal-`: `bg-thermal-violet`, `text-thermal-glow`. Underscores become hyphens, so `bg_alt` is `thermal-bg-alt`. The values are CSS variables named `--thermal-*`.

`sage` and the brighter `_hi` variants of the Heat colours are left out. `fg_hi` is a Legend, so it stays.

## Flavours

Thermal has three Flavours: `smoky` (the default), `void` and `ash`. They change only the background levels.

`smoky` is set on `:root`. Add the `void` or `ash` class to any element to switch that element and everything inside it:

```html
<body class="ash bg-canvas text-fg">
  <aside class="void bg-surface">…</aside>
</body>
```

Roles follow the Flavour: inside `.ash`, `bg-canvas` is `ash`'s `bg`.
