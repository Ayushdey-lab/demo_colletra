import React from 'react';

export default function Gauge({ valueBps = 0 }) {
  // value in basis points (0 - 10000)
  const pct = Math.min(100, Math.max(0, valueBps / 100));
  const angle = (pct / 100) * 180 - 90; // semicircle transform
  return (
    <div className="gauge">
      <svg viewBox="0 0 200 110">
        <path d="M10 100 A90 90 0 0 1 190 100" fill="none" stroke="#0f0" strokeWidth="10"
          strokeDasharray="95 285" strokeDashoffset="0"/>
        <path d="M10 100 A90 90 0 0 1 190 100" fill="none" stroke="#ff0" strokeWidth="10"
          strokeDasharray="70 285" strokeDashoffset="-95"/>
        <path d="M10 100 A90 90 0 0 1 190 100" fill="none" stroke="#f00" strokeWidth="10"
          strokeDasharray="120 285" strokeDashoffset="-165"/>
        <line
          x1="100" y1="100"
          x2={100 + 70 * Math.cos((angle*Math.PI)/180)}
          y2={100 + 70 * Math.sin((angle*Math.PI)/180)}
          stroke="black" strokeWidth="6" strokeLinecap="round"
        />
        <circle cx="100" cy="100" r="10" fill="black" />
      </svg>
    </div>
  );
}