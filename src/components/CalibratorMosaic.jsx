import React, { useRef } from 'react';
import CalibratorTile from '@/components/CalibratorTile';
import useElasticScroll from '@/hooks/useElasticScroll';
import useRowGap from '@/hooks/useRowGap';

const BASE_H = 114;
const PER_ROW = 8;

/**
 * Interleaved Movies / Music / Books / Games covers laid out in fixed rows so the
 * grid can carry the same elastic scroll arch the Discover mosaic uses.
 */
export default function CalibratorMosaic({ items, scale, marks, onAct }) {
  const height = Math.round((BASE_H * scale) / 100);
  const gridRef = useElasticScroll();
  const firstRowRef = useRef(null);

  const rows = [];
  for (let i = 0; i < items.length; i += PER_ROW) rows.push(items.slice(i, i + PER_ROW));

  // The full rows sit justify-between, so a short tail row copies their real gap
  const gap = useRowGap(firstRowRef);

  return (
    <div ref={gridRef} className="flex flex-col">
      {rows.map((row, r) => {
        const full = row.length === PER_ROW;
        return (
          <div
            key={r}
            ref={r === 0 ? firstRowRef : undefined}
            data-elastic-row
            className={`flex gap-x-6 py-6 -my-6 ${full ? 'justify-between' : 'justify-start'}`}
            style={!full && gap ? { columnGap: `${gap}px` } : undefined}
          >
            {row.map((item, c) => (
              <div key={item.id} className="shrink-0 will-change-transform">
                <CalibratorTile
                  item={item}
                  index={r * PER_ROW + c}
                  height={height}
                  mark={marks[item.id]}
                  onAct={onAct}
                />
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}