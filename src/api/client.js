// Simple API client wrapper around fetch with base URL and JSON helpers
// Uses Vite env: import.meta.env.VITE_API_BASE_URL

import { getAccessToken, refreshAccessToken, clearTokens } from './auth';

// Simple subscriber list for global unauthorized handling (401 after refresh fail)
let unauthorizedHandlers = [];
export function onUnauthorized(handler) {
  unauthorizedHandlers.push(handler);
  return () => { unauthorizedHandlers = unauthorizedHandlers.filter(h => h !== handler); };
}

const BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || '';
const API_KEY = import.meta.env.VITE_API_KEY; // optional

function buildUrl(path, params) {
  const url = new URL((path.startsWith('http') ? path : `${BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`));
  if (params && typeof params === 'object') {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    });
  }
  return url.toString();
}

async function request(path, { method = 'GET', params, body, headers, timeout = 15000 } = {}) {
  if (!BASE_URL && !path.startsWith('http')) {
    console.warn('[api] No VITE_API_BASE_URL configured; using relative path.');
  }
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  const mergedHeaders = {
    'Accept': 'application/json',
    ...(body ? { 'Content-Type': 'application/json' } : {}),
    ...(API_KEY ? { 'Authorization': `Bearer ${API_KEY}` } : {}),
    ...headers,
  };
  try {
    // Inject bearer token if present
    const access = getAccessToken();
    if (access) mergedHeaders['Authorization'] = `Bearer ${access}`;

    let res = await fetch(buildUrl(path, params), {
        method,
        headers: mergedHeaders,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
    });

    // Attempt silent refresh on 401 (if refresh endpoint exists)
    if (res.status === 401 && getAccessToken()) {
      try {
        const newAccess = await refreshAccessToken();
        mergedHeaders['Authorization'] = `Bearer ${newAccess}`;
        res = await fetch(buildUrl(path, params), {
          method,
          headers: mergedHeaders,
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });
      } catch (e) {
        clearTokens();
        // Notify subscribers that session ended
        unauthorizedHandlers.forEach(h => {
          try { h(); } catch(_) {}
        });
      }
    }
    if (!res.ok) {
      let errText = await res.text().catch(() => res.statusText);
      throw new Error(`HTTP ${res.status} ${res.statusText} - ${errText}`);
    }
    // Try parse JSON, allow empty body
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  } catch (e) {
    if (e.name === 'AbortError') {
      throw new Error('Request timed out');
    }
    throw e;
  } finally {
    clearTimeout(id);
  }
}

export const api = {
  get: (path, opts) => request(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => request(path, { ...opts, method: 'POST', body }),
  put: (path, body, opts) => request(path, { ...opts, method: 'PUT', body }),
  patch: (path, body, opts) => request(path, { ...opts, method: 'PATCH', body }),
  del: (path, opts) => request(path, { ...opts, method: 'DELETE' }),
};

export function withCache(fn, ttlMs = 10_000) {
  let cache = null;
  let expires = 0;
  return async (...args) => {
    const now = Date.now();
    if (cache && now < expires) return cache;
    cache = await fn(...args);
    expires = now + ttlMs;
    return cache;
  };
}
