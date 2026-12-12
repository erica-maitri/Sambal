import { ArrowRight, Languages, ShieldAlert } from 'lucide-react';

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
        {/* Left 3D Isometric Resilience Artwork */}
        <div className="splash-visual">
          <img
            src="/images/sambal-hero.jpg"
            alt="Sambal 3D climate resilience illustration"
            className="splash-img splash-img-3d"
          />
          <div className="splash-pill-float" style={{ textAlign: 'center', maxWidth: 340 }}>
            {isHi
              ? 'लाइव ओपन-डेटा प्रारंभिक चेतावनी · गर्मी, वायु व बाढ़ अलर्ट · सामुदायिक सहायता'
              : 'Live Open-Data Early Warning · Heat, AQI & Flood Alerts · Neighbourhood Action & Community Aid'}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 10 }}>
            <span className="feed-badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF' }}>
              {isHi ? '100% मुफ्त ओपन डेटा' : 'Zero-Key Open Feeds'}
            </span>
            <span className="feed-badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF' }}>
              {isHi ? '1077 / 112 त्वरित कॉल' : '1077 / 112 SOS Ready'}
            </span>
            <span className="feed-badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF' }}>
              {isHi ? 'EN / हिंदी सहायता' : 'EN / हिंदी Bilingual'}
            </span>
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
