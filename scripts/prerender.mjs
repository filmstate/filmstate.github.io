/**
 * Turns the single-page build into a set of real pages.
 *
 * A static host answers every deep link with the same index.html, so search
 * engines see one title, one description and one canonical for four hundred
 * different films — and a 404 for a link that exists. This walks the sitemap
 * and writes each route as its own folder: /movie/the-dark-knight-2008/index.html
 * carries that film's title, synopsis, canonical and structured data, so the
 * link answers 200 and reads correctly without running any JavaScript.
 *
 * The app itself still boots on top of it: React replaces the printed fallback
 * the moment it mounts, so visitors only ever see the finished page.
 *
 * A TMDB_API_KEY in the build environment fills in the real titles and
 * synopses; without one every page is still written with its own address and a
 * title taken from the slug, so the deploy never fails for a missing key.
 */
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://filmstate.github.io';

/**
 * The address a route is finally served at.
 *
 * GitHub Pages answers a folder route without its slash with a 301 to the
 * slashed one, so a canonical or sitemap entry written as `/movie/film-2008`
 * points at a redirect instead of the page. Every directory route carries the
 * slash here, and a query string keeps it before the `?`; real files keep
 * their name untouched.
 */
function pageUrl(route) {
  const q = route.indexOf('?');
  const p = q === -1 ? route : route.slice(0, q);
  const rest = q === -1 ? '' : route.slice(q);
  if (p === '' || p === '/') return `${SITE}/${rest}`;
  const last = p.split('/').pop() || '';
  if (last.includes('.')) return `${SITE}${p}${rest}`;
  return `${SITE}${p.endsWith('/') ? p : `${p}/`}${rest}`;
}
const DIST = process.env.DIST_DIR || 'dist';
const TMDB_KEY = process.env.TMDB_API_KEY || '';
const CONCURRENCY = 5;

const TEMPLATE = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const SITEMAP = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');

const LOCS = [...SITEMAP.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);

/** The routes that need no lookup: each states its own line. */
const FIXED = {
  '/': {
    title: 'What to Watch Tonight — Best Movies to Stream | FilmState',
    description:
      'New movies in cinemas this week, the best new films to stream now, and the top rated movies by genre — with a watchlist for all of them.',
  },
  '/browse': {
    title: 'Browse Movies by Genre, Year & Streaming | FilmState',
    description:
      'Every film in the house by genre, decade, rating, runtime and the streaming service carrying it — browse the shelf and find tonight’s picture.',
  },
  '/discover': {
    title: 'Discover Movies & TV — Filter the Whole Catalogue | FilmState',
    description:
      'Filter the whole catalogue: genre, decade, rating, runtime, language, country and the streaming service carrying it — movies and TV shows in one shelf.',
  },
  '/tv': {
    title: 'Best TV Shows to Watch Tonight & Top Rated Series | FilmState',
    description:
      'Series worth the evening: what is airing now, the highest rated shows of all time and the seasons everyone is talking about.',
  },
  '/trending': {
    title: 'Trending Movies & TV Shows Right Now | FilmState',
    description: 'What the whole house is watching this week, films and series together, updated as the week turns.',
  },
  '/calendar': {
    title: 'Movie Release Calendar — Films Coming Soon | FilmState',
    description:
      'Every movie coming soon to cinemas: what is out this week, next month and into next year, with the release day printed on the poster.',
  },
  '/search': {
    title: 'Search Movies, TV Shows & Actors | FilmState',
    description: 'Find a film, a series or the people behind them — with ratings, release years and where to watch.',
  },
  '/watchlist': {
    title: 'My Watchlist — Films to Watch | FilmState',
    description: 'The pictures you mean to see, kept in one place and ready for tonight.',
  },
  '/about': {
    title: 'About FilmState — a cinema house for every screen',
    description: 'Why FilmState exists: one quiet place to decide what to watch, without the noise of a hundred recommendations.',
  },
  '/faq': {
    title: 'Film FAQ — Is It Free, Where to Watch & More | FilmState',
    description: 'How FilmState works, what it costs, where the film data comes from and how to keep a watchlist.',
  },
  '/privacy': {
    title: 'Privacy — FilmState',
    description: 'What FilmState stores, what it never stores, and how to have it removed.',
  },
  '/terms': {
    title: 'Terms of use — FilmState',
    description: 'The terms that cover using FilmState and the data it shows.',
  },
  '/accessibility': {
    title: 'Accessibility — FilmState',
    description: 'How FilmState is built to be read and used by everyone, and how to report a barrier.',
  },
  '/dmca': {
    title: 'DMCA & takedown requests — FilmState',
    description: 'How to file a copyright notice or takedown request with FilmState.',
  },
  '/contact': {
    title: 'Contact FilmState — Corrections, DMCA & Support',
    description: 'Corrections, takedown requests, bug reports and account questions — reach the people who keep the house.',
  },
};

const trim = (text, limit = 155) => {
  const clean = String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= limit) return clean;
  const cut = clean.slice(0, limit - 3);
  const space = cut.lastIndexOf(' ');
  return `${(space > limit - 55 ? cut.slice(0, space) : cut).replace(/[,.;:\s]+$/, '')}…`;
};

const escapeHtml = (value) =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const posterUrl = (file, size = 'w780') => (file ? `https://image.tmdb.org/t/p/${size}${file}` : null);
const norm = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const titleFromSlug = (slug) =>
  slug
    .replace(/-\d{4}$/, '')
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

async function tmdb(endpoint, params = {}) {
  if (!TMDB_KEY) throw new Error('no key');
  const url = new URL(`https://api.themoviedb.org/3${endpoint}`);
  for (const [k, v] of Object.entries({ language: 'en-US', include_adult: 'false', ...params })) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }
  const headers = { accept: 'application/json' };
  if (TMDB_KEY.startsWith('eyJ')) headers.Authorization = `Bearer ${TMDB_KEY}`;
  else url.searchParams.set('api_key', TMDB_KEY);

  const res = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`tmdb ${res.status}`);
  return res.json();
}

/** One route's own head: title, description, canonical, social tags, schema. */
function render(template, { title, description, route, image, jsonLd, body }) {
  const url = pageUrl(route);
  let html = template;

  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);

  const swap = (pattern, replacement) => {
    html = html.replace(pattern, replacement);
  };

  swap(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${escapeHtml(description)}" />`);
  swap(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${escapeHtml(title)}" />`);
  swap(/<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${escapeHtml(description)}" />`);
  swap(/<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`);
  swap(/<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${escapeHtml(title)}" />`);
  swap(/<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${escapeHtml(description)}" />`);
  swap(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`);

  if (image) {
    swap(/<meta property="og:image" content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${escapeHtml(image)}" />`);
    swap(/<meta name="twitter:image" content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${escapeHtml(image)}" />`);
  }

  if (jsonLd) {
    html = html.replace('</head>', `    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n  </head>`);
  }

  if (body) {
    // Printed for crawlers and for the instant before the app mounts; React
    // clears this the moment the first render lands.
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root"><div style="background:#000;color:#f4f4f5;font-family:system-ui,sans-serif;padding:32px;min-height:100vh">${body}</div></div>`,
    );
  }

  return html;
}

function write(route, html) {
  const clean = route.replace(/^\/|\/$/g, '');
  const dir = clean ? path.join(DIST, clean) : DIST;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

/** The film, show or person behind a deep link. */
async function detail(route) {
  const [, kind, slug] = route.match(/^\/(movie|tv|person)\/(.+)$/) || [];
  if (!kind) return null;

  const year = (slug.match(/-(\d{4})$/) || [])[1] || '';
  const name = titleFromSlug(slug);

  if (kind === 'person') {
    const found = await tmdb('/search/person', { query: slug.replace(/-+/g, ' ') });
    const match = (found.results || []).find((p) => norm(p.name) === norm(slug.replace(/-+/g, ' '))) || found.results?.[0];
    if (!match) throw new Error('not found');

    const person = await tmdb(`/person/${match.id}`);
    const personName = person.name || name;
    const description = trim(
      person.biography || `Every film and series ${personName} is credited on, with ratings and where to watch.`,
    );
    const image = posterUrl(person.profile_path, 'w500');

    return {
      title: `${personName} — Filmography, Films & TV | FilmState`,
      description,
      image,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: personName,
        description,
        url: `${SITE}${route}`,
        ...(image ? { image } : {}),
      },
      body: `<h1>${escapeHtml(personName)}</h1><p>${escapeHtml(description)}</p>`,
    };
  }

  const search = await tmdb(kind === 'tv' ? '/search/tv' : '/search/movie', {
    query: slug.replace(/-\d{4}$/, '').replace(/-+/g, ' '),
    ...(kind === 'tv' ? { first_air_date_year: year } : { primary_release_year: year }),
  });
  const wanted = slug.replace(/-\d{4}$/, '').replace(/-+/g, ' ');
  const results = search.results || [];
  const match = results.find((m) => norm(m.title || m.name) === norm(wanted)) || results[0];
  if (!match) throw new Error('not found');

  const data = await tmdb(kind === 'tv' ? `/tv/${match.id}` : `/movie/${match.id}`);
  const mediaTitle = data.title || data.name || name;
  const released = kind === 'tv' ? data.first_air_date : data.release_date;
  const mediaYear = String(released || year).slice(0, 4);
  const description = trim(
    data.overview || `${mediaTitle}${mediaYear ? ` (${mediaYear})` : ''}: cast, trailer, ratings and where to watch tonight.`,
  );
  const poster = posterUrl(data.poster_path, 'w500');
  const wide = posterUrl(data.backdrop_path, 'w1280') || poster;
  const rating = typeof data.vote_average === 'number' && data.vote_average > 0 ? Math.round(data.vote_average * 10) / 10 : null;
  const director = (data.credits?.crew || []).find((c) => c.job === 'Director')?.name;

  return {
    title: `${mediaTitle}${mediaYear ? ` (${mediaYear})` : ''} — Cast, Trailer & Where to Watch | FilmState`,
    description,
    image: wide,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': kind === 'tv' ? 'TVSeries' : 'Movie',
      name: mediaTitle,
      description,
      url: `${SITE}${route}`,
      ...(poster ? { image: [poster, wide] } : {}),
      ...(released ? { datePublished: released } : {}),
      ...(rating
        ? {
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: rating,
              bestRating: 10,
              ratingCount: data.vote_count || 1,
            },
          }
        : {}),
      ...(director ? { director: { '@type': 'Person', name: director } } : {}),
    },
    body:
      `<p>${kind === 'tv' ? 'Series' : 'Film'}${mediaYear ? ` · ${mediaYear}` : ''}${rating ? ` · ${rating}/10` : ''}</p>` +
      `<h1>${escapeHtml(mediaTitle)}</h1><p>${escapeHtml(description)}</p>`,
  };
}

/** Without a key the page still exists: its own address, a title from the slug. */
function fallback(route) {
  const [, kind, slug] = route.match(/^\/(movie|tv|person)\/(.+)$/) || [];
  if (!kind) return { title: 'FilmState', description: 'A cinema house for every screen.', route };
  const name = titleFromSlug(slug);
  const year = (slug.match(/-(\d{4})$/) || [])[1] || '';
  const label = `${name}${year ? ` (${year})` : ''}`;
  const description = `${label}: cast, trailer, ratings and where to watch tonight.`;
  return {
    route,
    title: `${label} — Cast, Trailer & Where to Watch | FilmState`,
    description,
    // A page with a head but an empty body is a thin page: it still says what
    // it is, even when the lookup behind it failed.
    body: `<h1>${escapeHtml(label)}</h1><p>${escapeHtml(description)}</p>`,
  };
}

async function build(route) {
  const fixed = FIXED[route];
  if (fixed) return { ...fixed, route };
  try {
    const resolved = await detail(route);
    return resolved ? { ...resolved, route } : { ...fallback(route) };
  } catch {
    return { ...fallback(route) };
  }
}

/** Sitemap entries must be the addresses the pages actually answer on. */
function rewriteSitemap() {
  const file = path.join(DIST, 'sitemap.xml');
  if (!fs.existsSync(file)) return;
  const xml = fs.readFileSync(file, 'utf8');
  const out = xml.replace(/<loc>([^<]+)<\/loc>/g, (m, loc) => `<loc>${pageUrl(loc.replace(SITE, ''))}</loc>`);
  fs.writeFileSync(file, out);
  console.log('sitemap rewritten with final addresses');
}

async function main() {
  // A query string is not a path: `/browse?genre=Action` would become a folder
  // literally named `browse?genre=Action`, which no request ever reaches and
  // which Windows cannot even check out. Those routes are served by the app
  // fallback instead.
  const routes = LOCS.map((loc) => loc.replace(SITE, '') || '/').filter((route) => !route.includes('?'));
  let written = 0;
  let enriched = 0;
  let cursor = 0;

  const worker = async () => {
    while (cursor < routes.length) {
      const route = routes[cursor++];
      const page = await build(route);
      if (page.jsonLd) enriched += 1;
      write(route, render(TEMPLATE, page));
      written += 1;
    }
  };

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  console.log(`prerendered ${written} of ${routes.length} routes (${enriched} with live film data)`);
  rewriteSitemap();
}

main().catch((error) => {
  // A failed page is a missing page, never a broken deploy.
  console.error('prerender failed:', error.message);
  process.exit(0);
});
