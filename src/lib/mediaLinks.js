import { moviePath } from '@/lib/movieLinks';

// Everything in the house is addressed by its name, never by a database id:
// a film by its title, a show by its name, a franchise by its own title.
const slugify = (value) =>
  String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export function tvSlug(show) {
  const name = slugify(show?.title || show?.name);
  const year = String(show?.year || show?.first_air || '').slice(0, 4);
  if (!name) return '';
  return year ? `${name}-${year}` : name;
}

/** The show's page in this house, e.g. /tv/breaking-bad-2008 */
export function tvPath(show) {
  const slug = tvSlug(show);
  return slug ? `/tv/${slug}` : '/tv';
}

/** Whichever room the item belongs to */
export function itemPath(item) {
  return item?.media_type === 'tv' ? tvPath(item) : moviePath(item);
}

export function collectionSlug(collection) {
  return slugify(collection?.name);
}

/** A franchise's page, e.g. /collection/the-dark-knight-collection */
export function collectionPath(collection) {
  const slug = collectionSlug(collection);
  return slug ? `/collection/${slug}` : '/discover';
}

export function keywordSlug(name) {
  return slugify(name);
}

/** A mood's page, e.g. /keyword/time-travel */
export function keywordPath(name) {
  const slug = keywordSlug(name);
  return slug ? `/keyword/${slug}` : '/discover';
}