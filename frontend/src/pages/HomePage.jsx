import { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Bot,
  Check,
  Copy,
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
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import SambalMascot from '../components/SambalMascot';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function HomePage({
  status,
  neighbourhoods,
  neighbourhoodId,
  onSelectNeighbourhood,
  lang,
  onNavigate,
}) {
  const [chartMetric, setChartMetric] = useState('aqi');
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

        <div className="mascot-hero-art" style={{ overflow: 'hidden' }}>
          <SambalMascot size={178} risk={risk} primaryHazard={primaryHazard} />
        </div>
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

          <button type="button" className="skill-tile skill-coral" onClick={() => onNavigate('agent')}>
            <div className="skill-icon-box" style={{ background: '#E11D48' }}>
              <Bot size={19} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                {isHi ? 'संबल एजेंट' : 'Sambal Agent'}
              </div>
              <div style={{ fontSize: '0.74rem', color: '#9F1239' }}>
                {isHi ? 'सवाल पूछें' : 'Ask Live Q&A'}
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
            <div className="card-title">{isHi ? '8 घंटे का ग्राफ़' : '8-Hour Trend Graph'}</div>
            <div style={{ display: 'flex', gap: 5 }}>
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
          {barData && (
            <div style={{ height: 155 }}>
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
