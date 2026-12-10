import React, { useRef, useState } from 'react';

const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)';

/**
 * The transport rail: watched part in rainbow, buffered part a shade lighter
 * than the rest, and a head that follows the pointer while dragging.
 */
export default function PlayerScrubber({ progress = 0, loaded = 0, onSeek }) {
  const barRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const fractionAt = (clientX) => {
    const box = barRef.current?.getBoundingClientRect();
    if (!box?.width) return 0;
    return Math.min(Math.max((clientX - box.left) / box.width, 0), 1);
  };

  const start = (event) => {
    event.stopPropagation();
    barRef.current?.setPointerCapture?.(event.pointerId);
    setDragging(true);
    onSeek(fractionAt(event.clientX));
  };

  const move = (event) => {
    if (!dragging) return;
    event.stopPropagation();
    onSeek(fractionAt(event.clientX));
  };

  const end = () => setDragging(false);

  return (
    <div
      ref={barRef}
      role="slider"
      tabIndex={-1}
      aria-label="Seek through the trailer"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onClick={(event) => event.stopPropagation()}
      className="group/bar relative flex h-7 flex-1 cursor-pointer touch-none items-center"
    >
      <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/20">
        <div className="absolute inset-y-0 left-0 bg-white/25" style={{ width: `${Math.min(loaded * 100, 100)}%` }} />
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${Math.min(progress * 100, 100)}%`, backgroundImage: RAINBOW }}
        />
      </div>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.65)] transition-opacity duration-200 ${
          dragging ? 'opacity-100' : 'opacity-0 group-hover/bar:opacity-100'
        }`}
        style={{ left: `${Math.min(progress * 100, 100)}%` }}
      />
    </div>
  );
}