import { Flame, ShieldCheck, Waves, Wind } from 'lucide-react';
import AvatarGuideCard from './AvatarGuideCard';

export default function RightRail({
  status,
  reports,
  currentPage,
  lang,
  onNavigate,
  onOpenTimeline,
  tourActive,
  onStopTour,
}) {
  const isHi = lang === 'hi';
  if (!status) return null;

  const nb = status.neighbourhood;
  const localReports = (reports || []).filter((r) => r.neighbourhood_id === nb.id).slice(0, 5);

  const safetyScoreMap = {
    low: 92,
    moderate: 68,
    high: 42,
    severe: 24,
  };
  const safetyScore = safetyScoreMap[status.overall_risk] ?? 70;
  const ringColor =
    status.overall_risk === 'low'
      ? '#10B981'
      : status.overall_risk === 'moderate'
      ? '#F59E0B'
      : '#EF4444';

  const circumference = 2 * Math.PI * 36;
  const dashOffset = circumference - (safetyScore / 100) * circumference;

  return (
    <aside className="right-rail">
      {/* 1. Area Readiness Donut Widget */}
      <section className="rail-card">
        <div className="card-head">
          <div style={{ fontWeight: 800, fontSize: '0.96rem' }}>
            {isHi ? 'क्षेत्र सुरक्षा सूचकांक' : 'Area Safety Index'}
          </div>
          <span
            className={`risk-badge badge-${status.overall_risk}`}
            style={{ padding: '4px 10px', fontSize: '0.68rem' }}
          >
            {status.overall_risk}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ position: 'relative', width: 88, height: 88, flexShrink: 0 }}>
            <svg width="88" height="88" viewBox="0 0 88 88">
              <circle cx="44" cy="44" r="36" fill="none" stroke="#E2E8F0" strokeWidth="8" />
              <circle
                cx="44"
                cy="44"
                r="36"
                fill="none"
                stroke={ringColor}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 44 44)"
              />
            </svg>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'grid',
                placeItems: 'center',
                fontWeight: 800,
                fontSize: '1.05rem',
              }}
            >
              {safetyScore}%
            </div>
          </div>

          <div style={{ display: 'grid', gap: 6, fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Flame size={14} color="#F59E0B" />
              <span>
                {isHi ? 'गर्मी:' : 'Heat:'} <strong>{status.hazards.heat.value}°C</strong>
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Wind size={14} color="#2563EB" />
              <span>
                AQI: <strong>{status.hazards.aqi.value}</strong>
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Waves size={14} color="#0D9488" />
              <span>
                {isHi ? 'बारिश:' : 'Rain:'} <strong>{status.hazards.flood.value} mm</strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Prakriti Mitra Avatar Guide */}
      <AvatarGuideCard
        currentPage={currentPage}
        lang={lang}
        onNavigate={onNavigate}
        tourActive={tourActive}
        onStopTour={onStopTour}
        risk={status.overall_risk}
      />

      {/* 3. Live Neighbourhood Pins Feed */}
      <section className="rail-card">
        <div className="card-head">
          <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>
            {isHi ? 'पड़ोस गतिविधि' : 'Community Feed'}
          </div>
          <button
            type="button"
            className="quick-chip"
            style={{ padding: '2px 9px', fontSize: '0.74rem' }}
            onClick={onOpenTimeline}
          >
            {isHi ? 'सभी देखें' : 'See All'}
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
          {localReports.length === 0 ? (
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {isHi ? 'कोई हालिया पिन नहीं।' : 'No recent pins in this zone.'}
            </div>
          ) : (
            localReports.map((rep, i) => {
              const dotColor =
                rep.report_type === 'offer_help'
                  ? '#10B981'
                  : rep.report_type === 'request_help'
                  ? '#EF4444'
                  : '#F59E0B';
              return (
                <div key={rep.id} className="rail-feed-row">
                  <span className="rail-feed-num">{i + 1}</span>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: dotColor,
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {rep.note}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {rep.created_at} · {rep.verified ? 'Verified' : 'Unverified'}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.73rem',
            color: 'var(--text-muted)',
            paddingTop: 6,
            borderTop: '1px solid var(--border-light)',
          }}
        >
          <ShieldCheck size={14} color="#0D9488" />
          <span>
            {status.data_completeness === 'live'
              ? isHi
                ? 'Open-Meteo लाइव डेटा सक्रिय'
                : 'Open-Meteo live feeds active'
              : status.data_completeness}
          </span>
        </div>
      </section>
    </aside>
  );
}
