import React from 'react';

// Field dimensions: 120 yards x 75 yards = 1200 x 750 SVG units
const W = 1200;
const H = 750;

// Standard soccer field proportions (in yards, scaled x10)
const PENALTY_AREA_W = 180; // 18 yards
const PENALTY_AREA_H = 440; // 44 yards
const GOAL_AREA_W = 60;     // 6 yards
const GOAL_AREA_H = 200;    // 20 yards
const CENTER_RADIUS = 100;  // 10 yards
const PENALTY_SPOT = 120;   // 12 yards from goal line
const CORNER_RADIUS = 10;   // 1 yard
const GOAL_W = 24;          // ~2.4 yards depth
const GOAL_H = 80;          // 8 yards width

const FieldMarkings: React.FC = () => {
  const midX = W / 2;
  const midY = H / 2;
  const penaltyTop = (H - PENALTY_AREA_H) / 2;
  const goalAreaTop = (H - GOAL_AREA_H) / 2;

  return (
    <g>
      {/* Grass pattern - alternating stripes */}
      <defs>
        <pattern id="grassPattern" width="120" height="750" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="60" height="750" fill="#3a8c2e" />
          <rect x="60" y="0" width="60" height="750" fill="#349128" />
        </pattern>
        <filter id="fieldShadow" x="-5%" y="-5%" width="110%" height="110%">
          <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#000" floodOpacity="0.3" />
        </filter>
        <linearGradient id="goalNetLeft" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e0e0e0" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id="goalNetRight" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#e0e0e0" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.3" />
        </linearGradient>
      </defs>

      {/* Field background with grass stripes */}
      <rect x="0" y="0" width={W} height={H} rx="4" fill="url(#grassPattern)" />

      {/* Subtle grass texture overlay */}
      <rect x="0" y="0" width={W} height={H} rx="4" fill="rgba(0,0,0,0.02)" />

      {/* Field outline */}
      <rect
        x="0" y="0" width={W} height={H}
        fill="none" stroke="rgba(255,255,255,0.95)" strokeWidth="3" rx="4"
      />

      {/* Halfway line */}
      <line
        x1={midX} y1={0} x2={midX} y2={H}
        stroke="rgba(255,255,255,0.9)" strokeWidth="2.5"
      />

      {/* Center circle */}
      <circle
        cx={midX} cy={midY} r={CENTER_RADIUS}
        fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5"
      />

      {/* Center spot */}
      <circle cx={midX} cy={midY} r="5" fill="rgba(255,255,255,0.95)" />

      {/* LEFT penalty area */}
      <rect
        x={0} y={penaltyTop}
        width={PENALTY_AREA_W} height={PENALTY_AREA_H}
        fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5"
      />

      {/* LEFT goal area */}
      <rect
        x={0} y={goalAreaTop}
        width={GOAL_AREA_W} height={GOAL_AREA_H}
        fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5"
      />

      {/* LEFT penalty spot */}
      <circle cx={PENALTY_SPOT} cy={midY} r="4" fill="rgba(255,255,255,0.95)" />

      {/* LEFT penalty arc */}
      <path
        d={`M ${PENALTY_AREA_W} ${midY - 85} A ${CENTER_RADIUS} ${CENTER_RADIUS} 0 0 1 ${PENALTY_AREA_W} ${midY + 85}`}
        fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5"
      />

      {/* LEFT goal */}
      <rect
        x={-GOAL_W} y={midY - GOAL_H / 2}
        width={GOAL_W} height={GOAL_H}
        fill="url(#goalNetLeft)" stroke="rgba(255,255,255,0.8)" strokeWidth="3" rx="2"
      />

      {/* RIGHT penalty area */}
      <rect
        x={W - PENALTY_AREA_W} y={penaltyTop}
        width={PENALTY_AREA_W} height={PENALTY_AREA_H}
        fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5"
      />

      {/* RIGHT goal area */}
      <rect
        x={W - GOAL_AREA_W} y={goalAreaTop}
        width={GOAL_AREA_W} height={GOAL_AREA_H}
        fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5"
      />

      {/* RIGHT penalty spot */}
      <circle cx={W - PENALTY_SPOT} cy={midY} r="4" fill="rgba(255,255,255,0.95)" />

      {/* RIGHT penalty arc */}
      <path
        d={`M ${W - PENALTY_AREA_W} ${midY - 85} A ${CENTER_RADIUS} ${CENTER_RADIUS} 0 0 0 ${W - PENALTY_AREA_W} ${midY + 85}`}
        fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5"
      />

      {/* RIGHT goal */}
      <rect
        x={W} y={midY - GOAL_H / 2}
        width={GOAL_W} height={GOAL_H}
        fill="url(#goalNetRight)" stroke="rgba(255,255,255,0.8)" strokeWidth="3" rx="2"
      />

      {/* Corner arcs */}
      <path d={`M ${CORNER_RADIUS} 0 A ${CORNER_RADIUS} ${CORNER_RADIUS} 0 0 1 0 ${CORNER_RADIUS}`}
        fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2" />
      <path d={`M ${W - CORNER_RADIUS} 0 A ${CORNER_RADIUS} ${CORNER_RADIUS} 0 0 0 ${W} ${CORNER_RADIUS}`}
        fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2" />
      <path d={`M 0 ${H - CORNER_RADIUS} A ${CORNER_RADIUS} ${CORNER_RADIUS} 0 0 1 ${CORNER_RADIUS} ${H}`}
        fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2" />
      <path d={`M ${W} ${H - CORNER_RADIUS} A ${CORNER_RADIUS} ${CORNER_RADIUS} 0 0 0 ${W - CORNER_RADIUS} ${H}`}
        fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2" />

      {/* Yard markers along the sides (every 10 yards) */}
      {Array.from({ length: 11 }, (_, i) => (i + 1) * 100).map(x => (
        <g key={`yard-${x}`}>
          <line x1={x} y1={-6} x2={x} y2={0} stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
          <line x1={x} y1={H} x2={x} y2={H + 6} stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
        </g>
      ))}
    </g>
  );
};

export default React.memo(FieldMarkings);
