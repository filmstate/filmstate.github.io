import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// The 26 fictional books on the "More For You" shelf, in display order.
// `ratio` drives BOTH the generated image orientation and the grid slot shape.
const SEED = [
  { title: 'Silent Meridian', artist: 'Clara Linwood', genre: 'Stories & Essays', year: 2021, ratio: '2:3',
    style: 'navy blue linen hardcover, white wide-tracked serif caps title at the top, the subtitle "Stories & Essays" beneath it, a circular watercolour vignette of a sunset Mediterranean coastline with a small sailboat in the centre, and the author name in white letter-spaced caps at the bottom' },
  { title: 'Marciel', artist: 'Evelyn Vance', genre: 'Art History', year: 2019, ratio: '3:4',
    style: 'full-bleed impressionist oil painting of a lily pond with a wooden bridge, lush greens, willow branches and pink blossoms on the water, a huge white classical serif title across the upper third, the subtitle "Reflections on Light and Flora" beneath it and a small "LUMEN PRESS" mark at the bottom' },
  { title: 'Art: The Long Look', artist: 'Stephen Varley', genre: 'Art History', year: 2020, ratio: '3:4',
    style: 'surrealist painting of a suited man in a bowler hat whose face is hidden by a floating green pear, soft grey sea and sky behind, with a colossal white condensed sans title block at the bottom' },
  { title: 'Call It Anything', artist: 'Alissa Verrone', genre: 'Romance', year: 2023, ratio: '2:3',
    style: 'hot bubblegum-pink ground with a red line-drawn rotary telephone outline filling the frame, an enormous white high-contrast serif title stacked over four lines, a small red circular burst badge in the corner' },
  { title: 'Kira And The Long Sun', artist: 'Tomas Ishida', genre: 'Speculative Fiction', year: 2021, ratio: '2:3',
    style: 'flat vermilion-red ground, a centred sage-green square panel with a golden-yellow half sun rising behind it and a fine linear sun-ray engraving, bold black all-caps geometric sans title above and author below' },
  { title: 'Twisted Frost', artist: 'Ana Huan', genre: 'Romance', year: 2022, ratio: '2:3',
    style: 'pale icy blue-white bokeh gradient ground with soft snow flecks, a bright cerulean brush-script word above a colossal cerulean all-caps sans word, author name in wide-tracked caps at the bottom' },
  { title: 'Greenlight Years', artist: 'Marcus Callan', genre: 'Memoir', year: 2020, ratio: '2:3',
    style: 'warm off-white paper ground with a large grainy black-and-white editorial portrait of a pensive man, thin wide-tracked emerald-green serif title at the top and a large handwritten-style author signature at the bottom' },
  { title: 'The Bed Moved', artist: 'Rebekah Schiffer', genre: 'Short Stories', year: 2018, ratio: '3:4',
    style: 'pure black ground with oversized candy-pink geometric sans letters tumbling, rotating and cropping off every edge in playful disorder, with small white rotated author and subtitle lines woven between them' },
  { title: 'Was She Kind?', artist: 'Leanna Sharpe', genre: 'Literary Fiction', year: 2019, ratio: '3:4',
    style: 'soft cream paper ground with a giant loose black ink brush-script question filling the upper half and a second line in vivid vermilion brush-script below, plus tiny red spaced-out caps for the author' },
  { title: 'Hollow', artist: 'Owen Edgarton', genre: 'Dark Comedy', year: 2017, ratio: '2:3',
    style: 'ivory ground with concentric torn paper-cut blobs nested in sky blue, forest green, scarlet, magenta and golden yellow around a pale watercolour centre, with a thin wide-tracked black serif title and author overprinted across them' },
  { title: 'Saltwater Grammar', artist: 'Imre Vasquez', genre: 'Poetry', year: 2022, ratio: '3:4',
    style: 'deep indigo ground with a single thin cyan continuous line drawing of a wave becoming a mouth, delicate italic serif title in bone white, generous empty space' },
  { title: 'The Cartographer Of Debt', artist: 'Nadia Belrose', genre: 'Literary Fiction', year: 2021, ratio: '2:3',
    style: 'aged map-paper texture in sepia and olive, an overprinted magenta risograph contour of a city, bold condensed black sans title in a solid band across the middle' },
  { title: 'Machine Pastoral', artist: 'Peter Oyelaran', genre: 'Science Fiction', year: 2023, ratio: '3:4',
    style: 'flat olive-green ground with a minimal vector landscape of tiny wheat rows and a chrome sphere sun, crisp lowercase grotesque title in bone white, quiet and diagrammatic' },
  { title: 'Hotel Interlinear', artist: 'Sofia Brandt', genre: 'Mystery', year: 2020, ratio: '2:3',
    style: 'midnight navy ground with a single glowing amber window rectangle, heavy vintage typewriter-style title in cream, subtle film-grain texture' },
  { title: 'Eat The Garden First', artist: 'Cleo Anand', genre: 'Cookbook', year: 2022, ratio: '1:1',
    style: 'warm butter-yellow ground with flat gouache illustrations of artichokes, radishes and figs arranged in a loose ring, cheerful rounded sans title in deep green at the centre' },
  { title: 'Concrete Lullaby', artist: 'Dov Ferrante', genre: 'Architecture', year: 2019, ratio: '1:1',
    style: 'high-contrast black-and-white photograph of a brutalist concrete stairwell, a thin vermilion rule and small wide-tracked white caps title in the lower left corner, austere and editorial' },
  { title: 'The Bright Unbecoming', artist: 'Mara Kowalski', genre: 'Fantasy', year: 2023, ratio: '3:4',
    style: 'inky teal night ground with a gold-foil-look line illustration of a moth with map-fragment wings, ornate engraved serif title in gold with fine flourishes' },
  { title: 'Receipts From A Small Empire', artist: 'Ivo Pell', genre: 'Satire', year: 2021, ratio: '3:4',
    style: 'flat cherry-red ground with a collage of cut-out black-and-white hands and paper slips, chaotic mixed-size ransom-note typography in white and black' },
  { title: 'Slow Water', artist: 'Rune Halvorsen', genre: 'Nature Writing', year: 2018, ratio: '3:4',
    style: 'soft duotone photograph of mist over a fjord in slate blue and pale bone, a delicate hairline-thin humanist serif title centred low, vast calm negative space' },
  { title: 'Neon Paper Saints', artist: 'Yuki Ferreira', genre: 'Magical Realism', year: 2022, ratio: '3:4',
    style: 'dark plum ground with a classical marble bust wrapped in crinkled magenta and cyan foil, glossy highlights, small-caps minimalist sans title in white' },
  { title: 'The Sunday Autopsy', artist: 'Greta Lindqvist', genre: 'Thriller', year: 2020, ratio: '2:3',
    style: 'stark bone-white ground with a single scarlet brush smear across the lower third, enormous black condensed gothic title cropped tight at the top' },
  { title: 'Quantities Of Light', artist: 'Adaeze Nwoko', genre: 'Essays', year: 2023, ratio: '1:1',
    style: 'colour-blocked Bauhaus composition of cobalt, mustard and dusty rose rectangles with a thin black circle, tidy modernist lowercase sans title bottom-left' },
  { title: 'Fieldnotes For A Ghost', artist: 'Callum Reyes', genre: 'Horror', year: 2021, ratio: '2:3',
    style: 'charcoal-black ground with a faint sepia vintage photograph half torn away revealing acid-green beneath, jittery hand-scratched title lettering in white' },
  { title: 'Orbit Of Small Mercies', artist: 'Hana Lindgren', genre: 'Historical Fiction', year: 2019, ratio: '3:4',
    style: 'dusty rose ground with a layered paper-cut arch framing a tiny illustrated figure, elegant high-contrast didone serif title in deep burgundy' },
  { title: 'Static Bloom', artist: 'Jules Ashworth', genre: 'Cyberpunk', year: 2024, ratio: '3:4',
    style: 'glitched electric-blue to magenta gradient with scanline distortion over a pixel-torn flower, heavy techno mono-spaced title in white with chromatic fringing' },
  { title: 'A Grammar Of Small Rooms', artist: 'Teodora Milev', genre: 'Autofiction', year: 2022, ratio: '2:3',
    style: 'pale putty ground with a single minimal line drawing of an open window in burnt sienna, quiet lowercase geometric sans title stacked left-aligned at the top' },
];

export const BOOK_SEED = SEED;

function buildPrompt(item) {
  const [w, h] = (item.ratio || '3:4').split(':');
  return [
    'A photorealistic product render of one single hardcover book standing upright on a seamless pure black surface, photographed in a slight three-quarter isometric perspective from the front-left,',
    'so the full front cover faces the viewer at a gentle angle and the narrow left spine is also visible, exactly like a premium publisher product photo.',
    `The book's front cover proportions are ${w}:${h} (width to height).`,
    `The front cover title text reads exactly "${item.title}", set as the dominant typographic element, perfectly spelled and legible.`,
    `A smaller author name line on the cover reads "${item.artist}".`,
    `The spine repeats the title in small type. The cover imagery evokes the ${item.genre} genre.`,
    `Cover design direction: ${item.style}.`,
    'Award-winning contemporary publishing design, sophisticated typography, strong colour contrast, subtle printed paper texture and crisp board edges.',
    'The scene background is pure solid black (#000000) edge to edge with nothing else in it, and the book casts NO shadow at all — no cast shadow, no drop shadow, no reflection, no grey glow, nothing beneath or beside it.',
    'Critical: every pixel of the surrounding scene is pure black #000000 — no white, grey, cream or coloured studio backdrop, no visible floor plane, no seamless sweep, no panel, no box, no gradient vignette, no shadow. Only the book itself and pure black, so the book looks cut out and floating on black.',
    'Square 1:1 image. The book is rotated the same way every time: turned slightly to the left so the front cover faces the viewer and the left spine shows. Keep the book vertically centred and filling roughly 70% of the image height, with even black space on both sides.',
    'Soft studio key light from the upper right, gentle highlight along the spine edge.',
    'No hands, no people, no table, no wall, no props, no stacked books, no open pages, no watermark, no extra text beyond the title, author and spine.'
  ].join(' ');
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const sr = base44.asServiceRole.entities.ContentLibrary;

    // Phase 1: wipe the old shelf and lay down the 26 new records (no covers yet)
    if (body.seed) {
      const old = await sr.filter({ category: 'Books' }, 'created_date', 500);
      for (const b of old) {
        await base44.asServiceRole.entities.UserInteraction.deleteMany({ content_id: b.id });
        await sr.delete(b.id);
      }
      const created = [];
      for (const s of SEED) {
        const rec = await sr.create({
          category: 'Books',
          title: s.title,
          artist: s.artist,
          genre: s.genre,
          year: s.year,
          ai_vibe_tags: s.tags || [],
        });
        created.push(rec.title);
      }
      return Response.json({ removed: old.length, created: created.length, titles: created });
    }

    // Phase 2: batched cover generation, in SEED order
    const limit = body.limit || 4;
    const offset = body.offset || 0;
    const all = await sr.filter({ category: 'Books' }, 'created_date', 500);
    const order = Array.isArray(body.titles) && body.titles.length
      ? body.titles.map((t) => t.toLowerCase())
      : SEED.map((s) => s.title.toLowerCase());
    const books = all
      .filter((b) => order.includes((b.title || '').toLowerCase()))
      .sort((a, b) => order.indexOf(a.title.toLowerCase()) - order.indexOf(b.title.toLowerCase()));
    const batch = books.slice(offset, offset + limit);

    let generated = 0;
    const failed = [];

    for (const item of batch) {
      const seed = SEED.find((s) => s.title.toLowerCase() === item.title.toLowerCase());
      try {
        const res = await base44.asServiceRole.integrations.Core.GenerateImage({
          prompt: buildPrompt({ ...seed, artist: item.artist || seed.artist })
        });
        if (res && res.url) {
          await sr.update(item.id, { cover_art_url: res.url });
          generated += 1;
        } else {
          failed.push(item.title);
        }
      } catch (err) {
        failed.push(`${item.title}: ${err.message}`);
      }
    }

    return Response.json({ total: books.length, nextOffset: offset + batch.length, generated, failed });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}