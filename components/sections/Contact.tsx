'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, MessageCircle, MapPin, ExternalLink, Copy, Check } from 'lucide-react';

export default function Contact() {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText('Hazvar.global@gmail.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <section
      id="contact"
      className="relative py-24 px-4 sm:px-6 lg:px-8 bg-navy-900 overflow-hidden"
    >
      {/* Decorative ambient lighting */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-blue-electric/10 blur-[130px] rounded-full pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <h2 className="section-title mb-4">
            Get In <span className="glow-text">Touch</span>
          </h2>
          <p className="section-subtitle mx-auto">
            Have questions, want to propose a collaboration, or ready to submit
            your project? Reach out directly to our global team.
          </p>
        </motion.div>

        {/* 3 Info Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {/* Email Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            whileHover={{ y: -6, transition: { duration: 0.2 } }}
            className="glass-card p-8 flex flex-col justify-between group hover:border-blue-electric/70 hover:shadow-card-hover transition-all duration-300"
          >
            <div>
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-electric/20 to-blue-glow/10 border border-blue-electric/30 flex items-center justify-center mb-6 group-hover:border-blue-glow group-hover:shadow-glow transition-all duration-300">
                <Mail className="w-7 h-7 text-blue-glow group-hover:scale-110 transition-transform duration-300" />
              </div>

              <span className="text-xs font-semibold uppercase tracking-wider text-blue-soft">
                Email Us
              </span>
              <h3 className="text-xl font-display font-bold text-white mt-1 mb-2">
                Official Inquiries
              </h3>
              <p className="text-sm text-gray-400 mb-6 leading-relaxed">
                Send us your detailed project briefs, partnership proposals, or general inquiries.
              </p>
            </div>

            <div className="pt-4 border-t border-blue-electric/15 flex flex-col gap-3">
              <a
                href="mailto:Hazvar.global@gmail.com"
                className="text-sm sm:text-base font-semibold text-blue-glow hover:text-white transition-colors flex items-center gap-1.5 break-all"
              >
                Hazvar.global@gmail.com
                <ExternalLink className="w-4 h-4 flex-shrink-0" />
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="btn-ghost text-xs flex items-center justify-center gap-1.5 py-1.5"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-green-400" />
                    <span className="text-green-400">Copied to clipboard</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy email address</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* WhatsApp Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            whileHover={{ y: -6, transition: { duration: 0.2 } }}
            className="glass-card p-8 flex flex-col justify-between group hover:border-blue-electric/70 hover:shadow-card-hover transition-all duration-300"
          >
            <div>
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 flex items-center justify-center mb-6 group-hover:border-emerald-400 group-hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all duration-300">
                <MessageCircle className="w-7 h-7 text-emerald-400 group-hover:scale-110 transition-transform duration-300" />
              </div>

              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Direct Chat
              </span>
              <h3 className="text-xl font-display font-bold text-white mt-1 mb-2">
                WhatsApp Support
              </h3>
              <p className="text-sm text-gray-400 mb-6 leading-relaxed">
                Connect instantly with our coordinating team for rapid updates and consultation.
              </p>
            </div>

            <div className="pt-4 border-t border-blue-electric/15">
              <a
                href="https://wa.me/923710991548?text=Hello%20HAZVAR%20Projects!"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary w-full text-center flex items-center justify-center gap-2 group-hover:border-emerald-400 group-hover:text-emerald-300 text-sm py-2.5"
              >
                <span>+92 371 0991548</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </motion.div>

          {/* Location Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            whileHover={{ y: -6, transition: { duration: 0.2 } }}
            className="glass-card p-8 flex flex-col justify-between group hover:border-blue-electric/70 hover:shadow-card-hover transition-all duration-300"
          >
            <div>
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-electric/20 to-blue-glow/10 border border-blue-electric/30 flex items-center justify-center mb-6 group-hover:border-blue-glow group-hover:shadow-glow transition-all duration-300">
                <MapPin className="w-7 h-7 text-blue-glow group-hover:scale-110 transition-transform duration-300" />
              </div>

              <span className="text-xs font-semibold uppercase tracking-wider text-blue-soft">
                Headquarters
              </span>
              <h3 className="text-xl font-display font-bold text-white mt-1 mb-2">
                Pakistan
              </h3>
              <p className="text-sm text-gray-400 mb-6 leading-relaxed">
                Operating nationwide across premier universities and tech ecosystems with a distributed global vision.
              </p>
            </div>

            <div className="pt-4 border-t border-blue-electric/15 flex items-center gap-2 text-xs text-gray-300 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Active Operations &amp; Remote Network</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
