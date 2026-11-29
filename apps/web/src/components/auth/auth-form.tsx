'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useApp } from '@/components/providers/app-providers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface AuthFormProps {
  initialMode?: 'login' | 'register';
  redirectTo?: string;
  onSuccess?: () => void;
}

export function AuthForm({
  initialMode = 'login',
  redirectTo,
  onSuccess,
}: AuthFormProps) {
  const router = useRouter();
  const { domain, loginWithSession } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res =
        mode === 'login'
          ? await api.auth.login({ email, password }, domain)
          : await api.auth.register({ email, password, fullName }, domain);

      loginWithSession(res.user, res.token);
      onSuccess?.();
      if (redirectTo) {
        router.push(redirectTo);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to reach authentication service.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-accent">
          Unified Bijjam SSO
        </p>
        <h2 className="font-serif text-2xl font-semibold text-ink">
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h2>
        <p className="text-sm text-ink-muted">
          One account for Bijjam Farms Organic Pantry & Ecoplantix Clinical Ayurveda.
        </p>
      </div>

      <div className="grid grid-cols-2 rounded-lg border border-border bg-surface-muted p-1">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError(null);
          }}
          className={`rounded-md py-2 text-xs font-medium transition-colors cursor-pointer ${
            mode === 'login'
              ? 'bg-surface text-ink shadow-xs'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError(null);
          }}
          className={`rounded-md py-2 text-xs font-medium transition-colors cursor-pointer ${
            mode === 'register'
              ? 'bg-surface text-ink shadow-xs'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          Register
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' && (
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-ink" htmlFor="auth-fullname">
              Full Name
            </label>
            <Input
              id="auth-fullname"
              type="text"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Aarav Sharma"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-ink" htmlFor="auth-email">
            Email Address
          </label>
          <Input
            id="auth-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-ink" htmlFor="auth-password">
            Password
          </label>
          <Input
            id="auth-password"
            type="password"
            required
            minLength={mode === 'register' ? 6 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
            {error}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting
            ? 'Please wait…'
            : mode === 'login'
              ? 'Sign In to Both Stores'
              : 'Create Unified Account'}
        </Button>
      </form>
    </div>
  );
}
