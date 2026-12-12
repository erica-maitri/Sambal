import { useState } from 'react';

export default function Climate3DVisual({ status }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const risk = status?.overall_risk || 'moderate';

  const ringColor = {
    low: '#10B981',
    moderate: '#F59E0B',
    high: '#EF4444',
    severe: '#DC2626',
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
      aria-label="Interactive 3D Light Green Earth Climate Globe"
    >
      <div
        className="climate-3d-scene"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        {/* 3D Tilted Orbital Rings */}
        <div className="orbit-ring orbit-1" style={{ borderColor: ringColor }}>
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

        {/* Central 3D Illuminated Light-Green Earth Sphere */}
        <div
          className="climate-3d-sphere"
          style={{
            background:
              'radial-gradient(circle at 32% 28%, #D1FAE5 0%, #6EE7B7 42%, #10B981 78%, #047857 100%)',
            boxShadow:
              '0 18px 40px rgba(16, 185, 129, 0.38), inset -10px -12px 24px rgba(4, 120, 87, 0.3)',
          }}
        >
          <svg
            viewBox="0 0 120 120"
            className="sphere-earth-print"
            style={{ opacity: 0.22 }}
            aria-hidden="true"
          >
            <ellipse cx="60" cy="60" rx="56" ry="22" fill="none" stroke="#064E3B" strokeWidth="1" />
            <ellipse cx="60" cy="60" rx="26" ry="56" fill="none" stroke="#064E3B" strokeWidth="1" />
            <line x1="4" y1="60" x2="116" y2="60" stroke="#064E3B" strokeWidth="0.9" />
            <line x1="60" y1="4" x2="60" y2="116" stroke="#064E3B" strokeWidth="0.9" />
            <path
              d="M28 32C38 25 56 26 68 35C76 41 74 52 64 56C58 58 54 66 49 71C44 65 40 58 34 55C24 51 20 39 28 32Z"
              fill="#065F46"
            />
            <path
              d="M78 44C89 40 101 48 98 62C95 73 83 78 75 70C69 63 70 48 78 44Z"
              fill="#065F46"
            />
            <path
              d="M52 76C60 74 68 82 65 92C62 101 51 103 46 95C42 88 45 78 52 76Z"
              fill="#065F46"
            />
            <path
              d="M79 80C89 79 97 86 95 95C92 102 82 102 77 95C73 89 74 81 79 80Z"
              fill="#065F46"
            />
          </svg>

          <div className="sphere-specular" />
          <div className="sphere-label" style={{ color: '#064E3B', textShadow: '0 1px 4px rgba(255,255,255,0.65)' }}>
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
