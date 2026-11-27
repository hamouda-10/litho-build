import React from 'react';

export type LightingStudyMode = 'noon' | 'golden' | 'twilight';

interface BlueprintSvgProps {
  type: 'pavilion' | 'rotunda' | 'monolith' | 'thermae';
  mode?: LightingStudyMode;
  large?: boolean;
}

const MODE_PALETTE: Record<
  LightingStudyMode,
  { stroke: string; accent: string; fill: string; beam: string }
> = {
  noon: {
    stroke: '#f4ece2',
    accent: '#d9b892',
    fill: 'rgba(244, 236, 226, 0.08)',
    beam: 'rgba(244, 236, 226, 0.14)',
  },
  golden: {
    stroke: '#e8cfae',
    accent: '#c47a52',
    fill: 'rgba(196, 122, 82, 0.13)',
    beam: 'rgba(217, 184, 146, 0.2)',
  },
  twilight: {
    stroke: '#b9a993',
    accent: '#d9b892',
    fill: 'rgba(185, 169, 147, 0.08)',
    beam: 'rgba(196, 122, 82, 0.16)',
  },
};

export const BlueprintSvg: React.FC<BlueprintSvgProps> = ({
  type,
  mode = 'golden',
  large = false,
}) => {
  const colors = MODE_PALETTE[mode];

  if (type === 'pavilion') {
    return (
      <svg
        viewBox="0 0 320 140"
        fill="none"
        className={large ? 'w-full h-56' : 'w-full h-full'}
        aria-hidden="true"
      >
        {/* Solar ray study */}
        {large && (
          <polygon
            points={
              mode === 'noon'
                ? '110,4 210,4 240,126 80,126'
                : mode === 'golden'
                  ? '14,12 130,4 306,126 160,126'
                  : '46,124 274,124 252,44 68,44'
            }
            fill={colors.beam}
          />
        )}
        {/* Overhanging slab */}
        <rect
          x="26"
          y="34"
          width="268"
          height="10"
          stroke={colors.stroke}
          strokeWidth="1.4"
          fill={colors.fill}
          className="blueprint-stroke"
        />
        <line
          x1="18"
          y1="39"
          x2="302"
          y2="39"
          stroke={colors.accent}
          strokeWidth="0.6"
          strokeDasharray="3 4"
        />
        {/* 4 visible columns */}
        {[66, 128, 192, 254].map((x) => (
          <g key={x}>
            <rect
              x={x - 4}
              y="44"
              width="8"
              height="62"
              stroke={colors.stroke}
              strokeWidth="1.2"
              className="blueprint-stroke"
            />
            <line
              x1={x}
              y1="44"
              x2={x}
              y2="106"
              stroke={colors.accent}
              strokeWidth="0.5"
              opacity="0.65"
            />
          </g>
        ))}
        {/* Two-step plinth */}
        <rect
          x="38"
          y="106"
          width="244"
          height="9"
          stroke={colors.stroke}
          strokeWidth="1.2"
          fill={colors.fill}
          className="blueprint-stroke"
        />
        <rect
          x="24"
          y="115"
          width="272"
          height="10"
          stroke={colors.accent}
          strokeWidth="1.3"
          className="blueprint-stroke"
        />
        {/* Datum lines */}
        <line x1="12" y1="125" x2="308" y2="125" stroke={colors.stroke} strokeWidth="0.5" opacity="0.4" />
      </svg>
    );
  }

  if (type === 'rotunda') {
    return (
      <svg
        viewBox="0 0 320 140"
        fill="none"
        className={large ? 'w-full h-56' : 'w-full h-full'}
        aria-hidden="true"
      >
        {large && (
          <polygon
            points={
              mode === 'noon'
                ? '142,20 178,20 202,124 118,124'
                : mode === 'golden'
                  ? '142,20 178,20 286,124 198,124'
                  : '52,120 268,120 248,96 72,96'
            }
            fill={colors.beam}
          />
        )}
        {/* Outer ribbed dome profile */}
        <path
          d="M 48 116 C 48 48, 102 22, 140 20"
          stroke={colors.stroke}
          strokeWidth="1.4"
          className="blueprint-stroke"
        />
        <path
          d="M 272 116 C 272 48, 218 22, 180 20"
          stroke={colors.stroke}
          strokeWidth="1.4"
          className="blueprint-stroke"
        />
        {/* Interior radial ribs */}
        {[72, 98, 126, 160, 194, 222, 248].map((bx, idx) => (
          <path
            key={bx}
            d={`M ${bx} 116 Q ${160 + (bx - 160) * 0.65} 34, ${142 + idx * 6} 21`}
            stroke={idx === 3 ? colors.accent : colors.stroke}
            strokeWidth={idx === 3 ? '1.1' : '0.85'}
            opacity="0.8"
            className="blueprint-stroke"
          />
        ))}
        {/* Oculus ring */}
        <ellipse
          cx="160"
          cy="21"
          rx="22"
          ry="5.5"
          stroke={colors.accent}
          strokeWidth="1.5"
          fill={colors.fill}
          className="blueprint-stroke"
        />
        {/* Base ring */}
        <ellipse
          cx="160"
          cy="116"
          rx="114"
          ry="11"
          stroke={colors.stroke}
          strokeWidth="1.3"
          fill={colors.fill}
          className="blueprint-stroke"
        />
      </svg>
    );
  }

  if (type === 'monolith') {
    return (
      <svg
        viewBox="0 0 320 140"
        fill="none"
        className={large ? 'w-full h-56' : 'w-full h-full'}
        aria-hidden="true"
      >
        {large && (
          <rect
            x={mode === 'noon' ? 128 : mode === 'golden' ? 148 : 114}
            y="14"
            width="64"
            height="112"
            fill={colors.beam}
          />
        )}
        {/* Square abacus */}
        <rect
          x="108"
          y="16"
          width="104"
          height="9"
          stroke={colors.stroke}
          strokeWidth="1.3"
          fill={colors.fill}
          className="blueprint-stroke"
        />
        {/* Ionic Volutes left & right */}
        <circle cx="118" cy="34" r="11" stroke={colors.accent} strokeWidth="1.3" className="blueprint-stroke" />
        <circle cx="118" cy="34" r="5" stroke={colors.stroke} strokeWidth="0.9" />
        <circle cx="202" cy="34" r="11" stroke={colors.accent} strokeWidth="1.3" className="blueprint-stroke" />
        <circle cx="202" cy="34" r="5" stroke={colors.stroke} strokeWidth="0.9" />
        <line x1="129" y1="30" x2="191" y2="30" stroke={colors.stroke} strokeWidth="1.1" />
        {/* Fluted shaft */}
        <rect
          x="134"
          y="40"
          width="52"
          height="68"
          stroke={colors.stroke}
          strokeWidth="1.2"
          fill={colors.fill}
          className="blueprint-stroke"
        />
        {[143, 151, 160, 169, 177].map((x) => (
          <line
            key={x}
            x1={x}
            y1="42"
            x2={x}
            y2="106"
            stroke={colors.accent}
            strokeWidth="0.8"
            opacity="0.85"
            className="blueprint-stroke"
          />
        ))}
        {/* Two-torus base & plinth */}
        <rect x="124" y="108" width="72" height="7" rx="3.5" stroke={colors.stroke} strokeWidth="1.2" />
        <rect x="112" y="115" width="96" height="10" stroke={colors.accent} strokeWidth="1.3" fill={colors.fill} />
        {/* Flanking architectural elevation guides */}
        <line x1="34" y1="25" x2="96" y2="25" stroke={colors.stroke} strokeWidth="0.5" strokeDasharray="3 4" opacity="0.5" />
        <line x1="224" y1="125" x2="286" y2="125" stroke={colors.stroke} strokeWidth="0.5" strokeDasharray="3 4" opacity="0.5" />
      </svg>
    );
  }

  // Thermae Sanctuary
  return (
    <svg
      viewBox="0 0 320 140"
      fill="none"
      className={large ? 'w-full h-56' : 'w-full h-full'}
      aria-hidden="true"
    >
      {large && (
        <polygon
          points={
            mode === 'noon'
              ? '72,14 248,14 226,120 94,120'
              : mode === 'golden'
                ? '16,28 190,10 296,120 110,120'
                : '44,82 276,82 260,124 60,124'
          }
          fill={colors.beam}
        />
      )}
      {/* Stepped timber roof eaves */}
      <path
        d="M 24 44 L 160 18 L 296 44"
        stroke={colors.stroke}
        strokeWidth="1.4"
        className="blueprint-stroke"
      />
      <path
        d="M 48 54 L 272 54"
        stroke={colors.accent}
        strokeWidth="1.2"
        className="blueprint-stroke"
      />
      {/* Cedar lattice screens */}
      {[64, 96, 128, 160, 192, 224, 256].map((x) => (
        <line
          key={x}
          x1={x}
          y1="54"
          x2={x}
          y2="98"
          stroke={colors.stroke}
          strokeWidth="1"
          opacity="0.82"
          className="blueprint-stroke"
        />
      ))}
      {/* Stepped basalt thermal pool */}
      <rect
        x="42"
        y="98"
        width="236"
        height="14"
        stroke={colors.stroke}
        strokeWidth="1.3"
        fill={colors.fill}
        className="blueprint-stroke"
      />
      <path
        d="M 64 106 Q 112 101 160 106 T 256 106"
        stroke={colors.accent}
        strokeWidth="1.1"
        className="blueprint-stroke"
      />
      <line x1="22" y1="122" x2="298" y2="122" stroke={colors.stroke} strokeWidth="0.7" opacity="0.5" />
    </svg>
  );
};
