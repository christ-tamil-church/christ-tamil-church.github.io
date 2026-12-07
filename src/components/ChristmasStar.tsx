import { useId } from "react";

// The star over Bethlehem, drawn for the Christmas Festival: four long rays
// (the lowest longest, pointing down to the manger) over four short ones, in
// brass gold. `glow` adds the warm candlelight halo used on the poster; the
// ribbon uses the bare star. Purely decorative.
export default function ChristmasStar({
  className,
  glow = false
}: {
  className?: string;
  glow?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      className={className}
      viewBox={glow ? "-60 -60 220 260" : "8 0 84 140"}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbe7b0" />
          <stop offset="0.45" stopColor="#e3bd6c" />
          <stop offset="1" stopColor="#b99045" />
        </linearGradient>
        {glow ? (
          <radialGradient id={`${id}-halo`} cx="50" cy="50" r="105" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#f6d58c" stopOpacity="0.5" />
            <stop offset="0.35" stopColor="#e9b258" stopOpacity="0.16" />
            <stop offset="1" stopColor="#e9b258" stopOpacity="0" />
          </radialGradient>
        ) : null}
      </defs>
      {glow ? <circle className="christmas-star-halo" cx="50" cy="50" r="105" fill={`url(#${id}-halo)`} /> : null}
      {/* Short diagonal rays, behind. */}
      <path
        d="M50 28 L52.8 47.2 L72 50 L52.8 52.8 L50 72 L47.2 52.8 L28 50 L47.2 47.2 Z"
        fill={`url(#${id}-gold)`}
        opacity="0.75"
        transform="rotate(45 50 50)"
      />
      {/* The four long rays; the lowest reaches furthest. */}
      <path
        d="M50 2 L54.2 45.8 L90 50 L54.2 54.2 L50 136 L45.8 54.2 L10 50 L45.8 45.8 Z"
        fill={`url(#${id}-gold)`}
      />
      <circle cx="50" cy="50" r="3.4" fill="#fffaf0" />
    </svg>
  );
}
