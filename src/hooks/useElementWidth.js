import { useEffect, useState } from 'react';

export default function useElementWidth() {
  const [el, setEl] = useState(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);

  return [setEl, width];
}