import {
  ArrowDown,
  Bot,
  CloudSun,
  HeartHandshake,
  PhoneCall,
  ShieldAlert,
  Umbrella,
  Wind,
} from 'lucide-react';

export default function DecisionFlowchart({ status, lang, onNavigate }) {
  const isHi = lang === 'hi';
  if (!status) return null;

  const topAction = status.actions?.[0]
    ? isHi
      ? status.actions[0].title_hi
      : status.actions[0].title_en
    : '';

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

        {/* Step 3: 3 Everyday Branches */}
        <div className="fc-row-3">
          <div className="fc-box fc-output">
            <Wind size={17} color="#2563EB" />
            <strong>{isHi ? 'यदि आप बाहर जा रहे हैं' : 'Going Out / Commuting'}</strong>
            <span>
              {topAction} · {isHi ? 'अंडरपास और मुख्य धुंध सड़कों से बचें।' : 'Check route waterlogging pins first.'}
            </span>
          </div>

          <div className="fc-box fc-output">
            <Umbrella size={17} color="#D97706" />
            <strong>{isHi ? 'बच्चे, बुजुर्ग व कामगार' : 'Kids, Elderly & Workers'}</strong>
            <span>
              {isHi
                ? '12–3 बजे धूप से बचें, हर 30 मिनट पानी/ORS पिएं, N95 मास्क रखें।'
                : 'Avoid 12–3 PM sun, drink water/ORS every 30 min, wear N95 if AQI > 150.'}
            </span>
          </div>

          <div className="fc-box fc-output">
            <PhoneCall size={17} color="#DC2626" />
            <strong>{isHi ? 'यदि तबीयत खराब या पानी भरा हो' : 'Emergency or Stuck?'}</strong>
            <span>
              {isHi
                ? 'तुरंत 1077 (आपदा), 108 (एम्बुलेंस) या 112 पर कॉल करें।'
                : 'Call 1077 (Delhi Disaster), 108 (Ambulance), or 112 immediately.'}
            </span>
          </div>
        </div>

        {/* Step 4: Quick Actions */}
        {onNavigate && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
            <button type="button" className="hero-primary-btn" onClick={() => onNavigate('agent')}>
              <Bot size={15} />
              {isHi ? 'संबल एजेंट से पूछें' : 'Ask Sambal Agent'}
            </button>
            <button type="button" className="hero-secondary-btn" onClick={() => onNavigate('map')}>
              <HeartHandshake size={15} color="#0D9488" />
              {isHi ? 'मैप पर मदद या समस्या पिन करें' : 'Pin Issue or Offer Help on Map'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
