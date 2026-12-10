import React, { useMemo } from 'react';
import { titleCase } from '@/lib/titleCase';
import useMovieLogline from '@/hooks/useMovieLogline';
import { curveDepth, arcPath, wrapText } from '@/lib/arcText';
import useElementWidth from '@/hooks/useElementWidth';
import ArcText from '@/components/ArcText';
import ActionButtons from '@/components/ActionButtons';

const PAD = 20;
const HEIGHT = 144;
const TITLE_SIZE = 17.6;
const TOP_Y = 31; // first baseline of title and tags
const DESC_LAST_Y = 110; // baseline of the description's last line

/** Phone copy band under the movie frame: every line rides its own gentle arc, as on desktop. */
export default function MobileMovieCopyBand({ item, info, mark, onAct }) {
  const [ref, w] = useElementWidth();
  const logline = useMovieLogline(item, info);
  const year = info?.year || (item.year ? String(item.year) : '');
  const tags = [item.genre, year, info?.length || item.length]
    .filter(Boolean)
    .map((v) => titleCase(String(v)).replace(/\bminutes?\b|\bmins\b/gi, 'min'));
  // Genre and year share the first line, split by the desktop's dot; length sits below
  const tagLines = [tags.slice(0, 2).join(' · '), ...tags.slice(2)].filter(Boolean);
  const raw = logline ? logline.trim().replace(/\.+$/, '') : 'loading details…';
  const text = raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();

  const titleLines = useMemo(
    () => (w ? wrapText(titleCase(item.title), `400 ${TITLE_SIZE}px "Stack Sans Notch"`, w / 2 - PAD, 2) : []),
    [w, item.title]
  );
  const descLines = useMemo(() => (w ? wrapText(text, '400 14px GoogleSansFlex', w * 0.55, 2) : []), [w, text]);

  const depth = w ? curveDepth(w) : 0;
  const arc = (y) => arcPath(w, y, depth);
  const clip = w ? `path('M0,0 L${w},0 L${w},${HEIGHT} Q${w / 2},${HEIGHT - depth} 0,${HEIGHT} Z')` : undefined;
  const descY = (i) => DESC_LAST_Y - (descLines.length - 1 - i) * 18;

  return (
    <div ref={ref} className="relative w-full bg-zinc-900/90 backdrop-blur-sm" style={{ height: HEIGHT, clipPath: clip }}>
      {w > 0 && (
        <svg width={w} height={HEIGHT} className="absolute inset-0 overflow-visible">
          {titleLines.map((t, i) => (
            <ArcText key={`t${i}`} d={arc(TOP_Y + i * 18.5)} offset={PAD} className="font-display" fill="#d4d4d8" style={{ fontSize: TITLE_SIZE, letterSpacing: '-0.01em' }}>{t}</ArcText>
          ))}
          {tagLines.map((t, i) => (
            <ArcText key={`g${i}`} d={arc(TOP_Y + i * 21)} offset={w - PAD} anchor="end" className="text-caption-italic normal-case" fill="#8b8b93">{t}</ArcText>
          ))}
          {descLines.map((t, i) => (
            <ArcText key={`d${i}`} d={arc(descY(i))} offset={PAD} className="text-caption-plain" fill={logline ? '#8b8b93' : '#3f3f46'}>{t}</ArcText>
          ))}
        </svg>
      )}
      {onAct && (
        <div className="absolute" style={{ right: PAD, bottom: 24 + depth / 2, transform: 'scale(0.81)', transformOrigin: 'bottom right' }}>
          <ActionButtons mark={mark || {}} onAct={(t) => onAct(item, t)} large />
        </div>
      )}
    </div>
  );
}