import {
  ArrowDown,
  ArrowRight,
  Bell,
  Cpu,
  Database,
  GitBranch,
  MapPin,
  MessageSquareText,
  ShieldCheck,
} from 'lucide-react';

export default function DecisionFlowchart({ status, lang }) {
  const isHi = lang === 'hi';
  if (!status) return null;

  const isLive = status.data_completeness === 'live';
  const topAction = status.actions?.[0]
    ? isHi
      ? status.actions[0].title_hi
      : status.actions[0].title_en
    : '';

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <section className="card">
        <div className="card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <GitBranch size={18} color="#2563EB" />
            <div className="card-title">
              {isHi
                ? 'संबल लाइव डेटा फ़्लोचार्ट (Open Data → Action)'
                : 'Sambal Live Data Flowchart (Open Data → Action)'}
            </div>
          </div>
          <span className="feed-badge">{status.neighbourhood.name_en}</span>
        </div>

        {/* Visual Connected Flowchart */}
        <div className="flowchart-canvas">
          {/* Row 1: 3 Open Data Inputs */}
          <div className="fc-row-3">
            <div className="fc-box fc-input">
              <Database size={16} color="#F59E0B" />
              <strong>{isHi ? 'Open-Meteo मौसम' : 'Open-Meteo Weather'}</strong>
              <span>{status.hazards.heat.value}°C · {status.hazards.heat.data_status}</span>
            </div>
            <div className="fc-box fc-input">
              <Database size={16} color="#2563EB" />
              <strong>{isHi ? 'CAMS वायु गुणवत्ता' : 'CAMS Air Quality'}</strong>
              <span>AQI {status.hazards.aqi.value} · {status.hazards.aqi.data_status}</span>
            </div>
            <div className="fc-box fc-input">
              <Database size={16} color="#0D9488" />
              <strong>{isHi ? 'GloFAS बाढ़ व नदी' : 'GloFAS Flood API'}</strong>
              <span>{status.hazards.flood.value} mm · {status.hazards.flood.data_status}</span>
            </div>
          </div>

          <div className="fc-connector-down">
            <ArrowDown size={20} color="#2563EB" />
            <span>{isHi ? 'FastAPI समानांतर संग्रहण' : 'Parallel Async Fetch'}</span>
          </div>

          {/* Row 2: Decision Branch + Threshold Engine */}
          <div className="fc-row-branch">
            <div className={`fc-box ${isLive ? 'fc-ok' : 'fc-warn'}`}>
              <strong>{isHi ? 'डेटा पूर्णता जांच' : 'Feed Completeness Gate'}</strong>
              <span>
                {isLive
                  ? isHi
                    ? '✓ सभी 3 फीड लाइव हैं'
                    : '✓ All 3 Feeds Live'
                  : `${status.data_completeness.toUpperCase()} (${isHi ? 'पारदर्शी टैग' : 'Tagged Honestly'})`}
              </span>
            </div>

            <ArrowRight size={20} color="#2563EB" className="fc-arrow-h" />

            <div className="fc-box fc-process">
              <Cpu size={16} color="#2563EB" />
              <strong>{isHi ? 'थ्रेशोल्ड फ़्यूज़न इंजन' : 'Threshold Fusion Engine'}</strong>
              <span>
                {isHi
                  ? `${status.neighbourhood.drainage_sensitivity} जल निकासी संवेदनशीलता के साथ`
                  : `Fuses Heat + AQI + Flood + ${status.neighbourhood.drainage_sensitivity} drainage`}
              </span>
            </div>

            <ArrowRight size={20} color="#2563EB" className="fc-arrow-h" />

            <div className="fc-box fc-result">
              <ShieldCheck size={16} color="#0D9488" />
              <strong>
                {isHi ? 'क्षेत्र जोखिम:' : 'Area Risk:'} {status.overall_risk.toUpperCase()}
              </strong>
              <span>{topAction}</span>
            </div>
          </div>

          <div className="fc-connector-down">
            <ArrowDown size={20} color="#0D9488" />
            <span>{isHi ? 'नागरिक आउटपुट चैनल' : 'Citizen Action Outputs'}</span>
          </div>

          {/* Row 3: 3 Citizen Outputs */}
          <div className="fc-row-3">
            <div className="fc-box fc-output">
              <Bell size={16} color="#059669" />
              <strong>{isHi ? 'कार्रवाई व ऑडियो' : 'Actions & Listen TTS'}</strong>
              <span>{status.actions.length} {isHi ? 'सरल कदम (EN/HI)' : 'Bilingual Steps'}</span>
            </div>
            <div className="fc-box fc-output">
              <MapPin size={16} color="#7C3AED" />
              <strong>{isHi ? '2D समुदाय मैप' : '2D Community Map'}</strong>
              <span>{isHi ? 'असत्यापित जन पिन + GPS' : 'UNVERIFIED Pins + GPS'}</span>
            </div>
            <div className="fc-box fc-output">
              <MessageSquareText size={16} color="#D97706" />
              <strong>{isHi ? 'एजेंट व 160-अक्षर SMS' : 'Agent & 160-Char SMS'}</strong>
              <span>{isHi ? 'व्हाट्सएप शेयर व हेल्पलाइन' : 'WhatsApp Share & 1077/112'}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
