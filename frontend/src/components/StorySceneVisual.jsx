import { useState } from 'react';
import { Activity, AlertCircle, CheckCircle2, PhoneCall, ShieldAlert } from 'lucide-react';

const TRIAGE_BY_HAZARD = {
  heat: [
    {
      id: 'commute',
      label_en: 'Stepping Out',
      label_hi: 'बाहर निकलना',
      severity: 'Moderate',
      color: '#F59E0B',
      protocol_en: 'Carry 1L+ ORS water, wear light cotton & avoid direct sun 12–3 PM.',
      protocol_hi: '1 लीटर ORS पानी साथ रखें, हल्के सूती कपड़े पहनें और 12–3 बजे धूप से बचें।',
      helpline: '1077',
    },
    {
      id: 'dizzy',
      label_en: 'Dizzy / No Sweat',
      label_hi: 'चक्कर / पसीना रुकना',
      severity: 'Urgent',
      color: '#EF4444',
      protocol_en: 'Move to shade immediately, loosen clothes, wet cloth on neck & sip ORS slowly.',
      protocol_hi: 'तुरंत छाया में जाएं, कपड़े ढीले करें, गर्दन पर गीला कपड़ा रखें और धीरे-धीरे ORS पिएं।',
      helpline: '108',
    },
    {
      id: 'home',
      label_en: 'Elderly / Kids Indoors',
      label_hi: 'बुजुर्ग व बच्चे घर पर',
      severity: 'Preventive',
      color: '#10B981',
      protocol_en: 'Close sunlit curtains, keep cross-ventilation on, check hydration every 2 hours.',
      protocol_hi: 'धूप वाली खिड़कियों पर पर्दे लगाएं और हर 2 घंटे में पानी पिलाएं।',
      helpline: '1916',
    },
  ],
  flood: [
    {
      id: 'route',
      label_en: 'Waterlogged Road',
      label_hi: 'सड़क पर जलभराव',
      severity: 'Urgent',
      color: '#EF4444',
      protocol_en: 'Never enter submerged underpasses or walk near electric poles; take elevated bypass.',
      protocol_hi: 'जलमग्न अंडरपास या बिजली के खंभों के पास न जाएं; ऊंचा वैकल्पिक मार्ग लें।',
      helpline: '1800-11-0093',
    },
    {
      id: 'power',
      label_en: 'Water Entering Home',
      label_hi: 'घर में पानी भरना',
      severity: 'Urgent',
      color: '#EF4444',
      protocol_en: 'Switch off main electrical breaker, move IDs & meds higher, keep phone charged.',
      protocol_hi: 'मुख्य बिजली स्विच बंद करें, जरूरी दस्तावेज व दवाइयाँ ऊपर रखें और फोन चार्ज रखें।',
      helpline: '1077',
    },
    {
      id: 'after',
      label_en: 'Post-Rain Water',
      label_hi: 'बारिश के बाद पानी',
      severity: 'Caution',
      color: '#F59E0B',
      protocol_en: 'Boil or filter tap water before drinking and report blocked drains to MCD.',
      protocol_hi: 'पीने से पहले पानी उबालें या फ़िल्टर करें और बंद नालों की सूचना MCD को दें।',
      helpline: '155305',
    },
  ],
  aqi: [
    {
      id: 'outdoor',
      label_en: 'Outdoor Commute',
      label_hi: 'बाहर सफर करना',
      severity: 'Moderate',
      color: '#F59E0B',
      protocol_en: 'Wear a snug N95/KN95 mask; avoid roadside jogging or cycling during peak traffic.',
      protocol_hi: 'सही फिट वाला N95 मास्क पहनें और भीड़भाड़ वाली सड़कों पर व्यायाम न करें।',
      helpline: '1077',
    },
    {
      id: 'breath',
      label_en: 'Wheezing / Cough',
      label_hi: 'सांस फूलना / खांसी',
      severity: 'Urgent',
      color: '#EF4444',
      protocol_en: 'Stay indoors with windows sealed, use prescribed inhaler, rinse eyes & face.',
      protocol_hi: 'खिड़कियां बंद कर अंदर रहें, इनहेलर पास रखें और आँखें-चेहरा साफ पानी से धोएं।',
      helpline: '108',
    },
    {
      id: 'indoor',
      label_en: 'Indoor Air Care',
      label_hi: 'घर के अंदर सुरक्षा',
      severity: 'Preventive',
      color: '#10B981',
      protocol_en: 'Wet-mop floors instead of dry sweeping and keep children & seniors indoors at peak smog.',
      protocol_hi: 'सूखी झाड़ू की जगह गीला पोंछा लगाएं और धुंध के समय बच्चों व बुजुर्गों को अंदर रखें।',
      helpline: '112',
    },
  ],
};

export default function StorySceneVisual({
  hazard = 'heat',
  phase = 'before',
  neighbourhoodName,
  metricText,
  lang = 'en',
}) {
  const scenarios = TRIAGE_BY_HAZARD[hazard] || TRIAGE_BY_HAZARD.heat;
  const [selectedId, setSelectedId] = useState(scenarios[0].id);
  const isHi = lang === 'hi';

  const active = scenarios.find((s) => s.id === selectedId) || scenarios[0];

  const headerGrad =
    hazard === 'flood'
      ? 'linear-gradient(135deg, #0F2147, #0284C7)'
      : hazard === 'aqi'
      ? 'linear-gradient(135deg, #0F2147, #334155)'
      : 'linear-gradient(135deg, #0F2147, #0D9488)';

  return (
    <div
      style={{
        borderRadius: 18,
        overflow: 'hidden',
        border: '1px solid var(--border-light)',
        background: '#FFFFFF',
        boxShadow: '0 8px 22px rgba(15, 23, 42, 0.06)',
      }}
    >
      {/* Sleek Executive Triage Header */}
      <div
        style={{
          background: headerGrad,
          color: '#FFFFFF',
          padding: '14px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Activity size={17} color="#6EE7B7" />
          <strong style={{ fontSize: '0.84rem' }}>
            {isHi ? 'तुरंत स्थिति चुनें' : 'Interactive Situation Triage'} · {neighbourhoodName}
          </strong>
        </div>
        <span
          style={{
            background: 'rgba(255,255,255,0.16)',
            padding: '3px 10px',
            borderRadius: 999,
            fontSize: '0.73rem',
            fontWeight: 800,
          }}
        >
          {phase.toUpperCase()} · {metricText}
        </span>
      </div>

      {/* Interactive Situation Buttons */}
      <div style={{ padding: 14, display: 'grid', gap: 12 }}>
        <div className="tab-row">
          {scenarios.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`tab-btn ${active.id === item.id ? 'active' : ''}`}
              onClick={() => setSelectedId(item.id)}
              style={{ fontSize: '0.77rem', minHeight: 38 }}
            >
              {isHi ? item.label_hi : item.label_en}
            </button>
          ))}
        </div>

        {/* Active Clinical Protocol Card */}
        <div
          style={{
            padding: '13px 15px',
            borderRadius: 14,
            background: '#F8FAFC',
            border: `1.5px solid ${active.color}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: 1, minWidth: 200 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: '0.72rem',
                fontWeight: 800,
                color: active.color,
                textTransform: 'uppercase',
                marginBottom: 4,
              }}
            >
              {active.severity === 'Urgent' ? (
                <ShieldAlert size={13} />
              ) : active.severity === 'Preventive' ? (
                <CheckCircle2 size={13} />
              ) : (
                <AlertCircle size={13} />
              )}
              {active.severity} {isHi ? 'प्रोटोकॉल' : 'Protocol'}
            </div>
            <p style={{ fontSize: '0.88rem', fontWeight: 600, color: '#0F172A' }}>
              {isHi ? active.protocol_hi : active.protocol_en}
            </p>
          </div>

          <a
            href={`tel:${active.helpline}`}
            className="call-pill"
            style={{ background: active.color }}
          >
            <PhoneCall size={14} />
            {active.helpline}
          </a>
        </div>
      </div>
    </div>
  );
}
