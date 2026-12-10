import React from 'react';
import { Loader2 } from 'lucide-react';

/** Dimmed veil over the poster while the trailer clip is being generated. */
export default function TrailerGeneratingOverlay() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/55 backdrop-blur-[2px]">
      <Loader2 size={22} className="animate-spin text-white/80" />
      <span className="text-caption-label text-zinc-400">Generating trailer…</span>
    </div>
  );
}