import React from 'react';
import PanelShell from '@/components/PanelShell';
import SquareDetailsPanel from '@/components/SquareDetailsPanel';
import MovieDetailsPanel from '@/components/MovieDetailsPanel';
import BookDetailsPanel from '@/components/BookDetailsPanel';
import useCardDetails from '@/hooks/useCardDetails';

/** Picks the panel layout for the open card: cinematic for movies, reading panel for books, square otherwise. */
export default function CardDetailsPanel({ item, category, anchorRef, onClose, mark = {}, onAct, weights }) {
  const info = useCardDetails(item, category);
  const isMovie = category === 'Movies';
  const isBook = category === 'Books';
  const Layout = isMovie ? MovieDetailsPanel : isBook ? BookDetailsPanel : SquareDetailsPanel;

  return (
    <PanelShell anchorRef={anchorRef} onClose={onClose} fullscreen={isMovie} lowered={isBook}>
      <Layout item={item} info={info} onClose={onClose} mark={mark} onAct={onAct} weights={weights} />
    </PanelShell>
  );
}