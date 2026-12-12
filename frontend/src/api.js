const API_BASE = '/api';

export async function fetchNeighbourhoods() {
  const res = await fetch(`${API_BASE}/neighbourhoods`);
  if (!res.ok) throw new Error('Failed to load neighbourhoods');
  return res.json();
}

export async function fetchNearestNeighbourhood(lat, lon) {
  const res = await fetch(
    `${API_BASE}/neighbourhoods/nearest?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`
  );
  if (!res.ok) throw new Error('Failed to match nearest neighbourhood');
  return res.json();
}

export async function fetchStatus(neighbourhoodId, scenario = 'live') {
  const res = await fetch(
    `${API_BASE}/neighbourhood/${encodeURIComponent(neighbourhoodId)}/status?scenario=${encodeURIComponent(scenario)}`
  );
  if (!res.ok) throw new Error('Failed to load neighbourhood status');
  return res.json();
}

export async function fetchPlaybook(neighbourhoodId, scenario = 'live') {
  const res = await fetch(
    `${API_BASE}/alerts/${encodeURIComponent(neighbourhoodId)}/playbook?scenario=${encodeURIComponent(scenario)}`
  );
  if (!res.ok) throw new Error('Failed to load playbook');
  return res.json();
}

export async function askAssistant(payload) {
  const res = await fetch(`${API_BASE}/assistant/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to get assistant response');
  return res.json();
}

export async function fetchReports(neighbourhoodId) {
  const query = neighbourhoodId ? `?neighbourhood_id=${encodeURIComponent(neighbourhoodId)}` : '';
  const res = await fetch(`${API_BASE}/reports${query}`);
  if (!res.ok) throw new Error('Failed to load reports');
  return res.json();
}

export async function submitReport(payload) {
  const res = await fetch(`${API_BASE}/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to submit report');
  return res.json();
}

export async function toggleVerifyReport(reportId) {
  const res = await fetch(`${API_BASE}/reports/${encodeURIComponent(reportId)}/verify`, {
    method: 'PATCH',
  });
  if (!res.ok) throw new Error('Failed to update report verification');
  return res.json();
}

export async function fetchResources(neighbourhoodId) {
  const res = await fetch(`${API_BASE}/resources/${encodeURIComponent(neighbourhoodId)}`);
  if (!res.ok) throw new Error('Failed to load resources');
  return res.json();
}
