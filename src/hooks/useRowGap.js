import { useEffect, useState } from 'react';

/**
 * Watches the real gap a justify-between row settles on — remeasuring as covers
 * load and resize — so short rows can be spaced identically.
 */
export default function useRowGap(rowRef) {
  const [gap, setGap] = useState(null);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    const measure = () => {
      const kids = Array.from(row.children);
      if (kids.length < 2) return;
      const sum = kids.reduce((n, k) => n + k.getBoundingClientRect().width, 0);
      if (!sum) return;
      const next = (row.clientWidth - sum) / (kids.length - 1);
      if (next > 0) setGap(next);
    };

    const ro = new ResizeObserver(measure);
    ro.observe(row);
    Array.from(row.children).forEach((k) => ro.observe(k));
    measure();
    return () => ro.disconnect();
  }, [rowRef]);

  return gap;
}