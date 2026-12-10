import React, { useEffect, useRef, useState } from 'react';
import { Pause, Loader2, RotateCcw } from 'lucide-react';

const HIDE_AFTER = 2500;

/**
 * Centered transport ring over the trailer frame. While playing it dissolves
 * after a short idle and comes back whenever the pointer moves across the
 * frame; once the clip has ended it becomes a replay control.
 */
export default function TrailerPlayRing({ playing, loading, ended, onToggle }) {
  const [visible, setVisible] = useState(true);
  const timer = useRef(null);

  const arm = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(false), HIDE_AFTER);
  };

  useEffect(() => {
    if (playing) arm();
    else {
      clearTimeout(timer.current);
      setVisible(true);
    }
    return () => clearTimeout(timer.current);
  }, [playing]);

  const wake = () => {
    setVisible(true);
    if (playing) arm();
  };

  const label = loading ? 'Loading trailer' : ended ? 'Replay trailer' : playing ? 'Pause trailer' : 'Play trailer';

  return (
    <div className="absolute inset-0 flex items-center justify-center" onPointerMove={wake}>
      <button
        type="button"
        onClick={onToggle}
        disabled={loading}
        aria-label={label}
        className="w-[72px] h-[72px] rounded-full flex items-center justify-center bg-black/35 border border-white/20 backdrop-blur-md text-white/90 hover:scale-105 [&>*]:drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]"
        style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.6s ease, transform 0.2s ease', pointerEvents: visible ? 'auto' : 'none' }}
      >
        {loading ? (
          <Loader2 size={24} className="animate-spin" />
        ) : ended ? (
          <RotateCcw size={24} />
        ) : playing ? (
          <Pause size={24} fill="currentColor" />
        ) : (
          <span
            className="block translate-x-[2px]"
            style={{ width: 0, height: 0, borderTop: '13px solid transparent', borderBottom: '13px solid transparent', borderLeft: '21px solid rgba(255,255,255,0.92)' }}
          />
        )}
      </button>
    </div>
  );
}