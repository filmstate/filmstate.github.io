// Books sit in the barrel at mixed proportions so the strip reads like a real
// shelf: square, classic paperback, tall trade, wide hardback.
const BOOK_RATIOS = [3 / 4, 1, 7 / 10, 4 / 5, 2 / 3, 5 / 4, 3 / 4, 7 / 10];

/**
 * Per-slot card ratio (width / height). Only Books vary; every other category
 * keeps the single ratio it was given.
 */
export function aspectsFor(category) {
  if (category !== 'Books') return null;
  return (item, index) => BOOK_RATIOS[index % BOOK_RATIOS.length];
}