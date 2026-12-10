import React from 'react';

// Fan of rays radiating outward from the rim, each its own colour:
// [angle, length, duration, delay, colour]
// Slow, staggered breathing so the rays twinkle at the spark's own calm pace
const RAYS = [
  [-66, 9, 4.2, 0, '#f43f5e'],
  [-44, 13, 5.0, 1.4, '#f59e0b'],
  [-22, 16, 4.6, 0.7, '#a3e635'],
  [0, 20, 5.4, 2.1, '#22d3ee'],
  [22, 16, 4.8, 1.0, '#6366f1'],
  [44, 13, 5.2, 2.6, '#d946ef'],
  [66, 9, 4.4, 0.4, '#f43f5e'],
];
const SPECTRUM = 'conic-gradient(#f43f5e, #f59e0b, #a3e635, #22d3ee, #6366f1, #d946ef, #f43f5e)';

/**
 * Fairy-tale spark that rides the glyph outline: a multicoloured swirling
 * core and glow with long, breathing rays, the palette drifting slowly.
 */
export default function WordmarkSpark() {
  return (
    <span
      className="absolute"
      style={{
        left: 'var(--gx, -100px)',
        top: 'var(--gy, -100px)',
        transform: 'rotate(var(--ga, 0deg)) scaleY(var(--gs, 1)) scale(1.25)',
        opacity: 'var(--go, 1)',
        animation: 'dividerHue 9s linear infinite',
      }}
    >
      {/* Swirling rainbow glow hugging the rim */}
      <span
        className="absolute rounded-full"
        style={{ width: 18, height: 18, left: -9, top: -9, background: SPECTRUM, opacity: 0.55, filter: 'blur(4px)', animation: 'sparkSpin 4s linear infinite' }}
      />
      {RAYS.map(([deg, len, dur, delay, color]) => (
        <span key={deg} className="absolute" style={{ left: -0.5, bottom: 0, transform: `rotate(${deg}deg)`, transformOrigin: 'bottom center' }}>
          <span
            className="block rounded-full"
            style={{
              width: 1,
              height: len,
              background: `linear-gradient(to top, ${color}, transparent)`,
              boxShadow: `0 0 2px ${color}`,
              transformOrigin: 'bottom center',
              animation: `rayPulse ${dur}s ease-in-out ${delay}s infinite alternate`,
            }}
          />
        </span>
      ))}
    </span>
  );
}