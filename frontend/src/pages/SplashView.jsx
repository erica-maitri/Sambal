import { ArrowRight, Languages, ShieldAlert } from 'lucide-react';
import SambalMascot from '../components/SambalMascot';

export default function SplashView({
  neighbourhoods,
  neighbourhoodId,
  onSelectNeighbourhood,
  lang,
  onToggleLang,
  onEnter,
}) {
  const isHi = lang === 'hi';

  return (
    <div className="splash-screen">
      <div className="splash-card">
        {/* Left Nature Guardian Visual Panel */}
        <div className="splash-visual">
          <div style={{ borderRadius: 34, overflow: 'hidden', boxShadow: '0 22px 46px rgba(0,0,0,0.22)' }}>
            <SambalMascot size={240} risk="low" />
          </div>
          <div className="splash-pill-float">
            {isHi ? 'प्रकृति मित्र · लाइव ओपन-डेटा चेतावनी' : 'Prakriti Mitra · Live Open-Data Warning'}
          </div>
        </div>

        {/* Right Clean Onboarding Panel */}
        <div className="splash-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="splash-kicker">
              <ShieldAlert size={14} />
              {isHi ? 'संबल · दिल्ली पायलट' : 'Sambal · Delhi Pilot'}
            </span>
            <button type="button" className="quick-chip" onClick={onToggleLang}>
              <Languages size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />
              EN / हिं
            </button>
          </div>

          <div>
            <h1 className="splash-title">
              {isHi ? 'संकट से पहले स्पष्ट कदम।' : 'Clear Decisions Before Climate Risk Hits.'}
            </h1>
            <p className="splash-sub" style={{ marginTop: 10 }}>
              {isHi
                ? 'गर्मी, वायु गुणवत्ता और बाढ़ के खुले डेटा को सरल कार्रवाई, मैप पिन और मदद में बदलें।'
                : 'Fusing live heat, AQI, and flood feeds into simple neighbourhood actions, map pins, and verified help.'}
            </p>
          </div>

          <div className="splash-mini-grid">
            <div className="splash-mini-chip" style={{ background: '#FEF3C7', color: '#92400E' }}>
              {isHi ? 'लू चेतावनी' : 'Heat Alerts'}
            </div>
            <div className="splash-mini-chip" style={{ background: '#EFF6FF', color: '#1E40AF' }}>
              {isHi ? 'वायु व बाढ़' : 'AQI & Flood'}
            </div>
            <div className="splash-mini-chip" style={{ background: '#D1FAE5', color: '#065F46' }}>
              {isHi ? 'समुदाय मदद' : 'Community Aid'}
            </div>
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            <label
              htmlFor="splash-area"
              style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}
            >
              {isHi ? 'अपना दिल्ली क्षेत्र चुनें' : 'Choose Your Delhi Neighbourhood'}
            </label>
            <select
              id="splash-area"
              className="input-field"
              value={neighbourhoodId}
              onChange={(e) => onSelectNeighbourhood(e.target.value)}
            >
              {neighbourhoods.map((nb) => (
                <option key={nb.id} value={nb.id}>
                  {isHi ? nb.name_hi : nb.name_en}
                </option>
              ))}
            </select>
          </div>

          <button type="button" className="splash-cta" onClick={onEnter}>
            <span>{isHi ? 'डैशबोर्ड खोलें' : 'Get Started'}</span>
            <ArrowRight size={19} />
          </button>
        </div>
      </div>
    </div>
  );
}
