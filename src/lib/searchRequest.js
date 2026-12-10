// Lets any part of the app hand a term to the header search bar
export const SEARCH_REQUESTED = 'search-requested';

export function requestSearch(term) {
  window.dispatchEvent(new CustomEvent(SEARCH_REQUESTED, { detail: term }));
}