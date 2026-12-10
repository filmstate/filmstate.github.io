import React, { useRef, useState } from 'react';
import { Mic } from 'lucide-react';

/**
 * Speaks-to-search control at the right end of the field. Uses the browser's
 * own speech recognition and hands the transcript back as it arrives.
 */
export default function VoiceSearchButton({ onResult }) {
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);

  const start = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return;
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const rec = new Recognition();
    recRef.current = rec;
    rec.lang = navigator.language || 'en-US';
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e) => {
      const text = Array.from(e.results).map((r) => r[0].transcript).join(' ').trim();
      if (text) onResult(text);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    setListening(true);
    rec.start();
  };

  return (
    <button
      type="button"
      onClick={start}
      aria-label={listening ? 'Stop voice search' : 'Search by voice'}
      className={`absolute right-3 max-[767px]:right-5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center transition-colors ${
        listening ? 'text-white' : 'text-zinc-500 hover:text-zinc-200'
      }`}
    >
      {/* While listening the mic wears the active-page underline's rainbow */}
      <svg width="0" height="0" className="absolute" aria-hidden>
        <linearGradient id="micRainbow" x1="0" y1="0" x2="1" y2="0">
          {['#22d3ee', '#a78bfa', '#f472b6', '#fb923c', '#facc15', '#4ade80'].map((c, i) => (
            <stop key={c} offset={i / 5} stopColor={c} />
          ))}
        </linearGradient>
      </svg>
      <Mic
        className="h-4 w-4"
        strokeWidth={1.5}
        stroke={listening ? 'url(#micRainbow)' : 'currentColor'}
        style={listening ? { animation: 'dividerHue 3s linear infinite' } : undefined}
      />
      {listening && (
        <span className="absolute inset-0 rounded-full border border-white/40 animate-ping" />
      )}
    </button>
  );
}