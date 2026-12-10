import React from 'react';

export default function SectionHeading({ title, subtitle }) {
  return (
    <div className="flex items-baseline gap-5 whitespace-nowrap">
      <h2 className="text-caption-label text-zinc-200">{title}</h2>
      {subtitle && <p className="text-caption-italic text-zinc-500">{subtitle}</p>}
    </div>
  );
}