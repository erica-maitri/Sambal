import { useState } from 'react';

export default function Climate3DVisual({ status }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const risk = status?.overall_risk || 'moderate';

  const coreColors = {
    low: {
      sphere: 'radial-gradient(circle at 32% 30%, #6EE7B7, #0D9488 55%, #064E3B 100%)',
      glow: 'rgba(16, 185, 129, 0.45)',
      ring: '#10B981',
    },
    moderate: {
      sphere: 'radial-gradient(circle at 32% 30%, #FDE68A, #F59E0B 55%, #92400E 100%)',
      glow: 'rgba(245, 158, 11, 0.45)',
      ring: '#F59E0B',
    },
    high: {
      sphere: 'radial-gradient(circle at 32% 30%, #FCA5A5, #EF4444 55%, #7F1D1D 100%)',
      glow: 'rgba(239, 68, 68, 0.5)',
      ring: '#EF4444',
    },
    severe: {
      sphere: 'radial-gradient(circle at 32% 30%, #FCA5A5, #DC2626 55%, #7F1D1D 100%)',
      glow: 'rgba(220, 38, 38, 0.55)',
      ring: '#DC2626',
    },
  }[risk];

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - rect.left) / rect.width - 0.5;
    const dy = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -dy * 18, y: dx * 18 });
  };

  return (
    <div
      className="climate-3d-stage"
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      aria-label="Interactive 3D Earth Climate Risk Globe"
    >
      <div
        className="climate-3d-scene"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        {/* 3D Tilted Orbital Rings */}
        <div className="orbit-ring orbit-1" style={{ borderColor: coreColors.ring }}>
          <span className="orbit-node" style={{ background: '#F59E0B' }}>
            {status?.hazards?.heat?.value ?? '--'}°
          </span>
        </div>
        <div className="orbit-ring orbit-2" style={{ borderColor: '#2563EB' }}>
          <span className="orbit-node orbit-node-b" style={{ background: '#2563EB' }}>
            AQI {status?.hazards?.aqi?.value ?? '--'}
          </span>
        </div>
        <div className="orbit-ring orbit-3" style={{ borderColor: '#0D9488' }} />

        {/* Central 3D Illuminated Earth Sphere with Faded Continent & Grid Print */}
        <div
          className="climate-3d-sphere"
          style={{
            background: coreColors.sphere,
            boxShadow: `0 18px 40px ${coreColors.glow}, inset -10px -12px 24px rgba(0,0,0,0.28)`,
          }}
        >
          <svg
            viewBox="0 0 120 120"
            className="sphere-earth-print"
            aria-hidden="true"
          >
            {/* Subtle Latitude & Longitude Grid */}
            <ellipse cx="60" cy="60" rx="56" ry="22" fill="none" stroke="#FFFFFF" strokeWidth="1" />
            <ellipse cx="60" cy="60" rx="26" ry="56" fill="none" stroke="#FFFFFF" strokeWidth="1" />
            <line x1="4" y1="60" x2="116" y2="60" stroke="#FFFFFF" strokeWidth="0.9" />
            <line x1="60" y1="4" x2="60" y2="116" stroke="#FFFFFF" strokeWidth="0.9" />
            {/* Very Faded Stylized Continents (Asia / India / Coastlines) */}
            <path
              d="M28 32C38 25 56 26 68 35C76 41 74 52 64 56C58 58 54 66 49 71C44 65 40 58 34 55C24 51 20 39 28 32Z"
              fill="#FFFFFF"
            />
            <path
              d="M78 44C89 40 101 48 98 62C95 73 83 78 75 70C69 63 70 48 78 44Z"
              fill="#FFFFFF"
            />
            <path
              d="M52 76C60 74 68 82 65 92C62 101 51 103 46 95C42 88 45 78 52 76Z"
              fill="#FFFFFF"
            />
            <path
              d="M79 80C89 79 97 86 95 95C92 102 82 102 77 95C73 89 74 81 79 80Z"
              fill="#FFFFFF"
            />
          </svg>

          <div className="sphere-specular" />
          <div className="sphere-label">
            <span className="sphere-area">
              {status?.neighbourhood?.id?.toUpperCase() || 'DELHI'}
            </span>
            <strong className="sphere-risk">{risk.toUpperCase()}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
