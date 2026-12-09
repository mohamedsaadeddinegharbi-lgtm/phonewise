// Centralise tous les appels au back-end.
// Le jeton JWT est ajouté automatiquement dans l'en-tête Authorization.
const AUTH_KEY = 'phonewise_auth';
export const SESSION_EXPIRED_EVENT = 'phonewise:session-expired';

export function getStoredAuth() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY)) || null;
  } catch {
    return null;
  }
}

export function storeAuth(auth) {
  if (auth) localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
  else localStorage.removeItem(AUTH_KEY);
}

// auth = false : aucun jeton n'est envoyé (connexion, inscription)
async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = auth ? getStoredAuth()?.token : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // 401 alors qu'un jeton a été envoyé : la session a expiré (ou le jeton est invalide)
    if (res.status === 401 && token) {
      storeAuth(null);
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    const error = new Error(data.message || `Erreur ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  login: (credentials) => request('/auth/login', { method: 'POST', body: credentials, auth: false }),
  register: (credentials) => request('/auth/register', { method: 'POST', body: credentials, auth: false }),
  getPhones: (filters = {}) => {
    const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v !== '' && v != null));
    const qs = params.toString();
    return request(`/phones${qs ? `?${qs}` : ''}`);
  },
  // Filtre écran uniquement : { minResolution: 'HD' | 'FHD' | 'QHD', minHz: 90 }
  getPhonesByDisplay: ({ minResolution, minHz } = {}) => {
    const params = new URLSearchParams(Object.entries({ minResolution, minHz }).filter(([, v]) => v !== '' && v != null));
    const qs = params.toString();
    return request(`/phones/display${qs ? `?${qs}` : ''}`);
  },
  getPhone: (id) => request(`/phones/${id}`),
  createPhone: (phone) => request('/phones', { method: 'POST', body: phone }),
  updatePhone: (id, phone) => request(`/phones/${id}`, { method: 'PUT', body: phone }),
  deletePhone: (id) => request(`/phones/${id}`, { method: 'DELETE' }),
  getBrands: () => request('/brands'),
  getRecommendations: (preferences) => request('/recommendations', { method: 'POST', body: preferences }),
  getFavorites: () => request('/favorites'),
  addFavorite: (phoneId) => request(`/favorites/${phoneId}`, { method: 'POST' }),
  removeFavorite: (phoneId) => request(`/favorites/${phoneId}`, { method: 'DELETE' }),
};
