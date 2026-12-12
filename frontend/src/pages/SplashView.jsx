import { ArrowRight, Languages, LogOut, ShieldAlert, UserCheck } from 'lucide-react';

export default function SplashView({
  neighbourhoods,
  neighbourhoodId,
  onSelectNeighbourhood,
  lang,
  onToggleLang,
  user,
  onSignOut,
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
          <div className="splash-pill-float" style={{ textAlign: 'center' }}>
            {isHi
              ? 'लाइव ओपन डेटा · स्थानीय अलर्ट · त्वरित कार्रवाई'
              : 'Live Open Data · Hyperlocal Alerts · Rapid Action'}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 10 }}>
            <span className="feed-badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF' }}>
              {isHi ? 'गर्मी · AQI · बाढ़' : 'Heat · AQI · Flood'}
            </span>
            <span className="feed-badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF' }}>
              {isHi ? '1077 / 112 मदद' : '1077 / 112 SOS'}
            </span>
            <span className="feed-badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF' }}>
              EN / हिंदी
            </span>
          </div>
        </div>

        {/* Right Clean Onboarding Panel */}
        <div className="splash-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="splash-kicker">
              <ShieldAlert size={14} />
              {isHi ? 'संबल · दिल्ली पायलट' : 'Sambal · Delhi Pilot'}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {user && (
                <button type="button" className="quick-chip" onClick={onSignOut} title={isHi ? 'खाता बदलें' : 'Switch Account'}>
                  <UserCheck size={13} color="#059669" style={{ marginRight: 4, verticalAlign: 'middle' }} />
                  {user.full_name?.split(' ')[0] || 'Guest'}
                  <LogOut size={12} color="#64748B" style={{ marginLeft: 6, verticalAlign: 'middle' }} />
                </button>
              )}
              <button type="button" className="quick-chip" onClick={onToggleLang}>
                <Languages size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                EN / हिं
              </button>
            </div>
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
