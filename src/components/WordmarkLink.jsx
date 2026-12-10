import React from 'react';
import { Link } from 'react-router-dom';

const LETTERS = ['F', 'i', 'l', 'm', 'S', 't', 'a', 't', 'e'];
const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)';
const STEP_MS = 70;

// Small static brand mark used in the sticky bar; always returns home.
// Letters condense in one after another, ending on the rainbow full stop.
export default function WordmarkLink() {
  const enter = (i) => ({
    transform: 'translateY(6px)',
    animation: 'letterCondense 0.7s cubic-bezier(0.22, 0.8, 0.28, 1) forwards',
    animationDelay: `${i * STEP_MS}ms`,
  });

  return (
    <Link
      to="/"
      aria-label="FilmState"
      style={{ fontFamily: 'var(--font-display)' }}
      className="wordmark inline-flex items-center justify-center text-[21px] font-normal leading-none tracking-[-0.035em] text-[#c9c9d2] no-underline transition-colors duration-200 ease-[ease] hover:text-white active:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#a1a1aa]"
    >
      {LETTERS.map((letter, i) => (
        <span key={i} className="inline-block opacity-0" style={enter(i)}>
          {letter}
        </span>
      ))}
      <span className="inline-block opacity-0" style={enter(LETTERS.length)}>
        <span
          style={{
            backgroundImage: RAINBOW,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          .
        </span>
      </span>
    </Link>
  );
}