import { secrets } from 'base44:runtime';

const API = 'https://api.themoviedb.org/3';

const LISTS: Record<string, string> = {
  trending: '/trending/movie/week',
  popular: '/movie/popular',
  top_rated: '/movie/top_rated',
  now_playing: '/movie/now_playing',
  upcoming: '/movie/upcoming',
};

const SORTS = [
  'popularity.desc',
  'vote_average.desc',
  'primary_release_date.desc',
  'primary_release_date.asc',
  'revenue.desc',
  'vote_count.desc',
];

function trimMovie(m: any) {
  return {
    id: m.id,
    title: m.title || m.name || '',
    poster: m.poster_path || null,
    backdrop: m.backdrop_path || null,
    year: String(m.release_date || '').slice(0, 4),
    release: m.release_date || '',
    rating: typeof m.vote_average === 'number' && m.vote_average > 0 ? Math.round(m.vote_average * 10) / 10 : null,
    votes: m.vote_count || 0,
    overview: m.overview || '',
    genre_ids: m.genre_ids || [],
  };
}

function withPosters(list: any[]) {
  return list.filter((m) => m.poster).slice(0, 18);
}

// Anything TMDB returns — a film or a show — read into the one shape the
// theme's cards, rails and grids already understand.
function trimAny(m: any, type: string) {
  const isTv = type === 'tv';
  const date = isTv ? m.first_air_date : m.release_date;
  return {
    id: m.id,
    media_type: isTv ? 'tv' : 'movie',
    title: m.title || m.name || '',
    poster: m.poster_path || null,
    backdrop: m.backdrop_path || null,
    year: String(date || '').slice(0, 4),
    release: date || '',
    rating: typeof m.vote_average === 'number' && m.vote_average > 0 ? Math.round(m.vote_average * 10) / 10 : null,
    votes: m.vote_count || 0,
    overview: m.overview || '',
    genre_ids: m.genre_ids || [],
  };
}

function rankVideo(v: any) {
  const type = v.type === 'Trailer' ? 0 : v.type === 'Teaser' ? 1 : v.type === 'Clip' ? 2 : 3;
  const english = v.iso_639_1 === 'en' || v.iso_639_1 === 'xx' ? 0 : 1;
  return type * 10 + (v.official ? 0 : 2) + english;
}

// Every YouTube trailer a title has, best first. Owners switch embedding off
// on many of them, so the first one that actually accepts an embed wins and the
// rest stay available as fallbacks.
function trailerKeysOf(videos: any[] = []): string[] {
  return [...new Set(
    videos
      .filter((v: any) => v.site === 'YouTube' && v.key && ['Trailer', 'Teaser', 'Clip'].includes(v.type))
      .sort((a: any, b: any) => rankVideo(a) - rankVideo(b))
      .map((v: any) => v.key),
  )].slice(0, 6);
}

async function acceptsEmbed(key: string) {
  try {
    const probe = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${key}`)}`,
      { signal: AbortSignal.timeout(4000) },
    );
    return probe.ok;
  } catch {
    return false;
  }
}

async function pickTrailer(keys: string[]) {
  if (!keys.length) return null;
  const checks = await Promise.all(keys.slice(0, 4).map(acceptsEmbed));
  const firstPlayable = checks.findIndex(Boolean);
  return firstPlayable >= 0 ? keys[firstPlayable] : keys[0];
}

// The legal services carrying a title where the room lives, in one flat list
function topProviders(data: any) {
  const region = data['watch/providers']?.results?.BD || data['watch/providers']?.results?.US || null;
  if (!region) return [];
  const seen = new Set<number>();
  return [...(region.flatrate || []), ...(region.free || []), ...(region.rent || [])]
    .filter((p: any) => {
      if (seen.has(p.provider_id)) return false;
      seen.add(p.provider_id);
      return true;
    })
    .slice(0, 6)
    .map((p: any) => ({ name: p.provider_name, logo: p.logo_path || null }));
}

// Age certificates, read country by country: the priority markets first, then
// whatever else TMDB knows, so a film always carries the stamp it opens under
const REGION_PRIORITY = ['US', 'GB', 'IN', 'BD', 'CA', 'AU', 'DE', 'FR'];
const RELEASE_TYPES: Record<number, string> = {
  1: 'Premiere',
  2: 'Limited',
  3: 'Theatrical',
  4: 'Digital',
  5: 'Physical',
  6: 'TV',
};

function certificatesOf(releaseDates: any) {
  const byCountry = new Map<string, string>();
  (releaseDates?.results || []).forEach((entry: any) => {
    const certificate = (entry.release_dates || []).find((d: any) => d.certification)?.certification;
    if (certificate) byCountry.set(entry.iso_3166_1, String(certificate).trim());
  });
  const codes = [
    ...REGION_PRIORITY.filter((code) => byCountry.has(code)),
    ...[...byCountry.keys()].filter((code) => !REGION_PRIORITY.includes(code)),
  ];
  return codes.slice(0, 8).map((code) => ({ code, certification: byCountry.get(code) as string }));
}

function regionalReleases(releaseDates: any) {
  const earliest = new Map<string, { code: string; date: string; type: string }>();
  (releaseDates?.results || []).forEach((entry: any) => {
    (entry.release_dates || []).forEach((d: any) => {
      if (!d.release_date) return;
      const date = String(d.release_date).slice(0, 10);
      const current = earliest.get(entry.iso_3166_1);
      if (current && current.date <= date) return;
      earliest.set(entry.iso_3166_1, { code: entry.iso_3166_1, date, type: RELEASE_TYPES[d.type] || 'Release' });
    });
  });
  return [...earliest.values()].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 12);
}

function ratingsOf(contentRatings: any) {
  const byCountry = new Map<string, string>();
  (contentRatings?.results || [])
    .filter((r: any) => r.rating)
    .forEach((r: any) => byCountry.set(r.iso_3166_1, String(r.rating).trim()));
  const codes = [
    ...REGION_PRIORITY.filter((code) => byCountry.has(code)),
    ...[...byCountry.keys()].filter((code) => !REGION_PRIORITY.includes(code)),
  ];
  return codes.slice(0, 8).map((code) => ({ code, certification: byCountry.get(code) as string }));
}

// ── key ring ─────────────────────────────────────────────────────────────
// Three keys, tried in order, so one revoked or rate-limited key never takes
// the site down. The last key that worked is tried first next time, and a key
// that just failed is skipped for a few minutes instead of being retried on
// every single request.
const KEY_NAMES = ['TMDB_KEY_1', 'TMDB_KEY_2', 'TMDB_KEY_3'];
const COOLDOWN_MS = 5 * 60 * 1000;
const cooldownUntil = new Map<string, number>();
const lastGood = { name: '' };

function keyRing(): { name: string; value: string }[] {
  const configured = KEY_NAMES
    .map((name) => ({ name, value: String(secrets.get(name) || '') }))
    .filter((k) => k.value);

  // Older deployments hold a single key; keep working without a rename.
  if (!configured.length) {
    const single = String(secrets.get('TMDB_API_KEY') || '');
    if (single) configured.push({ name: 'TMDB_API_KEY', value: single });
  }

  const now = Date.now();
  const healthy = configured.filter((k) => (cooldownUntil.get(k.name) || 0) <= now);
  const cooling = configured.filter((k) => (cooldownUntil.get(k.name) || 0) > now);
  const preferred = healthy.find((k) => k.name === lastGood.name);

  // If every key is cooling down, still try them rather than failing the page.
  return [
    ...(preferred ? [preferred] : []),
    ...healthy.filter((k) => k !== preferred),
    ...cooling,
  ];
}

export default async function (req: Request): Promise<Response> {
  try {
    // Film metadata is public reading: the house is open to visitors without an
    // account, so this proxy answers them too. It holds no user data, and the
    // API key stays here on the server either way.
    const body = await req.json().catch(() => ({}));
    const action = body.action;
    const page = Math.min(Math.max(Number(body.page) || 1, 1), 20);

    if (!keyRing().length) {
      return Response.json({ error: 'No TMDB key is set' }, { status: 500 });
    }

    const call = async (path: string, params: Record<string, any> = {}) => {
      const base = new URL(API + path);
      base.searchParams.set('language', 'en-US');
      base.searchParams.set('include_adult', 'false');
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== '') base.searchParams.set(k, String(v));
      }

      let lastError: unknown = null;

      for (const candidate of keyRing()) {
        const url = new URL(base.toString());
        const headers: Record<string, string> = { accept: 'application/json' };
        // v3 keys ride in the query string, v4 bearer tokens in the header.
        if (candidate.value.startsWith('eyJ')) headers.Authorization = `Bearer ${candidate.value}`;
        else url.searchParams.set('api_key', candidate.value);

        let res: Response;
        try {
          res = await fetch(url.toString(), { headers, signal: AbortSignal.timeout(12000) });
        } catch (error) {
          cooldownUntil.set(candidate.name, Date.now() + COOLDOWN_MS);
          lastError = error;
          continue;
        }

        if (res.ok) {
          lastGood.name = candidate.name;
          cooldownUntil.delete(candidate.name);
          return res.json();
        }

        // Revoked key or spent quota: this key's problem, move to the next one.
        if (res.status === 401 || res.status === 403 || res.status === 429) {
          cooldownUntil.set(candidate.name, Date.now() + COOLDOWN_MS);
          lastError = new Error(`TMDB request failed (${res.status})`);
          continue;
        }

        // Anything else is about the request, not the key.
        throw new Error(`TMDB request failed (${res.status})`);
      }

      throw lastError instanceof Error ? lastError : new Error('TMDB request failed');
    };

    if (action === 'home') {
      const [trending, nowPlaying, topRated, upcoming, popular, mostViewed, genres] = await Promise.all([
        call(LISTS.trending, { page: 1 }),
        call(LISTS.now_playing, { page: 1 }),
        call(LISTS.top_rated, { page: 1 }),
        call(LISTS.upcoming, { page: 1 }),
        call(LISTS.popular, { page: 1 }),
        call('/discover/movie', { page: 1, sort_by: 'revenue.desc', 'vote_count.gte': 500 }),
        call('/genre/movie/list'),
      ]);
      return Response.json({
        trending: withPosters((trending.results || []).map(trimMovie)),
        now_playing: withPosters((nowPlaying.results || []).map(trimMovie)),
        top_rated: withPosters((topRated.results || []).map(trimMovie)),
        upcoming: withPosters((upcoming.results || []).map(trimMovie)),
        popular: withPosters((popular.results || []).map(trimMovie)),
        most_viewed: withPosters((mostViewed.results || []).map(trimMovie)),
        genres: genres.genres || [],
      });
    }

    if (action === 'genres') {
      const [movies, shows] = await Promise.all([call('/genre/movie/list'), call('/genre/tv/list')]);
      return Response.json({ genres: movies.genres || [], tv_genres: shows.genres || [] });
    }

    if (action === 'providers') {
      // The services the room can actually point at, in TMDB's own priority
      // order. Some regions carry no provider data at all, so the list falls
      // back to the US catalogue and says which region it is.
      let region = String(body.region || 'BD').toUpperCase().slice(0, 2);
      let data = await call('/watch/providers/movie', { watch_region: region });
      if (!(data.results || []).length && region !== 'US') {
        region = 'US';
        data = await call('/watch/providers/movie', { watch_region: region });
      }
      return Response.json({
        region,
        items: (data.results || []).slice(0, 14).map((p: any) => ({
          id: p.provider_id,
          name: p.provider_name,
          logo: p.logo_path || null,
        })),
      });
    }

    if (action === 'list') {
      // "Most watched" is a discover sort rather than one of TMDB's own lists
      const mostViewed = body.list === 'most_viewed';
      const list = LISTS[body.list];
      if (!mostViewed && !list) return Response.json({ error: 'Unknown list' }, { status: 400 });
      const data = mostViewed
        ? await call('/discover/movie', { page, sort_by: 'revenue.desc', 'vote_count.gte': 500 })
        : await call(list, { page });
      return Response.json({
        items: (data.results || []).map(trimMovie).filter((m: any) => m.poster),
        page,
        total_pages: data.total_pages || 1,
      });
    }

    if (action === 'discover') {
      // One advanced filter for both rooms: a film or a show, narrowed by year,
      // score, length, language, country, service on offer, or a keyword
      const media = body.media === 'tv' ? 'tv' : 'movie';
      const genre = Number(body.genre) || 0;
      let sort = SORTS.includes(body.sort) ? body.sort : SORTS[0];
      if (media === 'tv' && sort === 'primary_release_date.desc') sort = 'first_air_date.desc';
      if (media === 'tv' && sort === 'revenue.desc') sort = 'popularity.desc';

      const minRating = Number(body.minRating) || 0;
      const params: Record<string, any> = {
        page,
        sort_by: sort,
        with_genres: genre || undefined,
        'vote_average.gte': minRating || undefined,
        'vote_count.gte': minRating ? 100 : sort === 'vote_average.desc' ? 250 : undefined,
        'with_runtime.lte': Number(body.runtimeMax) || undefined,
        with_original_language: body.language || undefined,
        with_origin_country: body.country || undefined,
        with_watch_providers: body.provider || undefined,
        watch_region: body.provider ? (body.region || 'US') : undefined,
        with_keywords: body.keyword || undefined,
      };

      const yearFrom = Number(body.yearFrom) || 0;
      const yearTo = Number(body.yearTo) || 0;
      if (yearFrom || yearTo) {
        const from = yearFrom ? `${yearFrom}-01-01` : undefined;
        const to = yearTo ? `${yearTo}-12-31` : undefined;
        if (media === 'tv') {
          params['first_air_date.gte'] = from;
          params['first_air_date.lte'] = to;
        } else {
          params['primary_release_date.gte'] = from;
          params['primary_release_date.lte'] = to;
        }
      }

      const data = await call(`/discover/${media}`, params);
      return Response.json({
        items: (data.results || []).map((m: any) => trimAny(m, media)).filter((m: any) => m.poster),
        page,
        total_pages: Math.min(data.total_pages || 1, 20),
      });
    }

    if (action === 'searchAll') {
      // One field for the whole house: films, shows and the people in them
      const query = String(body.query || '').trim().slice(0, 80);
      if (!query) return Response.json({ items: [], page: 1, total_pages: 0 });
      const data = await call('/search/multi', { query, page });
      const items = (data.results || [])
        .map((r: any) => {
          if (r.media_type === 'person') {
            if (!r.profile_path) return null;
            return {
              id: r.id,
              media_type: 'person',
              title: r.name || '',
              profile: r.profile_path,
              department: r.known_for_department || '',
              known_for: (r.known_for || [])
                .map((k: any) => k.title || k.name)
                .filter(Boolean)
                .slice(0, 2),
            };
          }
          const item = trimAny(r, r.media_type === 'tv' ? 'tv' : 'movie');
          return item.poster ? item : null;
        })
        .filter(Boolean);
      return Response.json({ items, page, total_pages: Math.min(data.total_pages || 1, 20) });
    }

    if (action === 'trending') {
      const media = ['all', 'movie', 'tv'].includes(body.media) ? body.media : 'all';
      const window = body.window === 'day' ? 'day' : 'week';
      const data = await call(`/trending/${media}/${window}`, { page });
      return Response.json({
        items: (data.results || [])
          .map((r: any) => trimAny(r, r.media_type === 'tv' ? 'tv' : 'movie'))
          .filter((m: any) => m.poster),
        page,
        total_pages: Math.min(data.total_pages || 1, 20),
      });
    }

    if (action === 'calendar') {
      // What is arriving, week by week, newest date first
      const from = String(body.from || '').slice(0, 10);
      const to = String(body.to || '').slice(0, 10);
      if (!from || !to) return Response.json({ error: 'from and to are required' }, { status: 400 });
      const data = await call('/discover/movie', {
        page,
        sort_by: 'primary_release_date.asc',
        'primary_release_date.gte': from,
        'primary_release_date.lte': to,
        with_release_type: '2|3',
      });
      return Response.json({
        items: (data.results || [])
          .map((m: any) => trimAny(m, 'movie'))
          .filter((m: any) => m.poster && m.release),
        page,
        total_pages: Math.min(data.total_pages || 1, 20),
      });
    }

    if (action === 'keyword') {
      // A mood as a page: every film TMDB files under one keyword
      const raw = String(body.slug || body.query || '')
        .trim()
        .toLowerCase()
        .replace(/-+/g, ' ')
        .slice(0, 60);
      if (!raw) return Response.json({ keyword: '', items: [], page: 1, total_pages: 0 });
      const norm = (value: string) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const found = await call('/search/keyword', { query: raw });
      const match =
        (found.results || []).find((k: any) => norm(k.name) === norm(raw)) || (found.results || [])[0];
      if (!match) return Response.json({ keyword: raw, items: [], page: 1, total_pages: 0 });
      const data = await call('/discover/movie', {
        page,
        with_keywords: match.id,
        sort_by: 'popularity.desc',
        'vote_count.gte': 20,
      });
      return Response.json({
        keyword: match.name,
        items: (data.results || []).map((m: any) => trimAny(m, 'movie')).filter((m: any) => m.poster),
        page,
        total_pages: Math.min(data.total_pages || 1, 20),
      });
    }

    if (action === 'collection') {
      // A franchise, in the order it was released
      let id = Number(body.id);
      if (!Number.isFinite(id) || id <= 0) {
        const raw = String(body.slug || '').trim().toLowerCase();
        const name = raw.replace(/-+/g, ' ').trim();
        if (!name) return Response.json({ error: 'slug is required' }, { status: 400 });
        const norm = (value: string) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const search = await call('/search/collection', { query: name });
        const results = search.results || [];
        const match = results.find((c: any) => norm(c.name) === norm(name)) || results[0];
        if (!match) return Response.json({ error: 'Not found' }, { status: 404 });
        id = match.id;
      }
      const data = await call(`/collection/${id}`);
      return Response.json({
        collection: {
          id: data.id,
          name: data.name || '',
          overview: data.overview || '',
          poster: data.poster_path || null,
          backdrop: data.backdrop_path || null,
        },
        parts: (data.parts || [])
          .map((m: any) => trimAny(m, 'movie'))
          .filter((m: any) => m.poster)
          .sort((a: any, b: any) => String(a.release || '9999').localeCompare(String(b.release || '9999'))),
      });
    }

    if (action === 'tvHome') {
      const [trending, topRated, onAir, popular, genres] = await Promise.all([
        call('/trending/tv/week', { page: 1 }),
        call('/tv/top_rated', { page: 1 }),
        call('/tv/on_the_air', { page: 1 }),
        call('/tv/popular', { page: 1 }),
        call('/genre/tv/list'),
      ]);
      const shows = (list: any[]) =>
        withPosters((list || []).map((m: any) => trimAny(m, 'tv')));
      return Response.json({
        trending: shows(trending.results),
        top_rated: shows(topRated.results),
        on_air: shows(onAir.results),
        popular: shows(popular.results),
        genres: genres.genres || [],
      });
    }

    if (action === 'tvDetails') {
      // Shows are addressed by name the way films are addressed by title
      let id = Number(body.id);
      if (!Number.isFinite(id) || id <= 0) {
        const raw = String(body.slug || '').trim().toLowerCase();
        if (!raw) return Response.json({ error: 'slug is required' }, { status: 400 });
        const yearMatch = raw.match(/-(\d{4})$/);
        const year = yearMatch ? yearMatch[1] : '';
        const name = (year ? raw.slice(0, raw.length - 5) : raw).replace(/-+/g, ' ').trim();
        if (!name) return Response.json({ error: 'slug is required' }, { status: 400 });
        const norm = (value: string) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const search = await call('/search/tv', {
          query: name,
          first_air_date_year: year || undefined,
        });
        const results = (search.results || []).filter((s: any) => s.id);
        const match = results.find((s: any) => norm(s.name) === norm(name)) || results[0];
        if (!match) return Response.json({ error: 'Not found' }, { status: 404 });
        id = match.id;
      }

      const data = await call(`/tv/${id}`, {
        append_to_response: 'credits,videos,recommendations,watch/providers,keywords,content_ratings',
      });
      const certificates = ratingsOf(data.content_ratings);

      return Response.json({
        show: {
          ...trimAny(data, 'tv'),
          tagline: data.tagline || '',
          runtime: data.episode_run_time?.[0] || data.last_episode_to_air?.runtime || null,
          genres: (data.genres || []).map((g: any) => g.name),
          language: data.original_language || '',
          status: data.status || '',
          type: data.type || '',
          first_air: data.first_air_date || '',
          last_air: data.last_air_date || '',
          seasons_count: data.number_of_seasons || 0,
          episodes_count: data.number_of_episodes || 0,
          in_production: !!data.in_production,
          countries: (data.origin_country || []).join(', '),
          networks: (data.networks || []).slice(0, 3).map((n: any) => ({ name: n.name, logo: n.logo_path || null })),
          created_by: (data.created_by || []).map((c: any) => c.name).slice(0, 3),
          certification: certificates[0]?.certification || '',
          certifications: certificates,
        },
        cast: (data.credits?.cast || []).slice(0, 12).map((c: any) => ({
          id: c.id,
          name: c.name,
          character: c.character || '',
          profile: c.profile_path || null,
        })),
        trailer: await pickTrailer(trailerKeysOf(data.videos?.results)),
        seasons: (data.seasons || [])
          .filter((s: any) => s.season_number > 0)
          .map((s: any) => ({
            number: s.season_number,
            name: s.name || `Season ${s.season_number}`,
            episodes: s.episode_count || 0,
            air_date: s.air_date || '',
            poster: s.poster_path || null,
            overview: s.overview || '',
          })),
        recommendations: (data.recommendations?.results || [])
          .map((m: any) => trimAny(m, 'tv'))
          .filter((m: any) => m.poster)
          .slice(0, 12),
        keywords: (data.keywords?.results || []).map((k: any) => k.name).slice(0, 10),
        providers: topProviders(data),
      });
    }

    if (action === 'season') {
      const id = Number(body.id);
      const season = Number(body.season) || 1;
      if (!Number.isFinite(id) || id <= 0) return Response.json({ error: 'id is required' }, { status: 400 });
      const data = await call(`/tv/${id}/season/${season}`);
      return Response.json({
        episodes: (data.episodes || []).map((e: any) => ({
          number: e.episode_number,
          name: e.name || `Episode ${e.episode_number}`,
          overview: e.overview || '',
          air_date: e.air_date || '',
          runtime: e.runtime || null,
          rating: e.vote_average ? Math.round(e.vote_average * 10) / 10 : null,
          still: e.still_path || null,
        })),
      });
    }

    if (action === 'search') {
      const query = String(body.query || '').trim().slice(0, 80);
      if (!query) return Response.json({ items: [], page: 1, total_pages: 0 });
      const data = await call('/search/movie', { query, page });
      return Response.json({
        items: (data.results || []).map(trimMovie).filter((m: any) => m.poster),
        page,
        total_pages: data.total_pages || 1,
      });
    }

    if (action === 'details') {
      // A film is addressed by its title, not its id: /movie/the-dark-knight-2008
      let id = Number(body.id);
      if (!Number.isFinite(id) || id <= 0) {
        const raw = String(body.slug || '').trim().toLowerCase();
        if (!raw) return Response.json({ error: 'slug is required' }, { status: 400 });
        const yearMatch = raw.match(/-(\d{4})$/);
        const year = yearMatch ? yearMatch[1] : '';
        const title = (year ? raw.slice(0, raw.length - 5) : raw).replace(/-+/g, ' ').trim();
        if (!title) return Response.json({ error: 'slug is required' }, { status: 400 });
        const search = await call('/search/movie', {
          query: title,
          primary_release_year: year,
          include_adult: 'false',
        });
        const norm = (value: string) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const results = (search.results || []).filter((m: any) => m.id);
        const match = results.find((m: any) => norm(m.title) === norm(title)) || results[0];
        if (!match) return Response.json({ error: 'Not found' }, { status: 404 });
        id = match.id;
      }
      const data = await call(`/movie/${id}`, {
        append_to_response: 'credits,videos,similar,recommendations,watch/providers,reviews,keywords,release_dates',
      });
      const certificates = certificatesOf(data.release_dates);
      const videos = data.videos?.results || [];
      const trailerKeys = trailerKeysOf(videos);
      const trailer = await pickTrailer(trailerKeys);
      const providers = topProviders(data);

      // "More from the same reel" reads relevance against the clock: TMDB's own
      // neighbours come first, but only the recent ones, then films in the same
      // vein made in the last few years — never the 1990s shelf the old similar
      // list drifted onto. Older neighbours top the pool up, newest first.
      const year = new Date().getFullYear();
      const recentFloor = `${year - 10}-01-01`;
      const isRecent = (m: any) => String(m.release_date || '') >= recentFloor;
      const byReleaseDesc = (a: any, b: any) => String(b.release_date || '').localeCompare(String(a.release_date || ''));
      const genreIds = (data.genres || []).map((g: any) => g.id).slice(0, 2);

      const fresh = genreIds.length
        ? await call('/discover/movie', {
            page: 1,
            sort_by: 'popularity.desc',
            with_genres: genreIds.join(','),
            'primary_release_date.gte': `${year - 5}-01-01`,
            'primary_release_date.lte': new Date().toISOString().slice(0, 10),
            'vote_count.gte': 150,
            'vote_average.gte': 6.5,
          }).catch(() => ({ results: [] }))
        : { results: [] };

      const recommendations = data.recommendations?.results || [];
      const seenIds = new Set<number>([data.id]);
      const related: any[] = [];
      const collect = (m: any) => {
        if (!m || !m.poster_path || seenIds.has(m.id)) return;
        seenIds.add(m.id);
        related.push(trimMovie(m));
      };

      recommendations.filter(isRecent).sort(byReleaseDesc).forEach(collect);
      (fresh.results || []).forEach(collect);
      [...recommendations].sort(byReleaseDesc).forEach(collect);
      [...(data.similar?.results || [])].sort(byReleaseDesc).forEach(collect);

      return Response.json({
        movie: {
          ...trimMovie(data),
          tagline: data.tagline || '',
          runtime: data.runtime || null,
          genres: (data.genres || []).map((g: any) => g.name),
          language: data.original_language || '',
          status: data.status || '',
        },
        director: (data.credits?.crew || []).find((c: any) => c.job === 'Director')?.name || null,
        cast: (data.credits?.cast || []).slice(0, 12).map((c: any) => ({
          id: c.id,
          name: c.name,
          character: c.character || '',
          profile: c.profile_path || null,
        })),
        trailer,
        trailer_keys: trailerKeys,
        writers: [...new Set(
          (data.credits?.crew || [])
            .filter((c: any) => ['Writer', 'Screenplay', 'Story'].includes(c.job))
            .map((c: any) => c.name),
        )].slice(0, 3),
        countries: (data.production_countries || []).map((c: any) => c.name),
        budget: data.budget || 0,
        revenue: data.revenue || 0,
        original_title: data.original_title || '',
        certification: certificates[0]?.certification || '',
        certifications: certificates,
        release_dates: regionalReleases(data.release_dates),
        spoken_languages: (data.spoken_languages || []).map((l: any) => l.english_name || l.name),
        keywords: (data.keywords?.keywords || []).map((k: any) => k.name).slice(0, 10),
        companies: (data.production_companies || [])
          .filter((c: any) => c.logo_path)
          .map((c: any) => ({ name: c.name, logo: c.logo_path }))
          .slice(0, 6),
        reviews: (data.reviews?.results || [])
          .filter((r: any) => r.content)
          .slice(0, 3)
          .map((r: any) => ({
            id: r.id,
            author: r.author_details?.username || r.author || 'Anonymous',
            rating: r.author_details?.rating || null,
            content: String(r.content).replace(/\s+/g, ' ').slice(0, 700),
            url: r.url || null,
          })),
        similar: related.slice(0, 12),
        collection: data.belongs_to_collection
          ? {
              id: data.belongs_to_collection.id,
              name: data.belongs_to_collection.name,
              poster: data.belongs_to_collection.poster_path || null,
            }
          : null,
        providers,
      });
    }

    if (action === 'person') {
      // People are addressed by their name too: /person/robert-pattinson
      let id = Number(body.id);
      if (!Number.isFinite(id) || id <= 0) {
        const raw = String(body.slug || '').trim().toLowerCase();
        if (!raw) return Response.json({ error: 'slug is required' }, { status: 400 });
        const name = raw.replace(/-+/g, ' ').trim();
        const search = await call('/search/person', { query: name, include_adult: 'false' });
        const norm = (value: string) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const results = (search.results || []).filter((p: any) => p.id);
        const match = results.find((p: any) => norm(p.name) === norm(name)) || results[0];
        if (!match) return Response.json({ error: 'Not found' }, { status: 404 });
        id = match.id;
      }

      const data = await call(`/person/${id}`, { append_to_response: 'combined_credits,external_ids' });

      const credit = (c: any) => ({
        id: c.id,
        title: c.title || c.name || '',
        poster: c.poster_path || null,
        backdrop: c.backdrop_path || null,
        year: String(c.release_date || '').slice(0, 4),
        release: c.release_date || '',
        rating: typeof c.vote_average === 'number' && c.vote_average > 0 ? Math.round(c.vote_average * 10) / 10 : null,
        votes: c.vote_count || 0,
        character: c.character || '',
        job: c.job || '',
      });

      // One record per film, whatever role they held in it
      const dedupe = (list: any[]) => {
        const seen = new Set<number>();
        return list.filter((c: any) => {
          if (!c.id || seen.has(c.id)) return false;
          seen.add(c.id);
          return true;
        });
      };

      const allCast = dedupe(
        (data.combined_credits?.cast || []).filter((c: any) => c.media_type === 'movie' && c.poster_path),
      )
        .map(credit)
        .sort((a: any, b: any) => String(b.release).localeCompare(String(a.release)));

      const allCrew = dedupe(
        (data.combined_credits?.crew || []).filter(
          (c: any) => c.media_type === 'movie' && ['Director', 'Writer', 'Screenplay', 'Story'].includes(c.job),
        ),
      )
        .map(credit)
        .sort((a: any, b: any) => String(b.release).localeCompare(String(a.release)));

      // Television sits on the same record, dated by its first airing. Talk-show
      // and red-carpet appearances are credited as "Self": they are not roles.
      const allTv = dedupe(
        (data.combined_credits?.cast || []).filter(
          (c: any) => c.media_type === 'tv' && c.name && !/^self\b/i.test(String(c.character || '')),
        ),
      )
        .map((c: any) => ({
          id: c.id,
          title: c.name || '',
          year: String(c.first_air_date || '').slice(0, 4),
          release: c.first_air_date || '',
          rating: typeof c.vote_average === 'number' && c.vote_average > 0 ? Math.round(c.vote_average * 10) / 10 : null,
          character: c.character || '',
          episodes: c.episode_count || null,
        }))
        .sort((a: any, b: any) => String(b.release).localeCompare(String(a.release)));

      const credits = allCast.slice(0, 80);
      const crew = allCrew.slice(0, 30);
      const tv = allTv.slice(0, 30);

      // How long the career runs, and how much of it there is
      const years = [...allCast, ...allCrew]
        .map((f: any) => Number(f.year))
        .filter((y: number) => y > 1900);
      const active = years.length ? { from: Math.min(...years), to: Math.max(...years) } : null;
      const totals = { films: allCast.length, crew: allCrew.length, tv: allTv.length };

      // What they are best known for: their own films, the ones most people
      // have seen — a director's work counts as much as an actor's
      const knownSeen = new Set<number>();
      const knownFor = [...allCrew, ...allCast]
        .filter((c: any) => {
          if (!c.poster || knownSeen.has(c.id)) return false;
          knownSeen.add(c.id);
          return true;
        })
        .sort((a: any, b: any) => b.votes - a.votes)
        .slice(0, 6)
        .sort((a: any, b: any) => String(b.release).localeCompare(String(a.release)));

      return Response.json({
        person: {
          id: data.id,
          name: data.name || '',
          profile: data.profile_path || null,
          department: data.known_for_department || '',
          birthday: data.birthday || null,
          deathday: data.deathday || null,
          place_of_birth: data.place_of_birth || '',
          biography: String(data.biography || '').replace(/\s+/g, ' ').slice(0, 2400),
          also_known_as: (data.also_known_as || []).slice(0, 3),
          socials: {
            instagram: data.external_ids?.instagram_id || null,
            twitter: data.external_ids?.twitter_id || null,
            facebook: data.external_ids?.facebook_id || null,
            imdb: data.external_ids?.imdb_id || null,
          },
        },
        credits,
        crew,
        tv,
        totals,
        active,
        known_for: knownFor,
      });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}