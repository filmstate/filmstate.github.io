import React from 'react';
import { Play, Pause } from 'lucide-react';

/**
 * Semi-transparent transport strip resting on the bottom of the cover art,
 * inset 24px on all three sides. Holds play/pause only.
 */
export default function CoverTransportBar({ playing, loading, onToggle }) {
  return (
    <div className="absolute bottom-6 left-6 right-6 h-12 rounded-full bg-black/35 backdrop-blur-md ring-1 ring-white/15 flex items-center px-3">
      <button
        onClick={onToggle}
        aria-label={playing ? 'Pause' : 'Play'}
        className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/10 transition-colors"
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
        ) : playing ? (
          <Pause className="w-4 h-4" />
        ) : (
          <Play className="w-4 h-4 translate-x-[1px]" />
        )}
      </button>
    </div>
  );
}