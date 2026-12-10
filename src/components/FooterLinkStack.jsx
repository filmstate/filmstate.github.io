import React from 'react';
import { Link } from 'react-router-dom';

const LINKS = [
  ['/terms', 'Terms and Conditions'],
  ['/privacy', 'Privacy Policy'],
  ['/accessibility', 'Accessibility Statement'],
];

// Centre column of the footer: the three legal links stacked, quiet by default
export default function FooterLinkStack() {
  return (
    <nav className="flex flex-col items-center gap-1.5 max-[767px]:gap-0 min-[768px]:max-[1024px]:gap-0">
      {LINKS.map(([to, label]) => (
        <Link
          key={to}
          to={to}
          className="text-caption-italic normal-case max-[767px]:leading-[1.3] min-[768px]:max-[1024px]:leading-[1.2] text-zinc-300 transition-colors hover:text-white active:text-white"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}