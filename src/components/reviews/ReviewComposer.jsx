import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';

const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80)';
const TICKS = Array.from({ length: 10 }, (_, i) => i + 1);

/**
 * Filing a note: ten ticks read as one continuous spectrum, the score printed
 * above them, and room for a line or two of thought. The same form edits the
 * note already filed.
 */
export default function ReviewComposer({ initial, onSubmit, onCancel }) {
  const [score, setScore] = useState(initial?.score || 0);
  const [body, setBody] = useState(initial?.body || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    if (!score || saving) return;
    setSaving(true);
    setError(null);
    try {
      await onSubmit({ score, body: body.trim() });
    } catch (err) {
      setError('Your note did not reach the desk. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-7 rounded-[12px] border border-white/10 bg-white/5 p-5 max-[767px]:p-4">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-section-label">{initial ? 'Your note' : 'File a note'}</p>
        <p className="flex items-baseline gap-1 font-display leading-none text-zinc-200">
          <span className="text-[22px]">{score || '—'}</span>
          <span className="text-[11px] text-zinc-500">/ 10</span>
        </p>
      </div>

      <div className="mt-4 flex items-end gap-1" role="group" aria-label="Your score out of ten">
        {TICKS.map((value) => {
          const filled = value <= score;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setScore(value)}
              aria-label={`${value} out of 10`}
              aria-pressed={score === value}
              className={`h-8 flex-1 rounded-[2px] border transition-all duration-200 max-[767px]:h-10 ${
                filled ? 'border-transparent' : 'border-white/15 hover:border-white/40'
              }`}
              style={
                filled
                  ? { backgroundImage: RAINBOW, backgroundSize: '900% 100%', backgroundPosition: `${(value - 1) * 12.5}% 0` }
                  : undefined
              }
            />
          );
        })}
      </div>

      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={3}
        maxLength={600}
        placeholder="What stayed with you? (optional)"
        className="mt-4 w-full resize-none rounded-[10px] border border-white/10 bg-white/5 px-3.5 py-3 text-[14px] leading-relaxed text-zinc-200 outline-none transition-colors placeholder:text-zinc-600 focus:border-white/40"
      />

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={!score || saving}
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-caption-label text-black transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {saving ? <Loader2 size={13} className="animate-spin" /> : null}
          {initial ? 'Update note' : 'File note'}
        </button>

        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="text-caption-italic text-zinc-500 transition-colors hover:text-white"
          >
            Cancel
          </button>
        ) : null}

        {error ? <p className="text-caption-italic text-red-400">{error}</p> : null}
      </div>
    </form>
  );
}