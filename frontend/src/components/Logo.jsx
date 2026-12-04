// The Novellaire logo: an open book with a sparkle above it.
// Colours come from the theme variables, so the logo follows Fantasy, Mystery and Romance.
// Use <Logo showText /> to add the NOVELLAIRE wordmark next to the mark.
export default function Logo({ size = 48, showText = false, className = "" }) {
  const accent = { stroke: "var(--color-accent)", fill: "none" };

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        role="img"
        aria-label="Novellaire logo"
      >
        {/* The two pages */}
        <path
          d="M32 24 C26 19 16 18 8 21 V49 C16 46 26 47 32 52 Z"
          style={{ fill: "var(--color-surface)", stroke: "var(--color-accent)" }}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M32 24 C38 19 48 18 56 21 V49 C48 46 38 47 32 52 Z"
          style={{ fill: "var(--color-surface)", stroke: "var(--color-accent)" }}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Lines of text on the pages */}
        <path d="M15 28 C19 27 23 27.5 26 29" style={accent} strokeWidth="2" strokeLinecap="round" />
        <path d="M15 34 C19 33 23 33.5 26 35" style={accent} strokeWidth="2" strokeLinecap="round" />
        <path d="M49 28 C45 27 41 27.5 38 29" style={accent} strokeWidth="2" strokeLinecap="round" />
        <path d="M49 34 C45 33 41 33.5 38 35" style={accent} strokeWidth="2" strokeLinecap="round" />
        {/* The spine */}
        <path d="M32 24 V52" style={accent} strokeWidth="2.5" strokeLinecap="round" />
        {/* A big and a small sparkle */}
        <path
          d="M32 3 L34.2 9 L40 11 L34.2 13 L32 19 L29.8 13 L24 11 L29.8 9 Z"
          style={{ fill: "var(--color-accent)" }}
        />
        <path
          d="M51 7 L52.2 10.2 L55.5 11.5 L52.2 12.8 L51 16 L49.8 12.8 L46.5 11.5 L49.8 10.2 Z"
          style={{ fill: "var(--color-accent)", opacity: 0.7 }}
        />
      </svg>

      {showText && (
        <span
          className="font-extrabold tracking-[0.2em]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          <span style={{ color: "var(--color-accent)" }}>NOVEL</span>
          <span>LAIRE</span>
        </span>
      )}
    </span>
  );
}
