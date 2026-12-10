import { backdropUrl, posterUrl } from '@/lib/tmdb';

// Genres the filter row offers, in the order the room shows them
export const GENRE_TAGS = ['Action', 'Comedy', 'Drama', 'Thriller', 'Romance', 'Science Fiction', 'Horror', 'Animation'];

/**
 * TMDB film → the shape the theme's cards, carousel and grid read: a wide
 * cinematic still as the cover, genre names for the caption and the filter.
 */
export function toMovieItem(movie, genresById = {}) {
  const names = (movie.genre_ids || []).map((id) => genresById[id]).filter(Boolean);
  return {
    id: movie.id,
    title: movie.title,
    media_type: movie.media_type || 'movie',
    category: 'Movies',
    cover_art_url: backdropUrl(movie.backdrop, 'w780') || posterUrl(movie.poster, 'w500'),
    // Grid cards are small, so they take the light still instead of the large one
    thumb_url: backdropUrl(movie.backdrop, 'w300') || posterUrl(movie.poster, 'w342'),
    backdrop_url: backdropUrl(movie.backdrop, 'w1280'),
    poster_url: posterUrl(movie.poster, 'w500'),
    poster_path: movie.poster || '',
    backdrop_path: movie.backdrop || '',
    year: movie.year || '',
    release: movie.release || '',
    rating: movie.rating,
    overview: movie.overview || '',
    genre_ids: movie.genre_ids || [],
    genre: names[0] || '',
    genre_names: names,
    length: '',
  };
}

export const genresById = (genres = []) => {
  const map = {};
  genres.forEach((g) => { map[g.id] = g.name; });
  return map;
};

export const genreIdByName = (genres = []) => {
  const map = {};
  genres.forEach((g) => { map[g.name] = g.id; });
  return map;
};

// The record the watchlist stores for a card
export const watchlistPayload = (item) => ({
  id: item.id,
  media_type: item.media_type || 'movie',
  title: item.title,
  poster: item.poster_path,
  backdrop: item.backdrop_path,
  year: item.year,
  rating: item.rating,
  overview: item.overview,
});