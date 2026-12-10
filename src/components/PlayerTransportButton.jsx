import React from 'react';
import { Loader2 } from 'lucide-react';

/**
 * Circular transport control: one shared style for play and pause — thin grey
 * border, no fill. Pause renders as two clean graphic bars, play as a filled
 * triangle.
 */
export default function PlayerTransportButton({ playing, loading, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={playing ? 'Pause' : 'Play'}
      className="w-[42px] h-[42px] rounded-full flex items-center justify-center border border-zinc-500/40 text-zinc-200 hover:border-zinc-400/60 hover:text-white transition-colors"
    >
      {loading ? (
        <Loader2 size={16} className="animate-spin" />
      ) : playing ? (
        <svg width="10" height="16" viewBox="0 0 10 16" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="0" y="0" width="3" height="16" fill="currentColor" />
          <rect x="7" y="0" width="3" height="16" fill="currentColor" />
        </svg>
      ) : (
        <span
          className="block translate-x-[1px]"
          style={{
            width: 0,
            height: 0,
            borderTop: '8px solid transparent',
            borderBottom: '8px solid transparent',
            borderLeft: '13px solid currentColor',
          }}
        />
      )}
    </button>
  );
}