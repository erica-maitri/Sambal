import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  GitBranch,
  MapPin,
  PhoneCall,
  Share2,
  Shield,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  RadialLinearScale,
  Tooltip,
} from 'chart.js';
import { Bar, Line, Radar } from 'react-chartjs-2';
import Climate3DVisual from '../components/Climate3DVisual';

ChartJS.register(
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  BarElement,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

export default function HomePage({
  status,
  neighbourhoods,
  neighbourhoodId,
  onSelectNeighbourhood,
  lang,
  onNavigate,
}) {
  const [chartMetric, setChartMetric] = useState('aqi');
  const [chartType, setChartType] = useState('bar');
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!status) return null;

  const isHi = lang === 'hi';
  const risk = status.overall_risk;
  const summary = isHi ? status.summary_hi : status.summary_en;
  const shareMessage = isHi ? status.sms_preview_hi : status.sms_preview_en;
  const nbName = isHi ? status.neighbourhood.name_hi : status.neighbourhood.name_en;

  const primaryHazard =
    status.hazards.aqi.level === 'high' || status.hazards.aqi.level === 'severe'
      ? 'aqi'
      : 'heat';

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const topAction = status.actions?.[0]
      ? isHi
        ? status.actions[0].title_hi
        : status.actions[0].title_en
      : '';
    const utterance = new SpeechSynthesisUtterance(`${summary} ${topAction}`);
    utterance.lang = isHi ? 'hi-IN' : 'en-IN';
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopyAlert = async () => {
    try {
      await navigator.clipboard.writeText(shareMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `संबल (Sambal) Alert\n${summary}\n\n${shareMessage}`
  )}`;

  const heatPct = Math.min(100, Math.max(8, Math.round((status.hazards.heat.value / 48) * 100)));
  const aqiPct = Math.min(100, Math.max(8, Math.round((status.hazards.aqi.value / 350) * 100)));
  const floodPct = Math.min(100, Math.max(6, Math.round((status.hazards.flood.value / 35) * 100)));

  const trendLabels = status.trends?.labels?.slice(0, 8) || [];
  const rawSeries =
    chartMetric === 'heat'
      ? status.trends?.temperature_c?.slice(0, 8) || []
      : chartMetric === 'aqi'
      ? status.trends?.us_aqi?.slice(0, 8) || []
      : status.trends?.precipitation_mm?.slice(0, 8) || [];

  const getMetricSeverity = (val) => {
    if (chartMetric === 'heat') {
      if (val >= 40) return { label: isHi ? 'उच्च' : 'High', color: '#EF4444' };
      if (val >= 34) return { label: isHi ? 'मध्यम' : 'Moderate', color: '#F59E0B' };
      return { label: isHi ? 'सामान्य' : 'Safe', color: '#10B981' };
    }
    if (chartMetric === 'aqi') {
      if (val >= 201) return { label: isHi ? 'अस्वास्थ्यकर' : 'High', color: '#EF4444' };
      if (val >= 101) return { label: isHi ? 'मध्यम' : 'Moderate', color: '#F59E0B' };
      return { label: isHi ? 'साफ' : 'Low', color: '#10B981' };
    }
    if (val >= 12) return { label: isHi ? 'तेज़ बारिश' : 'Heavy', color: '#EF4444' };
    if (val >= 2.5) return { label: isHi ? 'मध्यम' : 'Moderate', color: '#F59E0B' };
    return { label: isHi ? 'कम' : 'Low', color: '#0D9488' };
  };

  const peakIdx = rawSeries.length
    ? rawSeries.reduce((best, v, i, arr) => (v > arr[best] ? i : best), 0)
    : 0;
  const activeIdx = selectedIdx !== null && selectedIdx < rawSeries.length ? selectedIdx : peakIdx;
  const activeVal = rawSeries[activeIdx];
  const activeSev = activeVal !== undefined ? getMetricSeverity(activeVal) : null;

  const drainageScore =
    status.neighbourhood.drainage_sensitivity === 'high'
      ? 78
      : status.neighbourhood.drainage_sensitivity === 'medium'
      ? 50
      : 25;

  const radarData = {
    labels: isHi
      ? ['गर्मी', 'वायु AQI', 'बारिश/बाढ़', 'जल निकासी', 'सक्रिय कदम']
      : ['Heat', 'Air AQI', 'Rain/Flood', 'Drainage', 'Readiness'],
    datasets: [
      {
        label: nbName,
        data: [heatPct, aqiPct, floodPct, drainageScore, Math.min(100, status.actions.length * 25)],
        backgroundColor: 'rgba(16, 185, 129, 0.22)',
        borderColor: '#059669',
        pointBackgroundColor: '#059669',
        borderWidth: 2,
      },
    ],
  };

  const chartData = rawSeries.length
    ? {
        labels: trendLabels,
        datasets: [
          {
            label:
              chartMetric === 'heat'
                ? 'Temp (°C)'
                : chartMetric === 'aqi'
                ? 'US AQI'
                : 'Rain (mm)',
            data: rawSeries,
            backgroundColor:
              chartType === 'bar'
                ? rawSeries.map((v) => getMetricSeverity(v).color)
                : 'rgba(37, 99, 235, 0.16)',
            borderColor:
              chartType === 'bar'
                ? rawSeries.map((_, i) => (i === activeIdx ? '#2563EB' : 'transparent'))
                : '#2563EB',
            borderWidth: chartType === 'bar' ? 2.5 : 2,
            pointBackgroundColor: rawSeries.map((v) => getMetricSeverity(v).color),
            pointRadius: rawSeries.map((_, i) => (i === activeIdx ? 6 : 4)),
            pointHoverRadius: 7,
            tension: 0.35,
            fill: chartType === 'line',
            borderRadius: 7,
            barThickness: 20,
          },
        ],
      }
    : null;

  const topActionTitle = status.actions?.[0]
    ? isHi
      ? status.actions[0].title_hi
      : status.actions[0].title_en
    : '';

  return (
    <>
      {/* Sky-Blue Hero Welcome Banner with Mascot Avatar (Lingora Style) */}
      <section className="mascot-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span className={`risk-badge badge-${risk}`}>{risk}</span>
            <span className="feed-badge" style={{ background: 'rgba(255,255,255,0.75)' }}>
              {nbName}
            </span>
          </div>

          <h1 className="mascot-hero-heading">
            {isHi ? 'नमस्ते, दिल्ली नागरिक! 👋' : 'Namaste, Citizen! 👋'}
          </h1>
          <p className="mascot-hero-text">{summary}</p>

          <div className="hero-cta-row">
            <button
              type="button"
              className="hero-primary-btn"
              onClick={() => onNavigate('alerts')}
            >
              <span>{isHi ? 'सुरक्षा गाइड खोलें' : 'Open Action Plan'}</span>
              <ArrowRight size={15} />
            </button>
            <button type="button" className="hero-secondary-btn" onClick={handleSpeak}>
              {speaking ? <VolumeX size={14} /> : <Volume2 size={14} color="#2563EB" />}
              {speaking ? (isHi ? 'बंद' : 'Stop') : isHi ? 'सुनें' : 'Listen'}
            </button>
            <button type="button" className="hero-secondary-btn" onClick={handleCopyAlert}>
              {copied ? <Check size={14} color="#10B981" /> : <Copy size={14} />}
              {copied ? (isHi ? 'कॉपी' : 'Copied') : isHi ? 'कॉपी' : 'Copy'}
            </button>
            <a className="hero-secondary-btn" href={whatsappUrl} target="_blank" rel="noreferrer">
              <Share2 size={14} color="#0D9488" />
              WhatsApp
            </a>
          </div>
        </div>

        <Climate3DVisual status={status} lang={lang} />
      </section>

      {/* Priority Action Strip ("Continue Learning" Card Style) */}
      <section className="card" style={{ padding: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 220 }}>
            <img
              src="/images/community-aid.jpg"
              alt="Priority action"
              style={{ width: 64, height: 64, borderRadius: 14, objectFit: 'cover' }}
            />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--royal-blue)' }}>
                {isHi ? 'अभी का सबसे जरूरी कदम' : 'TOP PRIORITY ACTION RIGHT NOW'}
              </div>
              <div style={{ fontWeight: 800, fontSize: '1.02rem', marginBottom: 6 }}>
                {topActionTitle}
              </div>
              <div className="gauge-track" style={{ maxWidth: 280 }}>
                <div
                  className="gauge-fill"
                  style={{ width: `${Math.max(heatPct, aqiPct)}%`, background: '#2563EB' }}
                />
              </div>
            </div>
          </div>

          <button type="button" className="hero-primary-btn" onClick={() => onNavigate('map')}>
            <MapPin size={15} />
            {isHi ? 'मैप देखें' : 'Check Map'}
          </button>
        </div>
      </section>

      {/* 4 Colorful Quick-Feature Tiles ("Build Your Skills" Style) */}
      <section>
        <div className="card-head" style={{ marginBottom: 10 }}>
          <div className="card-title">{isHi ? 'त्वरित सुविधाएँ' : 'Explore Safety Tools'}</div>
        </div>
        <div className="feature-4-grid">
          <button type="button" className="skill-tile skill-purple" onClick={() => onNavigate('map')}>
            <div className="skill-icon-box" style={{ background: '#7C3AED' }}>
              <MapPin size={19} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                {isHi ? 'लाइव मैप' : 'Risk Map'}
              </div>
              <div style={{ fontSize: '0.74rem', color: '#5B21B6' }}>
                {isHi ? 'GPS व पिन' : 'GPS & Street View'}
              </div>
            </div>
          </button>

          <button type="button" className="skill-tile skill-coral" onClick={() => onNavigate('flow')}>
            <div className="skill-icon-box" style={{ background: '#E11D48' }}>
              <GitBranch size={19} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                {isHi ? 'सुरक्षा फ़्लो' : 'Data Flow'}
              </div>
              <div style={{ fontSize: '0.74rem', color: '#9F1239' }}>
                {isHi ? 'सरल निर्णय गाइड' : 'Step Safety Guide'}
              </div>
            </div>
          </button>

          <button
            type="button"
            className="skill-tile skill-mint"
            onClick={() => onNavigate('alerts')}
          >
            <div className="skill-icon-box" style={{ background: '#059669' }}>
              <Shield size={19} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                {isHi ? 'सुरक्षा गाइड' : 'Playbook'}
              </div>
              <div style={{ fontSize: '0.74rem', color: '#065F46' }}>
                {isHi ? 'चेकलिस्ट व AI' : 'Checklist & Q&A'}
              </div>
            </div>
          </button>

          <button
            type="button"
            className="skill-tile skill-amber"
            onClick={() => onNavigate('resources')}
          >
            <div className="skill-icon-box" style={{ background: '#D97706' }}>
              <PhoneCall size={19} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                {isHi ? 'हेल्पलाइन' : 'Helplines'}
              </div>
              <div style={{ fontSize: '0.74rem', color: '#92400E' }}>
                1077 · 112 · Kit
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Hazard Bars + 8h Bar Graph */}
      <div className="web-grid-2">
        <section className="card">
          <div className="card-head">
            <div className="card-title">{isHi ? 'जोखिम स्तर बार' : 'Hazard Load Bars'}</div>
            <span className="feed-badge">{status.data_completeness}</span>
          </div>
          <div className="gauge-list">
            <div className="gauge-item">
              <div className="gauge-top">
                <span>{isHi ? 'गर्मी स्तर' : 'Heat Intensity'}</span>
                <span>{status.hazards.heat.value}°C / 45°C</span>
              </div>
              <div className="gauge-track">
                <div className="gauge-fill" style={{ width: `${heatPct}%`, background: '#F59E0B' }} />
              </div>
            </div>
            <div className="gauge-item">
              <div className="gauge-top">
                <span>{isHi ? 'वायु प्रदूषण' : 'Air Quality (US AQI)'}</span>
                <span>{status.hazards.aqi.value} / 300</span>
              </div>
              <div className="gauge-track">
                <div className="gauge-fill" style={{ width: `${aqiPct}%`, background: '#2563EB' }} />
              </div>
            </div>
            <div className="gauge-item">
              <div className="gauge-top">
                <span>{isHi ? 'बाढ़ व बारिश' : 'Flood / Rain Load'}</span>
                <span>{status.hazards.flood.value} mm / 30 mm</span>
              </div>
              <div className="gauge-track">
                <div className="gauge-fill" style={{ width: `${floodPct}%`, background: '#0D9488' }} />
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div className="card-title">
              {chartType === 'radar'
                ? isHi
                  ? '360° बहु-खतरा रडार ग्राफ़'
                  : '360° Multi-Hazard Radar'
                : isHi
                ? '8 घंटे का इंटरैक्टिव ग्राफ़'
                : 'Interactive 8h Trend'}
            </div>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {chartType !== 'radar' &&
                [
                  { id: 'heat', label: 'Heat' },
                  { id: 'aqi', label: 'AQI' },
                  { id: 'flood', label: 'Rain' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className="quick-chip"
                    style={
                      chartMetric === m.id
                        ? { background: '#0F2147', color: '#FFFFFF', borderColor: '#0F2147' }
                        : {}
                    }
                    onClick={() => {
                      setChartMetric(m.id);
                      setSelectedIdx(null);
                    }}
                  >
                    {m.label}
                  </button>
                ))}
              {[
                { id: 'bar', label: 'Bar' },
                { id: 'line', label: 'Area' },
                { id: 'radar', label: 'Radar' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="quick-chip"
                  style={
                    chartType === t.id
                      ? { background: '#EFF6FF', color: '#2563EB', borderColor: '#2563EB' }
                      : {}
                  }
                  onClick={() => setChartType(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {chartData && (
            <div style={{ height: 165 }}>
              {chartType === 'bar' ? (
                <Bar
                  data={chartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    animation: { duration: 400 },
                    onClick: (_, elements) => {
                      if (elements.length > 0) setSelectedIdx(elements[0].index);
                    },
                    plugins: {
                      legend: { display: false },
                      tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                          afterLabel: (ctx) => `Status: ${getMetricSeverity(ctx.parsed.y).label}`,
                        },
                      },
                    },
                    scales: {
                      x: { ticks: { color: '#64748B' }, grid: { display: false } },
                      y: { ticks: { color: '#64748B' }, grid: { color: '#E2E8F0' } },
                    },
                  }}
                />
              ) : chartType === 'line' ? (
                <Line
                  data={chartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    animation: { duration: 400 },
                    onClick: (_, elements) => {
                      if (elements.length > 0) setSelectedIdx(elements[0].index);
                    },
                    plugins: {
                      legend: { display: false },
                      tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                          afterLabel: (ctx) => `Status: ${getMetricSeverity(ctx.parsed.y).label}`,
                        },
                      },
                    },
                    scales: {
                      x: { ticks: { color: '#64748B' }, grid: { display: false } },
                      y: { ticks: { color: '#64748B' }, grid: { color: '#E2E8F0' } },
                    },
                  }}
                />
              ) : (
                <Radar
                  data={radarData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      r: {
                        min: 0,
                        max: 100,
                        ticks: { display: false },
                        pointLabels: { color: '#334155', font: { size: 11, weight: '700' } },
                      },
                    },
                  }}
                />
              )}
            </div>
          )}

          {chartType === 'radar' ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                padding: '8px 12px',
                borderRadius: 12,
                background: '#ECFDF5',
                fontSize: '0.78rem',
              }}
            >
              <span>
                <strong>{isHi ? 'बहु-खतरा संतुलन:' : '360° Area Footprint:'}</strong>{' '}
                {isHi ? 'गर्मी, AQI, बाढ़ व जल निकासी तुलना' : 'Compares Heat, AQI, Rain & Drainage together'}
              </span>
              <span className="feed-badge" style={{ background: '#059669', color: '#FFFFFF' }}>
                {risk.toUpperCase()}
              </span>
            </div>
          ) : (
            activeSev && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '8px 12px',
                  borderRadius: 12,
                  background: 'var(--bg-subtle)',
                  fontSize: '0.78rem',
                }}
              >
                <span>
                  <strong>
                    {selectedIdx !== null
                      ? isHi
                        ? 'चयनित समय:'
                        : 'Selected:'
                      : isHi
                      ? 'आज का चरम:'
                      : 'Peak Hour:'}{' '}
                    {trendLabels[activeIdx]}
                  </strong>{' '}
                  · {activeVal}
                  {chartMetric === 'heat' ? '°C' : chartMetric === 'flood' ? ' mm' : ' AQI'}
                </span>
                <span
                  className="feed-badge"
                  style={{ background: activeSev.color, color: '#FFFFFF' }}
                >
                  {activeSev.label}
                </span>
              </div>
            )
          )}
        </section>
      </div>

      {/* Delhi Pilot Neighbourhoods Quick Strip ("Popular Languages" Style) */}
      <section>
        <div className="card-head" style={{ marginBottom: 10 }}>
          <div className="card-title">
            {isHi ? 'सक्रिय दिल्ली क्षेत्र' : 'Delhi Pilot Neighbourhoods'}
          </div>
        </div>
        <div className="zone-strip">
          {neighbourhoods.map((nb) => (
            <button
              key={nb.id}
              type="button"
              className={`zone-chip-card ${nb.id === neighbourhoodId ? 'active' : ''}`}
              onClick={() => onSelectNeighbourhood(nb.id)}
            >
              <strong style={{ fontSize: '0.82rem' }}>
                {(isHi ? nb.name_hi : nb.name_en).split('(')[0].trim()}
              </strong>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {nb.district}
              </span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
