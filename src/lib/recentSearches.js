const KEY = 'recent-searches';
const MAX = 5;

export function getRecentSearches() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch (e) {
    return [];
  }
}

// entry = { term, cover, subtitle }
export function addRecentSearch(entry) {
  const rest = getRecentSearches().filter((r) => r.term.toLowerCase() !== entry.term.toLowerCase());
  localStorage.setItem(KEY, JSON.stringify([entry, ...rest].slice(0, MAX)));
}

export function clearRecentSearches() {
  localStorage.removeItem(KEY);
}