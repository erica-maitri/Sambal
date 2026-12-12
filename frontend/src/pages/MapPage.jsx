import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  CheckCircle2,
  Clock,
  Crosshair,
  Map as MapIcon,
  MapPin,
  PlusCircle,
  ShieldAlert,
} from 'lucide-react';
import { fetchNearestNeighbourhood, submitReport, toggleVerifyReport } from '../api';

const RISK_HEX = {
  low: '#10B981',
  moderate: '#F59E0B',
  high: '#EF4444',
  severe: '#EF4444',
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
  initialSubTab = 'map',
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);
  const tileLayerRef = useRef(null);

  const [subTab, setSubTab] = useState(initialSubTab);

  useEffect(() => {
    if (initialSubTab) setSubTab(initialSubTab);
  }, [initialSubTab]);
  const [tileMode, setTileMode] = useState('street');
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
    if (subTab !== 'map') {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      return;
    }

    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      zoomControl: true,
      attributionControl: false,
      minZoom: 10,
      maxZoom: 17,
    }).setView([nb?.lat || 28.6353, nb?.lon || 77.225], 13);

    tileLayerRef.current = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      { maxNativeZoom: 16, maxZoom: 17 }
    ).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    const ro = new ResizeObserver(() => {
      map.invalidateSize();
    });
    ro.observe(mapContainerRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
    };
  }, [subTab, nb?.lat, nb?.lon]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || subTab !== 'map') return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const url =
      tileMode === 'satellite'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';
    const nativeMax = tileMode === 'satellite' ? 17 : 16;
    tileLayerRef.current = L.tileLayer(url, {
      maxNativeZoom: nativeMax,
      maxZoom: 17,
    }).addTo(map);
    tileLayerRef.current.bringToBack();
  }, [tileMode, subTab]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (subTab !== 'map' || !map || !group || !nb) return;

    group.clearLayers();
    map.setView([nb.lat, nb.lon], 13, { animate: true });

    const zoneColor = RISK_HEX[status.overall_risk] || '#10B981';

    L.circle([nb.lat, nb.lon], {
      radius: nb.radius_m || 1600,
      color: zoneColor,
      weight: 2,
      fillColor: zoneColor,
      fillOpacity: 0.2,
    })
      .bindPopup(
        `<strong>${isHi ? nb.name_hi : nb.name_en}</strong><br/>Risk: ${status.overall_risk.toUpperCase()}`
      )
      .addTo(group);

    L.circleMarker([nb.lat, nb.lon], {
      radius: 8,
      color: '#FFFFFF',
      weight: 2,
      fillColor: zoneColor,
      fillOpacity: 1,
    }).addTo(group);

    if (userCoords) {
      L.circleMarker([userCoords.lat, userCoords.lon], {
        radius: 8,
        color: '#FFFFFF',
        weight: 2,
        fillColor: '#2563EB',
        fillOpacity: 1,
      })
        .bindPopup(isHi ? 'आपका वर्तमान GPS स्थान' : 'Your current GPS location')
        .addTo(group);
    }

    reports.forEach((rep) => {
      const rType = rep.report_type || 'incident';
      const pinColor =
        rType === 'offer_help'
          ? '#10B981'
          : rType === 'request_help'
          ? '#EF4444'
          : rep.verified
          ? '#10B981'
          : '#F59E0B';
      const catLabel = ALL_CATEGORY_LABELS[rep.category]?.[lang] || rep.category;
      const badgeText = rep.verified ? 'VERIFIED' : 'UNVERIFIED COMMUNITY REPORT';

      L.circleMarker([rep.lat, rep.lon], {
        radius: 9,
        color: '#FFFFFF',
        weight: 2,
        fillColor: pinColor,
        fillOpacity: 0.95,
      })
        .bindPopup(
          `<strong>${catLabel}</strong><br/>${rep.note}<br/><em>${badgeText} · ${rep.created_at}</em>`
        )
        .addTo(group);
    });
  }, [subTab, nb, status, reports, lang, isHi, userCoords]);

  const handleReportTypeChange = (nextType) => {
    setReportType(nextType);
    const firstCat = CATEGORIES_BY_TYPE[nextType]?.[0]?.id || 'waterlogging';
    setCategory(firstCat);
  };

  const handleUseGps = () => {
    if (!('geolocation' in navigator)) {
      setGpsStatus(isHi ? 'GPS उपलब्ध नहीं है।' : 'GPS is not supported in this browser.');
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
              ? `${isHi ? 'निकटतम क्षेत्र:' : 'Matched:'} ${isHi ? match.name_hi : match.name_en} (${match.distance_km} km)`
              : `${isHi ? 'दिल्ली से दूरी:' : 'Distance:'} ${match.distance_km} km — showing nearest zone`
          );
        } catch {
          setGpsStatus(isHi ? 'GPS मिलान विफल।' : 'Could not match GPS location.');
        } finally {
          setGpsLoading(false);
        }
      },
      () => {
        setGpsLoading(false);
        setGpsStatus(
          isHi ? 'GPS अनुमति नहीं मिली।' : 'Location denied. Choose neighbourhood from top bar.'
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
      setSubTab('timeline');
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
      {/* Focused Sub-Page Pills (Image 1 Style) */}
      <div className="subpage-bar">
        <div className="subpage-pills">
          <button
            type="button"
            className={`subpage-pill ${subTab === 'map' ? 'active' : ''}`}
            onClick={() => setSubTab('map')}
          >
            <MapIcon size={15} />
            {isHi ? '2D जोखिम मैप' : '2D Risk Map'}
          </button>
          <button
            type="button"
            className={`subpage-pill ${subTab === 'post' ? 'active' : ''}`}
            onClick={() => setSubTab('post')}
          >
            <PlusCircle size={15} />
            {isHi ? 'पिन जोड़ें' : 'Post Pin / Help'}
          </button>
          <button
            type="button"
            className={`subpage-pill ${subTab === 'timeline' ? 'active' : ''}`}
            onClick={() => setSubTab('timeline')}
          >
            <Clock size={15} />
            {isHi ? `गतिविधि (${localReports.length})` : `Timeline (${localReports.length})`}
          </button>
        </div>

        <button
          type="button"
          className="quick-chip"
          onClick={handleUseGps}
          disabled={gpsLoading}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <Crosshair size={14} color="#2563EB" />
          {gpsLoading ? '...' : isHi ? 'मेरा GPS चुनें' : 'Use My GPS'}
        </button>
      </div>

      {gpsStatus && (
        <div className="card" style={{ padding: '12px 18px', background: '#EFF6FF' }}>
          <strong style={{ color: '#1E40AF', fontSize: '0.88rem' }}>{gpsStatus}</strong>
        </div>
      )}

      {/* Sub-Page 1: Clean Uncluttered 2D Map */}
      {subTab === 'map' && (
        <section className="card">
          <div className="card-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={18} color="#2563EB" />
              <span className="card-title">{isHi ? nb.name_hi : nb.name_en}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className="quick-chip"
                onClick={() => setTileMode((m) => (m === 'street' ? 'satellite' : 'street'))}
              >
                {tileMode === 'street'
                  ? isHi
                    ? 'सैटेलाइट'
                    : 'Satellite'
                  : isHi
                  ? 'सड़क मैप'
                  : 'Street'}
              </button>
              <span className={`risk-badge badge-${status.overall_risk}`}>{status.overall_risk}</span>
            </div>
          </div>

          <div ref={mapContainerRef} className="map-box" />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
            }}
          >
            <span>🟡 {isHi ? 'खतरा पिन (असत्यापित)' : 'Hazard Pin (Unverified)'}</span>
            <span>🔴 {isHi ? 'मदद चाहिए' : 'Help Needed'}</span>
            <span>🟢 {isHi ? 'मदद उपलब्ध' : 'Help Offered'}</span>
          </div>
        </section>
      )}

      {/* Sub-Page 2: Dedicated Post Pin / Offer Help Page */}
      {subTab === 'post' && (
        <div className="web-grid-2">
          <section className="card" style={{ alignItems: 'center', justifyContent: 'center', background: '#EFF6FF' }}>
            <img
              src="/images/community-aid.jpg"
              alt="Community help illustration"
              style={{ width: '100%', maxWidth: 280, borderRadius: 20 }}
            />
            <div style={{ textAlign: 'center', maxWidth: 340 }}>
              <div className="card-title">
                {isHi ? 'समुदाय के साथ तुरंत जानकारी साझा करें' : 'Crowd-Sourced Ground Intelligence'}
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 6 }}>
                {isHi
                  ? 'सभी पिन तब तक "असत्यापित" दिखेंगे जब तक जांच न हो।'
                  : 'Every pin appears marked UNVERIFIED until checked—helping neighbours safely.'}
              </p>
            </div>
          </section>

          <form className="card" onSubmit={handleSubmit}>
            <div className="card-title">
              {isHi ? 'नया सामुदायिक पिन' : 'Post Hazard or Help Offer'}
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

            <select
              className="input-field"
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
                    ? 'उदा. गेट 1 के पास ठंडा पानी उपलब्ध...'
                    : 'e.g. Drinking water & shade available outside Gate 1...'
                  : isHi
                  ? 'उदा. अंडरपास के पास जलभराव...'
                  : 'e.g. Knee-deep water near metro gate 2...'
              }
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />

            <button type="submit" className="big-btn" disabled={submitting}>
              {submitting ? '...' : isHi ? 'पिन सबमिट करें' : 'Post Unverified Pin'}
            </button>
          </form>
        </div>
      )}

      {/* Sub-Page 3: Image-2 Inspired Vertical Activity Timeline */}
      {subTab === 'timeline' && (
        <section className="card">
          <div className="card-head">
            <div className="card-title">
              {isHi ? 'सामुदायिक गतिविधि टाइमलाइन' : 'Neighbourhood Activity Timeline'}
            </div>
            <span className="feed-badge">{localReports.length} {isHi ? 'पिन' : 'Events'}</span>
          </div>

          {localReports.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>
              {isHi ? 'अभी कोई पिन नहीं है।' : 'No community events posted in this area yet.'}
            </p>
          ) : (
            <div className="timeline-list">
              {localReports.map((rep) => {
                const rType = rep.report_type || 'incident';
                const dotColor =
                  rType === 'offer_help'
                    ? '#10B981'
                    : rType === 'request_help'
                    ? '#EF4444'
                    : '#F59E0B';
                return (
                  <div key={rep.id} className="timeline-item">
                    <span className="timeline-dot" style={{ background: dotColor }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                      <strong>{ALL_CATEGORY_LABELS[rep.category]?.[lang] || rep.category}</strong>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <span className="feed-badge">{rep.created_at}</span>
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
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{rep.note}</p>
                    <div>
                      <button
                        type="button"
                        className="quick-chip"
                        onClick={() => handleToggleVerify(rep.id)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                      >
                        {rep.verified ? <ShieldAlert size={13} /> : <CheckCircle2 size={13} />}
                        {rep.verified
                          ? isHi
                            ? 'असत्यापित करें'
                            : 'Mark Unverified'
                          : isHi
                          ? 'सत्यापित करें (डेमो)'
                          : 'Verify (Demo)'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </>
  );
}
