import { useEffect, useState } from 'react';
import { Backpack, ExternalLink, PhoneCall } from 'lucide-react';

const KIT_ITEMS = [
  { id: 'water', en: '2L+ clean water & ORS packets', hi: '2 लीटर साफ पानी और ओआरएस पैकेट' },
  { id: 'mask', en: 'N95 / KN95 protective masks', hi: 'N95 / KN95 मास्क' },
  { id: 'power', en: 'Charged power bank & cable', hi: 'चार्ज पावर बैंक और केबल' },
  { id: 'meds', en: 'Personal medicines & basic first-aid', hi: 'जरूरी दवाइयाँ और फर्स्ट-एड' },
  { id: 'docs', en: 'Waterproof pouch for ID & cash', hi: 'पहचान पत्र व नकदी के लिए वाटरप्रूफ पाउच' },
];

export default function ResourcesPage({ resourcesData, lang }) {
  const [subTab, setSubTab] = useState('helplines');
  const [kitChecked, setKitChecked] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sambal_kit') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('sambal_kit', JSON.stringify(kitChecked));
    } catch {
      // ignore storage quota errors
    }
  }, [kitChecked]);

  const isHi = lang === 'hi';
  if (!resourcesData) return null;

  const { neighbourhood, helplines, official_portals } = resourcesData;
  const packedCount = KIT_ITEMS.filter((item) => kitChecked[item.id]).length;
  const packedPct = Math.round((packedCount / KIT_ITEMS.length) * 100);

  const toggleKit = (id) => {
    setKitChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <>
      <div className="subpage-bar">
        <div className="subpage-pills">
          <button
            type="button"
            className={`subpage-pill ${subTab === 'helplines' ? 'active' : ''}`}
            onClick={() => setSubTab('helplines')}
          >
            <PhoneCall size={15} />
            {isHi ? 'हेल्पलाइन व पोर्टल' : 'Helplines & Portals'}
          </button>
          <button
            type="button"
            className={`subpage-pill ${subTab === 'kit' ? 'active' : ''}`}
            onClick={() => setSubTab('kit')}
          >
            <Backpack size={15} />
            {isHi ? `इमरजेंसी किट (${packedPct}%)` : `Grab-Bag Kit (${packedPct}%)`}
          </button>
        </div>
        <span className="feed-badge">{neighbourhood.district}</span>
      </div>

      {subTab === 'helplines' && (
        <div className="web-grid-2">
          <section className="card">
            <div className="card-head">
              <div className="card-title">
                {isHi ? 'सत्यापित दिल्ली हेल्पलाइन' : 'Verified Delhi Helplines'}
              </div>
              <span className="verified-tag">{isHi ? 'आधिकारिक' : 'Official'}</span>
            </div>
            <div style={{ display: 'grid', gap: 10 }}>
              {helplines.map((h) => (
                <div key={h.id} className="helpline-card">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>
                      {isHi ? h.name_hi : h.name_en}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {isHi ? h.desc_hi : h.desc_en}
                    </div>
                  </div>
                  <a className="call-pill" href={`tel:${h.number}`}>
                    <PhoneCall size={14} />
                    {h.number}
                  </a>
                </div>
              ))}
            </div>
          </section>

          <div style={{ display: 'grid', gap: 20 }}>
            <section className="card" style={{ background: '#EFF6FF', alignItems: 'center', textAlign: 'center' }}>
              <img
                src="/images/community-aid.jpg"
                alt="Preparedness kit illustration"
                style={{ width: '100%', maxWidth: 230, borderRadius: 18 }}
              />
              <div className="card-title">
                {isHi ? neighbourhood.name_hi : neighbourhood.name_en}
              </div>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                {isHi ? neighbourhood.local_notes_hi : neighbourhood.local_notes_en}
              </p>
            </section>

            <section className="card">
              <div className="card-title">
                {isHi ? 'आधिकारिक सरकारी पोर्टल' : 'Official Government Portals'}
              </div>
              <div style={{ display: 'grid', gap: 10 }}>
                {official_portals.map((portal) => (
                  <a
                    key={portal.name}
                    href={portal.url}
                    target="_blank"
                    rel="noreferrer"
                    className="helpline-card"
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>{portal.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {isHi ? portal.desc_hi : portal.desc_en}
                      </div>
                    </div>
                    <ExternalLink size={17} color="#2563EB" />
                  </a>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {subTab === 'kit' && (
        <section className="card" style={{ maxWidth: 720 }}>
          <div className="card-head">
            <div className="card-title">
              {isHi ? 'आपातकालीन किट तैयारी' : 'Emergency Grab-Bag Progress'}
            </div>
            <span className="feed-badge">{packedCount} / {KIT_ITEMS.length}</span>
          </div>

          <div className="gauge-track">
            <div
              className="gauge-fill"
              style={{ width: `${Math.max(5, packedPct)}%`, background: '#0D9488' }}
            />
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            {KIT_ITEMS.map((item) => (
              <label key={item.id} className="check-item">
                <input
                  type="checkbox"
                  className="check-box"
                  checked={!!kitChecked[item.id]}
                  onChange={() => toggleKit(item.id)}
                />
                <span
                  style={{
                    fontSize: '0.94rem',
                    textDecoration: kitChecked[item.id] ? 'line-through' : 'none',
                    opacity: kitChecked[item.id] ? 0.55 : 1,
                  }}
                >
                  {isHi ? item.hi : item.en}
                </span>
              </label>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
