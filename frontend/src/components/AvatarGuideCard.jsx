import { ArrowRight, ChevronLeft, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import SambalMascot from './SambalMascot';

const GUIDE_STEPS = [
  {
    page: 'home',
    title_en: 'Step 1: Neighbourhood Risk',
    title_hi: 'चरण 1: क्षेत्र का जोखिम',
    msg_en:
      'Namaste! I am Sambal Mitra. Here you see live heat, air & flood risk fused into clear steps—no clutter.',
    msg_hi:
      'नमस्ते! मैं संबल मित्र हूँ। यहाँ गर्मी, हवा और बाढ़ के जोखिम सीधे सरल कदमों में दिखते हैं।',
    nextLabel_en: 'Next: Live Map',
    nextLabel_hi: 'अगला: लाइव मैप',
    nextPage: 'map',
  },
  {
    page: 'map',
    title_en: 'Step 2: Live Map & Pins',
    title_hi: 'चरण 2: लाइव मैप और पिन',
    msg_en:
      'Tap "Use My GPS" to find your zone, or switch to "Post Pin" to report waterlogging or offer water & shade!',
    msg_hi:
      '"मेरा GPS" दबाकर अपना क्षेत्र चुनें, या "पिन जोड़ें" से जलभराव रिपोर्ट करें या मदद साझा करें!',
    nextLabel_en: 'Next: Playbook',
    nextLabel_hi: 'अगला: सुरक्षा गाइड',
    nextPage: 'alerts',
  },
  {
    page: 'alerts',
    title_en: 'Step 3: Playbook & Q&A',
    title_hi: 'चरण 3: गाइड और सवाल',
    msg_en:
      'Track your Before/During/After readiness bar and ask me quick safety questions anytime!',
    msg_hi:
      'अपनी तैयारी जाँच सूची पूरी करें और सुरक्षा से जुड़े कोई भी सवाल पूछें!',
    nextLabel_en: 'Next: Flow & Logic',
    nextLabel_hi: 'अगला: निर्णय प्रवाह',
    nextPage: 'flow',
  },
  {
    page: 'flow',
    title_en: 'Step 4: Open-Data Flow',
    title_hi: 'चरण 4: डेटा प्रवाह',
    msg_en:
      'See exactly how Open-Meteo live data turns into transparent thresholds and citizen alerts.',
    msg_hi:
      'देखें कि लाइव ओपन डेटा कैसे पारदर्शी नियमों और अलर्ट में बदलता है।',
    nextLabel_en: 'Next: Helplines',
    nextLabel_hi: 'अगला: हेल्पलाइन',
    nextPage: 'resources',
  },
  {
    page: 'resources',
    title_en: 'Step 5: Helplines & Kit',
    title_hi: 'चरण 5: हेल्पलाइन और किट',
    msg_en:
      'One tap calls verified Delhi numbers (1077, 112) and saves your emergency grab-bag checklist!',
    msg_hi:
      'एक टैप से 1077 व 112 पर कॉल करें और अपनी इमरजेंसी किट चेकलिस्ट तैयार रखें!',
    nextLabel_en: 'Back to Overview',
    nextLabel_hi: 'मुख्य पृष्ठ पर जाएं',
    nextPage: 'home',
  },
];

export default function AvatarGuideCard({ currentPage, lang, onNavigate }) {
  const [speaking, setSpeaking] = useState(false);
  const isHi = lang === 'hi';

  const idx = Math.max(
    0,
    GUIDE_STEPS.findIndex((s) => s.page === currentPage)
  );
  const step = GUIDE_STEPS[idx];
  const prevStep = GUIDE_STEPS[(idx - 1 + GUIDE_STEPS.length) % GUIDE_STEPS.length];

  const msg = isHi ? step.msg_hi : step.msg_en;

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(msg);
    u.lang = isHi ? 'hi-IN' : 'en-IN';
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  return (
    <section className="guide-avatar-card">
      <div className="guide-avatar-top">
        <div className="guide-avatar-img" style={{ overflow: 'hidden', borderRadius: 14 }}>
          <SambalMascot size={44} />
        </div>
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#0284C7', textTransform: 'uppercase' }}>
            {isHi ? 'संबल मित्र गाइड' : 'Sambal Mitra Guide'} · {idx + 1}/{GUIDE_STEPS.length}
          </div>
          <div style={{ fontWeight: 800, fontSize: '0.94rem' }}>
            {isHi ? step.title_hi : step.title_en}
          </div>
        </div>
      </div>

      <p className="guide-speech">{msg}</p>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
        <button
          type="button"
          className="quick-chip"
          onClick={() => onNavigate(prevStep.page)}
          title="Previous"
          style={{ padding: '4px 9px' }}
        >
          <ChevronLeft size={14} />
        </button>

        <button
          type="button"
          className="quick-chip"
          onClick={handleSpeak}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
        >
          {speaking ? <VolumeX size={13} /> : <Volume2 size={13} color="#2563EB" />}
          {speaking ? (isHi ? 'रोकें' : 'Stop') : isHi ? 'सुनें' : 'Speak'}
        </button>

        <button
          type="button"
          className="guide-next-btn"
          onClick={() => onNavigate(step.nextPage)}
        >
          <span>{isHi ? step.nextLabel_hi : step.nextLabel_en}</span>
          <ArrowRight size={13} />
        </button>
      </div>
    </section>
  );
}
