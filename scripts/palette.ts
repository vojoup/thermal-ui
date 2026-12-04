// The shape of the vendored palette.json, inferred from the file itself.
// Type-only: nothing here runs, so it works before the first sync too.

export type Palette = typeof import("../palette.json", { with: { type: "json" } });

/** A colour's name in Thermal's Palette, such as `bg_alt` or `amber`. */
export type ColourName = keyof Palette["flavours"]["smoky"];
