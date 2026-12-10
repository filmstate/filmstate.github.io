import React from 'react';

const CHIPS = ['All', 'Music', 'Movies', 'Books'];

export default function SearchCategoryChips({ value, onChange }) {
  return (
    <div className="flex gap-4 px-4 pt-3 pb-2 border-b border-white/5">
      {CHIPS.map((c) => (
        <button
          key={c}
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onChange(c)}
          className={`text-caption-plain transition-colors ${value === c ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'}`}
        >
          {c}
        </button>
      ))}
    </div>
  );
}