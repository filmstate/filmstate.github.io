import React from 'react';

const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)';

/**
 * The "/" mark left of the search field. Same brightness and 3s hue cycle as
 * the active nav underline, so both accents read at one strength.
 */
export default function SearchSlash() {
  return (
    <span
      data-slash
      className="absolute left-4 max-[767px]:left-6 top-1/2 -translate-y-1/2 text-caption-plain pointer-events-none"
      style={{
        backgroundImage: RAINBOW,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
        animation: 'dividerHue 3s linear infinite',
        opacity: 1,
        fontWeight: 500,
        fontSize: '18px',
      }}
    >
      /
    </span>
  );
}