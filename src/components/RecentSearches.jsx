import React from 'react';
import SearchResultRow from '@/components/SearchResultRow';

export default function RecentSearches({ items, width, onPick, onClear }) {
  if (items.length === 0) return null;
  return (
    <div style={{ width }} className="absolute top-[46px] left-0 border border-white/10 bg-zinc-900/95 backdrop-blur-xl shadow-2xl overflow-hidden">
      <p className="px-3 pt-2.5 pb-1 text-title-notch text-zinc-500">Recent</p>
      {items.map((r) => (
        <SearchResultRow key={r.term} cover={r.cover} title={r.term} subtitle={r.subtitle} onClick={() => onPick(r.term)} />
      ))}
      <button
        type="button"
        onClick={onClear}
        className="w-full px-3 py-2 text-left text-caption-italic text-zinc-600 hover:text-white hover:bg-white/10 transition-colors border-t border-white/5"
      >
        Clean history
      </button>
    </div>
  );
}