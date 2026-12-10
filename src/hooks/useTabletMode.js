import { useEffect, useState } from 'react';

// 'portrait' (768–1024px), 'landscape' (1025–1366px), or null (mobile/desktop)
const read = () => {
  const w = window.innerWidth;
  if (w >= 768 && w <= 1024) return 'portrait';
  if (w > 1024 && w <= 1366) return 'landscape';
  return null;
};

export default function useTabletMode() {
  const [mode, setMode] = useState(read);
  useEffect(() => {
    const on = () => setMode(read());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return mode;
}