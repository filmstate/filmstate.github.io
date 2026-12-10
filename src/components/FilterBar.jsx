import React from 'react';
import { filterTags } from '@/lib/filterTags';

const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)';

const activeText = {
  backgroundImage: RAINBOW,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

export default function FilterBar({ active, onChange, category, tags }) {
  const FILTER_TAGS = tags || filterTags(category);
  return (
    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-3 no-scrollbar max-[767px]:flex-nowrap max-[767px]:overflow-x-auto max-[767px]:-mx-6 max-[767px]:w-[calc(100%+48px)] max-[767px]:shrink-0 max-[767px]:px-6 max-[767px]:[&>button]:shrink-0" data-section="filter-bar">
      {FILTER_TAGS.map((tag) => {
        const isActive = tag === active;
        // Both states share one box model: a 1px shell around a black pill.
        // Only the shell colour and the label colour change, so the switch
        // never animates border-width or padding.
        return (
          <button
            key={tag}
            type="button"
            onClick={() => onChange(tag)}
            className="group rounded-full focus:outline-none transition-transform duration-300 ease-out hover:scale-[1.06]"
            style={
              isActive
                ? {
                    border: '1px solid transparent',
                    backgroundImage: `linear-gradient(var(--chip-fill), var(--chip-fill)), ${RAINBOW}`,
                    backgroundOrigin: 'border-box',
                    backgroundClip: 'padding-box, border-box',
                    animation: 'dividerHue 3s linear infinite',
                  }
                : { border: '1px solid var(--chip-edge)', backgroundColor: 'var(--chip-fill)' }
            }
          >
            <span className="block rounded-full pl-[9px] pr-[9px] pt-[4px] pb-[3px] text-caption-italic leading-[1.35]">
              <span
                className={isActive ? '' : 'text-zinc-500 transition-colors duration-300 group-hover:text-zinc-300'}
                style={{ letterSpacing: '-0.02em', paddingRight: '2px', ...(isActive ? activeText : {}) }}
              >
                {tag}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}