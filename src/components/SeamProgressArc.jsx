import React, { useRef } from 'react';
import useElementWidth from '@/hooks/useElementWidth';
import { arcPath, curveDepth } from '@/lib/arcText';
import ArcProgressLine from '@/components/ArcProgressLine';
import { formatTime } from '@/lib/trailerPosition';

const PAD = 24;
const HIT = 18;

/**
 * The concave seam between the cinema frame and the copy band, doubling as the
 * trailer scrub bar: click anywhere on the curve to jump there, drag to scrub.
 * Timecodes sit 24px in from either end while the trailer is active.
 */
export default function SeamProgressArc({ progress, currentTime, duration, active, onSeek }) {
  const [ref, width] = useElementWidth();
  const dragging = useRef(false);
  const depth = curveDepth(width);
  const h = Math.ceil(depth) + 4;
  const p = Math.min(Math.max(progress, 0), 1);

  const seekAt = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onSeek?.((e.clientX - rect.left) / rect.width);
  };

  const onPointerDown = (e) => {
    if (!onSeek) return;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    seekAt(e);
  };
  const onPointerMove = (e) => dragging.current && seekAt(e);
  const onPointerUp = () => {
    dragging.current = false;
  };

  return (
    <div ref={ref} className="absolute left-0 right-0 bottom-0" style={{ height: h }}>
      {width > 0 && (
        <svg width={width} height={h} className="absolute inset-0 overflow-visible pointer-events-none" aria-hidden="true">
          <ArcProgressLine d={arcPath(width, h - 1, depth)} progress={p} visible={active} />
        </svg>
      )}

      {/* invisible hit strip around the hairline so the seam is easy to grab */}
      <div
        role="slider"
        aria-label="Trailer position"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(p * 100)}
        className="absolute left-0 right-0 z-10"
        style={{ bottom: -HIT / 2, height: HIT + h, cursor: onSeek ? 'pointer' : 'default', touchAction: 'none' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />

      <div
        className="absolute bottom-[7px] flex justify-end font-mono text-[14px] tracking-[0.18em] pointer-events-none"
        style={{ left: PAD, right: PAD, opacity: active ? 1 : 0, transition: 'opacity 0.3s ease', textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}
      >
        <span className="text-white/70">-{formatTime(Math.max(0, (duration || 0) - (currentTime || 0)))}</span>
      </div>
    </div>
  );
}