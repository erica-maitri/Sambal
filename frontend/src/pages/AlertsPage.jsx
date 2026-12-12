import { useState } from 'react';
import { Bot, MessageSquareText, Send, ShieldCheck, Users } from 'lucide-react';
import { askAssistant } from '../api';

const QUICK_QUESTIONS = [
  {
    en: 'Is it safe to commute now?',
    hi: 'क्या अभी बाहर सफर करना सुरक्षित है?',
  },
  {
    en: 'What if someone has heatstroke?',
    hi: 'लू लगने पर तुरंत क्या करें?',
  },
  {
    en: 'Should I wear a mask outside?',
    hi: 'क्या बाहर मास्क पहनना जरूरी है?',
  },
  {
    en: 'What to carry in emergency kit?',
    hi: 'आपातकालीन किट में क्या रखें?',
  },
];

export default function AlertsPage({ playbookData, status, lang }) {
  const [phase, setPhase] = useState('during');
  const [checkedIds, setCheckedIds] = useState({});
  const [question, setQuestion] = useState('');
  const [answerObj, setAnswerObj] = useState(null);
  const [asking, setAsking] = useState(false);

  const isHi = lang === 'hi';

  if (!playbookData || !status) return null;

  const { playbook, sms_preview_en, sms_preview_hi } = playbookData;
  const steps = playbook.phases[phase] || [];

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
    <div className="web-grid-equal">
      {/* Left Column: Playbook + SMS Preview */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <section className="card">
          <div className="badge-row" style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={19} color="#12B8A6" />
              <strong>{isHi ? 'चरण-दर-चरण सुरक्षा गाइड' : 'Step-by-Step Action Playbook'}</strong>
            </div>
            <span className="feed-badge">{playbook.primary_hazard.toUpperCase()}</span>
          </div>

          <div className="tab-row" style={{ marginBottom: 14 }}>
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

          <div className="action-list">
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
                    fontSize: '0.95rem',
                    textDecoration: checkedIds[step.id] ? 'line-through' : 'none',
                    opacity: checkedIds[step.id] ? 0.6 : 1,
                  }}
                >
                  {isHi ? step.text_hi : step.text_en}
                </span>
              </label>
            ))}
          </div>
        </section>

        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <MessageSquareText size={18} color="#38BDF8" />
            <strong>
              {isHi ? 'कम नेटवर्क / एसएमएस अलर्ट प्रारूप' : 'Low-Bandwidth SMS Alert Preview'}
            </strong>
          </div>
          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: '#08101d',
              border: '1px dashed rgba(255,255,255,0.22)',
              fontFamily: 'monospace',
              fontSize: '0.85rem',
              color: '#6EF3E4',
            }}
          >
            {isHi ? sms_preview_hi : sms_preview_en}
          </div>
        </section>
      </div>

      {/* Right Column: Grounded Assistant + Vulnerable Groups */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <section className="card" style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Bot size={19} color="#12B8A6" />
            <strong>
              {isHi ? 'संबल सहायक (तुरंत सवाल पूछें)' : 'Sambal Assistant (Grounded Advice)'}
            </strong>
          </div>

          <div className="chip-scroll">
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
            style={{ display: 'flex', gap: 8 }}
          >
            <input
              className="input-field"
              type="text"
              placeholder={
                isHi ? 'अपना सवाल लिखें...' : 'Ask about heat, air, flood or commute...'
              }
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <button
              type="submit"
              className="call-pill"
              disabled={asking}
              style={{ border: 'none', cursor: 'pointer' }}
            >
              <Send size={16} />
            </button>
          </form>

          {answerObj && (
            <div
              style={{
                padding: 14,
                borderRadius: 14,
                background: 'var(--bg-card-elevated)',
                border: '1px solid rgba(18, 184, 166, 0.4)',
                display: 'grid',
                gap: 6,
              }}
            >
              <p style={{ fontSize: '0.96rem' }}>{answerObj.answer}</p>
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                {isHi ? answerObj.disclaimer_hi : answerObj.disclaimer_en}
              </span>
            </div>
          )}
        </section>

        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Users size={19} color="#F4B942" />
            <strong>
              {isHi ? 'संवेदनशील समूहों के लिए सुरक्षा' : 'Care for Children, Elderly & Workers'}
            </strong>
          </div>
          <div className="action-list">
            {playbook.vulnerable_groups.map((grp) => (
              <div key={grp.group_en} className="action-card normal">
                <div>
                  <div className="action-title">{isHi ? grp.group_hi : grp.group_en}</div>
                  <div className="action-detail">{isHi ? grp.steps_hi : grp.steps_en}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
