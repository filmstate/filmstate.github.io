import React, { useEffect, useState } from 'react';

const KEY = 'filmstate_consent';
const SIGNALS = ['analytics_storage', 'ad_storage', 'ad_user_data', 'ad_personalization'];

const push = (args) => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(args);
};

/** Tells Consent Mode what the visitor just allowed, for all four signals. */
const send = (granted) => {
  const value = granted ? 'granted' : 'denied';
  const payload = { consent: 'update' };
  SIGNALS.forEach((signal) => {
    payload[signal] = value;
  });
  push(['consent', 'update', payload]);
};

/**
 * The visitor's answer about being measured. Nothing loads until they choose:
 * index.html starts every signal denied, and this is what switches them on — or
 * keeps them off. Reopened from "Cookie settings" in the footer.
 */
export default function ConsentBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let saved = null;
    try {
      saved = window.localStorage.getItem(KEY);
    } catch {
      saved = null;
    }
    if (saved === 'granted' || saved === 'denied') {
      // The saved choice has to be replayed on every load: dataLayer starts empty.
      send(saved === 'granted');
      setOpen(false);
    } else {
      setOpen(true);
    }

    const reopen = () => setOpen(true);
    window.addEventListener('filmstate:cookies', reopen);
    return () => window.removeEventListener('filmstate:cookies', reopen);
  }, []);

  const decide = (granted) => {
    try {
      window.localStorage.setItem(KEY, granted ? 'granted' : 'denied');
    } catch {
      /* a browser refusing storage keeps the choice for this visit only */
    }
    send(granted);
    setOpen(false);
  };

  if (!open) return null;

  const button =
    'flex-1 border px-4 py-2.5 text-caption-label transition-colors';

  return (
    <div
      role="dialog"
      aria-label="Cookies and measurement"
      className="fixed inset-x-0 bottom-0 z-[9999] border-t border-white/15 bg-zinc-950/95 px-5 py-4 backdrop-blur-xl"
    >
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-4 min-[768px]:flex-row min-[768px]:items-center min-[768px]:justify-between">
        <p className="max-w-[62ch] text-caption-italic text-zinc-400">
          We measure how the site is used to decide what to programme next. Nothing is stored until you choose —
          and the answer is kept on this device only.
        </p>
        <div className="flex shrink-0 gap-3 min-[768px]:w-[280px]">
          <button
            type="button"
            onClick={() => decide(false)}
            className={`${button} border-white/25 text-zinc-300 hover:border-white/60 hover:text-white`}
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => decide(true)}
            className={`${button} border-white bg-white text-black hover:bg-zinc-200`}
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}