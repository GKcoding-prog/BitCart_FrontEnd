import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { login as apiLogin, clearTokens, getAccessToken } from '../api/auth';
import { api, onUnauthorized } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getAccessToken());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [initializing, setInitializing] = useState(true); // covers first auth+profile load


  const isAuthenticated = !!token;

  const pushToast = useCallback((toast) => {
    const id = Math.random().toString(36).slice(2);
    const t = { id, timeout: 4500, type: 'info', ...toast };
    setToasts((prev) => [...prev, t]);
    setTimeout(() => {
      setToasts((prev) => prev.filter(x => x.id !== id));
    }, t.timeout);
  }, []);

  const fetchUser = useCallback(async () => {
    const access = getAccessToken();
    if (!access) return;
    setProfileLoading(true);
    try {
      // First try a conventional /users/me/ pattern
      let current = null;
      try {
        current = await api.get('/users/me/');
      } catch (inner) {
        // Fallback: decode JWT to extract user id (SimpleJWT: user_id claim)
        try {
          const payloadPart = access.split('.')[1];
          const decoded = JSON.parse(atob(payloadPart.replace(/-/g,'+').replace(/_/g,'/')));
          const uid = decoded.user_id || decoded.id || decoded.uid;
          if (uid) {
            current = await api.get(ENDPOINTS.user(uid));
          }
        } catch(_) {
          // ignore decode errors
        }
      }
      if (current) {
        setUser(current);
      } else {
        pushToast({ type: 'error', message: 'Could not load user profile' });
      }
    } catch (e) {
      pushToast({ type: 'error', message: 'Failed to load profile' });
    } finally {
      setProfileLoading(false);
    }
  }, [pushToast]);

  const login = useCallback(async (username, password) => {
    setLoading(true);
    setError(null);
    try {
      await apiLogin(username, password);
      setToken(getAccessToken());
      pushToast({ type: 'success', message: 'Logged in successfully' });
      fetchUser();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      pushToast({ type: 'error', message: 'Login failed' });
      return false;
    } finally {
      setLoading(false);
    }
  }, [fetchUser, pushToast]);

  const logout = useCallback(() => {
    clearTokens();
    setToken(null);
    setUser(null);
    pushToast({ type: 'info', message: 'Logged out' });
  }, [pushToast]);

  // Optional: token persistence already in localStorage; sync across tabs
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'access_token') {
        setToken(getAccessToken());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Fetch user when token changes
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (token) {
          await fetchUser();
        }
      } finally {
        if (!cancelled) setInitializing(false);
      }
    })();
    return () => { cancelled = true; };
  }, [token, fetchUser]);

  // Subscribe to global unauthorized events to force logout (e.g., after failed refresh)
  useEffect(() => {
    const unsub = onUnauthorized(() => {
      clearTokens();
      setToken(null);
      setUser(null);
      pushToast({ type: 'error', message: 'Session expired. Please log in again.' });
    });
    return unsub;
  }, [pushToast]);

  return (
    <AuthContext.Provider value={{ token, isAuthenticated, login, logout, loading, error, user, profileLoading, toasts, pushToast, initializing }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
