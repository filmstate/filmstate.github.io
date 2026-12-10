// The tags an item shares with the strongest tags in the user's vibe profile.
// Used to tell the reader, in words, why this book surfaced for them.
export function vibeMatch(item, weights = {}, limit = 3) {
  const tags = item?.ai_vibe_tags || [];
  return tags
    .filter((t) => (weights[t] || 0) > 0)
    .sort((a, b) => (weights[b] || 0) - (weights[a] || 0))
    .slice(0, limit);
}