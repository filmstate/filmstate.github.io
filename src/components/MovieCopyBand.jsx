import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { titleCase } from '@/lib/titleCase';
import useElementWidth from '@/hooks/useElementWidth';
import useMovieLogline from '@/hooks/useMovieLogline';
import useTabletMode from '@/hooks/useTabletMode';
import { arcPath, curveDepth, wrapText } from '@/lib/arcText';
import ArcText from '@/components/ArcText';
import ActionButtons from '@/components/ActionButtons';
import MovieMetaTags from '@/components/MovieMetaTags';

const PAD = 24;
const HEIGHT = 135;
// 20px title, baseline pushed so its caps read a clear 24px below the top edge
const TITLE_SIZE = 22;
const TITLE_Y = PAD + 20;
// Two-line description; the last line's descenders end ~24px above the bottom
const DESC_LINE = 20;
const DESC_LAST_Y = HEIGHT - PAD - 5;
const DESC_FIRST_Y = DESC_LAST_Y - DESC_LINE;
// Like + Save (29px) centred on the description block
const ACTIONS_TOP = Math.round((DESC_FIRST_Y - 10 + DESC_LAST_Y) / 2 - 14.5);
const COPY_RATIO = 0.352 * 0.9;

/**
 * Copy band BELOW the movie frame, bent along the frame's concave bottom curve:
 * every text line rides its own arc. Title + metadata share the top line; a
 * two-line description and Like + Save share the bottom block.
 */
export default function MovieCopyBand({ item, info, mark, onAct }) {
  const [setEl, width] = useElementWidth();
  const bandRef = useRef(null);
  const ref = (node) => { bandRef.current = node; setEl(node); };
  // Left edge of the header search field, in band coordinates
  const [searchX, setSearchX] = useState(null);
  const logline = useMovieLogline(item, info);
  const tablet = useTabletMode();

  useLayoutEffect(() => {
    if (!width) return;
    const measure = () => {
      if (!bandRef.current) return;
      const left = bandRef.current.getBoundingClientRect().left;
      const search = document.querySelector('[data-search-field]');
      if (search) setSearchX(search.getBoundingClientRect().left - left);
    };
    measure();
    const t = setTimeout(measure, 450);
    return () => clearTimeout(t);
  }, [width]);

  const year = info?.year || (item.year ? String(item.year) : '');
  const length = info?.length || item.length;
  const tags = [item.genre, year, length]
    .filter(Boolean)
    .map((v) => titleCase(String(v)).replace(/\bminutes?\b|\bmins\b/gi, 'min'));

  const title = titleCase(item.title);

  // Up to two lines that never run past the header search field's left edge
  const lines = useMemo(() => {
    if (!width) return [];
    const raw = logline ? logline.toLowerCase().trim().replace(/\.+$/, '') : 'loading details…';
    const text = raw.charAt(0).toUpperCase() + raw.slice(1);
    // Portrait tablets: the description block spans a third of the card
    const maxW = tablet === 'portrait' ? width / 3 : (searchX ?? width * COPY_RATIO) - PAD;
    return wrapText(text, '400 14px GoogleSansFlex', maxW, 2);
  }, [logline, width, searchX, tablet]);
  // A single line still ends on the bottom baseline
  const lineY = (i) => (lines.length === 1 ? DESC_LAST_Y : i === 0 ? DESC_FIRST_Y : DESC_LAST_Y);

  const depth = curveDepth(width);
  const arc = (y) => arcPath(width, y, depth);
  const clip = `path('M0,0 L${width},0 L${width},${HEIGHT} Q${width / 2},${HEIGHT - depth} 0,${HEIGHT} Z')`;

  return (
    <div
      ref={ref}
      className="relative w-full bg-zinc-900/90 backdrop-blur-sm"
      style={{ height: HEIGHT, clipPath: width ? clip : undefined }}
    >
      {width > 0 && (
        <svg width={width} height={HEIGHT} className="absolute inset-0 overflow-visible" aria-hidden="false">
          <ArcText
            d={arc(TITLE_Y)}
            offset={PAD}
            className="font-display"
            fill="#c3c3ca"
            style={{ fontSize: TITLE_SIZE, fontWeight: 400, letterSpacing: '-0.01em' }}
          >
            {title}
          </ArcText>

          {lines.map((line, i) => (
            <ArcText key={i} d={arc(lineY(i))} offset={PAD} className="text-caption-plain" fill={logline ? '#a1a1aa' : '#8b8b93'}>
              {line}
            </ArcText>
          ))}

          <MovieMetaTags tags={tags} d={arc(TITLE_Y)} endX={width - PAD} />
        </svg>
      )}

      {/* Like + Save on the right edge, level with the description */}
      {onAct && (
        <div className="absolute z-10" style={{ right: PAD, top: ACTIONS_TOP }}>
          <ActionButtons mark={mark || {}} onAct={(t) => onAct(item, t)} cinema />
        </div>
      )}
    </div>
  );
}