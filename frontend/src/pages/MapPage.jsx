import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  CheckCircle2,
  Crosshair,
  HandHeart,
  MapPin,
  PlusCircle,
  ShieldAlert,
} from 'lucide-react';
import { fetchNearestNeighbourhood, submitReport, toggleVerifyReport } from '../api';

const RISK_HEX = {
  low: '#12B8A6',
  moderate: '#F4B942',
  high: '#E64B4B',
  severe: '#E64B4B',
};

const REPORT_TYPES = [
  { id: 'incident', en: 'Hazard Incident', hi: 'खतरा रिपोर्ट' },
  { id: 'request_help', en: 'Request Help', hi: 'मदद चाहिए' },
  { id: 'offer_help', en: 'Offer Help', hi: 'मदद उपलब्ध' },
];

const CATEGORIES_BY_TYPE = {
  incident: [
    { id: 'waterlogging', en: 'Waterlogging', hi: 'जलभराव' },
    { id: 'blocked_road', en: 'Blocked Road', hi: 'रास्ता बंद' },
    { id: 'fallen_tree', en: 'Fallen Tree / Wire', hi: 'गिरा पेड़ / तार' },
    { id: 'air_smoke', en: 'Heavy Smoke / Dust', hi: 'तेज़ धुआँ / धूल' },
  ],
  request_help: [
    { id: 'heat_relief_need', en: 'Need Water / Shade', hi: 'पानी / छाया की जरूरत' },
    { id: 'medical_aid_need', en: 'Need Medical / ORS Aid', hi: 'चिकित्सा / ओआरएस मदद' },
    { id: 'waterlogging', en: 'Stranded by Waterlogging', hi: 'जलभराव में फंसे हैं' },
  ],
  offer_help: [
    { id: 'drinking_water_available', en: 'Free Drinking Water / ORS', hi: 'मुफ्त पानी / ओआरएस उपलब्ध' },
    { id: 'shade_shelter_offer', en: 'Shaded Rest / Cooling Spot', hi: 'छाया व आराम स्थान उपलब्ध' },
  ],
};

const ALL_CATEGORY_LABELS = Object.values(CATEGORIES_BY_TYPE)
  .flat()
  .reduce((acc, item) => {
    acc[item.id] = { en: item.en, hi: item.hi };
    return acc;
  }, {});

export default function MapPage({
  status,
  reports,
  lang,
  onReportsChanged,
  onSelectNeighbourhood,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);

  const [showForm, setShowForm] = useState(true);
  const [reportType, setReportType] = useState('incident');
  const [category, setCategory] = useState('waterlogging');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsStatus, setGpsStatus] = useState('');
  const [userCoords, setUserCoords] = useState(null);

  const isHi = lang === 'hi';
  const nb = status?.neighbourhood;

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      zoomControl: true,
      attributionControl: false,
    }).setView([28.6353, 77.225], 13);

    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 18,
      }
    ).addTo(map);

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

    if (userCoords) {
      L.circleMarker([userCoords.lat, userCoords.lon], {
        radius: 8,
        color: '#FFFFFF',
        weight: 2,
        fillColor: '#38BDF8',
        fillOpacity: 1,
      })
        .bindPopup(isHi ? 'आपका वर्तमान GPS स्थान' : 'Your current GPS location')
        .addTo(group);
    }

    reports.forEach((rep) => {
      const rType = rep.report_type || 'incident';
      const pinColor =
        rType === 'offer_help'
          ? '#12B8A6'
          : rType === 'request_help'
          ? '#E64B4B'
          : rep.verified
          ? '#12B8A6'
          : '#F4B942';
      const catLabel = ALL_CATEGORY_LABELS[rep.category]?.[lang] || rep.category;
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
  }, [nb, status, reports, lang, isHi, userCoords]);

  const handleReportTypeChange = (nextType) => {
    setReportType(nextType);
    const firstCat = CATEGORIES_BY_TYPE[nextType]?.[0]?.id || 'waterlogging';
    setCategory(firstCat);
  };

  const handleUseGps = () => {
    if (!('geolocation' in navigator)) {
      setGpsStatus(isHi ? 'इस ब्राउज़र में GPS उपलब्ध नहीं है।' : 'GPS is not supported in this browser.');
      return;
    }
    setGpsLoading(true);
    setGpsStatus('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          setUserCoords({ lat, lon });
          const match = await fetchNearestNeighbourhood(lat, lon);
          onSelectNeighbourhood(match.neighbourhood_id);
          setGpsStatus(
            match.within_pilot_ncr
              ? isHi
                ? `निकटतम क्षेत्र मिला: ${match.name_hi} (${match.distance_km} किमी)`
                : `Matched nearest Delhi zone: ${match.name_en} (${match.distance_km} km away)`
              : isHi
              ? `आप दिल्ली पायलट क्षेत्र से बाहर हैं (${match.distance_km} किमी) — निकटतम क्षेत्र दिखाया जा रहा है।`
              : `Outside Delhi pilot zone (${match.distance_km} km away) — showing nearest zone.`
          );
        } catch {
          setGpsStatus(isHi ? 'GPS क्षेत्र मिलान विफल रहा।' : 'Could not match GPS location.');
        } finally {
          setGpsLoading(false);
        }
      },
      () => {
        setGpsLoading(false);
        setGpsStatus(
          isHi
            ? 'GPS अनुमति अस्वीकार की गई। कृपया ऊपर से क्षेत्र चुनें।'
            : 'Location permission denied. Select a neighbourhood from the top bar.'
        );
      },
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nb || !note.trim()) return;
    setSubmitting(true);
    try {
      const pinLat = userCoords ? userCoords.lat : nb.lat + (Math.random() - 0.5) * 0.008;
      const pinLon = userCoords ? userCoords.lon : nb.lon + (Math.random() - 0.5) * 0.008;
      await submitReport({
        neighbourhood_id: nb.id,
        report_type: reportType,
        category,
        note: note.trim(),
        lat: pinLat,
        lon: pinLon,
      });
      setNote('');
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
    <div className="web-grid-2">
      {/* Left: Interactive 2D Map */}
      <section className="card" style={{ padding: 18 }}>
        <div className="badge-row" style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MapPin size={19} color="#12B8A6" />
            <strong>{isHi ? nb.name_hi : nb.name_en}</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="quick-chip"
              onClick={handleUseGps}
              disabled={gpsLoading}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <Crosshair size={14} color="#38BDF8" />
              {gpsLoading ? '...' : isHi ? 'मेरा GPS' : 'Use My GPS'}
            </button>
            <span className={`risk-badge badge-${status.overall_risk}`}>
              {status.overall_risk}
            </span>
          </div>
        </div>

        {gpsStatus && (
          <p style={{ fontSize: '0.82rem', color: '#0d9488', fontWeight: 600, marginBottom: 10 }}>
            {gpsStatus}
          </p>
        )}

        <div ref={mapContainerRef} className="map-box" />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            marginTop: 12,
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
          }}
        >
          <span>🟡 {isHi ? 'खतरा (असत्यापित)' : 'Hazard (Unverified)'}</span>
          <span>🔴 {isHi ? 'मदद चाहिए' : 'Help Needed'}</span>
          <span>🟢 {isHi ? 'मदद उपलब्ध' : 'Help Offered'}</span>
        </div>
      </section>

      {/* Right: Community Response Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <button
          type="button"
          className="big-btn primary"
          onClick={() => setShowForm((prev) => !prev)}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            {reportType === 'offer_help' ? <HandHeart size={20} /> : <PlusCircle size={20} />}
            {isHi ? 'समस्या रिपोर्ट करें या मदद साझा करें' : 'Report Issue / Request or Offer Help'}
          </span>
        </button>

        {showForm && (
          <form className="card" onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
            <div className="section-title" style={{ marginBottom: 0 }}>
              {isHi ? 'सामुदायिक प्रतिक्रिया चुनें' : 'Community Response Pin'}
            </div>

            <div className="tab-row">
              {REPORT_TYPES.map((rt) => (
                <button
                  key={rt.id}
                  type="button"
                  className={`tab-btn ${reportType === rt.id ? 'active' : ''}`}
                  onClick={() => handleReportTypeChange(rt.id)}
                >
                  {isHi ? rt.hi : rt.en}
                </button>
              ))}
            </div>

            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {isHi
                ? 'सभी सामुदायिक पिन तब तक "असत्यापित" दिखेंगे जब तक उनकी पुष्टि न हो।'
                : 'All community pins stay tagged UNVERIFIED until checked—never treated as official disaster confirmation.'}
            </p>

            <select
              className="select-pill"
              style={{ borderRadius: 10, width: '100%' }}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {(CATEGORIES_BY_TYPE[reportType] || []).map((item) => (
                <option key={item.id} value={item.id}>
                  {isHi ? item.hi : item.en}
                </option>
              ))}
            </select>

            <input
              className="input-field"
              type="text"
              maxLength={220}
              required
              placeholder={
                reportType === 'offer_help'
                  ? isHi
                    ? 'उदा. मेट्रो गेट 1 के पास ठंडा पानी और छाया उपलब्ध...'
                    : 'e.g. Cold drinking water & shade available outside Gate 1...'
                  : isHi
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

        <section className="card">
          <h2 className="section-title">
            {isHi
              ? `स्थानीय सामुदायिक पिन (${localReports.length})`
              : `Community Pins in Area (${localReports.length})`}
          </h2>
          <div className="action-list">
            {localReports.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {isHi
                  ? 'इस क्षेत्र में अभी कोई पिन नहीं है।'
                  : 'No community pins posted in this neighbourhood yet.'}
              </div>
            ) : (
              localReports.map((rep) => {
                const rType = rep.report_type || 'incident';
                const typeBadge =
                  rType === 'offer_help'
                    ? isHi
                      ? 'मदद उपलब्ध'
                      : 'Offering Help'
                    : rType === 'request_help'
                    ? isHi
                      ? 'मदद चाहिए'
                      : 'Help Needed'
                    : isHi
                    ? 'खतरा'
                    : 'Incident';

                return (
                  <div
                    key={rep.id}
                    className="action-card normal"
                    style={{ flexDirection: 'column', gap: 10 }}
                  >
                    <div className="badge-row" style={{ width: '100%' }}>
                      <strong>{ALL_CATEGORY_LABELS[rep.category]?.[lang] || rep.category}</strong>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <span className="feed-badge">{typeBadge}</span>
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
                    </div>
                    <p style={{ fontSize: '0.9rem' }}>{rep.note}</p>
                    <div className="hero-meta" style={{ width: '100%' }}>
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
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
