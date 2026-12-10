import React from 'react';

/**
 * The cinema frame's picture: the poster art until a clip is ready, then the
 * real <video> letterboxed into the 2.35:1 screen.
 */
export default function TrailerVideo({ item, src, videoRef, videoEvents, active }) {
  return (
    <>
      <img src={item.cover_art_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
      {src && (
        <video
          ref={videoRef}
          src={src}
          playsInline
          preload="auto"
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${active ? 'opacity-100' : 'opacity-0'}`}
          {...videoEvents}
        />
      )}
    </>
  );
}