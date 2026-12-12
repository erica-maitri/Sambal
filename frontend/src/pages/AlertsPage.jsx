import { useState } from 'react';
import {
  Bot,
  CheckSquare,
  GitBranch,
  MessageSquareText,
  Send,
  Users,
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
  const [phase, setPhase] = useState('during');
  const [checkedIds, setCheckedIds] = useState({});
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
            {isHi ? 'तैयारी बार व गाइड' : 'Readiness & Checklist'}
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

      {/* Sub-Page 1: Visual Readiness Bar + Checklist */}
      {subTab === 'checklist' && (
        <div className="web-grid-2">
          <section className="card">
            <div className="card-head">
              <div className="card-title">
                {isHi ? 'आपकी तैयारी प्रगति' : 'Household Readiness Progress'}
              </div>
              <span className="feed-badge">{readinessPct}%</span>
            </div>

            <div className="gauge-track">
              <div
                className="gauge-fill"
                style={{ width: `${Math.max(5, readinessPct)}%`, background: '#10B981' }}
              />
            </div>

            <div className="tab-row">
              {[
                { id: 'before', en: 'Before', hi: 'पहले' },
                { id: 'during', en: 'During', hi: 'दौरान' },
                { id: 'after', en: 'After', hi: 'बाद में' },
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

            <div style={{ display: 'grid', gap: 10 }}>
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
                      fontSize: '0.92rem',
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
                {isHi ? 'संवेदनशील समूहों की सुरक्षा' : 'Care for Vulnerable Groups'}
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
                    borderLeft: '4px solid #2563EB',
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
