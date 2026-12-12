import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  Flame,
  GitBranch,
  Home,
  Languages,
  Map,
  PhoneCall,
  Sparkles,
  Wind,
} from 'lucide-react';
import {
  fetchNeighbourhoods,
  fetchPlaybook,
  fetchReports,
  fetchResources,
  fetchStatus,
} from './api';
import SplashView from './pages/SplashView';
import HomePage from './pages/HomePage';
import MapPage from './pages/MapPage';
import AlertsPage from './pages/AlertsPage';
import ResourcesPage from './pages/ResourcesPage';
import DecisionFlowchart from './components/DecisionFlowchart';
import RightRail from './components/RightRail';
import SambalMascot from './components/SambalMascot';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [page, setPage] = useState('home');
  const [lang, setLang] = useState('en');
  const [neighbourhoodId, setNeighbourhoodId] = useState('ito');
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

  const isHi = lang === 'hi';

  if (showSplash) {
    return (
      <SplashView
        neighbourhoods={neighbourhoods}
        neighbourhoodId={neighbourhoodId}
        onSelectNeighbourhood={setNeighbourhoodId}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
        onEnter={() => setShowSplash(false)}
      />
    );
  }

  const navItems = [
    { id: 'home', en: 'Overview', hi: 'मुख्य पृष्ठ', icon: <Home size={17} /> },
    { id: 'map', en: 'Live Map', hi: 'लाइव मैप', icon: <Map size={17} /> },
    { id: 'alerts', en: 'Playbook', hi: 'सुरक्षा गाइड', icon: <Bell size={17} /> },
    { id: 'flow', en: 'Data Flow', hi: 'डेटा प्रवाह', icon: <GitBranch size={17} /> },
    { id: 'resources', en: 'Help & Kit', hi: 'मदद व किट', icon: <PhoneCall size={17} /> },
  ];

  return (
    <>
      {/* Mobile Header (hidden on desktop) */}
      <header className="mobile-header">
        <div className="brand-wrap" onClick={() => setShowSplash(true)}>
          <SambalMascot size={36} risk={status?.overall_risk} />
          <div>
            <div className="brand-title">संबल · Sambal</div>
            <div className="brand-sub">{isHi ? 'पड़ोस सुरक्षा' : 'Climate Response'}</div>
          </div>
        </div>
        <button
          type="button"
          className="lang-toggle"
          onClick={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
        >
          <Languages size={14} color="#2563EB" />
          EN / हिं
        </button>
      </header>

      {/* Full-Screen 3-Pane Workspace (Lingora Style) */}
      <div className="workspace-shell">
        {/* Left Sidebar Navigation */}
        <aside className="left-sidebar">
          <div style={{ display: 'grid', gap: 18 }}>
            <div
              className="brand-wrap"
              onClick={() => setShowSplash(true)}
              title="Replay Welcome Screen"
            >
              <SambalMascot size={42} risk={status?.overall_risk} />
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
                  onClick={() => setPage(item.id)}
                >
                  {item.icon}
                  <span>{isHi ? item.hi : item.en}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="sidebar-promo">
            <div style={{ fontWeight: 800, fontSize: '0.84rem', color: '#0F2147' }}>
              {isHi ? 'प्रारंभिक परिचय देखें' : 'Sambal Guided Tour'}
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {isHi
                ? 'ओपन डेटा से सुरक्षा कदम तक पूरा अनुभव देखें।'
                : 'Replay splash intro or follow Sambal Mitra on the right.'}
            </p>
            <button
              type="button"
              className="big-btn"
              style={{ minHeight: 38, fontSize: '0.8rem', borderRadius: 10 }}
              onClick={() => setShowSplash(true)}
            >
              <Sparkles size={14} />
              {isHi ? 'स्वागत स्क्रीन' : 'Welcome Screen'}
            </button>
          </div>
        </aside>

        {/* Center Fluid Main Workspace */}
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
                className="lang-toggle"
                onClick={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
              >
                <Languages size={14} color="#2563EB" />
                EN / हिं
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
                  onNavigate={setPage}
                />
              )}
              {page === 'map' && (
                <MapPage
                  status={status}
                  reports={reports}
                  lang={lang}
                  onReportsChanged={refreshReports}
                  onSelectNeighbourhood={setNeighbourhoodId}
                />
              )}
              {page === 'alerts' && (
                <AlertsPage playbookData={playbookData} status={status} lang={lang} />
              )}
              {page === 'flow' && <DecisionFlowchart status={status} lang={lang} />}
              {page === 'resources' && (
                <ResourcesPage resourcesData={resourcesData} lang={lang} />
              )}
            </>
          )}
        </main>

        {/* Right Companion Rail (Safety Ring + Avatar Guide + Community Feed) */}
        <RightRail
          status={status}
          reports={reports}
          currentPage={page}
          lang={lang}
          onNavigate={setPage}
        />
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="bottom-nav" aria-label="Mobile navigation">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-btn ${page === item.id ? 'active' : ''}`}
            onClick={() => setPage(item.id)}
          >
            {item.icon}
            <span>{isHi ? item.hi : item.en}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
