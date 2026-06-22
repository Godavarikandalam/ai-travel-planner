'use client';

import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';
import { ApiError } from '@/utils/api';

export default function RegisterPage() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(name, email, password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create your account. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-md mx-auto px-6 py-20">
        <h1 className="font-display text-3xl text-teal mb-1">Create your account</h1>
        <p className="text-ink/60 mb-8 text-sm">It takes a minute. Your trips stay private to you.</p>

        <form onSubmit={handleSubmit} className="ticket-stub rounded-xl p-6 space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase text-ink/50 mb-1" htmlFor="name">
              Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-ink/15 rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:border-terracotta"
            />
          </div>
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
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-ink/15 rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:border-terracotta"
            />
            <p className="text-xs text-ink/40 mt-1">At least 8 characters.</p>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-teal text-sand py-3 rounded-full font-mono text-sm uppercase tracking-wider hover:bg-terracotta transition disabled:opacity-60"
          >
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="text-sm text-ink/60 mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-terracotta font-medium">
            Log in
          </Link>
        </p>
      </main>
    </div>
  );
}
