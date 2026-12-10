import React from 'react';
import useCoverBounds from '@/hooks/useCoverBounds';
import { coverFitStyle } from '@/lib/coverBounds';

/**
 * Vault cover image. Books crop to their measured artwork box at the given
 * ratio, exactly like the Books grid; other covers use plain cover-fit.
 */
export default function VaultCover({ item, book = false, ratio }) {
  const [fit, onLoad] = useCoverBounds(book);
  return (
    <img
      src={item.cover_art_url}
      alt=""
      loading="lazy"
      onLoad={onLoad}
      crossOrigin={book ? 'anonymous' : undefined}
      className={fit ? 'object-cover' : 'h-full w-full object-cover'}
      style={fit ? coverFitStyle(fit.box, fit.imageAspect, ratio) : undefined}
    />
  );
}