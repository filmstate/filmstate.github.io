// People are addressed by their name, the same way films are addressed by their
// title: /person/robert-pattinson reads better than a database id.
export function personSlug(person) {
  const name = typeof person === 'string' ? person : person?.name || '';
  return String(name)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** The person's page in this house, e.g. /person/robert-pattinson */
export function personPath(person) {
  const slug = personSlug(person);
  return slug ? `/person/${slug}` : '/';
}