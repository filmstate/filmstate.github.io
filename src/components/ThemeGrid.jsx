import React from 'react';
import { useNavigate } from 'react-router-dom';
import MediaCard from '@/components/MediaCard';
import useWatchlist from '@/lib/WatchlistContext';
import { watchlistPayload } from '@/lib/movieItems';
import { itemPath } from '@/lib/mediaLinks';

/** The room's plain wall of frames: wide stills, five to a row on desktop. */
export default function ThemeGrid({ items, cols = 'min-[1200px]:grid-cols-5' }) {
  const navigate = useNavigate();
  const watchlist = useWatchlist();

  const marks = {};
  (watchlist?.items || []).forEach((i) => { marks[i.tmdb_id] = { saved: true }; });

  return (
    <div className={`grid grid-cols-2 gap-x-3 gap-y-[34px] min-[768px]:grid-cols-3 min-[768px]:gap-x-6 min-[768px]:gap-y-[46px] ${cols}`}>
      {items.map((item) => (
        <MediaCard
          key={`${item.media_type || 'movie'}-${item.id}`}
          item={item}
          aspect="16 / 9"
          mark={marks[item.id]}
          onAct={(i, type) => { if (type === 'save') watchlist.toggle(watchlistPayload(i)); }}
          onOpen={(i) => navigate(itemPath(i))}
        />
      ))}
    </div>
  );
}