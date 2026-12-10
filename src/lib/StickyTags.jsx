import React, { createContext, useContext, useState } from 'react';

const StickyTagsContext = createContext({ pinned: false, setPinned: () => {} });

/**
 * Shares one bit of state: whether the Discover tag row is currently pinned to
 * the top of the screen. The header uses it to morph its category nav.
 */
export function StickyTagsProvider({ children }) {
  const [pinned, setPinned] = useState(false);
  return (
    <StickyTagsContext.Provider value={{ pinned, setPinned }}>{children}</StickyTagsContext.Provider>
  );
}

export const useStickyTags = () => useContext(StickyTagsContext);