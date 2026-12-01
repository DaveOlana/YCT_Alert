import React, { useState } from 'react';
import { ShieldAlert, Lock, User, AlertCircle, ArrowRight } from 'lucide-react';
import type { AdminUser } from '../../types/admin.js';
import { adminAuthService } from '../../services/adminAuthService.js';

interface LoginFormProps {
  onSuccess: (user: AdminUser) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSuccess }) => {
  const [username, setUsername] = useState('ALERTadmin');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { user } = await adminAuthService.login(username.trim(), password);
      onSuccess(user);
    } catch (err: unknown) {
      setError((err as Error).message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-subtle)] shadow-xs divide-y divide-[var(--color-border-subtle)]">
        <div className="p-7 sm:p-8 space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-11 h-11 mx-auto bg-[var(--color-accent)] text-white rounded-xl flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1 pt-1">
              <h1 className="text-xl font-semibold tracking-[-0.02em] text-[var(--color-text-heading)]">
                YCT Alert Administration
              </h1>
              <p className="text-xs sm:text-[13px] text-[var(--color-text-secondary)]">
                Sign in with an authorized campus safety account
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="bg-red-50/70 border border-red-200 border-l-[3px] border-l-red-600 text-red-900 rounded-lg p-3.5 flex items-start gap-2.5 text-xs"
            >
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">Authentication Failed</p>
                <p className="text-red-800 mt-0.5">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs font-semibold text-[var(--color-text-heading)] mb-1.5"
              >
                Username
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-[var(--color-text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full min-h-[44px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg pl-10 pr-3.5 py-2.5 text-sm font-medium text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)] focus:border-transparent transition-colors"
                  placeholder="ALERTadmin"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[var(--color-text-heading)] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[var(--color-text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full min-h-[44px] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg pl-10 pr-3.5 py-2.5 text-sm font-medium text-[var(--color-text-heading)] focus:bg-[var(--color-bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring-color)] focus:border-transparent transition-colors"
                  placeholder="••••••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !password || !username}
              className="w-full min-h-[44px] bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-on-accent)] font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading ? (
                <span>Verifying Credentials...</span>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="px-7 py-4 bg-[var(--color-bg-subtle)] rounded-b-xl text-center">
          <p className="text-xs text-[var(--color-text-secondary)]">
            Authorized campus personnel only. Contact your administrator for access.
          </p>
        </div>
      </div>
    </div>
  );
};
