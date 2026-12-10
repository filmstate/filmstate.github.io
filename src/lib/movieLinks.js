// Every film is addressed by its title, never by a database id: the route, the
// share link and the MovieState page all read the same slug.
const BASE = 'https://movie-state.pages.dev';

export function movieSlug(movie) {
  const name = String(movie?.title || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const year = String(movie?.year || movie?.release || '').slice(0, 4);
  return year ? `${name}-${year}` : name;
}

/** The film's page in this house, e.g. /movie/the-dark-knight-2008 */
export function moviePath(movie) {
  return `/movie/${movieSlug(movie)}`;
}

export function movieStatePage(movie) {
  const slug = movieSlug(movie);
  return slug ? `${BASE}/movie/${slug}/` : BASE;
}

export function youtubeTrailerSearch(movie) {
  const query = [movie?.title, movie?.year, 'official trailer'].filter(Boolean).join(' ');
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}