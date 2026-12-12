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
      return <Flame size={20} color="#F4B942" />;
    case 'droplets':
      return <Droplets size={20} color="#12B8A6" />;
    case 'shield':
      return <Shield size={20} color="#6EF3E4" />;
    case 'waves':
      return <Waves size={20} color="#E64B4B" />;
    default:
      return <Bell size={20} color="#9FB0C7" />;
  }
}

export default function HomePage({ status, lang, onNavigate }) {
  const [selectedHazard, setSelectedHazard] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!status) return null;

  const isHi = lang === 'hi';
  const risk = status.overall_risk;
  const riskLabel = RISK_LABELS[risk]?.[lang] || risk.toUpperCase();
  const summary = isHi ? status.summary_hi : status.summary_en;
  const shareMessage = isHi ? status.sms_preview_hi : status.sms_preview_en;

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

  const completenessText = {
    live: isHi ? 'लाइव ओपन डेटा' : 'Live Open Feeds',
    partial: isHi ? 'आंशिक लाइव डेटा' : 'Partial Feeds (Check Local Alerts)',
    fallback: isHi ? 'ऑफ़लाइन / अनुमानित बेसलाइन' : 'Baseline Estimate (Feeds Offline)',
    simulated: isHi ? 'डेमो परिदृश्य मोड' : 'Demo Scenario Mode',
  }[status.data_completeness];

  const hazardCards = [
    {
      key: 'heat',
      label: isHi ? 'गर्मी' : 'Heat',
      icon: <Flame size={15} />,
      data: status.hazards.heat,
    },
    {
      key: 'aqi',
      label: isHi ? 'वायु (AQI)' : 'Air (AQI)',
      icon: <Wind size={15} />,
      data: status.hazards.aqi,
    },
    {
      key: 'flood',
      label: isHi ? 'बाढ़' : 'Flood',
      icon: <Waves size={15} />,
      data: status.hazards.flood,
    },
  ];

  const activeHazardObj = hazardCards.find((h) => h.key === selectedHazard);

  const chartData =
    selectedHazard && status.trends
      ? {
          labels: status.trends.labels,
          datasets: [
            {
              label:
                selectedHazard === 'heat'
                  ? 'Temp (°C)'
                  : selectedHazard === 'aqi'
                  ? 'US AQI'
                  : 'Rain (mm)',
              data:
                selectedHazard === 'heat'
                  ? status.trends.temperature_c
                  : selectedHazard === 'aqi'
                  ? status.trends.us_aqi
                  : status.trends.precipitation_mm,
              borderColor:
                activeHazardObj?.data.level === 'low'
                  ? '#12B8A6'
                  : activeHazardObj?.data.level === 'moderate'
                  ? '#F4B942'
                  : '#E64B4B',
              backgroundColor: 'rgba(18, 184, 166, 0.12)',
              tension: 0.35,
              fill: true,
              pointRadius: 2.5,
            },
          ],
        }
      : null;

  return (
    <>
      {/* Hero Decision Banner */}
      <section className={`risk-banner risk-${risk}`}>
        <div className="badge-row">
          <span className={`risk-badge badge-${risk}`}>
            <AlertTriangle size={14} />
            {riskLabel}
          </span>
          <span
            className={`feed-badge ${status.data_completeness !== 'live' ? 'warning' : ''}`}
          >
            {completenessText}
          </span>
        </div>

        <p className="hero-summary">{summary}</p>

        <div className="hero-meta" style={{ flexWrap: 'wrap' }}>
          <span>
            {isHi ? 'अपडेट:' : 'Updated:'} {status.updated_at?.slice(11, 16) || 'Now'} IST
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

      {/* What To Do Right Now */}
      <section>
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

      {/* Collapsed Hazard Pills (Tap to inspect trends & thresholds) */}
      <section>
        <h2 className="section-title">
          {isHi ? 'खतरों का विवरण (टैप करें)' : 'Hazard Breakdown (Tap for Trend)'}
        </h2>
        <div className="hazard-grid">
          {hazardCards.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`hazard-pill ${selectedHazard === item.key ? 'active' : ''}`}
              onClick={() =>
                setSelectedHazard((prev) => (prev === item.key ? null : item.key))
              }
            >
              <div className="hazard-pill-top">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  {item.icon}
                  {item.label}
                </span>
                <span className={`dot dot-${item.data.level}`} />
              </div>
              <div className="hazard-pill-val">
                {item.key === 'heat' && `${item.data.value}°C`}
                {item.key === 'aqi' && `AQI ${item.data.value}`}
                {item.key === 'flood' && `${item.data.value} mm`}
              </div>
            </button>
          ))}
        </div>

        {activeHazardObj && chartData && (
          <div className="card" style={{ marginTop: 10 }}>
            <div className="badge-row" style={{ marginBottom: 8 }}>
              <strong>
                {isHi ? activeHazardObj.data.headline_hi : activeHazardObj.data.headline_en}
              </strong>
              <span className="feed-badge">{activeHazardObj.data.data_status}</span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 12 }}>
              {activeHazardObj.data.threshold_rule_en} · {activeHazardObj.data.source}
            </p>
            <div style={{ height: 150 }}>
              <Line
                data={chartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    x: { ticks: { color: '#9FB0C7', maxTicksLimit: 6 }, grid: { display: false } },
                    y: { ticks: { color: '#9FB0C7' }, grid: { color: 'rgba(255,255,255,0.06)' } },
                  },
                }}
              />
            </div>
          </div>
        )}
      </section>

      {/* Big Thumb-Friendly Next Steps */}
      <section className="cta-stack">
        <button type="button" className="big-btn primary" onClick={() => onNavigate('map')}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <MapPin size={20} />
            {isHi ? 'क्षेत्र का जोखिम मानचित्र देखें' : 'View Neighbourhood Risk Map'}
          </span>
          <ChevronRight size={20} />
        </button>

        <button type="button" className="big-btn" onClick={() => onNavigate('alerts')}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <Bell size={20} color="#F4B942" />
            {isHi ? 'चरण-दर-चरण सुरक्षा गाइड और एआई मदद' : 'Step-by-Step Playbook & AI Helper'}
          </span>
          <ChevronRight size={20} />
        </button>

        <button type="button" className="big-btn danger" onClick={() => onNavigate('resources')}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <PhoneCall size={20} />
            {isHi ? 'आपातकालीन हेल्पलाइन (1077 / 112)' : 'Emergency Helplines (1077 / 112)'}
          </span>
          <ChevronRight size={20} />
        </button>
      </section>
    </>
  );
}
