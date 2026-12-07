import React from "react";

export const BRAND = "philmyyshitt";
export const BRAND_ACCENT = "#F43F5E";

/**
 * philmyyshitt brand mark: a geometric lowercase "p" on a rounded tile.
 * The counter of the "p" is a red recording light — every film is a shot.
 */
export const LogoMark = ({ size = 36, className = "", title = BRAND, inverted = false }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    role="img"
    aria-label={title}
    className={`shrink-0 ${className}`}
  >
    <rect x="2" y="2" width="60" height="60" rx="16" fill={inverted ? "#0A0A0A" : "#FFFFFF"} />
    <g fill="none" stroke={inverted ? "#FFFFFF" : "#0A0A0A"} strokeWidth="7" strokeLinecap="round">
      <path d="M20.5 16.5V49" />
      <circle cx="32" cy="27" r="10.5" />
    </g>
    <circle className="brand-rec" cx="32" cy="27" r="4" fill={BRAND_ACCENT} />
  </svg>
);

/** Lowercase wordmark with a red full stop, matching the mark's recording light. */
export const Wordmark = ({ className = "", style }) => (
  <span
    aria-label={BRAND}
    style={style}
    className={`font-brand inline-flex items-baseline font-bold leading-none tracking-[-0.045em] ${className}`}
  >
    <span aria-hidden>
      {BRAND}
      <span className="brand-rec-dot" style={{ color: BRAND_ACCENT }}>
        .
      </span>
    </span>
  </span>
);

/** Mark + wordmark lockup. `size` is the mark size in px; text scales with it. */
const Logo = ({ size = 36, showWordmark = true, className = "" }) => (
  <span className={`brand-logo group inline-flex items-center gap-2.5 ${className}`}>
    <LogoMark size={size} />
    {showWordmark && <Wordmark className="text-white" style={{ fontSize: size * 0.62 }} />}
  </span>
);

export default Logo;
