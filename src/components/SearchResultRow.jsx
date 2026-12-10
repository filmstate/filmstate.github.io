import React from 'react';
import SaveBookmarkIcon from '@/components/SaveBookmarkIcon';
import { titleCase } from '@/lib/titleCase';

export default function SearchResultRow({ cover, title, subtitle, onClick, onSave, saved = false }) {
  return (
    <div className="group relative w-full hover:bg-white/10 transition-colors">
      <button type="button" onClick={onClick} className="w-full flex items-center gap-3 px-3 py-2 text-left">
        {cover ? (
          <img src={cover} alt="" className="w-9 h-9 object-cover shrink-0" />
        ) : (
          <div className="w-9 h-9 bg-zinc-800 shrink-0" />
        )}
        <div className="min-w-0 pr-8">
          <p className="text-title-notch text-white truncate">{titleCase(title)}</p>
          <p className="text-caption-italic normal-case text-zinc-500 truncate">{titleCase(subtitle)}</p>
        </div>
      </button>
      {onSave && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onSave(); }}
          aria-label={saved ? `Saved ${title}` : `Save ${title}`}
          className={`absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/10 transition-opacity ${
            saved ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          <SaveBookmarkIcon size={15} filled={saved} className={saved ? 'text-white' : 'text-zinc-300'} />
        </button>
      )}
    </div>
  );
}