import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { APP_CONFIG } from '@/config/app.config';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/authStore';
import { ChefHat, Loader2, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

// ─── Quick Login Presets (Dev / Demo) ─────────────────────────────────────────
const QUICK_LOGINS = [
  {
    role: 'owner',
    label: 'Owner',
    emoji: '👨‍💼',
    email: 'owner@savory.demo',
    password: 'demo1234',
    color: 'border-purple-500/30 hover:border-purple-500 hover:bg-purple-500/10 text-purple-600',
    dot: 'bg-purple-500',
  },
  {
    role: 'manager',
    label: 'Manager',
    emoji: '🧑‍💼',
    email: 'manager@savory.demo',
    password: 'demo1234',
    color: 'border-blue-500/30 hover:border-blue-500 hover:bg-blue-500/10 text-blue-600',
    dot: 'bg-blue-500',
  },
  {
    role: 'waiter',
    label: 'Waiter',
    emoji: '🧑‍🍽️',
    email: 'waiter@savory.demo',
    password: 'demo1234',
    color: 'border-green-500/30 hover:border-green-500 hover:bg-green-500/10 text-green-600',
    dot: 'bg-green-500',
  },
  {
    role: 'kitchen',
    label: 'Kitchen',
    emoji: '🧑‍🍳',
    email: 'kitchen@savory.demo',
    password: 'demo1234',
    color: 'border-orange-500/30 hover:border-orange-500 hover:bg-orange-500/10 text-orange-600',
    dot: 'bg-orange-500',
  },
  {
    role: 'host',
    label: 'Host',
    emoji: '🧑‍💻',
    email: 'host@savory.demo',
    password: 'demo1234',
    color: 'border-pink-500/30 hover:border-pink-500 hover:bg-pink-500/10 text-pink-600',
    dot: 'bg-pink-500',
  },
  {
    role: 'cashier',
    label: 'Cashier',
    emoji: '💵',
    email: 'cashier@savory.demo',
    password: 'demo1234',
    color: 'border-teal-500/30 hover:border-teal-500 hover:bg-teal-500/10 text-teal-600',
    dot: 'bg-teal-500',
  },
  {
    role: 'busser',
    label: 'Busser',
    emoji: '🧹',
    email: 'busser@savory.demo',
    password: 'demo1234',
    color: 'border-yellow-500/30 hover:border-yellow-500 hover:bg-yellow-500/10 text-yellow-600',
    dot: 'bg-yellow-500',
  },
  // {
  //   role: 'bartender',
  //   label: 'Bar',
  //   emoji: '🍹',
  //   email: 'bartender@savory.demo',
  //   password: 'demo1234',
  //   color: 'border-indigo-500/30 hover:border-indigo-500 hover:bg-indigo-500/10 text-indigo-600',
  //   dot: 'bg-indigo-500',
  // },
  {
    role: 'expo',
    label: 'Expo',
    emoji: '🏃',
    email: 'expo@savory.demo',
    password: 'demo1234',
    color: 'border-red-500/30 hover:border-red-500 hover:bg-red-500/10 text-red-600',
    dot: 'bg-red-500',
  },
] as const;

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [quickLoading, setQuickLoading] = useState<string | null>(null);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const doLogin = async (e_: string, p_: string) => {
    setError('');
    try {
      const response = await authService.login({ email: e_, password: p_ });
      if (response.success) {
        login(response.data.user, response.data.token);
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check credentials.');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await doLogin(email, password);
    setLoading(false);
  };

  const handleQuickLogin = async (preset: typeof QUICK_LOGINS[number]) => {
    setQuickLoading(preset.role);
    setEmail(preset.email);
    setPassword(preset.password);
    await doLogin(preset.email, preset.password);
    setQuickLoading(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-bg p-4 relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-brand-primary/10 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-brand-secondary/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md bg-surface-card rounded-2xl shadow-modal border border-border-default p-8 relative z-10">
        {/* Header */}
        <div className="flex flex-col items-center mb-7">
          <div className="w-16 h-16 bg-brand-primary rounded-xl flex items-center justify-center mb-4 shadow-elevated">
            <ChefHat className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-display font-bold text-content-primary">
            Welcome to {APP_CONFIG.name}
          </h1>
          <p className="text-content-secondary mt-2">
            Sign in to manage your restaurant
          </p>
        </div>

        {/* ── Quick Login Section ── */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-brand-primary" />
            <span className="text-xs font-bold text-content-secondary uppercase tracking-widest">
              Quick Login — Select Role
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {QUICK_LOGINS.map((preset) => {
              const isLoading = quickLoading === preset.role;
              return (
                <button
                  key={preset.role}
                  type="button"
                  onClick={() => handleQuickLogin(preset)}
                  disabled={!!quickLoading || loading}
                  className={`
                    flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 bg-surface-bg
                    transition-all duration-200 font-medium text-xs
                    disabled:opacity-50 disabled:cursor-not-allowed active:scale-95
                    ${preset.color}
                  `}
                  title={`Login as ${preset.label}`}
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <span className="text-xl leading-none">{preset.emoji}</span>
                  )}
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-5">
          <div className="flex-1 h-px bg-border-default" />
          <span className="text-xs text-content-muted font-medium">or sign in manually</span>
          <div className="flex-1 h-px bg-border-default" />
        </div>

        {error && (
          <div className="mb-5 p-4 bg-status-error-bg border border-status-error/30 rounded-lg text-status-error text-sm font-medium break-words whitespace-pre-wrap">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-content-secondary mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 bg-surface-input border border-border-strong rounded-lg text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all"
              placeholder="admin@restaurant.com"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-content-secondary">
                Password
              </label>
              <Link to="/forgot-password" className="text-sm font-medium text-brand-primary hover:text-brand-secondary">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-surface-input border border-border-strong rounded-lg text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !!quickLoading}
            className="w-full flex items-center justify-center py-2.5 px-4 bg-brand-primary hover:bg-brand-secondary text-white rounded-lg font-medium shadow-card transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In'}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-content-muted">
          Don't have an account?{' '}
          <Link to="/register" className="font-medium text-brand-primary hover:text-brand-secondary">
            Register your restaurant
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
