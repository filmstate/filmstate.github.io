import { titleCase } from '@/lib/titleCase';

// Second caption line: films read "genre · year", everything else its artist
export function cardSubtitle(item) {
  if (item?.category === 'Movies') return [item.genre, item.year].filter(Boolean).join(' · ');
  return titleCase(item?.artist || item?.genre || '');
}