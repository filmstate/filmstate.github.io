import React from 'react';
import { X } from 'lucide-react';

/**
 * Shared dismiss control that floats OUTSIDE its container: a small
 * semi-transparent black circle with a blur backdrop and no border, so it reads
 * as its own control even over page content.
 */
export default function FloatingClose({ onClose, label = 'Close', className = '', style }) {
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label={label}
      className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center bg-zinc-900/70 backdrop-blur-xl text-zinc-400 hover:text-white transition-colors ${className}`}
      style={style}
    >
      <X size={14} />
    </button>
  );
}