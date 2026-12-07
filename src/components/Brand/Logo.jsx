import React, { useId } from "react";

/**
 * Dailies brand mark: a tear-off calendar page ("a daily") that is also a
 * film frame — binder rings, sprocket holes, a play button and a peeled corner.
 */
export const LogoMark = ({ size = 36, className = "", title = "Dailies" }) => {
  const gid = `dailies-g-${useId().replace(/:/g, "")}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={title}
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient
          id={gid}
          x1="10"
          y1="8"
          x2="56"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#FF4D4D" />
          <stop offset=".55" stopColor="#F43F5E" />
          <stop offset="1" stopColor="#FB923C" />
        </linearGradient>
      </defs>
      <g className="dailies-page">
        <path
          d="M19 12H45A11 11 0 0 1 56 23V45L44 57H19A11 11 0 0 1 8 46V23A11 11 0 0 1 19 12Z"
          fill={`url(#${gid})`}
        />
        <path
          d="M19 12H45A11 11 0 0 1 56 23V24H8V23A11 11 0 0 1 19 12Z"
          fill="#000"
          fillOpacity=".22"
        />
        <rect x="19" y="6" width="6" height="12" rx="3" fill="#fff" />
        <rect x="39" y="6" width="6" height="12" rx="3" fill="#fff" />
        <g fill="#fff" fillOpacity=".45">
          <rect x="12" y="29" width="4" height="5" rx="1.5" />
          <rect x="12" y="37" width="4" height="5" rx="1.5" />
          <rect x="12" y="45" width="4" height="5" rx="1.5" />
          <rect x="48" y="29" width="4" height="5" rx="1.5" />
          <rect x="48" y="37" width="4" height="5" rx="1.5" />
        </g>
        <path
          d="M27.5 32.5L38.5 39.5L27.5 46.5Z"
          fill="#fff"
          stroke="#fff"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path className="dailies-peel" d="M56 45L44 57V50A5 5 0 0 1 49 45Z" fill="#FFE4E6" />
      </g>
    </svg>
  );
};

/** "dailies" wordmark — rounded and chunky, with brand-coloured i-dots. */
export const Wordmark = ({ className = "", style }) => {
  const I = ({ color }) => (
    <span className="relative inline-block">
      ı
      <span
        aria-hidden
        className="dailies-dot absolute left-1/2 top-[0.02em] h-[0.21em] w-[0.21em] -translate-x-1/2 rounded-full"
        style={{ background: color }}
      />
    </span>
  );
  return (
    <span
      aria-label="dailies"
      style={style}
      className={`font-brand inline-flex items-baseline font-extrabold leading-none tracking-[-0.02em] ${className}`}
    >
      <span aria-hidden className="inline-flex items-baseline">
        da
        <I color="#F43F5E" />l
        <I color="#FB923C" />
        es
      </span>
    </span>
  );
};

/** Mark + wordmark lockup. `size` is the mark size in px; text scales with it. */
const Logo = ({ size = 36, showWordmark = true, className = "" }) => (
  <span className={`dailies-logo group inline-flex items-center gap-2 ${className}`}>
    <LogoMark size={size} />
    {showWordmark && (
      <Wordmark className="text-white" style={{ fontSize: size * 0.8 }} />
    )}
  </span>
);

export default Logo;
