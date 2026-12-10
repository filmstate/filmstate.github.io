import React from 'react';
import ActionButtons from '@/components/ActionButtons';
import PreviewPlayButton from '@/components/PreviewPlayButton';
import SaveBookmarkIcon from '@/components/SaveBookmarkIcon';
import { cardSubtitle } from '@/lib/cardSubtitle';
import useCoverBounds from '@/hooks/useCoverBounds';
import { coverFitStyle, parseAspect } from '@/lib/coverBounds';

export default function MediaCard({ item, reason, mark = {}, onAct, onOpen, aspect = '16 / 9', height, dim = false, compact = false, bleed = 0, book = false, className = '' }) {
  const [fit, onImgLoad] = useCoverBounds(book);
  // Books crop to their own artwork box; other cards keep plain cover-fit
  const imgStyle = fit
    ? coverFitStyle(fit.box, fit.imageAspect, parseAspect(aspect))
    : bleed
      ? { transform: `scale(${1 + bleed})` }
      : undefined;

  return (
    <div
      onClick={onOpen ? () => onOpen(item) : undefined}
      className={`group relative z-0 shrink-0 ease-out min-[768px]:hover:z-30 min-[768px]:hover:scale-[1.18] ${onOpen ? 'cursor-pointer' : ''} ${className}`}
      style={{ opacity: dim ? 0.08 : 1, transition: 'opacity 0.4s ease, transform 0.3s ease-out' }}
    >
      <div className="relative overflow-hidden" style={{ height, aspectRatio: aspect }}>
        <img
          src={item.thumb_url || item.cover_art_url}
          alt={item.title || ''}
          loading="lazy"
          decoding="async"
          onLoad={onImgLoad}
          crossOrigin={book ? 'anonymous' : undefined}
          className={fit ? 'object-cover' : 'w-full h-full object-cover'}
          style={imgStyle}
        />

        <PreviewPlayButton item={item} compact={compact} />

        {/* Phones have no hover: the save control stays printed on the frame */}
        <button
          type="button"
          aria-label={mark.saved ? 'Remove from watchlist' : 'Save to watchlist'}
          aria-pressed={!!mark.saved}
          onClick={(e) => { e.stopPropagation(); onAct?.(item, 'save'); }}
          className="on-media absolute right-1.5 top-1.5 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/45 backdrop-blur-sm min-[768px]:hidden"
        >
          <SaveBookmarkIcon size={13} filled={!!mark.saved} className={mark.saved ? 'text-green-400' : 'text-white'} />
        </button>

        <div className={`on-media absolute inset-x-0 bottom-0 ${compact ? 'p-1.5' : 'p-3'} flex items-end justify-between gap-2 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200`}>
          <ActionButtons mark={mark} onAct={(t) => onAct?.(item, t)} compact={compact} saveOnly />
          {reason && (
            <p className="max-w-[55%] text-caption-label text-white/60 text-right line-clamp-2">{reason}</p>
          )}
        </div>
      </div>

      <div className={book ? 'mt-4' : 'mt-2'} style={{ width: height ? `calc(${height}px * (${aspect}))` : undefined }}>
        <h3 className="text-title-notch text-zinc-200 truncate">{item.title}</h3>
        <p className="text-caption-italic normal-case text-zinc-500 truncate">{cardSubtitle(item)}</p>
      </div>
    </div>
  );
}