import React from 'react';
import { Heart, ThumbsDown, Check } from 'lucide-react';

export default function CalibratorCard({ item, mark = {}, onAct }) {
  const rated = !!mark.rating;
  return (
    <div className={`group relative z-0 hover:z-30 transition-all duration-300 ease-out hover:scale-[1.18] ${rated ? 'opacity-40' : ''}`}>
      <div className="relative overflow-hidden bg-zinc-900">
        <img
          src={item.cover_art_url}
          alt=""
          loading="lazy"
          className="w-full aspect-[16/9] object-cover"
        />

        {rated && (
          <div className="absolute top-2 right-2 h-5 w-5 bg-white text-zinc-950 flex items-center justify-center">
            <Check className="w-3 h-3" />
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 p-3 flex items-end gap-2 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            aria-label={`Like ${item.title}`}
            onClick={() => onAct(item, 'like')}
            className={`h-7 w-7 flex items-center justify-center bg-white/10 hover:bg-white/20 transition-colors ${mark.rating === 'like' ? 'bg-white/25' : ''}`}
          >
            <Heart className={`w-3.5 h-3.5 ${mark.rating === 'like' ? 'fill-white text-white' : 'text-zinc-200'}`} />
          </button>
          <button
            aria-label={`Dislike ${item.title}`}
            onClick={() => onAct(item, 'dislike')}
            className={`h-7 w-7 flex items-center justify-center bg-white/10 hover:bg-white/20 transition-colors ${mark.rating === 'dislike' ? 'bg-white/25' : ''}`}
          >
            <ThumbsDown className="w-3.5 h-3.5 text-zinc-200" />
          </button>
        </div>
      </div>

      <div className="mt-2 flex items-baseline gap-2">
        <h3 className="w-1/2 text-caption-label text-zinc-100 truncate">
          {item.title}
        </h3>
        <p className="w-1/2 text-caption-label text-zinc-500 truncate text-right">
          {item.category}
        </p>
      </div>
    </div>
  );
}