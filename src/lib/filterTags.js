// Tag rows are category-specific: music leans on mood, movies and books lean on
// the genre/mood language their own covers speak.
const MUSIC_MAP = {
  Dark: ['dark', 'dark & atmospheric', 'noir', 'gritty realism', 'unsettling', 'psychological', 'melancholic'],
  Chill: ['chill', 'cozy', 'minimalist', 'ambient', 'lo-fi', 'calm', 'relaxing'],
  Emotional: ['emotional', 'romantic', 'melancholic', 'moving', 'heartfelt', 'introspective'],
  Energetic: ['energetic', 'high-energy', 'adventurous', 'aggressive', 'fast-paced', 'euphoric', 'hype'],
  Dreamy: ['dreamy', 'surreal', 'cinematic', 'ethereal', 'nostalgic', 'atmospheric'],
  Tense: ['tense', 'cerebral', 'gritty realism', 'witty', 'thriller', 'suspenseful', 'slow-burn'],
};

const MOVIES_MAP = {
  Noir: ['dark & atmospheric', 'gritty realism', 'melancholic'],
  Cerebral: ['cerebral', 'minimalist', 'surreal'],
  Thriller: ['suspenseful', 'tense', 'high-energy'],
  Feelgood: ['witty', 'feel-good', 'cozy'],
  Romance: ['romantic', 'nostalgic', 'melancholic'],
  Epic: ['epic worldbuilding', 'adventurous', 'high-energy'],
};

const BOOKS_MAP = {
  Literary: ['minimalist', 'gritty realism', 'melancholic'],
  Adventure: ['adventurous', 'epic worldbuilding', 'high-energy'],
  Romance: ['romantic', 'nostalgic', 'dreamy'],
  Haunting: ['dark & atmospheric', 'suspenseful', 'tense', 'surreal'],
  Cozy: ['cozy', 'feel-good', 'witty'],
  Cerebral: ['cerebral', 'surreal', 'minimalist'],
};

const MAPS = { Movies: MOVIES_MAP, Books: BOOKS_MAP };

const mapFor = (category) => MAPS[category] || MUSIC_MAP;

export const filterTags = (category) => ['All', ...Object.keys(mapFor(category))];

export const FILTER_TAGS = filterTags('Music');

export function matchesTag(item, tag) {
  if (tag === 'All') return true;
  const wanted = mapFor(item?.category)[tag] || [];
  return (item.ai_vibe_tags || []).some((t) => wanted.includes(String(t).toLowerCase()));
}

export const ASPECTS = {
  Music: '1 / 1',
  Movies: '16 / 9',
  Shows: '16 / 9',
  Books: '3 / 4',
};