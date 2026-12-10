import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Link2, Mail, Share2, Star, X } from 'lucide-react';
import { posterUrl, formatRuntime } from '@/lib/tmdb';
import { moviePath } from '@/lib/movieLinks';
import BrandMark from '@/components/share/BrandMark';

const enc = (value) => encodeURIComponent(value);

// Every network shares the same link; each keeps its own brand mark, drawn
// white on its own colour so the row reads as one strip of brands.
const NETWORKS = [
  { key: 'facebook', name: 'Facebook', color: '#1877F2', href: (u) => `https://www.facebook.com/sharer/sharer.php?u=${enc(u)}` },
  { key: 'x', name: 'X', color: '#2b2b31', mono: true, href: (u, t) => `https://twitter.com/intent/tweet?url=${enc(u)}&text=${enc(t)}` },
  { key: 'whatsapp', name: 'WhatsApp', color: '#25D366', href: (u, t) => `https://wa.me/?text=${enc(`${t} ${u}`)}` },
  { key: 'telegram', name: 'Telegram', color: '#26A5E4', href: (u, t) => `https://t.me/share/url?url=${enc(u)}&text=${enc(t)}` },
  { key: 'messenger', name: 'Messenger', color: '#0084FF', href: (u) => `fb-messenger://share/?link=${enc(u)}` },
  { key: 'reddit', name: 'Reddit', color: '#FF4500', href: (u, t) => `https://www.reddit.com/submit?url=${enc(u)}&title=${enc(t)}` },
  { key: 'email', name: 'Email', icon: Mail, color: '#3f3f46', mono: true, href: (u, t) => `mailto:?subject=${enc(t)}&body=${enc(u)}` },
];

/**
 * The share sheet, kept small on purpose: the film, the link, and every
 * network one tap away — all inside a single compact panel.
 */
export default function ShareDialog({ movie, onClose }) {
  const [copied, setCopied] = useState(false);

  const url = useMemo(() => `${window.location.origin}${moviePath(movie)}`, [movie]);
  const text = useMemo(
    () => `${movie.title}${movie.year ? ` (${movie.year})` : ''} — on FilmState`,
    [movie],
  );
  const meta = [movie.year, formatRuntime(movie.runtime), (movie.genres || [])[0]]
    .filter(Boolean)
    .join('  ·  ');

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const copy = async () => {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const nativeShare = async () => {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title: text, text, url });
      onClose();
    } catch (err) {
      // the sheet was dismissed — nothing to do
    }
  };

  const tileClass =
    'group flex flex-col items-center gap-1.5 rounded-[9px] border border-white/10 bg-white/5 py-2 transition-colors hover:border-white/30';

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Share ${movie.title}`}
    >
      <div
        className="relative my-auto w-full max-w-[392px] rounded-[14px] border border-white/15 bg-zinc-950 p-4 shadow-[0_30px_90px_-35px_rgba(0,0,0,0.9)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 text-zinc-400">
              <Share2 size={11} />
            </span>
            <h2 className="font-display text-[15px] leading-none text-zinc-100">Share this film</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share sheet"
            className="-mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 text-zinc-400 transition-colors hover:border-white/50 hover:text-white"
          >
            <X size={13} />
          </button>
        </div>

        {/* The film itself, as a single quiet strip */}
        <div className="mt-3.5 flex items-center gap-2.5 rounded-[10px] border border-white/10 bg-white/5 p-2">
          <img
            src={posterUrl(movie.poster, 'w185')}
            alt=""
            className="h-[54px] w-9 shrink-0 rounded-[4px] object-cover ring-1 ring-white/10"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-[14px] leading-tight text-zinc-100">{movie.title}</p>
            <p className="mt-1 truncate text-[12px] italic text-zinc-500">{meta}</p>
          </div>
          {movie.rating ? (
            <span className="flex shrink-0 items-center gap-1 text-[11px] text-zinc-400">
              <Star size={10} className="fill-amber-300 text-amber-300" />
              {movie.rating.toFixed(1)}
            </span>
          ) : null}
        </div>

        <div className="mt-2.5 flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 py-1 pl-3 pr-1">
          <Link2 size={12} className="shrink-0 text-zinc-500" />
          <input
            readOnly
            value={url}
            onFocus={(e) => e.target.select()}
            aria-label="Film link"
            className="min-w-0 flex-1 bg-transparent text-[12px] text-zinc-300 outline-none"
          />
          <button
            type="button"
            onClick={copy}
            className="flex shrink-0 items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[11px] text-zinc-300 transition-colors hover:border-white/50 hover:text-white"
          >
            {copied ? <Check size={10} className="text-green-400" /> : <Copy size={10} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {NETWORKS.map((network) => {
            const Icon = network.icon;
            return (
              <a
                key={network.key}
                href={network.href(url, text)}
                target="_blank"
                rel="noopener noreferrer"
                className={tileClass}
              >
                {/* Coloured brands always carry a white mark; the monochrome
                    ones (X, email) let the room decide plate and ink */}
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-[8px] ${
                    network.mono ? 'share-mono text-white' : ''
                  }`}
                  style={network.mono ? { backgroundColor: network.color } : { backgroundColor: network.color, color: '#fff' }}
                >
                  {Icon ? <Icon size={14} /> : <BrandMark name={network.key} className="h-[15px] w-[15px]" />}
                </span>
                <span className="text-[11px] leading-none text-zinc-400 transition-colors group-hover:text-white">
                  {network.name}
                </span>
              </a>
            );
          })}

          <button type="button" onClick={nativeShare} className={tileClass}>
            <span
              className="share-mono flex h-8 w-8 items-center justify-center rounded-[8px] text-white"
              style={{ backgroundColor: '#3f3f46' }}
            >
              <Share2 size={14} />
            </span>
            <span className="text-[11px] leading-none text-zinc-400 transition-colors group-hover:text-white">
              More
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}