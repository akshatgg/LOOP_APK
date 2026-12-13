const COLOUR_SWATCH_MAP: Record<string, string> = {
  black: "#1E1D1B",
  white: "#FFFFFF",
  off_white: "#F5F2EB",
  cream: "#EFE8D8",
  beige: "#D8CBB8",
  brown: "#6F4E37",
  tan: "#B68D65",
  grey: "#8C8982",
  gray: "#8C8982",
  charcoal: "#403F3C",
  navy: "#2C3546",
  blue: "#4E6278",
  denim: "#51657A",
  green: "#4E6648",
  olive: "#6F7F63",
  sage: "#8FA083",
  red: "#A4442F",
  maroon: "#6E2B2B",
  burgundy: "#6E2B2B",
  rust: "#A45538",
  pink: "#CFA0A4",
  purple: "#6A5472",
  yellow: "#CFA446",
  mustard: "#B58932",
  orange: "#C46B3B",
  gold: "#B89A52",
  silver: "#B5B5B2",
  multi: "#D8CFC2",
  multicolour: "#D8CFC2",
};

export function getColourSwatchHex(value: string): string {
  const key = value.toLowerCase().replaceAll(/[\s-]+/g, "_");
  return COLOUR_SWATCH_MAP[key] ?? "#CFC8BC";
}
