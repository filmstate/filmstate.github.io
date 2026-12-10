import { useEffect, useState } from 'react';

// Phones: anything below the tablet range
const read = () => window.innerWidth < 768;

export default function useMobileMode() {
  const [mobile, setMobile] = useState(read);
  useEffect(() => {
    const on = () => setMobile(read());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return mobile;
}

// Shared panel width: 736px on larger screens, the screen minus page margins on phones
export function usePanelWidth() {
  const mobile = useMobileMode();
  return mobile ? window.innerWidth - 48 : 736;
}