import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import Logo from '@/components/Logo';
import { ArrowLeft, Shield, Lock, FileText, Trash2, Mail } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy — HAZVAR Projects',
  description:
    'Learn how HAZVAR Projects collects, uses, stores, and protects your personal information and project data.',
};

export default function PrivacyPage() {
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
            <Shield className="w-3.5 h-3.5 text-blue-electric" />
            Transparency &amp; Trust
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-white mb-3">
            Privacy <span className="glow-text">Policy</span>
          </h1>
          <p className="text-sm text-gray-400">
            Effective Date: November 2026 • Last updated: November 28, 2026
          </p>
        </div>

        {/* Content Container */}
        <div className="space-y-8">
          {/* Section 1: Overview */}
          <div className="glass-card p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-blue-electric/15 border border-blue-electric/30 flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-glow" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">
                1. Overview
              </h2>
            </div>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              At <strong>HAZVAR Projects</strong> (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;),
              we take your privacy seriously. This Privacy Policy outlines what information
              we collect when you join our network or submit a project, why we collect it,
              how we safeguard your information, and how you can exercise control over your data.
            </p>
          </div>

          {/* Section 2: Data Collection */}
          <div className="glass-card p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-blue-electric/15 border border-blue-electric/30 flex items-center justify-center">
                <Lock className="w-5 h-5 text-blue-glow" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">
                2. Information We Collect
              </h2>
            </div>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed mb-4">
              When applying to join the HAZVAR network or submitting project proposals,
              we collect only the information necessary to fulfill collaboration and project matching:
            </p>
            <ul className="space-y-2.5 text-sm sm:text-base text-gray-300 list-disc list-inside">
              <li>
                <strong className="text-white">Personal Contact Details:</strong> Full name, email address, phone / WhatsApp number.
              </li>
              <li>
                <strong className="text-white">Professional &amp; Academic Credentials:</strong> Selected domain(s) of expertise, subfield specialisations, current role (Student, Fresh Graduate, or Professional), and LinkedIn or portfolio URLs.
              </li>
              <li>
                <strong className="text-white">Curriculum Vitae (CV) &amp; Work Samples:</strong> Resumes, CVs, portfolio documents, or relevant project files submitted during application.
              </li>
              <li>
                <strong className="text-white">Project Submissions:</strong> Project title, domain classification, scope description, required deadlines, budget preferences, and attachments.
              </li>
            </ul>
          </div>

          {/* Section 3: Purpose of Data Usage */}
          <div className="glass-card p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-blue-electric/15 border border-blue-electric/30 flex items-center justify-center">
                <Shield className="w-5 h-5 text-blue-glow" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">
                3. Purpose of Processing
              </h2>
            </div>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed mb-3">
              We process your data strictly for legitimate operational purposes:
            </p>
            <ul className="space-y-2 text-sm sm:text-base text-gray-300 list-disc list-inside">
              <li>Matching candidate skills with incoming client and internal projects.</li>
              <li>Facilitating communication, team formation, and sprint execution.</li>
              <li>Evaluating and responding to project proposals submitted to the platform.</li>
              <li>Maintaining administrative records of completed milestones and deliverables.</li>
            </ul>
            <p className="text-sm text-gray-400 mt-4 italic">
              We never sell, rent, monetize, or trade your personal data to third-party advertisers or external marketing brokers.
            </p>
          </div>

          {/* Section 4: Storage & Security */}
          <div className="glass-card p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-blue-electric/15 border border-blue-electric/30 flex items-center justify-center">
                <Lock className="w-5 h-5 text-blue-glow" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">
                4. Data Storage &amp; Security
              </h2>
            </div>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              Your application data, project briefs, and uploaded resumes are stored securely
              in encrypted private GitHub repositories and authenticated database environments.
              Access to this data is strictly restricted to designated HAZVAR Projects coordinators
              under authenticated sessions. We employ strong authentication protocols and transport-layer
              encryption (TLS/HTTPS) across all interactions.
            </p>
          </div>

          {/* Section 5: Data Deletion & Rights */}
          <div className="glass-card p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-blue-electric/15 border border-blue-electric/30 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-blue-glow" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">
                5. How to Request Deletion
              </h2>
            </div>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed mb-4">
              You retain complete ownership over your personal data. You may request to
              view, update, or permanently delete your profile, CV, and submission records
              from our databases at any time.
            </p>
            <div className="p-4 rounded-xl bg-navy-800/80 border border-blue-electric/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-white">
                  Submit a Data Deletion Request
                </p>
                <p className="text-xs text-gray-400">
                  Email us with subject &ldquo;Data Deletion Request&rdquo; along with your registered name and email.
                </p>
              </div>
              <a
                href="mailto:Hazvar.global@gmail.com?subject=Data%20Deletion%20Request"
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
