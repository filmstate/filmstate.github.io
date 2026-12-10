// Hand-picked covers that read best large — pulled to the front of the carousel.
const FEATURED = {
  Music: [
    'Quiet Field',
    'Future Soft',
    'Concrete Garden',
    'Last Train Out',
    'Bleach Portrait',
    'Salt Air Frequency',
    'Cut Here',
    'Aurora Dispatch',
    'Love Games',
  ],
  Books: [
    'All Fours',
    'When the Floor Shifted',
    'Silent Topography',
    'Sea of Tranquility',
    'Fourth Wing',
    'Lessons in Chemistry',
    'Martyr!',
    'The Ministry of Time',
    'Demon Copperhead',
  ],
};

// Featured titles first (in listed order), everything else keeps its vibe ranking.
export function promoteFeatured(items, category) {
  const list = FEATURED[category];
  if (!list) return items;
  const rank = new Map(list.map((t, i) => [t.toLowerCase(), i]));
  const hits = [];
  const rest = [];
  items.forEach((i) => (rank.has((i.title || '').toLowerCase()) ? hits : rest).push(i));
  hits.sort((a, b) => rank.get(a.title.toLowerCase()) - rank.get(b.title.toLowerCase()));
  return [...hits, ...rest];
}