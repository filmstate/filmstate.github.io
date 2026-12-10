import React from 'react';
import MediaCard from '@/components/MediaCard';
import { matchesTag } from '@/lib/filterTags';
import useElasticScroll from '@/hooks/useElasticScroll';

import useMobileMode from '@/hooks/useMobileMode';

const BASE_GAP = 37;
const PER_ROW = 7;
// Movies get bigger frames: five per row, and the feed stops after 3½ rows
const MOVIES_PER_ROW = 5;
const MOVIES_MAX = MOVIES_PER_ROW * 5;
// Books: a shelf of six per row, one fixed height, width from each cover
const BOOKS_PER_ROW = 6;
const BOOKS_MAX = BOOKS_PER_ROW * 5;
const BOOKS_ROW_GAP = 94;

// Columns per tablet orientation: [Music, Movies, Books]
const TABLET_COLS = { portrait: [4, 3, 4], landscape: [5, 4, 5] };

export default function MosaicGrid({ items, width, height, aspect, category, activeTag, marks, onAct, onOpen, aspectFor = null, tablet = null, match = null }) {
  const hit = match || matchesTag;
  const [aw, ah] = aspect.split('/').map((n) => parseFloat(n));
  const isMovies = category === 'Movies';
  const isBooks = category === 'Books';
  const mobile = useMobileMode();
  const GAP = mobile ? 16 : BASE_GAP;
  const cols = mobile ? [2, 2, 2] : tablet && TABLET_COLS[tablet];
  const perRow = cols
    ? (isMovies ? cols[1] : isBooks ? cols[2] : cols[0])
    : isMovies ? MOVIES_PER_ROW : isBooks ? BOOKS_PER_ROW : PER_ROW;
  // Stretch cards so each row spans the full container width exactly
  const baseWidth = (width - GAP * (perRow - 1)) / perRow;
  // Books are 26% smaller; the freed space goes into the gaps between columns
  const cardWidth = isBooks ? baseWidth * 0.74 : baseWidth;
  const cardHeight = cardWidth * (ah / aw);
  const gap = Math.max(12, (width - cardWidth * perRow) / (perRow - 1));
  const gridRef = useElasticScroll();

  // Every card appears exactly once, packed row after row
  const filtering = activeTag && activeTag !== 'All';
  const all = filtering ? items.filter((i) => hit(i, activeTag)) : items;
  const pool = isMovies ? all.slice(0, MOVIES_MAX) : isBooks ? all.slice(0, BOOKS_MAX) : all;
  const rows = Math.max(1, Math.ceil(pool.length / perRow));

  const ratioAt = (item, idx) => (aspectFor ? aspectFor(item, idx) : aw / ah);
  const rowItems = (r) => pool.slice(r * perRow, r * perRow + perRow);

  // Books: one column width everywhere, so columns line up row over row;
  // each height follows its cover and rows sit on a level bottom edge
  // Covers taller than 1.15× the median shrink to that cap, keeping their proportions
  const natural = pool.map((item, idx) => cardWidth / ratioAt(item, idx)).sort((a, b) => a - b);
  const median = natural.length ? natural[Math.floor(natural.length / 2)] : cardHeight;
  const maxBookH = median * 1.15;
  const heightAt = (item, idx) => (isBooks ? Math.min(cardWidth / ratioAt(item, idx), maxBookH) : cardHeight);
  const widthAt = (item, idx) => (isBooks ? heightAt(item, idx) * ratioAt(item, idx) : cardWidth);
  const rowTallest = (r) => (isBooks
    ? Math.max(0, ...rowItems(r).map((item, c) => heightAt(item, r * perRow + c)))
    : cardHeight);

  if (filtering && pool.length === 0) {
    return <p className="py-16 text-center text-zinc-500">Nothing matches this vibe yet.</p>;
  }

  return (
    <div ref={gridRef} className="flex flex-col gap-[70px] pb-6 max-[767px]:gap-[34px]" style={isBooks ? { gap: BOOKS_ROW_GAP } : undefined}>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} data-elastic-row className={`flex py-6 -my-6 ${isBooks ? 'items-end' : ''}`} style={{ gap, minHeight: rowTallest(r) + (mobile ? 14 : 72) }}>
          {Array.from({ length: perRow }, (_, c) => {
            const idx = r * perRow + c;
            const item = pool[idx] || null;
            if (!item) return isBooks ? null : <div key={`empty-${idx}`} className="shrink-0" style={{ width: cardWidth }} />;
            const h = heightAt(item, idx);
            const w = widthAt(item, idx);
            return (
              <div key={`${item.id}-${idx}`} className="shrink-0 will-change-transform" style={isBooks ? { width: cardWidth } : undefined}>
                <div className={isBooks ? 'mx-auto' : undefined} style={isBooks ? { width: w } : undefined}>
                <MediaCard
                  item={item}
                  aspect={aspectFor ? `${w} / ${h}` : aspect}
                  height={h}
                  book={isBooks}
                  mark={marks[item.id]}
                  onAct={onAct}
                  onOpen={onOpen}
                  dim={!hit(item, activeTag)}
                  compact
                />
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}