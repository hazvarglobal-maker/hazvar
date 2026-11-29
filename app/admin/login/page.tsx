'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Eye, EyeOff, AlertTriangle, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import Logo from '@/components/Logo';

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [rateLimited, setRateLimited] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim() || loading || rateLimited) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (res.status === 429) {
        setRateLimited(true);
        setError(data.error || 'Too many attempts. Account locked for 15 minutes.');
        return;
      }

      if (!res.ok) {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        if (nextAttempts >= 5) {
          setRateLimited(true);
          setError('Too many failed attempts. Rate limit applied.');
        } else {
          setError(data.error || 'Invalid password. Please try again.');
        }
        return;
      }

      // Successful login
      router.push('/admin');
      router.refresh();
    } catch {
      setError('An unexpected error occurred. Please check your network and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 flex items-center justify-center p-4 relative overflow-hidden select-none">
      {/* Background ambient decorative glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-electric/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-glow/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(rgba(30, 144, 255, 0.25) 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />

      <div className="w-full max-w-md relative z-10">
        <div className="glass-card p-8 sm:p-10 border border-blue-electric/25 shadow-2xl backdrop-blur-xl">
          {/* Logo & Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="p-3 bg-navy-900/80 rounded-2xl border border-blue-electric/30 mb-4 shadow-glow-sm">
              <Logo size={44} showText={false} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Admin Login
            </h1>
            <p className="text-gray-400 text-sm mt-1.5">
              HAZVAR Projects Administration Portal
            </p>
          </div>

          {/* Rate Limit Alert */}
          {rateLimited && (
            <div className="mb-6 p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-sm flex items-start gap-3 animate-fade-in-up">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-300">Rate Limit Exceeded</p>
                <p className="text-xs text-red-200/80 mt-0.5">
                  Too many consecutive failed login attempts. Please wait 15 minutes before trying again.
                </p>
              </div>
            </div>
          )}

          {/* Standard Error Alert */}
          {!rateLimited && error && (
            <div className="mb-6 p-3.5 rounded-xl bg-red-950/50 border border-red-500/30 text-red-300 text-sm flex items-start gap-2.5 animate-fade-in-up">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span>{error}</span>
                {failedAttempts > 0 && failedAttempts < 5 && (
                  <span className="block text-xs text-red-400/80 mt-1">
                    {5 - failedAttempts} attempt{5 - failedAttempts === 1 ? '' : 's'} remaining before lockout.
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="admin-password" className="label-text flex items-center justify-between text-xs text-gray-300">
                <span>Master Password</span>
                <span className="text-gray-500 text-[11px] flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-blue-electric" /> Secured Session
                </span>
              </label>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock className="w-4 h-4 text-blue-soft" />
                </div>
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading || rateLimited}
                  placeholder="Enter administrator password"
                  autoFocus
                  required
                  className="input-field pl-10 pr-11 py-3 text-sm focus:border-blue-electric focus:ring-1 focus:ring-blue-electric/40 disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading || rateLimited}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-white transition-colors"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || rateLimited || !password.trim()}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold disabled:opacity-50 disabled:pointer-events-none transition-all duration-200"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Verifying credentials...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer information */}
          <div className="mt-8 pt-6 border-t border-navy-700/60 text-center">
            <p className="text-xs text-gray-500">
              HAZVAR Projects &bull; Internal Control Panel &bull; v1.0
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
