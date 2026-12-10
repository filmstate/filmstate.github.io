// Per-category size tweaks shared by The Vault rows and the Calibrate mosaic,
// expressed as an area factor (linear scale = sqrt).
export const AREA_FACTOR = { Movies: 0.75, Games: 0.75, Books: 1.452 };

export const categoryHeight = (category, baseHeight) =>
  Math.round(baseHeight * Math.sqrt(AREA_FACTOR[category] || 1));