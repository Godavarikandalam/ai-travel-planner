'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-ink/10 bg-sand/95 backdrop-blur sticky top-0 z-10">
      <nav className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
        <Link href="/" className="font-display text-2xl tracking-tight text-teal">
          Voyage<span className="text-terracotta">.</span>
        </Link>
        <div className="flex items-center gap-6 font-mono text-xs uppercase tracking-wider">
          {user ? (
            <>
              <Link href="/dashboard" className="hover:text-terracotta transition">
                Dashboard
              </Link>
              <span className="text-ink/50 hidden sm:inline">{user.name}</span>
              <button
                onClick={logout}
                className="bg-teal text-sand px-4 py-2 rounded-full hover:bg-teal-light transition"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-terracotta transition">
                Log in
              </Link>
              <Link
                href="/register"
                className="bg-terracotta text-sand px-4 py-2 rounded-full hover:bg-teal transition"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
