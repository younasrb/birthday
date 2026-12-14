import React from 'react';
import type { CatMood } from '../utils/catMood';

export type CatAccessory = 'none' | 'hat' | 'bowtie' | 'sunglasses' | 'crown';

interface CatIllustrationProps {
  color?: string;
  withHat?: boolean;
  accessory?: CatAccessory;
  mood?: CatMood;
  className?: string;
}

export const CatIllustration: React.FC<CatIllustrationProps> = ({
  color = '#d98a4e',
  withHat = false,
  accessory,
  mood = 'neutral',
  className = '',
}) => {
  const activeAccessory: CatAccessory = accessory ?? (withHat ? 'hat' : 'none');
  const needsTopSpace =
    activeAccessory === 'hat' || activeAccessory === 'crown' || mood === 'sleepy';

  return (
    <svg
      viewBox={needsTopSpace ? '0 -24 120 154' : '0 0 120 130'}
      className={className}
      style={{ color, overflow: 'visible' }}
      aria-hidden="true"
    >
      {/* Animated Swaying Tail */}
      <path
        className="cat-tail"
        d="M86 109c22-4 28-29 14-43"
        fill="none"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
      />

      {/* Breathing Body + Soft Belly Highlight + Cute Pink Toe Beans */}
      <g className="cat-body-breathe">
        <ellipse cx="60" cy="108" rx="34" ry="21" fill="currentColor" />
        <ellipse cx="60" cy="112" rx="19" ry="12" fill="#fff8f2" opacity=".36" />
        {/* Little Paws */}
        <ellipse cx="44" cy="123" rx="8.5" ry="5.5" fill="currentColor" />
        <ellipse cx="76" cy="123" rx="8.5" ry="5.5" fill="currentColor" />
        {/* Adorable Pink Toe Beans */}
        <circle cx="44" cy="124" r="2.2" fill="#ff9cc0" opacity=".85" />
        <circle cx="40.5" cy="121.6" r="1.15" fill="#ff9cc0" opacity=".85" />
        <circle cx="44" cy="120.6" r="1.15" fill="#ff9cc0" opacity=".85" />
        <circle cx="47.5" cy="121.6" r="1.15" fill="#ff9cc0" opacity=".85" />
        <circle cx="76" cy="124" r="2.2" fill="#ff9cc0" opacity=".85" />
        <circle cx="72.5" cy="121.6" r="1.15" fill="#ff9cc0" opacity=".85" />
        <circle cx="76" cy="120.6" r="1.15" fill="#ff9cc0" opacity=".85" />
        <circle cx="79.5" cy="121.6" r="1.15" fill="#ff9cc0" opacity=".85" />
      </g>

      {/* Ears (Left ear twitches naturally; ears perk slightly when surprised or relax when sleepy) */}
      <g
        className="cat-ear-left"
        transform={
          mood === 'surprised'
            ? 'translate(0, -2.5)'
            : mood === 'sleepy'
              ? 'rotate(-6 35 40)'
              : undefined
        }
      >
        <path
          d="M28 48 30 12 56 32Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="6.5"
          strokeLinejoin="round"
        />
        <path d="M34 38 35 22 47 31Z" fill="#ffb3ce" />
      </g>
      <g
        transform={
          mood === 'surprised'
            ? 'translate(0, -2.5)'
            : mood === 'sleepy'
              ? 'rotate(6 85 40)'
              : undefined
        }
      >
        <path
          d="M92 48 90 12 64 32Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="6.5"
          strokeLinejoin="round"
        />
        <path d="M86 38 85 22 73 31Z" fill="#ffb3ce" />
      </g>

      {/* Head + Subtle Tabby Forehead Stripes */}
      <circle cx="60" cy="62" r="34.5" fill="currentColor" />
      <path
        d="M52 33c1 5 2 8 2 10M60 31v11M68 33c-1 5-2 8-2 10"
        stroke="#2a1630"
        strokeOpacity=".14"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Soft Cream Muzzle */}
      <ellipse cx="60" cy="76" rx="15.5" ry="11.5" fill="#fff8f2" opacity=".42" />

      {/* Mood-Responsive Kawaii Glossy Eyes */}
      {mood === 'happy' ? (
        <g>
          {/* Joyful curved smile-eyes (^ ^) */}
          <path
            d="M38.5 62 Q46 52.5 53.5 62"
            fill="none"
            stroke="#2c172a"
            strokeWidth="3.3"
            strokeLinecap="round"
          />
          <path
            d="M66.5 62 Q74 52.5 81.5 62"
            fill="none"
            stroke="#2c172a"
            strokeWidth="3.3"
            strokeLinecap="round"
          />
          {/* Cute pastel sparkle + mini heart beside cheek */}
          <path
            d="M96 41 l1.7 3.8 3.8 1.7 -3.8 1.7 -1.7 3.8 -1.7 -3.8 -3.8 -1.7 3.8 -1.7 Z"
            fill="#ffd166"
          />
          <path
            d="M22 44 c-1.4-2.2-4.8-1.5-4.8 1.2 0 2.3 4.8 5 4.8 5s4.8-2.7 4.8-5c0-2.7-3.4-3.4-4.8-1.2Z"
            fill="#ff85b3"
            opacity=".9"
          />
        </g>
      ) : mood === 'surprised' ? (
        <g>
          <path
            d="M40 48.5 Q46 45 52 48.5 M68 48.5 Q74 45 80 48.5"
            fill="none"
            stroke="#2c172a"
            strokeOpacity=".55"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle cx="46" cy="60" r="7.8" fill="#fffdf9" />
          <circle cx="74" cy="60" r="7.8" fill="#fffdf9" />
          <circle cx="46" cy="60" r="5.3" fill="#2c172a" />
          <circle cx="74" cy="60" r="5.3" fill="#2c172a" />
          <circle cx="48.3" cy="57.2" r="2.3" fill="#fff" />
          <circle cx="76.3" cy="57.2" r="2.3" fill="#fff" />
          <circle cx="43.8" cy="62.7" r="1.2" fill="#fff" opacity=".88" />
          <circle cx="71.8" cy="62.7" r="1.2" fill="#fff" opacity=".88" />
        </g>
      ) : mood === 'sleepy' ? (
        <g>
          <path
            d="M39.5 60 Q46 66 52.5 60"
            fill="none"
            stroke="#2c172a"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M67.5 60 Q74 66 80.5 60"
            fill="none"
            stroke="#2c172a"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M40.5 62.2 L38 64.4 M79.5 62.2 L82 64.4"
            stroke="#2c172a"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity=".7"
          />
          <g fill="#b594ff" opacity=".9" fontFamily="Quicksand, sans-serif" fontWeight="700">
            <text x="90" y="25" fontSize="11">
              z
            </text>
            <text x="98" y="13" fontSize="14" opacity=".75">
              Z
            </text>
          </g>
        </g>
      ) : mood === 'curious' ? (
        <g>
          <path
            d="M68 49.5 Q74 46.5 80 50.5"
            fill="none"
            stroke="#2c172a"
            strokeOpacity=".55"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <ellipse cx="46" cy="60.5" rx="5.8" ry="6.8" fill="#2c172a" />
          <ellipse cx="74" cy="59.5" rx="6.5" ry="8" fill="#2c172a" />
          <circle cx="48.1" cy="57.6" r="2.2" fill="#fff" />
          <circle cx="76.5" cy="56.5" r="2.5" fill="#fff" />
          <circle cx="44.2" cy="63" r="1.1" fill="#fff" opacity=".8" />
          <circle cx="72" cy="62.8" r="1.2" fill="#fff" opacity=".8" />
        </g>
      ) : (
        /* Default Extra-Glossy Blinking Kawaii Eyes */
        <g className="cat-blink">
          <ellipse cx="46" cy="60" rx="6" ry="7.6" fill="#2c172a" />
          <ellipse cx="74" cy="60" rx="6" ry="7.6" fill="#2c172a" />
          {/* Tiny soft side lashes */}
          <path
            d="M40 56 L37.6 54.4 M80 56 L82.4 54.4"
            stroke="#2c172a"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Dual starry catchlights */}
          <circle cx="48.2" cy="56.8" r="2.35" fill="#fff" />
          <circle cx="76.2" cy="56.8" r="2.35" fill="#fff" />
          <circle cx="44.2" cy="63.1" r="1.25" fill="#fff" opacity=".82" />
          <circle cx="72.2" cy="63.1" r="1.25" fill="#fff" opacity=".82" />
        </g>
      )}

      {/* Cute Pastel Pink Heart Nose & Mood-Responsive Mouth */}
      <path
        d="M60 76.2 C57.2 74, 55.2 72.2, 55.2 70.6 C55.2 69.2, 56.6 68.5, 58 69.4 C58.9 70, 59.5 70.5, 60 71.1 C60.5 70.5, 61.1 70, 62 69.4 C63.4 68.5, 64.8 69.2, 64.8 70.6 C64.8 72.2, 62.8 74, 60 76.2 Z"
        fill="#ff7aa8"
      />
      {mood === 'surprised' ? (
        <ellipse
          cx="60"
          cy="81.5"
          rx="3.8"
          ry="4.5"
          fill="#ff8ab5"
          fillOpacity=".5"
          stroke="#2c172a"
          strokeWidth="1.8"
        />
      ) : mood === 'happy' ? (
        <g>
          <path
            d="M60 76.2v2.2c-3 3.8-7.5 3-9.8-.1M60 78.4c3 3.8 7.5 3 9.8-.1"
            fill="none"
            stroke="#2c172a"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M55.8 81 Q60 87 64.2 81 Z"
            fill="#ff7aa8"
            opacity=".9"
          />
        </g>
      ) : mood === 'sleepy' ? (
        <path
          d="M55.5 79.5 Q60 82.5 64.5 79.5"
          fill="none"
          stroke="#2c172a"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      ) : mood === 'curious' ? (
        <path
          d="M54.5 80 Q60 78.2 66 80.8"
          fill="none"
          stroke="#2c172a"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M60 76.2v3c-3 3.9-7.5 2.9-9.5 0M60 79.2c3 3.9 7.5 2.9 9.5 0"
          fill="none"
          stroke="#2c172a"
          strokeWidth="1.95"
          strokeLinecap="round"
        />
      )}

      {/* Whiskers */}
      <path
        d="M34 72 14 68M34 78 15 82M86 72 106 68M86 78 105 82"
        stroke="#fff"
        strokeOpacity=".76"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Kawaii Strawberry-Peach Blush Cheeks + Tiny Blush Lines */}
      <g opacity={mood === 'happy' ? '.72' : mood === 'sleepy' ? '.36' : '.52'}>
        <ellipse
          cx="37.5"
          cy="72.8"
          rx={mood === 'happy' ? 7.2 : 6.4}
          ry={mood === 'happy' ? 4.4 : 3.9}
          fill="#ff85b3"
        />
        <ellipse
          cx="82.5"
          cy="72.8"
          rx={mood === 'happy' ? 7.2 : 6.4}
          ry={mood === 'happy' ? 4.4 : 3.9}
          fill="#ff85b3"
        />
        <path
          d="M34.8 73.6 L36.3 71.8 M38.2 73.6 L39.7 71.8 M80.3 73.6 L81.8 71.8 M83.7 73.6 L85.2 71.8"
          stroke="#fff0f6"
          strokeWidth="1.15"
          strokeLinecap="round"
          opacity=".85"
        />
      </g>

      {/* Accessory 1: Cute Pastel Strawberry-Pink Polka-Dot Birthday Hat */}
      {activeAccessory === 'hat' && (
        <g transform="translate(52, -26) rotate(14 17 17)">
          <path d="M17 1 30 32H4Z" fill="#ff73a5" />
          <path d="M10.5 17 23.5 17 26 23.5 8 23.5Z" fill="#ffe082" />
          {/* Cute tiny cream polka dots */}
          <circle cx="15" cy="11.5" r="1.4" fill="#fff7fb" opacity=".9" />
          <circle cx="20.2" cy="14" r="1.3" fill="#fff7fb" opacity=".9" />
          <circle cx="12.5" cy="27.5" r="1.4" fill="#fff7fb" opacity=".9" />
          <circle cx="21.5" cy="27.5" r="1.4" fill="#fff7fb" opacity=".9" />
          {/* Fluffy buttercream pom-pom */}
          <circle cx="17" cy="2.5" r="4.2" fill="#ffe699" stroke="#f5b841" strokeWidth="1" />
        </g>
      )}

      {/* Accessory 2: Cute Pastel Satin Bow Tie */}
      {activeAccessory === 'bowtie' && (
        <g transform="translate(60, 93)">
          <path d="M-24 -2 Q0 5 24 -2" fill="none" stroke="#ff9cc0" strokeWidth="3" strokeLinecap="round" />
          <path
            d="M0 0 L-16 -9 Q-21 0 -16 9 Z"
            fill="#ff73a5"
            stroke="#df4780"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M0 0 L16 -9 Q21 0 16 9 Z"
            fill="#ff73a5"
            stroke="#df4780"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M-4 -1 L-12 -3 M-4 1 L-12 3 M4 -1 L12 -3 M4 1 L12 3" stroke="#ffe5ef" strokeWidth="1.1" opacity=".75" />
          <rect x="-4.2" y="-4.5" width="8.4" height="9" rx="3.4" fill="#ffe082" stroke="#d49020" strokeWidth="1" />
        </g>
      )}

      {/* Accessory 3: Cute Pastel-Rimmed Sunglasses */}
      {activeAccessory === 'sunglasses' && (
        <g>
          <path d="M27 57 L32 58 M88 58 L93 57" stroke="#f0b650" strokeWidth="2.6" strokeLinecap="round" />
          <rect
            x="32"
            y="51"
            width="23"
            height="16"
            rx="7.5"
            fill="#341c33"
            fillOpacity=".92"
            stroke="#ff9ec4"
            strokeWidth="2.4"
          />
          <rect
            x="65"
            y="51"
            width="23"
            height="16"
            rx="7.5"
            fill="#341c33"
            fillOpacity=".92"
            stroke="#ff9ec4"
            strokeWidth="2.4"
          />
          <path d="M55 57 Q60 54 65 57" fill="none" stroke="#ff9ec4" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M37 55 L42 62 M70 55 L75 62" stroke="#fff6e0" strokeWidth="1.8" strokeLinecap="round" opacity=".6" />
          <path
            d="M87 50 l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5 Z"
            fill="#ffd166"
          />
        </g>
      )}

      {/* Accessory 4: Princess Pastel-Gold Mini Crown with Pink Gems */}
      {activeAccessory === 'crown' && (
        <g transform="translate(41, 14) rotate(-4 19 14)">
          <path
            d="M4 22 L1 6 L12 13 L19 2 L26 13 L37 6 L34 22 Z"
            fill="#ffe082"
            stroke="#cf8b20"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="19" cy="14" r="2.4" fill="#ff6b9e" />
          <circle cx="10" cy="16" r="1.7" fill="#c4b0ff" />
          <circle cx="28" cy="16" r="1.7" fill="#c4b0ff" />
        </g>
      )}
    </svg>
  );
};

export const CAT_SVG_STRING_FOR_CARD = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -20 120 150">
  <path d="M86 109c22-4 28-29 14-43" fill="none" stroke="#f4a259" stroke-width="9" stroke-linecap="round"/>
  <ellipse cx="60" cy="108" rx="34" ry="21" fill="#f4a259"/>
  <ellipse cx="60" cy="112" rx="19" ry="12" fill="#fff8f2" opacity=".36"/>
  <ellipse cx="44" cy="123" rx="8.5" ry="5.5" fill="#f4a259"/>
  <ellipse cx="76" cy="123" rx="8.5" ry="5.5" fill="#f4a259"/>
  <circle cx="44" cy="123.5" r="2.2" fill="#ff9cc0"/>
  <circle cx="76" cy="123.5" r="2.2" fill="#ff9cc0"/>
  <path d="M28 48 30 12 56 32Z M92 48 90 12 64 32Z" fill="#f4a259" stroke="#f4a259" stroke-width="6.5" stroke-linejoin="round"/>
  <path d="M34 38 35 22 47 31Z M86 38 85 22 73 31Z" fill="#ffb3ce"/>
  <circle cx="60" cy="62" r="34.5" fill="#f4a259"/>
  <ellipse cx="60" cy="76" rx="15.5" ry="11.5" fill="#fff8f2" opacity=".42"/>
  <ellipse cx="46" cy="60" rx="6" ry="7.6" fill="#2c172a"/>
  <ellipse cx="74" cy="60" rx="6" ry="7.6" fill="#2c172a"/>
  <circle cx="48.2" cy="56.8" r="2.35" fill="#fff"/>
  <circle cx="76.2" cy="56.8" r="2.35" fill="#fff"/>
  <circle cx="44.2" cy="63.1" r="1.25" fill="#fff" opacity=".82"/>
  <circle cx="72.2" cy="63.1" r="1.25" fill="#fff" opacity=".82"/>
  <path d="M60 76.2 C57.2 74, 55.2 72.2, 55.2 70.6 C55.2 69.2, 56.6 68.5, 58 69.4 C58.9 70, 59.5 70.5, 60 71.1 C60.5 70.5, 61.1 70, 62 69.4 C63.4 68.5, 64.8 69.2, 64.8 70.6 C64.8 72.2, 62.8 74, 60 76.2 Z" fill="#ff7aa8"/>
  <path d="M60 76.2v3c-3 3.9-7.5 2.9-9.5 0M60 79.2c3 3.9 7.5 2.9 9.5 0" fill="none" stroke="#2c172a" stroke-width="1.95" stroke-linecap="round"/>
  <path d="M34 72 14 68M34 78 15 82M86 72 106 68M86 78 105 82" stroke="#fff" stroke-opacity=".76" stroke-width="1.6" stroke-linecap="round"/>
  <ellipse cx="37.5" cy="72.8" rx="6.5" ry="4" fill="#ff85b3" opacity=".56"/>
  <ellipse cx="82.5" cy="72.8" rx="6.5" ry="4" fill="#ff85b3" opacity=".56"/>
  <g transform="translate(52, -22) rotate(14 17 17)">
    <path d="M17 1 30 32H4Z" fill="#ff73a5"/>
    <path d="M10.5 17 23.5 17 26 23.5 8 23.5Z" fill="#ffe082"/>
    <circle cx="17" cy="2.5" r="4.2" fill="#ffe699"/>
  </g>
</svg>
`;
