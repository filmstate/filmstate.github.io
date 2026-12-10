import React from 'react';
import { useNowPlaying } from '@/lib/PreviewPlayer';
import FloatingClose from '@/components/FloatingClose';

// Always-visible dismiss control: stops playback and clears the mini-player.
export default function MiniPlayerClose() {
  const { close } = useNowPlaying();

  return <FloatingClose onClose={close} label="Close player" />;
}