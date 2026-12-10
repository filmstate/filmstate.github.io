import React, { useEffect, useRef, useState } from 'react';
import { createBarrel } from '@/lib/barrelCarousel';
import CarouselEdgeFade from '@/components/CarouselEdgeFade';
import { useTheme } from '@/lib/ThemeContext';

export default function BarrelCarousel({ items, aspect, height, onSelect, frozen = false, showLabels = true, labelGapPx, gapPx = 0, scale = 1, aspectFor = null, bleed = 0, paper = false, idleSpin, curved = false }) {
  const { bright } = useTheme();
  const ink = bright ? 'dark' : 'light';
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const [fitHeight, setFitHeight] = useState(null);
  const [overlayOpen, setOverlayOpen] = useState(() => !!window.__searchOverlayOpen);
  useEffect(() => {
    const onToggle = () => setOverlayOpen(!!window.__searchOverlayOpen);
    window.addEventListener('search-overlay-toggle', onToggle);
    return () => window.removeEventListener('search-overlay-toggle', onToggle);
  }, []);
  frozen = frozen || overlayOpen;
  const frozenRef = useRef(frozen);
  frozenRef.current = frozen;

  useEffect(() => {
    if (!canvasRef.current || !items.length) return;
    const [aw, ah] = aspect.split('/').map((n) => parseFloat(n));
    const engine = createBarrel({
      canvas: canvasRef.current,
      items,
      aspect: aw / ah,
      onSelect,
      onHeight: setFitHeight,
      showLabels,
      gapPx,
      scale,
      aspectFor,
      bleed,
      paper,
      curved,
      ink,
      ...(idleSpin !== undefined ? { idleSpin } : {}),
      ...(labelGapPx !== undefined ? { labelGapPx } : {}),
    });
    engineRef.current = engine;
    // A rebuilt engine keeps the freeze of an already open card
    engine.setFrozen(frozenRef.current);
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [items, aspect, onSelect, showLabels, labelGapPx, gapPx, scale, aspectFor, bleed, paper, idleSpin, curved]);

  useEffect(() => {
    engineRef.current?.setFrozen(frozen);
  }, [frozen]);

  useEffect(() => {
    engineRef.current?.setInk(ink);
  }, [ink]);

  const h = fitHeight || height;

  return (
    <div className="relative select-none overflow-hidden" style={{ height: h }}>
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ width: '100%', height: h, touchAction: 'pan-y' }}
      />

      <CarouselEdgeFade />
    </div>
  );
}