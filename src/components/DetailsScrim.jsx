import React from 'react';

/**
 * Light fullscreen veil behind the card details panel: the page recedes but
 * stays legible. Sits above page content and below the fixed header.
 */
export default function DetailsScrim() {
  return <div className="fixed inset-0 z-[15] bg-black/30 backdrop-blur-sm" />;
}