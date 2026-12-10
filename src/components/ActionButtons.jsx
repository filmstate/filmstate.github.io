import React from 'react';
import { Heart } from 'lucide-react';
import SaveBookmarkIcon from '@/components/SaveBookmarkIcon';

const baseClasses =
  'rounded-full flex items-center justify-center backdrop-blur-md bg-white/10 hover:bg-white/25 transition-colors';

// cinema: the movie card's pair, 10% larger than the panel size
// large: phone panel size, ~36px touch target with ~20px glyph
export default function ActionButtons({ mark = {}, onAct, compact = false, panel = false, cinema = false, large = false, saveOnly = false }) {
  const base = large
    ? 'h-9 w-9 rounded-full flex items-center justify-center border border-zinc-500/40 hover:border-zinc-400/60 transition-colors'
    : `${cinema ? 'h-[29px] w-[29px]' : panel ? 'h-6 w-6' : compact ? 'h-5 w-5' : 'h-8 w-8'} ${baseClasses}`;
  const idle = large ? 'text-zinc-400' : 'text-white';
  const icon = large ? 'w-[18px] h-[18px] stroke-[1.5]' : cinema ? 'w-[14px] h-[14px]' : panel ? 'w-3 h-3' : compact ? 'w-2.5 h-2.5' : 'w-4 h-4';
  const saveSize = large ? 18 : cinema ? 14 : panel ? 12 : compact ? 10 : 16;
  const liked = mark.rating === 'like';
  const click = (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    onAct(type);
  };
  return (
    <div className={large ? 'flex gap-3' : compact || panel || cinema ? 'flex gap-1' : 'flex gap-2'}>
      {!saveOnly && (
        <button aria-label={liked ? 'Remove like' : 'Like'} aria-pressed={liked} title="Like" onClick={(e) => click(e, 'like')} className={base}>
          <Heart className={`${icon} ${liked ? 'fill-pink-400 text-pink-400' : idle}`} />
        </button>
      )}
      <button aria-label="Save" aria-pressed={!!mark.saved} title="Save to watchlist" onClick={(e) => click(e, 'save')} className={base}>
        <SaveBookmarkIcon size={saveSize} filled={!!mark.saved} className={mark.saved ? 'text-green-400' : idle} />
      </button>
    </div>
  );
}