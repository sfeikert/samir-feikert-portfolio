export default function SamirWordmark({ className = 'block w-full h-auto' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 -3 1200 211"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={`sf-wordmark-svg ${className}`.trim()}
    >
      <g transform="scale(0.81136)">
        {/* SAMI — tilted 4.5° forward toward FEIKERT, anchored on baseline y=212 */}
        <g transform="matrix(1 0 -0.0787 1 16.6848 0)">
          {/* S */}
          <path d="M 54 -3 C 91 -3 106 15 106 54 L 106 64 L 63 64 L 63 52 C 63 40 58 35 50 35 C 42 35 38 40 38 48 C 38 57 46 62 70 71 C 96 81 107 97 107 138 C 107 187 88 215 52 215 C 16 215 0 195 0 153 L 0 141 L 43 141 L 43 155 C 43 167 48 173 56 173 C 64 173 69 167 69 156 C 69 144 61 139 37 129 C 11 119 1 103 1 64 C 1 18 20 -3 54 -3 Z" />

          {/* A (Super-Oval) */}
          <path
            transform="translate(111, 0)"
            fillRule="evenodd"
            d="M 70 -3 C 118 -3 140 22 140 82 L 140 212 L 93 212 L 93 150 L 47 150 L 47 212 L 0 212 L 0 82 C 0 22 22 -3 70 -3 Z M 70 40 C 50.56 40 43 52 43 74 C 43 96 50.56 108 70 108 C 89.44 108 97 96 97 74 C 97 52 89.44 40 70 40 Z"
          />

          {/* M (Wide Stretch) */}
          <path
            transform="translate(257, 0)"
            d="M 0 0 L 66 0 L 101 104 L 136 0 L 202 0 L 202 212 L 152 212 L 152 66 L 115 176 L 87 176 L 50 66 L 50 212 L 0 212 Z"
          />

          {/* I */}
          <rect x="467" y="0" width="44" height="212" />

          {/* I upward hover extension (inherits exact 4.5° slant & 44-unit width) */}
          <g transform="translate(467, 2)">
            <rect
              x="0"
              y="-50"
              width="44"
              height="50"
              className="sf-wordmark-ext sf-wordmark-ext-i"
            />
          </g>
        </g>

        {/* R (tilted 4.5°) + V5 Squircle Cradle + upright FE (unified seamless ligature path) */}
        <path
          fillRule="evenodd"
          d="M 535.68 0 L 609.68 0 C 647.68 0 662.03 21 658.65 64 C 656.21 95 641.63 115 620 123 L 639.73 190 C 643.47 206 649 212 664 212 L 670 212 C 684 212 691 205 691 189 L 691 0 L 931 0 L 931 44 L 839 44 A 20 20 0 0 0 839 84 L 921 84 L 921 126 L 839 126 A 21 21 0 0 0 839 168 L 931 168 L 931 212 L 777 212 L 777 44 L 751 44 A 20 20 0 0 0 751 84 L 765 84 L 765 126 L 747 126 C 739 126 735 130 735 138 L 735 196 C 735 236 716 252 677 252 L 648 252 C 612 252 598 237 591.79 202 L 583.3 132 L 570.3 132 L 564 212 L 519 212 Z M 585.62 39 L 606.62 39 C 620.62 39 623.83 49 622.57 65 C 621.31 81 616.52 91 602.52 91 L 581.52 91 C 575.52 91 573.92 86 574.47 79 L 576.67 51 C 577.22 44 579.62 39 585.62 39 Z"
        />

        {/* I */}
        <rect x="939" y="0" width="44" height="212" />

        {/* K */}
        <path
          transform="translate(991, 0)"
          d="M 0 0 L 44 0 L 44 84 L 70 0 L 108 0 L 72 98 L 110 212 L 64 212 L 46 132 L 44 140 L 44 212 L 0 212 Z"
        />

        {/* E (Wide Soft-Pill) */}
        <path
          transform="translate(1103, 0)"
          d="M 0 0 L 154 0 L 154 44 L 62 44 A 20 20 0 0 0 62 84 L 144 84 L 144 126 L 62 126 A 21 21 0 0 0 62 168 L 154 168 L 154 212 L 0 212 Z"
        />

        {/* RT (Bridged Top Rail + Oval Counter R) */}
        <path
          transform="translate(1265, 0)"
          fillRule="evenodd"
          d="M 0 0 L 214 0 L 214 44 L 184 44 L 184 212 L 140 212 L 140 44 L 118 44 C 125 51 128 59 128 68 C 128 97 115 116 94 123 L 128 212 L 78 212 L 58 132 L 45 132 L 45 212 L 0 212 Z M 53 39 L 74 39 C 88 39 92 49 92 65 C 92 81 88 91 74 91 L 53 91 C 47 91 45 86 45 79 L 45 51 C 45 44 47 39 53 39 Z"
        />

        {/* T rightward hover extension (matches exact 44-unit top rail height) */}
        <g transform="translate(1477, 0)">
          <rect
            x="0"
            y="0"
            width="54"
            height="44"
            className="sf-wordmark-ext sf-wordmark-ext-t"
          />
        </g>
      </g>
    </svg>
  );
}
