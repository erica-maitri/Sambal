export default function SambalMascot({ size = 140, risk = 'moderate', primaryHazard = 'heat' }) {
  const isAlert = risk === 'high' || risk === 'severe';
  const auraColor = isAlert ? '#FECACA' : risk === 'moderate' ? '#FDE68A' : '#A7F3D0';
  const scarfColor = isAlert ? '#EF4444' : risk === 'moderate' ? '#F59E0B' : '#059669';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 180 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Sambal Prakriti Mitra Nature Guardian Avatar"
    >
      <defs>
        <linearGradient id="natureBg" x1="0" y1="0" x2="180" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ECFDF5" />
          <stop offset="55%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#D1FAE5" />
        </linearGradient>
        <linearGradient id="earthGrad" x1="48" y1="44" x2="132" y2="146" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="55%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id="leafGrad" x1="66" y1="16" x2="118" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#16A34A" />
        </linearGradient>
      </defs>

      {/* Soft Nature Backdrop */}
      <rect width="180" height="180" rx="34" fill="url(#natureBg)" />

      {/* Warm Sun Glow */}
      <circle cx="144" cy="36" r="15" fill="#FDE047" opacity="0.9" />
      <circle cx="90" cy="98" r="56" fill={auraColor} opacity="0.38" />

      {/* Ground Shadow */}
      <ellipse cx="90" cy="156" rx="38" ry="7" fill="#0D9488" opacity="0.2" />

      {/* Sprouting Nature Leaves Crown */}
      <path d="M90 54V34" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M90 42C72 38 60 24 66 15C78 13 92 24 90 42Z"
        fill="url(#leafGrad)"
      />
      <path
        d="M90 38C106 32 120 20 115 11C102 10 90 22 90 38Z"
        fill="#22C55E"
      />
      {/* Leaf Veins */}
      <path d="M72 21C78 26 84 32 88 39" stroke="#DCFCE7" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M109 18C103 24 96 30 92 36" stroke="#DCFCE7" strokeWidth="1.6" strokeLinecap="round" />

      {/* Friendly Leaf-Hands Waving */}
      <path
        d="M44 96C26 88 20 74 28 66C37 62 49 76 50 92Z"
        fill="#10B981"
      />
      <path
        d="M136 98C152 104 156 120 144 126C134 128 128 114 130 100Z"
        fill="#059669"
      />

      {/* Main Earth / Nature Spirit Body */}
      <circle cx="90" cy="98" r="46" fill="url(#earthGrad)" />

      {/* Soft Land/Leaf Contour Patches on Globe */}
      <path
        d="M52 84C61 76 72 80 71 91C70 102 58 108 50 102C46 98 47 89 52 84Z"
        fill="#6EE7B7"
        opacity="0.45"
      />
      <path
        d="M112 72C122 68 131 76 130 88C128 98 117 100 110 93C104 86 105 75 112 72Z"
        fill="#6EE7B7"
        opacity="0.4"
      />

      {/* Cute Expressive Eyes */}
      <circle cx="74" cy="92" r="7.5" fill="#FFFFFF" />
      <circle cx="106" cy="92" r="7.5" fill="#FFFFFF" />
      <circle cx="75.5" cy="92" r="4" fill="#0F172A" />
      <circle cx="107.5" cy="92" r="4" fill="#0F172A" />
      <circle cx="77" cy="90" r="1.4" fill="#FFFFFF" />
      <circle cx="109" cy="90" r="1.4" fill="#FFFFFF" />

      {/* Rosy Cheeks */}
      <ellipse cx="63" cy="102" rx="5.5" ry="3" fill="#FDA4AF" opacity="0.65" />
      <ellipse cx="117" cy="102" rx="5.5" ry="3" fill="#FDA4AF" opacity="0.65" />

      {/* Smile or Protective Mask on Severe Smog */}
      {primaryHazard === 'aqi' && isAlert ? (
        <rect
          x="74"
          y="99"
          width="32"
          height="14"
          rx="6"
          fill="#FFFFFF"
          stroke="#0D9488"
          strokeWidth="2"
        />
      ) : (
        <path
          d="M80 104C84 110 96 110 100 104"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      )}

      {/* Safety Band / Scarf with Water Droplet Badge */}
      <path
        d="M52 121C72 131 108 131 128 121C126 128 118 135 90 135C62 135 54 128 52 121Z"
        fill={scarfColor}
      />
      <path
        d="M90 123C90 123 97 131 97 136C97 139.8 93.8 143 90 143C86.2 143 83 139.8 83 136C83 131 90 123 90 123Z"
        fill="#E0F2FE"
        stroke="#0284C7"
        strokeWidth="1.8"
      />
    </svg>
  );
}
