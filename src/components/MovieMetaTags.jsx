import React from 'react';
import ArcText from '@/components/ArcText';
import { measureText } from '@/lib/arcText';

const GAP = 40;
const FILL = '#8b8b93';
const FONT = 'italic 400 14px "Stack Sans Notch"';

/**
 * Genre · year · runtime as one right-aligned group on the title arc:
 * 20px between tags with a small same-colour dot centred in each gap.
 */
export default function MovieMetaTags({ tags, d, endX }) {
  const items = [];
  let x = endX;
  for (let i = tags.length - 1; i >= 0; i--) {
    items.push({ key: `t${i}`, text: tags[i], x });
    x -= measureText(tags[i], FONT, '-0.42px');
    if (i > 0) {
      items.push({ key: `d${i}`, text: '·', x: x - GAP / 2, dot: true });
      x -= GAP;
    }
  }

  return items.map((it) => (
    <ArcText
      key={it.key}
      d={d}
      offset={it.x}
      anchor={it.dot ? 'middle' : 'end'}
      className="text-title-notch"
      fill={FILL}
      style={it.dot ? { fontWeight: 700 } : { fontStyle: 'italic' }}
    >
      {it.text}
    </ArcText>
  ));
}