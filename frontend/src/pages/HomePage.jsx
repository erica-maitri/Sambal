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
      return <Flame size={22} color="#F4B942" />;
    case 'droplets':
      return <Droplets size={22} color="#12B8A6" />;
    case 'shield':
      return <Shield size={22} color="#38BDF8" />;
    case 'waves':
      return <Waves size={22} color="#E64B4B" />;
    default:
      return <Bell size={22} color="#98ABC4" />;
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
      icon: <Flame size={18} color="#F4B942" />,
      data: status.hazards.heat,
    },
    {
      key: 'aqi',
      label: isHi ? 'वायु गुणवत्ता (AQI)' : 'Air Quality (AQI)',
      icon: <Wind size={18} color="#38BDF8" />,
      data: status.hazards.aqi,
    },
    {
      key: 'flood',
      label: isHi ? 'बाढ़ व जलभराव' : 'Flood & Rain',
      icon: <Waves size={18} color="#12B8A6" />,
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
                  ? '#12B8A6'
                  : activeHazardObj.data.level === 'moderate'
                  ? '#F4B942'
                  : '#E64B4B',
              backgroundColor: 'rgba(18, 184, 166, 0.14)',
              tension: 0.35,
              fill: true,
              pointRadius: 3,
            },
          ],
        }
      : null;

  return (
    <>
      {/* Full-Width Hero Decision Banner */}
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

        <div className="hero-title-row">
          <div>
            <div className="hero-area-label">
              {nbName} · {status.neighbourhood.district}
            </div>
            <p className="hero-summary">{summary}</p>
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
              {copied ? <Check size={15} color="#12B8A6" /> : <Copy size={15} />}
              {copied ? (isHi ? 'कॉपी हुआ' : 'Copied!') : isHi ? 'कॉपी' : 'Copy'}
            </button>
            <a
              className="speak-btn"
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              style={{ borderColor: 'rgba(18, 184, 166, 0.5)', color: '#6EF3E4' }}
            >
              <Share2 size={15} />
              WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Spacious 2-Column Web Grid */}
      <div className="web-grid-2">
        {/* Left Column: Immediate Action Plan */}
        <section className="card">
          <h2 className="section-title">
            {isHi ? 'अभी क्या करें (तुरंत कदम)' : 'What To Do Right Now'}
          </h2>
          <div className="action-list">
            {status.actions.map((act) => (
              <div key={act.id} className={`action-card ${act.priority}`}>
                <div className="action-icon">
                  <ActionIcon icon={act.icon} />
                </div>
                <div>
                  <div className="action-title">{isHi ? act.title_hi : act.title_en}</div>
                  <div className="action-detail">{isHi ? act.detail_hi : act.detail_en}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right Column: Live Hazard Breakdown + Trend Chart */}
        <section className="card">
          <h2 className="section-title">
            {isHi ? 'पर्यावरण संकेत (ट्रेंड देखने के लिए चुनें)' : 'Live Hazard Signals (Click for Trend)'}
          </h2>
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
                marginTop: 16,
                padding: 16,
                borderRadius: 14,
                background: 'rgba(8, 16, 29, 0.55)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="badge-row" style={{ marginBottom: 6 }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                  {activeHazardObj.data.source}
                </span>
                <span className="feed-badge">{activeHazardObj.data.data_status}</span>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 12 }}>
                {activeHazardObj.data.threshold_rule_en}
              </p>
              <div style={{ height: 155 }}>
                <Line
                  data={chartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      x: { ticks: { color: '#98ABC4', maxTicksLimit: 6 }, grid: { display: false } },
                      y: {
                        ticks: { color: '#98ABC4' },
                        grid: { color: 'rgba(255,255,255,0.06)' },
                      },
                    },
                  }}
                />
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Bottom Quick-Action Navigation Cards */}
      <section className="web-grid-3">
        <button type="button" className="big-btn primary" onClick={() => onNavigate('map')}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <MapPin size={20} />
            {isHi ? 'पड़ोस मानचित्र व GPS' : 'Open 2D Risk Map & GPS'}
          </span>
          <ChevronRight size={20} />
        </button>

        <button type="button" className="big-btn" onClick={() => onNavigate('alerts')}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <Bell size={20} color="#F4B942" />
            {isHi ? 'सुरक्षा गाइड व सहायक' : 'Playbook & AI Helper'}
          </span>
          <ChevronRight size={20} />
        </button>

        <button type="button" className="big-btn danger" onClick={() => onNavigate('resources')}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <PhoneCall size={20} />
            {isHi ? 'आपातकालीन नंबर (1077 / 112)' : 'Emergency Helplines (1077 / 112)'}
          </span>
          <ChevronRight size={20} />
        </button>
      </section>
    </>
  );
}
