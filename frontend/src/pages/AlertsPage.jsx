import { useState } from 'react';
import {
  ArrowRight,
  BellRing,
  Bot,
  CheckCircle2,
  CheckSquare,
  Copy,
  ExternalLink,
  GitBranch,
  MapPin,
  MessageSquareText,
  PhoneCall,
  Send,
  Share2,
  Smartphone,
  Users,
} from 'lucide-react';
import { askAssistant, sendFreePushAlert } from '../api';
import StorySceneVisual from '../components/StorySceneVisual';

const QUICK_QUESTIONS = [
  { en: 'Is it safe to commute now?', hi: 'क्या अभी बाहर सफर करना सुरक्षित है?' },
  { en: 'What if someone has heatstroke?', hi: 'लू लगने पर तुरंत क्या करें?' },
  { en: 'Should I wear a mask outside?', hi: 'क्या बाहर मास्क पहनना जरूरी है?' },
  { en: 'What to carry in emergency kit?', hi: 'आपातकालीन किट में क्या रखें?' },
];

export default function AlertsPage({ playbookData, status, lang, onNavigate }) {
  const [subTab, setSubTab] = useState('checklist');
  const [checkedIds, setCheckedIds] = useState({});

  const [activeFlowStep, setActiveFlowStep] = useState(1);
  const [completedFlowSteps, setCompletedFlowSteps] = useState({});
  const [smsMode, setSmsMode] = useState('standard');
  const [smsNote, setSmsNote] = useState('');
  const [smsPhone, setSmsPhone] = useState('');
  const [ntfyTopic, setNtfyTopic] = useState('');
  const [sendingPush, setSendingPush] = useState(false);
  const [smsCopied, setSmsCopied] = useState(false);
  const [pushResult, setPushResult] = useState(null);

  const [question, setQuestion] = useState('');
  const [answerObj, setAnswerObj] = useState(null);
  const [asking, setAsking] = useState(false);

  const isHi = lang === 'hi';
  if (!playbookData || !status) return null;

  const { playbook, sms_preview_en, sms_preview_hi } = playbookData;
  const primaryHazard = playbook.primary_hazard || 'heat';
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

  const shortNbName = nbName.split('(')[0].trim();
  const baseSms =
    smsMode === 'family'
      ? isHi
        ? `संबल परिवार अलर्ट (${shortNbName}): जोखिम ${status.overall_risk.toUpperCase()} | तापमान ${heatVal}°C, AQI ${aqiVal}। बच्चों व बुजुर्गों को अंदर रखें, ORS दें। मदद: 1077`
        : `SAMBAL FAMILY CARE (${shortNbName}): ${status.overall_risk.toUpperCase()} (${heatVal}C, AQI ${aqiVal}). Keep elders/kids shaded, ORS ready, N95 out. Help: 1077`
      : smsMode === 'bilingual'
      ? `SAMBAL ${shortNbName}: ${status.overall_risk.toUpperCase()} (${heatVal}C, AQI ${aqiVal}, Rain ${rainVal}mm). Stay alert / सतर्क रहें. Help: 1077`
      : isHi
      ? sms_preview_hi
      : sms_preview_en;

  const composedSms = smsNote.trim() ? `${baseSms} | ${smsNote.trim()}` : baseSms;
  const smsSegmentCount = Math.max(1, Math.ceil(composedSms.length / 160));
  const cleanDigits = smsPhone.replace(/\D/g, '');
  const smsHref = `sms:${cleanDigits}?body=${encodeURIComponent(composedSms)}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(composedSms)}`;

  const flowSteps = [
    {
      n: 1,
      t: isHi ? 'जाँचें' : 'Verify Risk',
      d: isHi ? 'लाइव स्तर और समय देखें' : 'Check current Heat / AQI / Flood level',
      detail: isHi
        ? `${shortNbName} में अभी ${heatVal}°C (गर्मी), AQI ${aqiVal} और ${rainVal} mm बारिश दर्ज है। आधिकारिक स्तर: ${status.overall_risk.toUpperCase()}।`
        : `${shortNbName} live thresholds: ${heatVal}°C feels-like, US AQI ${aqiVal}, ${rainVal} mm rain. Current tier: ${status.overall_risk.toUpperCase()}.`,
      ctaLabel: isHi ? 'लाइव मैप देखें' : 'Inspect Live Map',
      navTarget: 'map',
    },
    {
      n: 2,
      t: isHi ? 'सुरक्षित रहें' : 'Protect',
      d: isHi ? 'दोपहर अंदर रहें / N95 पहनें' : 'Stay indoors 12–3 PM or wear N95',
      detail: isHi
        ? 'ऊपर दिए Safety Track के चरण पूरे करें: 12–3 बजे सीधी धूप से बचें, ORS/पानी पिएं और यदि AQI > 150 हो तो N95 पहनें।'
        : 'Follow the Safety Track steps: avoid 12–3 PM outdoor sun, hydrate with ORS, wear N95 when AQI > 150, and avoid underpasses during heavy rain.',
      ctaLabel: isHi ? 'सेफ्टी ट्रैक खोलें' : 'Open Safety Track',
      actionFn: () => setSubTab('checklist'),
    },
    {
      n: 3,
      t: isHi ? 'साझा करें' : 'Alert Others',
      d: isHi ? 'WhatsApp या SMS से सूचित करें' : 'Broadcast via SMS, WhatsApp, or Map pin',
      detail: isHi
        ? 'बिना इंटरनेट वाले बुजुर्गों या पड़ोसियों को नीचे दिए गए 160-अक्षर SMS या WhatsApp बटन से तुरंत चेतावनी भेजें।'
        : 'Send the 160-char SMS preview below to neighbours on low bandwidth or post a ground pin so commuters know which road is blocked.',
      ctaLabel: isHi ? 'नीचे SMS तैयार करें' : 'Jump to SMS Studio',
      actionFn: () => {
        document.getElementById('sms-studio-card')?.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      n: 4,
      t: isHi ? 'मदद लें' : 'Call Aid',
      d: isHi ? '1077 / 112 या जल बोर्ड 1916' : 'Dial 1077 / 112 or Ambulance 108',
      detail: isHi
        ? 'चक्कर, सांस की तकलीफ या जलभराव फंसने पर तुरंत दिल्ली आपदा हेल्पलाइन 1077, एम्बुलेंस 108 या 112 पर कॉल करें।'
        : 'For dizziness, heat exhaustion, breathing distress, or flood stranding, immediately dial Delhi DDMA 1077, Ambulance 108, or Emergency 112.',
      ctaLabel: isHi ? 'हेल्पलाइन व शेल्टर देखें' : 'Open Helplines & Kit',
      navTarget: 'resources',
    },
  ];

  const activeStepObj = flowSteps.find((s) => s.n === activeFlowStep) || flowSteps[0];
  const flowDoneCount = flowSteps.filter((s) => completedFlowSteps[s.n]).length;

  const handleCopySms = async () => {
    try {
      await navigator.clipboard.writeText(composedSms);
      setSmsCopied(true);
      setTimeout(() => setSmsCopied(false), 2000);
    } catch {
      setSmsCopied(false);
    }
  };

  const activeTopic = (ntfyTopic.trim() || `sambal-delhi-${status.neighbourhood.id}`).replace(/[^a-zA-Z0-9_-]/g, '-');

  const handleSendFreePush = async (e) => {
    e.preventDefault();
    setSendingPush(true);
    setPushResult(null);
    try {
      const res = await sendFreePushAlert({
        neighbourhood_id: status.neighbourhood.id,
        topic: activeTopic,
        message: composedSms,
        scenario: status.scenario || 'live',
        lang,
      });
      setPushResult({ ok: true, ...res });
    } catch (err) {
      setPushResult({ ok: false, error: err.message });
    } finally {
      setSendingPush(false);
    }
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
            {isHi ? 'सुरक्षा ट्रैक व चेकलिस्ट' : 'Safety Track'}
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
            {isHi ? 'संबल सहायक' : 'Quick Q&A'}
          </button>
        </div>
        <span className="feed-badge">{readinessPct}% {isHi ? 'तैयार' : 'READY'}</span>
      </div>

      {/* Sub-Page 1: Scrollable Winding Track Playbook + Family Care */}
      {subTab === 'checklist' && (
        <div className="web-grid-2">
          <StorySceneVisual
            hazard={primaryHazard}
            neighbourhoodName={nbName.split('(')[0].trim()}
            localNote={localNote}
            metricText={metricText}
            lang={lang}
            checkedIds={checkedIds}
            onToggleStep={toggleStep}
            allPhaseSteps={playbook.phases}
          />

          <section className="card">
            <div className="card-head">
              <div className="card-title">
                {isHi ? 'परिवार व समूह सुरक्षा' : 'Who Needs Extra Care Today'}
              </div>
              <Users size={18} color="#F59E0B" />
            </div>

            <div className="card-head" style={{ marginTop: -4 }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                {isHi ? 'तैयारी प्रगति' : 'Track Readiness Progress'}
              </span>
              <span className="feed-badge">{doneCount} / {allSteps.length}</span>
            </div>
            <div className="gauge-track">
              <div
                className="gauge-fill"
                style={{ width: `${Math.max(5, readinessPct)}%`, background: '#10B981' }}
              />
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
              {playbook.vulnerable_groups.map((grp) => (
                <div
                  key={grp.group_en}
                  style={{
                    padding: 15,
                    borderRadius: 14,
                    background: 'var(--bg-subtle)',
                    borderLeft: '4px solid #0D9488',
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: '0.9rem', marginBottom: 4 }}>
                    {isHi ? grp.group_hi : grp.group_en}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    {isHi ? grp.steps_hi : grp.steps_en}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Sub-Page 2: Interactive Emergency Response Flow + SMS Studio */}
      {subTab === 'flow' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <section className="card">
            <div className="card-head">
              <div>
                <div className="card-title">
                  {isHi ? 'आपातकालीन प्रतिक्रिया क्रम (टैप करके चुनें)' : 'Interactive Emergency Response Flow'}
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  {isHi ? 'किसी भी चरण पर क्लिक करके लाइव निर्देश व कार्रवाई देखें।' : 'Tap any step below to inspect live actions and mark it complete.'}
                </p>
              </div>
              <span className="feed-badge">{flowDoneCount} / 4 {isHi ? 'पूर्ण' : 'DONE'}</span>
            </div>

            <div className="flow-diagram">
              {flowSteps.map((step) => {
                const isSelected = activeFlowStep === step.n;
                const isDone = !!completedFlowSteps[step.n];
                return (
                  <button
                    key={step.n}
                    type="button"
                    className={`flow-node flow-node-btn ${isSelected ? 'highlight' : ''} ${isDone ? 'flow-done' : ''}`}
                    onClick={() => setActiveFlowStep(step.n)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                      <span
                        className="flow-step-num"
                        style={{
                          background: isDone ? '#10B981' : isSelected ? '#2563EB' : '#475569',
                        }}
                      >
                        {isDone ? '✓' : step.n}
                      </span>
                      {isSelected && (
                        <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#2563EB' }}>
                          {isHi ? 'सक्रिय' : 'ACTIVE'}
                        </span>
                      )}
                    </div>
                    <strong style={{ fontSize: '0.96rem', color: 'var(--text-dark)' }}>{step.t}</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{step.d}</span>
                  </button>
                );
              })}
            </div>

            {/* Interactive Step Detail Drawer */}
            <div className="flow-detail-drawer">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '0.94rem', color: '#1E3A8A' }}>
                  {isHi ? `चरण ${activeStepObj.n}: ${activeStepObj.t}` : `Step ${activeStepObj.n}: ${activeStepObj.t}`}
                </strong>
                <button
                  type="button"
                  className={`subpage-pill ${completedFlowSteps[activeStepObj.n] ? 'active' : ''}`}
                  onClick={() =>
                    setCompletedFlowSteps((prev) => ({
                      ...prev,
                      [activeStepObj.n]: !prev[activeStepObj.n],
                    }))
                  }
                >
                  <CheckCircle2 size={14} />
                  {completedFlowSteps[activeStepObj.n]
                    ? isHi
                      ? 'पूर्ण हुआ ✓'
                      : 'Completed ✓'
                    : isHi
                    ? 'पूर्ण चिह्नित करें'
                    : 'Mark Step Done'}
                </button>
              </div>

              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-dark)', lineHeight: 1.5 }}>
                {activeStepObj.detail}
              </p>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  type="button"
                  className="hero-primary-btn"
                  onClick={() => {
                    if (activeStepObj.actionFn) {
                      activeStepObj.actionFn();
                    } else if (activeStepObj.navTarget && onNavigate) {
                      onNavigate(activeStepObj.navTarget);
                    }
                  }}
                >
                  {activeStepObj.ctaLabel}
                  <ArrowRight size={14} />
                </button>
                {activeStepObj.n < 4 && (
                  <button
                    type="button"
                    className="hero-secondary-btn"
                    onClick={() => setActiveFlowStep((s) => Math.min(4, s + 1))}
                  >
                    {isHi ? 'अगला चरण →' : 'Next Step →'}
                  </button>
                )}
              </div>
            </div>
          </section>

          <section id="sms-studio-card" className="card">
            <div className="card-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MessageSquareText size={18} color="#2563EB" />
                <span className="card-title">
                  {isHi ? 'इंटरैक्टिव कम-नेटवर्क SMS अलर्ट स्टूडियो' : 'Interactive Low-Bandwidth SMS Studio'}
                </span>
              </div>
              <span className="feed-badge">
                {composedSms.length} / 160 {isHi ? 'अक्षर' : 'chars'} · {smsSegmentCount} SMS
              </span>
            </div>

            {/* Template Mode Pills */}
            <div className="subpage-pills">
              {[
                { id: 'standard', en: 'Standard Alert', hi: 'सामान्य अलर्ट' },
                { id: 'family', en: 'Family & Elderly', hi: 'परिवार व बुजुर्ग' },
                { id: 'bilingual', en: 'EN + हिंदी Compact', hi: 'दोनों भाषाएं' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`subpage-pill ${smsMode === m.id ? 'active' : ''}`}
                  onClick={() => {
                    setSmsMode(m.id);
                    setPushResult(null);
                  }}
                >
                  {isHi ? m.hi : m.en}
                </button>
              ))}
            </div>

            {/* Bright Daylight Phone SMS Bubble Preview */}
            <div className="sms-phone-preview">
              <div className="sms-phone-bar">
                <span>
                  <Smartphone size={13} /> {isHi ? 'संबल ऑफ़लाइन SMS प्रीव्यू' : 'Sambal Offline SMS Fallback'}
                </span>
                <span>{shortNbName}</span>
              </div>
              <div className="sms-bubble-msg">{composedSms}</div>
            </div>

            {/* Optional Note + 100% Free SMS / ntfy.sh Live Push Actions */}
            <form onSubmit={handleSendFreePush} style={{ display: 'grid', gap: 10 }}>
              <div className="web-grid-2" style={{ gap: 10 }}>
                <input
                  type="text"
                  className="input-field"
                  maxLength={55}
                  value={smsNote}
                  onChange={(e) => setSmsNote(e.target.value)}
                  placeholder={
                    isHi ? 'वैकल्पिक नोट जोड़ें (उदा. गेट 2 बंद है)...' : 'Add short local note (e.g. Gate 2 waterlogged)...'
                  }
                />
                <input
                  type="tel"
                  className="input-field"
                  maxLength={14}
                  value={smsPhone}
                  onChange={(e) => setSmsPhone(e.target.value)}
                  placeholder={isHi ? 'फ़ोन SMS नंबर (वैकल्पिक)' : 'Phone number for SMS app (optional)'}
                />
              </div>

              <div className="auth-input-wrap" style={{ minHeight: 40 }}>
                <BellRing size={15} color="#0D9488" />
                <input
                  type="text"
                  maxLength={60}
                  value={ntfyTopic}
                  onChange={(e) => setNtfyTopic(e.target.value)}
                  placeholder={`Free ntfy.sh channel (default: sambal-delhi-${status.neighbourhood.id})`}
                />
                <a
                  href={`https://ntfy.sh/${activeTopic}`}
                  target="_blank"
                  rel="noreferrer"
                  className="quick-chip"
                  style={{ fontSize: '0.72rem', padding: '4px 10px', whiteSpace: 'nowrap' }}
                >
                  {isHi ? 'चैनल खोलें' : 'Subscribe'} <ExternalLink size={11} style={{ verticalAlign: 'middle' }} />
                </a>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <a className="hero-primary-btn" href={smsHref}>
                  <Smartphone size={14} />
                  {isHi ? 'फ़ोन SMS ऐप में खोलें' : 'Open Phone SMS App'}
                </a>
                <button type="submit" className="hero-secondary-btn" disabled={sendingPush}>
                  <Send size={14} color="#059669" />
                  {sendingPush
                    ? isHi
                      ? 'भेज रहे हैं...'
                      : 'Sending...'
                    : isHi
                    ? 'फ्री लाइव पुश भेजें (ntfy.sh)'
                    : 'Send Free Push (ntfy.sh)'}
                </button>
                <a
                  className="hero-secondary-btn"
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Share2 size={14} color="#0D9488" />
                  WhatsApp
                </a>
                <button type="button" className="hero-secondary-btn" onClick={handleCopySms}>
                  <Copy size={14} color="#2563EB" />
                  {smsCopied ? (isHi ? 'कॉपी हो गया ✓' : 'Copied ✓') : isHi ? 'SMS कॉपी करें' : 'Copy SMS'}
                </button>
              </div>
            </form>

            {pushResult && (
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 12,
                  background: pushResult.ok ? '#ECFDF5' : '#FEF2F2',
                  border: `1px solid ${pushResult.ok ? '#A7F3D0' : '#FECACA'}`,
                  color: pushResult.ok ? '#065F46' : '#B91C1C',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                }}
              >
                {pushResult.ok ? (
                  <>
                    {isHi
                      ? `सफलतापूर्वक लाइव अलर्ट भेजा गया → ntfy.sh/${pushResult.topic}`
                      : `Live alert delivered for free → ntfy.sh/${pushResult.topic}`}
                    {' · '}
                    <a
                      href={pushResult.subscribe_url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ textDecoration: 'underline', fontWeight: 800 }}
                    >
                      {isHi ? 'नोटिफिकेशन देखें ↗' : 'View Channel ↗'}
                    </a>
                  </>
                ) : (
                  pushResult.error
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Sub-Page 3: Grounded Q&A */}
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
