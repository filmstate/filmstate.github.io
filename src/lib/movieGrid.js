// Films for the Discovery carousel and the "More For You" grid, in display
// order, keyed by frame file so colours stay spread out.
const BASE = 'https://media.base44.com/images/public/6a5406bceca8d0da505a6277/';

// Carousel: The Keyhole Winter, Nitro Sunday, The Reed Line,
// The Last Well of Tamzar, Moss & Static, The Bell of San Aurelio
const MOVIE_CAROUSEL = [
  '447b1eff8_Gemini_Generated_Image_yki80gyki80gyki8.jpeg',
  'ca28bae1b_untitled_GPTImage25_2026-09-24_20-46-17.png',
  '76af85e22_untitled_GPTImage25_2026-09-24_14-09-52.png',
  '83481fe49_untitled_GPTImage25_2026-09-24_14-18-35.png',
  '7c2996689_untitled_GPTImage25_2026-09-24_20-47-20.png',
  'd98fbb5e0_untitled_GPTImage25_2026-09-24_20-47-38.png',
].map((f) => BASE + f);

// Ordered so no two neighbours (across or above/below) share a palette
const MOVIE_GRID = [
  'd984d9ef6_untitled_GPTImage25_2026-09-24_20-46-29.png', // Thin Air
  '65b81ca40_untitled_GPTImage25_2026-09-24_20-47-14.png', // The Ember Express
  'c21b0e0ae_untitled_GPTImage25_2026-09-24_20-47-26.png', // Canopy Drift
  '4cbe5de55_untitled_GPTImage25_2026-09-25_08-34-25.png', // Quicksilver Road
  '74886b5eb_untitled_GPTImage25_2026-09-24_20-50-30.png', // Carousel Club

  '31dfa70b4_untitled_GPTImage25_2026-09-24_20-50-52.png', // Black Coffee
  '819c93519_untitled_GPTImage25_2026-09-24_20-46-23.png', // The Deep End of Biscayne
  '665f62b16_untitled_GPTImage25_2026-09-24_20-48-24.png', // Unfinished Nocturne
  '43a1ff4be_untitled_GPTImage25_2026-09-24_20-48-54.png', // The Lantern Seed
  '48210a509_untitled_GPTImage25_2026-09-24_20-48-43.png', // Dust Before Rain

  '2af27cd90_untitled_GPTImage25_2026-09-24_20-48-48.png', // Paper Crown
  'f59d92928_untitled_GPTImage25_2026-09-24_20-50-23.png', // The Dragon Glass
  'c210e32f4_untitled_GPTImage25_2026-09-24_20-50-46.png', // Off Season
  '265028d3f_untitled_GPTImage25_2026-09-24_14-09-37.png', // Salt Meridian
  '1a6b14686_untitled_GPTImage25_2026-09-24_20-48-30.png', // Below the Waterline

  '6053360e3_untitled_GPTImage25_2026-09-24_20-47-10.png', // Oath of the Bronze Sail
  'b06a1c3f1_untitled_GPTImage25_2026-09-24_20-50-41.png', // The Whittler of Kaldera
  'b2218cc49_untitled_GPTImage25_2026-09-24_20-48-37.png', // Kindling
].map((f) => BASE + f);

const GRID_SET = new Set(MOVIE_GRID);

// Covers were re-encoded to JPG; records keep their original file name in cover_key
const keyOf = (item) => (item?.cover_key ? BASE + item.cover_key : item?.cover_art_url);

export const isGridMovie = (item) => GRID_SET.has(keyOf(item));

const pick = (list, items) =>
  list.map((url) => items.find((i) => keyOf(i) === url)).filter(Boolean);

export const movieGridItems = (items) => pick(MOVIE_GRID, items);
export const movieCarouselItems = (items) => pick(MOVIE_CAROUSEL, items);