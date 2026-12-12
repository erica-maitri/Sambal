import { useCallback, useEffect, useState } from 'react';
import { Bell, Home, Languages, Map, PhoneCall, ShieldAlert } from 'lucide-react';
import {
  fetchNeighbourhoods,
  fetchPlaybook,
  fetchReports,
  fetchResources,
  fetchStatus,
} from './api';
import HomePage from './pages/HomePage';
import MapPage from './pages/MapPage';
import AlertsPage from './pages/AlertsPage';
import ResourcesPage from './pages/ResourcesPage';

export default function App() {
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

  const navItems = [
    { id: 'home', en: 'Overview', hi: 'मुख्य पृष्ठ', icon: <Home size={16} /> },
    { id: 'map', en: 'Live Map', hi: 'मानचित्र', icon: <Map size={16} /> },
    { id: 'alerts', en: 'Playbook & AI', hi: 'गाइड व एआई', icon: <Bell size={16} /> },
    { id: 'resources', en: 'Helplines & Kit', hi: 'मदद व किट', icon: <PhoneCall size={16} /> },
  ];

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="top-bar-inner">
          <div className="brand-wrap">
            <div className="brand-mark">
              <ShieldAlert size={22} />
            </div>
            <div>
              <div className="brand-title">संबल · Sambal</div>
              <div className="brand-sub">
                {isHi
                  ? 'पड़ोस आपदा सुरक्षा व सामुदायिक सहायता'
                  : 'Climate Resilience & Community Response'}
              </div>
            </div>
          </div>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`desktop-nav-btn ${page === item.id ? 'active' : ''}`}
                onClick={() => setPage(item.id)}
              >
                {item.icon}
                <span>{isHi ? item.hi : item.en}</span>
              </button>
            ))}
          </nav>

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
              <Languages size={15} color="#12B8A6" />
              EN / हिं
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        {error && (
          <div className="card" style={{ borderColor: 'rgba(230, 75, 75, 0.6)' }}>
            <strong>{error}</strong>
          </div>
        )}

        {loading && !status ? (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            {isHi ? 'क्षेत्र की स्थिति लोड हो रही है...' : 'Loading neighbourhood status...'}
          </div>
        ) : (
          <>
            {page === 'home' && (
              <HomePage status={status} lang={lang} onNavigate={setPage} />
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
            {page === 'resources' && (
              <ResourcesPage resourcesData={resourcesData} lang={lang} />
            )}
          </>
        )}
      </main>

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
    </div>
  );
}
