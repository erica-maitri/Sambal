export default function StorySceneVisual({ hazard = 'heat', phase = 'before', neighbourhoodName, metricText }) {
  const palette = {
    heat: { bg: '#FFF7ED', sky: '#FFEDD5', accent: '#EA580C', pill: '#F59E0B' },
    flood: { bg: '#EFF6FF', sky: '#DBEAFE', accent: '#0284C7', pill: '#0D9488' },
    aqi: { bg: '#F8FAFC', sky: '#E2E8F0', accent: '#475569', pill: '#2563EB' },
  }[hazard] || { bg: '#ECFDF5', sky: '#D1FAE5', accent: '#059669', pill: '#0D9488' };

  const phaseTag =
    phase === 'before' ? 'STEP 1 · PREPARE' : phase === 'during' ? 'STEP 2 · PROTECT' : 'STEP 3 · RECOVER';

  return (
    <div
      style={{
        borderRadius: 18,
        overflow: 'hidden',
        border: '1px solid var(--border-light)',
        background: palette.bg,
        position: 'relative',
      }}
    >
      <svg viewBox="0 0 460 190" width="100%" height="175" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${hazard} ${phase} illustrated guide`}>
        {/* Sky Backdrop */}
        <rect width="460" height="190" fill={palette.sky} />
        <rect y="142" width="460" height="48" fill={hazard === 'flood' && phase !== 'before' ? '#38BDF8' : '#CBD5E1'} opacity="0.55" />

        {/* Dynamic Hazard Environment */}
        {hazard === 'heat' && (
          <>
            <circle cx="385" cy="46" r="28" fill="#F59E0B" opacity="0.92" />
            <circle cx="385" cy="46" r="40" fill="#FDE047" opacity="0.28" />
          </>
        )}
        {hazard === 'flood' && (
          <>
            <ellipse cx="140" cy="36" rx="46" ry="18" fill="#64748B" opacity="0.7" />
            <ellipse cx="185" cy="42" rx="34" ry="14" fill="#475569" opacity="0.7" />
            <line x1="125" y1="62" x2="118" y2="86" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="155" y1="66" x2="148" y2="90" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="185" y1="62" x2="178" y2="86" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M0 156 Q45 146 90 156 T180 156 T270 156 T360 156 T460 156 V190 H0 Z" fill="#0284C7" opacity="0.6" />
          </>
        )}
        {hazard === 'aqi' && (
          <>
            <ellipse cx="130" cy="64" rx="75" ry="18" fill="#94A3B8" opacity="0.4" />
            <ellipse cx="320" cy="54" rx="90" ry="22" fill="#94A3B8" opacity="0.35" />
          </>
        )}

        {/* Stylized Delhi Neighbourhood Houses / Trees */}
        <rect x="34" y="88" width="54" height="54" rx="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
        <polygon points="28,88 61,62 94,88" fill="#0F2147" />
        <rect x="52" y="112" width="18" height="30" rx="3" fill="#0D9488" />

        {/* Phase-Specific Action Illustration */}
        {phase === 'before' && (
          <g transform="translate(185, 58)">
            {/* Water bottle + Phone + Emergency Kit */}
            <rect x="0" y="20" width="90" height="62" rx="12" fill="#FFFFFF" stroke={palette.accent} strokeWidth="2.5" />
            <rect x="28" y="8" width="34" height="14" rx="5" fill={palette.accent} />
            {/* Medical Cross / Shield */}
            <rect x="39" y="38" width="12" height="28" rx="3" fill="#10B981" />
            <rect x="31" y="46" width="28" height="12" rx="3" fill="#10B981" />
            {/* Water Bottle Beside */}
            <rect x="104" y="24" width="24" height="58" rx="8" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
            <rect x="110" y="16" width="12" height="8" rx="2" fill="#0F2147" />
          </g>
        )}

        {phase === 'during' && (
          <g transform="translate(175, 48)">
            {hazard === 'heat' && (
              <>
                {/* Shaded Tree & Canopy */}
                <rect x="46" y="54" width="14" height="44" rx="4" fill="#78350F" />
                <circle cx="53" cy="40" r="34" fill="#10B981" />
                <circle cx="32" cy="48" r="22" fill="#059669" />
                <circle cx="74" cy="48" r="22" fill="#059669" />
              </>
            )}
            {hazard === 'flood' && (
              <>
                {/* Elevated Safe Zone / Warning Sign */}
                <polygon points="56,12 102,88 10,88" fill="#F59E0B" stroke="#78350F" strokeWidth="3" />
                <rect x="53" y="38" width="6" height="26" rx="3" fill="#0F172A" />
                <circle cx="56" cy="74" r="4" fill="#0F172A" />
              </>
            )}
            {hazard === 'aqi' && (
              <>
                {/* Protective N95 Mask & Shield */}
                <path d="M18 46C18 30 94 30 94 46L88 80C86 88 26 88 24 80Z" fill="#FFFFFF" stroke="#2563EB" strokeWidth="3" />
                <path d="M32 54H80M34 66H78" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />
              </>
            )}
          </g>
        )}

        {phase === 'after' && (
          <g transform="translate(180, 56)">
            {/* Doctor / Heart Recovery Check + Clean Water */}
            <circle cx="55" cy="42" r="36" fill="#FFFFFF" stroke="#10B981" strokeWidth="3" />
            <path d="M36 42L48 54L74 28" stroke="#10B981" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="114" cy="52" r="20" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5" />
            <path d="M114 40C114 40 123 50 123 55C123 60 119 64 114 64C109 64 105 60 105 55C105 50 114 40 114 40Z" fill="#0284C7" />
          </g>
        )}
      </svg>

      {/* Live Place & Hazard Overlay Pills */}
      <div
        style={{
          position: 'absolute',
          top: 10,
          left: 12,
          right: 12,
          display: 'flex',
          justifyContent: 'space-between',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        <span
          style={{
            background: 'rgba(15, 33, 71, 0.88)',
            color: '#FFFFFF',
            fontSize: '0.72rem',
            fontWeight: 800,
            padding: '4px 10px',
            borderRadius: 999,
          }}
        >
          {phaseTag} · {neighbourhoodName}
        </span>
        <span
          style={{
            background: palette.pill,
            color: '#FFFFFF',
            fontSize: '0.72rem',
            fontWeight: 800,
            padding: '4px 10px',
            borderRadius: 999,
          }}
        >
          {metricText}
        </span>
      </div>
    </div>
  );
}
