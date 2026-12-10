import React, { useId } from 'react';

/** One line of text laid along an arc; anchors at the left or right end of the path */
export default function ArcText({ d, offset, anchor = 'start', className, fill, style, children }) {
  const id = useId();
  return (
    <>
      <defs>
        <path id={id} d={d} />
      </defs>
      <text className={className} fill={fill} style={style}>
        <textPath href={`#${id}`} startOffset={offset} textAnchor={anchor}>
          {children}
        </textPath>
      </text>
    </>
  );
}