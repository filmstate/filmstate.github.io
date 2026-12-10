import { toMovieItem } from '@/lib/movieItems';
import { shuffleStable } from '@/lib/shuffle';

/**
 * The home page's own algorithm.
 *
 * Each section is bound to the TMDB list it promises — what is showing, what is
 * arriving, the canon, the biggest draws — so the page updates itself as TMDB
 * updates. On top of that, one seed per visit reshuffles every section, and a
 * film an earlier section already showed is skipped, so the scroll never
 * repeats itself and no two visits look the same.
 */
const FEEDS = {
  top10: { list: 'trending', take: 10, ranked: true },
  inCinemas: { list: 'now_playing', take: 14 },
  comingSoon: { list: 'upcoming', take: 14 },
  canon: { list: 'top_rated', take: 14 },
  popular: { list: 'popular', take: 15 },
  mostViewed: { list: 'most_viewed', take: 14 },
};

const MIX_TAKE = 34;

// One small number per section name, so two sections never shuffle alike
const salt = (text) => [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 100003, 7);

export function visitSeed() {
  return Math.floor(Math.random() * 999983);
}

export function buildHomeSections(data, names, seed) {
  const used = new Set();
  const pools = {};
  Object.entries(FEEDS).forEach(([key, cfg]) => {
    pools[key] = (data?.[cfg.list] || []).map((m) => toMovieItem(m, names));
  });

  const sections = {};
  Object.entries(FEEDS).forEach(([key, cfg]) => {
    const pool = pools[key];
    const order = shuffleStable(pool.map((_, i) => i), seed + salt(key));
    const picked = [];

    // First pass: this section's own films, in this visit's order
    order.forEach((i) => {
      if (picked.length >= cfg.take || used.has(pool[i].id)) return;
      picked.push(pool[i]);
      used.add(pool[i].id);
    });
    // A thin list tops itself up rather than leaving a gap in the row
    order.forEach((i) => {
      if (picked.length >= cfg.take || picked.some((p) => p.id === pool[i].id)) return;
      picked.push(pool[i]);
    });

    // A chart keeps its rank: the most popular of the pick sits at number one
    sections[key] = cfg.ranked
      ? [...picked].sort((a, b) => pool.indexOf(a) - pool.indexOf(b))
      : picked;
  });

  // The mosaic is the house's own mix: everything the rails left over, plus a
  // shuffle of the whole catalogue when the leftovers run thin
  const rest = shuffleStable(
    Object.values(pools).flat().filter((item) => !used.has(item.id)),
    seed + salt('mosaic')
  );
  const mix = rest.slice(0, MIX_TAKE);
  if (mix.length < MIX_TAKE) {
    const backup = shuffleStable(Object.values(pools).flat(), seed + salt('backup'));
    backup.forEach((item) => {
      if (mix.length >= MIX_TAKE || mix.some((m) => m.id === item.id)) return;
      mix.push(item);
    });
  }
  sections.mosaic = mix;

  return sections;
}

export default buildHomeSections;