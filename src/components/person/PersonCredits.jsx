import React, { useState } from 'react';
import CreditCard from '@/components/person/CreditCard';

const POSTER_GRID = 'grid grid-cols-2 gap-x-3 gap-y-[30px] min-[768px]:grid-cols-4 min-[768px]:gap-x-6 min-[768px]:gap-y-[38px] min-[1200px]:grid-cols-6';

const SORTS = [
  ['newest', 'Newest'],
  ['rating', 'Top rated'],
];

/** The films they are known for, then the whole record — newest or best first. */
export default function PersonCredits({ knownFor = [], items = [] }) {
  const [all, setAll] = useState(false);
  const [order, setOrder] = useState('newest');

  const sorted = order === 'rating'
    ? [...items].sort(
        (a, b) => (b.rating || 0) - (a.rating || 0) || String(b.release).localeCompare(String(a.release)),
      )
    : items;
  const shown = all ? sorted : sorted.slice(0, 12);

  return (
    <>
      {knownFor.length ? (
        <section className="mt-20 max-[767px]:mt-14">
          <h2 className="mb-8 text-section-label max-[767px]:mb-6">Known for</h2>
          <div className={POSTER_GRID}>
            {knownFor.map((film) => <CreditCard key={film.id} film={film} />)}
          </div>
        </section>
      ) : null}

      {items.length ? (
        <section className="mt-20 max-[767px]:mt-14">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 max-[767px]:mb-6">
            <h2 className="text-section-label">On screen</h2>
            <div className="flex flex-wrap items-center gap-4">
              <p className="text-caption-italic text-zinc-500">{items.length} films</p>
              <div className="flex gap-1.5">
                {SORTS.map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setOrder(key)}
                    aria-pressed={order === key}
                    className={`rounded-full border px-3 py-1 text-caption-plain transition-colors ${
                      order === key
                        ? 'border-white/40 text-white'
                        : 'border-white/10 text-zinc-500 hover:border-white/30 hover:text-zinc-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={POSTER_GRID}>
            {shown.map((film) => <CreditCard key={film.id} film={film} />)}
          </div>

          {items.length > 12 ? (
            <button
              type="button"
              onClick={() => setAll((v) => !v)}
              className="mt-10 rounded-full border border-zinc-600 px-6 py-2 text-caption-plain text-zinc-300 transition-colors hover:border-white hover:text-white"
            >
              {all ? 'Show less' : `Show all ${items.length} films`}
            </button>
          ) : null}
        </section>
      ) : null}
    </>
  );
}