// Grid slots that must always hold a specific title (0-based index in the Discover pool).
const PINNED = {
  // Midnight Rules takes the first grid slot; Butter Yellow: third row, fifth card (7 per row)
  Music: { 'midnight rules': 0, 'butter yellow': 18 },
};

export function pinTitles(items, category) {
  const map = PINNED[category];
  if (!map) return items;
  const rest = items.filter((i) => !((i.title || '').toLowerCase() in map));
  const out = [...rest];
  Object.entries(map).forEach(([title, slot]) => {
    const item = items.find((i) => (i.title || '').toLowerCase() === title);
    if (item) out.splice(Math.min(slot, out.length), 0, item);
  });
  return out;
}