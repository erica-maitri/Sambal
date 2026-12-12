import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  Bot,
  CheckSquare,
  Compass,
  Flame,
  GitBranch,
  Home,
  Languages,
  LogOut,
  Map,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wind,
} from 'lucide-react';
import {
  fetchNeighbourhoods,
  fetchPlaybook,
  fetchReports,
  fetchResources,
  fetchStatus,
  logoutUser,
} from './api';
import AuthView from './pages/AuthView';
import SplashView from './pages/SplashView';
import HomePage from './pages/HomePage';
import MapPage from './pages/MapPage';
import AlertsPage from './pages/AlertsPage';
import AgentPage from './pages/AgentPage';
import ResourcesPage from './pages/ResourcesPage';
import DecisionFlowchart from './components/DecisionFlowchart';
import RightRail from './components/RightRail';

function loadSavedAuth() {
  try {
    const raw = localStorage.getItem('sambal_auth');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [authSession, setAuthSession] = useState(() => loadSavedAuth());
  const [showSplash, setShowSplash] = useState(true);
  const [page, setPage] = useState('home');
  const [mapInitialTab, setMapInitialTab] = useState('map');
  const [tourActive, setTourActive] = useState(false);

  const [lang, setLang] = useState('en');
  const [neighbourhoodId, setNeighbourhoodId] = useState(
    () => loadSavedAuth()?.user?.neighbourhood_id || 'ito'
  );
  const [scenario, setScenario] = useState('live');

  const [neighbourhoods, setNeighbourhoods] = useState([]);
  const [status, setStatus] = useState(null);
  const [playbookData, setPlaybookData] = useState(null);
  const [reports, setReports] = useState([]);
  const [resourcesData, setResourcesData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchNeighbourhoods()
      .then((res) => setNeighbourhoods(res.neighbourhoods || []))
      .catch(() => setError('Could not reach Sambal backend API on port 8000.'));
  }, []);

  const loadAreaData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statusRes, playbookRes, reportsRes, resourcesRes] = await Promise.all([
        fetchStatus(neighbourhoodId, scenario),
        fetchPlaybook(neighbourhoodId, scenario),
        fetchReports(),
        fetchResources(neighbourhoodId),
      ]);
      setStatus(statusRes);
      setPlaybookData(playbookRes);
      setReports(reportsRes.reports || []);
      setResourcesData(resourcesRes);
    } catch {
      setError('Unable to load area emergency data. Start the FastAPI server on port 8000.');
    } finally {
      setLoading(false);
    }
  }, [neighbourhoodId, scenario]);

  useEffect(() => {
    loadAreaData();
  }, [loadAreaData]);

  const refreshReports = async () => {
    const res = await fetchReports();
    setReports(res.reports || []);
  };

  const navigateTo = (targetPage) => {
    if (targetPage === 'map') setMapInitialTab('map');
    setPage(targetPage);
  };

  const openTimeline = () => {
    setMapInitialTab('timeline');
    setPage('map');
  };

  const startGuidedTour = () => {
    setTourActive(true);
    setPage('home');
  };

  const isHi = lang === 'hi';

  const handleAuthenticated = (sessionPayload) => {
    setAuthSession(sessionPayload);
    try {
      localStorage.setItem('sambal_auth', JSON.stringify(sessionPayload));
    } catch {
      // Ignore storage quota errors
    }
    setShowSplash(true);
  };

  const handleContinueGuest = () => {
    const guestSession = {
      guest: true,
      token: null,
      user: {
        full_name: isHi ? 'अतिथि नागरिक' : 'Guest Citizen',
        role: 'guest',
        neighbourhood_id: neighbourhoodId,
      },
    };
    handleAuthenticated(guestSession);
  };

  const handleSignOut = async () => {
    if (authSession?.token) {
      await logoutUser(authSession.token);
    }
    try {
      localStorage.removeItem('sambal_auth');
    } catch {
      // Ignore storage errors
    }
    setAuthSession(null);
    setShowSplash(true);
    setPage('home');
  };

  if (!authSession) {
    return (
      <AuthView
        neighbourhoods={neighbourhoods}
        neighbourhoodId={neighbourhoodId}
        onSelectNeighbourhood={setNeighbourhoodId}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
        onAuthenticated={handleAuthenticated}
        onContinueGuest={handleContinueGuest}
      />
    );
  }

  if (showSplash) {
    return (
      <SplashView
        neighbourhoods={neighbourhoods}
        neighbourhoodId={neighbourhoodId}
        onSelectNeighbourhood={setNeighbourhoodId}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
        user={authSession.user}
        onSignOut={handleSignOut}
        onEnter={() => setShowSplash(false)}
      />
    );
  }

  const navItems = [
    { id: 'home', en: 'Overview', hi: 'मुख्य पृष्ठ', icon: <Home size={17} /> },
    { id: 'map', en: 'Live Map', hi: 'लाइव मैप', icon: <Map size={17} /> },
    { id: 'alerts', en: 'Playbook', hi: 'सुरक्षा गाइड', icon: <Bell size={17} /> },
    { id: 'agent', en: 'Sambal Agent', hi: 'संबल एजेंट', icon: <Bot size={17} /> },
    { id: 'flow', en: 'Data Flow', hi: 'डेटा फ़्लो', icon: <GitBranch size={17} /> },
    { id: 'resources', en: 'Help & Kit', hi: 'मदद व किट', icon: <PhoneCall size={17} /> },
  ];

  return (
    <>
      {/* Mobile Header */}
      <header className="mobile-header">
        <div className="brand-wrap" onClick={() => setShowSplash(true)}>
          <div className="brand-3d-emblem" style={{ width: 32, height: 32 }}>
            <ShieldCheck size={17} color="#FFFFFF" />
          </div>
          <div>
            <div className="brand-title">संबल · Sambal</div>
            <div className="brand-sub">{isHi ? 'आपदा सुरक्षा' : 'Climate Resilience'}</div>
          </div>
        </div>
        <div className="mobile-header-actions">
          <button
            type="button"
            className="lang-toggle"
            onClick={() => navigateTo('agent')}
            style={page === 'agent' ? { borderColor: '#2563EB', background: '#EFF6FF' } : undefined}
            title={isHi ? 'संबल एजेंट से पूछें' : 'Ask Sambal Agent'}
          >
            <Bot size={14} color="#2563EB" />
            {isHi ? 'एजेंट' : 'Agent'}
          </button>
          <button type="button" className="lang-toggle" onClick={startGuidedTour}>
            <Compass size={14} color="#059669" />
            {isHi ? 'टूर' : 'Tour'}
          </button>
          <button
            type="button"
            className="lang-toggle"
            onClick={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
          >
            <Languages size={14} color="#2563EB" />
            EN/हिं
          </button>
          <button
            type="button"
            className="lang-toggle"
            onClick={handleSignOut}
            title={isHi ? 'साइन आउट / लॉगिन पृष्ठ' : 'Sign Out / Switch Account'}
            aria-label="Sign Out"
            style={{ padding: '0 8px' }}
          >
            <LogOut size={13} color="#64748B" />
          </button>
        </div>
      </header>

      {/* Full-Screen 3-Pane Workspace */}
      <div className="workspace-shell">
        <aside className="left-sidebar">
          <div style={{ display: 'grid', gap: 18 }}>
            <div
              className="brand-wrap"
              onClick={() => setShowSplash(true)}
              title="Welcome Screen"
            >
              <div className="brand-3d-emblem">
                <ShieldCheck size={22} color="#FFFFFF" />
              </div>
              <div>
                <div className="brand-title">संबल · Sambal</div>
                <div className="brand-sub">
                  {isHi ? 'पड़ोस आपदा सुरक्षा' : 'Early Warning · Action'}
                </div>
              </div>
            </div>

            <nav className="side-nav-list" aria-label="Main navigation">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`side-nav-btn ${page === item.id ? 'active' : ''}`}
                  onClick={() => navigateTo(item.id)}
                >
                  {item.icon}
                  <span>{isHi ? item.hi : item.en}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="sidebar-promo">
            <div style={{ fontWeight: 800, fontSize: '0.84rem', color: '#065F46' }}>
              {isHi ? 'संबल गाइडेड टूर' : 'Sambal Guided Tour'}
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {isHi
                ? 'हर फीचर को एक-एक करके प्रकृति मित्र के साथ समझें।'
                : 'Walk step-by-step through all 6 features with Prakriti Mitra.'}
            </p>
            <button
              type="button"
              className="big-btn"
              style={{ minHeight: 38, fontSize: '0.8rem', borderRadius: 10, background: '#059669' }}
              onClick={startGuidedTour}
            >
              <Compass size={14} />
              {tourActive
                ? isHi
                  ? 'टूर सक्रिय है'
                  : 'Tour Active (6 Steps)'
                : isHi
                ? 'टूर शुरू करें'
                : 'Start Guided Tour'}
            </button>

            <div className="sidebar-user-chip">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                <UserCheck size={14} color="#2563EB" />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {authSession?.user?.full_name || 'Citizen'}
                </span>
              </div>
              <button
                type="button"
                className="sidebar-signout-btn"
                onClick={handleSignOut}
                title={isHi ? 'साइन आउट' : 'Sign Out'}
              >
                <LogOut size={13} />
              </button>
            </div>
          </div>
        </aside>

        {/* Center Main Workspace */}
        <main className="center-column">
          <div className="center-topbar">
            <div className="controls-row">
              <select
                aria-label="Select Delhi neighbourhood"
                className="select-pill"
                value={neighbourhoodId}
                onChange={(e) => setNeighbourhoodId(e.target.value)}
              >
                {neighbourhoods.map((nb) => (
                  <option key={nb.id} value={nb.id}>
                    {isHi ? nb.name_hi : nb.name_en}
                  </option>
                ))}
              </select>

              <select
                aria-label="Demo scenario selector"
                className="scenario-select"
                value={scenario}
                onChange={(e) => setScenario(e.target.value)}
              >
                <option value="live">{isHi ? 'लाइव मोड' : 'Live Mode'}</option>
                <option value="heatwave">{isHi ? 'डेमो: लू' : 'Demo: Heatwave'}</option>
                <option value="monsoon_flood">{isHi ? 'डेमो: बाढ़' : 'Demo: Flood'}</option>
                <option value="severe_smog">{isHi ? 'डेमो: धुंध' : 'Demo: Smog'}</option>
              </select>

              <button
                type="button"
                className="lang-toggle desktop-only-ctrl"
                onClick={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
              >
                <Languages size={14} color="#2563EB" />
                EN / हिं
              </button>

              <button
                type="button"
                className="lang-toggle desktop-only-ctrl"
                onClick={() => setShowSplash(true)}
                title="Replay Welcome Intro"
              >
                <Sparkles size={14} color="#0D9488" />
              </button>
            </div>

            {status && (
              <div className="top-metric-pills">
                <span className="top-stat-pill">
                  <Flame size={15} color="#F59E0B" />
                  {status.hazards.heat.value}°C
                </span>
                <span className="top-stat-pill">
                  <Wind size={15} color="#2563EB" />
                  AQI {status.hazards.aqi.value}
                </span>
              </div>
            )}
          </div>

          {tourActive && (
            <div className="tour-banner">
              <span>
                <strong>{isHi ? 'गाइडेड टूर मोड:' : 'Guided Tour Mode:'}</strong>{' '}
                {isHi
                  ? 'दाईं ओर प्रकृति मित्र कार्ड में "अगला" दबाकर सभी 6 फीचर्स देखें।'
                  : 'Use the highlighted Prakriti Mitra card on the right to step through all 6 features.'}
              </span>
              <button type="button" className="quick-chip" onClick={() => setTourActive(false)}>
                {isHi ? 'टूर बंद करें' : 'End Tour'}
              </button>
            </div>
          )}

          {error && (
            <div className="card" style={{ borderColor: '#FCA5A5', background: '#FEF2F2' }}>
              <strong style={{ color: '#991B1B' }}>{error}</strong>
            </div>
          )}

          {loading && !status ? (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              {isHi ? 'क्षेत्र की स्थिति लोड हो रही है...' : 'Loading neighbourhood status...'}
            </div>
          ) : (
            <>
              {page === 'home' && (
                <HomePage
                  status={status}
                  neighbourhoods={neighbourhoods}
                  neighbourhoodId={neighbourhoodId}
                  onSelectNeighbourhood={setNeighbourhoodId}
                  lang={lang}
                  userName={authSession?.user?.full_name?.split(' ')[0]}
                  onNavigate={navigateTo}
                />
              )}
              {page === 'map' && (
                <MapPage
                  status={status}
                  neighbourhoodId={neighbourhoodId}
                  neighbourhoods={neighbourhoods}
                  reports={reports}
                  lang={lang}
                  onReportsChanged={refreshReports}
                  onSelectNeighbourhood={setNeighbourhoodId}
                  initialSubTab={mapInitialTab}
                />
              )}
              {page === 'alerts' && (
                <AlertsPage
                  playbookData={playbookData}
                  status={status}
                  lang={lang}
                  onNavigate={navigateTo}
                />
              )}
              {page === 'agent' && <AgentPage status={status} lang={lang} />}
              {page === 'flow' && (
                <DecisionFlowchart status={status} lang={lang} onNavigate={navigateTo} />
              )}
              {page === 'resources' && (
                <ResourcesPage resourcesData={resourcesData} lang={lang} />
              )}
            </>
          )}
        </main>

        <RightRail
          status={status}
          reports={reports}
          currentPage={page}
          lang={lang}
          onNavigate={navigateTo}
          onOpenTimeline={openTimeline}
          tourActive={tourActive}
          onStopTour={() => setTourActive(false)}
        />
      </div>

      {/* Clean 5-Tab iOS-Style Mobile Bottom Nav: Map | Data Flow | Home | Playbook | Help */}
      <nav className="bottom-nav" aria-label="Mobile navigation">
        <button
          type="button"
          className={`nav-btn ${page === 'map' ? 'active' : ''}`}
          onClick={() => navigateTo('map')}
        >
          <Map size={21} strokeWidth={page === 'map' ? 2.4 : 1.75} />
          <span>{isHi ? 'मैप' : 'Map'}</span>
        </button>

        <button
          type="button"
          className={`nav-btn ${page === 'flow' ? 'active' : ''}`}
          onClick={() => navigateTo('flow')}
        >
          <GitBranch size={21} strokeWidth={page === 'flow' ? 2.4 : 1.75} />
          <span>{isHi ? 'फ़्लो' : 'Data Flow'}</span>
        </button>

        <button
          type="button"
          className={`nav-btn ${page === 'home' ? 'active' : ''}`}
          onClick={() => navigateTo('home')}
        >
          <Home size={22} strokeWidth={page === 'home' ? 2.5 : 1.85} />
          <span>{isHi ? 'होम' : 'Home'}</span>
        </button>

        <button
          type="button"
          className={`nav-btn ${page === 'alerts' ? 'active' : ''}`}
          onClick={() => navigateTo('alerts')}
        >
          <CheckSquare size={21} strokeWidth={page === 'alerts' ? 2.4 : 1.75} />
          <span>{isHi ? 'गाइड' : 'Playbook'}</span>
        </button>

        <button
          type="button"
          className={`nav-btn ${page === 'resources' ? 'active' : ''}`}
          onClick={() => navigateTo('resources')}
        >
          <PhoneCall size={21} strokeWidth={page === 'resources' ? 2.4 : 1.75} />
          <span>{isHi ? 'मदद' : 'Help'}</span>
        </button>
      </nav>

      {/* Always-Accessible Floating Agent Button */}
      {page !== 'agent' && (
        <button
          type="button"
          className="floating-agent-btn"
          onClick={() => navigateTo('agent')}
        >
          <Bot size={18} />
          <span>{isHi ? 'संबल एजेंट' : 'Ask Sambal AI'}</span>
        </button>
      )}
    </>
  );
}
