'use client';

import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';
import { ApiError } from '@/utils/api';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not log in. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-md mx-auto px-6 py-20">
        <h1 className="font-display text-3xl text-teal mb-1">Welcome back</h1>
        <p className="text-ink/60 mb-8 text-sm">Log in to see your saved itineraries.</p>

        <form onSubmit={handleSubmit} className="ticket-stub rounded-xl p-6 space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase text-ink/50 mb-1" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-ink/15 rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:border-terracotta"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase text-ink/50 mb-1" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-ink/15 rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:border-terracotta"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-teal text-sand py-3 rounded-full font-mono text-sm uppercase tracking-wider hover:bg-terracotta transition disabled:opacity-60"
          >
            {submitting ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <p className="text-sm text-ink/60 mt-6">
          New here?{' '}
          <Link href="/register" className="text-terracotta font-medium">
            Create an account
          </Link>
        </p>
      </main>
    </div>
  );
}
