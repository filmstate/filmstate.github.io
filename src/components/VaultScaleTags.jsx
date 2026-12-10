import React from 'react';

const SCALES = [75, 100];

const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)';

const activeStyle = {
  backgroundImage: RAINBOW,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
  animation: 'dividerHue 3s linear infinite',
};

/** Density switch for the Vault: 75% packs covers smaller, 100% is full size. */
export default function VaultScaleTags({ scale, onChange }) {
  return (
    <div className="flex items-center gap-5 leading-none">
      {SCALES.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          className="text-caption-italic px-[2px] transition-colors"
          style={scale === s ? activeStyle : { color: '#8b8b93' }}
        >
          <span className="font-thin">(</span>{`\u00a0\u00a0${s}%\u00a0\u00a0`}<span className="font-thin">)</span>
        </button>
      ))}
    </div>
  );
}