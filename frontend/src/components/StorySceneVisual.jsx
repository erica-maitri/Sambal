import { useState } from 'react';
import { CheckCircle2, Flag, PhoneCall, ShieldAlert } from 'lucide-react';

const JOURNEY_BY_HAZARD = {
  heat: {
    badge: 'HEATWAVE ROUTE',
    stations: [
      {
        num: '01',
        phase: 'before',
        title_en: 'THE MORNING PREP',
        title_hi: 'सुबह की तैयारी',
        desc_en: 'Dehydration starts before thirst. Two minutes at home prevents a clinic trip.',
        desc_hi: 'प्यास लगने से पहले शरीर में पानी कम होने लगता है। घर पर 2 मिनट की तैयारी बचाव करती है।',
        unprepared_en: ['Empty bag', 'Dark tight shirt', 'Phone at 20%'],
        unprepared_hi: ['खाली बैग', 'गहरे रंग के कपड़े', 'कम बैटरी'],
        ready_en: ['2L Water + ORS', 'Light cotton + cap', 'Phone + 1077 saved'],
        ready_hi: ['2 लीटर पानी + ORS', 'हल्के सूती कपड़े', 'चार्ज फोन + 1077'],
      },
      {
        num: '02',
        phase: 'during',
        title_en: '12 PM – 3 PM DANGER ZONE',
        title_hi: 'दोपहर 12–3 बजे का खतरा',
        desc_en: 'Peak radiant heat hits concrete roads hardest. Step into shade every 45 mins.',
        desc_hi: 'दोपहर की सीधी धूप सड़कों पर सबसे खतरनाक होती है। हर 45 मिनट में छाया में रुकें।',
        sos: '108',
        sosLabel_en: 'Heatstroke / Dizzy? Call 108',
        sosLabel_hi: 'चक्कर / लू लगे? 108 डायल करें',
      },
      {
        num: '03',
        phase: 'after',
        title_en: 'EVENING RECOVERY CHECK',
        title_hi: 'शाम को स्वास्थ्य जांच',
        desc_en: 'Cool down slowly with water and check on elderly parents & outdoor workers nearby.',
        desc_hi: 'धीरे-धीरे पानी पिएं और घर के बुजुर्गों व आसपास के कामगारों का हाल पूछें।',
      },
    ],
  },
  flood: {
    badge: 'MONSOON FLOOD ROUTE',
    stations: [
      {
        num: '01',
        phase: 'before',
        title_en: 'WATERPROOF PACKING',
        title_hi: 'बारिश से पहले पैकिंग',
        desc_en: 'Power cuts and stalled traffic hit fast once drains overflow.',
        desc_hi: 'नाले भरने पर बिजली और यातायात तुरंत प्रभावित होते हैं।',
        unprepared_en: ['Loose paper IDs', 'Dead power bank', 'No route check'],
        unprepared_hi: ['खुले दस्तावेज़', 'बिना पावर बैंक', 'रास्ता नहीं देखा'],
        ready_en: ['Waterproof ID pouch', 'Charged power bank', 'Checked Map pins'],
        ready_hi: ['वाटरप्रूफ पाउच', 'चार्ज पावर बैंक', 'मैप पिन देखा'],
      },
      {
        num: '02',
        phase: 'during',
        title_en: 'UNDERPASS & WIRE ALERT',
        title_hi: 'अंडरपास व बिजली चेतावनी',
        desc_en: 'Six inches of moving water can stall vehicles. Never wade near electric poles.',
        desc_hi: 'थोड़ा भी तेज पानी वाहन बंद कर सकता है। बिजली के खंभों के पास न जाएं।',
        sos: '1800-11-0093',
        sosLabel_en: 'Waterlogging? Flood Control',
        sosLabel_hi: 'जलभराव? बाढ़ नियंत्रण कॉल करें',
      },
      {
        num: '03',
        phase: 'after',
        title_en: 'CLEAN WATER & DRAIN REPORT',
        title_hi: 'साफ पानी व नाला रिपोर्ट',
        desc_en: 'Boil or filter drinking water after heavy rain and report blocked drains.',
        desc_hi: 'बारिश के बाद उबला या फ़िल्टर पानी पिएं और बंद नालों की रिपोर्ट करें।',
      },
    ],
  },
  aqi: {
    badge: 'SMOG & AIR ROUTE',
    stations: [
      {
        num: '01',
        phase: 'before',
        title_en: 'SEAL & MASK CHECK',
        title_hi: 'मास्क व खिड़की जांच',
        desc_en: 'Fine PM2.5 particles bypass cloth scarves—fit a snug N95 before stepping out.',
        desc_hi: 'सामान्य कपड़ा बारीक धूल नहीं रोकता—बाहर निकलने से पहले सही N95 मास्क पहनें।',
        unprepared_en: ['No mask', 'Morning run planned', 'Windows wide open'],
        unprepared_hi: ['बिना मास्क', 'सुबह की दौड़', 'खिड़कियां खुली'],
        ready_en: ['Snug N95/KN95', 'Indoor stretch only', 'Windows shut at peak'],
        ready_hi: ['सही N95 मास्क', 'घर के अंदर व्यायाम', 'पीक समय खिड़की बंद'],
      },
      {
        num: '02',
        phase: 'during',
        title_en: 'HIGH-TRAFFIC AVOIDANCE',
        title_hi: 'प्रदूषित सड़कों से बचाव',
        desc_en: 'Arterial intersections carry 2–3x roadside dust. Keep inhalers handy for kids/seniors.',
        desc_hi: 'मुख्य चौराहों पर धूल अधिक होती है। बच्चों व बुजुर्गों के लिए इनहेलर साथ रखें।',
        sos: '108',
        sosLabel_en: 'Breathing Trouble? Call 108',
        sosLabel_hi: 'सांस में तकलीफ? 108 कॉल करें',
      },
      {
        num: '03',
        phase: 'after',
        title_en: 'INDOOR WASH & WET MOP',
        title_hi: 'घर लौटकर सफाई',
        desc_en: 'Rinse face and eyes with clean water and wet-mop floors instead of dry sweeping.',
        desc_hi: 'चेहरा व आँखें साफ पानी से धोएं और झाड़ू की जगह गीला पोंछा लगाएं।',
      },
    ],
  },
};

export default function StorySceneVisual({
  hazard = 'heat',
  neighbourhoodName,
  localNote,
  metricText,
  lang = 'en',
  checkedIds = {},
  onToggleStep,
  allPhaseSteps = {},
}) {
  const [preparedMode, setPreparedMode] = useState(true);
  const isHi = lang === 'hi';
  const journey = JOURNEY_BY_HAZARD[hazard] || JOURNEY_BY_HAZARD.heat;

  return (
    <div className="playbook-board">
      {/* Board-Game Winding Header (react.gg Inspired) */}
      <div className="board-top">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="start-flag">
            <Flag size={13} />
            START
          </span>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#FFFFFF' }}>
              {neighbourhoodName} · {journey.badge}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.88)' }}>
              {isHi ? 'नीचे स्क्रॉल करें और हर चरण पूरा करें' : 'Follow the safety track down & test each step'} · {metricText}
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable Winding Track Container */}
      <div className="board-scroll-area">
        {/* Winding Track Line */}
        <div className="winding-track">
          {journey.stations.map((st, idx) => {
            const phaseTasks = allPhaseSteps[st.phase] || [];
            return (
              <div
                key={st.num}
                className={`track-stop ${idx % 2 === 1 ? 'stop-right' : 'stop-left'}`}
              >
                <div className="track-node-row">
                  <span className="track-num-circle">{st.num}</span>
                  <span className="track-station-label">
                    {isHi ? st.title_hi : st.title_en}
                  </span>
                </div>

                <div className="track-card">
                  <p style={{ fontSize: '0.88rem', color: '#334155', lineHeight: 1.45 }}>
                    {isHi ? st.desc_hi : st.desc_en}
                  </p>

                  {/* Station 01 Tactile Switch (Unprepared vs Sambal Ready) */}
                  {st.unprepared_en && (
                    <div className="tactile-box">
                      <div className="tactile-columns">
                        {(preparedMode
                          ? isHi
                            ? st.ready_hi
                            : st.ready_en
                          : isHi
                          ? st.unprepared_hi
                          : st.unprepared_en
                        ).map((item) => (
                          <span
                            key={item}
                            className={`tactile-pill ${preparedMode ? 'ready' : 'unprep'}`}
                          >
                            {preparedMode ? '✓ ' : '✕ '}
                            {item}
                          </span>
                        ))}
                      </div>

                      <div className="tactile-switch-row">
                        <span style={{ fontSize: '0.73rem', color: !preparedMode ? '#DC2626' : '#64748B', fontWeight: 600 }}>
                          {isHi ? 'बिना तैयारी' : 'Unprepared'}
                        </span>
                        <button
                          type="button"
                          aria-label="Toggle preparedness comparison"
                          className={`tactile-switch ${preparedMode ? 'on' : ''}`}
                          onClick={() => setPreparedMode((v) => !v)}
                        >
                          <span className="tactile-knob" />
                        </button>
                        <span style={{ fontSize: '0.73rem', color: preparedMode ? '#059669' : '#64748B', fontWeight: 700 }}>
                          {isHi ? 'संबल तैयार' : 'Sambal Ready'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Station 02 Local Note + Emergency Call */}
                  {st.sos && (
                    <div className="station-alert-strip">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: '#92400E', fontWeight: 600 }}>
                        <ShieldAlert size={14} color="#D97706" />
                        <span>{localNote}</span>
                      </div>
                      <a href={`tel:${st.sos}`} className="station-sos-btn">
                        <PhoneCall size={13} />
                        {isHi ? st.sosLabel_hi : st.sosLabel_en}
                      </a>
                    </div>
                  )}

                  {/* Checkboxes for this phase */}
                  {phaseTasks.length > 0 && (
                    <div style={{ display: 'grid', gap: 6, marginTop: 4 }}>
                      {phaseTasks.map((task) => {
                        const done = !!checkedIds[task.id];
                        return (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => onToggleStep(task.id)}
                            className={`station-check-btn ${done ? 'done' : ''}`}
                          >
                            <CheckCircle2 size={15} color={done ? '#34D399' : '#64748B'} />
                            <span>{isHi ? task.text_hi : task.text_en}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          <div className="finish-badge">
            {isHi ? '✓ सुरक्षित घर वापसी लक्ष्य' : '✓ GOAL: SAFE & INFORMED DAY'}
          </div>
        </div>
      </div>
    </div>
  );
}
