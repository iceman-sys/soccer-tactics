import React from 'react';
import { Player } from '@/contexts/TacticalContext';

interface PlayerTokenProps {
  player: Player;
  isSelected: boolean;
  isDragging: boolean;
  showNumber: boolean;
  showRole: boolean;
  onMouseDown: (e: React.MouseEvent, id: string) => void;
  onTouchStart: (e: React.TouchEvent, id: string) => void;
  onClick: (id: string) => void;
}

const RADIUS = 20;

const teamColors = {
  home: {
    primary: '#dc2626',    // Red
    secondary: '#991b1b',  // Dark red
    ring: '#fca5a5',       // Light red
    glow: 'rgba(220, 38, 38, 0.5)',
    focusGlow: 'rgba(220, 38, 38, 0.8)',
    gradient1: '#ef4444',
    gradient2: '#b91c1c',
  },
  away: {
    primary: '#2563eb',    // Blue
    secondary: '#1e40af',  // Dark blue
    ring: '#93c5fd',       // Light blue
    glow: 'rgba(37, 99, 235, 0.5)',
    focusGlow: 'rgba(37, 99, 235, 0.8)',
    gradient1: '#3b82f6',
    gradient2: '#1d4ed8',
  },
};

const PlayerToken: React.FC<PlayerTokenProps> = ({
  player,
  isSelected,
  isDragging,
  showNumber,
  showRole,
  onMouseDown,
  onTouchStart,
  onClick,
}) => {
  const colors = teamColors[player.team];
  const gradientId = `playerGrad-${player.id}`;
  const shadowId = `playerShadow-${player.id}`;


  return (
    <g
      transform={`translate(${player.x}, ${player.y})`}
      style={{
        cursor: isDragging ? 'grabbing' : 'grab',
        transition: isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
      onMouseDown={(e) => onMouseDown(e, player.id)}
      onTouchStart={(e) => onTouchStart(e, player.id)}
      onClick={(e) => {
        e.stopPropagation();
        onClick(player.id);
      }}
    >
      <defs>
        <radialGradient id={gradientId} cx="35%" cy="35%">
          <stop offset="0%" stopColor={colors.gradient1} />
          <stop offset="100%" stopColor={colors.gradient2} />
        </radialGradient>
        <filter id={shadowId}>
          <feDropShadow dx="0" dy="2" stdDeviation={isDragging ? '4' : '2'} floodColor="#000" floodOpacity={isDragging ? '0.5' : '0.3'} />
        </filter>
      </defs>

      {/* Focus pulse animation */}
      {player.isFocused && (
        <circle
          cx="0" cy="0" r={RADIUS + 6}
          fill="none"
          stroke={colors.ring}
          strokeWidth="3"
          opacity="0.7"
        >
          <animate
            attributeName="r"
            values={`${RADIUS + 4};${RADIUS + 12};${RADIUS + 4}`}
            dur="2s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="0.7;0.2;0.7"
            dur="2s"
            repeatCount="indefinite"
          />
        </circle>
      )}

      {/* Selection ring */}
      {isSelected && (
        <circle
          cx="0" cy="0" r={RADIUS + 5}
          fill="none"
          stroke="#fbbf24"
          strokeWidth="3"
          strokeDasharray="6 3"
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 0 0"
            to="360 0 0"
            dur="4s"
            repeatCount="indefinite"
          />
        </circle>
      )}

      {/* Player shadow */}
      {isDragging && (
        <ellipse
          cx="3" cy="5"
          rx={RADIUS - 2} ry={RADIUS / 2.5}
          fill="rgba(0,0,0,0.2)"
        />
      )}

      {/* Main circle */}
      <circle
        cx="0" cy="0" r={RADIUS}
        fill={`url(#${gradientId})`}
        stroke={isSelected ? '#fbbf24' : 'rgba(255,255,255,0.9)'}
        strokeWidth={isSelected ? '3' : '2.5'}
        filter={`url(#${shadowId})`}
      />

      {/* Inner highlight */}
      <circle
        cx="-5" cy="-5" r={RADIUS * 0.5}
        fill="rgba(255,255,255,0.15)"
      />

      {/* Jersey number */}
      {showNumber && (
        <text
          x="0" y="1"
          textAnchor="middle"
          dominantBaseline="central"
          fill="white"
          fontSize="16"
          fontWeight="800"
          fontFamily="Inter, system-ui, sans-serif"
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          {player.number}
        </text>
      )}

      {/* Role label below */}
      {showRole && (
        <g>
          <rect
            x={-18} y={RADIUS + 4}
            width={36} height={16}
            rx="4"
            fill="rgba(0,0,0,0.75)"
          />
          <text
            x="0" y={RADIUS + 13}
            textAnchor="middle"
            dominantBaseline="central"
            fill="white"
            fontSize="9"
            fontWeight="600"
            fontFamily="Inter, system-ui, sans-serif"
            style={{ pointerEvents: 'none', userSelect: 'none' }}
          >
            {player.role}
          </text>
        </g>
      )}
    </g>
  );
};

export default React.memo(PlayerToken);
