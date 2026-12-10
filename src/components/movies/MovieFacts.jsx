import React from 'react';
import { formatRuntime } from '@/lib/tmdb';

const compactMoney = (value) =>
  value ? `$${new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value)}` : null;

const compactNumber = (value) =>
  value ? new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value) : null;

const longDate = (iso) => {
  if (!iso) return null;
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

/** The film's record: who made it, how long it runs, what it took at the box office. */
export default function MovieFacts({ movie, data }) {
  const facts = [
    ['Directed by', data?.director],
    ['Written by', (data?.writers || []).join(', ')],
    ['Released', longDate(movie?.release)],
    ['Runtime', formatRuntime(movie?.runtime)],
    ['Language', movie?.language ? movie.language.toUpperCase() : null],
    ['Country', (data?.countries || []).join(', ')],
    ['Status', movie?.status],
    ['Budget', compactMoney(data?.budget)],
    ['Box office', compactMoney(data?.revenue)],
    ['Rating', movie?.rating ? `${movie.rating.toFixed(1)} from ${compactNumber(movie.votes) || '0'} votes` : null],
  ].filter(([, value]) => value);

  if (!facts.length) return null;

  return (
    <section className="mt-16 border-t border-white/10 pt-8 max-[767px]:mt-12 max-[767px]:pt-7">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 min-[768px]:gap-x-10 min-[768px]:gap-y-6 min-[1024px]:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-caption-label text-zinc-600">{label}</dt>
            <dd className="mt-2 text-caption-plain text-zinc-200">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}