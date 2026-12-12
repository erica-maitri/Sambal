import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CheckCircle2, MapPin, PlusCircle, ShieldAlert } from 'lucide-react';
import { submitReport, toggleVerifyReport } from '../api';

const RISK_HEX = {
  low: '#12B8A6',
  moderate: '#F4B942',
  high: '#E64B4B',
  severe: '#E64B4B',
};

const CATEGORY_LABELS = {
  waterlogging: { en: 'Waterlogging', hi: 'जलभराव' },
  blocked_road: { en: 'Blocked Road', hi: 'रास्ता बंद' },
  heat_relief_need: { en: 'Need Water / Shade', hi: 'पानी / छाया की जरूरत' },
  fallen_tree: { en: 'Fallen Tree / Wire', hi: 'गिरा पेड़ / तार' },
  air_smoke: { en: 'Heavy Smoke / Dust', hi: 'तेज़ धुआँ / धूल' },
};

export default function MapPage({ status, reports, lang, onReportsChanged }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);

  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState('waterlogging');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isHi = lang === 'hi';
  const nb = status?.neighbourhood;

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      zoomControl: true,
      attributionControl: false,
    }).setView([28.6353, 77.225], 13);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 18,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!map || !group || !nb) return;

    group.clearLayers();
    map.setView([nb.lat, nb.lon], 13, { animate: true });

    const zoneColor = RISK_HEX[status.overall_risk] || '#12B8A6';

    L.circle([nb.lat, nb.lon], {
      radius: nb.radius_m || 1600,
      color: zoneColor,
      weight: 2,
      fillColor: zoneColor,
      fillOpacity: 0.22,
    })
      .bindPopup(
        `<strong>${isHi ? nb.name_hi : nb.name_en}</strong><br/>Risk: ${status.overall_risk.toUpperCase()}`
      )
      .addTo(group);

    L.circleMarker([nb.lat, nb.lon], {
      radius: 8,
      color: '#F3F6FA',
      weight: 2,
      fillColor: zoneColor,
      fillOpacity: 1,
    }).addTo(group);

    reports.forEach((rep) => {
      const pinColor = rep.verified ? '#12B8A6' : '#F4B942';
      const catLabel = CATEGORY_LABELS[rep.category]?.[lang] || rep.category;
      const badgeText = rep.verified
        ? isHi
          ? 'सत्यापित'
          : 'VERIFIED'
        : isHi
        ? 'असत्यापित (समुदाय)'
        : 'UNVERIFIED COMMUNITY REPORT';

      L.circleMarker([rep.lat, rep.lon], {
        radius: 9,
        color: '#101B2D',
        weight: 2,
        fillColor: pinColor,
        fillOpacity: 0.95,
      })
        .bindPopup(
          `<strong>${catLabel}</strong><br/>${rep.note}<br/><em>${badgeText} · ${rep.created_at}</em>`
        )
        .addTo(group);
    });
  }, [nb, status, reports, lang, isHi]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nb || !note.trim()) return;
    setSubmitting(true);
    try {
      const jitterLat = nb.lat + (Math.random() - 0.5) * 0.008;
      const jitterLon = nb.lon + (Math.random() - 0.5) * 0.008;
      await submitReport({
        neighbourhood_id: nb.id,
        category,
        note: note.trim(),
        lat: jitterLat,
        lon: jitterLon,
      });
      setNote('');
      setShowForm(false);
      await onReportsChanged();
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleVerify = async (reportId) => {
    await toggleVerifyReport(reportId);
    await onReportsChanged();
  };

  if (!nb) return null;

  const localReports = reports.filter((r) => r.neighbourhood_id === nb.id);

  return (
    <>
      <section className="card" style={{ padding: 12 }}>
        <div className="badge-row" style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MapPin size={18} color="#12B8A6" />
            <strong>{isHi ? nb.name_hi : nb.name_en}</strong>
          </div>
          <span className={`risk-badge badge-${status.overall_risk}`}>
            {status.overall_risk}
          </span>
        </div>

        <div ref={mapContainerRef} className="map-box" />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            marginTop: 10,
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
          }}
        >
          <span>● {isHi ? 'ज़ोन रंग: वर्तमान जोखिम' : 'Zone Ring: Combined Risk'}</span>
          <span>🟡 {isHi ? 'समुदाय रिपोर्ट (असत्यापित)' : 'Community Pin (Unverified)'}</span>
        </div>
      </section>

      <button
        type="button"
        className="big-btn primary"
        onClick={() => setShowForm((prev) => !prev)}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <PlusCircle size={20} />
          {isHi ? 'स्थानीय समस्या रिपोर्ट करें' : 'Report Ground Issue in This Area'}
        </span>
      </button>

      {showForm && (
        <form className="card" onSubmit={handleSubmit} style={{ display: 'grid', gap: 10 }}>
          <div className="section-title" style={{ marginBottom: 0 }}>
            {isHi ? 'नया सामुदायिक अलर्ट पिन' : 'New Community Ground Report'}
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {isHi
              ? 'सभी सामुदायिक रिपोर्ट तब तक "असत्यापित" दिखेंगी जब तक उनकी पुष्टि न हो।'
              : 'All citizen reports appear tagged UNVERIFIED until checked—never treated as official disaster confirmation.'}
          </p>
          <select
            className="select-pill"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {Object.entries(CATEGORY_LABELS).map(([key, val]) => (
              <option key={key} value={key}>
                {isHi ? val.hi : val.en}
              </option>
            ))}
          </select>
          <input
            className="input-field"
            type="text"
            maxLength={220}
            required
            placeholder={
              isHi
                ? 'उदा. मुख्य अंडरपास के पास पानी भरा है...'
                : 'e.g. Knee-deep water near metro gate 2...'
            }
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button type="submit" className="big-btn primary" disabled={submitting}>
            <span>{submitting ? '...' : isHi ? 'पिन सबमिट करें' : 'Post Unverified Pin'}</span>
          </button>
        </form>
      )}

      <section>
        <h2 className="section-title">
          {isHi
            ? `स्थानीय समुदाय रिपोर्ट (${localReports.length})`
            : `Local Community Reports (${localReports.length})`}
        </h2>
        <div className="action-list">
          {localReports.length === 0 ? (
            <div className="card" style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              {isHi
                ? 'इस क्षेत्र में अभी कोई रिपोर्ट नहीं है।'
                : 'No ground reports posted in this neighbourhood yet.'}
            </div>
          ) : (
            localReports.map((rep) => (
              <div key={rep.id} className="card" style={{ display: 'grid', gap: 8 }}>
                <div className="badge-row">
                  <strong>{CATEGORY_LABELS[rep.category]?.[lang] || rep.category}</strong>
                  <span className={rep.verified ? 'verified-tag' : 'unverified-tag'}>
                    {rep.verified
                      ? isHi
                        ? 'सत्यापित'
                        : 'Verified'
                      : isHi
                      ? 'असत्यापित'
                      : 'Unverified'}
                  </span>
                </div>
                <p style={{ fontSize: '0.9rem' }}>{rep.note}</p>
                <div className="hero-meta">
                  <span>{rep.created_at}</span>
                  <button
                    type="button"
                    className="quick-chip"
                    onClick={() => handleToggleVerify(rep.id)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  >
                    {rep.verified ? <ShieldAlert size={14} /> : <CheckCircle2 size={14} />}
                    {rep.verified
                      ? isHi
                        ? 'असत्यापित चिह्नित करें'
                        : 'Mark Unverified'
                      : isHi
                      ? 'सत्यापित करें (डेमो)'
                      : 'Verify (Demo)'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </>
  );
}
