import React from 'react';

const MODES = ['rows', 'rings'];

const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)';

const activeStyle = {
  backgroundImage: RAINBOW,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
  animation: 'dividerHue 3s linear infinite',
};

// In-flow [ rows ] / [ rings ] switch for the Vault gallery presentation
export default function VaultModeTags({ mode, onChange }) {
  return (
    <div className="flex items-center gap-6 leading-none">
      {MODES.map((m) => (
        <button
          key={m}
          type="button"
          onClick={() => onChange(m)}
          className="text-caption-italic transition-colors"
          style={mode === m ? activeStyle : { color: '#888888' }}
        >
          <span className="font-thin">(</span>{`\u00a0\u00a0${m}\u00a0\u00a0`}<span className="font-thin">)</span>
        </button>
      ))}
    </div>
  );
}