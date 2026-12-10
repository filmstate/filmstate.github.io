import { useEffect, useRef } from 'react';
import { HOUSE_LERP, HOUSE_DECAY } from '@/lib/motion';

/**
 * Elastic grid scroll: while the page scrolls, each card lags behind by an
 * amount based on its distance from the row centre, forming a soft arch that
 * springs back to rest when scrolling stops. Shares the site's house easing.
 */
export default function useElasticScroll(strength = 0.36) {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    // Phones and touch screens get no per-frame DOM pass at all: the arch is a
    // desktop flourish and every skipped frame is battery and jank saved
    if (window.innerWidth < 768) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let last = window.scrollY;
    let vel = 0;
    let smooth = 0;
    let raf = 0;

    const onScroll = () => {
      const y = window.scrollY;
      vel = y - last;
      last = y;
    };

    const tick = () => {
      smooth += (vel - smooth) * HOUSE_LERP;
      vel *= HOUSE_DECAY;
      if (Math.abs(smooth) < 0.02) smooth = 0;

      // Skip the DOM pass entirely while everything is at rest
      if (smooth !== 0 || vel !== 0) {
        root.querySelectorAll('[data-elastic-row]').forEach((row, rowIndex) => {
          // Softness eases in across the first rows instead of jumping
          const rowSoftness = rowIndex === 0 ? 0.7 : rowIndex === 1 ? 0.85 : 1;
          const cards = row.children;
          const n = cards.length;
          const mid = (n - 1) / 2;
          for (let i = 0; i < n; i++) {
            const lin = mid === 0 ? 0 : Math.abs(i - mid) / mid;
            // Ease-in: near-centre cards barely move, outer cards ramp up strongly
            const d = Math.pow(lin, 2.2);
            const shift = smooth * strength * d * 8 * rowSoftness;
            const scale = 1 - Math.min(Math.abs(smooth) * 0.002 * d * rowSoftness, 0.055);
            cards[i].style.transform = `translate3d(0, ${shift}px, 0) scale(${scale})`;
          }
        });
      }

      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [strength]);

  return ref;
}