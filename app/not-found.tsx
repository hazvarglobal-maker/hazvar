import React from 'react';
import Link from 'next/link';
import Logo from '@/components/Logo';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-navy-950 flex items-center justify-center px-4 py-16 relative overflow-hidden">
      {/* Decorative ambient background glows */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-blue-electric/15 blur-[120px] rounded-full pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-lg w-full text-center">
        {/* Brand Logo */}
        <div className="flex justify-center mb-8">
          <Link href="/" aria-label="HAZVAR Projects Home">
            <Logo size={52} />
          </Link>
        </div>

        {/* 404 Card */}
        <div className="glass-card p-8 sm:p-10 border-blue-electric/30 shadow-card">
          <div className="inline-block px-3 py-1 rounded-full text-xs font-mono font-bold tracking-widest uppercase bg-blue-electric/10 border border-blue-electric/30 text-blue-glow mb-4">
            Error 404
          </div>

          <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-white mb-3">
            Page <span className="glow-text">Not Found</span>
          </h1>

          <p className="text-sm sm:text-base text-gray-300 leading-relaxed mb-8">
            The page you are looking for might have been moved, renamed, or is
            temporarily unavailable. Let&apos;s get you back to the innovation hub.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/"
              className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2 py-3 px-6 text-sm"
            >
              <Home className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>

            <Link
              href="/#contact"
              className="btn-secondary w-full sm:w-auto flex items-center justify-center gap-2 py-3 px-6 text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Contact Support</span>
            </Link>
          </div>
        </div>

        {/* Brand Tagline */}
        <p className="mt-8 text-xs uppercase tracking-widest text-gray-400">
          HAZVAR Projects • Skills. Ideas. Innovation.
        </p>
      </div>
    </main>
  );
}
