import React from 'react';

const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)';

const BAR = 1; // hairline bars
const GAP = 3.5; // bars sit 30% closer together
const SPAN = 120; // gradient run each bar rides, so hues travel bar to bar

// Five hairline bars, each with its own resting height and beat timing
const BARS = [
  { height: 62, duration: 0.62, delay: 0 },
  { height: 100, duration: 0.48, delay: 0.14 },
  { height: 45, duration: 0.7, delay: 0.07 },
  { height: 82, duration: 0.54, delay: 0.21 },
  { height: 34, duration: 0.66, delay: 0.3 },
];

/**
 * Sound meter: five hairline bars cut from one shared rainbow that travels from
 * bar to bar, the way the tag borders and dividers cycle hue. Pulses while
 * playing, freezes in place on pause.
 */
export default function SoundVisualizer({ playing, height = 24 }) {
  const width = BARS.length * BAR + (BARS.length - 1) * GAP;
  const step = SPAN / BARS.length;

  return (
    <div className="flex items-end" style={{ width, height, gap: GAP }} aria-hidden="true">
      {BARS.map((b, i) => (
        <span
          key={i}
          className="block shrink-0"
          style={{
            width: BAR,
            height: `${b.height}%`,
            transformOrigin: 'bottom',
            background: RAINBOW,
            backgroundSize: `${SPAN}px 100%`,
            backgroundRepeat: 'repeat',
            '--sweep-start': `${-i * step}px`,
            '--sweep-span': `${SPAN}px`,
            animation: `meterBar ${b.duration}s ease-in-out ${b.delay}s infinite alternate, meterSweep 3s linear infinite`,
            animationPlayState: playing ? 'running' : 'paused',
          }}
        />
      ))}
    </div>
  );
}