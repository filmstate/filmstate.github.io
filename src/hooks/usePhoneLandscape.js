import { useEffect, useState } from 'react';

// A phone turned sideways: wide but short
const read = () => window.innerWidth > window.innerHeight && window.innerHeight < 500;

export default function usePhoneLandscape() {
  const [on, setOn] = useState(read);
  useEffect(() => {
    const update = () => setOn(read());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return on;
}