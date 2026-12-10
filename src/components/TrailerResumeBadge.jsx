import React from 'react';
import { formatTime } from '@/lib/trailerPosition';

/** Small pill in the frame's lower-left offering to continue or start over. */
export default function TrailerResumeBadge({ seconds, onRestart }) {
  return (
    <div
      className="absolute z-10 flex items-center gap-3 px-3 h-8 rounded-full bg-zinc-900/70 backdrop-blur-xl text-caption-plain text-zinc-400"
      style={{ left: 24, bottom: 36 }}
    >
      <span>Continue from {formatTime(seconds)}</span>
      <span className="w-px h-3 bg-white/15" aria-hidden="true" />
      <button type="button" onClick={onRestart} className="text-white hover:text-white/80 transition-colors">
        Play from start
      </button>
    </div>
  );
}