import React from 'react';

const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)';

const fmt = (s) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
};

/**
 * Playhead rail: a faint full-length line, a bright rainbow played segment and
 * neutral grey timecodes pinned to either end.
 */
export default function PlayerProgressLine({ width, progress, duration }) {
  const p = Math.min(Math.max(progress, 0), 1);

  return (
    <div className="relative mx-auto h-[18px]" style={{ width }}>
      <div className="absolute left-0 right-0 bottom-0 h-px bg-white/15" />
      <div
        className="absolute left-0 bottom-0 h-[2px]"
        style={{
          width: `${p * 100}%`,
          transition: 'width 0.2s linear',
          background: RAINBOW,
          backgroundSize: `${width}px 100%`,
          animation: 'dividerHue 3s linear infinite',
        }}
      />
      <span className="absolute left-0 bottom-[5px] whitespace-nowrap font-mono text-[14px] tracking-[0.18em] text-zinc-400">
        {fmt(p * duration)}
      </span>
      <span className="absolute right-0 bottom-[5px] whitespace-nowrap font-mono text-[14px] tracking-[0.18em] text-zinc-600">
        {fmt(duration)}
      </span>
    </div>
  );
}