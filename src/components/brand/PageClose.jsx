import React from 'react';
import { Link } from 'react-router-dom';
import EdgeText from '@/components/EdgeText';
import SectionDivider from '@/components/SectionDivider';

/**
 * The brand sign-off every inner page ends on: the hairline, a line that reads
 * itself as the reader reaches it, then the way back into the reel.
 */
export default function PageClose({ text, to = '/', label = 'Back to the programme' }) {
  return (
    <div className="mt-20 max-[767px]:mt-14">
      <SectionDivider className="!mb-6" />
      <EdgeText className="mt-0">{text}</EdgeText>
      <Link
        to={to}
        className="group mt-6 inline-flex items-center gap-2 text-caption-italic text-zinc-500 transition-colors hover:text-white"
      >
        <span className="inline-block transition-transform duration-300 group-hover:-translate-x-1">&larr;</span>
        {label}
      </Link>
    </div>
  );
}