import { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Check,
  Copy,
  Droplets,
  Flame,
  GitBranch,
  MapPin,
  Share2,
  Shield,
  Volume2,
  VolumeX,
  Waves,
  Wind,
} from 'lucide-react';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import DecisionFlowchart from '../components/DecisionFlowchart';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const RISK_LABELS = {
  low: { en: 'Low Risk', hi: 'कम जोखिम' },
  moderate: { en: 'Moderate Risk', hi: 'मध्यम जोखिम' },
  high: { en: 'High Risk', hi: 'उच्च जोखिम' },
  severe: { en: 'Severe Alert', hi: 'गंभीर चेतावनी' },
};

const BENTO_CLASSES = ['bento-mint', 'bento-amber', 'bento-coral', 'bento-sky'];

function ActionIcon({ icon }) {
  switch (icon) {
    case 'sun':
      return <Flame size={22} color="#FFFFFF" />;
    case 'droplets':
      return <Droplets size={22} color="#FFFFFF" />;
    case 'shield':
      return <Shield size={22} color="#FFFFFF" />;
    case 'waves':
      return <Waves size={22} color="#FFFFFF" />;
    default:
      return <Bell size={22} color="#FFFFFF" />;
  }
}

export default function HomePage({ status, lang, onNavigate }) {
  const [subTab, setSubTab] = useState('dashboard');
  const [chartMetric, setChartMetric] = useState('aqi');
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!status) return null;

  const isHi = lang === 'hi';
  const risk = status.overall_risk;
  const riskLabel = RISK_LABELS[risk]?.[lang] || risk.toUpperCase();
  const summary = isHi ? status.summary_hi : status.summary_en;
  const shareMessage = isHi ? status.sms_preview_hi : status.sms_preview_en;
  const nbName = isHi ? status.neighbourhood.name_hi : status.neighbourhood.name_en;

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
    const utterance = new SpeechSynthesisUtterance(`${riskLabel}. ${summary} ${topAction}`);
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

  const barData = status.trends
    ? {
        labels: status.trends.labels.slice(0, 8),
        datasets: [
          {
            label:
              chartMetric === 'heat'
                ? 'Temp (°C)'
                : chartMetric === 'aqi'
                ? 'US AQI'
                : 'Rain (mm)',
            data:
              chartMetric === 'heat'
                ? status.trends.temperature_c.slice(0, 8)
                : chartMetric === 'aqi'
                ? status.trends.us_aqi.slice(0, 8)
                : status.trends.precipitation_mm.slice(0, 8),
            backgroundColor:
              chartMetric === 'heat' ? '#F59E0B' : chartMetric === 'aqi' ? '#2563EB' : '#0D9488',
            borderRadius: 8,
            barThickness: 22,
          },
        ],
      }
    : null;

  return (
    <>
      {/* Image-2 Inspired Deep Navy Header Hero + 4 Floating White KPI Tiles */}
      <section className="navy-hero">
        <div className="navy-hero-top">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span className={`risk-badge badge-${risk}`}>
                <AlertTriangle size={14} />
                {riskLabel}
              </span>
              <span className="feed-badge light">
                {nbName} · {status.data_completeness.toUpperCase()}
              </span>
            </div>
            <h1 className="navy-hero-title">{summary}</h1>
            <p className="navy-hero-sub">
              {isHi ? status.neighbourhood.local_notes_hi : status.neighbourhood.local_notes_en}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="speak-btn" onClick={handleSpeak}>
              {speaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
              {speaking ? (isHi ? 'बंद' : 'Stop') : isHi ? 'सुनें' : 'Listen'}
            </button>
            <button type="button" className="speak-btn" onClick={handleCopyAlert}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? (isHi ? 'कॉपी' : 'Copied') : isHi ? 'कॉपी' : 'Copy'}
            </button>
            <a className="speak-btn" href={whatsappUrl} target="_blank" rel="noreferrer">
              <Share2 size={14} />
              WhatsApp
            </a>
          </div>
        </div>

        <div className="kpi-4-grid">
          <div className="kpi-tile">
            <div className="kpi-label">
              <span>{isHi ? 'तापमान' : 'Feels Like'}</span>
              <Flame size={16} color="#F59E0B" />
            </div>
            <div className="kpi-val">{status.hazards.heat.value}°C</div>
          </div>

          <div className="kpi-tile">
            <div className="kpi-label">
              <span>{isHi ? 'वायु (AQI)' : 'Air (US AQI)'}</span>
              <Wind size={16} color="#2563EB" />
            </div>
            <div className="kpi-val">{status.hazards.aqi.value}</div>
          </div>

          <div className="kpi-tile">
            <div className="kpi-label">
              <span>{isHi ? 'बारिश' : 'Rainfall'}</span>
              <Waves size={16} color="#0D9488" />
            </div>
            <div className="kpi-val">{status.hazards.flood.value} mm</div>
          </div>

          <div className="kpi-tile">
            <div className="kpi-label">
              <span>{isHi ? 'कदम तैयार' : 'Action Plan'}</span>
              <Shield size={16} color="#10B981" />
            </div>
            <div className="kpi-val">{status.actions.length} {isHi ? 'कदम' : 'Steps'}</div>
          </div>
        </div>
      </section>

      {/* Clean Sub-Page Switcher */}
      <div className="subpage-bar">
        <div className="subpage-pills">
          <button
            type="button"
            className={`subpage-pill ${subTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setSubTab('dashboard')}
          >
            <BarChart3 size={15} />
            {isHi ? 'एक्शन कार्ड व ग्राफ़' : 'Action Cards & Bars'}
          </button>
          <button
            type="button"
            className={`subpage-pill ${subTab === 'flow' ? 'active' : ''}`}
            onClick={() => setSubTab('flow')}
          >
            <GitBranch size={15} />
            {isHi ? 'निर्णय फ़्लोचार्ट' : 'Decision Flowchart'}
          </button>
        </div>

        <button
          type="button"
          className="quick-chip"
          onClick={() => onNavigate('map')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <MapPin size={14} color="#2563EB" />
          {isHi ? 'लाइव मैप खोलें →' : 'Open Live Map →'}
        </button>
      </div>

      {/* Sub-Page 1: Visual 4-Tile Bento + Gauge Bars & Bar Chart */}
      {subTab === 'dashboard' && (
        <div className="web-grid-2">
          {/* Left: Colorful 4-Tile Bento Actions (Image 3 style) */}
          <section className="card">
            <div className="card-head">
              <div className="card-title">
                {isHi ? 'अभी के मुख्य कदम' : 'Immediate Action Tiles'}
              </div>
              <span className="feed-badge">{isHi ? 'कम शब्दों में' : 'Quick Scan'}</span>
            </div>
            <div className="bento-4">
              {status.actions.slice(0, 4).map((act, i) => (
                <div key={act.id} className={`bento-tile ${BENTO_CLASSES[i % 4]}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <ActionIcon icon={act.icon} />
                    <span style={{ fontSize: '0.72rem', fontWeight: 800, opacity: 0.9 }}>
                      0{i + 1}
                    </span>
                  </div>
                  <div>
                    <div className="bento-title">{isHi ? act.title_hi : act.title_en}</div>
                    <div className="bento-sub">{isHi ? act.detail_hi : act.detail_en}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Right: Visual Threshold Gauge Bars + Chart.js Bar Chart (Image 2 style) */}
          <section className="card">
            <div className="card-head">
              <div className="card-title">
                {isHi ? 'जोखिम बार व 8 घंटे का ग्राफ़' : 'Hazard Bars & 8h Trend'}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {[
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
                    onClick={() => setChartMetric(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Visual Threshold Progress Bars */}
            <div className="gauge-list">
              <div className="gauge-item">
                <div className="gauge-top">
                  <span>{isHi ? 'गर्मी स्तर' : 'Heat Intensity'}</span>
                  <span>{status.hazards.heat.value}°C / 45°C</span>
                </div>
                <div className="gauge-track">
                  <div
                    className="gauge-fill"
                    style={{ width: `${heatPct}%`, background: '#F59E0B' }}
                  />
                </div>
              </div>

              <div className="gauge-item">
                <div className="gauge-top">
                  <span>{isHi ? 'वायु प्रदूषण' : 'Air Quality Load'}</span>
                  <span>AQI {status.hazards.aqi.value} / 300</span>
                </div>
                <div className="gauge-track">
                  <div
                    className="gauge-fill"
                    style={{ width: `${aqiPct}%`, background: '#2563EB' }}
                  />
                </div>
              </div>

              <div className="gauge-item">
                <div className="gauge-top">
                  <span>{isHi ? 'बाढ़ व बारिश' : 'Flood / Rain Load'}</span>
                  <span>{status.hazards.flood.value} mm / 30 mm</span>
                </div>
                <div className="gauge-track">
                  <div
                    className="gauge-fill"
                    style={{ width: `${floodPct}%`, background: '#0D9488' }}
                  />
                </div>
              </div>
            </div>

            {barData && (
              <div style={{ height: 170, marginTop: 6 }}>
                <Bar
                  data={barData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      x: { ticks: { color: '#64748B' }, grid: { display: false } },
                      y: { ticks: { color: '#64748B' }, grid: { color: '#E2E8F0' } },
                    },
                  }}
                />
              </div>
            )}
          </section>
        </div>
      )}

      {/* Sub-Page 2: Visual Decision Flowchart */}
      {subTab === 'flow' && <DecisionFlowchart status={status} lang={lang} />}
    </>
  );
}
