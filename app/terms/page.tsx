import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import Logo from '@/components/Logo';
import { ArrowLeft, Scale, CheckCircle2, ShieldAlert, FileCode2, Mail } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Terms of Service — HAZVAR Projects',
  description:
    'Review the terms of service, collaboration guidelines, and intellectual property terms for HAZVAR Projects.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-navy-950 text-white relative overflow-hidden">
      {/* Decorative ambient background glows */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-blue-electric/10 blur-[150px] rounded-full pointer-events-none"
        aria-hidden="true"
      />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 glass-nav border-b border-blue-electric/15 py-4 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" aria-label="HAZVAR Projects Home">
            <Logo size={36} />
          </Link>

          <Link
            href="/"
            className="btn-ghost text-xs sm:text-sm flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative z-10">
        {/* Header Title */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-widest text-blue-glow bg-blue-electric/10 border border-blue-electric/30 mb-4">
            <Scale className="w-3.5 h-3.5 text-blue-electric" />
            Platform Agreement
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-white mb-3">
            Terms of <span className="glow-text">Service</span>
          </h1>
          <p className="text-sm text-gray-400">
            Effective Date: November 2026 • Last updated: November 28, 2026
          </p>
        </div>

        {/* Content Container */}
        <div className="space-y-8">
          {/* Section 1: Acceptance */}
          <div className="glass-card p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-blue-electric/15 border border-blue-electric/30 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-blue-glow" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">
                1. Acceptance of Terms
              </h2>
            </div>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              By accessing, browsing, submitting projects to, or applying to join
              the <strong>HAZVAR Projects</strong> platform (&ldquo;HAZVAR&rdquo;, &ldquo;we&rdquo;, or &ldquo;platform&rdquo;),
              you acknowledge that you have read, understood, and agreed to be bound by these
              Terms of Service and our Privacy Policy. If you do not agree to these terms,
              you should refrain from using our services.
            </p>
          </div>

          {/* Section 2: Platform Scope */}
          <div className="glass-card p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-blue-electric/15 border border-blue-electric/30 flex items-center justify-center">
                <FileCode2 className="w-5 h-5 text-blue-glow" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">
                2. Platform Scope &amp; Role
              </h2>
            </div>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed mb-3">
              HAZVAR Projects is a multidisciplinary collaborative network that connects
              students, fresh graduates, and experienced technical professionals with
              project-based opportunities across 21+ domains.
            </p>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              Our targeted domains represent areas of operational capability and interest.
              Actual delivery of specific services depends upon project scope, technical feasibility,
              and the availability of verified expertise.
            </p>
          </div>

          {/* Section 3: Code of Conduct */}
          <div className="glass-card p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-blue-electric/15 border border-blue-electric/30 flex items-center justify-center">
                <Scale className="w-5 h-5 text-blue-glow" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">
                3. Network Member Code of Conduct
              </h2>
            </div>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed mb-3">
              All network participants and project submitters agree to adhere to professional standards:
            </p>
            <ul className="space-y-2 text-sm sm:text-base text-gray-300 list-disc list-inside">
              <li>
                <strong className="text-white">Truthful Information:</strong> You agree that all credentials, CV details, portfolios, and project requirements submitted are accurate and not misleading.
              </li>
              <li>
                <strong className="text-white">Collaborative Respect:</strong> Team members must foster an inclusive, constructive, and respectful environment during all project phases.
              </li>
              <li>
                <strong className="text-white">Confidentiality:</strong> Proprietary client project materials, technical architectures, and sensitive credentials must remain strictly confidential.
              </li>
            </ul>
          </div>

          {/* Section 4: Intellectual Property */}
          <div className="glass-card p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-blue-electric/15 border border-blue-electric/30 flex items-center justify-center">
                <FileCode2 className="w-5 h-5 text-blue-glow" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">
                4. Intellectual Property
              </h2>
            </div>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              Unless explicitly agreed upon in a separate Statement of Work (SOW) or commercial contract,
              project submitters retain intellectual property rights to their original project briefs.
              Deliverables produced by matched teams are transferred according to the individual project agreement.
              The HAZVAR brand, logo, website design, and documentation remain the exclusive property of HAZVAR Projects.
            </p>
          </div>

          {/* Section 5: Limitation of Liability */}
          <div className="glass-card p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-blue-electric/15 border border-blue-electric/30 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 text-blue-glow" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">
                5. Limitation of Liability
              </h2>
            </div>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              HAZVAR Projects facilitates project matching and development workflows in good faith.
              To the maximum extent permitted by applicable law, HAZVAR shall not be liable for any
              indirect, incidental, or consequential damages resulting from project engagements,
              third-party services, or platform downtime.
            </p>
          </div>

          {/* Section 6: Contact */}
          <div className="glass-card p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-blue-electric/15 border border-blue-electric/30 flex items-center justify-center">
                <Mail className="w-5 h-5 text-blue-glow" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">
                6. Inquiries &amp; Modifications
              </h2>
            </div>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed mb-4">
              We reserve the right to amend these Terms of Service periodically.
              Any modifications will be posted to this page with an updated revision date.
              For inquiries regarding these terms, please contact:
            </p>
            <div className="p-4 rounded-xl bg-navy-800/80 border border-blue-electric/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-white">Legal &amp; Policy Inquiries</p>
                <p className="text-xs text-gray-400">HAZVAR Projects Governance</p>
              </div>
              <a
                href="mailto:Hazvar.global@gmail.com?subject=Terms%20of%20Service%20Inquiry"
                className="btn-secondary text-xs py-2 px-4 whitespace-nowrap text-center flex items-center justify-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Hazvar.global@gmail.com</span>
              </a>
            </div>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="mt-12 text-center">
          <Link href="/" className="btn-primary inline-flex items-center gap-2 text-sm">
            <ArrowLeft className="w-4 h-4" />
            <span>Return to HAZVAR Projects Home</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
