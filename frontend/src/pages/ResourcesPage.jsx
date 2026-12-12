import { useEffect, useState } from 'react';
import { Backpack, ExternalLink, Info, PhoneCall } from 'lucide-react';

const KIT_ITEMS = [
  { id: 'water', en: '2L+ clean water & ORS packets', hi: '2 लीटर साफ पानी और ओआरएस पैकेट' },
  { id: 'mask', en: 'N95 / KN95 protective masks', hi: 'N95 / KN95 मास्क' },
  { id: 'power', en: 'Charged power bank & cable', hi: 'चार्ज पावर बैंक और केबल' },
  { id: 'meds', en: 'Personal medicines & basic first-aid', hi: 'जरूरी दवाइयाँ और फर्स्ट-एड' },
  { id: 'docs', en: 'Waterproof pouch for ID & cash', hi: 'पहचान पत्र व नकदी के लिए वाटरप्रूफ पाउच' },
];

export default function ResourcesPage({ resourcesData, lang }) {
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

  const toggleKit = (id) => {
    setKitChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="web-grid-equal">
      {/* Left Column: Verified Helplines */}
      <section className="card">
        <h2 className="section-title">
          {isHi ? 'सत्यापित दिल्ली आपातकालीन नंबर' : 'Verified Delhi Emergency Helplines'}
        </h2>
        <div className="action-list">
          {helplines.map((h) => (
            <div key={h.id} className="helpline-card">
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>
                  {isHi ? h.name_hi : h.name_en}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 3 }}>
                  {isHi ? h.desc_hi : h.desc_en}
                </div>
              </div>
              <a className="call-pill" href={`tel:${h.number}`}>
                <PhoneCall size={15} />
                {h.number}
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Right Column: Local Context + Kit + Official Portals */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Info size={18} color="#12B8A6" />
            <strong>
              {isHi ? neighbourhood.name_hi : neighbourhood.name_en} · {neighbourhood.district}
            </strong>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            {isHi ? neighbourhood.local_notes_hi : neighbourhood.local_notes_en}
          </p>
        </section>

        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Backpack size={18} color="#F4B942" />
            <strong>{isHi ? 'आपातकालीन किट चेकलिस्ट' : 'Emergency Grab-Bag Checklist'}</strong>
          </div>
          <div className="action-list">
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
                    fontSize: '0.93rem',
                    textDecoration: kitChecked[item.id] ? 'line-through' : 'none',
                    opacity: kitChecked[item.id] ? 0.6 : 1,
                  }}
                >
                  {isHi ? item.hi : item.en}
                </span>
              </label>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 className="section-title">
            {isHi ? 'आधिकारिक सरकारी पोर्टल' : 'Official Government Portals'}
          </h2>
          <div className="action-list">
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
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {isHi ? portal.desc_hi : portal.desc_en}
                  </div>
                </div>
                <ExternalLink size={18} color="#12B8A6" />
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
