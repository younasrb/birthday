import React from 'react';

interface CuteRibbonBowProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/** Dainty pastel satin ribbon bow SVG for storybook stationery accents */
export const CuteRibbonBow: React.FC<CuteRibbonBowProps> = ({
  size = 'md',
  className = '',
}) => {
  const dims =
    size === 'sm'
      ? 'w-7 h-5'
      : size === 'lg'
        ? 'w-16 h-11'
        : 'w-12 h-8';

  return (
    <svg
      viewBox="0 0 88 58"
      className={`${dims} shrink-0 select-none ${className}`}
      aria-hidden="true"
      fill="none"
    >
      {/* Left Ribbon Tail */}
      <path
        d="M41 31 C33 41, 26 48, 18 54 L27 52 L31 56 C37 49, 41 40, 44 33 Z"
        fill="#f2558d"
      />
      {/* Right Ribbon Tail */}
      <path
        d="M47 31 C55 41, 62 48, 70 54 L61 52 L57 56 C51 49, 47 40, 44 33 Z"
        fill="#f2558d"
      />
      {/* Left Puffy Satin Loop */}
      <path
        d="M42 28 C29 10, 6 9, 8 27 C9 41, 29 38, 42 30 Z"
        fill="#ff7aa8"
        stroke="#e0447c"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Right Puffy Satin Loop */}
      <path
        d="M46 28 C59 10, 82 9, 80 27 C79 41, 59 38, 46 30 Z"
        fill="#ff7aa8"
        stroke="#e0447c"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Soft Satin Inner Highlights */}
      <path
        d="M15 24 C17 17, 27 17, 35 25"
        stroke="#ffe3ee"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.82"
      />
      <path
        d="M73 24 C71 17, 61 17, 53 25"
        stroke="#ffe3ee"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.82"
      />
      {/* Little Center Knot */}
      <rect
        x="37.5"
        y="21.5"
        width="13"
        height="13.5"
        rx="5.5"
        fill="#ffd166"
        stroke="#d89220"
        strokeWidth="1.8"
      />
      {/* Pearl Highlight on Knot */}
      <circle cx="42" cy="26" r="2" fill="#fff8dc" opacity="0.9" />
    </svg>
  );
};

interface CuteBuntingGarlandProps {
  className?: string;
}

/** Delicate pastel birthday pennant garland for festive cute framing */
export const CuteBuntingGarland: React.FC<CuteBuntingGarlandProps> = ({ className = '' }) => {
  const flags = [
    { x: 26, y: 12, color: '#ff85b3' },
    { x: 64, y: 18, color: '#ffd166' },
    { x: 102, y: 22, color: '#c4b0ff' },
    { x: 140, y: 24, color: '#9ee6d4' },
    { x: 178, y: 22, color: '#ffb899' },
    { x: 216, y: 18, color: '#ff85b3' },
    { x: 254, y: 12, color: '#ffd166' },
  ];

  return (
    <svg
      viewBox="0 0 280 50"
      className={`w-full max-w-[280px] h-auto select-none pointer-events-none ${className}`}
      aria-hidden="true"
      fill="none"
    >
      {/* Draped Ribbon String */}
      <path
        d="M4 6 Q140 36 276 6"
        stroke="#f2558d"
        strokeOpacity="0.45"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {flags.map((f, idx) => (
        <g key={idx} transform={`translate(${f.x}, ${f.y})`}>
          <path
            d="M-13 0 L13 0 L2 21 Q0 24 -2 21 Z"
            fill={f.color}
            opacity="0.92"
          />
          <circle cx="0" cy="7" r="2.2" fill="#ffffff" opacity="0.72" />
        </g>
      ))}
    </svg>
  );
};

interface CuteWashiTapeProps {
  variant?: 'pink' | 'lavender' | 'butter' | 'mint';
  className?: string;
}

/** Adorable semi-transparent pastel polka-dot washi tape strip for Polaroid photos */
export const CuteWashiTape: React.FC<CuteWashiTapeProps> = ({
  variant = 'pink',
  className = '',
}) => {
  const colors = {
    pink: { bg: 'rgba(255, 138, 182, 0.56)', dot: 'rgba(255, 255, 255, 0.72)' },
    lavender: { bg: 'rgba(191, 165, 255, 0.56)', dot: 'rgba(255, 255, 255, 0.72)' },
    butter: { bg: 'rgba(255, 214, 118, 0.62)', dot: 'rgba(255, 255, 255, 0.78)' },
    mint: { bg: 'rgba(146, 229, 208, 0.56)', dot: 'rgba(255, 255, 255, 0.75)' },
  }[variant];

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none block w-16 h-4 rounded-[3px] shadow-xs ${className}`}
      style={{
        backgroundColor: colors.bg,
        backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px)`,
        backgroundSize: '8px 8px',
        backdropFilter: 'blur(2px)',
      }}
    />
  );
};
