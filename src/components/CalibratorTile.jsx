import React from 'react';
import { Heart, ThumbsDown } from 'lucide-react';
import { ASPECTS } from '@/lib/filterTags';
import { categoryHeight } from '@/lib/cardSizes';
import CardLabel from '@/components/CardLabel';

/**
 * One small calibration cover: fixed row height, width driven by the category's
 * aspect ratio, with an index label underneath.
 */
export default function CalibratorTile({ item, index, height, mark = {}, onAct }) {
  const rated = !!mark.rating;
  const aspect = ASPECTS[item.category] || '16 / 9';
  // Same per-category heights The Vault rows use, so the two views match
  const tileHeight = categoryHeight(item.category, height);
  // Fix the column width to the cover's own width so the label truncates to it
  const [aw, ah] = aspect.split('/').map((n) => parseFloat(n));
  const tileWidth = Math.round(tileHeight * (aw / ah));

  return (
    <div className="shrink-0 mb-9" style={{ width: tileWidth }}>
      <div
        className={`group relative overflow-hidden bg-zinc-900 ${rated ? 'opacity-40' : ''}`}
        style={{ height: tileHeight, aspectRatio: aspect }}
      >
        <img
          src={item.cover_art_url}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="on-media absolute inset-x-0 bottom-0 flex items-end gap-1 p-1 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            aria-label={`Like ${item.title}`}
            onClick={() => onAct(item, 'like')}
            className={`h-5 w-5 flex items-center justify-center bg-white/10 hover:bg-white/20 transition-colors ${mark.rating === 'like' ? 'bg-white/25' : ''}`}
          >
            <Heart className={`w-2.5 h-2.5 ${mark.rating === 'like' ? 'fill-white text-white' : 'text-zinc-200'}`} />
          </button>
          <button
            aria-label={`Dislike ${item.title}`}
            onClick={() => onAct(item, 'dislike')}
            className={`h-5 w-5 flex items-center justify-center bg-white/10 hover:bg-white/20 transition-colors ${mark.rating === 'dislike' ? 'bg-white/25' : ''}`}
          >
            <ThumbsDown className="w-2.5 h-2.5 text-zinc-200" />
          </button>
        </div>
      </div>
      <CardLabel item={item} className="mt-1.5" />
    </div>
  );
}