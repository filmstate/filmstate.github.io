import React from 'react';

const STOPS = ['#22d3ee', '#a78bfa', '#f472b6', '#fb923c', '#facc15', '#4ade80', '#22d3ee'];

/**
 * The mini-player's playhead rail bent along an arc: a faint hairline track and
 * a hairline rainbow played segment that grows along the same path.
 */
export default function ArcProgressLine({ d, progress, visible = true }) {
  const p = Math.min(Math.max(progress, 0), 1);

  return (
    <g style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.3s ease' }}>
      <defs>
        <linearGradient id="arcRainbow" x1="0" y1="0" x2="1" y2="0">
          {STOPS.map((c, i) => (
            <stop key={i} offset={i / (STOPS.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <path d={d} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.4" />
      <path
        d={d}
        fill="none"
        stroke="url(#arcRainbow)"
        strokeWidth="1.4"
        pathLength="1"
        strokeDasharray={`${p} 1`}
        style={{ transition: 'stroke-dasharray 0.2s linear', animation: 'dividerHue 3s linear infinite' }}
      />
    </g>
  );
}