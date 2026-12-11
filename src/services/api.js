const TOKEN_STORAGE_KEY = 'eventkita_auth_token';

function readStoredToken() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(TOKEN_STORAGE_KEY) || null;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

let authToken = readStoredToken();

export function setApiToken(token) {
  authToken = token || null;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (authToken) {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, authToken);
      } else {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    }
  } catch {
    // Ignore storage access errors
  }
}

export function getApiToken() {
  return authToken;
}

async function apiRequest(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(path, {
    ...options,
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const err = new Error(data?.error || data?.message || `Request gagal (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  getAuthStatus: () => apiRequest('/api/auth/status'),
  login: (identifier, password, role) =>
    apiRequest('/api/auth/login', { method: 'POST', body: { identifier, password, role } }),
  register: (payload) => apiRequest('/api/auth/register', { method: 'POST', body: payload }),
  claimAdmin: (payload) => apiRequest('/api/auth/claim-admin', { method: 'POST', body: payload }),
  claimPanitia: (payload) => apiRequest('/api/auth/claim-panitia', { method: 'POST', body: payload }),
  getBootstrap: () => apiRequest('/api/bootstrap'),

  getVenues: () => apiRequest('/api/venues'),
  getProposals: () => apiRequest('/api/proposals'),
  createProposal: (payload) => apiRequest('/api/proposals', { method: 'POST', body: payload }),
  updateProposal: (id, payload) =>
    apiRequest(`/api/proposals/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  reviewProposal: (id, status, adminNotes) =>
    apiRequest(`/api/proposals/${encodeURIComponent(id)}/review`, {
      method: 'PATCH',
      body: { status, adminNotes },
    }),
  deleteProposal: (id) => apiRequest(`/api/proposals/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  createEvent: (payload) => apiRequest('/api/events', { method: 'POST', body: payload }),
  updateEvent: (id, payload) => apiRequest(`/api/events/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  updateEventStatus: (id, status, adminNotes) =>
    apiRequest(`/api/events/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status, adminNotes },
    }),
  deleteEvent: (id) => apiRequest(`/api/events/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  createRegistration: (payload) => apiRequest('/api/registrations', { method: 'POST', body: payload }),
  cancelRegistration: (id) => apiRequest(`/api/registrations/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  checkInTicket: (ticketCode, eventId) =>
    apiRequest('/api/attendance/check-in', { method: 'POST', body: { ticketCode, eventId } }),
  toggleParticipantAttendance: (registrationId) =>
    apiRequest(`/api/registrations/${encodeURIComponent(registrationId)}/attendance`, { method: 'PATCH' }),

  saveDocumentation: (payload) => apiRequest('/api/documentations', { method: 'POST', body: payload }),

  saveReport: (payload) => apiRequest('/api/reports', { method: 'POST', body: payload }),
  updateReportStatus: (id, status, feedback) =>
    apiRequest(`/api/reports/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status, feedback },
    }),

  createUser: (payload) => apiRequest('/api/users', { method: 'POST', body: payload }),
  updateUser: (id, payload) =>
    apiRequest(`/api/users/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload }),

  saveCategory: (payload) => apiRequest('/api/categories', { method: 'POST', body: payload }),
  toggleCategory: (id) =>
    apiRequest(`/api/categories/${encodeURIComponent(id)}/toggle`, { method: 'PATCH' }),

  resetAdminData: () => apiRequest('/api/admin/reset', { method: 'POST' }),
};
