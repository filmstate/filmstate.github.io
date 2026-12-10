import React from 'react';

const longDate = (iso) => {
  if (!iso) return null;
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

/** How old they are now — or were when they died */
const ageOn = (birthday, until) => {
  if (!birthday) return null;
  const born = new Date(`${birthday}T00:00:00`);
  if (Number.isNaN(born.getTime())) return null;
  const end = until ? new Date(`${until}T00:00:00`) : new Date();
  if (Number.isNaN(end.getTime())) return null;
  let age = end.getFullYear() - born.getFullYear();
  const month = end.getMonth() - born.getMonth();
  if (month < 0 || (month === 0 && end.getDate() < born.getDate())) age -= 1;
  return age > 0 && age < 130 ? age : null;
};

/**
 * The person's record: where and when they arrived, how long the career runs,
 * and how much work stands behind it.
 */
export default function PersonFacts({ person, totals, active }) {
  const died = Boolean(person.deathday);
  const age = ageOn(person.birthday, person.deathday || null);
  const span = active ? (active.from === active.to ? String(active.from) : `${active.from} – ${active.to}`) : null;

  const facts = [
    ['Born', person.birthday ? `${longDate(person.birthday)}${!died && age ? `  ·  ${age}` : ''}` : null],
    ['Place of birth', person.place_of_birth],
    ['Died', died ? `${longDate(person.deathday)}${age ? `  ·  aged ${age}` : ''}` : null],
    ['Active', span],
    ['Known for', person.department],
    ['On screen', totals?.films ? `${totals.films} films` : null],
    ['Behind the camera', totals?.crew ? `${totals.crew} credits` : null],
    ['Television', totals?.tv ? `${totals.tv} series` : null],
    ['Also known as', (person.also_known_as || []).join(', ')],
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