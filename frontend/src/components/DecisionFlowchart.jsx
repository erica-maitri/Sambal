import { ArrowRight, Cpu, Database, ShieldCheck, Users } from 'lucide-react';

export default function DecisionFlowchart({ status, lang }) {
  const isHi = lang === 'hi';
  if (!status) return null;

  const topAction = status.actions?.[0]
    ? isHi
      ? status.actions[0].title_hi
      : status.actions[0].title_en
    : '';

  const steps = [
    {
      num: '1',
      icon: <Database size={18} color="#2563EB" />,
      title: isHi ? 'लाइव ओपन डेटा' : 'Open Data Feeds',
      metric:
        status.data_completeness === 'live'
          ? isHi
            ? '3/3 फीड लाइव'
            : '3/3 Feeds Live'
          : status.data_completeness.toUpperCase(),
      sub: isHi
        ? 'Open-Meteo गर्मी, CAMS वायु व GloFAS नदी डेटा'
        : 'Open-Meteo Weather, CAMS Air & GloFAS Flood',
    },
    {
      num: '2',
      icon: <Cpu size={18} color="#0D9488" />,
      title: isHi ? 'पारदर्शी सीमा नियम' : 'Threshold Engine',
      metric: `${status.hazards.heat.value}°C · AQI ${status.hazards.aqi.value}`,
      sub: isHi
        ? `${status.neighbourhood.drainage_sensitivity} जल निकासी संवेदनशीलता के साथ मिलान`
        : `Fused with ${status.neighbourhood.drainage_sensitivity} drainage sensitivity`,
    },
    {
      num: '3',
      icon: <ShieldCheck size={18} color="#D97706" />,
      title: isHi ? 'वर्तमान जोखिम स्तर' : 'Area Risk Level',
      metric: status.overall_risk.toUpperCase(),
      sub: topAction,
      highlight: true,
    },
    {
      num: '4',
      icon: <Users size={18} color="#10B981" />,
      title: isHi ? 'समुदाय व हेल्पलाइन' : 'Action & Aid',
      metric: '1077 · 112 · Map',
      sub: isHi
        ? 'असत्यापित जन पिन, WhatsApp शेयर और त्वरित कॉल'
        : 'Citizen pins (UNVERIFIED), WhatsApp share & 1-tap SOS',
    },
  ];

  return (
    <div className="card">
      <div className="card-head">
        <div className="card-title">
          {isHi
            ? 'संबल निर्णय प्रवाह (चेतावनी से कार्रवाई तक)'
            : 'Visual Decision Flow: Open Data → Action'}
        </div>
        <span className="feed-badge">{isHi ? 'पारदर्शी नियम' : 'Transparent Logic'}</span>
      </div>

      <div className="flow-diagram">
        {steps.map((s) => (
          <div key={s.num} className={`flow-node ${s.highlight ? 'highlight' : ''}`}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="flow-step-num">{s.num}</span>
              {s.icon}
            </div>
            <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{s.title}</div>
            <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--royal-blue)' }}>
              {s.metric}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
        }}
      >
        <ArrowRight size={15} color="#2563EB" />
        <span>
          {isHi
            ? 'कोई ब्लैक-बॉक्स भविष्यवाणी नहीं: हर अलर्ट सत्यापन योग्य सीमा और स्थानीय संदर्भ पर आधारित है।'
            : 'No black-box predictions: every warning traces directly to open sensor thresholds and local area rules.'}
        </span>
      </div>
    </div>
  );
}
