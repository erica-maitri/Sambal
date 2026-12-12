import { useState } from 'react';
import {
  Bot,
  CheckSquare,
  GitBranch,
  HeartPulse,
  MessageSquareText,
  Send,
  Stethoscope,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { askAssistant } from '../api';
import StorySceneVisual from '../components/StorySceneVisual';

const QUICK_QUESTIONS = [
  { en: 'Is it safe to commute now?', hi: 'क्या अभी बाहर सफर करना सुरक्षित है?' },
  { en: 'What if someone has heatstroke?', hi: 'लू लगने पर तुरंत क्या करें?' },
  { en: 'Should I wear a mask outside?', hi: 'क्या बाहर मास्क पहनना जरूरी है?' },
  { en: 'What to carry in emergency kit?', hi: 'आपातकालीन किट में क्या रखें?' },
];

export default function AlertsPage({ playbookData, status, lang }) {
  const [subTab, setSubTab] = useState('checklist');
  const [phase, setPhase] = useState('before');
  const [checkedIds, setCheckedIds] = useState({});
  const [speakingStory, setSpeakingStory] = useState(false);

  const [question, setQuestion] = useState('');
  const [answerObj, setAnswerObj] = useState(null);
  const [asking, setAsking] = useState(false);

  const isHi = lang === 'hi';
  if (!playbookData || !status) return null;

  const { playbook, sms_preview_en, sms_preview_hi } = playbookData;
  const primaryHazard = playbook.primary_hazard || 'heat';
  const steps = playbook.phases[phase] || [];
  const allSteps = [
    ...playbook.phases.before,
    ...playbook.phases.during,
    ...playbook.phases.after,
  ];
  const doneCount = allSteps.filter((s) => checkedIds[s.id]).length;
  const readinessPct = Math.round((doneCount / allSteps.length) * 100);

  const nbName = isHi ? status.neighbourhood.name_hi : status.neighbourhood.name_en;
  const localNote = isHi ? status.neighbourhood.local_notes_hi : status.neighbourhood.local_notes_en;
  const heatVal = status.hazards.heat.value;
  const aqiVal = status.hazards.aqi.value;
  const rainVal = status.hazards.flood.value;

  const metricText =
    primaryHazard === 'flood'
      ? `${rainVal} mm Rain`
      : primaryHazard === 'aqi'
      ? `US AQI ${aqiVal}`
      : `${heatVal}°C Feels-Like`;

  const storiesByHazard = {
    heat: {
      before: {
        chapter_en: 'Scene 1 · Before Leaving Home (Heat Care)',
        chapter_hi: 'दृश्य 1 · घर से निकलने से पहले (गर्मी से बचाव)',
        story_en: `“In ${nbName} (${heatVal}°C feels-like), dehydration begins before you feel thirsty. Fill 2L water with ORS, wear light cotton, and pack a cap before stepping out.”`,
        story_hi: `“${nbName} (${heatVal}°C) में प्यास लगने से पहले शरीर में पानी कम होने लगता है। निकलने से पहले 2 लीटर पानी, ओआरएस और सूती टोपी साथ रखें।”`,
      },
      during: {
        chapter_en: 'Scene 2 · While Outside (12–3 PM Peak Heat)',
        chapter_hi: 'दृश्य 2 · बाहर रहते समय (दोपहर 12–3 बजे)',
        story_en: `“${localNote} Take 10-minute shade breaks every hour. If someone stops sweating or feels dizzy, move them to cool shade and sip ORS immediately.”`,
        story_hi: `“${localNote} हर घंटे 10 मिनट छाया में रुकें। चक्कर आने या पसीना रुकने पर तुरंत ठंडी जगह बैठें और ओआरएस पिएं।”`,
      },
      after: {
        chapter_en: 'Scene 3 · Back Home & Recovery',
        chapter_hi: 'दृश्य 3 · घर लौटकर देखभाल',
        story_en: `“Cool down slowly with water, check on elderly parents and children in ${nbName}, and dial 108 right away if anyone has confusion or high fever.”`,
        story_hi: `“घर आकर ठंडा पानी पिएं, ${nbName} में बुजुर्गों व बच्चों की जांच करें और तेज बुखार या बेहोशी होने पर तुरंत 108 पर कॉल करें।”`,
      },
    },
    flood: {
      before: {
        chapter_en: 'Scene 1 · Before Rain Peaks (Flood Prep)',
        chapter_hi: 'दृश्य 1 · तेज़ बारिश से पहले (बाढ़ तैयारी)',
        story_en: `“With ${rainVal} mm rain in ${nbName}, charge your phone & power bank, pack IDs in a waterproof pouch, and check route pins before commuting.”`,
        story_hi: `“${nbName} में ${rainVal} mm बारिश के साथ फोन व पावर बैंक चार्ज रखें, दस्तावेज वाटरप्रूफ पाउच में रखें और निकलने से पहले मैप देखें।”`,
      },
      during: {
        chapter_en: 'Scene 2 · During Waterlogging',
        chapter_hi: 'दृश्य 2 · जलभराव के दौरान',
        story_en: `“${localNote} Never walk or drive through submerged underpasses or near electric poles. If water rises above ankle height, turn back and dial 1077.”`,
        story_hi: `“${localNote} जलमग्न अंडरपास या बिजली के खंभों के पास न जाएं। पानी घुटने तक बढ़े तो लौट जाएं और 1077 पर कॉल करें।”`,
      },
      after: {
        chapter_en: 'Scene 3 · Safe Recovery After Floods',
        chapter_hi: 'दृश्य 3 · बारिश के बाद सुरक्षित देखभाल',
        story_en: `“Drink only boiled or filtered water to avoid waterborne illness, wash feet thoroughly, and report blocked drains on 155305 or Sambal Map.”`,
        story_hi: `“बाढ़ के बाद केवल उबला या फ़िल्टर पानी पिएं, पैर साफ धोएं और बंद नालों की सूचना 155305 या संबल मैप पर दें।”`,
      },
    },
    aqi: {
      before: {
        chapter_en: 'Scene 1 · Before Stepping Out (Smog Shield)',
        chapter_hi: 'दृश्य 1 · बाहर निकलने से पहले (धुंध से सुरक्षा)',
        story_en: `“Air in ${nbName} is at US AQI ${aqiVal}. Keep windows shut during morning/evening peaks and fit a snug N95/KN95 mask before leaving.”`,
        story_hi: `“${nbName} में हवा का स्तर AQI ${aqiVal} है। सुबह-शाम खिड़कियां बंद रखें और बाहर निकलते समय सही फिट वाला N95 मास्क पहनें।”`,
      },
      during: {
        chapter_en: 'Scene 2 · Commuting in High AQI',
        chapter_hi: 'दृश्य 2 · प्रदूषित हवा में सफर',
        story_en: `“${localNote} Skip outdoor jogging or heavy exertion today. Children, elderly, and asthma patients should keep inhalers handy and stay indoors.”`,
        story_hi: `“${localNote} आज बाहर दौड़ या भारी व्यायाम न करें। बच्चे, बुजुर्ग और अस्थमा रोगी इनहेलर साथ रखें और घर के अंदर रहें।”`,
      },
      after: {
        chapter_en: 'Scene 3 · Back Home Recovery',
        chapter_hi: 'दृश्य 3 · घर लौटने पर राहत',
        story_en: `“Wash your face, hands, and rinse your eyes with clean water to clear PM2.5 dust. Drink warm fluids and rest indoors.”`,
        story_hi: `“घर लौटकर चेहरे, हाथ और आँखों को साफ पानी से धोएं ताकि बारीक धूल निकल जाए। गुनगुना पानी पिएं और आराम करें।”`,
      },
    },
  };

  const activeStory = (storiesByHazard[primaryHazard] || storiesByHazard.heat)[phase];

  const handleSpeakStory = () => {
    if (!('speechSynthesis' in window)) return;
    if (speakingStory) {
      window.speechSynthesis.cancel();
      setSpeakingStory(false);
      return;
    }
    const text = isHi ? activeStory.story_hi : activeStory.story_en;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = isHi ? 'hi-IN' : 'en-IN';
    u.onend = () => setSpeakingStory(false);
    u.onerror = () => setSpeakingStory(false);
    window.speechSynthesis.cancel();
    setSpeakingStory(true);
    window.speechSynthesis.speak(u);
  };

  const toggleStep = (id) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAsk = async (qText) => {
    const query = (qText ?? question).trim();
    if (!query) return;
    setAsking(true);
    try {
      const res = await askAssistant({
        neighbourhood_id: status.neighbourhood.id,
        question: query,
        scenario: status.scenario,
        lang,
      });
      setAnswerObj(res);
      if (!qText) setQuestion('');
    } finally {
      setAsking(false);
    }
  };

  return (
    <>
      <div className="subpage-bar">
        <div className="subpage-pills">
          <button
            type="button"
            className={`subpage-pill ${subTab === 'checklist' ? 'active' : ''}`}
            onClick={() => setSubTab('checklist')}
          >
            <CheckSquare size={15} />
            {isHi ? 'चित्र कहानी व गाइड' : 'Visual Doctor Story'}
          </button>
          <button
            type="button"
            className={`subpage-pill ${subTab === 'flow' ? 'active' : ''}`}
            onClick={() => setSubTab('flow')}
          >
            <GitBranch size={15} />
            {isHi ? 'प्रतिक्रिया फ़्लो व SMS' : 'Response Flow & SMS'}
          </button>
          <button
            type="button"
            className={`subpage-pill ${subTab === 'assistant' ? 'active' : ''}`}
            onClick={() => setSubTab('assistant')}
          >
            <Bot size={15} />
            {isHi ? 'संबल सहायक' : 'Ask Sambal'}
          </button>
        </div>
        <span className="feed-badge">{primaryHazard.toUpperCase()} MODE</span>
      </div>

      {/* Sub-Page 1: Dynamic Visual Storyboard + Doctor Storytelling */}
      {subTab === 'checklist' && (
        <div className="web-grid-2">
          <section className="card">
            <div className="card-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: 'linear-gradient(135deg, #0D9488, #0284C7)',
                    display: 'grid',
                    placeItems: 'center',
                    color: '#FFFFFF',
                  }}
                >
                  <Stethoscope size={20} />
                </div>
                <div>
                  <div className="card-title">
                    {isHi ? 'डॉ. आशा की चित्र कहानी' : 'Dr. Asha’s Visual Storyboard'}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    {isHi
                      ? `${nbName} और ${primaryHazard.toUpperCase()} के अनुसार स्वचालित दृश्य`
                      : `Auto-adapts to ${nbName} & active ${primaryHazard.toUpperCase()} risk`}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="quick-chip"
                onClick={handleSpeakStory}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                {speakingStory ? <VolumeX size={14} /> : <Volume2 size={14} color="#0D9488" />}
                {speakingStory ? (isHi ? 'रोकें' : 'Stop') : isHi ? 'सुनें' : 'Listen'}
              </button>
            </div>

            <div className="tab-row">
              {[
                { id: 'before', en: '1. Before', hi: '1. पहले' },
                { id: 'during', en: '2. During', hi: '2. दौरान' },
                { id: 'after', en: '3. After', hi: '3. बाद में' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`tab-btn ${phase === tab.id ? 'active' : ''}`}
                  onClick={() => setPhase(tab.id)}
                >
                  {isHi ? tab.hi : tab.en}
                </button>
              ))}
            </div>

            {/* Interactive Clinical Situation Triage */}
            <StorySceneVisual
              hazard={primaryHazard}
              phase={phase}
              neighbourhoodName={nbName.split('(')[0].trim()}
              metricText={metricText}
              lang={lang}
            />

            {/* Doctor Story Bubble */}
            <div
              style={{
                padding: 14,
                borderRadius: 16,
                background: 'linear-gradient(135deg, #ECFDF5, #EFF6FF)',
                border: '1px solid #A7F3D0',
                display: 'grid',
                gap: 6,
              }}
            >
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#065F46', display: 'flex', alignItems: 'center', gap: 6 }}>
                <HeartPulse size={14} />
                {isHi ? activeStory.chapter_hi : activeStory.chapter_en}
              </div>
              <p style={{ fontSize: '0.9rem', lineHeight: 1.5, color: '#0F172A' }}>
                {isHi ? activeStory.story_hi : activeStory.story_en}
              </p>
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <div className="card-title">
                {isHi ? 'तैयारी जाँच व विशेष देखभाल' : 'Readiness Checklist & Family Care'}
              </div>
              <span className="feed-badge">{readinessPct}% {isHi ? 'तैयार' : 'Ready'}</span>
            </div>

            <div className="gauge-track">
              <div
                className="gauge-fill"
                style={{ width: `${Math.max(5, readinessPct)}%`, background: '#10B981' }}
              />
            </div>

            <div style={{ display: 'grid', gap: 8 }}>
              {steps.map((step) => (
                <label key={step.id} className="check-item">
                  <input
                    type="checkbox"
                    className="check-box"
                    checked={!!checkedIds[step.id]}
                    onChange={() => toggleStep(step.id)}
                  />
                  <span
                    style={{
                      fontSize: '0.9rem',
                      textDecoration: checkedIds[step.id] ? 'line-through' : 'none',
                      opacity: checkedIds[step.id] ? 0.55 : 1,
                    }}
                  >
                    {isHi ? step.text_hi : step.text_en}
                  </span>
                </label>
              ))}
            </div>

            <div className="card-head" style={{ marginTop: 6 }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-muted)' }}>
                {isHi ? 'संवेदनशील समूह' : 'Care for Vulnerable Groups'}
              </span>
              <Users size={16} color="#F59E0B" />
            </div>

            <div style={{ display: 'grid', gap: 10 }}>
              {playbook.vulnerable_groups.map((grp) => (
                <div
                  key={grp.group_en}
                  style={{
                    padding: 13,
                    borderRadius: 14,
                    background: 'var(--bg-subtle)',
                    borderLeft: '4px solid #0D9488',
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: '0.88rem', marginBottom: 2 }}>
                    {isHi ? grp.group_hi : grp.group_en}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {isHi ? grp.steps_hi : grp.steps_en}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Sub-Page 2: Visual Hazard Flow + SMS Preview */}
      {subTab === 'flow' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <section className="card">
            <div className="card-title">
              {isHi ? 'आपातकालीन प्रतिक्रिया क्रम' : 'Step-by-Step Emergency Response Flow'}
            </div>
            <div className="flow-diagram">
              {[
                {
                  n: '1',
                  t: isHi ? 'जाँचें' : 'Verify Risk',
                  d: isHi ? 'लाइव स्तर और समय देखें' : 'Check current Heat / AQI / Flood level',
                },
                {
                  n: '2',
                  t: isHi ? 'सुरक्षित रहें' : 'Protect',
                  d: isHi ? 'दोपहर अंदर रहें / N95 पहनें' : 'Stay indoors 12–3 PM or wear N95',
                },
                {
                  n: '3',
                  t: isHi ? 'साझा करें' : 'Alert Others',
                  d: isHi ? 'WhatsApp या मैप पिन से बताएं' : 'Share via WhatsApp or Map pin',
                },
                {
                  n: '4',
                  t: isHi ? 'मदद लें' : 'Call Aid',
                  d: isHi ? '1077 / 112 या जल बोर्ड 1916' : 'Dial 1077 / 112 or Ambulance 108',
                },
              ].map((step) => (
                <div key={step.n} className="flow-node">
                  <span className="flow-step-num">{step.n}</span>
                  <strong style={{ fontSize: '0.96rem' }}>{step.t}</strong>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{step.d}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MessageSquareText size={18} color="#2563EB" />
                <span className="card-title">
                  {isHi ? 'कम नेटवर्क SMS अलर्ट (160 अक्षर)' : 'Low-Bandwidth 160-Char SMS Preview'}
                </span>
              </div>
            </div>
            <div
              style={{
                padding: 16,
                borderRadius: 14,
                background: '#0F2147',
                color: '#A7F3D0',
                fontFamily: 'monospace',
                fontSize: '0.9rem',
              }}
            >
              {isHi ? sms_preview_hi : sms_preview_en}
            </div>
          </section>
        </div>
      )}

      {/* Sub-Page 3: Grounded Assistant */}
      {subTab === 'assistant' && (
        <section className="card" style={{ maxWidth: 780 }}>
          <div className="card-head">
            <div className="card-title">
              {isHi ? 'संबल सहायक से पूछें' : 'Ask Sambal (Threshold-Grounded Helper)'}
            </div>
            <Bot size={20} color="#2563EB" />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q.en}
                type="button"
                className="quick-chip"
                onClick={() => handleAsk(isHi ? q.hi : q.en)}
              >
                {isHi ? q.hi : q.en}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk();
            }}
            style={{ display: 'flex', gap: 10 }}
          >
            <input
              className="input-field"
              type="text"
              placeholder={isHi ? 'अपना सवाल लिखें...' : 'Ask about heat, air, flood or commute...'}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <button type="submit" className="big-btn" disabled={asking} style={{ padding: '0 20px' }}>
              <Send size={16} />
            </button>
          </form>

          {answerObj && (
            <div
              style={{
                padding: 18,
                borderRadius: 16,
                background: 'var(--royal-soft)',
                border: '1px solid #BFDBFE',
                display: 'grid',
                gap: 8,
              }}
            >
              <p style={{ fontSize: '0.98rem', fontWeight: 500 }}>{answerObj.answer}</p>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                {isHi ? answerObj.disclaimer_hi : answerObj.disclaimer_en}
              </span>
            </div>
          )}
        </section>
      )}
    </>
  );
}
