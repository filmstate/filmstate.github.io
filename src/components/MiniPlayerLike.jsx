import React from 'react';
import { Heart } from 'lucide-react';
import useVibe from '@/hooks/useVibe';
import useMobileMode from '@/hooks/useMobileMode';

// Like toggle for the currently playing track: a second press drops the like
// record and rolls its vibe weight back.
export default function MiniPlayerLike({ id, track }) {
  const { marks, act, unrate } = useVibe();
  const mobile = useMobileMode();
  const liked = marks[id]?.rating === 'like';

  return (
    <button
      type="button"
      onClick={() => (liked ? unrate({ ...track, id }) : act({ ...track, id }, 'like'))}
      aria-label={liked ? 'Remove like' : 'Like'}
      aria-pressed={liked}
      className="w-[42px] h-[42px] shrink-0 rounded-full flex items-center justify-center text-zinc-200 hover:text-white transition-colors"
    >
      <Heart size={mobile ? 18 : 15} strokeWidth={mobile ? 1.5 : 2} className={liked ? 'fill-pink-400 text-pink-400' : ''} />
    </button>
  );
}