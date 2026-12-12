import { useState } from 'react';

export default function Climate3DVisual({ status, lang }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const isHi = lang === 'hi';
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
      aria-label="Interactive 3D Climate Risk Sphere"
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

        {/* Central 3D Illuminated Sphere */}
        <div
          className="climate-3d-sphere"
          style={{
            background: coreColors.sphere,
            boxShadow: `0 18px 40px ${coreColors.glow}, inset -10px -12px 24px rgba(0,0,0,0.28)`,
          }}
        >
          <div className="sphere-specular" />
          <div className="sphere-label">
            <span className="sphere-area">
              {status?.neighbourhood?.id?.toUpperCase() || 'DELHI'}
            </span>
            <strong className="sphere-risk">{risk.toUpperCase()}</strong>
            <span className="sphere-sub">
              {isHi ? 'लाइव 3D पल्स' : '3D LIVE PULSE'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
