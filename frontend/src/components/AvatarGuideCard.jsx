import { ArrowRight, ChevronLeft, Compass, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';

const GUIDE_STEPS = [
  {
    page: 'home',
    title_en: 'Step 1: Neighbourhood Risk',
    title_hi: 'चरण 1: क्षेत्र का जोखिम',
    msg_en:
      'See live heat, AQI & flood risk fused into clear daily actions—plus WhatsApp sharing.',
    msg_hi:
      'गर्मी, हवा और बाढ़ के जोखिम को सीधे सरल दैनिक कदमों में देखें।',
    nextLabel_en: 'Next: Live Map',
    nextLabel_hi: 'अगला: लाइव मैप',
    nextPage: 'map',
  },
  {
    page: 'map',
    title_en: 'Step 2: Live Map & Pins',
    title_hi: 'चरण 2: लाइव मैप और पिन',
    msg_en:
      'Tap "Use My GPS" to find your zone, or post waterlogging reports & water offers.',
    msg_hi:
      '"मेरा GPS" दबाकर अपना क्षेत्र चुनें या जलभराव रिपोर्ट और मदद पिन करें।',
    nextLabel_en: 'Next: Playbook',
    nextLabel_hi: 'अगला: सुरक्षा गाइड',
    nextPage: 'alerts',
  },
  {
    page: 'alerts',
    title_en: 'Step 3: Safety Playbook',
    title_hi: 'चरण 3: सुरक्षा गाइड',
    msg_en:
      'Track your Before/During/After readiness progress bar and vulnerable group care tips.',
    msg_hi:
      'अपनी तैयारी जाँच सूची पूरी करें और बच्चों व बुजुर्गों के लिए सुरक्षा कदम देखें।',
    nextLabel_en: 'Next: Sambal Agent',
    nextLabel_hi: 'अगला: संबल एजेंट',
    nextPage: 'agent',
  },
  {
    page: 'agent',
    title_en: 'Step 4: Sambal Agent',
    title_hi: 'चरण 4: संबल एजेंट',
    msg_en:
      'Ask anything about today’s heat, air quality, flooding, or commute safety.',
    msg_hi:
      'आज की गर्मी, हवा, बाढ़ या सफर की सुरक्षा के बारे में कोई भी सवाल पूछें।',
    nextLabel_en: 'Next: Safety Flow',
    nextLabel_hi: 'अगला: सुरक्षा प्रवाह',
    nextPage: 'flow',
  },
  {
    page: 'flow',
    title_en: 'Step 5: Safety Flowchart',
    title_hi: 'चरण 5: सुरक्षा फ़्लोचार्ट',
    msg_en:
      'Follow the step-by-step citizen flowchart from live conditions to your safest action.',
    msg_hi:
      'मौजूदा स्थिति से लेकर सबसे सुरक्षित कदम तक का आसान फ़्लोचार्ट देखें।',
    nextLabel_en: 'Next: Helplines',
    nextLabel_hi: 'अगला: हेल्पलाइन',
    nextPage: 'resources',
  },
  {
    page: 'resources',
    title_en: 'Step 6: Helplines & Kit',
    title_hi: 'चरण 6: हेल्पलाइन और किट',
    msg_en:
      'One tap dials verified Delhi numbers (1077, 112) and tracks your grab-bag kit.',
    msg_hi:
      'एक टैप से 1077 व 112 पर कॉल करें और अपनी इमरजेंसी किट चेकलिस्ट तैयार रखें।',
    nextLabel_en: 'Finish Tour',
    nextLabel_hi: 'टूर पूरा करें',
    nextPage: 'home',
  },
];

export default function AvatarGuideCard({
  currentPage,
  lang,
  onNavigate,
  tourActive,
  onStopTour,
}) {
  const [speaking, setSpeaking] = useState(false);
  const isHi = lang === 'hi';

  const idx = Math.max(
    0,
    GUIDE_STEPS.findIndex((s) => s.page === currentPage)
  );
  const step = GUIDE_STEPS[idx];
  const prevStep = GUIDE_STEPS[(idx - 1 + GUIDE_STEPS.length) % GUIDE_STEPS.length];
  const progressPct = Math.round(((idx + 1) / GUIDE_STEPS.length) * 100);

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
    <section className={`guide-avatar-card ${tourActive ? 'tour-highlight' : ''}`}>
      <div className="guide-avatar-top">
        <div className="guide-3d-badge">
          <Compass size={22} color="#FFFFFF" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#059669', textTransform: 'uppercase' }}>
            {isHi ? 'त्वरित गाइड' : 'Quick Walkthrough'} · {idx + 1}/{GUIDE_STEPS.length}
          </div>
          <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>
            {isHi ? step.title_hi : step.title_en}
          </div>
        </div>
        {tourActive && (
          <button
            type="button"
            className="quick-chip"
            style={{ fontSize: '0.7rem', padding: '2px 8px' }}
            onClick={onStopTour}
          >
            {isHi ? 'बंद' : 'Exit'}
          </button>
        )}
      </div>

      <div className="gauge-track" style={{ height: 6 }}>
        <div className="gauge-fill" style={{ width: `${progressPct}%`, background: '#10B981' }} />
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
          {speaking ? <VolumeX size={13} /> : <Volume2 size={13} color="#059669" />}
          {speaking ? (isHi ? 'रोकें' : 'Stop') : isHi ? 'सुनें' : 'Speak'}
        </button>

        <button
          type="button"
          className="guide-next-btn"
          onClick={() => {
            if (idx === GUIDE_STEPS.length - 1 && tourActive && onStopTour) {
              onStopTour();
            }
            onNavigate(step.nextPage);
          }}
        >
          <span>{isHi ? step.nextLabel_hi : step.nextLabel_en}</span>
          <ArrowRight size={13} />
        </button>
      </div>
    </section>
  );
}
