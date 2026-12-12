import { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Check,
  ChevronRight,
  Copy,
  Droplets,
  Flame,
  MapPin,
  PhoneCall,
  Share2,
  Shield,
  Volume2,
  VolumeX,
  Waves,
  Wind,
} from 'lucide-react';
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

const RISK_LABELS = {
  low: { en: 'Low Risk', hi: 'कम जोखिम' },
  moderate: { en: 'Moderate Risk', hi: 'मध्यम जोखिम' },
  high: { en: 'High Risk', hi: 'उच्च जोखिम' },
  severe: { en: 'Severe Alert', hi: 'गंभीर चेतावनी' },
};

function ActionIcon({ icon }) {
  switch (icon) {
    case 'sun':
      return <Flame size={21} color="#D97706" />;
    case 'droplets':
      return <Droplets size={21} color="#0D9488" />;
    case 'shield':
      return <Shield size={21} color="#0284C7" />;
    case 'waves':
      return <Waves size={21} color="#DC2626" />;
    default:
      return <Bell size={21} color="#475569" />;
  }
}

export default function HomePage({ status, lang, onNavigate }) {
  const [selectedHazard, setSelectedHazard] = useState('aqi');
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
      // ignore clipboard restrictions
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `संबल (Sambal) Alert\n${summary}\n\n${shareMessage}`
  )}`;

  const completenessText = {
    live: isHi ? 'लाइव ओपन डेटा' : 'Live Open Feeds',
    partial: isHi ? 'आंशिक लाइव डेटा' : 'Partial Feeds (Check Local Alerts)',
    fallback: isHi ? 'ऑफ़लाइन / अनुमानित बेसलाइन' : 'Baseline Estimate (Feeds Offline)',
    simulated: isHi ? 'डेमो परिदृश्य मोड' : 'Demo Scenario Mode',
  }[status.data_completeness];

  const hazardCards = [
    {
      key: 'heat',
      label: isHi ? 'गर्मी व यूवी' : 'Heat & UV',
      shortVal: `${status.hazards.heat.value}°C`,
      icon: <Flame size={18} color="#D97706" />,
      data: status.hazards.heat,
    },
    {
      key: 'aqi',
      label: isHi ? 'वायु (US AQI)' : 'Air (US AQI)',
      shortVal: `${status.hazards.aqi.value}`,
      icon: <Wind size={18} color="#0284C7" />,
      data: status.hazards.aqi,
    },
    {
      key: 'flood',
      label: isHi ? 'बारिश व बाढ़' : 'Rain & Flood',
      shortVal: `${status.hazards.flood.value} mm`,
      icon: <Waves size={18} color="#0D9488" />,
      data: status.hazards.flood,
    },
  ];

  const activeHazardObj = hazardCards.find((h) => h.key === selectedHazard) || hazardCards[0];

  const chartData =
    activeHazardObj && status.trends
      ? {
          labels: status.trends.labels,
          datasets: [
            {
              label:
                activeHazardObj.key === 'heat'
                  ? 'Temp (°C)'
                  : activeHazardObj.key === 'aqi'
                  ? 'US AQI'
                  : 'Rain (mm)',
              data:
                activeHazardObj.key === 'heat'
                  ? status.trends.temperature_c
                  : activeHazardObj.key === 'aqi'
                  ? status.trends.us_aqi
                  : status.trends.precipitation_mm,
              borderColor:
                activeHazardObj.data.level === 'low'
                  ? '#0D9488'
                  : activeHazardObj.data.level === 'moderate'
                  ? '#D97706'
                  : '#DC2626',
              backgroundColor:
                activeHazardObj.data.level === 'low'
                  ? 'rgba(13, 148, 136, 0.12)'
                  : activeHazardObj.data.level === 'moderate'
                  ? 'rgba(217, 119, 6, 0.12)'
                  : 'rgba(220, 38, 38, 0.12)',
              tension: 0.35,
              fill: true,
              pointRadius: 3,
            },
          ],
        }
      : null;

  return (
    <>
      {/* Full-Width Symmetrical Hero Banner */}
      <section className={`risk-banner risk-${risk}`}>
        <div className="badge-row">
          <span className={`risk-badge badge-${risk}`}>
            <AlertTriangle size={15} />
            {riskLabel}
          </span>
          <span
            className={`feed-badge ${status.data_completeness !== 'live' ? 'warning' : ''}`}
          >
            {completenessText}
          </span>
        </div>

        <div className="hero-grid">
          <div>
            <div className="hero-area-label">
              {nbName} · {status.neighbourhood.district}
            </div>
            <p className="hero-summary">{summary}</p>
          </div>

          <div className="hero-metrics-strip">
            {hazardCards.map((item) => (
              <div key={item.key} className="hero-stat-box">
                <div className="hero-stat-label">{item.label}</div>
                <div className="hero-stat-value">{item.shortVal}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-meta">
          <span>
            {isHi ? 'अपडेट:' : 'Updated:'} {status.updated_at?.slice(11, 16) || 'Now'} IST ·{' '}
            {isHi ? status.neighbourhood.local_notes_hi : status.neighbourhood.local_notes_en}
          </span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="speak-btn" onClick={handleSpeak}>
              {speaking ? <VolumeX size={15} /> : <Volume2 size={15} />}
              {speaking ? (isHi ? 'बंद करें' : 'Stop') : isHi ? 'सुनें' : 'Listen'}
            </button>
            <button type="button" className="speak-btn" onClick={handleCopyAlert}>
              {copied ? <Check size={15} color="#0D9488" /> : <Copy size={15} />}
              {copied ? (isHi ? 'कॉपी हुआ' : 'Copied!') : isHi ? 'कॉपी' : 'Copy'}
            </button>
            <a
              className="speak-btn"
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              style={{ borderColor: '#0d9488', color: '#0f766e', background: '#f0fdfa' }}
            >
              <Share2 size={15} />
              WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Equal-Height 2-Column Laptop Grid */}
      <div className="web-grid-2">
        <section className="card">
          <div className="card-header-row">
            <h2 className="section-title">
              {isHi ? 'अभी क्या करें (तुरंत कदम)' : 'What To Do Right Now'}
            </h2>
            <span className="feed-badge">{status.actions.length} {isHi ? 'कदम' : 'Steps'}</span>
          </div>

          <div className="action-list">
            {status.actions.map((act, idx) => (
              <div key={act.id} className={`action-card ${act.priority}`}>
                <div className="action-icon">
                  <ActionIcon icon={act.icon} />
                </div>
                <div style={{ flex: 1 }}>
                  <div className="badge-row" style={{ marginBottom: 4 }}>
                    <div className="action-title">
                      {idx + 1}. {isHi ? act.title_hi : act.title_en}
                    </div>
                  </div>
                  <div className="action-detail">{isHi ? act.detail_hi : act.detail_en}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-header-row">
            <h2 className="section-title">
              {isHi ? 'पर्यावरण संकेत व 12 घंटे का ट्रेंड' : 'Live Hazard Signals & 12h Trend'}
            </h2>
            <span className="feed-badge">{activeHazardObj.data.data_status}</span>
          </div>

          <div className="hazard-stack">
            {hazardCards.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`hazard-pill ${activeHazardObj.key === item.key ? 'active' : ''}`}
                onClick={() => setSelectedHazard(item.key)}
              >
                <div className="hazard-pill-left">
                  {item.icon}
                  <div>
                    <div className="hazard-pill-top">{item.label}</div>
                    <div className="hazard-pill-val">
                      {isHi ? item.data.headline_hi : item.data.headline_en}
                    </div>
                  </div>
                </div>
                <span className={`dot dot-${item.data.level}`} />
              </button>
            ))}
          </div>

          {activeHazardObj && chartData && (
            <div
              style={{
                marginTop: 14,
                padding: 16,
                borderRadius: 14,
                background: '#f8fafc',
                border: '1px solid var(--border-subtle)',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div className="badge-row" style={{ marginBottom: 4 }}>
                  <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                    {activeHazardObj.data.source}
                  </span>
                </div>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 10 }}>
                  {activeHazardObj.data.threshold_rule_en}
                </p>
              </div>
              <div style={{ height: 165 }}>
                <Line
                  data={chartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      x: { ticks: { color: '#475569', maxTicksLimit: 6 }, grid: { display: false } },
                      y: {
                        ticks: { color: '#475569' },
                        grid: { color: 'rgba(15, 23, 42, 0.08)' },
                      },
                    },
                  }}
                />
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Symmetrical 3-Column Feature Shortcut Strip */}
      <section className="web-grid-3">
        <button
          type="button"
          className="feature-card-btn primary"
          onClick={() => onNavigate('map')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <MapPin size={24} />
            <div>
              <div className="feature-card-title">
                {isHi ? 'पड़ोस मानचित्र व GPS' : '2D Risk Map & GPS'}
              </div>
              <div className="feature-card-sub">
                {isHi ? 'जलभराव व मदद पिन देखें या जोड़ें' : 'Report hazards or offer neighbourhood help'}
              </div>
            </div>
          </div>
          <ChevronRight size={20} />
        </button>

        <button type="button" className="feature-card-btn" onClick={() => onNavigate('alerts')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Bell size={24} color="#D97706" />
            <div>
              <div className="feature-card-title">
                {isHi ? 'सुरक्षा गाइड व सहायक' : 'Playbook & Grounded Helper'}
              </div>
              <div className="feature-card-sub">
                {isHi ? 'पहले / दौरान / बाद की जाँच सूची' : 'Before, during & after steps + quick Q&A'}
              </div>
            </div>
          </div>
          <ChevronRight size={20} />
        </button>

        <button
          type="button"
          className="feature-card-btn danger"
          onClick={() => onNavigate('resources')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <PhoneCall size={24} color="#DC2626" />
            <div>
              <div className="feature-card-title" style={{ color: '#991B1B' }}>
                {isHi ? 'आपातकालीन नंबर (1077 / 112)' : 'Verified Helplines (1077 / 112)'}
              </div>
              <div className="feature-card-sub" style={{ color: '#7F1D1D' }}>
                {isHi ? 'एक टैप कॉल और इमरजेंसी किट' : 'One-tap call, official portals & grab-bag'}
              </div>
            </div>
          </div>
          <ChevronRight size={20} color="#DC2626" />
        </button>
      </section>
    </>
  );
}
