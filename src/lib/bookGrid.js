// Books shown in the Discovery carousel and the "More For You" grid, keyed by
// cover file. Each slot matches its cover's own proportions so the artwork shows whole.
const BASE = 'https://media.base44.com/images/public/6a5406bceca8d0da505a6277/';
const toBooks = (list) => list.map(([file, ratio]) => ({ url: BASE + file, ratio }));

// Carousel covers, ordered square → tall → medium so heights alternate, and
// no two neighbours share a colour (wrap-around included)
const BOOK_CAROUSEL = toBooks([
  ['26f3906a1_untitled_GPTImage25_2026-09-23_13-44-451.png', 800 / 885],
  ['7203243bd_Gemini_Generated_Image_3oapcg3oapcg3oap1.svg', 887 / 1035],
  ['30fbf05cb_untitled_GPTImage25_2026-09-24_08-24-081.png', 703 / 717],
  ['e4339791f_untitled_GPTImage25_2026-09-24_08-02-491.png', 496 / 716],
  // Monograms: the one slot hidden behind the barrel when the page opens
  ['e49f3e24f_untitled_GPTImage25_2026-09-24_08-02-401.png', 531 / 781],
  ['d4ce68011_untitled_GPTImage25_2026-09-24_08-09-011.png', 500 / 582],
  ['42de5fe15_untitled_GPTImage25_2026-09-24_08-13-011.png', 666 / 695],
  ['f18f856fb_untitled_GPTImage25_2026-09-24_08-02-331.png', 555 / 748],
  ['483940250_untitled_GPTImage25_2026-09-24_08-30-141.png', 578 / 728],
]);

// Rows of six, one square cover each, light/dark and hues spread evenly
const BOOK_GRID = toBooks([
  ['64f937769_untitled_GPTImage25_2026-09-24_09-15-041.png', 600 / 793],
  ['249235a66_untitled_GPTImage25_2026-09-24_09-11-121.png', 502 / 754],
  ['62637c83a_untitled_GPTImage25_2026-09-24_09-14-521.png', 663 / 865],
  ['812e787c0_untitled_GPTImage25_2026-09-24_09-11-051.png', 498 / 676],
  ['61c11ddff_untitled_GPTImage25_2026-09-24_08-53-141.png', 524 / 700],
  ['30cad9cf3_untitled_GPTImage25_2026-09-24_08-53-051.png', 558 / 744],

  ['f73e3e5b0_untitled_GPTImage25_2026-09-24_09-11-231.png', 606 / 794],
  ['ce19a6103_untitled_GPTImage25_2026-09-24_08-53-291.png', 504 / 643],
  ['c6e44d612_untitled_GPTImage25_2026-09-24_09-10-581.png', 477 / 751],
  ['570cc2c8d_untitled_GPTImage25_2026-09-24_08-46-451.png', 648 / 709],
  ['9fc5cefc6_untitled_GPTImage25_2026-09-24_08-41-421.png', 488 / 710],
  ['b38675a86_untitled_GPTImage25_2026-09-24_08-30-091.png', 599 / 717],

  ['03ee2a026_untitled_GPTImage25_2026-09-24_08-46-351.png', 579 / 727],
  ['cf9581419_untitled_GPTImage25_2026-09-24_08-39-321.png', 390 / 510],
  ['fcd0b5357_untitled_GPTImage25_2026-09-24_08-48-311.png', 418 / 579],
  ['d39a07533_untitled_GPTImage25_2026-09-24_08-46-401.png', 659 / 724],
  ['21d0c6dcd_untitled_GPTImage25_2026-09-24_08-41-361.png', 654 / 926],
  ['df050cbfc_untitled_GPTImage25_2026-09-24_08-26-161.png', 542 / 725],
]);

const RATIO_BY_URL = new Map([...BOOK_CAROUSEL, ...BOOK_GRID].map((b) => [b.url, b.ratio]));

export const BOOK_GRID_ROWS = 3.5;

// Covers were re-encoded to JPG; records keep their original file name in cover_key
const keyOf = (item) => (item?.cover_key ? BASE + item.cover_key : item?.cover_art_url);

export const isGridBook = (item) => RATIO_BY_URL.has(keyOf(item));

export const bookGridAspect = (item) => RATIO_BY_URL.get(keyOf(item)) ?? 3 / 4;

const pick = (list, items) => list.map(({ url }) => items.find((i) => keyOf(i) === url)).filter(Boolean);

// One record per listed cover, in the listed order.
export const bookGridItems = (items) => pick(BOOK_GRID, items);
export const bookCarouselItems = (items) => pick(BOOK_CAROUSEL, items);