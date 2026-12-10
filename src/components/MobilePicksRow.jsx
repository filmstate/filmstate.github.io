import React from 'react';
import { titleCase } from '@/lib/titleCase';

/** Phone hero: a flat, finger-scrolled row of ~140px cards, about 2.5 in view. */
export default function MobilePicksRow({ items, aspect, onSelect }) {
  return (
    <div className="flex gap-[10px] overflow-x-auto no-scrollbar snap-x snap-mandatory px-6 py-2">
      {items.map((item) => (
        <button key={item.id} onClick={() => onSelect(item)} className="w-[140px] shrink-0 snap-start text-left">
          <div className="overflow-hidden rounded-[3px] bg-zinc-900 shadow-[0_8px_18px_rgba(3,0,31,0.32)]" style={{ aspectRatio: aspect }}>
            <img src={item.cover_art_url} alt="" className="h-full w-full object-cover" />
          </div>
          <p className="mt-2 truncate text-title-notch text-zinc-200">{titleCase(item.title)}</p>
        </button>
      ))}
    </div>
  );
}