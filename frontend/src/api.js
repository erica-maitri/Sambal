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

export async function registerUser(payload) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || 'Registration failed');
  return data;
}

export async function loginUser(payload) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || 'Invalid credentials');
  return data;
}

export async function fetchCurrentUser(token) {
  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Session expired');
  return res.json();
}

export async function logoutUser(token) {
  if (!token) return;
  await fetch(`${API_BASE}/auth/logout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});
}

export async function sendFreePushAlert(payload) {
  const res = await fetch(`${API_BASE}/alerts/notify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || 'Could not dispatch push alert');
  return data;
}
