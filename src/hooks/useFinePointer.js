import { useEffect, useState } from 'react';

const QUERY = '(hover: hover) and (pointer: fine)';

// True when a mouse or trackpad drives the page; false on touch-only screens
export default function useFinePointer() {
  const [fine, setFine] = useState(() => window.matchMedia(QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const on = () => setFine(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return fine;
}