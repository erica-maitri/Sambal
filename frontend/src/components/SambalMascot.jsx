export default function SambalMascot({ size = 140, risk = 'moderate', primaryHazard = 'heat' }) {
  const isAlert = risk === 'high' || risk === 'severe';
  const scarfColor = isAlert ? '#EF4444' : risk === 'moderate' ? '#F59E0B' : '#10B981';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 180 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Sambal Mitra Climate Guardian Mascot"
    >
      <defs>
        <linearGradient id="skyBg" x1="0" y1="0" x2="180" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>
        <linearGradient id="bodyGrad" x1="50" y1="40" x2="130" y2="155" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="55%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
        <linearGradient id="bellyGrad" x1="90" y1="88" x2="90" y2="150" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
      </defs>

      {/* Soft Sky Backdrop */}
      <rect width="180" height="180" rx="34" fill="url(#skyBg)" />

      {/* Subtle Clouds & Sun */}
      <circle cx="144" cy="36" r="14" fill="#FDE047" opacity="0.9" />
      <ellipse cx="38" cy="42" rx="18" ry="8" fill="#FFFFFF" opacity="0.85" />
      <ellipse cx="48" cy="38" rx="12" ry="7" fill="#FFFFFF" opacity="0.85" />

      {/* Shadow */}
      <ellipse cx="90" cy="158" rx="42" ry="8" fill="#0284C7" opacity="0.18" />

      {/* Waving Left Wing */}
      <path
        d="M48 98C28 84 22 66 32 58C42 50 56 70 58 88Z"
        fill="#1D4ED8"
      />
      {/* Right Wing */}
      <path
        d="M130 96C148 102 152 122 138 130C128 135 122 118 124 102Z"
        fill="#0F766E"
      />

      {/* Guardian Body */}
      <ellipse cx="90" cy="108" rx="42" ry="45" fill="url(#bodyGrad)" />
      <ellipse cx="90" cy="117" rx="28" ry="31" fill="url(#bellyGrad)" />

      {/* Head & Crest */}
      <circle cx="90" cy="66" r="32" fill="url(#bodyGrad)" />
      <path d="M84 35C86 24 96 24 98 35" fill="#0D9488" />

      {/* Cute Explorer Goggles on Forehead */}
      <rect x="61" y="39" width="58" height="16" rx="8" fill="#0F2147" />
      <circle cx="76" cy="47" r="7" fill="#7DD3FC" stroke="#F8FAFC" strokeWidth="2.5" />
      <circle cx="104" cy="47" r="7" fill="#7DD3FC" stroke="#F8FAFC" strokeWidth="2.5" />

      {/* Eyes */}
      <circle cx="77" cy="68" r="6.5" fill="#FFFFFF" />
      <circle cx="103" cy="68" r="6.5" fill="#FFFFFF" />
      <circle cx="78" cy="68" r="3.6" fill="#0F172A" />
      <circle cx="104" cy="68" r="3.6" fill="#0F172A" />
      <circle cx="79.5" cy="66.5" r="1.2" fill="#FFFFFF" />
      <circle cx="105.5" cy="66.5" r="1.2" fill="#FFFFFF" />

      {/* Friendly Smile / Beak */}
      <path d="M84 74L90 82L96 74Z" fill="#F59E0B" />

      {/* Optional AQI Mask when Smog / AQI is primary hazard */}
      {primaryHazard === 'aqi' && isAlert && (
        <rect
          x="74"
          y="72"
          width="32"
          height="14"
          rx="6"
          fill="#FFFFFF"
          stroke="#0D9488"
          strokeWidth="2"
        />
      )}

      {/* Safety Scarf */}
      <path d="M58 92C74 102 106 102 122 92C124 98 120 105 90 105C60 105 56 98 58 92Z" fill={scarfColor} />
      <path d="M104 97L120 118L108 122L96 101Z" fill={scarfColor} />

      {/* Little Shield Emblem on Chest */}
      <path
        d="M90 112L100 116V124C100 130 95 135 90 137C85 135 80 130 80 124V116L90 112Z"
        fill="#2563EB"
      />
      <path
        d="M86.5 124L89 126.5L94 121.5"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Feet */}
      <ellipse cx="76" cy="153" rx="9" ry="4.5" fill="#F59E0B" />
      <ellipse cx="104" cy="153" rx="9" ry="4.5" fill="#F59E0B" />
    </svg>
  );
}
