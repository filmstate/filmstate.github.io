import React from 'react';

// Small building blocks shared by the legal pages, in the same quiet dark style.
export function LegalHeading({ children }) {
  return (
    <h2 className="pt-4 text-caption-plain capitalize text-white">
      {children}
    </h2>
  );
}

export function LegalList({ items }) {
  return (
    <ul className="list-disc space-y-2 pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}