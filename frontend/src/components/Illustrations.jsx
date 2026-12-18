/**
 * Lightweight, low-bandwidth inline SVG educational illustrations & pastel icons.
 * Every visual stays crisp at Retina resolution with zero network overhead.
 */

export function SunGreetingIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true" className="op-greeting-sun">
      <circle cx="18" cy="18" r="16" fill="#FFF3D6" />
      <circle cx="18" cy="18" r="7.5" fill="#FFB74D" />
      <path
        d="M18 5v3M18 28v3M5 18h3M28 18h3M8.8 8.8l2.2 2.2M25 25l2.2 2.2M27.2 8.8L25 11M11 25l-2.2 2.2"
        stroke="#F59E0B"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Fallback mountain-journey SVG for the Continue Learning banner on slow connections.
 */
export function HeroJourneySvg() {
  return (
    <svg viewBox="0 0 440 240" fill="none" aria-hidden="true" className="op-banner-svg-fallback">
      <rect width="440" height="240" fill="transparent" />
      {/* Warm rising sun */}
      <circle cx="332" cy="64" r="34" fill="#FFE082" opacity="0.55" />
      <circle cx="332" cy="64" r="22" fill="#FFB74D" />
      {/* Far mountains */}
      <path d="M120 185L210 86L298 185H120Z" fill="#9BD1BC" />
      <path d="M235 185L330 74L425 185H235Z" fill="#6BB89C" />
      <path d="M330 74L356 106L334 104L322 115L307 103L330 74Z" fill="#FFFFFF" opacity="0.7" />
      {/* Rolling foreground hills */}
      <path d="M0 198C88 152 178 164 265 188C340 208 395 178 440 164V240H0V198Z" fill="#CBEBD9" />
      <path d="M40 240C120 192 225 190 325 220C375 234 415 228 440 218V240H40Z" fill="#89CBB0" />
      {/* Winding pathway */}
      <path
        d="M210 240C214 210 242 200 248 178C254 156 226 146 250 124C268 108 292 104 304 94"
        stroke="#F6EAD2"
        strokeWidth="18"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M210 240C214 210 242 200 248 178C254 156 226 146 250 124C268 108 292 104 304 94"
        stroke="#E4D2B0"
        strokeWidth="2"
        strokeDasharray="6 6"
        strokeLinecap="round"
        fill="none"
      />
      {/* Stylized trees */}
      <g>
        <rect x="82" y="160" width="5" height="20" rx="2" fill="#5A4634" />
        <circle cx="84.5" cy="150" r="16" fill="#0E4F4A" />
        <rect x="114" y="168" width="4" height="16" rx="2" fill="#5A4634" />
        <circle cx="116" cy="160" r="12" fill="#2A7B6D" />
        <rect x="378" y="152" width="5" height="22" rx="2" fill="#5A4634" />
        <circle cx="380.5" cy="142" r="15" fill="#0E4F4A" />
      </g>
      {/* Student looking toward journey with yellow backpack */}
      <g transform="translate(178, 146)">
        <ellipse cx="22" cy="70" rx="14" ry="4" fill="#0E4F4A" opacity="0.16" />
        {/* Legs */}
        <rect x="14" y="45" width="6" height="22" rx="3" fill="#1F3B37" />
        <rect x="23" y="45" width="6" height="22" rx="3" fill="#1F3B37" />
        {/* Torso */}
        <rect x="11" y="21" width="21" height="26" rx="8" fill="#0E4F4A" />
        {/* Yellow Backpack */}
        <rect x="7" y="22" width="14" height="22" rx="6" fill="#FFB74D" stroke="#D9822B" strokeWidth="1.5" />
        <path d="M10 29H18" stroke="#D9822B" strokeWidth="1.5" strokeLinecap="round" />
        {/* Head */}
        <circle cx="23" cy="12" r="8" fill="#E8B89A" />
        <path d="M16 11C16 6 22 3 27 5C30 6 31 10 30 13C27 11 21 10 16 11Z" fill="#202825" />
      </g>
    </svg>
  );
}

export function EmptyTasksIllustration() {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#E8F5EF" />
      <rect x="19" y="16" width="26" height="32" rx="6" fill="#FFFFFF" stroke="#B7DDD0" strokeWidth="2" />
      <path d="M25 26H39M25 33H36M25 40H33" stroke="#0E4F4A" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="44" cy="44" r="9" fill="#FFB74D" />
      <path d="M44 40V48M40 44H48" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function EmptyActivityIllustration() {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#EFE9FC" />
      <rect x="17" y="34" width="7" height="14" rx="3.5" fill="#A8DAC5" />
      <rect x="28.5" y="25" width="7" height="23" rx="3.5" fill="#0E4F4A" />
      <rect x="40" y="30" width="7" height="18" rx="3.5" fill="#DCCBFA" stroke="#7C5AC2" strokeWidth="1.5" />
      <circle cx="44" cy="19" r="5" fill="#FFB74D" />
    </svg>
  );
}

/**
 * Pastel educational thumbnail tailored to the topic & format of a resource.
 */
export function ResourceIllustration({ title = '', topic = '', format = '' }) {
  const hay = `${title} ${topic}`.toLowerCase();

  // Java: coffee cup and books
  if (hay.includes('java')) {
    return (
      <div className="op-thumb op-thumb-amber" aria-hidden="true">
        <svg viewBox="0 0 56 56" fill="none">
          <rect x="8" y="36" width="26" height="8" rx="2.5" fill="#0E4F4A" />
          <rect x="10" y="29" width="22" height="7" rx="2" fill="#A8DAC5" />
          <path d="M31 19H43V27C43 31 40 34 37 34C34 34 31 31 31 27V19Z" fill="#FFFFFF" stroke="#0E4F4A" strokeWidth="2" />
          <path d="M43 21H45.5C47 21 48 22.2 48 23.8C48 25.4 47 26.5 45.5 26.5H43" stroke="#0E4F4A" strokeWidth="2" />
          <path d="M35 12C35 14 37 14 37 16M39.5 11.5C39.5 13.5 41.5 13.5 41.5 15.5" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  // Git / Version control: branching nodes
  if (hay.includes('git')) {
    return (
      <div className="op-thumb op-thumb-lavender" aria-hidden="true">
        <svg viewBox="0 0 56 56" fill="none">
          <path d="M18 16V40M18 28C26 28 36 27 36 18" stroke="#5B3FA6" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="18" cy="15" r="5" fill="#FFFFFF" stroke="#5B3FA6" strokeWidth="2.4" />
          <circle cx="18" cy="41" r="5" fill="#FFFFFF" stroke="#5B3FA6" strokeWidth="2.4" />
          <circle cx="36" cy="17" r="5" fill="#FFB74D" stroke="#5B3FA6" strokeWidth="2.4" />
        </svg>
      </div>
    );
  }

  // SQL / Databases: database cylinders
  if (hay.includes('sql') || hay.includes('database')) {
    return (
      <div className="op-thumb op-thumb-blue" aria-hidden="true">
        <svg viewBox="0 0 56 56" fill="none">
          <ellipse cx="28" cy="16" rx="14" ry="5.5" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2" />
          <path d="M14 16V26C14 29 20.3 31.5 28 31.5C35.7 31.5 42 29 42 26V16" stroke="#1D4ED8" strokeWidth="2" fill="#BFDBFE" opacity="0.55" />
          <path d="M14 26V36C14 39 20.3 41.5 28 41.5C35.7 41.5 42 39 42 36V26" stroke="#1D4ED8" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  // Video format: clean play illustration
  if (format === 'VIDEO') {
    return (
      <div className="op-thumb op-thumb-amber" aria-hidden="true">
        <svg viewBox="0 0 56 56" fill="none">
          <rect x="10" y="14" width="36" height="28" rx="7" fill="#FFFFFF" stroke="#D97706" strokeWidth="2" />
          <path d="M24 22L35 28L24 34V22Z" fill="#FFB74D" stroke="#D97706" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  // Web / Python / HTML / Programming: laptop & code symbols
  if (hay.includes('html') || hay.includes('web') || hay.includes('python') || hay.includes('spring') || format === 'PRACTICE' || format === 'WEBSITE') {
    return (
      <div className="op-thumb op-thumb-mint" aria-hidden="true">
        <svg viewBox="0 0 56 56" fill="none">
          <rect x="11" y="14" width="34" height="23" rx="4" fill="#FFFFFF" stroke="#0E4F4A" strokeWidth="2" />
          <path d="M7 41H49" stroke="#0E4F4A" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M22 22L18 25.5L22 29M34 22L38 25.5L34 29M29.5 20.5L26.5 30.5" stroke="#0E4F4A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  // Default: educational books
  return (
    <div className="op-thumb op-thumb-mint" aria-hidden="true">
      <svg viewBox="0 0 56 56" fill="none">
        <rect x="12" y="15" width="14" height="26" rx="3" fill="#A8DAC5" stroke="#0E4F4A" strokeWidth="1.8" />
        <rect x="28" y="12" width="15" height="29" rx="3" fill="#FFFFFF" stroke="#0E4F4A" strokeWidth="1.8" />
        <path d="M32 19H39M32 25H39" stroke="#0E4F4A" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </div>
  );
}
