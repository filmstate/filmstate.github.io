import { useCallback, useState } from 'react';
import { coverBounds } from '@/lib/coverBounds';

/**
 * Measures a cover's real artwork box once the <img> has decoded.
 * Returns [fit, onLoad] where fit is { box, imageAspect } or null.
 */
export default function useCoverBounds(enabled) {
  const [fit, setFit] = useState(null);

  const onLoad = useCallback(
    (e) => {
      if (!enabled) return;
      const img = e.currentTarget;
      if (!img.naturalWidth || !img.naturalHeight) return;
      setFit({
        box: coverBounds(img),
        imageAspect: img.naturalWidth / img.naturalHeight,
      });
    },
    [enabled]
  );

  return [enabled ? fit : null, onLoad];
}