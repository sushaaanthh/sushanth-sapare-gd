import React, { useId } from "react";

interface KintsugiSeamProps {
  variant?: "hero" | "divider" | "corner";
  className?: string;
}

/**
 * Renders an authentic Japanese Kintsugi-inspired metallic gold stone fracture
 * with a recessed stone shadow edge, champagne-gold mineral fill, and fine
 * studio specular highlight. Purely decorative and pointer-events-none.
 */
export const KintsugiSeam: React.FC<KintsugiSeamProps> = ({
  variant = "divider",
  className = "",
}) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `kintsugi-gold-${uid}`;
  const highlightId = `kintsugi-spec-${uid}`;

  if (variant === "hero") {
    return (
      <svg
        viewBox="0 0 1200 720"
        fill="none"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
        className={`pointer-events-none select-none ${className}`}
      >
        <defs>
          <linearGradient id={gradId} x1="8%" y1="12%" x2="88%" y2="85%">
            <stop offset="0%" stopColor="#8C6A25" stopOpacity="0.15" />
            <stop offset="22%" stopColor="#C9A24E" stopOpacity="0.78" />
            <stop offset="48%" stopColor="#F5E4AE" stopOpacity="0.95" />
            <stop offset="68%" stopColor="#B88E3D" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#7C5C1D" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id={highlightId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF8DE" stopOpacity="0" />
            <stop offset="45%" stopColor="#FFF8DE" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFF8DE" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Primary diagonal repaired marble fracture behind hero typography */}
        <g>
          {/* Recessed marble groove */}
          <path
            d="M-30 148 C 72 162, 134 218, 214 212 C 276 207, 326 264, 404 286 C 462 303, 514 294, 578 342 C 632 382, 682 426, 756 444"
            stroke="rgba(54, 42, 20, 0.22)"
            strokeWidth="3.2"
            strokeLinecap="round"
            transform="translate(0.9, 1.1)"
          />
          {/* Main champagne-gold mineral seam */}
          <path
            d="M-30 148 C 72 162, 134 218, 214 212 C 276 207, 326 264, 404 286 C 462 303, 514 294, 578 342 C 632 382, 682 426, 756 444"
            stroke={`url(#${gradId})`}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Fine upper-edge studio specular highlight */}
          <path
            d="M-30 148 C 72 162, 134 218, 214 212 C 276 207, 326 264, 404 286 C 462 303, 514 294, 578 342 C 632 382, 682 426, 756 444"
            stroke={`url(#${highlightId})`}
            strokeWidth="0.65"
            strokeLinecap="round"
            transform="translate(-0.5, -0.5)"
          />
        </g>

        {/* Secondary natural tributary fissure */}
        <g>
          <path
            d="M214 212 C 242 252, 236 306, 274 348 C 302 379, 294 422, 336 462"
            stroke="rgba(54, 42, 20, 0.16)"
            strokeWidth="2.1"
            strokeLinecap="round"
            transform="translate(0.7, 0.9)"
          />
          <path
            d="M214 212 C 242 252, 236 306, 274 348 C 302 379, 294 422, 336 462"
            stroke={`url(#${gradId})`}
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </g>

        {/* Hairline upper-right calcite repair */}
        <path
          d="M404 286 C 436 244, 476 232, 524 196 C 556 172, 594 166, 628 142"
          stroke={`url(#${gradId})`}
          strokeWidth="0.95"
          strokeLinecap="round"
          opacity="0.72"
        />

        {/* Delicate lower-left fissure */}
        <path
          d="M52 544 C 118 526, 166 492, 224 504 C 272 514, 314 488, 368 494"
          stroke={`url(#${gradId})`}
          strokeWidth="1.05"
          strokeLinecap="round"
          opacity="0.68"
        />
      </svg>
    );
  }

  if (variant === "corner") {
    return (
      <svg
        viewBox="0 0 360 280"
        fill="none"
        aria-hidden="true"
        className={`pointer-events-none select-none ${className}`}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9E7932" stopOpacity="0.1" />
            <stop offset="35%" stopColor="#D4AE5E" stopOpacity="0.75" />
            <stop offset="65%" stopColor="#F5E5B2" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#8B6824" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <path
          d="M18 220 C 64 198, 92 152, 146 144 C 194 136, 228 96, 276 82 C 308 72, 326 48, 348 26"
          stroke="rgba(54, 42, 20, 0.16)"
          strokeWidth="2.2"
          strokeLinecap="round"
          transform="translate(0.7, 0.8)"
        />
        <path
          d="M18 220 C 64 198, 92 152, 146 144 C 194 136, 228 96, 276 82 C 308 72, 326 48, 348 26"
          stroke={`url(#${gradId})`}
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M146 144 C 176 168, 212 164, 246 194"
          stroke={`url(#${gradId})`}
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
    );
  }

  // Default: delicate horizontal section transition seam
  return (
    <div
      className={`relative w-full overflow-hidden pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 36"
        fill="none"
        preserveAspectRatio="none"
        className="w-full h-9 block"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#B88E3D" stopOpacity="0" />
            <stop offset="18%" stopColor="#B88E3D" stopOpacity="0.45" />
            <stop offset="46%" stopColor="#E9CE88" stopOpacity="0.82" />
            <stop offset="54%" stopColor="#FFF5D3" stopOpacity="0.92" />
            <stop offset="78%" stopColor="#B88E3D" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#B88E3D" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 18 C 190 17, 290 22, 430 18 C 560 14, 650 21, 760 17 C 870 13, 980 22, 1140 17 C 1260 14, 1360 19, 1440 18"
          stroke="rgba(54, 42, 20, 0.14)"
          strokeWidth="2"
          transform="translate(0, 0.8)"
        />
        <path
          d="M0 18 C 190 17, 290 22, 430 18 C 560 14, 650 21, 760 17 C 870 13, 980 22, 1140 17 C 1260 14, 1360 19, 1440 18"
          stroke={`url(#${gradId})`}
          strokeWidth="1.25"
        />
        {/* Subtle branching fissure off center */}
        <path
          d="M685 18 C 712 24, 738 26, 774 31"
          stroke={`url(#${gradId})`}
          strokeWidth="0.85"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M412 18 C 434 13, 456 11, 488 6"
          stroke={`url(#${gradId})`}
          strokeWidth="0.75"
          strokeLinecap="round"
          opacity="0.65"
        />
      </svg>
    </div>
  );
};

export default KintsugiSeam;
