import React from 'react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const shortDate = (iso) => {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
};

const countryName = (code) => {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) || code;
  } catch {
    return code;
  }
};

/**
 * When the film opened, country by country, with the certificate it opened
 * under. One line per market, the date set in the display face on the right.
 */
export default function ReleaseDates({ dates = [], certification }) {
  if (!dates.length && !certification) return null;

  return (
    <section className="mt-16 border-t border-white/10 pt-8 max-[767px]:mt-12 max-[767px]:pt-7">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-section-label">Release dates</h2>
        {certification ? (
          <span className="rounded-full border border-white/20 px-2.5 py-[3px] text-[11px] uppercase leading-none tracking-[0.08em] text-zinc-400">
            {certification}
          </span>
        ) : null}
      </div>

      {dates.length ? (
        <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-1 min-[768px]:grid-cols-3 min-[1100px]:grid-cols-4">
          {dates.map((entry) => (
            <li
              key={entry.code}
              className="flex items-baseline justify-between gap-3 border-b border-white/5 py-3"
            >
              <span className="min-w-0">
                <span className="block truncate text-caption-plain text-zinc-200">{countryName(entry.code)}</span>
                <span className="block text-caption-italic text-zinc-600">{entry.type}</span>
              </span>
              <time dateTime={entry.date} className="shrink-0 text-title-notch text-zinc-400">
                {shortDate(entry.date)}
              </time>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}