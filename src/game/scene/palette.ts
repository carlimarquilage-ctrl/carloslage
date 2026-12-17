export const scenePalette = {
  grass: "#668c68",
  field: "#759c70",
  fieldDark: "#688f66",
  line: "#f2ead8",
  path: "#cbbda5",
  sky: "#b7d3cf",
  fog: "#bfd2c5",
  coral: "#e77b57",
  blue: "#4f7f9d",
  gold: "#e5b85c",
  green: "#8fbe79",
  trunk: "#735a45",
} as const;

export const playerPalette = {
  skin: "#c58e6b",
  coral: scenePalette.coral,
  ivory: scenePalette.line,
  navy: "#253b47",
  hair: "#17191a",
  eyes: "#352219",
} as const;

export const destinationColors = {
  coral: scenePalette.coral,
  blue: scenePalette.blue,
  gold: scenePalette.gold,
  green: scenePalette.green,
} as const;
