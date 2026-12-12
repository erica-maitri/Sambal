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
  const steps = playbook.phases[phase] || [];
  const allSteps = [
    ...playbook.phases.before,
    ...playbook.phases.during,
    ...playbook.phases.after,
  ];
  const doneCount = allSteps.filter((s) => checkedIds[s.id]).length;
  const readinessPct = Math.round((doneCount / allSteps.length) * 100);

  const nbName = isHi ? status.neighbourhood.name_hi : status.neighbourhood.name_en;
  const heatVal = status.hazards.heat.value;
  const aqiVal = status.hazards.aqi.value;
  const rainVal = status.hazards.flood.value;

  const doctorStories = {
    before: {
      chapter_en: 'Chapter 1 · Before You Open Your Front Door',
      chapter_hi: 'अध्याय 1 · घर से निकलने से पहले',
      story_en: `“Think of today in ${nbName} like packing a small medical shield before a long trip. With ${heatVal}°C feels-like and AQI ${aqiVal}, your lungs and body lose moisture quietly before you feel thirsty. Fill a 2L bottle with ORS, slip an N95 mask in your pocket, and charge your phone—two calm minutes right now prevents an emergency visit later.”`,
      story_hi: `“${nbName} में आज निकलने से पहले 2 मिनट की तैयारी आपको बड़ी मुसीबत से बचा सकती है। ${heatVal}°C तापमान और AQI ${aqiVal} में शरीर को प्यास लगने से पहले ही पानी की कमी हो सकती है। 2 लीटर पानी व ओआरएस भरें, जेब में N95 मास्क रखें और फोन चार्ज रखें।”`,
    },
    during: {
      chapter_en: 'Chapter 2 · While You Are Outside Today',
      chapter_hi: 'अध्याय 2 · बाहर रहते समय सावधानी',
      story_en: `“As a clinic doctor, most heat and breathing emergencies I see happen when people try to ‘push through’ between 12 PM and 3 PM. If your head feels light, you stop sweating, or traffic stalls near waterlogged lanes (${rainVal} mm rain), move into shade immediately, sip cool water slowly, and never wade into unknown water.”`,
      story_hi: `“एक डॉक्टर के तौर पर मैं देखती हूँ कि ज़्यादातर लू और सांस की समस्याएँ दोपहर 12 से 3 बजे के बीच लापरवाही से होती हैं। अगर हल्का चक्कर आए या पसीना रुक जाए, तो तुरंत छाया में बैठें, थोड़ा-थोड़ा पानी पिएं और जलभराव (${rainVal} mm बारिश) वाले अंडरपास में बिल्कुल न जाएं।”`,
    },
    after: {
      chapter_en: 'Chapter 3 · Back Home & Recovery Check',
      chapter_hi: 'अध्याय 3 · घर लौटने के बाद देखभाल',
      story_en: `“Once you are safely indoors, recovery matters just as much. Wash your face and eyes to clear fine dust, drink clean boiled or filtered water after heavy rain, and check on elderly parents or neighbours next door. If anyone stays confused or feverish, dial 108 right away.”`,
      story_hi: `“सुरक्षित घर लौटने के बाद चेहरे और आँखों को साफ पानी से धोएं ताकि धूल निकल जाए। बारिश के बाद उबला या फ़िल्टर पानी ही पिएं और अपने बुजुर्ग माता-पिता व पड़ोसियों का हाल जरूर पूछें। किसी को तेज बुखार या बेहोशी लगे तो तुरंत 108 पर कॉल करें।”`,
    },
  };

  const activeStory = doctorStories[phase];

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
            {isHi ? 'डॉक्टर कहानी व गाइड' : 'Doctor Story & Checklist'}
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
        <span className="feed-badge">{playbook.primary_hazard.toUpperCase()}</span>
      </div>

      {/* Sub-Page 1: Doctor Storytelling Playbook + Interactive Readiness Checklist */}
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
                    {isHi ? 'डॉ. आशा की सुरक्षा कहानी' : 'Dr. Asha’s Health Briefing'}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    {isHi ? 'सरल चिकित्सा मार्गदर्शन' : 'Practical medical guidance in plain words'}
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
                {speakingStory ? (isHi ? 'रोकें' : 'Stop') : isHi ? 'डॉक्टर को सुनें' : 'Listen'}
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

            {/* Doctor Story Bubble */}
            <div
              style={{
                padding: 16,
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
              <p style={{ fontSize: '0.91rem', lineHeight: 1.55, color: '#0F172A' }}>
                {isHi ? activeStory.story_hi : activeStory.story_en}
              </p>
            </div>

            <div className="card-head" style={{ marginTop: 4 }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-muted)' }}>
                {isHi ? 'इस चरण के कदम पूरे करें' : 'Tick Steps in This Chapter'}
              </span>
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
          </section>

          <section className="card">
            <div className="card-head">
              <div className="card-title">
                {isHi ? 'परिवार के लिए डॉक्टर के विशेष निर्देश' : 'Doctor’s Care Notes by Group'}
              </div>
              <Users size={18} color="#F59E0B" />
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
              {playbook.vulnerable_groups.map((grp) => (
                <div
                  key={grp.group_en}
                  style={{
                    padding: 16,
                    borderRadius: 14,
                    background: 'var(--bg-subtle)',
                    borderLeft: '4px solid #0D9488',
                  }}
                >
                  <div style={{ fontWeight: 800, marginBottom: 4 }}>
                    {isHi ? grp.group_hi : grp.group_en}
                  </div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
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
