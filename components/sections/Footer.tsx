import React from 'react';
import Link from 'next/link';
import Logo from '@/components/Logo';

export default function Footer() {
  const currentYear = 2026;

  const quickLinks = [
    { label: 'About', href: '#about' },
    { label: 'Domains', href: '#domains' },
    { label: 'Join Network', href: '#join' },
    { label: 'Submit Project', href: '#submit' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
  ];

  return (
    <footer className="relative bg-navy-950 border-t border-blue-electric/20 pt-16 pb-12 overflow-hidden">
      {/* Decorative top glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-[1px] bg-gradient-to-r from-transparent via-blue-electric to-transparent"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-10 pb-12 border-b border-blue-electric/10 text-center md:text-left">
          {/* Brand Col */}
          <div className="max-w-sm">
            <Link href="/" className="inline-block" aria-label="HAZVAR Projects Home">
              <Logo size={42} />
            </Link>
            <p className="mt-3 text-sm font-semibold tracking-wider uppercase text-blue-glow">
              Skills. Ideas. Innovation.
            </p>
            <p className="mt-2 text-xs sm:text-sm text-gray-400 leading-relaxed">
              Multidisciplinary project development platform connecting talent
              with real-world innovation across 21+ technical domains.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col items-center md:items-end">
            <h4 className="text-xs font-semibold tracking-widest uppercase text-gray-300 mb-4">
              Quick Navigation
            </h4>
            <ul className="flex flex-wrap justify-center md:justify-end gap-x-6 gap-y-3 max-w-md">
              {quickLinks.map((link) => {
                const isInternalPage = link.href.startsWith('/');
                return (
                  <li key={link.label}>
                    {isInternalPage ? (
                      <Link
                        href={link.href}
                        className="text-sm text-gray-400 hover:text-blue-glow transition-colors duration-200"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-sm text-gray-400 hover:text-blue-glow transition-colors duration-200"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <p>© {currentYear} HAZVAR Projects. All Rights Reserved.</p>
          <p className="font-medium tracking-wide text-blue-soft">
            Innovate • Collaborate • Grow
          </p>
        </div>
      </div>
    </footer>
  );
}
