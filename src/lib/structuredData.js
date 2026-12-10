/**
 * The page's own meaning, written for search engines: a film as a Movie, a
 * show as a TVSeries, a person as a Person, and every page's place in the site
 * as a BreadcrumbList. Undefined values drop out of the JSON on their own, so a
 * title with no certificate simply carries no contentRating.
 */

const origin = () => (typeof window === 'undefined' ? '' : window.location.origin);
const abs = (path) => (path ? `${origin()}${path}` : undefined);

export function breadcrumbSchema(trail = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      ...(item.to ? { item: abs(item.to) } : {}),
    })),
  };
}

export function movieSchema({ movie, data, path, image }) {
  if (!movie) return null;
  const cast = (data?.cast || []).slice(0, 8);
  return {
    '@context': 'https://schema.org',
    '@type': 'Movie',
    name: movie.title,
    url: abs(path),
    image: image || undefined,
    description: movie.overview || undefined,
    datePublished: movie.release || undefined,
    genre: movie.genres?.length ? movie.genres : undefined,
    contentRating: data?.certification || undefined,
    director: data?.director ? { '@type': 'Person', name: data.director } : undefined,
    actor: cast.length ? cast.map((c) => ({ '@type': 'Person', name: c.name })) : undefined,
    aggregateRating:
      movie.rating && movie.votes
        ? {
            '@type': 'AggregateRating',
            ratingValue: Number(movie.rating.toFixed(1)),
            ratingCount: movie.votes,
            bestRating: 10,
            worstRating: 1,
          }
        : undefined,
  };
}

export function tvSchema({ show, data, path, image }) {
  if (!show) return null;
  const cast = (data?.cast || []).slice(0, 8);
  return {
    '@context': 'https://schema.org',
    '@type': 'TVSeries',
    name: show.title,
    url: abs(path),
    image: image || undefined,
    description: show.overview || undefined,
    datePublished: show.first_air || undefined,
    genre: show.genres?.length ? show.genres : undefined,
    contentRating: data?.certification || undefined,
    numberOfSeasons: show.seasons_count || undefined,
    numberOfEpisodes: show.episodes_count || undefined,
    actor: cast.length ? cast.map((c) => ({ '@type': 'Person', name: c.name })) : undefined,
    aggregateRating:
      show.rating && show.votes
        ? {
            '@type': 'AggregateRating',
            ratingValue: Number(show.rating.toFixed(1)),
            ratingCount: show.votes,
            bestRating: 10,
            worstRating: 1,
          }
        : undefined,
  };
}

export function personSchema({ person, path, image }) {
  if (!person) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: person.name,
    url: abs(path),
    image: image || undefined,
    description: person.biography ? person.biography.slice(0, 300) : undefined,
    jobTitle: 'Actor',
  };
}