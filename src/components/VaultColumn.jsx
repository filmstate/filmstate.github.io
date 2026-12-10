import React from 'react';
import { ASPECTS } from '@/lib/filterTags';

const WIDTHS = [100, 92, 86, 100, 88, 95, 85, 90];
const SCALE = { Music: 0.7, Podcasts: 0.7, Books: 0.6 };

export default function VaultColumn({ category, items, onRemove }) {
  const aspect = ASPECTS[category] || '16 / 9';
  const scale = SCALE[category] || 1;
  return (
    <div className="flex flex-col min-w-0">
      <p className="text-caption-label text-zinc-500 pb-4 border-b border-white/10">
        / {category}
      </p>
      <div className="flex flex-col gap-[8px] mt-5">
        {items.length === 0 ? (
          <p className="text-caption-italic text-zinc-600">Nothing saved yet.</p>
        ) : (
          items.map((item, i) => {
            const width = `${WIDTHS[i % WIDTHS.length] * scale}%`;
            return (
              <div key={item.id} className="flex items-start gap-1.5">
                <span className="shrink-0 text-caption-label text-zinc-600 leading-none pt-0.5">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="group min-w-0" style={{ width }}>
                  <div className="overflow-hidden relative" style={{ aspectRatio: aspect }}>
                    <img
                      src={item.cover_art_url}
                      alt=""
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <button
                      onClick={() => onRemove(item)}
                      className="absolute top-1 right-1 px-1.5 py-0.5 text-caption-label bg-zinc-950/70 text-zinc-300 opacity-0 group-hover:opacity-100 transition-opacity hover:text-white"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}