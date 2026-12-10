import React from 'react';
import { Play, Pause, Loader2 } from 'lucide-react';
import { usePreviewPlayer } from '@/lib/PreviewPlayer';

export default function PreviewPlayButton({ item, compact = false }) {
  const { playing, loading, progress, toggle } = usePreviewPlayer(item.id);
  // Music cards always get a play button — template tracks without a file use a synthetic tone
  if (item.category !== 'Music') return null;

  const size = compact ? 28 : 40;
  const icon = compact ? 12 : 16;
  const active = playing || loading || progress > 0;

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          // Library cards are placeholders — always use the synthetic tone
          toggle(item.id, null, item);
        }}
        aria-label={playing ? 'Pause preview' : 'Play preview'}
        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border border-white/40 bg-black/40 text-white/90 backdrop-blur-sm transition-all duration-200 hover:bg-black/60 hover:border-white/70 hover:scale-105 ${
          active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
        style={{ width: size, height: size }}
      >
        {loading ? (
          <Loader2 size={icon} className="animate-spin" />
        ) : playing ? (
          <Pause size={icon} />
        ) : (
          <Play size={icon} className="translate-x-[1px]" fill="currentColor" />
        )}
      </button>

      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10" style={{ opacity: active ? 1 : 0 }}>
        <div
          className="h-full bg-white/80"
          style={{ width: `${Math.min(progress, 1) * 100}%`, transition: 'width 0.2s linear' }}
        />
      </div>
    </>
  );
}