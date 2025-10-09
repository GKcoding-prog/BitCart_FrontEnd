import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Bitcoin } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const LoginPage = () => {
  const { login, loading, error, isAuthenticated } = useAuth();
  const [form, setForm] = useState({ username: '', password: '' });
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from?.pathname || '/';

  // If already authenticated (e.g., page refresh on /login), send to dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate(fromPath, { replace: true });
    }
  }, [isAuthenticated, navigate, fromPath]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    const ok = await login(form.username, form.password);
    if (ok) {
      // Small delay so toast can appear, then navigate to original destination
      setTimeout(() => navigate(fromPath, { replace: true }), 60);
    } else {
      setTimeout(() => setSubmitted(false), 300); // allow retry
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(circle_at_30%_30%,#fff7ed,#ffffff)] px-4">
      <div className="w-full max-w-md bg-white/80 backdrop-blur rounded-2xl shadow-xl border border-orange-100/60 p-8 space-y-6 animate-fade-in">
        <div className="flex flex-col items-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-600 to-orange-500 flex items-center justify-center shadow-lg ring-4 ring-orange-100">
            <Bitcoin className="text-white" size={32} />
          </div>
          <h1 className="text-2xl font-extrabold bg-gradient-to-r from-orange-600 via-orange-500 to-orange-400 bg-clip-text text-transparent tracking-tight">BitCart Login</h1>
          <p className="text-xs text-gray-500">Multi-vendor crypto marketplace dashboard</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-600">Username</label>
            <input
              name="username"
              autoComplete="username"
              value={form.username}
              onChange={onChange}
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/80 focus:border-transparent text-sm shadow-sm"
              placeholder="your_username"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-600">Password</label>
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={onChange}
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/80 focus:border-transparent text-sm shadow-sm"
              placeholder="••••••••"
            />
          </div>
          {error && <div className="text-xs text-red-500 font-medium">{error}</div>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-orange-600 via-orange-500 to-orange-400 hover:from-orange-500 hover:via-orange-500 hover:to-orange-600 text-white font-semibold py-3 rounded-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
          >
            {loading ? 'Authenticating...' : 'Login'}
          </button>
        </form>
        <div className="flex items-center justify-between text-[10px] text-gray-400">
          <span>Anti-fraud monitoring enabled</span>
          <span className="text-orange-500 font-semibold">v1.0</span>
        </div>
        {submitted && loading && (
          <div className="flex items-center justify-center space-x-2 text-xs text-gray-500">
            <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
            <span>Verifying credentials...</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
