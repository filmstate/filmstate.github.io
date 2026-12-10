import React from 'react';

/**
 * One row of quiet choices. The chosen one takes the page's ink and a solid
 * edge; the rest stay behind a hairline, the way the filter row does.
 */
export default function ChipRow({ options = [], value, onChange, label }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`rounded-full border px-3 py-1.5 text-caption-italic transition-colors duration-200 ${
              active
                ? 'border-current text-white'
                : 'border-zinc-700 text-zinc-500 hover:border-zinc-400 hover:text-zinc-300'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}