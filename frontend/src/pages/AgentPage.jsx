import { useState } from 'react';
import { Bot, Send, ShieldCheck, Volume2 } from 'lucide-react';
import { askAssistant } from '../api';
import SambalMascot from '../components/SambalMascot';

const QUICK_QUESTIONS = [
  { en: 'Is it safe to commute now?', hi: 'क्या अभी बाहर सफर करना सुरक्षित है?' },
  { en: 'What if someone has heatstroke?', hi: 'लू लगने पर तुरंत क्या करें?' },
  { en: 'Should I wear a mask outside?', hi: 'क्या बाहर मास्क पहनना जरूरी है?' },
  { en: 'Is there any flood risk in my area?', hi: 'क्या मेरे क्षेत्र में बाढ़ का खतरा है?' },
  { en: 'What to carry in emergency kit?', hi: 'आपातकालीन किट में क्या रखें?' },
];

export default function AgentPage({ status, lang }) {
  const isHi = lang === 'hi';
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'agent',
      text: isHi
        ? `नमस्ते! मैं संबल मित्र एजेंट हूँ। ${status?.neighbourhood?.name_hi || 'दिल्ली'} के लाइव मौसम, AQI और बाढ़ डेटा के आधार पर कोई भी सवाल पूछें।`
        : `Namaste! I am your Sambal Decision Agent. Ask me anything grounded in live Heat, AQI, and Flood data for ${status?.neighbourhood?.name_en || 'Delhi'}.`,
    },
  ]);

  if (!status) return null;

  const handleAsk = async (qText) => {
    const query = (qText ?? question).trim();
    if (!query || asking) return;
    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    if (!qText) setQuestion('');
    setAsking(true);
    try {
      const res = await askAssistant({
        neighbourhood_id: status.neighbourhood.id,
        question: query,
        scenario: status.scenario,
        lang,
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'agent',
          text: res.answer,
          disclaimer: isHi ? res.disclaimer_hi : res.disclaimer_en,
        },
      ]);
    } finally {
      setAsking(false);
    }
  };

  const speakText = (text) => {
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = isHi ? 'hi-IN' : 'en-IN';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

  return (
    <section className="card" style={{ minHeight: 540, justifyContent: 'space-between' }}>
      <div style={{ display: 'grid', gap: 14 }}>
        <div className="card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ borderRadius: 14, overflow: 'hidden' }}>
              <SambalMascot size={46} risk={status.overall_risk} />
            </div>
            <div>
              <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Bot size={17} color="#059669" />
                {isHi ? 'संबल निर्णय एजेंट' : 'Sambal Decision Agent'}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {isHi ? 'लाइव डेटा और सुरक्षा नियमों पर आधारित' : 'Grounded in live Open-Meteo & threshold rules'}
              </div>
            </div>
          </div>

          <span className="verified-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <ShieldCheck size={12} />
            {status.neighbourhood.id.toUpperCase()} · {status.overall_risk.toUpperCase()}
          </span>
        </div>

        {/* Quick Questions */}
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

        {/* Chat Thread */}
        <div className="agent-chat-box">
          {messages.map((m, idx) => (
            <div key={idx} className={`agent-msg ${m.role}`}>
              <p style={{ fontSize: '0.92rem' }}>{m.text}</p>
              {m.disclaimer && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 6 }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{m.disclaimer}</span>
                  <button
                    type="button"
                    className="quick-chip"
                    onClick={() => speakText(m.text)}
                    style={{ padding: '2px 8px', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    <Volume2 size={12} />
                    {isHi ? 'सुनें' : 'Listen'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk();
        }}
        style={{ display: 'flex', gap: 10, paddingTop: 8 }}
      >
        <input
          className="input-field"
          type="text"
          placeholder={isHi ? 'गर्मी, हवा, बाढ़ या सफर के बारे में पूछें...' : 'Ask about heat, AQI, flooding, or safety...'}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button type="submit" className="big-btn" disabled={asking}>
          <Send size={16} />
          <span>{isHi ? 'पूछें' : 'Ask'}</span>
        </button>
      </form>
    </section>
  );
}
