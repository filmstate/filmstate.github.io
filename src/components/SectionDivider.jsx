import React from 'react';

export const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)';

// Thin rule that shifts through rainbow hues
export default function SectionDivider({ className = '' }) {
  return (
    <div
      className={`h-px w-full mt-[14px] mb-8 opacity-[0.7] ${className}`}
      style={{
        background: RAINBOW,
        animation: 'dividerHue 3s linear infinite',
        // 1px box scaled to a true 0.25px hairline (renders reliably at any DPR)
        transform: 'scaleY(0.5)',
      }}
    />
  );
}