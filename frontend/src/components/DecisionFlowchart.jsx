import { useState } from 'react';
import {
  ArrowDown,
  Bot,
  HeartHandshake,
  PhoneCall,
  ShieldAlert,
  Umbrella,
  Wind,
  CloudSun,
} from 'lucide-react';

export default function DecisionFlowchart({ status, lang, onNavigate }) {
  const [selectedBranch, setSelectedBranch] = useState('commute');
  const isHi = lang === 'hi';
  if (!status) return null;

  const topAction = status.actions?.[0]
    ? isHi
      ? status.actions[0].title_hi
      : status.actions[0].title_en
    : '';

  const branches = [
    {
      id: 'commute',
      icon: <Wind size={17} color="#2563EB" />,
      title: isHi ? 'यदि आप बाहर जा रहे हैं' : 'Going Out / Commuting',
      short: `${topAction} · ${isHi ? 'अंडरपास व धुंध वाले रास्ते जांचें।' : 'Check route waterlogging pins first.'}`,
      detail: isHi
        ? 'मैप पर जाकर अपने मार्ग के पीले/लाल पिन जांचें, पानी या न95 मास्क साथ रखें, और पीक धूप (12–3 बजे) में पैदल चलने से बचें।'
        : 'Check the Live Map for unverified waterlogging or smoke pins on your route, carry drinking water + an N95 mask, and avoid peak 12–3 PM exposure.',
      target: 'map',
      cta: isHi ? 'लाइव मैप व रूट जांचें' : 'Check Live Route Pins',
    },
    {
      id: 'family',
      icon: <Umbrella size={17} color="#D97706" />,
      title: isHi ? 'बच्चे, बुजुर्ग व कामगार' : 'Kids, Elderly & Workers',
      short: isHi
        ? '12–3 बजे धूप से बचें, हर 30 मिनट पानी/ORS पिएं, N95 रखें।'
        : 'Avoid 12–3 PM sun, drink water/ORS every 30 min, wear N95 if AQI > 150.',
      detail: isHi
        ? 'बुजुर्गों और बच्चों के लिए घर के अंदर ठंडी हवा या छाया रखें। हर 30 मिनट में ORS/नींबू पानी दें और बाहर श्रम करने वालों को हर घंटे छाया ब्रेक दें।'
        : 'Keep infants and seniors in cool shaded rooms, give ORS or lemon water every 30 minutes, and pause heavy outdoor labour during peak heat or AQI alerts.',
      target: 'alerts',
      cta: isHi ? 'सुरक्षा प्लेबुक खोलें' : 'Open Family Safety Track',
    },
    {
      id: 'sos',
      icon: <PhoneCall size={17} color="#DC2626" />,
      title: isHi ? 'यदि तबीयत खराब या पानी भरा हो' : 'Emergency or Stuck?',
      short: isHi
        ? 'तुरंत 1077 (आपदा), 108 (एम्बुलेंस) या 112 पर कॉल करें।'
        : 'Call 1077 (Delhi Disaster), 108 (Ambulance), or 112 immediately.',
      detail: isHi
        ? 'यदि किसी को चक्कर आए, बेहोशी लगे या सड़क पर गहरा पानी भरा हो, तो ठंडे स्थान पर ले जाकर तुरंत 1077 या 108 पर कॉल करें और पड़ोस से मदद मांगें।'
        : 'Move the person to shade, cool with wet cloth, and immediately call 1077 (DDMA), 108 (Ambulance), or check verified nearby relief centres.',
      target: 'resources',
      cta: isHi ? 'आपात नंबर व शेल्टर खोलें' : 'Open 1077 Helplines & Kit',
    },
  ];

  const activeBranch = branches.find((b) => b.id === selectedBranch) || branches[0];

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <div className="card-title">
            {isHi ? 'आज के लिए सरल सुरक्षा गाइड (क्या करें?)' : 'Simple Citizen Safety Flow (What Should I Do Today?)'}
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
            {isHi
              ? 'अपने क्षेत्र के मौसम, हवा और बारिश के अनुसार सही कदम चुनें।'
              : 'Follow your area conditions from top to bottom to pick the safest step.'}
          </p>
        </div>
        <span className="feed-badge">{status.neighbourhood.name_en}</span>
      </div>

      <div className="flowchart-canvas">
        {/* Step 1: What is outside right now? */}
        <div className="fc-box fc-process" style={{ alignItems: 'center', textAlign: 'center' }}>
          <CloudSun size={20} color="#2563EB" />
          <strong>
            {isHi ? '1. अभी बाहर क्या हाल है?' : '1. What Is Happening Outside Right Now?'}
          </strong>
          <span>
            {isHi
              ? `गर्मी: ${status.hazards.heat.value}°C  |  हवा (AQI): ${status.hazards.aqi.value}  |  बारिश: ${status.hazards.flood.value} mm`
              : `Heat: ${status.hazards.heat.value}°C  |  Air (AQI): ${status.hazards.aqi.value}  |  Rain: ${status.hazards.flood.value} mm`}
          </span>
        </div>

        <div className="fc-connector-down">
          <ArrowDown size={18} color="#2563EB" />
          <span>{isHi ? 'इसका आपके लिए क्या मतलब है?' : 'What does this mean for you?'}</span>
        </div>

        {/* Step 2: Overall Meaning */}
        <div
          className={`fc-box ${
            status.overall_risk === 'low' ? 'fc-ok' : 'fc-warn'
          }`}
          style={{ alignItems: 'center', textAlign: 'center' }}
        >
          <ShieldAlert size={20} color={status.overall_risk === 'low' ? '#059669' : '#D97706'} />
          <strong>
            {isHi
              ? `2. जोखिम स्तर: ${status.overall_risk.toUpperCase()}`
              : `2. Area Risk Level: ${status.overall_risk.toUpperCase()}`}
          </strong>
          <span>{isHi ? status.summary_hi : status.summary_en}</span>
        </div>

        <div className="fc-connector-down">
          <ArrowDown size={18} color="#0D9488" />
          <span>{isHi ? 'अपनी स्थिति चुनें ↓' : 'Choose your situation today ↓'}</span>
        </div>

        {/* Step 3: 3 Interactive Citizen Branches */}
        <div className="fc-row-3">
          {branches.map((b) => (
            <button
              key={b.id}
              type="button"
              className={`fc-box fc-output flow-node-btn ${selectedBranch === b.id ? 'highlight' : ''}`}
              onClick={() => setSelectedBranch(b.id)}
            >
              {b.icon}
              <strong style={{ color: 'var(--text-dark)' }}>{b.title}</strong>
              <span>{b.short}</span>
            </button>
          ))}
        </div>

        {/* Selected Branch Action Card */}
        <div className="flow-detail-drawer">
          <strong style={{ fontSize: '0.92rem', color: '#1E3A8A' }}>{activeBranch.title}</strong>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-dark)', lineHeight: 1.5 }}>
            {activeBranch.detail}
          </p>
          {onNavigate && (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="hero-primary-btn"
                onClick={() => onNavigate(activeBranch.target)}
              >
                {activeBranch.cta}
              </button>
              <button type="button" className="hero-secondary-btn" onClick={() => onNavigate('agent')}>
                <Bot size={15} />
                {isHi ? 'संबल एजेंट से पूछें' : 'Ask Sambal Agent'}
              </button>
              <button type="button" className="hero-secondary-btn" onClick={() => onNavigate('map')}>
                <HeartHandshake size={15} color="#0D9488" />
                {isHi ? 'पिन या मदद जोड़ें' : 'Pin Issue / Offer Help'}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
