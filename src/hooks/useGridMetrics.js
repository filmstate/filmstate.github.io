import { useEffect, useState } from 'react';

// The Discover mosaic's own geometry: 24px page margin, 7 cards, 37px gaps.
// Header and footer elements align to these column edges, so the numbers live
// in one place rather than being re-derived per component.
const PAGE_X = 24;
const GAP = 37;
const PER_ROW = 7;

function compute() {
  // Measure the real content column (main's box), so the numbers match the
  // grid even when a scrollbar narrows the page
  const main = document.querySelector('main');
  const inner = main ? main.clientWidth - PAGE_X * 2 : document.documentElement.clientWidth - PAGE_X * 2;
  const card = (inner - GAP * (PER_ROW - 1)) / PER_ROW;
  return { viewport: inner + PAGE_X * 2, card };
}

export default function useGridMetrics() {
  const [metrics, setMetrics] = useState(compute);

  useEffect(() => {
    const measure = () => setMetrics(compute());
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Left edge of the nth card, and right edge of the nth card (1-based)
  const cardLeft = (n) => PAGE_X + (n - 1) * (metrics.card + GAP);
  const cardRight = (n) => cardLeft(n) + metrics.card;

  return { ...metrics, cardLeft, cardRight };
}