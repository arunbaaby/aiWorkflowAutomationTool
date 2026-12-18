import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { NodqLogo } from './Icons';

export function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-background)] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl shadow-sm p-8">
        <div className="flex items-center justify-center gap-2 mb-6">
          <NodqLogo className="w-8 h-8" />
          <span className="text-2xl font-black tracking-tight text-[var(--color-text-primary)]">
            Nodq
          </span>
        </div>

        <h1 className="text-lg font-bold text-[var(--color-text-primary)] text-center mb-1">
          {mode === 'login' ? 'Sign in to your workspace' : 'Create your Nodq account'}
        </h1>
        <p className="text-xs text-[var(--color-text-secondary)] text-center mb-6">
          {mode === 'login'
            ? 'Build, save, and run AI workflows.'
            : 'Start automating with visual AI workflows.'}
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[var(--color-error-bg)] border border-red-200 text-xs text-[var(--color-error)]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {mode === 'register' && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-[var(--color-text-primary)]">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-3.5 py-2 text-xs bg-[var(--color-surface-muted)] border border-[var(--color-border)] rounded-xl focus:outline-none focus:bg-[var(--color-surface)] focus:border-[var(--color-focus)]"
              />
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-[var(--color-text-primary)]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2 text-xs bg-[var(--color-surface-muted)] border border-[var(--color-border)] rounded-xl focus:outline-none focus:bg-[var(--color-surface)] focus:border-[var(--color-focus)]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-[var(--color-text-primary)]">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full px-3.5 py-2 text-xs bg-[var(--color-surface-muted)] border border-[var(--color-border)] rounded-xl focus:outline-none focus:bg-[var(--color-surface)] focus:border-[var(--color-focus)]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full py-2.5 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-[var(--color-text-secondary)]">
          {mode === 'login' ? (
            <>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className="text-[var(--color-primary)] font-semibold hover:underline cursor-pointer"
              >
                Register
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className="text-[var(--color-primary)] font-semibold hover:underline cursor-pointer"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
