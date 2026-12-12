import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Languages,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import { loginUser, registerUser } from '../api';

const ROLE_OPTIONS = [
  { id: 'citizen', en: 'Citizen', hi: 'नागरिक' },
  { id: 'volunteer', en: 'Volunteer', hi: 'स्वयंसेवक' },
  { id: 'coordinator', en: 'Ward Responder', hi: 'वार्ड समन्वयक' },
];

export default function AuthView({
  neighbourhoods,
  neighbourhoodId,
  onSelectNeighbourhood,
  lang,
  onToggleLang,
  onAuthenticated,
  onContinueGuest,
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('citizen');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isHi = lang === 'hi';

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
  };

  const fillDemoAccount = () => {
    setMode('login');
    setIdentifier('citizen@sambal.in');
    setPassword('sambal123');
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!identifier.trim() || password.length < 6) {
      setErrorMsg(
        isHi
          ? 'कृपया वैध ईमेल/मोबाइल और कम से कम 6 अक्षरों का पासवर्ड दर्ज करें।'
          : 'Enter a valid email/mobile and a password of at least 6 characters.'
      );
      return;
    }

    if (mode === 'register') {
      if (fullName.trim().length < 2) {
        setErrorMsg(isHi ? 'कृपया अपना पूरा नाम लिखें।' : 'Please enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg(
          isHi ? 'दोनों पासवर्ड मेल नहीं खा रहे हैं।' : 'Passwords do not match. Please re-check.'
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const res =
        mode === 'login'
          ? await loginUser({ identifier: identifier.trim(), password })
          : await registerUser({
              full_name: fullName.trim(),
              identifier: identifier.trim(),
              password,
              role,
              neighbourhood_id: neighbourhoodId || 'ito',
            });

      if (res.user?.neighbourhood_id) {
        onSelectNeighbourhood(res.user.neighbourhood_id);
      }
      onAuthenticated(res);
    } catch (err) {
      setErrorMsg(
        err.message ||
          (isHi
            ? 'प्रमाणीकरण विफल रहा। कृपया पुनः प्रयास करें।'
            : 'Authentication failed. Check your credentials and backend server.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="splash-screen">
      <div className="auth-card">
        {/* Left Visual Trust Column */}
        <div className="auth-visual">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-3d-emblem" style={{ width: 42, height: 42 }}>
              <ShieldCheck size={22} color="#FFFFFF" />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.01em' }}>
                संबल · Sambal
              </div>
              <div style={{ fontSize: '0.76rem', opacity: 0.9 }}>
                {isHi ? 'दिल्ली जलवायु व आपदा सुरक्षा' : 'Delhi Climate & Disaster Resilience'}
              </div>
            </div>
          </div>

          <img
            src="/images/sambal-hero.jpg"
            alt="Sambal neighbourhood resilience"
            className="auth-hero-img"
          />

          <div className="auth-visual-copy">
            <h2>
              {isHi
                ? 'आपके मोहल्ले के लिए स्मार्ट प्रारंभिक चेतावनी'
                : 'Hyperlocal Early Warnings, Personalized to Your Area'}
            </h2>
            <ul className="auth-trust-list">
              <li>
                <CheckCircle2 size={15} />
                {isHi
                  ? 'गर्मी, AQI व बाढ़ का लाइव ओपन डेटा'
                  : 'Live Open-Meteo Weather, AQI & GloFAS Flood Risk'}
              </li>
              <li>
                <CheckCircle2 size={15} />
                {isHi
                  ? 'पड़ोस पिन और 160-अक्षर SMS अलर्ट'
                  : 'Community Help Pins & 160-Char Low-Network SMS'}
              </li>
              <li>
                <CheckCircle2 size={15} />
                {isHi
                  ? '1077 / 112 आपातकालीन सहायता तैयार'
                  : 'Verified 1077 / 112 Delhi SOS & Shelters'}
              </li>
            </ul>
          </div>
        </div>

        {/* Right Clean Login / Register Form Column */}
        <div className="auth-form-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span className="splash-kicker">
              <Sparkles size={13} />
              {isHi ? 'चरण 1 · खाता प्रवेश' : 'Step 1 · Account Access'}
            </span>
            <button type="button" className="quick-chip" onClick={onToggleLang}>
              <Languages size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />
              EN / हिं
            </button>
          </div>

          <div>
            <h1 className="auth-heading">
              {mode === 'login'
                ? isHi
                  ? 'संबल में लॉग इन करें'
                  : 'Sign in to Sambal'
                : isHi
                ? 'नया संबल खाता बनाएं'
                : 'Create your Sambal account'}
            </h1>
            <p className="auth-subheading">
              {mode === 'login'
                ? isHi
                  ? 'अपने क्षेत्र की सुरक्षा चेतावनी व सामुदायिक मदद देखने के लिए आगे बढ़ें।'
                  : 'Access your neighbourhood alerts, emergency flow, and community map.'
                : isHi
                ? 'अपना दिल्ली ज़ोन और भूमिका चुनें ताकि आपको सही अलर्ट मिलें।'
                : 'Register your Delhi neighbourhood and role for tailored resilience guidance.'}
            </p>
          </div>

          {/* Login / Register Segmented Tabs */}
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              {isHi ? 'लॉग इन' : 'Sign In'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              {isHi ? 'नया खाता (रजिस्टर)' : 'Register'}
            </button>
          </div>

          {errorMsg && (
            <div className="auth-error-box" role="alert">
              {errorMsg}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="auth-field-group">
                <label className="auth-label" htmlFor="auth-name">
                  {isHi ? 'पूरा नाम' : 'Full Name'}
                </label>
                <div className="auth-input-wrap">
                  <User size={16} color="#64748B" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    placeholder={isHi ? 'उदा. आरव शर्मा' : 'e.g. Aarav Sharma'}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="auth-field-group">
              <label className="auth-label" htmlFor="auth-identifier">
                {isHi ? 'ईमेल या मोबाइल नंबर' : 'Email or Mobile Number'}
              </label>
              <div className="auth-input-wrap">
                <Mail size={16} color="#64748B" />
                <input
                  id="auth-identifier"
                  type="text"
                  required
                  placeholder={isHi ? 'citizen@sambal.in या 98XXXXXXXX' : 'citizen@sambal.in or 98XXXXXXXX'}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </div>
            </div>

            {mode === 'register' && (
              <>
                <div className="auth-field-group">
                  <label className="auth-label" htmlFor="auth-zone">
                    {isHi ? 'दिल्ली क्षेत्र चुनें' : 'Home Delhi Zone'}
                  </label>
                  <div className="auth-input-wrap">
                    <MapPin size={16} color="#2563EB" />
                    <select
                      id="auth-zone"
                      value={neighbourhoodId}
                      onChange={(e) => onSelectNeighbourhood(e.target.value)}
                    >
                      {(neighbourhoods.length
                        ? neighbourhoods
                        : [
                            { id: 'ito', name_en: 'ITO (Central Delhi)', name_hi: 'आईटीओ (मध्य दिल्ली)' },
                            { id: 'anand-vihar', name_en: 'Anand Vihar (East Delhi)', name_hi: 'आनंद विहार (पूर्वी दिल्ली)' },
                            { id: 'dwarka', name_en: 'Dwarka (South West)', name_hi: 'द्वारका (दक्षिण पश्चिम)' },
                            { id: 'rohini', name_en: 'Rohini (North West)', name_hi: 'रोहिणी (उत्तर पश्चिम)' },
                            { id: 'okhla', name_en: 'Okhla (South East)', name_hi: 'ओखला (दक्षिण पूर्व)' },
                          ]
                      ).map((nb) => (
                        <option key={nb.id} value={nb.id}>
                          {isHi ? nb.name_hi : nb.name_en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="auth-field-group">
                  <span className="auth-label">{isHi ? 'आपकी भूमिका' : 'Account Role'}</span>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {ROLE_OPTIONS.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        className={`subpage-pill ${role === r.id ? 'active' : ''}`}
                        onClick={() => setRole(r.id)}
                      >
                        {isHi ? r.hi : r.en}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="auth-field-group">
              <label className="auth-label" htmlFor="auth-password">
                {isHi ? 'पासवर्ड (कम से कम 6 अक्षर)' : 'Password (min 6 characters)'}
              </label>
              <div className="auth-input-wrap">
                <Lock size={16} color="#64748B" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div className="auth-field-group">
                <label className="auth-label" htmlFor="auth-confirm">
                  {isHi ? 'पासवर्ड की पुष्टि करें' : 'Confirm Password'}
                </label>
                <div className="auth-input-wrap">
                  <Lock size={16} color="#64748B" />
                  <input
                    id="auth-confirm"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>
            )}

            <button type="submit" className="splash-cta" disabled={submitting} style={{ marginTop: 4 }}>
              {mode === 'register' && <UserPlus size={18} />}
              <span>
                {submitting
                  ? isHi
                    ? 'प्रतीक्षा करें...'
                    : 'Please wait...'
                  : mode === 'login'
                  ? isHi
                    ? 'लॉग इन करें व आगे बढ़ें'
                    : 'Sign In & Continue'
                  : isHi
                  ? 'खाता बनाएं व आगे बढ़ें'
                  : 'Create Account & Continue'}
              </span>
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="auth-footer-actions">
            {mode === 'login' && (
              <button type="button" className="quick-chip" onClick={fillDemoAccount}>
                {isHi ? 'डेमो खाता भरें (citizen@sambal.in)' : 'Use Demo Citizen (citizen@sambal.in)'}
              </button>
            )}
            <button type="button" className="auth-guest-link" onClick={onContinueGuest}>
              {isHi
                ? 'आपातकालीन अतिथि के रूप में जारी रखें →'
                : 'Continue as Guest (Emergency Access) →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
