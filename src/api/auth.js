// Basic auth utilities for JWT (DRF SimpleJWT style)
// Assumes backend provides POST /token/ returning { access, refresh }

const BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || '';
const TOKEN_ENDPOINT = '/token/';
const ACCESS_KEY = 'access_token';
const REFRESH_KEY = 'refresh_token';

let inMemoryAccess = null;
let inMemoryRefresh = null;

export function getAccessToken() {
  return inMemoryAccess || localStorage.getItem(ACCESS_KEY) || null;
}
export function getRefreshToken() {
  return inMemoryRefresh || localStorage.getItem(REFRESH_KEY) || null;
}

export function setTokens({ access, refresh }) {
  if (access) {
    inMemoryAccess = access;
    localStorage.setItem(ACCESS_KEY, access);
  }
  if (refresh) {
    inMemoryRefresh = refresh;
    localStorage.setItem(REFRESH_KEY, refresh);
  }
}

export function clearTokens() {
  inMemoryAccess = null;
  inMemoryRefresh = null;
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export async function login(username, password) {
  if (!BASE_URL) throw new Error('VITE_API_BASE_URL not configured');
  const res = await fetch(`${BASE_URL}${TOKEN_ENDPOINT}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    let msg = 'Login failed';
    try { const j = await res.json(); msg = j.detail || JSON.stringify(j); } catch(_) {}
    throw new Error(msg);
  }
  const json = await res.json();
  setTokens({ access: json.access || json.access_token, refresh: json.refresh });
  return json;
}

// Optionally implement refresh later (POST /token/refresh/)
export async function refreshAccessToken() {
  const refresh = getRefreshToken();
  if (!refresh) throw new Error('No refresh token');
  const res = await fetch(`${BASE_URL}/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ refresh }),
  });
  if (!res.ok) throw new Error('Token refresh failed');
  const json = await res.json();
  setTokens({ access: json.access });
  return json.access;
}
