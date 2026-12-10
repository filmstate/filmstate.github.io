import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useVibe from '@/hooks/useVibe';
import CardDetailsPanel from '@/components/CardDetailsPanel';
import DetailsScrim from '@/components/DetailsScrim';

export const OPEN_ITEM = 'open-item-overlay';
export const OVERLAY_TOGGLE = 'search-overlay-toggle';

/** Opens a search result's details card over whatever page is showing. */
export default function SearchItemOverlay() {
  // A result picked on a page without this overlay arrives via navigation state
  const location = useLocation();
  const navigate = useNavigate();
  const [item, setItem] = useState(location.state?.openItem || null);

  useEffect(() => {
    if (location.state?.openItem) navigate(location.pathname + location.search, { replace: true, state: null });
  }, []);
  const { weights, marks, act } = useVibe();

  useEffect(() => {
    const onOpen = (e) => setItem(e.detail);
    window.addEventListener(OPEN_ITEM, onOpen);
    return () => window.removeEventListener(OPEN_ITEM, onOpen);
  }, []);

  // Freeze every carousel behind the card while it is open
  useEffect(() => {
    window.__searchOverlayOpen = !!item;
    window.dispatchEvent(new Event(OVERLAY_TOGGLE));
  }, [item]);

  if (!item) return null;
  return (
    <>
      <DetailsScrim />
      <CardDetailsPanel key={item.id} item={item} category={item.category} onClose={() => setItem(null)} mark={marks[item.id]} onAct={act} weights={weights} />
    </>
  );
}